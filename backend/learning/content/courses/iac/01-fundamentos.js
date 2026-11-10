// Módulo "Fundamentos de IaC" do curso de Infraestrutura como Código — nível iniciante.
// Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes). Ver ../../index.js para
// o formato e a validação de boot. Todo código mostrado como executado foi rodado de verdade
// (Python 3 com biblioteca padrão e Git em diretório temporário); arquivos de ferramentas reais
// (YAML, HCL etc.) aparecem sempre como ilustrativos. Dados SEMPRE fictícios (example.com, IPs de
// documentação), segredos sempre <placeholder>, nenhuma versão, preço ou estatística é afirmada.
// LGPD e normas só em visão geral, sem substituir orientação jurídica.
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
  id: 'fundamentos-iac',
  levelKey: 'beginner',
  order: 1,
  title: 'Fundamentos de IaC',
  subtitle: 'Do problema da infraestrutura manual ao ciclo escrever, planejar e aplicar, com Git, variáveis, saídas e dependências',
  accent: '#e11d48',
  lessons: [
    {
      id: 'icb-01-o-que-e-infraestrutura-como-codigo',
      title: 'O que é infraestrutura como código',
      goal: 'Entender o problema de montar infraestrutura clicando em painéis e a ideia de descrevê-la em arquivos de texto que um programa executa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: montar tudo clicando',
            'Um servidor é um computador que fica ligado oferecendo um serviço a outros programas (por exemplo, entregar as páginas de um site). Infraestrutura é o conjunto de peças em que as aplicações rodam: servidores, redes, discos, usuários com suas permissões e nomes de endereço (DNS). Durante muito tempo, alguém abria o painel do provedor e clicava, passo a passo, para criar cada peça. Para um servidor isso funciona. Para dez ambientes parecidos (teste, homologação, produção, de várias equipes), vira trabalho repetitivo, lento e cheio de detalhes que alguém esquece ou troca. Pense em uma receita passada só de boca em boca: cada cozinheiro faz um pouco diferente.'
          ),
          sl(
            'A ideia: descrever em arquivos de texto',
            'Infraestrutura como código (IaC, do inglês Infrastructure as Code) é a prática de DESCREVER a infraestrutura em arquivos de texto, que um programa lê e executa para criar, alterar ou remover as peças. Os arquivos são código: podem ser guardados, comparados, revisados por outra pessoa e reaproveitados. Na analogia da cozinha, o arquivo é a receita escrita e o programa é o cozinheiro que a segue à risca, sempre do mesmo jeito. Exemplos de ferramentas dessa categoria: Terraform/OpenTofu, Pulumi, Ansible e CloudFormation, entre outras.'
          ),
          sl(
            'Um exemplo mínimo, executado',
            'O código abaixo guarda uma descrição em um dicionário Python e a lê, peça por peça. Linha a linha: a variável descricao é um dicionário em que cada chave é um tipo de peça (servidor, rede) e cada valor é um outro dicionário com os detalhes dela; o laço for percorre os pares com .items(); e o print mostra o que seria criado. Ninguém clicou em nada: bastou ler o texto. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Ferramentas reais mostram um plano e conversam com o provedor de nuvem.',
            `descricao = {
    "servidor": {"nome": "app-1", "memoria_gb": 2},
    "rede": {"nome": "rede-interna", "faixa": "10.0.0.0/24"},
}

for tipo, atributos in descricao.items():
    print("criar", tipo, "com", atributos)

# Saída real:
# criar servidor com {'nome': 'app-1', 'memoria_gb': 2}
# criar rede com {'nome': 'rede-interna', 'faixa': '10.0.0.0/24'}`
          ),
          sl(
            'O que é (e o que não é) infraestrutura',
            'Entram no conceito de infraestrutura: máquinas virtuais, redes e suas faixas de endereço, discos, regras de firewall (quem pode falar com quem), usuários e permissões, nomes de DNS e bancos de dados gerenciados. Não entra a lógica da aplicação em si, como a regra de desconto de uma loja, embora a mesma disciplina de versionar e revisar valha para ela. Para entender melhor máquinas virtuais, nuvem e responsabilidades, veja o curso de Modelos de Nuvem; para redes, Linux e contêineres, há cursos próprios no catálogo.'
          ),
          sl(
            'Erros comuns e o cuidado com poder e segredos',
            'Erro comum 1: achar que IaC dispensa entender servidores e redes. A ferramenta executa fielmente o que está escrito, inclusive os erros: um erro no arquivo é repetido com perfeição em dez ambientes. Erro comum 2: tratar IaC como mero script de instalação, quando a ideia central é descrever o resultado e guardar essa descrição. Cuidado de segurança: quem altera o arquivo altera a infraestrutura de verdade, então a edição deve passar por revisão de outra pessoa e por controle de acesso. E senhas, chaves e tokens nunca entram nesses arquivos. Em todo o curso os dados são fictícios (app-1, usuario@example.com, faixas de exemplo).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual frase descreve melhor infraestrutura como código?', 'a', [
          'Descrever servidores, redes e outras peças em arquivos de texto que uma ferramenta lê para criar e alterar a infraestrutura.',
          'Escrever o código-fonte da aplicação, como o site da loja, em uma linguagem de programação.',
          'Contratar um provedor de nuvem para cuidar de tudo, sem que a equipe descreva nada por escrito.',
          'Instalar um programa que desenha a rede automaticamente em um painel visual, sem arquivos de texto.'
        ], 'IaC é descrever a infraestrutura em texto para que um programa a execute. Um painel visual continua sendo trabalho manual; o código da aplicação é outra coisa (a infraestrutura é onde ela roda); e contratar um provedor não elimina a necessidade de descrever o que se quer.'),
        mcq('q2', 'Uma equipe precisa montar dez ambientes parecidos e faz tudo clicando no painel do provedor. Qual é o principal problema dessa abordagem?', 'b', [
          'Os servidores criados por painel têm qualidade inferior à dos criados por arquivos.',
          'Cada repetição manual pode gerar esquecimentos e erros, sem registro do que foi feito.',
          'Painéis gráficos cobram mais caro por cada servidor criado do que uma ferramenta de texto.',
          'Normas de segurança proíbem que alguém use um painel do provedor para criar servidores.'
        ], 'O ponto é a repetição propensa a erro e sem registro. O servidor criado por painel não é de qualidade inferior, o custo não muda por causa da forma de criar e usar o painel não é proibido por si só.'),
        mcq('q3', 'Na analogia da receita de cozinha, o que corresponde à ferramenta de IaC que lê o arquivo?', 'a', [
          'A pessoa que segue a receita à risca.',
          'O prato pronto, que é o resultado final servido à mesa.',
          'A lista de ingredientes comprados no mercado antes de cozinhar.',
          'O caderno onde a receita fica guardada para consulta futura.'
        ], 'O arquivo é a receita escrita; a ferramenta é quem a lê e executa. O prato pronto seria a infraestrutura criada, os ingredientes seriam recursos de entrada e o caderno seria apenas o lugar onde o arquivo é guardado.'),
        fill('q4', 'Complete a frase: IaC significa infraestrutura como ___.', `# IaC = Infraestrutura como ___
# a infraestrutura é descrita em arquivos de texto,
# lidos e executados por uma ferramenta`, ['código', 'codigo'], 'A sigla IaC vem de Infrastructure as Code: infraestrutura como código, pois é descrita em arquivos de texto tratados como código.'),
        mcq('q5', 'Qual destes itens faz parte da infraestrutura (e não da lógica da aplicação)?', 'c', [
          'A regra que calcula o desconto de um pedido dentro do site da loja.',
          'O texto das páginas e as imagens que os visitantes enxergam no navegador.',
          'Uma rede, com a sua faixa de endereços, e as permissões dos usuários.',
          'O manual de uso que o suporte entrega aos clientes da loja.'
        ], 'Redes, discos, permissões e nomes de DNS são infraestrutura. Regra de desconto, texto das páginas e manual de uso pertencem à aplicação ou ao conteúdo, e não às peças em que ela roda.'),
        mcq('q6', 'Um colega afirma: com IaC não precisamos mais entender de servidores e redes, a ferramenta resolve. Por que isso está errado?', 'a', [
          'Porque a ferramenta executa o que está escrito, inclusive os erros, então quem escreve precisa entender o que descreve.',
          'Porque IaC só gera documentação sobre o ambiente e não cria recursos de verdade.',
          'Porque IaC só funciona em servidores físicos, e não em máquinas virtuais na nuvem.',
          'Porque cada arquivo precisa ser conferido manualmente no painel antes de ser executado pela primeira vez.'
        ], 'A ferramenta não substitui o conhecimento: ela repete fielmente o que foi descrito, certo ou errado. IaC funciona com máquinas virtuais e cria de fato os recursos; conferir manualmente cada arquivo no painel não é o que a prática exige.'),
        mcq('q7', 'Como quem altera o arquivo altera a infraestrutura real, qual medida de segurança faz sentido?', 'd', [
          'Deixar o arquivo aberto para qualquer pessoa editar direto em produção, para ganhar agilidade.',
          'Gravar a senha do administrador no próprio arquivo, para a ferramenta não precisar pedi-la.',
          'Manter o arquivo só no computador de quem o escreveu, sem cópia em lugar nenhum.',
          'Exigir revisão por outra pessoa e limitar quem pode aprovar e aplicar as mudanças.'
        ], 'Poder concentrado pede revisão e controle de acesso. Edição livre em produção amplia o risco, senha em arquivo é um vazamento esperando acontecer, e manter uma única cópia local impede revisão e deixa tudo perdido se o computador falhar.'),
        fill('q8', 'Complete o laço que percorre os pares chave e valor do dicionário.', `descricao = {"servidor": {"nome": "app-1"}}
for tipo, atributos in descricao.___():
    print("criar", tipo, atributos)`, ['items', 'items()'], 'O método .items() devolve os pares (chave, valor), que o laço separa em tipo e atributos, como no exemplo do slide.')
      ]
    },
    {
      id: 'icb-02-infraestrutura-manual-e-seus-problemas',
      title: 'Infraestrutura manual e seus problemas',
      goal: 'Reconhecer os problemas de montar infraestrutura à mão: erros humanos, servidores diferentes entre si, falta de registro e deriva.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como é a infraestrutura manual',
            'Infraestrutura manual é aquela criada e alterada por pessoas, passo a passo, em painéis ou em terminais, muitas vezes seguindo anotações soltas ou a memória. Pode ser perfeitamente adequada para aprender ou para um teste rápido de uma tarde. O problema aparece quando o ambiente precisa durar, crescer e ser entendido por outras pessoas. Daqui para frente, o curso mostra por que descrever em texto resolve boa parte dos problemas que você verá nesta lição.'
          ),
          sl(
            'Erro humano e falta de registro',
            'Pessoas cansadas, apressadas ou interrompidas esquecem um passo, digitam um valor errado ou clicam na opção ao lado. Um exemplo: ao abrir uma porta de rede, alguém escolhe 8081 em vez de 8080 e o serviço fica inacessível por horas. Pior: ninguém registra o que foi feito. Seis meses depois, ninguém sabe por que existe aquela regra, quem a criou ou se pode removê-la. Sem registro, não há como revisar, auditar nem desfazer com segurança.'
          ),
          sl(
            'Servidores flocos de neve',
            'Servidor floco de neve (snowflake server) é o apelido de um servidor único, configurado à mão ao longo do tempo, diferente de qualquer outro. Cada floco de neve é diferente do outro, e ninguém sabe reproduzi-lo. Se ele quebrar, refazê-lo exige lembrar de tudo o que foi ajustado nele. Se você tem dois servidores que deveriam ser iguais, mas um tem um pacote a mais e o outro uma porta fechada, aparecem erros do tipo funciona em um e não no outro, difíceis de diagnosticar.'
          ),
          sl(
            'Deriva: a visão inicial',
            'Deriva (em inglês, drift) é a diferença que surge, com o tempo, entre o que se imagina que a infraestrutura é e o que ela realmente é, geralmente por mudanças feitas direto no servidor ou no painel, fora de qualquer registro. O código abaixo compara dois servidores que deveriam ser iguais e aponta o que mudou. Linha a linha: dois dicionários representam as configurações; o laço percorre as chaves do primeiro; se o valor diferir, imprime a diferença. É uma simulação didática em Python puro, pois ferramentas reais fazem esse tipo de comparação de forma muito mais completa.',
            `servidor_a = {"versao_app": "1.0", "porta": 8080, "firewall": True}
servidor_b = {"versao_app": "1.1", "porta": 8080, "firewall": False}

for chave in servidor_a:
    if servidor_a[chave] != servidor_b[chave]:
        print("diferenca em", chave, ":", servidor_a[chave], "x", servidor_b[chave])

# Saída real:
# diferenca em versao_app : 1.0 x 1.1
# diferenca em firewall : True x False`
          ),
          sl(
            'Difícil repetir, difícil recuperar',
            'Se um servidor manual é perdido (falha de disco, exclusão por engano), a pergunta é: quanto tempo leva para refazê-lo igual? Sem registro, a resposta é horas ou dias de tentativa e erro, justamente no momento mais urgente. Repetir o ambiente para criar um segundo (por exemplo, para outra região ou para outro cliente) tem o mesmo problema. Há também o risco de segurança: uma mudança manual, como liberar uma porta para o mundo inteiro só para testar, pode ficar esquecida e aberta, sem que ninguém perceba. Registro e revisão tornam essas mudanças visíveis.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que caracteriza um servidor floco de neve?', 'b', [
          'É um servidor idêntico aos demais, criado a partir de um modelo padrão.',
          'É um servidor ajustado à mão, único e difícil de reproduzir.',
          'É um servidor leve, que consome pouca memória e pouco processamento.',
          'É um servidor temporário que se desfaz sozinho depois de poucas horas de uso.'
        ], 'O termo indica unicidade e falta de reprodutibilidade. Não tem relação com consumo de recursos, nem com duração limitada, e um servidor idêntico aos demais é justamente o contrário do floco de neve.'),
        mcq('q2', 'Dois servidores deveriam ser iguais, mas um deles funciona e o outro apresenta erro. Qual causa é a mais provável em um ambiente montado à mão?', 'd', [
          'O erro só ocorre porque o servidor com problema tem um nome mais comprido.',
          'O provedor de nuvem entrega servidores com qualidade diferente a cada pedido.',
          'Duas máquinas iguais não conseguem apresentar o mesmo comportamento ao mesmo tempo.',
          'Alguém fez um ajuste manual em um deles e não o registrou nem repetiu no outro.'
        ], 'Ajustes manuais não registrados são a causa clássica de diferenças entre máquinas supostamente iguais. As outras explicações não têm base: o provedor entrega o que foi pedido, máquinas iguais se comportam igual e o tamanho do nome não importa.'),
        mcq('q3', 'O que é deriva (drift) em infraestrutura?', 'd', [
          'A lentidão progressiva de um servidor causada pelo desgaste do hardware.',
          'A mudança automática de região de um servidor decidida pelo provedor.',
          'O aumento do custo mensal de um servidor quando ele passa a receber mais acessos.',
          'A diferença que surge entre o que se espera da infraestrutura e o que ela realmente é, por mudanças feitas fora do registro.'
        ], 'Deriva é divergência entre o esperado e o real. Lentidão por desgaste, migração de região ou aumento de custo são outros fenômenos e não descrevem a diferença entre registro e realidade.'),
        fill('q4', 'Complete: servidores diferentes entre si por ajustes manuais são chamados de servidores flocos de ___.', `# servidor_a e servidor_b deveriam ser iguais,
# mas cada um foi ajustado a mao: flocos de ___`, ['neve'], 'O apelido vem da imagem do floco de neve: cada um é único e ninguém consegue produzir outro idêntico.'),
        mcq('q5', 'Uma pessoa libera uma porta de rede para o mundo todo apenas para testar e esquece de fechá-la. Qual característica da infraestrutura manual contribuiu para isso?', 'c', [
          'O painel do provedor reabre sozinho as portas que forem fechadas.',
          'Portas de rede liberadas para teste se fecham sozinhas depois de um dia.',
          'A mudança não ficou registrada nem passou por revisão, então ninguém percebeu que continuava aberta.',
          'A ferramenta de IaC impede que alguém feche portas depois de abertas.'
        ], 'Sem registro e sem revisão, a mudança some do radar. Portas não reabrem nem se fecham por conta própria, e a hipótese de uma ferramenta impedir o fechamento não tem relação com o caso descrito.'),
        mcq('q6', 'Um servidor manual quebrou e a equipe precisa refazê-lo igual. Qual é a maior dificuldade?', 'b', [
          'O provedor não permite criar um servidor novo no lugar do que quebrou.',
          'Faltam registros do que foi ajustado, e a recriação vira tentativa e erro.',
          'Servidores novos precisam de um mês de espera até ficarem disponíveis para uso.',
          'O servidor novo só funciona se tiver exatamente o mesmo nome do antigo.'
        ], 'A dificuldade é de conhecimento e registro, não de capacidade do provedor, prazo ou nome. Sem a descrição, a recuperação depende da memória das pessoas.'),
        mcq('q7', 'Qual é um bom exemplo de erro humano em infraestrutura manual?', 'c', [
          'Comparar dois servidores e anotar as diferenças encontradas entre eles.',
          'Escrever um comentário explicando por que uma regra de rede existe.',
          'Digitar 8081 no lugar de 8080 ao abrir o acesso.',
          'Guardar um arquivo descrevendo as mudanças e pedir revisão antes de aplicá-las.'
        ], 'Um valor trocado por distração é erro humano típico. Documentar, pedir revisão e comparar são práticas que reduzem erros, e não erros em si.'),
        fill('q8', 'Complete a condição que detecta a diferença entre os dois servidores.', `for chave in servidor_a:
    if servidor_a[chave] ___ servidor_b[chave]:
        print("diferenca em", chave)`, ['!='], 'O operador != significa diferente de: o print só roda quando os valores não coincidem, apontando a deriva entre os servidores.')
      ]
    },
    {
      id: 'icb-43-revisao-servidores-sistemas-e-redes',
      title: 'Revisão: servidores, sistemas e redes',
      goal: 'Revisar o mínimo de servidores, sistema operacional, processo, porta, endereço IP, DNS e firewall necessário para entender o que a IaC descreve.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Servidor e sistema operacional',
            'Um servidor é um computador que fica ligado oferecendo um serviço a outros programas, como entregar as páginas de um site. Pode ser uma máquina física ou uma máquina virtual (um computador simulado dentro de outro). Todo servidor roda um sistema operacional (SO): o programa base, como o Linux ou o Windows, que controla o hardware e permite que os demais programas funcionem. Analogia: o servidor é um restaurante, o sistema operacional é a administração do prédio (luz, água, portas) e cada programa é um cozinheiro trabalhando lá dentro. Infraestrutura como código descreve essas peças, então vale conhecer o vocabulário antes de seguir. Para o Linux em profundidade, veja o curso de Linux.'
          ),
          sl(
            'Processo e porta',
            'Um programa é o arquivo guardado no disco; um processo é esse programa em execução, usando memória e processador. Um servidor web instalado, mas não iniciado, é só um programa: não existe processo e ninguém atende os pedidos. Como um mesmo servidor pode rodar vários processos que recebem pedidos pela rede, existe a porta: um número (de 0 a 65535) que identifica QUAL processo deve receber a conversa. Analogia: o endereço do prédio é o IP e a porta é o número do apartamento. Portas conhecidas: 80 para HTTP, 443 para HTTPS (o HTTP protegido por criptografia) e 22 para acesso remoto por terminal. Dizer que um processo escuta na porta 8080 significa que ele espera pedidos naquele número.'
          ),
          sl(
            'Endereço IP e redes',
            'Endereço IP é o número que identifica uma máquina em uma rede, como 192.0.2.10 (um IP de documentação, usado só como exemplo). Uma rede é um grupo de máquinas que se enxergam, descrita por uma faixa de endereços no formato CIDR, como 192.0.2.0/24. O número depois da barra diz quantos dos 32 bits do endereço ficam fixos: em /24 são 24 bits fixos e sobram 8 para identificar máquinas, então a faixa tem 2 elevado a 8, ou seja, 256 endereços. Quanto MAIOR o número depois da barra, MENOR a rede. Faixas privadas, como 10.0.0.0/8, valem só dentro de uma rede interna e não são alcançadas direto pela internet. Para aprofundar, veja o curso de Redes.'
          ),
          sl(
            'DNS: nomes em vez de números',
            'Decorar números é ruim, então existe o DNS (Domain Name System), um serviço que traduz um nome, como app.example.com, no endereço IP correspondente, como 192.0.2.10. Pense na lista de contatos do celular: você escolhe o nome e o aparelho usa o número. Em IaC, os registros de DNS também são infraestrutura: é possível descrevê-los em arquivos. Erro comum: achar que o DNS cria ou liga o servidor. Ele apenas informa o endereço; se o processo não estiver rodando, o nome resolve normalmente e mesmo assim ninguém responde. Outro cuidado: mudanças de DNS podem demorar a se espalhar, porque respostas ficam guardadas por um tempo.'
          ),
          sl(
            'Firewall: quem pode falar com quem',
            'Firewall é um conjunto de regras que decide quais conexões podem entrar ou sair de uma máquina ou de uma rede. Cada regra costuma indicar protocolo, porta, origem e a ação (permitir ou negar). Analogia: o porteiro com uma lista de quem pode subir e para qual apartamento. Boa prática de segurança: começar negando tudo e abrir só o necessário, e limitar a origem. Exemplo inseguro: liberar a porta 22 (acesso remoto) para qualquer origem da internet. Correção: permitir a 22 somente a partir da faixa de endereços da própria equipe, por exemplo 203.0.113.0/24 (faixa fictícia de documentação), e usar a 443 para o site público. Regras de firewall são recursos típicos descritos em IaC, e uma regra errada é repetida com perfeição em todos os ambientes.'
          ),
          sl(
            'Mapa e exemplo executado',
            'Mapa conceitual: o servidor (físico ou virtual) roda um SO; o SO executa processos; cada processo que atende a rede escuta em uma porta; a máquina tem um IP dentro de uma rede (faixa CIDR); o DNS liga um nome a esse IP; o firewall filtra o tráfego por porta e origem. O código abaixo só calcula e consulta dados locais, sem acessar a rede. Linha a linha: ip_network cria a faixa e num_addresses conta seus endereços; o operador in testa se um IP pertence à faixa; is_private diz se o IP é de faixa privada; o dicionário hosts imita uma tabela de DNS; getservbyname consulta o nome de um serviço na tabela de serviços do próprio sistema; o laço lista regras de firewall fictícias. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `import ipaddress
import socket

rede = ipaddress.ip_network("192.0.2.0/24")
ip = ipaddress.ip_address("192.0.2.10")
print("rede:", rede, "enderecos:", rede.num_addresses)
print("ip na rede:", ip in rede)
print("ip privado:", ipaddress.ip_address("10.0.0.5").is_private)

hosts = {"app.example.com": "192.0.2.10"}
print("dns local:", hosts["app.example.com"])
print("porta https:", socket.getservbyname("https", "tcp"))

regras = [("tcp", 443, "permitir"), ("tcp", 22, "negar")]
for proto, porta, acao in regras:
    print(proto, porta, acao)

# Saída real:
# rede: 192.0.2.0/24 enderecos: 256
# ip na rede: True
# ip privado: True
# dns local: 192.0.2.10
# porta https: 443
# tcp 443 permitir
# tcp 22 negar`
          ),
          sl(
            'Erros comuns e cuidados',
            'Erros comuns: confundir programa (arquivo) com processo (em execução); achar que o DNS liga o servidor; esquecer que o firewall bloqueia uma porta mesmo com o processo funcionando; e usar faixas de rede que se sobrepõem entre ambientes, o que dificulta ligá-los depois. Cuidados de segurança e privacidade: abra o mínimo de portas, limite a origem das conexões de administração e nunca coloque endereços ou nomes reais de clientes em exemplos e arquivos de estudo; neste curso todo dado é fictício (example.com e faixas de documentação). Com esse vocabulário, as lições seguintes sobre redes como código, recursos e segurança ficam mais fáceis. Veja também os cursos de Redes e de Linux para ir além desta revisão.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um servidor tem um site na porta 443 e um serviço de acesso remoto na porta 22, ambos no mesmo endereço IP. Como a máquina sabe a qual programa entregar cada pedido que chega?', 'b', [
          'Pelo nome de DNS digitado, que escolhe o programa dentro da máquina.',
          'Pelo número da porta, que identifica qual processo deve receber aquela conversa.',
          'Pelo sistema operacional, que sorteia um processo livre para cada pedido recebido.',
          'Pelo tamanho da faixa CIDR, que separa os programas em grupos distintos.'
        ], 'A porta é o número que identifica o processo destinatário no mesmo IP. O DNS só traduz nome em IP, o SO não sorteia processos e a faixa CIDR descreve a rede, não os programas.'),
        mcq('q2', 'Alguém digita app.example.com no navegador. Qual é o papel do DNS nessa situação?', 'd', [
          'Ligar o servidor, caso o processo ainda não esteja em execução.',
          'Abrir no firewall a porta 443 para o visitante que fez o pedido.',
          'Criptografar a conexão entre o navegador e o servidor de ponta a ponta.',
          'Traduzir o nome no endereço IP que será usado na conexão.'
        ], 'O DNS apenas informa qual IP corresponde ao nome. Ele não inicia processos, não altera regras de firewall e não faz criptografia (isso é papel do HTTPS).'),
        mcq('q3', 'Um firewall tem duas regras: permitir tcp 443 de qualquer origem e negar tcp 22. Uma pessoa externa tenta o acesso remoto pela porta 22. O que acontece?', 'a', [
          'A conexão é bloqueada, pois a regra nega a porta 22.',
          'A conexão passa, porque a porta 443 aberta libera as demais portas do servidor.',
          'A conexão passa, porque o processo de acesso remoto está rodando na máquina.',
          'A conexão fica pendente até que o DNS confirme o nome da máquina de origem.'
        ], 'O firewall decide por porta e origem: a regra negou a 22, então a conexão é barrada mesmo com o processo ativo. Abrir a 443 não abre outras portas e o DNS não participa dessa decisão.'),
        fill('q4', 'Complete o teste que diz se o IP pertence à faixa de rede.', `import ipaddress
rede = ipaddress.ip_network("192.0.2.0/24")
ip = ipaddress.ip_address("192.0.2.10")
print(ip ___ rede)`, ['in'], 'O operador in testa a pertinência de um endereço a uma faixa e devolve True quando ele está dentro, como no exemplo do slide.'),
        mcq('q5', 'Uma rede é descrita como 192.0.2.0/24, e a parte depois da barra indica quantos dos 32 bits ficam fixos. Quantos endereços a faixa tem?', 'c', [
          '24, pois é o número escrito depois da barra na descrição.',
          '192, pois é o primeiro número do endereço da faixa.',
          '256, pois sobram 8 bits livres e 2 elevado a 8 é 256.',
          '2, pois o número depois da barra indica quantas máquinas cabem.'
        ], 'Com 24 bits fixos sobram 32 menos 24, ou seja 8 bits, e 2 elevado a 8 dá 256. O número da barra não é a quantidade de endereços, e o primeiro número do IP não tem relação com o tamanho da faixa.'),
        mcq('q6', 'O servidor web foi instalado, mas ninguém o iniciou. O firewall permite a porta 8080 e o DNS resolve o nome corretamente, e mesmo assim a página não responde. Qual é a causa mais provável?', 'a', [
          'Não há processo escutando na porta 8080: o programa está só como arquivo, sem ser executado.',
          'O DNS devolveu um IP errado, por isso o nome resolve sem erro e não chega ao servidor.',
          'O sistema operacional impede que dois processos usem a rede ao mesmo tempo na máquina.',
          'A faixa CIDR da rede ficou grande demais, e o servidor não consegue responder a tantos endereços.'
        ], 'Sem processo em execução, ninguém atende a porta, mesmo com firewall e DNS corretos. O enunciado diz que o DNS resolve corretamente; um SO roda vários processos ao mesmo tempo; e o tamanho da faixa não impede a resposta.'),
        mcq('q7', 'Para administrar um servidor, a equipe quer usar a porta 22. Qual regra de firewall é mais segura?', 'd', [
          'Permitir a porta 22 para qualquer origem da internet, já que existe senha de acesso.',
          'Permitir as portas 22 e 80 para a internet inteira durante o horário comercial, para facilitar o trabalho.',
          'Negar a porta 22 e administrar o servidor pela porta 80, sem criptografia.',
          'Permitir a porta 22 somente a partir da faixa da equipe, como 203.0.113.0/24.'
        ], 'Limitar a origem reduz quem consegue sequer tentar a conexão. Abrir para qualquer origem amplia o risco, liberar todas as portas é pior ainda, e a porta 80 não protege o tráfego com criptografia.'),
        fill('q8', 'Complete a consulta que informa se um endereço pertence a uma faixa privada.', `import ipaddress
print(ipaddress.ip_address("10.0.0.5").___)`, ['is_private'], 'O atributo is_private devolve True para endereços de faixas privadas, como 10.0.0.5, que valem só dentro da rede interna.')
      ]
    },
    {
      id: 'icb-03-beneficios-da-iac',
      title: 'Benefícios da IaC',
      goal: 'Conhecer os benefícios práticos de descrever a infraestrutura em código e também os limites e custos de adotá-la.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Repetibilidade e velocidade',
            'Repetibilidade é conseguir criar o mesmo ambiente várias vezes com o mesmo resultado. Como a descrição fica em um arquivo, rodar de novo gera as mesmas peças, sem depender da memória de alguém. Isso traz velocidade: um ambiente que levaria uma tarde de cliques pode ser criado em minutos, e a cada nova cópia (outra região, outro cliente, outro teste) o esforço é praticamente zero. Atenção: velocidade também significa errar rápido. Por isso a revisão e a pré-visualização, que você verá nas próximas lições, importam.'
          ),
          sl(
            'Revisão por outra pessoa',
            'Como a mudança é um texto, outra pessoa pode lê-la ANTES de ela valer, apontando erros e riscos: uma porta aberta demais, um disco sem criptografia, um nome errado. É o princípio dos quatro olhos: duas pessoas verem a mesma mudança. Em infraestrutura manual isso é quase impossível, porque a mudança acontece no ato do clique. Na IaC a revisão é parte do fluxo, e a segurança melhora porque o risco é percebido cedo.'
          ),
          sl(
            'Histórico, auditoria e recuperação',
            'Guardar os arquivos em um sistema de controle de versão (visto adiante no curso) dá histórico: quem mudou o quê, quando e por quê. Auditoria é a capacidade de responder a essas perguntas depois, o que também ajuda a mostrar a auditores e a normas (como a LGPD, em visão geral) que existe controle sobre o ambiente; isso não substitui orientação jurídica. Para recuperação, se algo quebra ou é apagado, o arquivo permite recriar a infraestrutura com muito menos improviso. O código abaixo mostra como uma mudança aparece em um diff, que é a comparação entre duas versões. Linha a linha: dois textos antes e depois; difflib.unified_diff compara e imprime só o que mudou, com - para a linha removida e + para a nova.',
            `import difflib

antes = ["nome = app-1", "memoria_gb = 2", "porta = 8080"]
depois = ["nome = app-1", "memoria_gb = 4", "porta = 8080"]

for linha in difflib.unified_diff(antes, depois, "antes", "depois", lineterm=""):
    print(linha)

# Saída real:
# --- antes
# +++ depois
# @@ -1,3 +1,3 @@
#  nome = app-1
# -memoria_gb = 2
# +memoria_gb = 4
#  porta = 8080`
          ),
          sl(
            'Documentação viva',
            'Documentação viva é aquela que não envelhece porque É o que executa. Um diagrama desenhado uma vez fica desatualizado na primeira mudança; já o arquivo de IaC descreve a infraestrutura que de fato está no ar. Quem chega à equipe pode ler os arquivos para entender o ambiente. Esse benefício só existe se as mudanças forem feitas pelos arquivos: se alguém altera o painel por fora, a documentação deixa de ser fiel (é a deriva da lição anterior).'
          ),
          sl(
            'Limites e custos de adotar',
            'IaC não é de graça. Há custo de aprendizado (a ferramenta, a linguagem, boas práticas), de tempo para escrever e testar a descrição, e de disciplina: toda mudança passa pelo arquivo. Para um teste de uma tarde ou um ambiente que nunca será repetido, o esforço pode não compensar. Há também riscos novos: um erro no arquivo se multiplica rapidamente, e segredos podem vazar se forem escritos nele por engano (segredos nunca vão em arquivo versionado). Adotar com mudanças pequenas, revisão e permissões mínimas reduz esses riscos. A escolha de ferramenta e o retorno do investimento dependem de cada equipe.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa repetibilidade em IaC?', 'd', [
          'Repetir o texto dos arquivos várias vezes para garantir que ninguém os apague por engano.',
          'Cobrar do time que refaça o trabalho a cada mudança de pessoa responsável.',
          'Executar o mesmo clique no painel repetidas vezes até o servidor funcionar.',
          'Criar o mesmo ambiente várias vezes com o mesmo resultado, partindo da mesma descrição.'
        ], 'Repetibilidade é obter o mesmo resultado com a mesma descrição. Repetir cliques é o oposto da automação, duplicar texto não é o conceito, e refazer o trabalho a cada troca de pessoa seria justamente o problema que a IaC evita.'),
        mcq('q2', 'Por que a IaC favorece a revisão por outra pessoa?', 'b', [
          'Porque a ferramenta escolhe automaticamente quem deve aprovar cada mudança.',
          'Porque a mudança é um texto lido antes de valer.',
          'Porque, com arquivos, a mudança acontece mais devagar e dá tempo de pensar.',
          'Porque os arquivos de IaC precisam ser escritos em dupla.'
        ], 'A mudança em texto é visível antes da aplicação, o que permite revisão. A ferramenta não escolhe revisores sozinha, a velocidade não é o ponto e escrever em dupla não é exigência.'),
        mcq('q3', 'Em que sentido o histórico de versões ajuda a auditoria?', 'c', [
          'Ele dispensa a revisão, já que tudo fica registrado de qualquer forma.',
          'Ele impede que qualquer pessoa altere a infraestrutura sem querer.',
          'Ele registra quem mudou o quê e quando, e permite consultar isso depois.',
          'Ele guarda as senhas dos administradores em um só lugar para consulta rápida.'
        ], 'Histórico é registro de autoria, data e motivo. Ele não bloqueia mudanças sozinho, não deve conter senhas e não substitui a revisão, que acontece antes.'),
        fill('q4', 'Complete: no diff, a linha que começa com - mostra o que foi ___.', `# -memoria_gb = 2
# +memoria_gb = 4
# a linha com - foi ___ e a linha com + foi adicionada`, ['removida', 'removido', 'apagada', 'apagado'], 'No formato de diff, - marca a linha que saiu da versão antiga e + marca a linha nova.'),
        mcq('q5', 'O que torna a IaC uma documentação viva?', 'd', [
          'A ferramenta gera um texto novo, escrito por uma pessoa, a cada execução.',
          'Os arquivos substituem os manuais de uso destinados aos clientes finais.',
          'Os arquivos são impressos e fixados na parede do time para consulta rápida.',
          'O arquivo descreve exatamente o que é executado, então não envelhece como um diagrama desenhado uma vez.'
        ], 'A descrição é o próprio mecanismo de criação, por isso permanece fiel enquanto as mudanças passam por ela. Impressão, textos escritos por pessoas a cada execução e manuais de clientes não são o ponto.'),
        mcq('q6', 'Para qual situação os custos de adotar IaC tendem a não compensar?', 'b', [
          'Um ambiente que será copiado para várias regiões e várias equipes.',
          'Um teste de uma tarde, sem repetição.',
          'Uma infraestrutura que precisa de histórico para auditoria.',
          'Um conjunto de servidores mantido por uma equipe grande com revezamento de pessoas.'
        ], 'Quando não há repetição, revisão nem duração, o esforço de escrever e manter os arquivos pode superar o ganho. Os outros cenários são justamente onde os benefícios aparecem.'),
        mcq('q7', 'Qual risco novo aparece ao adotar IaC e como reduzi-lo?', 'd', [
          'Os arquivos ficam grandes demais; a solução é apagar o histórico antigo.',
          'A ferramenta passa a cobrar por cada mudança; a solução é mudar com menos frequência.',
          'Os servidores deixam de aceitar acessos; a solução é desativar a revisão.',
          'Segredos podem vazar se forem escritos nos arquivos; mantê-los fora do repositório e revisar as mudanças reduz o risco.'
        ], 'Segredos em arquivos versionados são um risco clássico, mitigado com revisão e separação do segredo. Apagar histórico apaga a auditoria, cobrança por mudança não é característica geral e desativar a revisão aumenta o risco.'),
        fill('q8', 'Complete: a pessoa que lê a mudança antes de ela valer aplica o princípio dos quatro ___.', `# principio dos quatro ___:
# duas pessoas veem a mesma mudanca antes de ela valer`, ['olhos'], 'O princípio dos quatro olhos significa que duas pessoas (quatro olhos) examinam a mudança: quem escreveu e quem revisa.')
      ]
    },
    {
      id: 'icb-44-linha-de-comando-e-scripts-para-iac',
      title: 'Linha de comando e scripts para IaC',
      goal: 'Usar o terminal com segurança, entender variáveis de ambiente e código de saída e distinguir um script de passos frágil de uma descrição declarativa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O terminal e o shell',
            'Terminal é a janela em que você digita comandos em vez de clicar; o shell é o programa que interpreta esses comandos (o Bash é um exemplo). A maioria das ferramentas de IaC é usada assim: você digita um comando, ela lê os arquivos e age. Comandos básicos: pwd mostra a pasta atual; ls lista o conteúdo; cd entra em uma pasta; mkdir cria uma pasta; echo imprime um texto; cat mostra o conteúdo de um arquivo; e o sinal > grava a saída de um comando em um arquivo. Erro comum de iniciante: executar um comando copiado sem entender o que ele faz. Em IaC isso é perigoso, porque o comando pode apagar ou alterar infraestrutura real. Leia, entenda e teste em um laboratório antes. Para mais sobre o shell, veja o curso de Linux.'
          ),
          sl(
            'Exemplo executado: comandos básicos',
            'Os comandos abaixo foram executados de verdade no Git Bash, em uma pasta temporária (a saída pode variar um pouco entre sistemas). Linha a linha: mkdir -p lab cria a pasta (o -p evita erro se ela já existir) e cd entra nela; echo com > grava a palavra ola no arquivo nota.txt; ls lista os arquivos; cat mostra o conteúdo do arquivo. Nada disso mexe em infraestrutura: é só para praticar.',
            `mkdir -p lab && cd lab
echo "ola" > nota.txt
ls
cat nota.txt

# Saída real:
# nota.txt
# ola`
          ),
          sl(
            'Variáveis de ambiente',
            'Variável de ambiente é um par nome e valor que o shell guarda e que os programas iniciados por ele podem ler. Servem para configurar um comando sem alterar seus arquivos, como o nome do ambiente (teste ou produção). Atenção a um detalhe que confunde: NOME=valor cria uma variável só do shell atual. Para que um programa filho a enxergue, é preciso usar export. Para ler o valor usa-se o cifrão, como $NOME. O exemplo mostra a diferença: a variável criada sem export aparece vazia para o processo filho (bash -c executa um segundo shell), e a exportada aparece. Cuidado de segurança: o valor fica visível a quem examina o ambiente da máquina, então use-o com parcimônia para dados sensíveis (veja o último slide).',
            `LOCAL=x
bash -c 'echo "filho: [$LOCAL]"'
export EXP=y
bash -c 'echo "filho: [$EXP]"'

# Saída real:
# filho: []
# filho: [y]`
          ),
          sl(
            'Código de saída',
            'Todo comando, ao terminar, devolve um número chamado código de saída (exit code). Por convenção, 0 significa sucesso e qualquer valor diferente de zero indica que algo falhou; o número exato depende do comando e vem na documentação dele. No shell, o código do último comando fica em $?. Isso permite a scripts e pipelines decidirem se continuam ou param. No exemplo, grep -q procura um texto sem imprimir nada: devolveu 0 ao achar e 1 ao não achar; já o ls em um arquivo inexistente devolveu 2. Erro comum: ignorar o código de saída e seguir como se tudo tivesse dado certo.',
            `grep -q "ola" nota.txt; echo "codigo de saida: $?"
grep -q "xyz" nota.txt; echo "codigo de saida: $?"
ls arquivo-que-nao-existe 2>/dev/null; echo "codigo de saida: $?"

# Saída real:
# codigo de saida: 0
# codigo de saida: 1
# codigo de saida: 2`
          ),
          sl(
            'Script de passos x descrição declarativa',
            'Um script de shell é um arquivo com comandos executados em sequência. É o estilo imperativo: você dá os passos, um a um. O estilo declarativo, ao contrário, descreve o resultado desejado e deixa a ferramenta decidir os passos. O problema: se rodar de novo, ele repete os passos e pode falhar ou duplicar coisas. No exemplo, mkdir dados funciona na primeira vez e falha na segunda (código 1, pois a pasta já existe); com mkdir -p, rodar uma ou duas vezes dá o mesmo resultado e código 0, comportamento idempotente (idempotência é a propriedade de repetir a operação sem mudar o resultado). Uma ferramenta declarativa vai além: você descreve o estado desejado (deve existir esta pasta, em vez de crie esta pasta) e ela compara com o atual e decide o que fazer. Script não é errado: serve para tarefas pequenas, e muitas ferramentas de IaC chamam scripts. Mas um script que apenas cria sem verificar é frágil.',
            `mkdir dados; echo "primeira: $?"
mkdir dados; echo "segunda: $?"
mkdir -p dados2; echo "p1: $?"
mkdir -p dados2; echo "p2: $?"

# Saída real:
# primeira: 0
# mkdir: cannot create directory 'dados': File exists
# segunda: 1
# p1: 0
# p2: 0`
          ),
          sl(
            'Segredos e o histórico do terminal',
            'O shell costuma guardar o histórico dos comandos digitados, e ferramentas, logs de pipeline e telas compartilhadas podem exibir a linha inteira. Por isso, um segredo (senha, chave de acesso, token) escrito direto no comando, como em export CHAVE=<valor real>, fica registrado em texto puro. Exemplo inseguro: digitar a chave dentro do comando. Correção: guardar o segredo em um gerenciador de segredos ou ler de um prompt que não exibe nem grava o que foi digitado, usar credenciais temporárias, e nos exemplos e estudos usar apenas placeholders, como <SEGREDO>. Se um segredo foi digitado por engano, trate como vazado: revogue e troque a credencial. Nunca coloque segredos em scripts nem em repositórios.'
          ),
          sl(
            'Boas práticas para scripts de IaC',
            'Resumo para trabalhar bem: leia o que o comando faz antes de rodar; teste em laboratório; confira o código de saída e pare se algo falhar; prefira operações que podem ser repetidas sem efeito colateral (como mkdir -p); use variáveis para valores que mudam entre ambientes; guarde os scripts no Git, para revisão por outra pessoa; e use credenciais com o mínimo de poder. Quando o script começar a crescer e a decidir o que criar ou alterar, é sinal de que uma ferramenta declarativa é a melhor escolha. Daqui para frente o curso mostra essas ferramentas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Você digitou LOCAL=x no terminal, sem export, e em seguida executou um script que lê a variável LOCAL. O que o script enxerga?', 'c', [
          'O valor x, pois toda variável criada no shell vale para qualquer programa iniciado depois.',
          'O valor x, se o script tiver sido escrito na mesma pasta onde a variável foi criada.',
          'Nada: sem export, a variável existe só no shell atual e o processo filho não a vê.',
          'Um erro de permissão, pois variáveis de ambiente só podem ser lidas por administradores.'
        ], 'Variável criada sem export é só do shell atual; o filho a recebe vazia, como o exemplo mostrou. Não há relação com a pasta nem com permissões de administrador.'),
        mcq('q2', 'Um comando terminou e o código de saída ($?) é 0. O que isso indica, por convenção?', 'a', [
          'Que o comando terminou com sucesso, sem erros sinalizados.',
          'Que o comando falhou e precisa ser executado de novo para corrigir o problema.',
          'Que o comando não escreveu nada na tela, logo nada foi feito.',
          'Que o comando foi interrompido pelo usuário antes de terminar o seu trabalho.'
        ], 'Zero significa sucesso; valores diferentes de zero indicam falha. Um comando pode ter sucesso sem imprimir nada, e a interrupção pelo usuário gera outro código, não zero.'),
        mcq('q3', 'Um script roda mkdir dados duas vezes e, na segunda, termina com código 1. Qual é a melhor correção para o script poder ser repetido?', 'd', [
          'Ignorar o código de saída e continuar o script, já que o erro aparece só na segunda execução.',
          'Apagar a pasta dados antes de cada execução, com um comando de remoção recursiva.',
          'Executar o script uma vez por máquina e anotar isso em um documento.',
          'Trocar por mkdir -p dados, que dá o mesmo resultado e código 0 nas duas execuções.'
        ], 'O -p torna o passo idempotente. Ignorar o código esconde problemas reais, apagar a pasta destrói dados que podiam estar nela e depender de lembrança humana é o problema que a IaC quer evitar.'),
        fill('q4', 'Complete a opção que faz o mkdir não falhar quando a pasta já existe.', `mkdir -p dados2   # primeira vez: cria a pasta
mkdir ___ dados2   # segunda vez: também funciona, código 0`, ['-p'], 'A opção -p cria a pasta se ela não existir e não reclama se já existir, tornando o comando repetível.'),
        mcq('q5', 'Uma pessoa digita no terminal export CHAVE=<valor da chave de acesso> com o valor real, para testar uma ferramenta. Qual é o principal risco?', 'b', [
          'O comando export apaga a chave de acesso dos servidores da nuvem ao ser usado.',
          'O valor fica em texto puro no histórico do terminal e pode aparecer em logs.',
          'A ferramenta de IaC passa a ignorar todas as demais variáveis do ambiente.',
          'O shell converte o valor da chave em outro formato e a chave deixa de funcionar.'
        ], 'O histórico e os logs guardam a linha inteira, inclusive o segredo. O export não apaga chaves nem faz a ferramenta ignorar variáveis, e o shell não altera o valor guardado.'),
        mcq('q6', 'Um script imperativo executa criar-servidor app-1 em cada execução. Rodado duas vezes por engano, o que tende a acontecer, e como uma descrição declarativa evita o problema?', 'b', [
          'Nada muda, pois um segundo comando igual é ignorado pelo provedor.',
          'Podem existir dois servidores ou haver erro; a descrição declarativa afirma que app-1 deve existir e cria só se faltar.',
          'O primeiro servidor é trocado pelo segundo, e a descrição declarativa faz o mesmo.',
          'O script avisa sozinho que o servidor já existe, porque todo script verifica o estado antes de agir.'
        ], 'Passos repetidos podem duplicar ou falhar; a descrição declarativa compara o estado desejado com o atual e só age se houver diferença. Um comando repetido não é ignorado automaticamente, e scripts só verificam se alguém os escreveu assim.'),
        mcq('q7', 'No script, o comando ls arquivo-que-nao-existe termina com código 2 e as linhas seguintes criariam recursos a partir desse arquivo. Qual é a atitude correta?', 'c', [
          'Continuar, pois só o código 1 representa falha e qualquer outro número é aviso.',
          'Continuar, pois a ausência de texto na tela mostra que nada de errado ocorreu.',
          'Tratar como falha e parar, pois o código diferente de zero indica que algo deu errado.',
          'Repetir o comando até o código chegar a 0, sem investigar a causa do erro.'
        ], 'Qualquer valor diferente de zero indica falha, e seguir adiante criaria recursos sobre um erro. A tela sem texto não prova sucesso e repetir sem investigar não resolve um arquivo que não existe.'),
        fill('q8', 'Complete o comando que faz a variável REGIAO ficar visível para os programas filhos.', `___ REGIAO=exemplo-1
bash -c 'echo "filho ve: $REGIAO"'`, ['export'], 'O comando export marca a variável para ser herdada pelos processos iniciados a partir do shell; sem ele, o filho a enxerga vazia.')
      ]
    },
    {
      id: 'icb-04-recursos-de-infraestrutura',
      title: 'Recursos de infraestrutura',
      goal: 'Entender o que é um recurso (tipo, nome e atributos) e representar recursos como dados em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um recurso',
            'Recurso é cada peça de infraestrutura que a descrição declara e que a ferramenta cria e mantém: uma máquina virtual (um computador simulado dentro de outro), uma rede, um disco, um usuário, um registro de DNS (a ligação entre um nome como app.example.com e um endereço IP). A palavra é central em IaC: todo arquivo é, no fundo, uma lista de recursos que se quer ter. Não confunda com recursos de hardware, como memória ou processamento: aqui recurso quer dizer peça declarada.'
          ),
          sl(
            'Tipo, nome e atributos',
            'Todo recurso tem três partes. O tipo diz que espécie de peça é (rede, disco, máquina virtual). O nome identifica aquela peça dentro da descrição (app-1, rede-interna). Os atributos são os detalhes configuráveis: tamanho do disco, faixa de endereços da rede, memória da máquina. Um exemplo cotidiano: o tipo é carro; o nome é o apelido que você dá a ele; os atributos são cor, motor, número de portas. Dois recursos do mesmo tipo podem ter atributos diferentes, mas o nome costuma ser único para cada tipo.'
          ),
          sl(
            'Representando recursos como dados, executado',
            'Em Python, um recurso cabe em um dicionário com as chaves tipo, nome e atributos. Linha a linha: recursos é uma lista com cinco dicionários; o laço imprime tipo, nome e atributos de cada um; Counter, da biblioteca padrão, conta quantos recursos há de cada tipo. Os dados são fictícios (domínio example.com e IP de documentação 203.0.113.10). Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Em ferramentas reais, o formato é o da própria ferramenta (conforme a documentação da ferramenta na versão em uso).',
            `from collections import Counter

recursos = [
    {"tipo": "rede", "nome": "rede-interna", "atributos": {"faixa": "10.0.0.0/24"}},
    {"tipo": "disco", "nome": "disco-dados", "atributos": {"tamanho_gb": 50}},
    {"tipo": "maquina_virtual", "nome": "app-1", "atributos": {"memoria_gb": 2}},
    {"tipo": "usuario", "nome": "usuario-teste", "atributos": {"email": "usuario@example.com"}},
    {"tipo": "dns", "nome": "app", "atributos": {"dominio": "app.example.com", "ip": "203.0.113.10"}},
]

for r in recursos:
    print(r["tipo"], r["nome"], r["atributos"])

print(Counter(r["tipo"] for r in recursos))

# Saída real:
# rede rede-interna {'faixa': '10.0.0.0/24'}
# disco disco-dados {'tamanho_gb': 50}
# maquina_virtual app-1 {'memoria_gb': 2}
# usuario usuario-teste {'email': 'usuario@example.com'}
# dns app {'dominio': 'app.example.com', 'ip': '203.0.113.10'}
# Counter({'rede': 1, 'disco': 1, 'maquina_virtual': 1, 'usuario': 1, 'dns': 1})`
          ),
          sl(
            'Atributos sensíveis e segurança por padrão',
            'Alguns atributos são decisões de segurança: se o disco é criptografado, se a rede aceita acesso de qualquer lugar, quem pode usar o usuário. Escreva-os de forma explícita e segura por padrão: disco criptografado, sem acesso público e com registros (logs) ligados. Atenção especial a atributos que guardam dados de pessoas (como um e-mail de usuário): use só o necessário e, em exemplos, apenas dados fictícios. Segredos como senhas ou chaves nunca são atributos escritos no arquivo; eles vêm de um cofre de segredos, tema que aparece mais adiante no curso.'
          ),
          sl(
            'Erros comuns com recursos',
            'Erro 1: confundir tipo com nome (o tipo é a categoria; o nome é a identificação). Erro 2: repetir o mesmo nome para dois recursos do mesmo tipo, o que confunde a ferramenta. Erro 3: esquecer um atributo obrigatório, como o tamanho de um disco. Erro 4: confundir recurso (a peça declarada no arquivo) com o objeto que realmente existe no provedor; um é a descrição, o outro é a coisa criada a partir dela. Nas próximas lições, essa diferença entre o que está escrito e o que existe será a base do plano.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um recurso no vocabulário de IaC?', 'a', [
          'Uma peça de infraestrutura declarada na descrição, como uma rede, um disco ou uma máquina virtual.',
          'O dinheiro reservado no orçamento para pagar a infraestrutura do mês.',
          'A pessoa da equipe responsável por escrever os arquivos de configuração.',
          'A quantidade de memória e de processamento disponível em um servidor.'
        ], 'Em IaC, recurso é a peça declarada. Memória e processamento são recursos de hardware (outro sentido da palavra), orçamento é custo e a pessoa da equipe é um profissional.'),
        mcq('q2', 'Em um recurso com tipo maquina_virtual, nome app-1 e atributo memoria_gb igual a 2, o que é app-1?', 'd', [
          'A ferramenta que será usada para criar a máquina virtual.',
          'O tipo do recurso, que diz que espécie de peça ele é.',
          'Um atributo, que configura um detalhe da peça.',
          'O nome, que identifica a peça.'
        ], 'app-1 identifica a peça: é o nome. O tipo é maquina_virtual, o atributo é memoria_gb e a ferramenta não aparece no recurso.'),
        mcq('q3', 'Qual das opções traz um recurso do tipo registro de DNS?', 'a', [
          'A ligação entre app.example.com e o endereço 203.0.113.10.',
          'Um disco de 50 GB que guarda os dados de um banco.',
          'Uma faixa de endereços 10.0.0.0/24 usada por uma rede interna.',
          'Um usuário com permissão de leitura em um ambiente de teste.'
        ], 'DNS relaciona nomes a endereços. O disco é armazenamento, a faixa é um atributo de rede e o usuário é outro tipo de recurso.'),
        fill('q4', 'Complete o recurso: o tipo do recurso a seguir é ___.', `recurso = {"tipo": "___", "nome": "disco-dados", "atributos": {"tamanho_gb": 50}}`, ['disco'], 'Um recurso de nome disco-dados com tamanho_gb como atributo é do tipo disco.'),
        mcq('q5', 'Em um recurso do tipo disco, qual item é um atributo?', 'b', [
          'O arquivo de texto em que o recurso foi declarado.',
          'O tamanho em gigabytes do disco, como 50.',
          'A palavra disco, que diz que espécie de peça ele é.',
          'O nome disco-dados, que identifica essa peça entre as outras.'
        ], 'Atributos são detalhes configuráveis, como o tamanho. A palavra disco é o tipo, disco-dados é o nome e o arquivo é onde a descrição vive.'),
        mcq('q6', 'Uma pessoa declara dois discos do mesmo tipo e com o mesmo nome. Qual é o problema?', 'a', [
          'A ferramenta não distingue as peças, e a descrição fica ambígua.',
          'Não há problema: o nome é só enfeite e não é usado pela ferramenta.',
          'Os discos ficam mais lentos por terem nomes idênticos.',
          'O provedor cobra em dobro por nomes repetidos.'
        ], 'O nome identifica a peça na descrição; repetido, impede saber qual recurso é qual. Nomes não afetam velocidade, nem cobrança, e a ideia de enfeite é falsa.'),
        mcq('q7', 'Qual atributo de um disco é uma boa decisão de segurança por padrão?', 'a', [
          'Disco cifrado e sem acesso público.',
          'Acesso público ligado para facilitar o teste do time.',
          'Criptografia desligada para ganhar velocidade.',
          'Uma senha de administrador escrita como atributo, para a ferramenta usar.'
        ], 'Segurança por padrão é cifrar e restringir acesso. Acesso público facilita vazamentos, desligar criptografia reduz proteção e senha em atributo é segredo em arquivo, o que nunca deve ocorrer.'),
        fill('q8', 'Complete o laço que mostra o nome de cada recurso.', `for r in recursos:
    print(r["___"])`, ['nome'], 'Cada recurso é um dicionário; a chave nome guarda a identificação da peça.')
      ]
    },
    {
      id: 'icb-05-arquivos-de-configuracao-json-yaml-e-toml',
      title: 'Arquivos de configuração: JSON, YAML e TOML',
      goal: 'Ler e escrever texto estruturado em JSON e TOML, conhecer o YAML e evitar os erros de sintaxe mais comuns.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Texto estruturado que máquinas leem',
            'Uma ferramenta de IaC precisa ler uma descrição que seja ao mesmo tempo fácil para pessoas e sem ambiguidade para o programa. Por isso se usam formatos de texto estruturado: regras fixas de como escrever números, textos, listas e grupos de valores. Os três mais comuns são JSON, YAML e TOML. Todos expressam a mesma ideia (chaves com valores, que podem ser números, textos, verdadeiro/falso, listas e grupos de chaves) com sintaxes diferentes. Cada ferramenta de IaC usa um ou mais deles, ou uma linguagem própria; confira na documentação da ferramenta.'
          ),
          sl(
            'JSON',
            'JSON (JavaScript Object Notation) usa chaves { } para grupos de pares chave: valor, colchetes [ ] para listas, textos SEMPRE entre aspas duplas, números sem aspas e os valores true, false e null. Exemplo: {"nome": "app-1", "portas": [80, 443], "publico": false}. Regras que costumam derrubar iniciantes: não aceita comentários, não aceita vírgula depois do último item e não aceita aspas simples. É muito usado para troca de dados entre programas e em APIs.'
          ),
          sl(
            'TOML e YAML (ilustrativo)',
            'TOML escreve chave = valor, agrupa em seções entre colchetes e aceita comentários com #. YAML usa indentação (espaços no começo da linha) para mostrar o que pertence a quê, aceita comentários com # e é muito comum em ferramentas de contêineres e automação. Atenção: em YAML a indentação faz parte do significado e deve ser feita com espaços, não com tabulação. O exemplo abaixo mostra o mesmo conteúdo nos dois formatos. O YAML é APENAS ILUSTRATIVO, não executado aqui: a biblioteca padrão do Python não lê YAML. A sintaxe exata pode mudar conforme a documentação da ferramenta em uso.',
            `# TOML
nome = "app-1"
portas = [80, 443]

[disco]
tamanho_gb = 50

# YAML (ilustrativo, não executado aqui)
nome: app-1
portas:
  - 80
  - 443
disco:
  tamanho_gb: 50`
          ),
          sl(
            'Lendo e escrevendo, executado',
            'Linha a linha: json.loads transforma um texto JSON em dicionário Python; json.dumps faz o caminho inverso e indent=2 deixa a saída legível; tomllib.loads (biblioteca padrão do Python) lê TOML, mas só lê, não escreve. Os dois try/except mostram os erros mais comuns: uma vírgula sobrando e aspas simples em JSON. A mensagem do Python diz a linha e a coluna do problema: leia-a, ela ajuda. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `import json
import tomllib

texto_json = '{"nome": "app-1", "portas": [80, 443], "publico": false}'
dados = json.loads(texto_json)
print(dados["portas"][1])
print(json.dumps(dados, indent=2))

texto_toml = """
nome = "app-1"
portas = [80, 443]

[disco]
tamanho_gb = 50
"""
dados2 = tomllib.loads(texto_toml)
print(dados2)
print(dados2["disco"]["tamanho_gb"])

try:
    json.loads('{"nome": "app-1",}')
except json.JSONDecodeError as erro:
    print("erro:", erro)

try:
    json.loads("{'nome': 'app-1'}")
except json.JSONDecodeError as erro:
    print("erro:", erro)

# Saída real:
# 443
# {
#   "nome": "app-1",
#   "portas": [
#     80,
#     443
#   ],
#   "publico": false
# }
# {'nome': 'app-1', 'portas': [80, 443], 'disco': {'tamanho_gb': 50}}
# 50
# erro: Expecting property name enclosed in double quotes: line 1 column 18 (char 17)
# erro: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)`
          ),
          sl(
            'Erros comuns e cuidados',
            'Erros de sintaxe frequentes: vírgula sobrando no fim da lista em JSON; aspas simples em JSON; comentário em JSON; tabulação em vez de espaços em YAML; indentação errada, que muda o significado do arquivo em vez de apenas dar erro; esquecer de fechar aspas ou colchetes. Boas práticas: usar um editor que valide o formato e validar o arquivo ANTES de aplicar. Cuidados de segurança: esses arquivos costumam ir para um repositório, então senhas, chaves e tokens NUNCA são escritos neles (use um cofre de segredos ou variáveis de ambiente injetadas pelo pipeline). Nos exemplos usamos apenas dados fictícios.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença essencial entre JSON, YAML e TOML?', 'd', [
          'Apenas o JSON pode ser lido por programas; os outros dois são feitos só para leitura por pessoas.',
          'São três nomes diferentes para exatamente o mesmo arquivo, com a mesma sintaxe.',
          'JSON guarda números, YAML guarda textos e TOML guarda listas de valores.',
          'Expressam estruturas parecidas, com sintaxes diferentes para os mesmos tipos de valores.'
        ], 'Os três representam chaves, valores, listas e grupos, mas escrevem de maneira diferente. Nenhum se restringe a um tipo de dado, os três são lidos por programas e não compartilham a mesma sintaxe.'),
        mcq('q2', 'Qual destas linhas é JSON inválido?', 'b', [
          '{"nome": "app-1", "portas": [80, 443]}',
          '{"nome": "app-1", "portas": [80, 443],}',
          '{"publico": false, "disco": {"tamanho_gb": 50}}',
          '["app-1", "app-2"]'
        ], 'A vírgula depois do último par torna o JSON inválido. Os outros três exemplos seguem a sintaxe: chaves entre aspas duplas, listas entre colchetes e ausência de vírgula final.'),
        mcq('q3', 'Em YAML, o que indica que uma linha pertence a um grupo?', 'c', [
          'Uma palavra reservada begin na linha de cima.',
          'As chaves { } que envolvem o grupo, como no JSON.',
          'A indentação em relação à linha anterior.',
          'O ponto e vírgula colocado ao fim da linha anterior.'
        ], 'YAML usa indentação por espaços para agrupar. Chaves são do JSON, ponto e vírgula e begin não fazem parte da sintaxe do YAML.'),
        fill('q4', 'Complete a função que lê um texto JSON e devolve um dicionário.', `import json
dados = json.___('{"nome": "app-1"}')
print(dados["nome"])`, ['loads'], 'json.loads recebe um texto JSON e devolve o dicionário correspondente; json.dumps faria o caminho oposto.'),
        mcq('q5', 'Por que a chamada json.loads com o texto {\'nome\': \'app-1\'}, escrito com aspas simples, falha?', 'b', [
          'O nome app-1 contém um hífen, e o JSON proíbe hífens em qualquer valor.',
          'O JSON exige aspas duplas em chaves e textos, e o exemplo usa simples.',
          'O JSON não aceita texto como valor, só números.',
          'A função json.loads só consegue ler listas, e não dicionários.'
        ], 'O erro é de aspas. JSON aceita textos como valores, json.loads lê dicionários e listas e o hífen dentro de um texto é permitido.'),
        mcq('q6', 'Qual cuidado vale ao escrever arquivos de configuração que irão para um repositório?', 'c', [
          'Colocar as senhas em um comentário, pois a ferramenta ignora comentários.',
          'Cifrar só o nome do arquivo, mantendo o conteúdo legível para todos.',
          'Manter senhas, chaves e tokens fora do arquivo, injetando-os por um cofre de segredos ou pelo pipeline.',
          'Escrever as senhas em letras maiúsculas, para que fiquem destacadas.'
        ], 'Segredo não deve estar no repositório. Letras maiúsculas e comentários não protegem nada (o histórico guarda tudo) e cifrar só o nome do arquivo deixa o conteúdo exposto.'),
        mcq('q7', 'Um arquivo YAML mudou de comportamento depois que alguém alinhou uma linha com dois espaços a mais. Qual explicação é a correta?', 'b', [
          'Espaços extras geram erro de sintaxe, e a ferramenta recusa o arquivo.',
          'Em YAML a indentação faz parte do significado, então mudar os espaços pode mudar a que grupo a linha pertence.',
          'O editor de texto reescreve o conteúdo do arquivo toda vez que ele é salvo.',
          'O YAML ignora espaços, então o problema deve ser do servidor.'
        ], 'A indentação define a estrutura; mudá-la pode produzir um arquivo válido, porém com outro significado. YAML não ignora espaços, nem todo espaço extra vira erro e editores não reescrevem o conteúdo por si.'),
        fill('q8', 'Complete: o módulo da biblioteca padrão que lê TOML se chama ___.', `import tomllib
dados = ___.loads('nome = "app-1"')`, ['tomllib'], 'A biblioteca padrão do Python traz tomllib para ler TOML; ela não escreve arquivos TOML.')
      ]
    },
    {
      id: 'icb-06-declarativo-x-imperativo',
      title: 'Declarativo x imperativo',
      goal: 'Distinguir descrever o resultado desejado (declarativo) de listar os passos para chegar a ele (imperativo).',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Imperativo: a lista de passos',
            'No estilo imperativo você escreve COMO chegar ao resultado: uma sequência de ordens a executar, na ordem certa, com todas as verificações. Exemplo de receita imperativa: pegue um ovo, quebre, bata, misture na farinha, leve ao forno por 40 minutos. Em infraestrutura: crie a rede; se o servidor app-1 não existir, crie-o; abra a porta 80. Quem escreve é responsável por pensar em cada situação (e se o servidor já existe? e se a rede falhou?). Esse estilo é natural para quem programa e é útil para tarefas pontuais.'
          ),
          sl(
            'Declarativo: o resultado desejado',
            'No estilo declarativo você escreve O QUE quer no final, e um programa calcula os passos. Receita declarativa: «um bolo de chocolate para oito pessoas»; quem executa decide como. Em infraestrutura: «devem existir os servidores app-1, app-2 e app-3». Se app-1 já existe, a ferramenta cria só os que faltam; se algo sobra, ela pode remover. Muitas ferramentas de IaC são declarativas (como categoria, Terraform/OpenTofu, CloudFormation e a maioria dos manifestos de Kubernetes), mas outras permitem estilo imperativo; confira a documentação da ferramenta em uso.'
          ),
          sl(
            'Lado a lado, executado',
            'Linha a linha: no bloco imperativo, existentes é a lista do que já há; o laço percorre três nomes, pula se o nome estiver em existentes e, senão, cria e acrescenta. No bloco declarativo, desejado e atual são conjuntos (set); a subtração desejado - atual dá o que falta criar, e atual - desejado dá o que sobra. Repare que no declarativo não há if por servidor: a diferença entre os dois conjuntos faz esse trabalho. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `existentes = ["app-1"]

# Imperativo: lista de passos, quem escreve decide e confere tudo
print("--- imperativo ---")
for nome in ["app-1", "app-2", "app-3"]:
    if nome in existentes:
        print("pular", nome, "(ja existe)")
    else:
        print("criar", nome)
        existentes.append(nome)

# Declarativo: so o resultado; um programa calcula os passos
print("--- declarativo ---")
desejado = {"app-1", "app-2", "app-3"}
atual = {"app-1"}
for nome in sorted(desejado - atual):
    print("criar", nome)
print("sobrando:", sorted(atual - desejado))

# Saída real:
# --- imperativo ---
# pular app-1 (ja existe)
# criar app-2
# criar app-3
# --- declarativo ---
# criar app-2
# criar app-3
# sobrando: []`
          ),
          sl(
            'Vantagens, limites e quando usar cada um',
            'O declarativo é mais curto de ler, mais fácil de revisar (a revisão vê o resultado, não uma novela de passos) e seguro para repetir. O custo é abrir mão do controle fino da ordem e depender do motor da ferramenta, o que exige confiar nele e entender seu plano. O imperativo dá controle total e é bom para tarefas pontuais (migração de dados, um reparo único), mas fica longo, frágil e fácil de errar quando o ambiente já tem coisas criadas. Na prática, equipes costumam usar os dois: declarativo para o que deve existir e imperativo para ações pontuais.'
          ),
          sl(
            'Erros comuns de iniciantes',
            'Erro 1: achar que declarativo significa «sem programar»: ainda há lógica, só não é a lista de passos. Erro 2: escrever dentro de uma descrição declarativa passos escondidos que dependem de ordem, o que quebra a repetibilidade. Erro 3: esquecer que, ao tirar um item da descrição declarativa, a ferramenta pode REMOVER o recurso real. Por isso a revisão do plano é essencial e recursos críticos devem ter proteção contra exclusão, assunto das próximas lições. Um cuidado de segurança: nenhum dos estilos protege segredos sozinho; senhas e chaves não entram em nenhum dos dois.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual alternativa descreve o estilo declarativo?', 'c', [
          'Escrever, passo a passo, tudo o que o programa deve fazer, na ordem exata.',
          'Executar os comandos manualmente, um por vez, em um terminal.',
          'Escrever o resultado desejado e deixar um programa calcular os passos.',
          'Gravar um vídeo das telas do painel para que outra pessoa repita.'
        ], 'Declarativo descreve o quê, e o motor decide o como. A lista de passos é o estilo imperativo, e comandos manuais ou vídeo do painel não são descrição formal que uma ferramenta execute.'),
        mcq('q2', 'Qual destas frases é declarativa?', 'd', [
          'Rode o script criar.sh duas vezes por semana para ter servidores.',
          'Crie app-1; depois, se app-2 não existir, crie app-2 e acrescente 2 GB.',
          'Abra o painel, clique em novo servidor, digite app-1 e confirme.',
          'Devem existir app-1 e app-2, com 2 GB cada.'
        ], 'Descrever o estado final é declarativo. As outras três listam ações (cliques, comandos ou rotina agendada), que são imperativas.'),
        mcq('q3', 'Em um modelo declarativo, o que costuma acontecer com um servidor que existe, mas foi removido da descrição?', 'b', [
          'Ele é movido automaticamente para outra região do provedor.',
          'A ferramenta pode planejar removê-lo, para igualar o real à descrição.',
          'Ele é congelado em um estado de espera até alguém digitar o nome dele.',
          'Ele fica intacto, pois a ferramenta só sabe criar coisas, nunca remover.'
        ], 'O modelo declarativo busca igualar real e descrito, e isso inclui remover o que sobra (por isso o plano deve ser lido). A ferramenta sabe remover, não move para outra região e não congela recursos.'),
        fill('q4', 'Complete: a operação desejado - atual calcula o que falta ___.', `# desejado - atual mostra o que falta ___
for nome in sorted(desejado - atual):
    print("criar", nome)`, ['criar'], 'A diferença desejado - atual é o conjunto do que se quer e ainda não existe, ou seja, o que falta criar.'),
        mcq('q5', 'Qual é uma vantagem do declarativo para revisão?', 'd', [
          'O arquivo declarativo é menor que o imperativo em qualquer caso.',
          'A revisão deixa de ser necessária, porque não há como declarar algo errado.',
          'O revisor não precisa mais ler o arquivo, pois a ferramenta já garante que está correto.',
          'A pessoa que revisa lê o resultado desejado, sem precisar simular passo a passo o que o script faria.'
        ], 'Ler o estado final é mais simples do que acompanhar passos. O arquivo ainda precisa de revisão, tamanho não é garantido e declarações também podem estar erradas, como uma porta aberta demais.'),
        mcq('q6', 'Quando o estilo imperativo é mais adequado?', 'd', [
          'Quando se quer que a ferramenta remova sozinha os recursos que sobraram.',
          'Quando se quer descrever a rede de uma empresa inteira e mantê-la por anos.',
          'Quando é preciso que qualquer pessoa leia o resultado desejado sem conhecer passos.',
          'Em uma tarefa pontual, como uma migração de dados feita uma única vez, que exige uma ordem exata de passos.'
        ], 'Tarefas únicas e sequenciais combinam com imperativo. Manter o desejado por anos, resultado legível e remoção de sobras são pontos fortes do declarativo.'),
        mcq('q7', 'Uma pessoa retira app-3 do arquivo declarativo e aplica a mudança sem ler o plano. O que pode ocorrer?', 'c', [
          'O arquivo volta ao estado anterior sozinho, desfazendo a edição.',
          'Nada muda, pois a ferramenta só lê o arquivo na primeira execução.',
          'Ele pode ser removido, com os dados que guardava.',
          'Os dados de app-3 são copiados para os outros servidores automaticamente.'
        ], 'Remover do arquivo costuma resultar em remoção real; daí a importância de ler o plano e de proteger recursos críticos. A ferramenta lê o arquivo em cada execução, não copia dados e não desfaz edições.'),
        fill('q8', 'Complete a subtração de conjuntos que mostra o que sobrou no ambiente.', `desejado = {"app-1"}
atual = {"app-1", "app-9"}
print(sorted(atual ___ desejado))`, ['-'], 'atual - desejado devolve o que existe e não está descrito, ou seja, o que sobra e poderia ser removido.')
      ]
    },
    {
      id: 'icb-07-estado-desejado-e-estado-atual',
      title: 'Estado desejado e estado atual',
      goal: 'Diferenciar o que a descrição declara do que existe de fato e calcular a diferença entre os dois.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dois retratos da infraestrutura',
            'Estado é o conjunto de peças existentes com suas características em um instante. O estado desejado é o que a descrição declara que deveria existir (é o seu arquivo). O estado atual é o que realmente existe no provedor agora. Exemplo cotidiano: a lista de compras é o desejado; o que está na geladeira é o atual; a diferença é o que você precisa comprar (e, às vezes, o que precisa jogar fora). Toda ferramenta declarativa de IaC trabalha comparando esses dois retratos.'
          ),
          sl(
            'A diferença entre eles',
            'Comparando desejado e atual, aparecem três situações para cada peça. Está no desejado e não no atual: criar. Está nos dois, mas com atributos diferentes: alterar (algumas mudanças exigem recriar a peça, o que pode apagar dados, e por isso o plano precisa ser lido). Está no atual e não no desejado: remover. Se o atual já é igual ao desejado, não há nada a fazer. Esse conjunto de ações é o que as ferramentas chamam de plano, tema da lição sobre o ciclo escrever, planejar e aplicar.'
          ),
          sl(
            'Simulação executada',
            'Linha a linha: desejado e atual são dicionários de nome para atributos; calcular_plano percorre o desejado (se o nome não existe no atual, criar; se existe com atributos diferentes, alterar); depois percorre o atual e marca para remover o que não está no desejado. O resultado é uma lista de ações. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `desejado = {
    "app-1": {"memoria_gb": 4},
    "app-2": {"memoria_gb": 2},
}
atual = {
    "app-1": {"memoria_gb": 2},
    "app-old": {"memoria_gb": 1},
}

def calcular_plano(desejado, atual):
    plano = []
    for nome, attrs in desejado.items():
        if nome not in atual:
            plano.append(("criar", nome))
        elif atual[nome] != attrs:
            plano.append(("alterar", nome))
    for nome in atual:
        if nome not in desejado:
            plano.append(("remover", nome))
    return plano

for acao, nome in calcular_plano(desejado, atual):
    print(acao, nome)

# Saída real:
# alterar app-1
# criar app-2
# remover app-old`
          ),
          sl(
            'Onde a ferramenta guarda o que sabe',
            'Para comparar, a ferramenta precisa saber o que ela já criou. Muitas ferramentas guardam isso em um arquivo ou serviço de estado: um registro das peças gerenciadas e seus atributos. Esse arquivo é sensível: pode conter endereços, identificadores e até valores secretos que passaram pelos recursos. Por isso ele não vai para o repositório comum, deve ficar em local com acesso restrito e criptografado, e com bloqueio para que duas pessoas não apliquem ao mesmo tempo (detalhes mais adiante no curso). Aqui, a variável atual faz o papel desse registro.'
          ),
          sl(
            'Erros comuns e deriva',
            'Erro 1: achar que o arquivo mostra a realidade. Ele mostra o desejo; a realidade pode ter mudado por mãos humanas (deriva). Quando alguém altera o painel por fora, o atual deixa de bater com o último registro, e a ferramenta pode desfazer a mudança manual na próxima aplicação. Erro 2: confundir estado desejado com estado atual ao ler um plano. Erro 3: mexer à mão no arquivo de estado, o que pode fazer a ferramenta perder o rastro de peças reais. Tratar o estado com os mesmos cuidados de segurança e de acesso que a própria infraestrutura é parte da prática segura.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é o estado desejado em IaC?', 'd', [
          'O que a pessoa lembra ter criado no mês passado.',
          'O que o provedor recomenda como configuração ideal para os clientes.',
          'O que existe de fato no provedor de nuvem neste momento.',
          'O que a descrição declara que deve existir, com seus atributos.'
        ], 'Desejado é o que o arquivo declara. O que existe de verdade é o estado atual; a memória de alguém e as recomendações do provedor não são o desejado.'),
        mcq('q2', 'Estado atual é igual ao estado desejado. O que a ferramenta deve fazer?', 'a', [
          'Nada: não há diferença, então não há ação a executar.',
          'Alterar os atributos das peças para valores padrão.',
          'Recriar as peças para confirmar que estão funcionando.',
          'Remover tudo e criar de novo, para garantir limpeza.'
        ], 'Sem diferença, não há ação. Recriar, destruir ou resetar sem motivo seria desperdício e perigoso.'),
        mcq('q3', 'Uma peça está no desejado, mas não existe no atual. Qual ação o plano indica?', 'c', [
          'Ignorar a peça, pois ela não existe.',
          'Remover a peça.',
          'Criar a peça.',
          'Alterar os atributos da peça.'
        ], 'O que se quer e ainda não existe precisa ser criado. Remover seria para o caso inverso, alterar exige que a peça exista e ignorar deixaria o ambiente diferente do descrito.'),
        fill('q4', 'Complete: peça que existe no atual e não está no desejado deve ser ___.', `# existe no atual e nao esta no desejado: remover
for nome in atual:
    if nome not in desejado:
        plano.append(("___", nome))`, ['remover'], 'O que sobra no ambiente, mas não está descrito, é planejado para remoção.'),
        mcq('q5', 'Considere desejado = app-1 (4 GB) e app-2 (2 GB); atual = app-1 (2 GB) e app-old (1 GB). Qual é o plano?', 'a', [
          'Alterar app-1, criar app-2 e remover app-old.',
          'Alterar app-1, remover app-2 e depois criar app-old.',
          'Sem ação, pois app-1 já existe.',
          'Criar app-1, criar app-2 e remover app-old.'
        ], 'app-1 existe nos dois, mas com memória diferente (alterar); app-2 falta (criar); app-old sobra (remover). As demais trocam as ações ou ignoram a diferença de memória.'),
        mcq('q6', 'Por que o arquivo de estado deve ter acesso restrito e ser criptografado?', 'a', [
          'Porque pode conter identificadores, endereços e até valores secretos dos recursos gerenciados.',
          'Porque o provedor cobra uma taxa a cada leitura do arquivo.',
          'Porque ele é muito grande e ocupa espaço demais no repositório.',
          'Porque ele só funciona se ninguém o ler antes da ferramenta.'
        ], 'O estado é sensível pelo que contém. Tamanho, restrição de leitura como condição técnica e taxa por leitura não são motivos reais.'),
        mcq('q7', 'Alguém altera um servidor direto no painel, fora do arquivo. Na próxima aplicação, o que a ferramenta tende a fazer?', 'd', [
          'Aceitar a mudança manual como a nova descrição e reescrever o arquivo.',
          'Apagar o arquivo de estado para recomeçar do zero.',
          'Cancelar a aplicação e bloquear a conta de quem alterou o painel.',
          'Detectar a diferença e planejar desfazer a mudança manual.'
        ], 'A comparação desejado x atual revela a deriva e o plano tende a reverter a mudança. A ferramenta não reescreve o arquivo sozinha, não apaga o estado e não bloqueia contas.'),
        fill('q8', 'Complete a condição que marca uma peça para criar.', `for nome, attrs in desejado.items():
    if nome ___ in atual:
        plano.append(("criar", nome))`, ['not'], 'A condição if nome not in atual identifica o que está no desejado e ainda não existe no atual.')
      ]
    },
    {
      id: 'icb-08-idempotencia',
      title: 'Idempotência',
      goal: 'Entender que aplicar a mesma descrição várias vezes dá o mesmo resultado, e distinguir operações idempotentes das que não são.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é idempotência',
            'Uma operação é idempotente quando executá-la uma vez ou várias vezes produz o mesmo resultado final. A palavra é difícil, a ideia não: apertar o botão de ligar de um elevador já chamado não chama mais elevadores. Em infraestrutura: «garanta que exista o servidor app-1» é idempotente (se já existe, nada muda); «crie um servidor» não é (cada execução cria um novo). Em linha de comando, um exemplo clássico é mkdir -p pasta, que não falha nem duplica se a pasta já existe.'
          ),
          sl(
            'Executado: sem e com idempotência',
            'Linha a linha: no primeiro bloco, adicionar acrescenta o nome a uma lista a cada chamada; chamar duas vezes deixa o nome duplicado (não idempotente). No segundo bloco, garantir grava os dados no dicionário usando o nome como chave; chamar duas vezes deixa só uma entrada, com o mesmo valor (idempotente). A diferença está em descrever «o que deve existir» em vez de «o que fazer agora». Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `# Nao idempotente: cada execucao muda o resultado
servidores = []
def adicionar(nome):
    servidores.append(nome)

adicionar("app-1")
adicionar("app-1")
print("nao idempotente:", servidores)

# Idempotente: garante que o servidor exista, sem duplicar
servidores = {}
def garantir(nome, memoria_gb):
    servidores[nome] = {"memoria_gb": memoria_gb}

garantir("app-1", 2)
garantir("app-1", 2)
print("idempotente:", servidores)

# Saída real:
# nao idempotente: ['app-1', 'app-1']
# idempotente: {'app-1': {'memoria_gb': 2}}`
          ),
          sl(
            'Executado: o mesmo comando, duas vezes',
            'No terminal Linux, mkdir cria uma pasta. Executado de verdade em uma pasta temporária: a primeira chamada de mkdir dados funciona (código de saída 0, que significa sucesso); a segunda falha, pois a pasta já existe (código 1). Com a opção -p, mkdir -p dados garante que a pasta exista e não reclama se ela já estiver lá: as duas chamadas terminam com sucesso e o resultado final é o mesmo, uma pasta dados. O echo mostra o código de saída do comando anterior ($?). Para mais comandos de terminal, veja o curso de Linux.',
            `mkdir dados; echo "codigo: $?"
mkdir dados; echo "codigo: $?"
mkdir -p dados; echo "codigo: $?"
mkdir -p dados; echo "codigo: $?"

# Saída real:
# codigo: 0
# mkdir: cannot create directory 'dados': File exists
# codigo: 1
# codigo: 0
# codigo: 0`
          ),
          sl(
            'Por que isso importa',
            'Reexecução segura: se uma aplicação falha no meio (a rede caiu, o tempo esgotou), basta rodar de novo, sem medo de duplicar o que já foi criado. Pipelines (automações que rodam as mudanças a cada alteração aprovada) rodam a mesma descrição várias vezes; sem idempotência cada execução poderia criar servidores extras, gerando custo e superfície de ataque. Também ajuda a detectar deriva: rodar de novo mostra o que mudou por fora. Ferramentas declarativas buscam ser idempotentes porque calculam a diferença entre desejado e atual.'
          ),
          sl(
            'Nem tudo é idempotente',
            'Idempotente não quer dizer «não faz nada»: na primeira execução ela cria ou altera; nas seguintes, nada precisa mudar. Algumas ações são naturalmente não idempotentes: enviar um e-mail, cobrar um cliente, gerar um número sequencial, acrescentar uma linha a um arquivo sem checar se já existe. Em scripts imperativos, a idempotência não vem de graça: é preciso escrever a verificação «já existe?» (como o if do exemplo imperativo visto antes). Repare que idempotência não é o mesmo que ser seguro: um comando idempotente que remove um recurso crítico continua removendo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa dizer que uma operação é idempotente?', 'c', [
          'Ela só pode ser executada uma única vez, e a segunda tentativa é bloqueada.',
          'Ela gera um resultado diferente a cada execução.',
          'Repetir a execução leva ao mesmo resultado final.',
          'Ela não altera nada no ambiente, nem na primeira execução.'
        ], 'Idempotência é o resultado final igual após repetições. Bloquear a segunda vez é outro mecanismo, resultado diferente a cada vez é o oposto e não fazer nada nem na primeira execução não é a ideia.'),
        mcq('q2', 'Qual destas operações é idempotente?', 'b', [
          'Acrescentar uma nova linha ao final de um arquivo a cada execução.',
          'Garantir que exista a pasta dados, sem falhar se ela já existir.',
          'Criar um servidor novo, com um identificador novo, a cada execução.',
          'Enviar um e-mail de aviso a cada execução.'
        ], 'Garantir a existência é idempotente. Acrescentar linha, criar servidor novo e enviar e-mail mudam o resultado a cada repetição.'),
        mcq('q3', 'Uma aplicação falhou no meio por queda de rede. Por que a idempotência ajuda?', 'd', [
          'Porque a ferramenta apaga tudo e recomeça, o que dispensa a conferência.',
          'Porque a falha de rede é corrigida automaticamente pela ferramenta.',
          'Porque o plano não precisa ser lido, já que o resultado é igual.',
          'Porque dá para rodar de novo, sem duplicar o que já existe, até terminar.'
        ], 'A repetição segura é o benefício principal. A ferramenta não apaga tudo por si só, não corrige a rede e o plano continua importante para ver o que será feito.'),
        fill('q4', 'Complete: uma operação que dá o mesmo resultado ao ser repetida é ___.', `# aplicar duas vezes = aplicar uma vez
# a operacao e ___`, ['idempotente'], 'Esse é o nome da propriedade: idempotente.'),
        mcq('q5', 'Observe a função: def adicionar(nome): lista.append(nome). Chamar adicionar(\'app-1\') duas vezes deixa a lista com [\'app-1\', \'app-1\']. Por que ela não é idempotente?', 'c', [
          'Porque a função recebe um parâmetro de texto, e funções com parâmetro não podem ser idempotentes.',
          'Porque a lista é uma estrutura que não permite repetir nomes.',
          'Porque cada chamada muda o resultado, repetindo o nome na lista.',
          'Porque a função usa append, que é um comando proibido em Python.'
        ], 'O resultado muda com cada chamada. Ter parâmetro não impede idempotência, listas permitem repetição e append é permitido.'),
        mcq('q6', 'Uma operação idempotente, mas que remove um banco de dados crítico, é segura?', 'a', [
          'Não: repetir não muda o efeito final, mas o efeito já é destrutivo; é preciso proteção contra exclusão e revisão.',
          'Não, mas só porque operações idempotentes não podem remover recursos.',
          'Sim, porque idempotência garante que nada de ruim aconteça.',
          'Sim, porque o banco é recriado sozinho na segunda execução.'
        ], 'Idempotência diz respeito à repetição, não à segurança do efeito. O banco não volta sozinho, e operações idempotentes podem sim remover recursos.'),
        mcq('q7', 'Qual cenário tende a ser não idempotente em um script imperativo sem verificações?', 'a', [
          'Um script que cria um servidor novo a cada vez que roda.',
          'Um script que lê o estado atual e só cria o que falta.',
          'Um script que usa um comando que garante a existência de uma pasta.',
          'Um script que grava sempre o mesmo valor em uma chave de configuração.'
        ], 'Sem verificar o que existe, cada execução cria mais um servidor. As demais alternativas verificam o estado ou gravam o mesmo valor, mantendo o resultado.'),
        fill('q8', 'Complete a função idempotente: ela grava o servidor usando o nome como ___.', `servidores = {}
def garantir(nome, memoria_gb):
    servidores[___] = {"memoria_gb": memoria_gb}`, ['nome'], 'Usar o nome como chave faz com que repetir a chamada apenas regrave o mesmo item, sem duplicar.')
      ]
    },
    {
      id: 'icb-09-o-ciclo-escrever-planejar-aplicar',
      title: 'O ciclo: escrever, planejar, aplicar',
      goal: 'Conhecer as etapas escrever, planejar, aplicar e verificar, e por que ver o plano antes de aplicar.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'As quatro etapas',
            'O trabalho com IaC segue um ciclo. Escrever: editar a descrição (o arquivo). Planejar: pedir à ferramenta que compare o desejado com o atual e MOSTRE o que faria, sem alterar nada; o resultado é o plano. Aplicar: executar o plano de fato, criando, alterando e removendo. Verificar: planejar de novo e confirmar que não há mais diferenças e que o resultado está como se esperava. É como uma obra: o projeto, a conferência do que será derrubado e construído, a obra e a vistoria final.'
          ),
          sl(
            'Por que ver o plano antes',
            'O plano é a chance de errar sem consequência. Ele mostra, por exemplo, que uma pequena edição vai remover um banco de dados ou recriar um servidor. A pessoa que escreve e a que revisa leem o plano antes de aplicar; em automações, o plano costuma ser exibido para aprovação. Aplicar sem ler o plano é o erro mais caro do dia a dia de IaC. Cuidado também com mudanças grandes: prefira mudanças pequenas, que geram planos curtos e fáceis de revisar.'
          ),
          sl(
            'Simulação de ponta a ponta',
            'Linha a linha: planejar compara desejado e atual (como na lição anterior) e devolve a lista de ações sem mudar nada; aplicar executa cada ação (remover apaga do atual; criar e alterar copiam do desejado); no fim, planejar de novo deve resultar em lista vazia. Isso une os conceitos de estado desejado e idempotência: aplicado uma vez, um segundo plano não deve mostrar mudanças. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `def planejar(desejado, atual):
    plano = []
    for nome, attrs in desejado.items():
        if nome not in atual:
            plano.append(("criar", nome))
        elif atual[nome] != attrs:
            plano.append(("alterar", nome))
    for nome in atual:
        if nome not in desejado:
            plano.append(("remover", nome))
    return plano

def aplicar(plano, desejado, atual):
    for acao, nome in plano:
        if acao == "remover":
            del atual[nome]
        else:
            atual[nome] = dict(desejado[nome])
        print("feito:", acao, nome)

desejado = {"app-1": {"memoria_gb": 4}, "app-2": {"memoria_gb": 2}}
atual = {"app-1": {"memoria_gb": 2}, "app-old": {"memoria_gb": 1}}

plano = planejar(desejado, atual)
print("PLANO:", plano)
aplicar(plano, desejado, atual)
print("VERIFICAR:", planejar(desejado, atual) or "nenhuma mudanca")

# Saída real:
# PLANO: [('alterar', 'app-1'), ('criar', 'app-2'), ('remover', 'app-old')]
# feito: alterar app-1
# feito: criar app-2
# feito: remover app-old
# VERIFICAR: nenhuma mudanca`
          ),
          sl(
            'Segurança no ciclo',
            'Quem aplica precisa de permissão para alterar a infraestrutura, e essa permissão deve ser mínima: só o necessário para aquele ambiente. Prefira credenciais temporárias a chaves de longa duração, e nunca grave credenciais no código. O ideal é que a aplicação em produção seja feita por uma automação (pipeline) com permissões controladas, após revisão e aprovação, e não de qualquer computador. Mantenha ambientes separados: testar em um ambiente de teste antes de aplicar em produção. Proteja recursos críticos contra exclusão acidental (conforme a documentação da ferramenta).'
          ),
          sl(
            'Erros comuns',
            'Erro 1: pular o plano e aplicar direto. Erro 2: planejar em um ambiente e aplicar em outro, achando que é o mesmo. Erro 3: o plano ficar velho: se algo mudou entre o plano e a aplicação, o que foi mostrado não é mais o que vai acontecer; planos devem ser aplicados logo e, quando a ferramenta permitir, usar o plano salvo. Erro 4: não verificar depois: um plano vazio ao final é a prova simples de que o real está igual ao desejado. Erro 5: ignorar avisos do plano, como remoções inesperadas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a ordem correta do ciclo de trabalho com IaC?', 'd', [
          'Verificar, depois aplicar, planejar e escrever.',
          'Planejar, aplicar, verificar e escrever sem revisão.',
          'Aplicar, depois escrever, verificar e planejar.',
          'Escrever, planejar, aplicar e verificar.'
        ], 'Primeiro se edita a descrição, depois se pré-visualiza o que mudaria, aplica-se e confere-se. As outras ordens colocam a aplicação antes de ter o que aplicar ou antes de ver o plano.'),
        mcq('q2', 'O que o plano faz?', 'a', [
          'Mostra o que a ferramenta faria para igualar o atual ao desejado, sem alterar nada.',
          'Apaga o estado atual para recomeçar a infraestrutura do zero.',
          'Cria imediatamente os recursos descritos, sem pedir confirmação a ninguém antes de começar.',
          'Guarda uma cópia de segurança dos dados dos servidores.'
        ], 'Planejar é uma pré-visualização. Criar de imediato é a aplicação; backup e apagar o estado são outras operações.'),
        mcq('q3', 'Por que é arriscado aplicar sem ler o plano?', 'd', [
          'Porque, sem ler o plano, a ferramenta se recusa a aplicar qualquer mudança.',
          'Porque o plano é a única forma de a ferramenta saber quais recursos existem.',
          'Porque a leitura do plano é um requisito legal em qualquer país.',
          'Porque uma pequena edição pode causar remoção ou recriação de um recurso importante, que só o plano mostraria.'
        ], 'O plano revela efeitos escondidos. A ferramenta aplica mesmo sem leitura humana; o estado é quem a informa sobre os recursos existentes; e não há exigência legal universal sobre ler planos.'),
        fill('q4', 'Complete a etapa final do ciclo: depois de aplicar, é preciso ___.', `# escrever -> planejar -> aplicar -> ___
# planejar de novo deve mostrar nenhuma mudanca`, ['verificar', 'conferir'], 'A verificação confirma que o real ficou igual ao desejado; um novo plano sem ações é o sinal.'),
        mcq('q5', 'Depois de aplicar com sucesso, um novo plano mostra uma lista de ações para fazer. O que isso sugere?', 'b', [
          'O arquivo está salvo em local errado, o que explica a diferença.',
          'Algo não ficou igual ao desejado, ou houve deriva no ambiente; vale investigar.',
          'Tudo está correto; um plano com ações é o resultado normal depois de aplicar.',
          'A ferramenta está pronta para aplicar o mesmo plano uma segunda vez sem investigar.'
        ], 'Depois de aplicar, o esperado é plano vazio; ações indicam diferença a investigar. Não é normal, reaplicar sem entender é arriscado e a localização do arquivo não é a causa necessária.'),
        mcq('q6', 'Qual prática de segurança vale na etapa de aplicar?', 'b', [
          'Usar a conta de administrador total do provedor, pois assim nada falha por falta de permissão.',
          'Usar permissões mínimas e credenciais temporárias, de preferência em uma automação.',
          'Gravar a chave de acesso no arquivo de descrição, para não precisar pedi-la.',
          'Aplicar direto de qualquer computador pessoal, sem registro.'
        ], 'Privilégio mínimo e credenciais de curta duração reduzem o dano. Administrador total e chaves em arquivo ampliam o risco e aplicações sem registro impedem auditoria.'),
        mcq('q7', 'O plano foi gerado ontem; hoje, antes de aplicar, alguém alterou o ambiente por fora. Qual é o risco?', 'a', [
          'O plano antigo pode não corresponder mais ao que vai acontecer, então convém planejar de novo antes de aplicar.',
          'Nenhum: um plano continua válido por tempo indeterminado, não importa o que mudar no ambiente.',
          'O risco é que o arquivo de estado se apague sozinho no fim do dia.',
          'O risco é que o provedor cobre a aplicação em dobro.'
        ], 'Planos envelhecem se o ambiente muda. Eles não valem para sempre, o estado não se apaga sozinho e cobrança em dobro não é o risco.'),
        fill('q8', 'Complete o último passo: se não há mudanças, a verificação imprime a mensagem de nenhuma ___.', `print("VERIFICAR:", planejar(desejado, atual) or "nenhuma ___")`, ['mudanca', 'mudança'], 'A lista vazia significa nenhuma mudança necessária; o or faz o texto ser impresso no lugar da lista vazia.')
      ]
    },
    {
      id: 'icb-10-controle-de-versao-com-git',
      title: 'Controle de versão com Git',
      goal: 'Usar Git para guardar o histórico dos arquivos de infraestrutura e saber o que não deve ir para o repositório.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que guardar versões',
            'Controle de versão é um sistema que registra o histórico de mudanças em arquivos: quem mudou, quando, o quê e por quê. O Git é uma ferramenta muito usada para isso. Os termos básicos: repositório é a pasta de trabalho junto com o histórico guardado dela; commit é um ponto de salvamento do histórico, com uma mensagem que explica a mudança, o autor e a data; histórico (log) é a lista de commits; diff é a comparação entre duas versões, mostrando linhas removidas e adicionadas. Para IaC, isso responde perguntas como: quem aumentou essa memória? Por quê? Como estava antes?'
          ),
          sl(
            'Git de verdade, executado',
            'Os comandos abaixo foram executados de verdade, em uma pasta temporária, com uma identidade de teste local (sem rede e sem enviar nada a lugar nenhum). Linha a linha: git init cria o repositório (-b main dá o nome main ao ramo principal e -q silencia mensagens); git config define o nome e o e-mail do autor só neste repositório (dados fictícios); o echo cria o arquivo; git add escolhe o que entrará no próximo commit; git commit -m registra com uma mensagem; git diff mostra o que mudou desde o último commit; commit -a inclui os arquivos já versionados que foram alterados; git log --format=%s lista só as mensagens. Hashes e datas variam a cada execução, por isso foram ocultados.',
            `git init -q -b main
git config user.name "Pessoa Teste"
git config user.email "teste@example.com"
git config core.autocrlf false
echo 'memoria_gb = 2' > servidor.toml
git add servidor.toml
git commit -q -m "Cria servidor app-1"
echo 'memoria_gb = 4' > servidor.toml
git diff
git commit -q -a -m "Aumenta memoria para 4 GB"
git log --format="%s"

# Saída real do git diff:
# diff --git a/servidor.toml b/servidor.toml
# index 161f956..ded2045 100644
# --- a/servidor.toml
# +++ b/servidor.toml
# @@ -1 +1 @@
# -memoria_gb = 2
# +memoria_gb = 4
# Saída real do git log:
# Aumenta memoria para 4 GB
# Cria servidor app-1`
          ),
          sl(
            'Boas mensagens e commits pequenos',
            'Uma boa mensagem de commit diz o que mudou e, se couber, por quê: «Aumenta memória do app-1 para 4 GB» é útil; «ajustes» não é. Prefira commits pequenos, com uma mudança lógica cada: ficam fáceis de revisar e de desfazer. Em IaC, um commit que mexe em dez recursos diferentes é difícil de entender e arriscado de aplicar. A mensagem e o autor são parte da trilha de auditoria; por isso cada pessoa deve usar a própria identidade, e não uma conta compartilhada.'
          ),
          sl(
            'O que NÃO versionar',
            'Nunca vão para o repositório: senhas, chaves de acesso, tokens e certificados privados; arquivos de variáveis com segredos (como .env); o arquivo de estado da ferramenta, que pode conter valores sensíveis; dados pessoais reais; e arquivos gerados ou baixados que podem ser recriados. O arquivo .gitignore lista padrões de arquivos que o Git deve ignorar. No exemplo ao lado, segredos.toml (contendo só o placeholder <SEGREDO>) foi ignorado: o git status --short mostrou apenas .gitignore como novo. Atenção: .gitignore só protege arquivos que ainda não foram versionados.',
            `echo 'senha = "<SEGREDO>"' > segredos.toml
echo 'segredos.toml' > .gitignore
git status --short

# Saída real:
# ?? .gitignore

# Exemplo de .gitignore para IaC (ilustrativo):
# segredos.toml
# .env
# *.tfstate`
          ),
          sl(
            'Erros comuns e segredo vazado',
            'Erro 1: commitar um segredo. Mesmo apagado em um commit seguinte, ele continua no histórico, e qualquer pessoa com acesso ao repositório (ou a uma cópia) pode lê-lo. A resposta correta é REVOGAR e trocar o segredo imediatamente, e só depois limpar o histórico, se for o caso. Erro 2: usar uma conta compartilhada, o que impede a auditoria. Erro 3: dar acesso de escrita ao repositório a muita gente: o repositório de IaC é poderoso; limite quem altera e proteja a conta com autenticação em dois fatores. Erro 4: guardar dados pessoais reais em exemplos e testes; use sempre dados fictícios (LGPD, em visão geral: coletar o mínimo e proteger o acesso).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um commit no Git?', 'c', [
          'Uma cópia do repositório enviada a um servidor remoto.',
          'Um comando que apaga o histórico antigo para deixar o repositório leve.',
          'Um ponto de salvamento do histórico, com mensagem, autor e data.',
          'Uma senha usada para proteger o acesso ao repositório.'
        ], 'Commit é o registro de uma mudança no histórico. Enviar cópia a um servidor é outra operação (push), apagar o histórico não é seu propósito e senha não tem relação.'),
        mcq('q2', 'Para que serve o comando git diff?', 'a', [
          'Mostrar as diferenças entre a versão atual dos arquivos e a do último commit.',
          'Apagar as mudanças que ainda não foram registradas.',
          'Mostrar quantas pessoas têm acesso ao repositório.',
          'Enviar as mudanças a outra pessoa revisar por e-mail, antes de qualquer commit.'
        ], 'O diff compara versões. Os demais comandos fazem outras coisas: listar acessos, enviar para revisão e descartar mudanças.'),
        mcq('q3', 'Qual destes itens NÃO deve ir para o repositório de IaC?', 'c', [
          'Um arquivo de descrição de servidor com a memória em gigabytes e o nome da máquina.',
          'Um arquivo descrevendo a rede interna com a faixa 10.0.0.0/24.',
          'Um arquivo com uma senha de banco de dados, mesmo que seja apenas de teste.',
          'Um README explicando como usar a descrição de infraestrutura.'
        ], 'Senhas e outros segredos não devem ser versionados. As outras opções são descrições e documentação comuns, sem segredo.'),
        fill('q4', 'Complete o comando que registra os arquivos adicionados em um commit.', `git add servidor.toml
git ___ -m "Cria servidor app-1"`, ['commit'], 'git commit grava no histórico o que foi escolhido com git add, com a mensagem passada em -m.'),
        mcq('q5', 'Uma pessoa commitou por engano uma chave de acesso e, no commit seguinte, apagou o arquivo. O que deve ser feito primeiro?', 'b', [
          'Renomear o arquivo para um nome menos óbvio.',
          'Revogar e trocar a chave imediatamente, pois ela continua legível no histórico.',
          'Nada, pois o commit seguinte, que apagou o arquivo, já resolveu o problema por completo.',
          'Esperar alguém notar o vazamento antes de agir.'
        ], 'O segredo permanece no histórico, então só trocar a chave resolve de fato. Apagar o arquivo, esperar ou renomear não removem a exposição.'),
        mcq('q6', 'Qual é a função do arquivo .gitignore?', 'c', [
          'Impedir que qualquer pessoa leia os commits antigos.',
          'Apagar do histórico os arquivos que foram versionados por engano.',
          'Listar arquivos que o Git deve ignorar, como os com segredos.',
          'Guardar as senhas do repositório de forma cifrada.'
        ], 'O .gitignore evita que arquivos ainda não versionados entrem no repositório. Ele não guarda senhas, não restringe leitura e não altera o histórico já existente.'),
        mcq('q7', 'Por que a mensagem de commit «ajustes» é má e «Aumenta memória do app-1 para 4 GB» é boa?', 'a', [
          'A segunda explica o que mudou.',
          'A segunda tem mais caracteres, e o Git só aceita mensagens longas.',
          'A primeira é rejeitada pelo Git por ser genérica demais.',
          'A primeira impede que o commit apareça no log.'
        ], 'A mensagem descritiva ajuda a entender e auditar. O Git não exige tamanho mínimo, aceita mensagens genéricas e mostra todas no log.'),
        fill('q8', 'Complete o comando que mostra o histórico de commits.', `git ___ --format="%s"`, ['log'], 'git log lista o histórico; a opção --format=%s mostra só a primeira linha de cada mensagem.')
      ]
    },
    {
      id: 'icb-11-branches-e-revisao-de-codigo',
      title: 'Branches e revisão de código',
      goal: 'Trabalhar em ramos separados, mesclar mudanças e usar a revisão por outra pessoa antes de aplicar.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Ramos: trabalhar em paralelo sem atrapalhar',
            'Um ramo (branch) é uma linha do histórico que anda em paralelo às outras. O ramo principal costuma se chamar main e representa o que é considerado correto e pronto. Para fazer uma mudança, você cria um ramo novo a partir dele, trabalha ali sem afetar o main e, quando está pronto, junta de volta. Analogia: copiar o documento, editar a cópia e só depois incorporar as mudanças ao original. Assim várias pessoas mudam coisas diferentes ao mesmo tempo, e uma mudança pela metade não vai parar em produção.'
          ),
          sl(
            'Mesclar (merge) e conflitos',
            'Mesclar (merge) é juntar as mudanças de um ramo em outro. Quando as mudanças são em partes diferentes dos arquivos, o Git junta sozinho. Se duas pessoas alteraram a MESMA linha, há um conflito: o Git não sabe qual valer e pede que uma pessoa decida e resolva à mão. Conflitos em IaC merecem atenção: resolver errado pode, por exemplo, manter uma porta aberta ou trocar um tamanho de disco. Mudanças pequenas e ramos de vida curta geram menos conflitos.'
          ),
          sl(
            'Git real com ramo e merge',
            'Executado de verdade em pasta temporária, com identidade de teste. Linha a linha: git switch -c cria e entra no ramo aumentar-memoria; commit -a registra a mudança ali; git switch main volta ao principal, onde o arquivo ainda mostra 2; git merge --no-ff junta o ramo criando um commit de mescla (--no-ff evita o avanço direto, deixando a junção visível); git log --graph desenha as linhas.',
            `git init -q -b main
git config user.name "Pessoa Teste"
git config user.email "teste@example.com"
git config core.autocrlf false
echo 'memoria_gb = 2' > servidor.toml
git add servidor.toml
git commit -q -m "Cria servidor"
git switch -q -c aumentar-memoria
echo 'memoria_gb = 4' > servidor.toml
git commit -q -a -m "Aumenta memoria para 4 GB"
git switch -q main
cat servidor.toml
git merge --no-ff -q -m "Mescla aumentar-memoria" aumentar-memoria
cat servidor.toml
git log --graph --format="%s"

# Saída real:
# memoria_gb = 2
# memoria_gb = 4
# *   Mescla aumentar-memoria
# |\\
# | * Aumenta memoria para 4 GB
# |/
# * Cria servidor`
          ),
          sl(
            'Pedido de revisão e os quatro olhos',
            'Plataformas que hospedam repositórios oferecem o pedido de revisão (pull request ou merge request; o nome varia): você propõe juntar o seu ramo ao main e outra pessoa lê as mudanças, comenta e aprova ou pede ajustes. Isso aplica o princípio dos quatro olhos. Na prática, protege-se o main para que ninguém altere direto: só entra via pedido aprovado, e verificações automáticas (formato, políticas, varredura de segredos) rodam antes. Quem revisa IaC deve olhar: portas e acessos abertos, permissões amplas, criptografia desligada, remoção ou recriação de recursos e segredos escritos no código. Quem escreve não aprova a própria mudança.'
          ),
          sl(
            'Mudanças pequenas e erros comuns',
            'Um pedido de revisão pequeno (uma ideia, poucos arquivos) é revisado com atenção; um enorme recebe um «parece bom» apressado. Dê ao ramo um nome descritivo, descreva o porquê da mudança e inclua o plano da ferramenta quando houver. Erros comuns: ramos que vivem por semanas (conflitos e surpresas), commitar direto no main, aprovar sem ler, misturar várias mudanças sem relação em um só pedido e revisores com pouco conhecimento do ambiente. Revisão por outra pessoa não é desconfiança: é a forma de a equipe errar menos. Em ambientes críticos, exija a aprovação de quem conhece o ambiente.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um ramo (branch) no Git?', 'd', [
          'Um arquivo que lista os segredos usados pelo projeto.',
          'Uma permissão que dá acesso de administrador ao repositório.',
          'Uma cópia do repositório guardada em outro computador, só para backup.',
          'Uma linha do histórico que anda em paralelo, permitindo trabalhar sem afetar o ramo principal.'
        ], 'Ramos isolam trabalhos em paralelo. Backup em outra máquina é um clone ou remoto, e segredos e permissões não têm relação.'),
        mcq('q2', 'Quando ocorre um conflito de merge?', 'b', [
          'Quando o repositório tem mais de um ramo, mesmo sem mudanças.',
          'Quando duas mudanças alteram a mesma parte de um arquivo.',
          'Quando o nome do ramo é muito longo.',
          'Quando duas pessoas trabalham no projeto no mesmo dia.'
        ], 'Conflito é divergência na mesma região do arquivo. Ter vários ramos, nomes longos ou várias pessoas por si só não causa conflito.'),
        mcq('q3', 'O que é um pedido de revisão (pull request ou merge request)?', 'b', [
          'Um comando que aplica a infraestrutura direto em produção.',
          'Uma proposta de juntar um ramo a outro, para outra pessoa revisar antes.',
          'Uma lista das mudanças da semana, enviada ao gerente.',
          'Um pedido de aumento de permissões feito ao administrador do provedor de nuvem.'
        ], 'Pedido de revisão é um mecanismo de aprovação antes da mescla. Pedir permissões, aplicar em produção ou enviar relatórios são outros assuntos.'),
        fill('q4', 'Complete o comando que cria e entra em um novo ramo.', `git switch -c ___
# cria e entra no ramo aumentar-memoria`, ['aumentar-memoria'], 'git switch -c nome cria o ramo e entra nele; aqui o nome do ramo é aumentar-memoria.'),
        mcq('q5', 'Por que proteger o ramo main contra alterações diretas?', 'd', [
          'Porque assim o Git consegue apagar mais rápido os ramos de teste já encerrados.',
          'Porque as alterações diretas ficam mais lentas de aplicar.',
          'Porque o main não pode receber commits.',
          'Porque toda mudança passa assim por revisão e verificações antes de valer.'
        ], 'A proteção força a revisão e as verificações. O main recebe commits via mescla, e o motivo não envolve apagar ramos ou velocidade.'),
        mcq('q6', 'Qual item o revisor de uma mudança de IaC deve conferir com atenção?', 'c', [
          'Se o arquivo tem a mesma quantidade de linhas que a versão anterior do repositório.',
          'Se o ramo foi criado em uma segunda-feira.',
          'Se a mudança abre acesso público, amplia permissões ou remove um recurso.',
          'Se o autor usou mais de dez palavras na mensagem do commit.'
        ], 'O foco é o risco de segurança e de remoção. Contagem de palavras, de linhas e o dia da semana não indicam risco.'),
        mcq('q7', 'Qual prática torna a revisão mais eficaz?', 'c', [
          'Aprovar rapidamente os pedidos de colegas confiáveis, sem ler.',
          'Reunir o trabalho de um mês em um único pedido grande, para revisar de uma vez.',
          'Mudanças pequenas, uma ideia por pedido, com o porquê.',
          'Pedir que o próprio autor aprove o pedido, para evitar espera.'
        ], 'Pedidos pequenos recebem atenção real. Pedidos gigantes, autoaprovação e aprovação sem leitura anulam o sentido dos quatro olhos.'),
        fill('q8', 'Complete o comando que junta o ramo aumentar-memoria ao ramo atual.', `git ___ aumentar-memoria`, ['merge'], 'git merge incorpora ao ramo atual as mudanças do ramo indicado.')
      ]
    },
    {
      id: 'icb-12-variaveis-e-parametros',
      title: 'Variáveis e parâmetros',
      goal: 'Reaproveitar a mesma descrição com valores diferentes, usar valores padrão, validar entradas e manter segredos fora das variáveis comuns.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: copiar e colar',
            'Imagine criar um servidor para teste e outro para produção, quase iguais, mas com memória, nome e ambiente diferentes. Copiar o arquivo e trocar os valores à mão gera duplicação: um conserto em um arquivo precisa ser repetido no outro, e uma cópia sempre fica para trás. A solução é separar a parte que muda (os valores) da parte que não muda (o modelo). A parte que muda vira variável: um nome que guarda um valor que pode ser diferente em cada uso. Também se diz parâmetro ou entrada.'
          ),
          sl(
            'Variáveis, valores padrão e validação',
            'Variável: o modelo usa um nome (memoria) e, na hora de usar, você informa o valor. Valor padrão: o que vale quando ninguém informa nada, útil para o comum; um bom padrão é seguro (por exemplo, acesso público desligado). Validação: checar se o valor é aceitável antes de usar, como um número entre 1 e 64; é melhor falhar cedo, com uma mensagem clara, do que criar um servidor absurdo. Ferramentas reais têm formas próprias de declarar variáveis, padrões e validações; conforme a documentação da ferramenta.'
          ),
          sl(
            'Executado: modelo, padrão e validação',
            'Linha a linha: Template é uma classe da biblioteca padrão em que $nome marca onde entra um valor; substitute preenche os valores e falha com KeyError se algum faltar; padrao é um dicionário de valores padrão, espalhados com **; o segundo uso troca memória e ambiente; validar rejeita valores fora do aceitável com ValueError. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `from string import Template

modelo = Template("servidor $nome com $memoria GB no ambiente $ambiente")

padrao = {"memoria": 2, "ambiente": "teste"}
print(modelo.substitute(nome="app-1", **padrao))
print(modelo.substitute(nome="app-2", memoria=8, ambiente="producao"))

def validar(memoria):
    if not isinstance(memoria, int) or memoria < 1 or memoria > 64:
        raise ValueError("memoria deve ser um inteiro entre 1 e 64")

try:
    validar(1000)
except ValueError as erro:
    print("erro:", erro)

try:
    modelo.substitute(nome="app-3")
except KeyError as erro:
    print("faltou a variavel:", erro)

# Saída real:
# servidor app-1 com 2 GB no ambiente teste
# servidor app-2 com 8 GB no ambiente producao
# erro: memoria deve ser um inteiro entre 1 e 64
# faltou a variavel: 'memoria'`
          ),
          sl(
            'Segredos NÃO são variáveis comuns',
            'Arquivos de variáveis costumam ir para o repositório e aparecer em planos, registros e no arquivo de estado. Por isso senhas, chaves e tokens não são variáveis comuns. O jeito errado é escrever o valor no arquivo de variáveis. O jeito certo é manter o segredo em um cofre de segredos (um serviço próprio para guardar e distribuir segredos com controle de acesso e auditoria) e fazer a infraestrutura apenas referenciá-lo, ou receber o valor pelo ambiente de execução do pipeline, marcado como sensível. Prefira credenciais temporárias e rode a rotação (troca periódica) dos segredos.',
            `# ERRADO (ilustrativo, não executado): segredo escrito no arquivo de variáveis
senha_banco = "<SEGREDO>"

# CERTO (ilustrativo, não executado): o arquivo só declara que a variável existe
# e é sensível; o valor vem do cofre de segredos, injetado na hora de aplicar
senha_banco = <lido do cofre de segredos>`
          ),
          sl(
            'Erros comuns',
            'Erro 1: variável demais: se tudo é parâmetro, o modelo vira um quebra-cabeça. Reserve variáveis para o que realmente muda. Erro 2: valor padrão inseguro (como abrir o acesso ao mundo todo). Erro 3: não validar e deixar um valor absurdo chegar a produção. Erro 4: nomes obscuros (x, v1): use nomes que expliquem o significado (memoria_gb). Erro 5: valores diferentes entre ambientes sem registro: guarde os valores de cada ambiente em arquivos separados e versionados (sem segredos), para saber exatamente o que cada um recebe.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é uma variável em um modelo de infraestrutura?', 'b', [
          'Uma cópia do arquivo guardada para o caso de ele ser apagado por engano.',
          'Um nome que guarda um valor que pode mudar a cada uso do modelo.',
          'Um tipo de recurso que só existe em ambientes de teste.',
          'Uma senha usada pela ferramenta para falar com o provedor.'
        ], 'A variável separa o que muda do que não muda. Não é um recurso, não é senha e não é backup.'),
        mcq('q2', 'Para que serve o valor padrão de uma variável?', 'a', [
          'Ele vale quando ninguém informa outro valor.',
          'Ele só vale em produção e é ignorado nos testes.',
          'Ele impede que a variável seja alterada por qualquer pessoa.',
          'Ele é o maior valor possível para a variável.'
        ], 'O padrão é o valor assumido na ausência de outro. Não bloqueia alteração, não é necessariamente o máximo e vale em qualquer ambiente.'),
        mcq('q3', 'Por que validar variáveis antes de usá-las?', 'd', [
          'Porque a ferramenta não funciona se a validação não estiver escrita.',
          'Porque a validação aumenta a velocidade da criação de recursos.',
          'Porque a validação substitui a revisão por outra pessoa.',
          'Porque falha cedo, com mensagem clara, em vez de criar algo errado.'
        ], 'Validação evita erros por entrada ruim. Ela não é obrigatória para a ferramenta rodar, não acelera nada e não substitui a revisão.'),
        fill('q4', 'Complete: em string.Template, a marca $nome indica o lugar onde entra a ___.', `modelo = Template("servidor $nome com $memoria GB")
# $nome e $memoria sao marcas onde entra uma ___`, ['variavel', 'variável', 'valor'], 'As marcas com $ são lacunas preenchidas por valores/variáveis na hora de usar o modelo.'),
        mcq('q5', 'Onde guardar a senha do banco de dados usada por uma descrição de infraestrutura?', 'a', [
          'Em um cofre de segredos, com a descrição apenas referenciando-o, e o valor injetado na hora de aplicar.',
          'Em um comentário do arquivo, pois comentários não são lidos pela ferramenta.',
          'No nome do recurso, para que ninguém a esqueça.',
          'No arquivo de variáveis, desde que o repositório seja privado.'
        ], 'Segredo não deve estar em arquivos versionados, mesmo que o repositório seja privado, nem em comentários (ficam no histórico), nem em nomes que aparecem em planos e registros.'),
        mcq('q6', 'Qual valor padrão é um bom exemplo de segurança por padrão?', 'c', [
          'criptografia = false, para o recurso ficar mais rápido.',
          'senha = "<SEGREDO>", para não precisar informar depois.',
          'acesso_publico = false, que mantém o recurso fechado por padrão.',
          'acesso_publico = true, para facilitar a vida de quem testa e de quem revisa depois.'
        ], 'O padrão seguro mantém acesso fechado. Acesso público, criptografia desligada e senha escrita no valor padrão são decisões inseguras.'),
        mcq('q7', 'A chamada modelo.substitute(nome="app-3") falhou com KeyError porque o modelo usa $memoria e $ambiente. O que isso mostra?', 'b', [
          'Que a biblioteca padrão do Python não aceita modelos com mais de uma variável.',
          'Que substitute exige todos os valores do modelo, o que evita criar algo com um valor esquecido.',
          'Que o modelo só funciona uma vez e depois é apagado.',
          'Que o nome app-3 contém um caractere proibido.'
        ], 'A falta de um valor é detectada e bloqueada. O erro não vem do nome, o modelo aceita várias variáveis e continua utilizável.'),
        fill('q8', 'Complete a validação que rejeita memória fora do intervalo.', `def validar(memoria):
    if memoria < 1 or memoria > 64:
        raise ___("memoria deve estar entre 1 e 64")`, ['ValueError'], 'ValueError é a exceção usada quando o valor recebido não é aceitável, como no exemplo do slide.')
      ]
    },
    {
      id: 'icb-13-saidas-e-valores-derivados',
      title: 'Saídas e valores derivados',
      goal: 'Entender saídas, valores calculados a partir de outros e o uso da saída de um recurso como entrada de outro.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é uma saída',
            'Saída (output) é um valor que a descrição de infraestrutura expõe depois que os recursos existem: um identificador, um endereço, um nome gerado pelo provedor. Muitos desses valores só passam a existir depois da criação: você não sabe de antemão o identificador que o provedor dará a um servidor. As saídas servem a duas finalidades: mostrar a pessoas informações úteis (o endereço do servidor) e entregar valores a outras partes da infraestrutura ou a outros programas.'
          ),
          sl(
            'Saída de um recurso como entrada de outro',
            'Um servidor precisa saber em qual rede ficará. Em vez de escrever o identificador da rede à mão (que ainda nem existe e que pode mudar), o servidor REFERENCIA a saída da rede: usa o valor que a rede produziu. Isso mantém tudo conectado: se a rede for recriada e ganhar outro identificador, o servidor recebe o novo. E cria uma relação de dependência: a rede precisa existir antes do servidor, assunto da próxima lição. Erro comum: copiar o identificador à mão para dentro de outro recurso.'
          ),
          sl(
            'Valores derivados',
            'Valor derivado (ou calculado) é um valor produzido a partir de outros: juntar ambiente e nome em um nome completo (producao-app-1), contar recursos, calcular um custo estimado (em unidades fictícias neste curso). A vantagem é não repetir informação: se o ambiente mudar, os nomes derivados mudam junto. Evite derivar coisas demais ou com regras difíceis de entender: ninguém deveria precisar de uma calculadora para ler o arquivo.'
          ),
          sl(
            'Executado: criar, referenciar e calcular',
            'Linha a linha: criar_rede devolve um dicionário com id e faixa; criar_servidor recebe o id da rede, a saída de um recurso entrando como entrada de outro; saidas reúne os valores expostos (incluindo um nome derivado); o laço imprime; no fim, o total é uma soma de preço x quantidade, em unidades fictícias. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `def criar_rede(nome):
    return {"id": "rede-" + nome, "faixa": "10.0.0.0/24"}

def criar_servidor(nome, rede_id):
    return {"id": "srv-" + nome, "rede": rede_id}

rede = criar_rede("interna")
servidor = criar_servidor("app-1", rede["id"])

saidas = {
    "id_do_servidor": servidor["id"],
    "rede_do_servidor": servidor["rede"],
    "nome_completo": "producao-" + servidor["id"],
}
for chave, valor in saidas.items():
    print(chave, "=", valor)

# valor derivado: custo mensal em unidades ficticias
precos = {"servidor": 30, "disco": 5}
qtd = {"servidor": 2, "disco": 3}
total = sum(precos[t] * qtd[t] for t in precos)
print("custo mensal (unidades ficticias):", total)

# Saída real:
# id_do_servidor = srv-app-1
# rede_do_servidor = rede-interna
# nome_completo = producao-srv-app-1
# custo mensal (unidades ficticias): 75`
          ),
          sl(
            'Cuidado com o que se expõe',
            'Saídas costumam aparecer na tela, em registros de pipeline e no arquivo de estado. Portanto, não exponha segredos como saída (senhas, chaves, tokens); se for inevitável, a ferramenta costuma ter como marcar a saída como sensível, ocultando-a nas telas (conforme a documentação da ferramenta), mas isso não a tira do estado. Exponha apenas o necessário: cada saída é uma informação a mais para alguém. Também evite dados pessoais em saídas e em nomes de recursos, que são amplamente visíveis em painéis e faturas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é uma saída em IaC?', 'a', [
          'Um valor exposto depois que os recursos existem, como o id de um servidor.',
          'Um arquivo de backup que contém os dados do ambiente.',
          'O comando usado para encerrar a execução da ferramenta depois da aplicação.',
          'Uma mensagem de erro exibida quando a aplicação falha.'
        ], 'Saídas expõem valores resultantes da criação. Mensagens de erro, backups e comandos de encerramento são outras coisas.'),
        mcq('q2', 'Por que o servidor deve referenciar a saída da rede, em vez de usar um identificador copiado à mão?', 'c', [
          'Porque a referência deixa o servidor mais rápido para responder.',
          'Porque o identificador copiado à mão não é aceito pelo servidor.',
          'Porque o identificador só existe depois da criação e pode mudar; a referência o acompanha automaticamente.',
          'Porque copiar à mão é proibido pelo provedor de nuvem.'
        ], 'A referência mantém consistência e cria a dependência certa. O provedor não proíbe copiar, a velocidade do servidor não muda e o valor copiado pode até funcionar, mas fica frágil.'),
        mcq('q3', 'Qual é um exemplo de valor derivado?', 'a', [
          'Um nome completo montado com o ambiente e o nome, como producao-app-1.',
          'Um identificador gerado pelo provedor depois da criação de um disco novo.',
          'Uma senha digitada manualmente por quem aplica as mudanças.',
          'O texto de uma mensagem de commit que descreve a mudança.'
        ], 'Derivado é calculado a partir de outros valores. O identificador vem do provedor, a senha é digitada e a mensagem de commit é um texto livre.'),
        fill('q4', 'Complete: o valor que sai de um recurso é chamado de ___.', `# o id que a rede produz e uma ___ da rede
# e o servidor usa esse id como entrada`, ['saida', 'saída'], 'Saída (output) é o valor que um recurso expõe e que pode ser usado por outras partes.'),
        mcq('q5', 'Qual é a vantagem de derivar nomes a partir do ambiente em vez de escrevê-los à mão em cada recurso?', 'b', [
          'A ferramenta passa a dispensar o plano antes de aplicar.',
          'Se o ambiente mudar, os nomes derivados mudam junto.',
          'Os nomes ficam automaticamente mais curtos, o que reduz custos.',
          'Os nomes deixam de poder ser lidos por pessoas.'
        ], 'Derivar evita duplicação. Custos não dependem do tamanho do nome, legibilidade não é perdida (se bem usada) e o plano continua necessário.'),
        mcq('q6', 'Uma saída com a senha do banco de dados é uma boa ideia?', 'c', [
          'Sim, desde que o nome da saída contenha a palavra senha.',
          'Não, mas porque saídas não podem conter texto.',
          'Não: saídas aparecem em telas, registros e no arquivo de estado, então segredos não devem ser expostos assim.',
          'Sim, pois assim todo o time encontra a senha com facilidade.'
        ], 'Segredos em saídas vazam por vários caminhos. Facilidade para o time não justifica, o nome da saída não protege e saídas podem sim conter texto.'),
        mcq('q7', 'No exemplo com preços servidor=30 e disco=5, e quantidades servidor=2 e disco=3, qual é o custo mensal em unidades fictícias?', 'b', [
          '95 unidades, pois soma-se tudo e multiplica-se pelas três categorias.',
          '75 unidades, pois 30 x 2 + 5 x 3 = 60 + 15.',
          '35 unidades, pois só se somam os preços unitários.',
          '65 unidades, pois soma-se um servidor e três discos.'
        ], 'O total é a soma de preço x quantidade em cada tipo: 60 + 15 = 75. As demais contas usam quantidades erradas ou ignoram a multiplicação.'),
        fill('q8', 'Complete a referência: o servidor recebe como entrada o id da rede criada.', `rede = criar_rede("interna")
servidor = criar_servidor("app-1", rede["___"])`, ['id'], 'A saída da rede é o seu id; passá-lo ao criar o servidor liga os dois recursos.')
      ]
    },
    {
      id: 'icb-14-dependencias-entre-recursos',
      title: 'Dependências entre recursos',
      goal: 'Compreender a ordem de criação e de remoção, o grafo de dependências, a ordenação topológica e o erro de ciclo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quando um recurso precisa de outro',
            'Existe dependência quando um recurso só pode ser criado depois de outro: o servidor precisa da rede em que vai ficar e do disco que vai usar; o registro de DNS precisa do servidor para apontar para o endereço dele. Dependência pode ser implícita (nasce quando um recurso usa a saída de outro, como na lição anterior) ou explícita (você declara que um vem depois do outro). Se a ferramenta não sabe da dependência, pode tentar criar o servidor antes da rede e falhar.'
          ),
          sl(
            'Ordem de criação e de remoção',
            'Para criar, vai-se do que depende de menos para o que depende de mais: rede e disco primeiro, servidor depois, DNS por último. Para remover, a ordem é a INVERSA: primeiro o DNS, depois o servidor, e só então rede e disco. Tentar apagar a rede com o servidor ainda dentro dela é como demolir o térreo com o segundo andar ocupado: ou a operação falha ou deixa peças órfãs. Recursos que não dependem um do outro podem ser criados em paralelo, e a ferramenta aproveita isso.'
          ),
          sl(
            'Grafo de dependências',
            'As dependências formam um grafo: um desenho de nós (os recursos) ligados por setas (quem depende de quem). Ordenação topológica é a técnica de colocar os nós em fila de modo que cada um apareça depois de todos aqueles de que depende. Ferramentas de IaC fazem isso para decidir a ordem. Quando há mais de uma ordem válida (rede e disco não dependem um do outro), qualquer uma serve, e ela pode variar entre execuções.'
          ),
          sl(
            'Executado: ordenação topológica com graphlib',
            'Linha a linha: dependencias é um dicionário em que cada recurso aponta para o conjunto dos recursos de que precisa; TopologicalSorter, do módulo graphlib da biblioteca padrão, calcula uma ordem válida com static_order(); a remoção é a mesma lista invertida com reversed. No fim, um ciclo (a precisa de b e b precisa de a) é impossível de ordenar, e a biblioteca levanta CycleError. A ordem entre disco e rede pode aparecer trocada em outras execuções, pois não dependem um do outro. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `from graphlib import TopologicalSorter, CycleError

dependencias = {
    "servidor": {"rede", "disco"},
    "dns": {"servidor"},
    "rede": set(),
    "disco": set(),
}
ordem = list(TopologicalSorter(dependencias).static_order())
print("criar na ordem:", ordem)
print("remover na ordem:", list(reversed(ordem)))

ciclo = {"a": {"b"}, "b": {"a"}}
try:
    list(TopologicalSorter(ciclo).static_order())
except CycleError as erro:
    print("ciclo detectado:", erro.args[0])

# Saída real (disco e rede podem aparecer em outra ordem entre execuções):
# criar na ordem: ['disco', 'rede', 'servidor', 'dns']
# remover na ordem: ['dns', 'servidor', 'rede', 'disco']
# ciclo detectado: nodes are in a cycle`
          ),
          sl(
            'Ciclos e erros comuns',
            'Ciclo de dependências é quando A depende de B e B depende de A, direta ou indiretamente (passando por outros): não há ordem possível, e a ferramenta recusa o plano. Exemplo real: duas regras de firewall em que cada uma referencia a outra. A saída é quebrar a volta: separar em um terceiro recurso, ou deixar uma das duas apenas referenciar um valor conhecido. Outros erros comuns: esquecer uma dependência que não é visível (a ferramenta cria fora de ordem e falha só às vezes), declarar dependências demais (perde paralelismo) e remover um recurso do qual outros dependem sem olhar o plano. Em recursos críticos, ative proteção contra exclusão (conforme a documentação da ferramenta) e revise o plano de remoção com atenção.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa dizer que o servidor depende da rede?', 'c', [
          'O servidor deve ser removido quando a rede passar por qualquer alteração.',
          'A rede depende, por sua vez, do servidor para existir.',
          'A rede precisa existir antes, pois o servidor ficará dentro dela.',
          'Os dois recursos precisam ter o mesmo nome.'
        ], 'Dependência é uma relação de ordem: quem depende precisa do outro já existente. Alterar a rede não implica remover o servidor, a dependência não é mútua e o nome não precisa ser igual.'),
        mcq('q2', 'Em qual ordem devem ser removidos os recursos servidor, rede e dns, sabendo que o servidor depende da rede e o dns depende do servidor?', 'b', [
          'Rede, depois servidor, depois DNS, a mesma ordem da criação.',
          'DNS, depois servidor, depois rede.',
          'Servidor, depois rede, depois DNS, deixando o DNS por último.',
          'Rede, depois DNS, depois servidor, em ordem alfabética.'
        ], 'A remoção segue a ordem inversa da criação: primeiro quem depende de todos (dns), por último a base (rede). As outras ordens tentam remover a base com recursos ainda dependendo dela.'),
        mcq('q3', 'O que é um ciclo de dependências?', 'd', [
          'Quando o mesmo recurso é criado várias vezes seguidas.',
          'Quando dois recursos têm o mesmo tipo, mas nomes diferentes.',
          'Quando a ferramenta aplica a descrição periodicamente.',
          'Quando A depende de B e B depende de A, direta ou indiretamente, tornando impossível uma ordem de criação.'
        ], 'Ciclo é uma dependência circular. Criar várias vezes, tipos iguais e aplicações periódicas são outros assuntos.'),
        fill('q4', 'Complete: uma ordenação em que cada recurso vem depois dos que ele precisa se chama ordenação ___.', `from graphlib import TopologicalSorter
# TopologicalSorter faz a ordenacao ___
ordem = list(TopologicalSorter(dependencias).static_order())`, ['topologica', 'topológica'], 'A ordenação topológica de um grafo garante que cada nó vem depois de suas dependências.'),
        mcq('q5', 'Considere: servidor depende de rede e de disco; dns depende de servidor. Qual das ordens de criação é válida?', 'c', [
          'Servidor, rede, disco, dns.',
          'Dns, servidor, rede, disco.',
          'Disco, rede, servidor e, por último, dns.',
          'Rede, dns, servidor, disco.'
        ], 'A válida coloca disco e rede antes do servidor, e o dns por último. As demais criam o servidor antes de suas dependências ou o dns antes do servidor.'),
        mcq('q6', 'Rede e disco não dependem um do outro. O que isso permite?', 'd', [
          'Que sejam criados com o mesmo nome.',
          'Criar o servidor antes deles, pois não há dependência entre os dois recursos.',
          'Que apenas um dos dois seja criado, pois um basta.',
          'Criar os dois em paralelo, e a ordem entre eles pode variar sem problema.'
        ], 'Sem dependência entre si, rede e disco podem ser criados em paralelo e em qualquer ordem relativa. O servidor continua dependendo de ambos, e a escolha de criar só um ou usar o mesmo nome não vem disso.'),
        mcq('q7', 'A ferramenta recusa um plano por ciclo de dependências. Qual é uma boa forma de resolver?', 'a', [
          'Quebrar a volta, separando a referência mútua em um terceiro recurso.',
          'Desligar a verificação de ciclos para a ferramenta tentar mesmo assim.',
          'Aplicar duas vezes seguidas, esperando que na segunda funcione.',
          'Remover o arquivo de estado para a ferramenta esquecer as dependências.'
        ], 'É preciso remover a dependência circular. Desligar a checagem, repetir a aplicação ou apagar o estado não resolve e ainda criam riscos.'),
        fill('q8', 'Complete o laço que mostra a ordem de remoção, invertendo a ordem de criação.', `ordem = list(TopologicalSorter(dependencias).static_order())
print(list(___(ordem)))`, ['reversed'], 'reversed percorre a lista de trás para frente: o que foi criado por último é removido primeiro.')
      ]
    },
    {
      id: 'icb-15-ambientes-dev-homologacao-e-producao',
      title: 'Ambientes: desenvolvimento, homologação e produção',
      goal: 'Entender por que separar ambientes, como o mesmo código serve a todos com parâmetros diferentes e como uma versão é promovida com segurança.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um ambiente',
            'Um ambiente é um conjunto separado de infraestrutura (rede, servidores, bancos) onde a aplicação roda. O ambiente de desenvolvimento (dev) é onde se experimenta: pode quebrar sem consequência. O de homologação (também chamado de staging ou pré-produção) é um ensaio geral, parecido com produção, onde se valida a mudança antes de liberá-la. O de produção é o que atende usuários reais, com dados reais. Separar evita que um erro de teste derrube o serviço de verdade.'
          ),
          sl(
            'Mesmo código, parâmetros diferentes',
            'O erro mais comum de quem começa é copiar a pasta do código três vezes, uma por ambiente. Com o tempo as cópias divergem: uma correção entra em uma e some nas outras. A prática correta é ter UM código que descreve a forma da infraestrutura e passar, por ambiente, apenas os valores que mudam, usando as variáveis que você já conhece: quantidade de servidores, tamanho, se há backup. O que não varia (segurança por padrão, como acesso público desligado) fica no valor padrão.'
          ),
          sl(
            'Isolamento entre ambientes',
            'Cada ambiente deve ser isolado: rede própria, e de preferência conta ou projeto próprio no provedor, com credenciais DIFERENTES e permissões distintas. Assim uma credencial de dev que vaze, ou um comando rodado no lugar errado, não alcança produção. Mais gente pode ter acesso a dev; produção tem acesso restrito, revisado e auditado. Cuidado com dados pessoais: não copie dados reais de clientes de produção para dev ou homologação. Use dados fictícios ou anonimizados, como pede a lógica de proteção de dados da LGPD (visão geral; não substitui orientação jurídica).'
          ),
          sl(
            'Promoção: a mesma versão avança de ambiente',
            'Promoção é levar a MESMA versão do código (por exemplo, a etiqueta v1.4 no Git) de dev para homologação e depois para produção, passando por testes e por revisão em cada etapa. Se algo falha, a correção volta ao começo do caminho: corrige-se no código, revisa-se e promove-se de novo. O erro comum é "consertar direto em produção só dessa vez": a mudança escapa da revisão, não fica registrada no código e será perdida ou repetida de forma diferente.'
          ),
          sl(
            'Simulação executada: um código, três ambientes',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. BASE guarda os valores padrão. AMBIENTES guarda só o que muda em cada ambiente. A função montar copia o padrão (dict(BASE)) e sobrescreve com update apenas o que o ambiente define. O laço aplica a MESMA versão aos três, na ordem de promoção. Repare que acesso_publico continua False em todos.',
            `BASE = {'servidores': 2, 'tamanho': 'pequeno', 'backup': False, 'acesso_publico': False}

AMBIENTES = {
    'dev': {'servidores': 1},
    'homologacao': {'backup': True},
    'producao': {'servidores': 4, 'tamanho': 'grande', 'backup': True},
}

def montar(ambiente):
    config = dict(BASE)                 # copia os valores padrão
    config.update(AMBIENTES[ambiente])  # sobrescreve só o que muda
    return config

versao = 'v1.4'                         # o MESMO código em todos os ambientes
for ambiente in ['dev', 'homologacao', 'producao']:
    print('aplicando', versao, 'em', ambiente, '->', montar(ambiente))

# --- saída real obtida ao executar ---
aplicando v1.4 em dev -> {'servidores': 1, 'tamanho': 'pequeno', 'backup': False, 'acesso_publico': False}
aplicando v1.4 em homologacao -> {'servidores': 2, 'tamanho': 'pequeno', 'backup': True, 'acesso_publico': False}
aplicando v1.4 em producao -> {'servidores': 4, 'tamanho': 'grande', 'backup': True, 'acesso_publico': False}`
          ),
          sl(
            'Cuidados que valem em todos os ambientes',
            'Homologação só ensina algo se for parecida com produção: se for muito diferente, os testes dão falsa segurança. Produção merece proteções extras (backup, proteção contra exclusão de recursos críticos, aprovação obrigatória de outra pessoa). Segredos jamais ficam no código nem se repetem entre ambientes: cada um tem os seus, entregues por um cofre de segredos. Dev pode ser menor e até desligado fora do expediente para reduzir custo. Para a visão de nuvem por trás disso, veja o curso de Modelos de Nuvem.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe mantém três cópias do mesmo código, uma por ambiente, e uma correção feita em uma delas ficou de fora das outras. Qual é a melhor forma de evitar isso?', 'c', [
          'Dar permissão de edição a mais pessoas para que as três cópias sejam atualizadas mais depressa',
          'Manter as três cópias e criar uma planilha para lembrar quais correções já foram aplicadas em cada uma',
          'Manter um único código e passar os valores de cada ambiente como parâmetros',
          'Testar sempre direto no ambiente de produção, que é o único que representa o sistema real'
        ], 'Um único código com parâmetros por ambiente elimina a divergência: toda correção vale para todos. Planilhas só documentam o problema, testar em produção expõe usuários reais e mais gente editando as cópias aumenta o risco de divergência.'),
        mcq('q2', 'Qual é o papel do ambiente de homologação?', 'c', [
          'Existir como ambiente temporário que é apagado toda semana, sem relação com produção',
          'Guardar as cópias de segurança dos dados de produção para o caso de desastre',
          'Servir de ensaio geral, parecido com produção, para validar a mudança antes de liberá-la',
          'Ser o espaço onde cada pessoa programa a sua parte com recursos mínimos'
        ], 'Homologação é o ensaio geral antes de produção. Backups são outra função, o espaço individual de experimento é o desenvolvimento e um ambiente descartável sem semelhança com produção não valida nada.'),
        mcq('q3', 'Para depurar um problema, alguém sugere copiar o banco de produção, com dados de clientes reais, para o ambiente de dev. O que é mais adequado?', 'a', [
          'Usar dados fictícios ou anonimizados nos ambientes de teste',
          'Copiar, pois dev é interno e por isso não precisa seguir regras de proteção de dados',
          'Copiar e manter para dev a mesma senha do banco de produção, para simplificar a conexão',
          'Copiar fora do horário comercial, quando há menos gente usando o sistema'
        ], 'Dados pessoais reais em ambientes com menos proteção ampliam o risco e a responsabilidade; dados fictícios resolvem a depuração. O horário não muda o risco e senha repetida entre ambientes elimina o isolamento.'),
        fill('q4', 'Complete a ordem de promoção com o ambiente que recebe a versão por último e atende usuários reais (use a grafia do código).', `ORDEM = ['dev', 'homologacao', '___']`, ['producao', 'produção', 'prod'], 'A promoção termina em produção, onde estão os usuários e os dados reais.'),
        mcq('q5', 'Uma simulação aplica a versão v1.4 em três ambientes e mostra 1 servidor em dev e 4 servidores com backup em produção. Se o código é o mesmo, o que explica a diferença?', 'c', [
          'O ambiente de dev ignora o código e usa uma configuração feita à mão',
          'A ferramenta decide sozinha quantos servidores criar conforme a importância do ambiente',
          'Cada ambiente sobrescreve alguns valores padrão, e a estrutura do código é a mesma em cada ambiente',
          'Foram escritos três códigos diferentes, um para cada ambiente, mantidos em pastas separadas do repositório'
        ], 'O padrão fica no código e cada ambiente define apenas o que muda (servidores, tamanho, backup). Não há três códigos, a ferramenta não decide quantidades por conta própria e dev não deve fugir do código.'),
        mcq('q6', 'Alguém com acesso corrige um problema diretamente em produção, "só dessa vez", sem passar pelo código. Qual é o principal problema?', 'a', [
          'A mudança escapa da revisão e do histórico, então pode ser perdida ou repetida de outro jeito na próxima aplicação',
          'Dev e produção compartilham o mesmo código, então a edição também muda dev',
          'A homologação deixa de existir quando produção é alterada',
          'Produção só aceita mudanças em dias úteis, e a alteração será recusada'
        ], 'Alterar fora do código quebra a rastreabilidade: ninguém revisou, nada registrou, e a próxima aplicação pode desfazer a correção. As outras opções descrevem restrições que não existem.'),
        mcq('q7', 'Por que usar credenciais diferentes, com permissões distintas, em cada ambiente?', 'a', [
          'Para que uma credencial de dev vazada ou usada por engano não consiga alterar produção',
          'Para que os servidores de cada ambiente tenham nomes únicos no provedor',
          'Porque credenciais iguais impedem a reutilização do mesmo código entre ambientes',
          'Para que a ferramenta calcule o plano mais depressa em cada ambiente, já que há menos recursos para comparar'
        ], 'Credenciais separadas limitam o impacto de um vazamento ou de um engano ao próprio ambiente. Nomes únicos, reutilização de código e velocidade do plano não dependem disso.'),
        fill('q8', 'Complete com o termo usado para levar a mesma versão de um ambiente ao seguinte (dev, homologação, produção).', `# ___ da versão v1.4: dev -> homologacao -> producao`, ['promoção', 'promocao'], 'Promoção é o avanço da mesma versão, validada, para o ambiente seguinte.')
      ]
    },
    {
      id: 'icb-16-mapa-das-ferramentas-de-iac',
      title: 'Mapa das ferramentas de IaC',
      goal: 'Conhecer as categorias de ferramentas (provisionamento, configuração, imagens, orquestração e políticas), saber exemplos de cada e critérios para escolher.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que um mapa',
            'Existem muitas ferramentas de infraestrutura como código e elas resolvem problemas DIFERENTES. Quem as trata como intercambiáveis acaba usando uma ferramenta para algo que ela não faz bem. Este mapa organiza as ferramentas em cinco categorias, pela pergunta que cada uma responde. Os nomes são apenas exemplos de cada categoria: não há ranking, e a sintaxe e os recursos mudam, então confira sempre a documentação da versão em uso.'
          ),
          sl(
            'Provisionamento: criar a infraestrutura',
            'Pergunta: "quais recursos devem existir?". Ferramentas de provisionamento criam, alteram e removem recursos como redes, servidores e bancos, conversando com a interface do provedor de nuvem. Exemplos: Terraform e OpenTofu, Pulumi, CloudFormation, Bicep, Crossplane. Costumam ser declarativas: você descreve o estado desejado e a ferramenta calcula o que fazer. Erro comum: esperar que elas configurem o que roda dentro das máquinas.'
          ),
          sl(
            'Gerenciamento de configuração: o que roda dentro',
            'Pergunta: "como essa máquina deve estar por dentro?". Essas ferramentas garantem pacotes instalados, arquivos, usuários e serviços ativos em máquinas que já existem. Exemplos: Ansible, Chef, Puppet. Funcionam bem para máquinas de longa vida, que recebem mudanças contínuas. Servidor, aqui, é o computador (físico ou virtual) onde a aplicação roda; pacote é um software instalável; serviço é um programa que fica rodando em segundo plano.'
          ),
          sl(
            'Imagens e orquestração',
            'Imagens: uma imagem é um modelo pronto (sistema, software e configuração) a partir do qual se criam servidores idênticos. Ferramentas como Packer automatizam a criação de imagens. Orquestração: um orquestrador mantém muitos contêineres rodando em várias máquinas no estado desejado; o exemplo clássico é o Kubernetes, com Helm e Kustomize para empacotar e personalizar seus arquivos, e Argo CD e Flux para sincronizar o cluster com o que está no Git. Para contêineres, veja o curso de Containers.'
          ),
          sl(
            'Políticas como código',
            'Pergunta: "esta mudança respeita as regras?". Políticas como código transformam regras ("banco de dados nunca pode ser público", "todo disco deve ser criptografado") em código que roda automaticamente antes da mudança ser aplicada, barrando o que viola. Exemplos de ferramentas: OPA e similares. Isso complementa a revisão humana: pessoas esquecem, a verificação automática não. Sozinha, ela não cria nada: apenas avalia.'
          ),
          sl(
            'Como escolher',
            'Comece pelo problema, não pela ferramenta: preciso criar recursos, configurar máquinas, gerar imagens, orquestrar contêineres ou impor regras? Depois avalie: o que a equipe já domina, qual provedor usa, qualidade da documentação, manutenção ativa do projeto, integração com revisão e pipeline, e segurança (origem e integridade do que você baixa). As categorias se combinam: por exemplo, gerar uma imagem, provisionar servidores a partir dela e verificar políticas antes de aplicar. Erros comuns: escolher por moda e tentar fazer tudo com uma única ferramenta.',
            `categoria              pergunta que responde            exemplos
provisionamento        quais recursos existem?          Terraform/OpenTofu, Pulumi, CloudFormation, Bicep
configuração           como a máquina está por dentro?  Ansible, Chef, Puppet
imagens                qual o modelo do servidor?       Packer
orquestração           quantos contêineres rodam?       Kubernetes, Helm, Argo CD
políticas              a mudança respeita as regras?    OPA e similares`
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe precisa criar, a partir de código, uma rede, servidores e um banco em um provedor de nuvem. Qual categoria resolve esse problema principal?', 'd', [
          'Políticas como código, que decidem sozinhas quais recursos devem ser criados',
          'Imagens, que geram automaticamente o código da rede a partir do servidor',
          'Gerenciamento de configuração, cuja função principal é criar redes e bancos no provedor',
          'Provisionamento'
        ], 'Criar e alterar recursos de infraestrutura é provisionamento. Políticas só avaliam, imagens são modelos de servidor e gerenciamento de configuração cuida do que há dentro de máquinas já existentes.'),
        mcq('q2', 'É preciso garantir que um pacote esteja instalado e um serviço ativo em 20 servidores que já existem. Qual categoria é a mais adequada?', 'd', [
          'Provisionamento de rede, porque os servidores precisam de endereços para receber o pacote',
          'Orquestração de imagens, que cria uma rede nova para cada pacote',
          'Políticas como código, que instalam o pacote quando detectam que ele falta',
          'Gerenciamento de configuração, como Ansible'
        ], 'Configurar o que roda dentro de máquinas existentes é gerenciamento de configuração. Provisionar rede não instala pacotes, políticas avaliam mas não instalam e não existe orquestração de imagens com esse efeito.'),
        mcq('q3', 'Qual é o papel das políticas como código?', 'b', [
          'Guardar o histórico das alterações feitas nos arquivos de código',
          'Transformar regras em verificações automáticas que barram mudanças que as violem antes de aplicá-las',
          'Criar os recursos de infraestrutura que foram declarados',
          'Empacotar o sistema operacional e a aplicação em um modelo pronto de servidor'
        ], 'Políticas como código avaliam as mudanças contra regras. Criar recursos é provisionamento, o histórico é função do controle de versão e o modelo pronto é uma imagem.'),
        fill('q4', 'Complete com o nome da categoria: um modelo pronto (sistema mais aplicação) usado para criar servidores idênticos.', `# ___ = modelo pronto usado para criar servidores iguais (ex.: Packer)`, ['imagem', 'imagens'], 'Uma imagem é o modelo pronto de servidor; ferramentas como Packer automatizam sua criação.'),
        mcq('q5', 'Uma equipe pequena precisa escolher ferramentas. Quais critérios fazem sentido?', 'a', [
          'Qual problema cada categoria resolve, a documentação e manutenção da ferramenta, o provedor usado e o conhecimento da equipe',
          'Uma única ferramenta para provisionar, configurar, gerar imagens e aplicar políticas, para evitar aprender várias',
          'A que lista mais recursos, mesmo sem entender qual problema cada recurso resolve',
          'A ferramenta mais comentada em redes sociais, pois isso mostra que serve para qualquer problema'
        ], 'A escolha parte do problema e do contexto da equipe. Popularidade não prova adequação, forçar uma ferramenta a todas as funções gera gambiarras e quantidade de recursos não mede utilidade.'),
        mcq('q6', 'Em qual categoria o Kubernetes se encaixa?', 'c', [
          'Políticas como código, pois seu papel é barrar mudanças inválidas',
          'Gerenciamento de configuração, pois edita arquivos dentro dos servidores',
          'Orquestração, mantendo contêineres rodando no estado desejado declarado',
          'Provisionamento de redes e bancos, como as ferramentas que falam com o provedor'
        ], 'O Kubernetes é um orquestrador: mantém contêineres no estado desejado. Ele não é o gerenciador que edita arquivos de máquinas, nem a ferramenta que cria rede e banco, nem um motor de políticas.'),
        mcq('q7', 'Qual fluxo combina as categorias de forma coerente?', 'c', [
          'Aplicar a política depois que os recursos estão em produção, pois ela só lê recursos prontos',
          'Usar o gerenciador de configuração para criar a rede e a ferramenta de imagens para aprovar as mudanças',
          'Gerar uma imagem, provisionar os servidores a partir dela e verificar as políticas antes de aplicar',
          'Usar uma única ferramenta de provisionamento para todas as etapas, porque combinar categorias causa conflitos'
        ], 'Imagem, provisionamento e política têm funções diferentes e se encaixam em sequência. Trocar as funções, proibir a combinação ou verificar só depois de produzir o efeito desperdiça o ponto das categorias.'),
        fill('q8', 'Complete o nome da categoria de Ansible, Chef e Puppet: "___ de configuração".', `# ___ de configuração: Ansible, Chef, Puppet`, ['gerenciamento'], 'Ansible, Chef e Puppet pertencem ao gerenciamento de configuração.')
      ]
    },
    {
      id: 'icb-45-lendo-documentacao-de-ferramentas',
      title: 'Lendo documentação de ferramentas',
      goal: 'Saber ler a documentação de uma ferramenta de IaC: argumentos obrigatórios e opcionais, exemplos, depreciações e a diferença entre a versão da documentação e a instalada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que ler a documentação',
            'Ferramentas de IaC mudam: recursos ganham argumentos, outros são renomeados ou removidos. A fonte confiável do que a ferramenta aceita é a documentação oficial da versão que você usa; qualquer sintaxe específica deve ser conferida lá. Nesta lição você aprende a ler uma página de documentação sem se perder, usando um esquema fictício como treino. Ler bem economiza tempo e evita criar ou alterar infraestrutura com argumentos que não existem ou que significam outra coisa.'
          ),
          sl(
            'Anatomia de uma página de recurso',
            'A página de um tipo de recurso, em geral, tem: uma descrição do que o recurso representa; exemplos de uso; a referência de argumentos (os campos que VOCÊ define); a lista de atributos exportados (valores que a ferramenta ou o provedor preenchem depois da criação, como um endereço gerado, que você só lê); e notas sobre importar recursos existentes, comportamentos especiais e avisos. Erro comum: tratar um atributo exportado como argumento e tentar defini-lo. Se o valor é gerado pelo provedor, você não o escolhe: apenas o consulta, como visto em «Saídas e valores derivados».'
          ),
          sl(
            'Obrigatório x opcional',
            'Argumento obrigatório é o campo sem o qual o recurso não pode ser criado; a ferramenta recusa a configuração e aponta a falta ao validar ou planejar. Argumento opcional pode ser omitido: a documentação informa o valor padrão (o que a ferramenta assume se você não escolher) e o tipo esperado (texto, número, verdadeiro ou falso, lista). Atenção ao tipo: escrever "2" (texto) onde se espera 2 (número) é um erro típico. Leia também o padrão com cuidado: um padrão pode ser inseguro (por exemplo, sem criptografia), e nesse caso defina o valor seguro explicitamente. Esses aspectos são conferidos na documentação da ferramenta na versão em uso.'
          ),
          sl(
            'Versão da documentação x versão instalada',
            'A documentação costuma existir em várias versões. Se você instalou uma versão mais antiga e lê a página da mais nova, pode ver argumentos que sua instalação desconhece; no caminho inverso, usará exemplos que já não valem. Por isso: descubra a versão instalada (a ferramenta tem um comando ou opção para isso, conforme a documentação) e escolha a página da mesma versão. Fixar versões no projeto (tema que o curso retoma mais adiante) evita surpresas. Procure também o histórico de mudanças da ferramenta antes de atualizar.'
          ),
          sl(
            'Avisos de depreciação',
            'Depreciação (deprecation) é o aviso de que um argumento ou recurso ainda funciona, mas está para ser removido e tem substituto. A documentação costuma indicar o que usar no lugar. Não ignore: uma atualização futura pode quebrar seu código. Ao ver o aviso, planeje a troca em um laboratório, revise o plano e aplique com cuidado. O exemplo abaixo é uma simulação didática em Python puro, com um esquema fictício que diz quais campos são obrigatórios, opcionais e depreciados, e uma função que valida uma configuração. Linha a linha: ESQUEMA descreve o recurso; validar percorre os obrigatórios (falta ou tipo errado), depois os campos recebidos (depreciado ou desconhecido) e junta as mensagens em uma lista. O conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `ESQUEMA = {
    "servidor": {
        "obrigatorios": {"nome": str, "memoria_gb": int},
        "opcionais": {"regiao": str, "backup": bool},
        "depreciados": {"tamanho": "use memoria_gb"},
    }
}

def validar(tipo, config):
    esq = ESQUEMA[tipo]
    erros = []
    for campo, t in esq["obrigatorios"].items():
        if campo not in config:
            erros.append("falta obrigatorio: " + campo)
        elif not isinstance(config[campo], t):
            erros.append("tipo errado em " + campo)
    conhecidos = set(esq["obrigatorios"]) | set(esq["opcionais"])
    for campo in config:
        if campo in esq["depreciados"]:
            erros.append("depreciado: " + campo + " (" + esq["depreciados"][campo] + ")")
        elif campo not in conhecidos:
            erros.append("argumento desconhecido: " + campo)
    return erros

print(validar("servidor", {"nome": "app-1", "memoria_gb": 2, "backup": True}))
print(validar("servidor", {"nome": "app-1", "tamanho": "medio"}))
print(validar("servidor", {"nome": "app-1", "memoria_gb": "2", "cor": "azul"}))

# Saída real:
# []
# ['falta obrigatorio: memoria_gb', 'depreciado: tamanho (use memoria_gb)']
# ['tipo errado em memoria_gb', 'argumento desconhecido: cor']`
          ),
          sl(
            'Exemplos antigos, respostas copiadas e segurança',
            'Blogs, fóruns e respostas geradas por assistentes podem trazer exemplos de versões antigas, com argumentos depreciados ou práticas inseguras (como segredo no código ou acesso público). Trate qualquer trecho copiado como sugestão, não como verdade: confira na documentação da versão em uso, rode em laboratório e leia o plano antes de aplicar. Ao pedir ajuda em público, remova segredos, nomes e dados pessoais e troque tudo por placeholders (<SEGREDO>, usuario@example.com): um arquivo colado em um fórum pode expor chaves e dados de pessoas, o que também é um problema de privacidade (LGPD, em visão geral). Ensinar a ler a documentação é ensinar a desconfiar com método.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma configuração de servidor omite um argumento marcado como obrigatório na documentação. O que a ferramenta tende a fazer ao validar ou planejar?', 'd', [
          'Criar o recurso normalmente e preencher o campo com o valor de outro recurso.',
          'Ignorar o problema e avisar só depois que o recurso já foi criado.',
          'Trocar o argumento ausente por um dos argumentos opcionais disponíveis.',
          'Recusar a configuração e apontar o argumento que falta.'
        ], 'Sem o obrigatório o recurso não pode ser criado, e a ferramenta aponta a falta. Ela não preenche o campo com valor alheio, não deixa o erro para depois da criação nem substitui o argumento por um opcional.'),
        mcq('q2', 'A documentação que você leu (versão mais nova) mostra o argumento backup, mas a ferramenta instalada responde argumento desconhecido: backup. Qual é a causa mais provável?', 'c', [
          'O argumento backup é ilegal na ferramenta e a documentação está errada.',
          'O sistema operacional não permite argumentos do tipo verdadeiro ou falso.',
          'A versão da documentação consultada é mais nova que a instalada.',
          'O argumento backup foi marcado como obrigatório e por isso foi recusado.'
        ], 'Descompasso entre versão da documentação e versão instalada explica o erro; a solução é ler a página da mesma versão ou atualizar com cuidado. A documentação não está errada por padrão e o tipo booleano é aceito. Um obrigatório faltando geraria outra mensagem.'),
        mcq('q3', 'A documentação traz o aviso de depreciação: o argumento tamanho foi substituído por memoria_gb. O que fazer?', 'b', [
          'Manter tamanho indefinidamente, pois depreciado quer dizer que continuará funcionando.',
          'Planejar a troca por memoria_gb em um laboratório, revisar o plano e aplicar com cuidado.',
          'Remover o argumento tamanho e não colocar nenhum no lugar.',
          'Ignorar o aviso até a ferramenta parar de funcionar em produção.'
        ], 'Depreciado ainda funciona, mas será removido; o caminho seguro é migrar para o substituto com teste e revisão. Mantê-lo para sempre ou ignorar o aviso arrisca quebrar o código na próxima atualização, e remover sem substituto muda o recurso.'),
        fill('q4', 'Complete a função que confere se o valor tem o tipo esperado.', `elif not ___(config[campo], t):
    erros.append("tipo errado em " + campo)`, ['isinstance'], 'A função isinstance(valor, tipo) devolve True quando o valor é do tipo esperado; o not inverte, registrando o erro quando o tipo não confere.'),
        mcq('q5', 'Um blog de anos atrás ensina criar um servidor com o argumento tamanho. Sua ferramenta é de uma versão recente. Qual é a atitude mais segura?', 'a', [
          'Conferir o argumento na documentação da versão em uso e testar em laboratório lendo o plano.',
          'Copiar o exemplo inteiro, porque o que funcionou um dia continua válido.',
          'Aplicar direto em produção para ver se a ferramenta reclama de algo.',
          'Trocar o blog por outro blog, escolhendo o mais lido sobre o assunto.'
        ], 'A documentação da versão em uso é a referência, e o laboratório com revisão do plano limita o risco. Exemplos antigos podem estar defasados, produção não é lugar de teste e a popularidade de um texto não garante que esteja atualizado.'),
        mcq('q6', 'A página de um recurso lista endereco_ip como atributo exportado, preenchido pelo provedor após a criação. Como usá-lo corretamente?', 'c', [
          'Defini-lo na configuração para escolher o endereço exato que o provedor usará.',
          'Ignorá-lo, porque atributos exportados não podem ser lidos por outros recursos.',
          'Só consultá-lo depois da criação, pois é um valor gerado, e não um argumento.',
          'Torná-lo obrigatório na configuração do recurso.'
        ], 'Atributo exportado é produto da criação e serve para ser lido (por exemplo, como saída). Não se define, é justamente o que outros recursos podem consultar, e não se torna obrigatório por conta própria.'),
        mcq('q7', 'Para pedir ajuda em um fórum público, uma pessoa quer colar o arquivo de configuração inteiro, que contém uma chave de acesso e o e-mail de um cliente. O que fazer antes?', 'a', [
          'Remover a chave e o e-mail, usando placeholders como <SEGREDO> e usuario@example.com.',
          'Colar tudo, pois quem responde precisa do contexto completo para conseguir ajudar bem.',
          'Colar tudo e apagar a postagem depois que a resposta chegar.',
          'Colar o arquivo escondendo só o e-mail do cliente e mantendo a chave de acesso.'
        ], 'Segredos e dados pessoais não devem sair do ambiente; placeholders preservam a estrutura sem expor nada. Apagar depois não desfaz a exposição (cópias podem existir) e o e-mail do cliente é dado pessoal.'),
        fill('q8', 'Complete o trecho que obtém o conjunto de campos opcionais do esquema.', `conhecidos = set(esq["obrigatorios"]) | set(esq["___"])`, ['opcionais'], 'A chave opcionais guarda os campos que podem ser omitidos; a união com os obrigatórios forma o conjunto de campos conhecidos.')
      ]
    },
    {
      id: 'icb-17-provisionamento-x-gerenciamento-de-configuracao',
      title: 'Provisionamento x gerenciamento de configuração',
      goal: 'Distinguir criar recursos (provisionamento) de configurar o que roda dentro deles (gerenciamento de configuração) e saber quando usar cada um.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Duas perguntas diferentes',
            'Imagine construir um prédio e depois mobiliá-lo. Provisionamento responde "o que EXISTE?": cria a rede, o servidor, o banco, com seus endereços e tamanhos. Gerenciamento de configuração responde "como está POR DENTRO?": instala pacotes, escreve arquivos de configuração, cria usuários, liga serviços. Um servidor recém-criado é um prédio sem móveis: existe, tem endereço, mas ainda não faz o trabalho da aplicação.'
          ),
          sl(
            'Provisionamento em detalhe',
            'Ferramentas de provisionamento falam com a interface do provedor de nuvem e criam, alteram ou removem recursos, guardando um registro do que criaram (o estado). Trabalham com o que o provedor oferece: tipo de servidor, faixa de rede, regras de acesso. Exemplo: "quero um servidor pequeno com o IP 192.0.2.10 na rede X". Elas não entram na máquina para instalar programas: isso fica para a próxima fase.'
          ),
          sl(
            'Gerenciamento de configuração em detalhe',
            'Essas ferramentas conectam-se às máquinas (por exemplo, por SSH, um acesso remoto seguro) e executam tarefas que garantem um estado: "o pacote servidor-web está instalado", "o serviço está ativo". São idempotentes: se a máquina já está como desejado, nada muda; rodar de novo é seguro. Isso as torna boas para máquinas de vida longa, que recebem mudanças contínuas, e para reaplicar a configuração e corrigir desvios.'
          ),
          sl(
            'Quando usar cada um',
            'Use provisionamento para o que é recurso do provedor (redes, servidores, bancos, regras de acesso). Use gerenciamento de configuração para o que está dentro de máquinas que continuam vivas. As ferramentas se sobrepõem um pouco (algumas de provisionamento rodam comandos na máquina, algumas de configuração criam servidores), mas cada uma é mais forte no seu ponto. Com imagens e contêineres, boa parte da configuração passa a ser feita ao construir a imagem, não dentro da máquina em funcionamento.'
          ),
          sl(
            'Simulação executada: criar e depois configurar',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O dicionário servidor representa a máquina criada e vazia (fase de provisionamento, já feita). As funções garantir_pacote e garantir_servico_ativo são tarefas de configuração: cada uma verifica o estado antes de alterar e devolve "alterado" ou "ok". O laço roda duas vezes para mostrar a idempotência: na rodada 2 nada muda.',
            `# Fase 1 (provisionamento): o servidor foi CRIADO, mas está vazio.
servidor = {'nome': 'app-1', 'ip': '192.0.2.10', 'pacotes': [], 'servico_ativo': False}

def garantir_pacote(s, pacote):
    if pacote in s['pacotes']:
        return 'ok (já estava assim)'
    s['pacotes'].append(pacote)
    return 'alterado'

def garantir_servico_ativo(s):
    if s['servico_ativo']:
        return 'ok (já estava assim)'
    s['servico_ativo'] = True
    return 'alterado'

# Fase 2 (gerenciamento de configuração): configurar o que roda DENTRO.
for rodada in (1, 2):
    print('rodada', rodada)
    print('  pacote web   :', garantir_pacote(servidor, 'servidor-web'))
    print('  pacote logs  :', garantir_pacote(servidor, 'agente-de-logs'))
    print('  serviço ativo:', garantir_servico_ativo(servidor))
print(servidor)

# --- saída real obtida ao executar ---
rodada 1
  pacote web   : alterado
  pacote logs  : alterado
  serviço ativo: alterado
rodada 2
  pacote web   : ok (já estava assim)
  pacote logs  : ok (já estava assim)
  serviço ativo: ok (já estava assim)
{'nome': 'app-1', 'ip': '192.0.2.10', 'pacotes': ['servidor-web', 'agente-de-logs'], 'servico_ativo': True}`
          ),
          sl(
            'Cuidados de segurança na configuração',
            'A configuração mexe dentro das máquinas, onde ficam arquivos com dados sensíveis. Regras: nada de segredos escritos nos arquivos de tarefas; busque-os em um cofre de segredos na hora de executar. A conta usada para se conectar deve ter só os privilégios de que precisa e chaves temporárias quando possível. Evite scripts soltos que fazem tudo "na marra" a cada execução: eles não verificam o estado e rodar duas vezes pode duplicar ou quebrar. Prefira tarefas idempotentes e revisão por outra pessoa antes de aplicar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um servidor foi criado e tem o IP 192.0.2.10, mas o servidor web não está instalado nele. Que etapa falta e de que categoria ela é?', 'd', [
          'Criar uma nova rede, que é a etapa de provisionamento responsável por instalar programas',
          'Nenhuma: se o servidor existe, a ferramenta de provisionamento já o deixou pronto para a aplicação',
          'Criar o servidor de novo, pois o provisionamento também instala os pacotes a cada criação',
          'Configurar o que roda dentro dele, tarefa de gerenciamento de configuração'
        ], 'Instalar pacotes dentro da máquina é configuração. Recriar o servidor não resolve, provisionar apenas cria o recurso e redes não instalam programas.'),
        mcq('q2', 'Qual pedido é de provisionamento?', 'a', [
          'Criar um banco de dados gerenciado e uma sub-rede para ele',
          'Manter o serviço de logs ativo dentro de cada servidor',
          'Garantir que o arquivo de configuração do servidor web tenha o conteúdo correto',
          'Instalar a versão certa de um pacote em uma máquina que já existe'
        ], 'Banco e sub-rede são recursos do provedor. Arquivo de configuração, serviço ativo e pacote instalado acontecem dentro da máquina, o que é gerenciamento de configuração.'),
        mcq('q3', 'Uma tarefa de configuração roda pela segunda vez e o pacote já está instalado. Qual é o comportamento esperado?', 'a', [
          'Informar que já estava no estado desejado e não alterar nada',
          'Instalar uma segunda cópia para ter redundância',
          'Reinstalar o pacote por precaução, para garantir uma instalação limpa',
          'Falhar com erro, pois o pacote já existe e a tarefa não pode continuar'
        ], 'Uma tarefa idempotente verifica o estado e só altera se for preciso. Reinstalar, falhar ou duplicar contraria a ideia de convergir ao estado desejado com segurança.'),
        fill('q4', 'Complete a verificação que torna a tarefa idempotente: só instala se o pacote ainda não estiver na lista.', `def garantir_pacote(s, pacote):
    if ___ in s['pacotes']:
        return 'ok (já estava assim)'`, ['pacote'], 'A tarefa verifica se o pacote já está na lista; se estiver, não altera nada.'),
        mcq('q5', 'Uma equipe cria as máquinas com uma ferramenta e depois usa um script de shell que instala pacotes a cada execução, sem verificar o que já existe. O que pode dar errado e qual é a melhor prática?', 'c', [
          'O erro é usar duas ferramentas; o certo é manter criação e configuração na mesma ferramenta',
          'O erro é ter provisionado antes; o certo seria configurar antes mesmo de a máquina existir no provedor de nuvem',
          'Rodar de novo pode duplicar ou quebrar; o melhor é usar tarefas idempotentes que verificam antes de alterar',
          'Nada de errado: scripts de shell verificam sozinhos o estado antes de executar cada comando na máquina'
        ], 'Scripts que não verificam o estado não são seguros para repetir. Configurar antes de a máquina existir é impossível e separar criação de configuração é prática normal.'),
        mcq('q6', 'Um playbook de configuração precisa da senha de um banco de dados (fictícia, aqui <SEGREDO>). Qual prática é adequada?', 'b', [
          'Deixar o campo em branco e pedir a senha por mensagem a cada pessoa que for executar',
          'Buscá-la de um cofre de segredos na hora de executar, sem escrevê-la no arquivo',
          'Codificar a senha em base64 no arquivo, o que já a protege',
          'Escrevê-la numa variável do arquivo e deixar o repositório privado'
        ], 'Segredos ficam fora do código e entram só na execução. Repositório privado não basta, base64 não é proteção e enviar por mensagem espalha o segredo.'),
        mcq('q7', 'Uma frota tem 30 máquinas de longa vida e a política de logs muda todo mês. Qual abordagem se encaixa para aplicar essa mudança contínua?', 'c', [
          'Sem ferramenta: a mudança deve ser feita à mão por quem tiver acesso',
          'Provisionamento, destruindo e recriando as redes a cada mudança de logs',
          'Gerenciamento de configuração, reaplicado nas máquinas para que convirjam ao estado desejado',
          'Políticas como código, que configuram o agente de logs dentro de cada máquina'
        ], 'Mudanças frequentes dentro de máquinas vivas são o ponto forte da configuração idempotente. Recriar redes não muda logs, políticas apenas avaliam e a mudança manual traz deriva.'),
        fill('q8', 'Complete com o nome da fase que CRIA o servidor, antes de configurar o que roda dentro dele.', `fase 1: ___ cria o servidor | fase 2: configuração ajusta o que roda dentro`, ['provisionamento'], 'A fase 1 é o provisionamento: cria o recurso. A fase 2 configura o interior.')
      ]
    },
    {
      id: 'icb-18-imagens-e-infraestrutura-imutavel',
      title: 'Imagens e infraestrutura imutável',
      goal: 'Entender a diferença entre servidor mutável e imutável, o que é uma imagem padrão e por que substituir é mais previsível do que consertar no lugar.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Servidor mutável: o que vai mudando',
            'Um servidor mutável é alterado depois de criado: patches de segurança aplicados à mão, arquivos editados, pacotes atualizados um a um. Com o tempo cada servidor acumula pequenas diferenças e vira um servidor único, impossível de reproduzir ("floco de neve"). Quando duas máquinas que deveriam ser iguais se comportam diferente, ninguém sabe dizer por quê. Esse acúmulo de diferenças chama-se deriva de configuração.'
          ),
          sl(
            'Imagem: o modelo padrão',
            'Uma imagem é um modelo pronto de servidor: sistema, software e configuração empacotados uma única vez. Qualquer número de servidores pode ser criado a partir dela e todos nascem idênticos. Ferramentas como Packer automatizam a criação de imagens a partir de uma descrição versionada. Cada imagem tem um identificador e uma versão, o que permite saber exatamente o que roda em cada servidor.'
          ),
          sl(
            'Infraestrutura imutável: substituir em vez de consertar',
            'Na infraestrutura imutável, um servidor NUNCA é alterado depois de no ar. Para mudar qualquer coisa (uma correção de segurança, uma versão nova da aplicação), gera-se uma imagem nova, criam-se servidores novos a partir dela e desligam-se os antigos. Vantagens: previsibilidade (todos idênticos), testes feitos na própria imagem antes de usar e reversão simples (voltar à imagem anterior). Custo: gerar imagens leva tempo e os dados persistentes (bancos, arquivos de usuários) precisam ficar FORA do servidor, em armazenamento separado.'
          ),
          sl(
            'Segurança com imagens',
            'Correções de segurança viram uma imagem nova, rápida de distribuir para todos. Mas atenção: o que entra na imagem fica gravado nela. Nunca coloque senhas, chaves ou tokens dentro da imagem: quem tiver acesso à imagem os extrai. Entregue segredos na hora de iniciar o servidor, vindos de um cofre. Parta de uma imagem base confiável, com versão fixada, e verifique sua origem e integridade. Controle também quem pode publicar e usar imagens, pois uma imagem adulterada replica o problema em todos os servidores.'
          ),
          sl(
            'Ilustrativo: como uma imagem é descrita',
            'Ilustrativo, não executado aqui: a sintaxe real depende da ferramenta e da versão (confira a documentação). A ideia é descrever a imagem em um arquivo versionado: de qual base partir, o que instalar e que nome e versão dar ao resultado. Note os placeholders: nada de segredo na descrição.',
            `imagem:
  nome: app-web
  versao: 2
  base: sistema-base-confiavel   # versão fixada, origem verificada
  instalar:
    - servidor-web
    - agente-de-logs
  segredos: nenhum                 # entregues na inicialização, via cofre`
          ),
          sl(
            'Simulação executada: consertar no lugar x substituir',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Na parte mutável, a correção é aplicada à mão em dois servidores e o terceiro é esquecido: aparecem duas versões na frota. Na parte imutável, criar_imagem gera um identificador a partir do conteúdo com um hash (hashlib.sha256): o mesmo conteúdo produz sempre o mesmo identificador e conteúdo diferente produz outro. Trocar a frota para a imagem nova deixa uma só imagem. Os identificadores são determinísticos.',
            `import hashlib, json

def criar_imagem(conteudo):
    # o identificador depende do conteúdo: mesmo conteúdo, mesma imagem
    texto = json.dumps(conteudo, sort_keys=True).encode()
    return 'img-' + hashlib.sha256(texto).hexdigest()[:8]

print('--- servidor MUTÁVEL: conserta no lugar ---')
frota = {'web-1': 'correcao-v1', 'web-2': 'correcao-v1', 'web-3': 'correcao-v1'}
frota['web-1'] = 'correcao-v2'   # alguém aplicou a correção à mão
frota['web-2'] = 'correcao-v2'   # idem
# web-3 foi esquecido
for nome, versao in frota.items():
    print(nome, versao)
print('versões diferentes na frota:', sorted(set(frota.values())))

print('--- servidor IMUTÁVEL: substitui por uma imagem nova ---')
imagem_v1 = criar_imagem({'sistema': 'base', 'app': 'v1'})
imagem_v2 = criar_imagem({'sistema': 'base', 'app': 'v2'})
print('imagem v1:', imagem_v1)
print('imagem v2:', imagem_v2)
frota = {nome: imagem_v1 for nome in ['web-1', 'web-2', 'web-3']}
for nome in frota:
    frota[nome] = imagem_v2      # destrói o antigo e cria um novo a partir da imagem
print(frota)
print('imagens diferentes na frota:', len(set(frota.values())))

# --- saída real obtida ao executar ---
--- servidor MUTÁVEL: conserta no lugar ---
web-1 correcao-v2
web-2 correcao-v2
web-3 correcao-v1
versões diferentes na frota: ['correcao-v1', 'correcao-v2']
--- servidor IMUTÁVEL: substitui por uma imagem nova ---
imagem v1: img-e57b6a07
imagem v2: img-73f19808
{'web-1': 'img-73f19808', 'web-2': 'img-73f19808', 'web-3': 'img-73f19808'}
imagens diferentes na frota: 1`
          )
        ]
      },
      questions: [
        mcq('q1', 'Descobriu-se uma falha de segurança em um pacote. Na abordagem imutável, qual é o procedimento?', 'b', [
          'Alterar o arquivo de estado para indicar que o pacote já foi corrigido',
          'Gerar uma imagem nova já corrigida, criar servidores a partir dela e desligar os antigos',
          'Esperar a próxima troca de hardware feita pelo provedor para resolver a falha',
          'Entrar em cada servidor e atualizar o pacote à mão, mantendo os servidores atuais'
        ], 'Na infraestrutura imutável não se altera servidor no ar: troca-se por um novo criado da imagem corrigida. Atualizar à mão é o modelo mutável, esperar hardware não corrige e editar o estado não muda o software.'),
        mcq('q2', 'Em uma frota de 3 servidores, a correção foi aplicada à mão em 2 e esquecida no terceiro. Que problema isso ilustra?', 'a', [
          'Deriva de configuração entre servidores que deveriam ser iguais',
          'Excesso de imagens, pois cada servidor deveria ter a sua própria imagem exclusiva',
          'Falta de isolamento, pois os três servidores compartilham a mesma rede',
          'Uma promoção malfeita da mesma versão do código entre dev e produção'
        ], 'Servidores que deveriam ser idênticos acabaram diferentes: é a deriva. Isolamento, quantidade de imagens e promoção entre ambientes não são o problema descrito.'),
        mcq('q3', 'Onde devem ficar os dados de um banco de dados em um servidor imutável?', 'a', [
          'Em armazenamento separado, fora da imagem, para sobreviver à substituição do servidor',
          'No arquivo de descrição da imagem, versionados no Git junto do código',
          'Dentro da imagem, para que cada servidor novo já nasça com os dados atuais',
          'Servidores imutáveis não guardam dados e por isso não servem para bancos de dados'
        ], 'Dados persistentes precisam sobreviver à troca, então vivem em volume ou serviço separado. Dentro da imagem ficariam congelados e no Git espalhariam dados, e a infraestrutura imutável convive com bancos quando os dados ficam fora.'),
        fill('q4', 'Complete: na infraestrutura imutável, o servidor novo nasce de uma ___ nova, e o antigo não é consertado.', `# servidor novo = ___ nova, nunca consertar o antigo`, ['imagem'], 'A mudança vira uma imagem nova, de onde nascem os servidores substitutos.'),
        mcq('q5', 'Alguém propõe colocar a senha do banco dentro da imagem "para facilitar". Por que isso é um problema e qual é a alternativa?', 'b', [
          'A imagem não aceita texto, então a senha será ignorada na inicialização e o servidor subirá sem acesso ao banco',
          'Quem tiver acesso à imagem pode extrair a senha; o segredo deve vir de um cofre ao iniciar o servidor',
          'A senha só vale dentro da imagem e some depois que o servidor inicia, portanto não gera risco',
          'O problema é o tamanho: a imagem ficará maior e mais lenta de gerar'
        ], 'O que entra na imagem fica gravado e acessível a quem a usa. Imagens aceitam texto, a senha não some sozinha e o risco é de segurança, não de tamanho.'),
        mcq('q6', 'Depois de trocar três servidores pela imagem v2 (id img-73f19808), quantas imagens diferentes restam na frota e o que isso significa?', 'a', [
          'Uma, pois todos nascem do mesmo modelo e ficam idênticos',
          'Três, pois cada servidor guarda a sua própria cópia modificada da imagem',
          'Duas, pois v1 e v2 precisam coexistir para o processo funcionar',
          'Zero, pois a imagem é apagada assim que o servidor é criado'
        ], 'Todos foram criados da mesma imagem v2, então há uma só. Não há cópias modificadas, v1 não precisa permanecer em uso e a imagem continua existindo.'),
        mcq('q7', 'A imagem nova apresentou um erro em produção. Qual é a vantagem do modelo imutável nesse momento?', 'a', [
          'Voltar à imagem anterior, guardada e já testada, e recriar os servidores a partir dela',
          'Restaurar o arquivo de estado de ontem, o que desfaz o código dentro dos servidores',
          'Editar à mão cada servidor para desfazer a alteração, o que é mais rápido que recriá-los de novo',
          'Nada a fazer, pois a ferramenta apaga a imagem anterior assim que a nova é publicada'
        ], 'Imagens versionadas permitem reverter para a anterior. Editar à mão reintroduz deriva, a imagem antiga não é apagada automaticamente e o estado não guarda o software interno.'),
        fill('q8', 'Complete com o adjetivo do servidor que é alterado no lugar depois de criado (patches e edições à mão).', `servidor ___: alterado depois de criado, acumula diferenças`, ['mutável', 'mutavel'], 'Servidor mutável é o que sofre alterações no lugar; o imutável é substituído.')
      ]
    },
    {
      id: 'icb-19-terraform-e-opentofu-primeiros-conceitos',
      title: 'Terraform e OpenTofu: primeiros conceitos',
      goal: 'Conhecer os blocos básicos (provedor, recurso, variável, saída e fonte de dados) das ferramentas declarativas que usam HCL, sem executar nenhuma delas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que são',
            'Terraform e OpenTofu são ferramentas declarativas de provisionamento: você descreve em arquivos de texto, numa linguagem chamada HCL, os recursos que devem existir, e a ferramenta calcula e aplica as mudanças. Os dois seguem a mesma ideia e a mesma linguagem de configuração, então os conceitos desta lição valem para ambos. Neste curso o código HCL é sempre ilustrativo, não executado aqui, pois não há essas ferramentas nesta máquina. A sintaxe pode mudar entre versões: confira a documentação da versão em uso.'
          ),
          sl(
            'Provedor (provider)',
            'Um provedor é um plugin que ensina a ferramenta a conversar com um serviço: uma nuvem, um serviço de DNS, um sistema de monitoramento. Sem o provedor certo a ferramenta não sabe criar nada daquele serviço. Você declara quais provedores usa e fixa a versão aceita, para que uma atualização inesperada não mude o comportamento. Provedores são código de terceiros que a ferramenta baixa e executa: verifique a origem e a integridade.',
            `terraform {
  required_providers {
    nuvem = {
      source  = "exemplo/nuvem"   # origem verificada
      version = "~> 1.0"          # versão fixada (faixa aceita)
    }
  }
}`
          ),
          sl(
            'Recurso (resource)',
            'Um recurso é um bloco que declara uma coisa que deve existir. Ele tem um TIPO (definido pelo provedor, por exemplo um servidor), um NOME LOCAL (um apelido, usado só dentro do código para referenciar esse recurso) e ARGUMENTOS (tamanho, rede, etiquetas). O nome local não é o nome real no provedor. Erro comum: confundir os dois e achar que mudar o apelido apenas renomeia o recurso real: dependendo do caso, a ferramenta pode planejar destruir e recriar.',
            `resource "nuvem_servidor" "web" {
  tamanho = var.tamanho_servidor
  rede    = nuvem_rede.principal.id   # referência: cria dependência
}`
          ),
          sl(
            'Variáveis, saídas e fontes de dados',
            'Variável (variable): valor de entrada que muda por ambiente, como você já viu. Saída (output): valor que o código expõe ao final, por exemplo o endereço de um servidor; marque como sensível o que não deve aparecer na tela, lembrando que valores sensíveis ainda podem aparecer no arquivo de estado. Fonte de dados (data): LÊ informações de algo que já existe, sem criar nem gerenciar. Quando um recurso referencia outro (nuvem_rede.principal.id), a ferramenta deduz a dependência e cria a rede antes do servidor.',
            `variable "tamanho_servidor" {
  type    = string
  default = "pequeno"
}

data "nuvem_rede" "existente" {
  nome = "rede-compartilhada"     # só leitura
}

output "endereco_servidor" {
  value = nuvem_servidor.web.ip
}`
          ),
          sl(
            'Segurança em Terraform e OpenTofu',
            'Segredos não vão em variáveis com valor no repositório nem em arquivos de variáveis versionados: forneça-os por cofre de segredos ou pelo ambiente do pipeline. Fixe versões de provedores e de módulos e confira a integridade do que baixa. O arquivo de estado é sensível (as próximas lições do curso o aprofundam). Sempre leia o plano antes de aplicar e use revisão de outra pessoa, privilégio mínimo para a conta que aplica e proteção contra exclusão em recursos críticos. Ilustrativo, não executado: confira a documentação da versão em uso para cada recurso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um provedor (provider) nessas ferramentas?', 'b', [
          'O bloco que define uma variável de entrada com valor padrão',
          'Um plugin que permite à ferramenta conversar com um serviço, como uma nuvem ou um DNS',
          'O comando que aplica as mudanças planejadas ao final do ciclo',
          'A empresa que vende o serviço de hospedagem do arquivo de estado'
        ], 'O provedor é o plugin que traduz os blocos em chamadas ao serviço. Não é a empresa de hospedagem do estado, não é o bloco de variável e não é o comando de aplicação.'),
        mcq('q2', 'Em um bloco de recurso com tipo e nome local, para que serve o nome local?', 'd', [
          'Para informar qual versão da ferramenta deve ser usada',
          'Para escolher em qual ambiente o recurso será criado',
          'Para ser o nome real do recurso no provedor, sem possibilidade de configurá-lo de outra forma',
          'Para referenciar esse recurso a partir de outros blocos dentro do código'
        ], 'O nome local é um apelido interno usado nas referências. O nome real é um argumento, o ambiente vem dos parâmetros e a versão é configurada em outro bloco.'),
        mcq('q3', 'Uma rede foi criada por outra equipe e o seu código só precisa ler informações dela, sem criá-la nem gerenciá-la. O que usar?', 'c', [
          'Uma variável com o identificador digitado a cada execução, que cria a rede',
          'Uma saída (output), que busca valores diretamente no provedor e os grava no código',
          'Uma fonte de dados (data), que lê informações de algo que já existe',
          'Um recurso (resource) com o mesmo nome, que a ferramenta adota na hora'
        ], 'Fonte de dados é a leitura de algo existente. Declarar um recurso passaria a gerenciar a rede, saídas expõem valores do próprio código e uma variável não cria nem lê nada.'),
        fill('q4', 'Complete com a palavra-chave do bloco que EXPÕE valores ao final da execução (as saídas).', `___ "endereco_servidor" {
  value = nuvem_servidor.web.ip
}`, ['output'], 'O bloco output expõe valores do código ao final.'),
        mcq('q5', 'Um time não fixa a versão do provedor. O que pode acontecer?', 'b', [
          'A ferramenta passa a ignorar as variáveis declaradas e usa os valores padrão',
          'Uma atualização do provedor pode mudar o comportamento e os planos, sem mudança no código',
          'Nada, pois provedores não mudam depois de publicados e por isso a versão não precisa ser registrada',
          'O arquivo de estado é apagado a cada execução e recriado a partir do código'
        ], 'Sem versão fixada, uma versão nova do provedor pode surgir e mudar resultados. Provedores evoluem, o estado não é apagado e variáveis continuam valendo.'),
        mcq('q6', 'Uma variável com a senha do banco (fictícia, <SEGREDO>) foi escrita em um arquivo de variáveis dentro do repositório. Qual é a correção?', 'd', [
          'Mudar o nome da variável para "senha_secreta" e manter o arquivo',
          'Deixar a senha no arquivo e limitar o repositório a poucas pessoas',
          'Expor a senha em uma saída (output) para poder conferir seu valor',
          'Marcar a variável como sensível e fornecer o valor por um cofre de segredos ou pelo ambiente do pipeline, fora do repositório'
        ], 'O segredo deve sair do repositório e entrar só na execução. Restringir o repositório não resolve histórico e cópias, expor em saída piora e o nome da variável não protege nada.'),
        mcq('q7', 'O código de um servidor referencia o id de uma sub-rede definida em outro bloco. O que a ferramenta deduz?', 'd', [
          'Que ambos podem ser criados ao mesmo tempo, em qualquer ordem',
          'Que o servidor deve ficar em um ambiente diferente do da sub-rede',
          'Que a sub-rede é uma fonte de dados e nunca será criada',
          'Que a sub-rede precisa ser criada antes do servidor'
        ], 'A referência cria uma dependência: a sub-rede vem primeiro. A ordem não é livre, o ambiente não muda por isso e referenciar um recurso não o transforma em fonte de dados.'),
        fill('q8', 'Complete com a palavra-chave do bloco que LÊ algo que já existe, sem criar nem gerenciar.', `___ "nuvem_rede" "existente" {
  nome = "rede-compartilhada"
}`, ['data'], 'O bloco data lê informações de algo existente.')
      ]
    },
    {
      id: 'icb-20-ciclo-de-vida-init-plan-apply-destroy',
      title: 'Ciclo de vida: init, plan, apply e destroy',
      goal: 'Entender o que cada um dos quatro comandos faz, em que ordem entram no trabalho e por que o destroy exige cuidado extra.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Os quatro comandos como ideia',
            'Muitas ferramentas declarativas (como Terraform e OpenTofu) organizam o trabalho em quatro passos: init prepara, plan mostra o que mudaria, apply executa e destroy remove. Os nomes variam entre ferramentas, mas a ideia é a mesma que você viu no ciclo escrever-planejar-aplicar. Os comandos mostrados são ilustrativos, não executados aqui; confira a documentação da versão em uso.'
          ),
          sl(
            'init: preparar',
            'O init prepara o diretório de trabalho: baixa os provedores e módulos declarados, configura onde o estado será guardado. Ele NÃO cria infraestrutura. Roda-se uma vez ao começar e de novo quando se adiciona um provedor ou módulo. Erro comum: tentar rodar plan sem ter feito o init e estranhar a mensagem de que algo está faltando. Como o init baixa código de terceiros, vale conferir versões fixadas e integridade.'
          ),
          sl(
            'plan: planejar sem alterar',
            'O plan compara o código (estado desejado), o estado registrado e a realidade, e mostra o que seria criado, alterado ou removido. Ele não muda nada: é seguro rodar quantas vezes quiser. Leia o plano com atenção, principalmente linhas de remoção ou de "destruir e recriar": recriar um banco de dados, por exemplo, significa apagar os dados. É o ponto de revisão por outra pessoa. Dá para salvar o plano revisado e aplicar exatamente aquele.'
          ),
          sl(
            'apply: aplicar',
            'O apply executa as ações do plano, na ordem das dependências, e atualiza o estado. Normalmente mostra o plano e pede confirmação. Em pipelines, o recomendado é aplicar o plano que já foi revisado e aprovado, para que o que foi aprovado seja exatamente o que executa. Erro comum: aplicar de uma máquina pessoal com credenciais amplas, sem revisão e sem registro. O correto é aplicar por um fluxo controlado, com credenciais temporárias e privilégio mínimo.'
          ),
          sl(
            'destroy: remover, com cuidado',
            'O destroy remove tudo o que o estado gerencia. É útil para desmontar ambientes temporários de teste e evitar gasto com o que não é mais usado. É perigoso em produção: um comando só pode apagar bancos e redes. Defesas: permissão restrita para quem pode executá-lo, proteção contra exclusão em recursos críticos, backups, revisão do plano de destruição e confirmação explícita. Nunca use destroy como atalho para "atualizar" um ambiente.',
            `# Sequência típica (ilustrativo, não executado aqui)
ferramenta init       # prepara provedores e estado
ferramenta plan       # mostra o que mudaria; não altera nada
ferramenta apply      # executa o plano (com aprovação)
ferramenta destroy    # remove o que foi criado (cuidado)`
          ),
          sl(
            'Simulação executada do ciclo',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. A classe Ferramenta guarda o código (estado desejado) e o estado (o que foi criado). plan compara os dois e lista criar, alterar ou remover. apply executa o que o plan listou, e por isso o "plan:" aparece duas vezes nas chamadas de apply (uma interna). A segunda rodada de plan mostra "sem mudanças". Depois mudamos o tamanho do servidor no código e o plan lista "alterar". O destroy sem confirmação cancela.',
            `class Ferramenta:
    def __init__(self, codigo):
        self.codigo = codigo      # estado desejado (o que o código declara)
        self.estado = {}          # o que a ferramenta lembra ter criado
        self.pronta = False

    def init(self):
        self.pronta = True
        print('init: ferramenta preparada')

    def plan(self):
        acoes = []
        for nome, cfg in self.codigo.items():
            if nome not in self.estado:
                acoes.append(('criar', nome))
            elif self.estado[nome] != cfg:
                acoes.append(('alterar', nome))
        for nome in self.estado:
            if nome not in self.codigo:
                acoes.append(('remover', nome))
        print('plan:', acoes if acoes else 'sem mudanças')
        return acoes

    def apply(self):
        for acao, nome in self.plan():
            if acao == 'remover':
                del self.estado[nome]
            else:
                self.estado[nome] = dict(self.codigo[nome])
        print('apply: estado agora =', self.estado)

    def destroy(self, confirmar=False):
        print('destroy: removeria', list(self.estado))
        if confirmar:
            self.estado = {}
            print('destroy: tudo removido')
        else:
            print('destroy: cancelado (sem confirmação)')

t = Ferramenta({'rede': {'faixa': '192.0.2.0/24'}, 'servidor': {'tamanho': 'pequeno'}})
t.init()
t.plan()
t.apply()
t.plan()                                   # segunda vez: nada a fazer
t.codigo['servidor']['tamanho'] = 'medio'  # editamos o código
t.plan()
t.apply()
t.destroy()
t.destroy(confirmar=True)

# --- saída real obtida ao executar ---
init: ferramenta preparada
plan: [('criar', 'rede'), ('criar', 'servidor')]
plan: [('criar', 'rede'), ('criar', 'servidor')]
apply: estado agora = {'rede': {'faixa': '192.0.2.0/24'}, 'servidor': {'tamanho': 'pequeno'}}
plan: sem mudanças
plan: [('alterar', 'servidor')]
plan: [('alterar', 'servidor')]
apply: estado agora = {'rede': {'faixa': '192.0.2.0/24'}, 'servidor': {'tamanho': 'medio'}}
destroy: removeria ['rede', 'servidor']
destroy: cancelado (sem confirmação)
destroy: removeria ['rede', 'servidor']
destroy: tudo removido`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual comando serve para ver o que mudaria, sem alterar nada?', 'c', [
          'O destroy, que lista o que está fora do código',
          'O apply sem confirmação, que simula a mudança por padrão',
          'O plan, que compara código, estado e realidade e só exibe as diferenças',
          'O init, que mostra as diferenças e depois as aplica quando há confirmação do usuário'
        ], 'O plan só exibe o que mudaria. O init apenas prepara, o apply executa mudanças e o destroy remove recursos.'),
        mcq('q2', 'Um colega quer rodar o apply direto em produção sem olhar o plano. Qual é o risco?', 'd', [
          'Nenhum, pois o apply cria apenas recursos novos e nunca altera os existentes',
          'A ferramenta exige que o código seja reescrito antes de continuar',
          'O arquivo de estado é enviado ao Git automaticamente',
          'Aplicar mudanças que ninguém revisou, inclusive remoções ou recriações inesperadas'
        ], 'Sem ler o plano pode passar despercebida uma remoção ou recriação. O apply também altera e remove, não reescreve o código e não envia o estado ao Git.'),
        mcq('q3', 'O plano mostra um banco de produção marcado para ser destruído e recriado depois da mudança de um nome. O que fazer?', 'a', [
          'Parar e investigar: recriar apagaria dados, então só seguir com backup e aprovação',
          'Aplicar, pois é o comportamento normal e os dados são recuperados automaticamente da imagem',
          'Rodar o init de novo, que desfaz a recriação e reverte a mudança de nome no provedor',
          'Rodar o destroy antes, para garantir que nada fique sobrando do banco antigo e que a recriação parta do zero'
        ], 'Recriar um banco apaga dados, por isso exige investigação e proteção. Os dados não voltam sozinhos, o destroy agrava o dano e o init não altera o plano.'),
        fill('q4', 'Complete com o comando que baixa provedores e prepara o diretório, sem criar infraestrutura.', `# o comando ___ prepara provedores e estado, sem criar infraestrutura`, ['init'], 'O init prepara o ambiente de trabalho; quem cria é o apply.'),
        mcq('q5', 'Numa simulação, o primeiro plan listou [criar rede, criar servidor] e, depois do apply, o plan seguinte mostrou "sem mudanças". Por que?', 'a', [
          'Depois do apply o estado passou a coincidir com o código, então não há diferença a aplicar',
          'O plan deixa de funcionar depois do primeiro apply e por isso não mostra mais ações a partir daí',
          'O plan só mostra mudanças na primeira vez em que roda, por uma limitação da ferramenta',
          'O apply apagou o código para que o plan não encontre nada a comparar com o estado'
        ], 'Estado igual ao código significa nada a fazer. O plan continua funcionando, o código permanece e o plan sempre compara de novo.'),
        mcq('q6', 'Quando faz sentido usar o destroy?', 'd', [
          'Como forma rápida de atualizar produção: apaga tudo e cria de novo',
          'Uma vez por dia, em qualquer ambiente, para garantir que o código está limpo e que não sobrou recurso antigo',
          'Para limpar o arquivo de estado antes de enviá-lo ao Git',
          'Para desmontar um ambiente temporário de testes depois de usá-lo, com revisão e permissões adequadas'
        ], 'Desmontar ambientes temporários evita gasto e é uso legítimo. Usá-lo para atualizar produção é perigoso, rodar diariamente em qualquer ambiente é arriscado e não serve para limpar o estado.'),
        mcq('q7', 'Por que, em pipelines, é recomendado salvar o plano revisado e aplicar exatamente aquele plano?', 'd', [
          'Para permitir que o plano seja editado à mão antes de aplicar',
          'Para dispensar o init em execuções futuras',
          'Para acelerar a aplicação, pois assim o estado deixa de ser necessário e o plano não precisa ser recalculado',
          'Para que o que foi aprovado seja o que será executado, mesmo que algo mude no intervalo'
        ], 'Aplicar o plano salvo mantém a aprovação ligada à execução. Ele não elimina o estado, não substitui o init e não é feito para edição manual.'),
        fill('q8', 'Complete com o comando que EXECUTA as mudanças planejadas.', `init -> plan -> ___ -> destroy`, ['apply'], 'O apply executa as ações do plano e atualiza o estado.')
      ]
    },
    {
      id: 'icb-21-arquivo-de-estado-e-por-que-importa',
      title: 'Arquivo de estado e por que importa',
      goal: 'Entender o estado como a memória da ferramenta, o mapeamento entre o código e os recursos reais, por que é sensível e o que acontece quando é perdido.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O estado como memória da ferramenta',
            'O estado é um registro que a ferramenta mantém dos recursos que ela criou e gerencia: quais são, seus identificadores no provedor e seus atributos. Costuma ser um arquivo (ou um armazenamento remoto). É a memória da ferramenta: sem ele, a cada execução ela teria de adivinhar o que já existe. Quando você roda o plan, ela compara o código com esse registro e com a realidade.'
          ),
          sl(
            'Mapeamento entre código e recurso real',
            'O código fala em nomes locais como "rede" e "banco". O provedor fala em identificadores reais como rec-1 e rec-2. O estado liga uma coisa à outra: "o bloco rede do código é o recurso rec-1". É por isso que a ferramenta sabe alterar em vez de criar de novo, e sabe qual recurso apagar quando o bloco some do código. Sem esse mapa, ela não reconhece recursos que ela mesma criou.'
          ),
          sl(
            'Por que o estado é sensível',
            'O estado guarda os atributos dos recursos, e alguns são sensíveis: senhas geradas, endereços internos, chaves. Muitas vezes estão em texto legível, mesmo quando marcadas como sensíveis na tela. Por isso o estado NÃO vai para o Git (o histórico guardaria todas as versões). Trate o estado como dado sensível: armazenamento remoto cifrado, acesso restrito ao mínimo necessário, bloqueio (lock) para que só uma pessoa ou pipeline escreva por vez, versionamento e backup, e registro de quem acessou. Se houver dados pessoais, vale a lógica da LGPD (visão geral, não substitui orientação jurídica).'
          ),
          sl(
            'O que pode dar errado',
            'Estado perdido: a ferramenta não reconhece o que existe e cria duplicatas. Estado editado à mão: o mapa quebra e podem ocorrer remoções ou criações erradas. Duas aplicações ao mesmo tempo: sem bloqueio, o estado pode corromper. Estado desatualizado: alguém mudou algo no provedor por fora e o estado não sabe (deriva). Boas práticas: não editar à mão, usar os comandos próprios da ferramenta para ajustes e manter o armazenamento remoto com bloqueio. Mais adiante no curso você verá estado remoto em detalhe.'
          ),
          sl(
            'Simulação executada: estado preservado e estado perdido',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. mundo_real é o que existe de verdade no provedor, e estado é a memória da ferramenta (nome no código para id real). aplicar cria um recurso só se o nome ainda não está no estado. Na rodada 1 cria, na 2 reconhece. Na 3 o estado é apagado (estado.clear) e o mesmo código cria cópias novas, duplicando.',
            `import itertools
ids = itertools.count(1)

mundo_real = {}   # o que EXISTE de verdade no provedor (id -> descrição)
estado = {}       # a memória da ferramenta (nome no código -> id real)

def aplicar(codigo):
    for nome in codigo:
        if nome in estado:
            print(' ', nome, '-> já mapeado para', estado[nome], '(nada a criar)')
        else:
            novo_id = 'rec-' + str(next(ids))
            mundo_real[novo_id] = nome
            estado[nome] = novo_id
            print(' ', nome, '-> criado como', novo_id)

codigo = ['rede', 'banco']
print('1) primeira aplicação')
aplicar(codigo)
print('2) segunda aplicação (estado preservado)')
aplicar(codigo)
print('3) estado PERDIDO, código igual')
estado.clear()
aplicar(codigo)
print('recursos reais existentes:', mundo_real)

# --- saída real obtida ao executar ---
1) primeira aplicação
  rede -> criado como rec-1
  banco -> criado como rec-2
2) segunda aplicação (estado preservado)
  rede -> já mapeado para rec-1 (nada a criar)
  banco -> já mapeado para rec-2 (nada a criar)
3) estado PERDIDO, código igual
  rede -> criado como rec-3
  banco -> criado como rec-4
recursos reais existentes: {'rec-1': 'rede', 'rec-2': 'banco', 'rec-3': 'rede', 'rec-4': 'banco'}`
          ),
          sl(
            'Ilustrativo: nunca versionar o estado',
            'Ilustrativo, não executado aqui: um .gitignore ajuda a evitar que o arquivo de estado e arquivos locais sensíveis sejam enviados ao Git por engano. Os nomes exatos de arquivo dependem da ferramenta: confira a documentação. A proteção principal é guardar o estado em armazenamento remoto cifrado, com acesso restrito e bloqueio, e não em pastas de trabalho.',
            `# .gitignore (ilustrativo)
*.tfstate
*.tfstate.*
*.tfvars          # arquivos de valores podem conter segredos
.terraform/`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é o arquivo de estado?', 'a', [
          'A memória da ferramenta: registra os recursos reais que ela criou e liga cada um ao bloco do código',
          'Uma cópia do código em formato binário, usada para executar mais depressa',
          'O registro de quem aprovou cada alteração feita no Git',
          'Uma lista das variáveis e de seus valores padrão'
        ], 'O estado liga blocos do código a recursos reais. Não é cópia do código, não registra aprovações e não é lista de variáveis.'),
        mcq('q2', 'Por que o arquivo de estado não deve ser enviado ao repositório Git?', 'd', [
          'O Git não aceita arquivos com extensão diferente de texto simples e rejeitaria o envio do arquivo',
          'Arquivos pequenos deixam o repositório lento e difícil de clonar',
          'O estado é recriado do zero a cada plan, então guardá-lo não adianta',
          'Pode conter valores sensíveis em texto legível, e o histórico do Git preservaria cada versão'
        ], 'O risco é expor segredos no histórico. O Git aceita qualquer arquivo, o estado não é recriado a cada plan e o tamanho não é o problema.'),
        mcq('q3', 'Um time perde o estado, mas o código continua igual e os recursos "rede" (rec-1) e "banco" (rec-2) ainda existem no provedor. O que acontece no próximo apply?', 'd', [
          'A ferramenta restaura o estado sozinha a partir do provedor e segue normalmente com o plano de antes',
          'A ferramenta apaga o código para igualá-lo ao estado vazio, terminando sem criar recursos novos',
          'A ferramenta reconhece os recursos pelo nome e não cria nada, pois o provedor informa o que já existe',
          'A ferramenta não sabe que já existem e cria cópias novas (rec-3 e rec-4), duplicando'
        ], 'Sem estado, o mapeamento sumiu e a ferramenta cria de novo. Ela não adivinha por nome, não restaura sozinha e não apaga o código.'),
        fill('q4', 'Complete com o nome do registro que liga o nome do recurso no código ao recurso real.', `rec-1 -> rede
# o ___ liga o nome no código ao recurso real`, ['estado'], 'O estado é o mapa entre código e recursos reais.'),
        mcq('q5', 'Duas pessoas rodam o apply ao mesmo tempo sobre o mesmo estado. Que mecanismo previne problemas?', 'c', [
          'Renomear o arquivo de estado a cada execução',
          'Manter uma cópia do estado em cada máquina local, para que cada pessoa tenha a sua',
          'O bloqueio (lock) do estado, que permite só uma escrita de cada vez',
          'A compressão do estado, que o torna menor e mais rápido de gravar'
        ], 'O bloqueio serializa as escritas. Comprimir, renomear arquivos ou ter cópias locais não impedem conflitos, e as cópias ainda divergem.'),
        mcq('q6', 'Qual conjunto de práticas protege adequadamente o estado?', 'd', [
          'Compartilhar o arquivo por mensagem para que cada pessoa tenha uma cópia',
          'Subir para um Git privado, o que dispensa os demais cuidados',
          'Guardar o arquivo na pasta do projeto, com um comentário pedindo cuidado a quem for abri-lo',
          'Guardar em armazenamento remoto cifrado, com acesso restrito, bloqueio e registro'
        ], 'A proteção combina cifra, acesso mínimo, bloqueio e auditoria. Comentário não protege, enviar por mensagem espalha cópias e Git privado ainda guarda histórico.'),
        mcq('q7', 'Alguém edita à mão o arquivo de estado para "corrigir" um identificador. Qual é o risco?', 'c', [
          'A ferramenta passa a ignorar o código e usa o estado como única fonte',
          'Nenhum, pois a edição manual é o método recomendado para ajustes pequenos',
          'Pode quebrar o mapeamento e causar remoções ou criações erradas; o ajuste deve usar os comandos da ferramenta e o plano deve ser revisado',
          'Só a data de modificação do arquivo muda'
        ], 'O estado é um mapa delicado, e a edição manual pode corrompê-lo. Não é o método recomendado e a ferramenta continua lendo código e estado.'),
        fill('q8', 'Complete com a palavra que descreve o estado, por poder conter segredos e por isso não ir para o Git.', `O arquivo de estado é ___ (pode conter segredos) e não vai para o Git.`, ['sensível', 'sensivel'], 'O estado é sensível: pode conter valores que não devem vazar.')
      ]
    },
    {
      id: 'icb-22-ansible-primeiros-conceitos',
      title: 'Ansible: primeiros conceitos',
      goal: 'Conhecer inventário, playbook, tarefas e módulos do Ansible, entender o que significa funcionar sem agente e por que a idempotência importa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é o Ansible',
            'O Ansible é uma ferramenta de gerenciamento de configuração: garante que máquinas existentes estejam como você descreveu (pacotes, arquivos, usuários, serviços). Ele é "sem agente": não exige instalar um programa permanente da ferramenta nas máquinas gerenciadas. Uma máquina de controle se conecta às outras, normalmente por SSH (acesso remoto seguro), executa as tarefas e termina. A descrição é escrita em YAML. Neste curso o YAML é ilustrativo, não executado aqui; confira a documentação da versão em uso.'
          ),
          sl(
            'Inventário: quem é gerenciado',
            'O inventário é a lista das máquinas gerenciadas, organizadas em grupos (por exemplo, "web" e "banco"). Assim uma tarefa pode ser dirigida a um grupo inteiro, sem repetir nomes de máquinas. Os endereços do exemplo são de documentação. Erro comum: misturar produção e desenvolvimento no mesmo grupo, o que faz uma mudança de teste atingir máquinas reais. Mantenha inventários separados por ambiente.',
            `web:
  hosts:
    web-1:
      ansible_host: 192.0.2.10
    web-2:
      ansible_host: 192.0.2.11
banco:
  hosts:
    db-1:
      ansible_host: 192.0.2.20`
          ),
          sl(
            'Playbook, tarefas e módulos',
            'O playbook é o arquivo YAML que liga grupos de máquinas a tarefas. Cada tarefa tem um nome legível e chama um módulo: uma unidade pronta que sabe fazer uma coisa (instalar pacote, copiar arquivo, garantir um serviço ativo). O módulo recebe argumentos que descrevem o estado desejado, como "present" (presente) ou "started" (iniciado). As tarefas rodam em ordem, de cima para baixo.',
            `- name: Configurar servidores web
  hosts: web
  become: true            # eleva privilégio só onde necessário
  tasks:
    - name: Instalar o servidor web
      pacote_exemplo:        # nome ilustrativo de módulo
        name: servidor-web
        state: present
    - name: Garantir serviço ativo
      servico_exemplo:       # nome ilustrativo de módulo
        name: servidor-web
        state: started`
          ),
          sl(
            'Idempotência: ok x changed',
            'Os módulos verificam o estado antes de agir. Se o pacote já está instalado, a tarefa relata "ok" e nada muda; se precisou instalar, relata "changed" (alterado). Por isso rodar o playbook de novo é seguro e serve para corrigir desvios. Erro comum: usar tarefas de comando genérico (executar um comando de shell) para tudo. Elas não verificam o estado sozinhas: rodar duas vezes pode falhar ou duplicar. Prefira o módulo específico para cada ação.'
          ),
          sl(
            'Segurança no Ansible',
            'O Ansible alcança muitas máquinas de uma vez: quem altera o playbook altera a frota, então exija revisão por outra pessoa. Use chaves SSH em vez de senhas, privilégio mínimo (eleve privilégios só nas tarefas que precisam) e contas separadas por ambiente. Segredos nunca escritos no playbook nem no inventário: use o cofre de segredos ou o mecanismo de variáveis cifradas da ferramenta, conforme a documentação. Revise playbooks e coleções de terceiros antes de usá-los e fixe suas versões. Existe também um modo de verificação, que mostra o que mudaria sem aplicar, conforme a documentação da versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa dizer que o Ansible é "sem agente"?', 'c', [
          'Que a ferramenta funciona sem computador de controle, rodando diretamente dentro de cada máquina',
          'Que as tarefas são executadas sem credencial de acesso, bastando que as máquinas estejam na mesma rede',
          'Que nenhum programa permanente da ferramenta precisa ficar instalado nas máquinas gerenciadas',
          'Que as alterações feitas nas máquinas não deixam registro, por isso a ferramenta dispensa auditoria'
        ], 'Sem agente quer dizer que nada precisa ficar instalado nas máquinas gerenciadas. Ainda existe uma máquina de controle, as conexões exigem credenciais e os registros continuam possíveis.'),
        mcq('q2', 'Qual é o papel do inventário?', 'd', [
          'Conter os módulos instalados na máquina de controle',
          'Definir as tarefas e a ordem em que cada uma delas é executada nas máquinas',
          'Guardar o estado atual de cada recurso criado',
          'Listar as máquinas gerenciadas e organizá-las em grupos'
        ], 'O inventário lista e agrupa as máquinas. As tarefas ficam no playbook, o estado de recursos é assunto das ferramentas de provisionamento e módulos são unidades que as tarefas chamam.'),
        mcq('q3', 'Em um playbook, o que é um módulo?', 'b', [
          'Um arquivo que lista as variáveis secretas do ambiente',
          'Uma unidade pronta que realiza uma ação (como instalar um pacote) e verifica o estado antes de alterar',
          'Um grupo de máquinas definido no inventário',
          'Uma cópia do playbook adaptada para outro ambiente'
        ], 'Módulo é a peça que executa uma ação de forma idempotente. Grupos ficam no inventário, segredos não se listam em arquivos comuns e cópias por ambiente não são módulos.'),
        fill('q4', 'Complete com o nome do arquivo YAML que liga grupos de máquinas às tarefas que devem ser executadas.', `# arquivo que descreve o que executar em cada grupo: ___`, ['playbook'], 'O playbook liga grupos a tarefas.'),
        mcq('q5', 'Na segunda execução de um playbook, todas as tarefas apareceram como "ok" e nenhuma como "changed". Como interpretar?', 'a', [
          'As máquinas já estavam no estado desejado, então nada foi alterado',
          'O inventário estava vazio e por isso nada chegou a ser enviado às máquinas do grupo',
          'O playbook deixou de executar as tarefas, por causa de um erro silencioso',
          'As máquinas foram desconectadas durante a execução e o playbook terminou sem aplicar nada'
        ], 'Tudo "ok" é o resultado da idempotência. Um inventário vazio ou máquinas desconectadas costumam produzir mensagens de aviso ou erro, não tarefas "ok".'),
        mcq('q6', 'Um playbook precisa de uma senha de banco (fictícia, <SEGREDO>). Qual é a prática adequada?', 'a', [
          'Usar o cofre de segredos ou variáveis cifradas, mantendo o valor fora do texto do playbook',
          'Deixar o valor em branco no arquivo e pedir por mensagem a cada pessoa que for executar',
          'Escrever a senha em uma variável do playbook e restringir o acesso ao repositório a poucas pessoas',
          'Usar a mesma senha nos ambientes de dev e produção, escrevendo-a uma só vez no inventário'
        ], 'O segredo fica fora do arquivo e entra só na execução. Escrevê-lo no playbook ou no inventário o expõe no histórico, senha repetida quebra o isolamento e mensagens espalham o segredo.'),
        mcq('q7', 'Uma tarefa usa um comando genérico de shell para criar um usuário, em vez do módulo próprio. Qual é o problema?', 'b', [
          'Comandos genéricos só funcionam quando há um agente instalado',
          'Esse tipo de tarefa não verifica o estado sozinha; rodar duas vezes pode falhar ou duplicar, então é melhor usar o módulo de usuários',
          'O módulo próprio é mais lento e por isso desaconselhado',
          'Nenhum, pois comandos genéricos são idempotentes por padrão'
        ], 'Comandos genéricos não conhecem o estado desejado, então não são idempotentes. O módulo próprio verifica antes e comandos de shell não exigem agente.'),
        fill('q8', 'Complete com o acesso remoto seguro pelo qual o Ansible normalmente se conecta às máquinas.', `# o Ansible conecta nas máquinas normalmente por ___ (sem agente instalado)`, ['ssh'], 'A conexão costuma ser feita por SSH.')
      ]
    },
    {
      id: 'icb-23-yaml-em-detalhe-e-armadilhas',
      title: 'YAML em detalhe e suas armadilhas',
      goal: 'Dominar indentação, listas e mapas, comentários, aspas e âncoras do YAML e evitar as armadilhas dos tipos implícitos, comparando com JSON.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Mapas e listas',
            'YAML é um formato de texto legível para descrever dados, muito usado em ferramentas de IaC. Um mapa associa chaves a valores ("chave: valor"). Uma lista é uma sequência de itens, cada um iniciado por hífen e espaço ("- item"). Mapas e listas se combinam: um mapa pode conter listas e uma lista pode conter mapas. Todo exemplo YAML nesta lição é ilustrativo, não executado aqui.',
            `servidor:
  nome: web-1
  portas:
    - 80
    - 443
  discos:
    - nome: sistema
      tamanho: 20
    - nome: dados
      tamanho: 100`
          ),
          sl(
            'Indentação é estrutura',
            'Em YAML, os espaços no início da linha definem a hierarquia: o que está mais à direita pertence ao item acima. Use espaços (nunca tabulação) e mantenha o mesmo número em cada nível. Erro comum: um espaço a mais ou a menos muda o item de nível, ou gera erro de leitura, e a mudança fica difícil de perceber numa revisão. Dica: configure o editor para mostrar espaços e use um verificador de formato (linter) no pipeline.',
            `ativo:
  nome: web-1
  porta: 80          # porta pertence ao mapa "ativo"

ativo:
  nome: web-1
porta: 80            # um espaço a menos: virou outra chave`
          ),
          sl(
            'Tipos implícitos: a armadilha das palavras sem aspas',
            'Quando um valor está SEM aspas, o leitor de YAML tenta adivinhar o tipo. Dependendo do analisador e da versão do YAML, palavras como yes, no, on e off podem virar booleanos; um código de país "NO" vira falso; a versão 1.10 vira o número 1.1 (perdendo o zero); 0755 pode virar um número octal. A defesa é simples: use aspas quando o valor deve ser texto. Em JSON esse problema não existe, pois texto sempre vem entre aspas.',
            `pais: NO          # pode virar falso, conforme o analisador
pais: "NO"        # texto, sem ambiguidade
versao: 1.10      # pode virar o número 1.1
versao: "1.10"    # texto`
          ),
          sl(
            'Aspas, comentários e texto longo',
            'Aspas duplas e simples criam texto literal; use-as sempre que houver dúvida. Comentários começam com # e vão até o fim da linha: ótimos para explicar uma decisão (e algo que o JSON não permite). Para textos de várias linhas, o símbolo | preserva as quebras de linha e o símbolo > junta as linhas em uma. Erro comum: usar comentário para guardar segredo "temporário": comentários vão para o repositório como qualquer texto.',
            `descricao: |
  linha 1
  linha 2        # as quebras são preservadas
resumo: >
  linha 1
  linha 2        # vira uma linha só`
          ),
          sl(
            'Âncoras e aliases',
            'Uma âncora (&nome) marca um bloco e um alias (*nome) o reutiliza em outro ponto do arquivo, evitando repetição. A mesclagem de mapas com "<<" depende do analisador. Use com moderação: abusar de âncoras deixa o arquivo difícil de ler e revisar, pois a pessoa precisa saltar até a definição.',
            `padrao: &padrao
  tamanho: pequeno
  backup: false

web:
  <<: *padrao      # reutiliza o bloco (depende do analisador)
  tamanho: medio   # sobrescreve só o que muda`
          ),
          sl(
            'Comparação com JSON, executada',
            'O código abaixo usa json.loads (biblioteca padrão do Python): em JSON, "NO", "1.10" e "yes" entre aspas continuam sendo texto (str), e só 8080 sem aspas é número. A segunda parte é uma simulação didática em Python puro das regras de tipo implícito do YAML 1.1: o conceito é o mesmo, a ferramenta real é muito mais complexa (analisadores reais e versões do YAML diferem). Ela mostra o que a falta de aspas pode causar.',
            `import json

# JSON real (biblioteca padrão): texto sempre entre aspas e tipos explícitos
doc = json.loads('{"pais": "NO", "versao": "1.10", "ativo": "yes", "porta": 8080}')
for chave, valor in doc.items():
    print(chave, '->', repr(valor), type(valor).__name__)

# Simulação didática das regras de tipos implícitos do YAML 1.1
# (não é um leitor de YAML; analisadores e versões diferem: confira a documentação)
def tipo_implicito(texto):
    t = texto.lower()
    if t in ('yes', 'no', 'on', 'off', 'true', 'false', 'y', 'n'):
        return t in ('yes', 'on', 'true', 'y')
    if texto.isdigit() and texto.startswith('0') and len(texto) > 1:
        return int(texto, 8)          # zero à esquerda = octal
    try:
        return int(texto)
    except ValueError:
        pass
    try:
        return float(texto)
    except ValueError:
        return texto                  # sem aspas e sem regra: fica texto

print('--- texto SEM aspas no YAML (regras 1.1 simuladas) ---')
for texto in ['NO', 'yes', '1.10', '0755', '8080', 'nginx']:
    valor = tipo_implicito(texto)
    print(repr(texto), '->', repr(valor), type(valor).__name__)

# --- saída real obtida ao executar ---
pais -> 'NO' str
versao -> '1.10' str
ativo -> 'yes' str
porta -> 8080 int
--- texto SEM aspas no YAML (regras 1.1 simuladas) ---
'NO' -> False bool
'yes' -> True bool
'1.10' -> 1.1 float
'0755' -> 493 int
'8080' -> 8080 int
'nginx' -> 'nginx' str`
          ),
          sl(
            'Segurança e boas práticas',
            'Não existe leitor de YAML na biblioteca padrão do Python; bibliotecas externas costumam oferecer um modo de carregamento seguro, que lê só dados simples, e um modo completo, que pode construir objetos arbitrários. Ao ler YAML de origem não confiável, use o carregamento seguro, conforme a documentação, e valide os campos esperados. Nunca escreva segredos no YAML: nem em valores, nem em comentários. Fixe a versão do analisador usado no pipeline e passe um verificador de formato.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Como se indica um item de lista em YAML?', 'c', [
          'Com colchetes obrigatórios em volta de todo o bloco',
          'Com uma cerquilha antes do item',
          'Com um hífen seguido de espaço no início da linha',
          'Com dois-pontos no fim do nome do item'
        ], 'O item de lista começa com hífen e espaço. Dois-pontos formam pares chave: valor, colchetes são apenas uma forma alternativa e a cerquilha inicia comentário.'),
        mcq('q2', 'Alguém escreve ativo: no sem aspas, querendo o texto "no". O que pode acontecer?', 'd', [
          'Vira o número zero, pois o analisador converte palavras de negação',
          'Vira texto em qualquer analisador e versão, sem exigir aspas',
          'Gera um erro de sintaxe obrigatório que impede a leitura do arquivo',
          'Alguns analisadores interpretam como booleano falso; para ser texto, é preciso usar aspas'
        ], 'Os tipos implícitos podem transformar "no" em falso, por isso as aspas. Não é erro de sintaxe e não vira número.'),
        mcq('q3', 'Um item de uma lista foi escrito com um espaço a mais na indentação. Qual é o efeito provável?', 'b', [
          'Só o comentário da linha é afetado',
          'Pode mudar a hierarquia ou provocar erro, pois a indentação faz parte da estrutura',
          'O arquivo é convertido automaticamente em JSON',
          'Efeito algum, pois espaços no início da linha são ignorados pelo leitor de YAML e a estrutura vem dos hífens'
        ], 'Em YAML a indentação define a estrutura. Espaços não são ignorados, não há conversão automática e o efeito não se limita a comentários.'),
        fill('q4', 'Complete com o caractere que inicia um comentário em YAML.', `___ isto é um comentário
porta: 8080`, ['#', 'cerquilha'], 'O comentário começa com # e vai até o fim da linha.'),
        mcq('q5', 'Na simulação, "1.10" sem aspas virou o número 1.1, e entre aspas em JSON continuou como texto "1.10". Por que isso importa para versões?', 'c', [
          'Porque 1.1 é menor que 1.10 e a ferramenta recusa o arquivo por inconsistência de versão',
          'Porque só importa na estética do arquivo, sem efeito sobre o valor que a ferramenta lê',
          'Porque o zero final se perde e versões diferentes parecem iguais; use aspas',
          'Porque o JSON é mais lento para ler números e por isso só importa em arquivos grandes'
        ], 'Número 1.10 vira 1.1 e a distinção entre versões se perde; aspas mantêm o texto. A ferramenta não recusa o arquivo por causa disso e não é questão estética.'),
        mcq('q6', 'Para que servem uma âncora e um alias no YAML?', 'a', [
          'Para definir um bloco uma vez e reutilizá-lo em outros pontos',
          'Para criptografar os valores sensíveis do arquivo antes de enviá-lo',
          'Para marcar campos obrigatórios que não podem ficar vazios no arquivo',
          'Para importar arquivos de outro repositório de forma automática'
        ], 'Âncora e alias evitam repetição de blocos. Eles não cifram, não importam de outros repositórios e não validam campos.'),
        mcq('q7', 'Como ler com segurança um YAML de origem não confiável?', 'b', [
          'Confiando no arquivo quando a extensão é .yaml',
          'Usando o modo de carregamento seguro da biblioteca e validando os campos esperados',
          'Removendo os comentários do arquivo antes de lê-lo',
          'Usando o carregador completo, que aceita qualquer tipo de dado, para não perder informação do arquivo'
        ], 'O carregamento seguro lê só dados simples e a validação confere a forma. O carregador completo pode construir objetos arbitrários e comentários ou extensão não protegem.'),
        fill('q8', 'Complete com o que o JSON não suporta, mas o YAML sim, e que ajuda a explicar decisões no arquivo.', `# JSON não aceita ___; YAML aceita`, ['comentários', 'comentarios', 'comentário', 'comentario'], 'Comentários são aceitos em YAML e não existem em JSON.')
      ]
    },
    {
      id: 'icb-24-ferramentas-nativas-de-nuvem',
      title: 'Ferramentas nativas de nuvem',
      goal: 'Entender o que são modelos declarativos oferecidos pelo próprio provedor, suas vantagens e limites e o risco de dependência de um fornecedor (lock-in).',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que são ferramentas nativas',
            'Ferramentas nativas de nuvem são serviços do próprio provedor que recebem um modelo declarativo (um arquivo JSON, YAML ou de linguagem própria) e criam os recursos descritos. Exemplos de nomes: CloudFormation e Bicep, cada um ligado ao seu provedor. A ideia é a mesma do provisionamento que você já viu: declarar o estado desejado e deixar a ferramenta aplicar. A diferença é que o serviço roda do lado do provedor e foi feito para ele.'
          ),
          sl(
            'Como funcionam',
            'Você envia o modelo ao serviço do provedor. Ele valida, calcula a ordem pelas dependências, cria os recursos e registra o conjunto como uma unidade (às vezes chamada de pilha ou implantação). Se algo falha no meio, muitos serviços podem reverter o que foi feito ou marcar a unidade como falha para você corrigir: confira o comportamento na documentação. O registro do que foi criado fica sob gestão do provedor, e não em um arquivo que a equipe precisa proteger por conta própria.'
          ),
          sl(
            'Vantagens',
            'Integração direta com o provedor: novos recursos costumam ser suportados cedo; o controle de acesso usa a mesma identidade e as mesmas permissões do restante da conta; o estado é gerenciado pelo serviço; há suporte e documentação do próprio provedor. Para uma equipe que usa só um provedor e quer simplicidade, isso pode ser suficiente.'
          ),
          sl(
            'Limites e lock-in',
            'O modelo só serve àquele provedor. Lock-in é a dependência de um fornecedor que torna cara a mudança para outro: se todos os modelos usam a linguagem e os tipos de recurso de um provedor, trocar significa reescrever tudo. Ambientes com mais de um provedor ficam mais difíceis. Lock-in não é automaticamente ruim: avalie custo e benefício, documente a decisão e reduza o acoplamento, separando regras de negócio dos detalhes do provedor. Para o panorama de nuvem, veja o curso de Modelos de Nuvem.'
          ),
          sl(
            'Ilustrativo: um modelo declarativo genérico',
            'Ilustrativo, não executado aqui: um modelo genérico, sem sintaxe de provedor real (a sintaxe real varia e deve ser conferida na documentação). Repare no que não aparece: nenhuma senha escrita. O segredo é um parâmetro obtido de um cofre. As mesmas práticas de segurança valem para modelos nativos: privilégio mínimo para quem implanta, revisão por outra pessoa e proteção contra exclusão de recursos críticos.',
            `modelo:
  parametros:
    ambiente: dev
    senha_banco: <SEGREDO>      # vem do cofre, não do arquivo
  recursos:
    rede:
      faixa: 192.0.2.0/24
    banco:
      criptografado: true
      publico: false
      protegido_contra_exclusao: true`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que caracteriza uma ferramenta nativa de nuvem?', 'a', [
          'É um serviço do próprio provedor que recebe um modelo declarativo e cria os recursos naquele provedor',
          'É uma ferramenta que dispensa qualquer modelo ou código',
          'É qualquer ferramenta que roda em uma máquina do provedor e funciona igual em outros provedores',
          'É uma ferramenta que gera imagens de servidor'
        ], 'Nativa é a ferramenta do provedor, que interpreta modelos declarativos para ele. Rodar na nuvem não a torna independente, imagens são outra categoria e todas precisam de um modelo.'),
        mcq('q2', 'Qual é uma vantagem das ferramentas nativas?', 'd', [
          'Aceitam qualquer linguagem de programação sem adaptação',
          'Dispensam a revisão por outra pessoa',
          'Funcionam sem mudança em qualquer provedor de nuvem, pois seguem um padrão único entre eles',
          'O registro dos recursos fica sob gestão do provedor, integrado ao acesso dele'
        ], 'A integração com identidade e o estado gerenciado são vantagens reais. Não são portáveis entre provedores, não dispensam revisão e não aceitam qualquer linguagem.'),
        mcq('q3', 'O que é lock-in?', 'c', [
          'O bloqueio do estado para que só uma pessoa o altere por vez, evitando conflitos',
          'A criptografia aplicada ao modelo antes de enviá-lo',
          'A dependência de um fornecedor que torna cara a mudança para outro',
          'A proteção que impede a exclusão de um recurso crítico'
        ], 'Lock-in é dependência de fornecedor. Bloqueio de estado, proteção contra exclusão e criptografia são outros mecanismos.'),
        fill('q4', 'Complete com o termo (em inglês) que designa a dependência de um único fornecedor que dificulta trocar de provedor: "___-in".', `# risco de ___-in: os modelos só funcionam em um provedor`, ['lock'], 'Lock-in é a dependência de fornecedor.'),
        mcq('q5', 'Uma empresa pretende usar dois provedores de nuvem. O que é razoável considerar?', 'b', [
          'Que escolher duas ferramentas nativas fará a tradução entre elas automática',
          'Que uma ferramenta independente de provedor pode reaproveitar prática e linguagem, embora cada provedor ainda tenha recursos próprios',
          'Que é impossível ter infraestrutura como código com dois provedores',
          'Que a ferramenta nativa de um provedor funcionará da mesma forma no outro'
        ], 'Uma ferramenta independente ajuda a reaproveitar o conhecimento, mas os recursos continuam diferentes por provedor. Nativas não se traduzem sozinhas e ter dois provedores é possível.'),
        mcq('q6', 'A criação de um conjunto de recursos falha no meio do caminho. Qual comportamento é comum em serviços nativos?', 'a', [
          'Reverter o que foi criado ou marcar a unidade como falha, conforme a documentação',
          'A criação continua indefinidamente até o erro desaparecer',
          'Os recursos parciais ficam órfãos e o serviço não registra nada sobre eles para limpeza posterior',
          'O modelo é reescrito automaticamente pelo serviço para corrigir o erro encontrado'
        ], 'Os serviços costumam reverter ou sinalizar a falha. Deixar órfãos sem registro, reescrever o modelo sozinho ou insistir indefinidamente não é o comportamento típico.'),
        mcq('q7', 'Quais práticas de segurança se aplicam a modelos nativos?', 'b', [
          'Nenhuma extra, pois o provedor cuida de toda a segurança do modelo, das contas e dos recursos criados pela equipe',
          'As mesmas de qualquer IaC: sem segredos no modelo, privilégio mínimo, revisão e proteção de recursos críticos',
          'Dar permissão de administrador total a quem implanta, para evitar falhas',
          'Passar segredos como parâmetros em texto claro, se o repositório for privado'
        ], 'Segurança continua sendo responsabilidade de quem usa. Repositório privado não protege segredo e administrador total viola o privilégio mínimo.'),
        fill('q8', 'Complete com o termo que fecha o fluxo: o modelo é enviado ao serviço do ___ e os recursos são criados.', `modelo -> serviço do ___ -> recursos criados`, ['provedor'], 'O serviço nativo é do provedor de nuvem.')
      ]
    },
    {
      id: 'icb-25-iac-com-linguagens-de-programacao',
      title: 'IaC com linguagens de programação',
      goal: 'Ver como linguagens gerais (laços, funções, testes) podem descrever infraestrutura, e pesar prós e contras em relação a formatos declarativos simples.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'A ideia',
            'Em vez de escrever o estado desejado em um formato fixo (YAML, HCL), é possível usar uma linguagem de programação geral, como Python, para gerar a descrição. Pulumi e o CDK são exemplos de ferramentas que seguem essa linha. O programa não "faz" a infraestrutura diretamente: ele produz o estado desejado e a ferramenta compara com o estado atual, planeja e aplica, como você já viu. O plano continua obrigatório.'
          ),
          sl(
            'Vantagens',
            'Laços e condicionais geram muitos recursos parecidos sem copiar e colar (um servidor por zona, por ambiente). Funções e módulos de código reaproveitam padrões seguros. O editor oferece autocompletar e verificação de tipos. E, principalmente, é possível escrever TESTES automatizados do estado desejado, rodando-os no pipeline antes de aplicar qualquer coisa.'
          ),
          sl(
            'Cuidados e desvantagens',
            'Poder demais também é risco: lógica muito dinâmica dificulta responder "o que será criado?" na revisão. Evite efeitos colaterais ao descrever infraestrutura (ler arquivos, chamar a rede, depender da hora ou de números aleatórios), pois resultados imprevisíveis geram planos imprevisíveis. A equipe precisa saber programar e acompanhar atualizações da linguagem e das bibliotecas. Dependências de terceiros precisam de versão fixada e de verificação de origem e integridade, como em qualquer software. Segredos nunca no código.'
          ),
          sl(
            'Simulação executada: laço, funções e teste',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. As funções servidor e banco devolvem descrições de recursos com padrões seguros (público falso, banco criptografado). O laço usa a quantidade de cada ambiente para gerar os nomes. A função testar usa assert, que falha se a condição for falsa. Na última parte, provocamos de propósito um erro (banco público) e o teste o barra, sem criar nada real.',
            `def servidor(nome, ambiente, tamanho='pequeno'):
    return {'tipo': 'servidor', 'nome': nome, 'ambiente': ambiente,
            'tamanho': tamanho, 'publico': False}

def banco(nome, ambiente):
    return {'tipo': 'banco', 'nome': nome, 'ambiente': ambiente,
            'criptografado': True, 'publico': False}

QUANTIDADE = {'dev': 1, 'producao': 3}      # dados que variam por ambiente

infra = {}
for ambiente, quantidade in QUANTIDADE.items():
    for i in range(1, quantidade + 1):
        s = servidor('app-' + ambiente + '-' + str(i), ambiente)
        infra[s['nome']] = s
    b = banco('db-' + ambiente, ambiente)
    infra[b['nome']] = b

def testar(recursos):
    for r in recursos.values():
        if r['tipo'] == 'banco':
            assert not r['publico'], r['nome'] + ' não pode ser público'
            assert r['criptografado'], r['nome'] + ' precisa de criptografia'

testar(infra)
print('recursos descritos:', len(infra))
print(sorted(infra))
print('testes passaram')

infra['db-dev']['publico'] = True            # um erro de configuração
try:
    testar(infra)
except AssertionError as erro:
    print('teste barrou o erro:', erro)

# --- saída real obtida ao executar ---
recursos descritos: 6
['app-dev-1', 'app-producao-1', 'app-producao-2', 'app-producao-3', 'db-dev', 'db-producao']
testes passaram
teste barrou o erro: db-dev não pode ser público`
          ),
          sl(
            'Quando escolher e quando não',
            'Linguagem geral tende a compensar quando há muita repetição, lógica de composição real ou uma equipe de desenvolvimento acostumada a testar código. Para infraestruturas pequenas e estáveis, um formato declarativo simples costuma bastar e é mais fácil de revisar. As duas abordagens podem conviver. Não há opção universalmente melhor: o critério é a clareza do que será criado e a capacidade da equipe de manter o código.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é uma vantagem de descrever infraestrutura com uma linguagem de programação?', 'b', [
          'Dispensar o plano, pois o programa já garante o resultado',
          'Usar laços, funções e testes automatizados para gerar muitos recursos parecidos sem repetir código',
          'Tornar desnecessário o estado da infraestrutura',
          'Eliminar a necessidade de revisão por outra pessoa'
        ], 'Laços, funções e testes reduzem repetição e erros. O plano continua necessário, o estado continua existindo e a revisão segue importante.'),
        mcq('q2', 'Qual cuidado é importante ao usar linguagem geral para infraestrutura?', 'd', [
          'Não há cuidado especial, pois descrever infraestrutura com código é igual a escrever um arquivo YAML',
          'Executar o programa sem acesso à rede, pois a ferramenta só funciona de modo offline',
          'Evitar laços e funções, pois linguagens gerais não os aceitam nesse contexto de infraestrutura',
          'Manter a lógica simples e sem efeitos colaterais, para saber o que será criado'
        ], 'Lógica dinâmica demais dificulta a revisão e efeitos colaterais geram planos imprevisíveis. Laços são aceitos e a ferramenta não exige execução offline.'),
        mcq('q3', 'A simulação cria 1 servidor em dev e 3 em produção, e um banco por ambiente. Quantos recursos são descritos no total?', 'c', [
          '8, pois cada servidor gera um segundo recurso',
          '4, pois bancos não contam como recursos',
          '6, pois são quatro servidores e dois bancos',
          '5, pois o banco de dev não é descrito'
        ], 'Os servidores somam 1 + 3 = 4 e há um banco em cada um dos 2 ambientes, resultando em 6.'),
        fill('q4', 'Complete com a instrução que faz o teste falhar quando a condição é falsa.', `def testar(recursos):
    for r in recursos.values():
        ___ not r['publico']`, ['assert'], 'O assert interrompe com erro se a condição for falsa.'),
        mcq('q5', 'O teste barrou um banco "db-dev" que estava público. Qual é o valor desse tipo de teste?', 'd', [
          'Acelerar a criação dos recursos',
          'Garantir que o provedor não terá falhas',
          'Substituir a revisão por outra pessoa, já que o teste automático enxerga qualquer problema possível',
          'Detectar erros de configuração antes de aplicar, no pipeline, sem criar nada real'
        ], 'O teste pega o erro antes do efeito real. Não substitui a revisão, não controla o provedor e não acelera nada.'),
        mcq('q6', 'Uma equipe pequena tem uma infraestrutura simples, quase sem repetição, e pouca experiência com programação. Qual abordagem é mais indicada?', 'b', [
          'Misturar todas as abordagens possíveis no mesmo projeto',
          'Um formato declarativo simples, que tende a bastar e é mais fácil de revisar',
          'Linguagem geral obrigatoriamente, por ser mais moderna',
          'Scripts manuais executados no computador de cada pessoa, sem registro das mudanças no repositório'
        ], 'Para cenários simples e equipes menos programadoras o declarativo basta. Modernidade não é critério, scripts manuais perdem rastreabilidade e misturar tudo aumenta a complexidade.'),
        mcq('q7', 'Pacotes de terceiros são usados no código de infraestrutura. Qual cuidado vale?', 'c', [
          'Instalar a versão mais recente automaticamente a cada execução',
          'Confiar neles por estarem em um repositório público de pacotes, que verifica tudo antes de publicar',
          'Fixar as versões e verificar a origem e a integridade, como em qualquer software',
          'Copiar o código deles para o projeto sem registrar a origem'
        ], 'Versões fixadas e verificação reduzem o risco de código adulterado. Atualização automática, confiança cega e cópia sem origem aumentam esse risco.'),
        fill('q8', 'Complete com a função que gera a sequência numérica usada para repetir a criação de servidores.', `for i in ___(1, quantidade + 1):
    ...`, ['range'], 'range gera a sequência de números do laço.')
      ]
    },
    {
      id: 'icb-26-conteineres-e-compose-visao-inicial',
      title: 'Contêineres e Compose: visão inicial',
      goal: 'Ver Dockerfile e arquivos de composição como infraestrutura como código, distinguindo imagem de contêiner e conhecendo os cuidados básicos de segurança.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Imagem x contêiner',
            'Um contêiner é um processo isolado que roda com tudo o que a aplicação precisa, empacotado de forma leve. A IMAGEM é o modelo somente leitura (a aplicação e suas dependências); o CONTÊINER é uma instância dessa imagem em execução. Pense em classe e objeto: de uma imagem nascem muitos contêineres iguais. Para o aprofundamento, veja o curso de Containers; aqui o foco é o lado de infraestrutura como código.'
          ),
          sl(
            'Dockerfile: a receita da imagem',
            'O Dockerfile é um arquivo de texto com a receita para construir uma imagem: de qual imagem base partir, o que copiar, o que instalar e qual comando executar. Como é texto, ele é versionável, revisável e reproduzível: o mesmo Dockerfile gera a mesma imagem. Ilustrativo, não executado aqui; confira a documentação da versão em uso.',
            `FROM imagem-base:1.2.3          # versão fixada, nunca "latest"
WORKDIR /app
COPY . /app
RUN instalar-dependencias
USER usuario-comum              # não roda como administrador
CMD ["iniciar-app"]`
          ),
          sl(
            'Arquivo de composição: vários contêineres juntos',
            'Uma aplicação real costuma ter vários contêineres: a aplicação, um banco, um cache. O arquivo de composição (Compose) descreve em YAML todos eles, as redes, os volumes (armazenamento persistente) e as portas, e um comando sobe o conjunto. É IaC em pequena escala: o ambiente local fica descrito em um arquivo versionado, que qualquer pessoa da equipe reproduz. Ilustrativo, não executado aqui.',
            `servicos:
  app:
    imagem: minha-app:1.0.0
    portas: ["8080:8080"]
    ambiente:
      SENHA_BANCO: <SEGREDO>      # vem do ambiente, não do arquivo
  banco:
    imagem: banco-exemplo:2.1.0
    volumes: ["dados:/dados"]`
          ),
          sl(
            'Segurança desde a receita',
            'Fixe a versão da imagem base e confira a origem (a etiqueta "latest" muda sem aviso e torna as construções não reproduzíveis). Segredos NUNCA dentro do Dockerfile, de variáveis fixas na imagem nem do arquivo de composição versionado: eles ficariam gravados na imagem e no repositório; forneça-os na execução por um mecanismo de segredos. Rode como usuário comum, não como administrador. Exponha só as portas necessárias e varra as imagens em busca de vulnerabilidades conhecidas.'
          ),
          sl(
            'Limites do Compose e próximo passo',
            'O Compose atende bem a um ambiente local ou a uma máquina só. Quando é preciso muitas máquinas, reinício automático, atualizações graduais e balanceamento, entra um orquestrador, como o Kubernetes, que você verá a seguir. A ideia continua a mesma: declarar o estado desejado em arquivos versionados e deixar a ferramenta reconciliar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre imagem e contêiner?', 'd', [
          'A imagem só roda na nuvem e o contêiner só no computador local',
          'São sinônimos, usados de forma intercambiável pelas ferramentas',
          'O contêiner é o arquivo de receita e a imagem é a execução desse arquivo em uma máquina',
          'A imagem é o modelo; o contêiner é uma instância dela em execução'
        ], 'Imagem é o modelo e contêiner é a execução dele. Não são sinônimos, nem se invertem, e ambos rodam tanto na nuvem quanto localmente.'),
        mcq('q2', 'Para que serve o Dockerfile?', 'a', [
          'Para descrever, passo a passo, como construir uma imagem',
          'Para guardar os dados do banco de dados',
          'Para substituir o controle de versão do código',
          'Para definir quantas réplicas devem rodar em um cluster de máquinas'
        ], 'O Dockerfile é a receita da imagem. Dados do banco ficam em volumes, réplicas são tema do orquestrador e o Git cuida da versão do código.'),
        mcq('q3', 'Alguém coloca a senha do banco (fictícia, <SEGREDO>) como variável fixa dentro do Dockerfile. Qual é o problema?', 'c', [
          'A imagem fica maior, mas o segredo continua protegido',
          'Nenhum, pois variáveis de ambiente são criptografadas automaticamente',
          'A senha fica gravada na imagem e no repositório; o segredo deve ser fornecido na execução por um mecanismo seguro',
          'O contêiner não inicia quando há variáveis no Dockerfile'
        ], 'O que entra no Dockerfile fica na imagem e no Git. Variáveis não são cifradas, o tamanho não é o risco e contêineres iniciam normalmente com variáveis.'),
        fill('q4', 'Complete: a ___ é o modelo; o contêiner é a instância em execução.', `# ___ = modelo; contêiner = instância em execução`, ['imagem'], 'A imagem é o modelo de onde nascem os contêineres.'),
        mcq('q5', 'Qual é a vantagem de usar um arquivo de composição em vez de rodar contêineres à mão, um a um?', 'a', [
          'Descrever contêineres, redes e volumes em um arquivo versionado e reproduzível',
          'Escalar automaticamente a aplicação para centenas de máquinas conforme a demanda',
          'Cifrar todo o tráfego entre os contêineres e entre eles e a internet, sem configuração',
          'Dispensar a criação de imagens, pois o próprio arquivo de composição já traz os programas'
        ], 'O arquivo torna o ambiente reproduzível e revisável. Ele não dispensa imagens, não escala sozinho para muitas máquinas e não cifra o tráfego.'),
        mcq('q6', 'Uma imagem base é usada com a etiqueta "latest", sem versão fixada. Qual é o risco?', 'b', [
          'Impede o uso do arquivo de composição, que só aceita imagens com versão numérica fixada',
          'O conteúdo pode mudar sem aviso e as construções deixam de ser reproduzíveis',
          'Faz com que a imagem seja apagada do repositório quando uma versão nova é publicada',
          'Nada, pois "latest" aponta para a imagem mais segura por ser a mais nova disponível'
        ], 'A etiqueta "latest" muda com o tempo. Mais nova não significa mais segura ou compatível, e ela não impede o Compose nem apaga a imagem.'),
        mcq('q7', 'Quando o Compose deixa de bastar?', 'c', [
          'Quando a imagem passa para uma versão nova',
          'Quando existe mais de um arquivo YAML no projeto, pois o Compose só consegue ler um arquivo',
          'Quando são necessárias muitas máquinas, reinício automático e atualizações graduais',
          'Quando a aplicação usa volumes para guardar dados'
        ], 'Escala, reinício e atualizações graduais são o campo do orquestrador. Ter vários arquivos, volumes ou novas versões não o exige.'),
        fill('q8', 'Complete com o nome do arquivo que descreve como construir a imagem.', `# o arquivo chamado ___ descreve como construir a imagem`, ['dockerfile'], 'O Dockerfile é a receita da imagem.')
      ]
    },
    {
      id: 'icb-27-kubernetes-manifestos-visao-inicial',
      title: 'Kubernetes e manifestos: visão inicial',
      goal: 'Entender recursos declarativos, estado desejado e o papel do controlador no Kubernetes, lendo um manifesto ilustrativo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é o Kubernetes',
            'O Kubernetes é um orquestrador: um sistema que mantém muitos contêineres rodando em várias máquinas, chamadas nós, que juntas formam um cluster. Em vez de dar ordens como "inicie este contêiner agora", você declara o que quer que exista e o sistema cuida do resto. Para a base de contêineres e do Kubernetes em si, veja o curso de Containers; aqui o foco é o lado de infraestrutura como código.'
          ),
          sl(
            'Recursos declarativos e manifestos',
            'Tudo no Kubernetes é descrito por recursos (objetos) escritos em arquivos YAML chamados manifestos. Cada manifesto traz o tipo (kind), um nome e a especificação (spec) com o ESTADO DESEJADO. Por exemplo, um Deployment declara "quero 3 cópias desta imagem rodando". Note: é um estado, não um passo a executar.',
            `apiVersion: apps/v1                 # conforme a documentação da versão em uso
kind: Deployment
metadata:
  name: app-web
spec:
  replicas: 3                       # estado desejado: 3 cópias
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: minha-app:1.0.0    # versão fixada`
          ),
          sl(
            'Controlador e reconciliação',
            'Um controlador é um laço contínuo: ele observa o estado ATUAL do cluster, compara com o DESEJADO e age para aproximá-los. Se o manifesto pede 3 cópias e uma delas cai, o controlador percebe que há 2 e cria outra. É a ideia de estado desejado x atual que você já conhece, executada o tempo todo, e não só quando alguém roda um comando. Esse processo se chama reconciliação.'
          ),
          sl(
            'Aplicar manifestos',
            'Você envia o manifesto ao cluster com um comando de aplicação (algo como "kubectl apply -f manifesto.yaml", ilustrativo, não executado aqui). O cluster guarda o estado desejado e os controladores trabalham para realizá-lo. Os manifestos ficam no Git, são revisados e aplicados por um fluxo controlado; mais adiante no curso você verá como o GitOps automatiza isso. Mudar o número de réplicas é só editar um número no manifesto e aplicar de novo.'
          ),
          sl(
            'Segurança desde o começo',
            'Não escreva senhas e chaves nos manifestos versionados: use o mecanismo de segredos do cluster com acesso restrito e cifra, conforme a documentação. Aplique o privilégio mínimo com o controle de acesso por papéis (RBAC): cada pessoa e cada aplicação recebem só as permissões de que precisam. Fixe a versão das imagens, separe aplicações em espaços de nomes e ambientes e mantenha o registro de auditoria ligado. Aviso: tudo aqui é visão inicial e ilustrativa; consulte a documentação da versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que faz um controlador no Kubernetes?', 'b', [
          'Cria o manifesto automaticamente a partir do código-fonte da aplicação e o envia ao cluster',
          'Compara continuamente o estado atual com o desejado e age para aproximá-los',
          'Cifra os segredos guardados no cluster',
          'Executa uma única vez no momento da aplicação e depois para'
        ], 'O controlador reconcilia atual e desejado o tempo todo. Ele não escreve manifestos, não é o mecanismo de cifra e não roda uma única vez.'),
        mcq('q2', 'O manifesto declara 3 réplicas e uma delas deixa de funcionar. O que acontece?', 'd', [
          'Nada acontece até que alguém aplique o manifesto de novo no cluster',
          'O manifesto é apagado automaticamente',
          'O cluster altera o estado desejado para 2',
          'O controlador percebe que há 2 e cria outra para voltar a 3'
        ], 'A reconciliação restaura o desejado. O manifesto não é apagado, não é preciso reaplicar e o estado desejado não muda por conta própria.'),
        mcq('q3', 'O que o campo replicas: 3 expressa?', 'b', [
          'Um comando imperativo que cria três cópias uma única vez e depois termina',
          'Um estado desejado: quantas cópias devem existir',
          'O número de máquinas do cluster',
          'O limite de memória de cada cópia'
        ], 'É o estado desejado, não um passo. Memória e quantidade de nós são outras coisas.'),
        fill('q4', 'Complete com o nome do componente que compara o estado desejado com o atual e corrige a diferença.', `# o ___ reconcilia estado desejado e atual`, ['controlador', 'controller'], 'O controlador executa o laço de reconciliação.'),
        mcq('q5', 'Onde deve ficar a senha do banco (fictícia, <SEGREDO>) usada pela aplicação?', 'c', [
          'No nome do recurso, para que o controlador a encontre',
          'No manifesto, em texto, desde que o repositório seja privado',
          'Fora do manifesto versionado, em um mecanismo de segredos com acesso restrito e cifra, conforme a documentação',
          'Dentro da imagem da aplicação, para evitar configuração'
        ], 'Segredos ficam em mecanismo próprio e restrito. Manifesto em repositório privado e imagem ainda os expõem, e o nome de um recurso não é lugar de segredo.'),
        mcq('q6', 'Qual é a diferença de foco entre o Compose e o Kubernetes?', 'd', [
          'O Compose reconcilia continuamente e o Kubernetes só roda uma vez, no momento da aplicação do manifesto, e depois para',
          'Os dois fazem exatamente o mesmo, sem diferença de escala',
          'O Kubernetes só aceita contêineres sem rede',
          'O Kubernetes cuida de várias máquinas com reconciliação contínua; o Compose, de contêineres em uma máquina'
        ], 'O orquestrador gerencia vários nós e reconcilia sempre. As outras opções invertem os papéis ou afirmam igualdade que não existe.'),
        mcq('q7', 'Uma aplicação recebe permissão de administrador total do cluster "para não ter erro de acesso". Qual é a melhor prática?', 'b', [
          'Dar permissão de administrador às pessoas, mas não às aplicações, sem restrição para elas',
          'Dar apenas as permissões necessárias, pelo controle de acesso por papéis',
          'Remover o controle de acesso, pois ele atrasa as implantações',
          'Manter o administrador total, pois reduz chamados de suporte'
        ], 'Privilégio mínimo limita o dano de um erro ou invasão. Administrador total e ausência de controle de acesso ampliam o risco.'),
        fill('q8', 'Complete com o campo do manifesto que declara a quantidade desejada de cópias.', `___: 3    # quantidade desejada de cópias`, ['replicas'], 'O campo replicas declara quantas cópias devem existir.')
      ]
    },
    {
      id: 'icb-28-redes-como-codigo',
      title: 'Redes como código',
      goal: 'Entender faixas CIDR, sub-redes públicas e privadas e regras de acesso mínimas, calculando com o módulo ipaddress e faixas de documentação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Faixas de endereços e a notação CIDR',
            'Toda máquina em rede tem um endereço IP. Uma rede privada na nuvem reserva uma faixa de endereços, descrita na notação CIDR: um endereço seguido de barra e um número, o prefixo. O prefixo diz quantos bits do endereço são fixos; sobram 32 menos o prefixo bits livres, e a faixa tem 2 elevado a esse número de endereços. Assim, /24 tem 256 endereços e /26 tem 64. Por isso um prefixo maior significa uma faixa menor. Aqui usamos faixas reservadas à documentação (192.0.2.0/24 e 198.51.100.0/24). Para a base de redes, veja o curso de Redes.'
          ),
          sl(
            'Sub-redes: dividir a faixa',
            'Uma sub-rede é um pedaço da faixa da rede. Dividir permite separar funções e controlar o acesso. Uma /24 pode virar quatro /26, de 64 endereços cada. Cuidado: provedores costumam reservar alguns endereços de cada sub-rede para uso interno, então o número utilizável é menor que o total: confira a documentação. Erro comum: criar sub-redes pequenas demais e ficar sem endereços para crescer.'
          ),
          sl(
            'Públicas e privadas',
            'Uma sub-rede pública tem rota direta para a internet; uma privada não. O princípio é expor o mínimo: só o ponto de entrada (por exemplo, um balanceador que recebe o tráfego do site) fica na sub-rede pública. Aplicações internas e, principalmente, bancos de dados ficam em sub-redes privadas, acessíveis só a partir da própria rede. Se um recurso interno é comprometido, a segmentação limita o alcance do problema.'
          ),
          sl(
            'Regras de acesso mínimas',
            'Uma regra de acesso diz quem (origem, uma faixa CIDR) pode alcançar qual porta. O padrão seguro é negar tudo e liberar só o necessário. Exemplo ruim: liberar a porta de administração remota (22) para 0.0.0.0/0, que significa "qualquer endereço do mundo". A correção é restringir a origem a uma faixa conhecida (como 198.51.100.0/24, de documentação) ou usar acesso intermediado e com registro. A porta 443, de acesso web seguro, pode ficar aberta em um ponto de entrada público.'
          ),
          sl(
            'Simulação executada com ipaddress',
            'O módulo ipaddress da biblioteca padrão do Python calcula redes. O código divide 192.0.2.0/24 em quatro /26 (subnets), verifica se um endereço pertence a uma sub-rede (operador in), detecta sobreposição (overlaps) e aplica uma verificação simples de regra: aberta ao mundo é a rede de prefixo 0. Simulação didática: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `import ipaddress

rede = ipaddress.ip_network('192.0.2.0/24')
print('rede:', rede, '| endereços:', rede.num_addresses)

subredes = list(rede.subnets(new_prefix=26))
for nome, sub in zip(['publica-1', 'privada-1', 'privada-2', 'reserva'], subredes):
    print(nome, sub, '| endereços:', sub.num_addresses)

publica, privada = subredes[0], subredes[1]
print('192.0.2.10 está na pública?', ipaddress.ip_address('192.0.2.10') in publica)
print('192.0.2.70 está na pública?', ipaddress.ip_address('192.0.2.70') in publica)

outra = ipaddress.ip_network('192.0.2.64/26')
print('pública sobrepõe privada?', publica.overlaps(privada))
print('privada sobrepõe 192.0.2.64/26?', privada.overlaps(outra))
print('198.51.100.0/24 sobrepõe a rede?', ipaddress.ip_network('198.51.100.0/24').overlaps(rede))

regras = [
    {'porta': 443, 'origem': '0.0.0.0/0'},
    {'porta': 22, 'origem': '0.0.0.0/0'},
    {'porta': 22, 'origem': '198.51.100.0/24'},
]
for r in regras:
    aberta = ipaddress.ip_network(r['origem']).prefixlen == 0
    alerta = 'ALERTA: administração aberta ao mundo' if (aberta and r['porta'] == 22) else 'ok'
    print(r, '->', alerta)

# --- saída real obtida ao executar ---
rede: 192.0.2.0/24 | endereços: 256
publica-1 192.0.2.0/26 | endereços: 64
privada-1 192.0.2.64/26 | endereços: 64
privada-2 192.0.2.128/26 | endereços: 64
reserva 192.0.2.192/26 | endereços: 64
192.0.2.10 está na pública? True
192.0.2.70 está na pública? False
pública sobrepõe privada? False
privada sobrepõe 192.0.2.64/26? True
198.51.100.0/24 sobrepõe a rede? False
{'porta': 443, 'origem': '0.0.0.0/0'} -> ok
{'porta': 22, 'origem': '0.0.0.0/0'} -> ALERTA: administração aberta ao mundo
{'porta': 22, 'origem': '198.51.100.0/24'} -> ok`
          ),
          sl(
            'Ilustrativo e segurança',
            'Ilustrativo, não executado aqui: a rede também é descrita em código declarativo, com as faixas e regras versionadas, revisadas por outra pessoa e verificadas por políticas antes de aplicar (por exemplo, barrar acesso de administração aberto ao mundo). Planeje faixas sem sobreposição com outras redes que talvez precisem se conectar. Mantenha registros de tráfego ligados para auditoria e use segmentação como apoio a requisitos de proteção de dados e de região, como os da LGPD (visão geral, não substitui orientação jurídica). Sintaxe real conforme a documentação da versão em uso.',
            `rede:
  faixa: 192.0.2.0/24
  sub_redes:
    publica-1: { faixa: 192.0.2.0/26,   publica: true }
    privada-1: { faixa: 192.0.2.64/26,  publica: false }
  regras_entrada:
    - { porta: 443, origem: 0.0.0.0/0 }          # ponto de entrada web
    - { porta: 22,  origem: 198.51.100.0/24 }     # administração restrita
  registros_de_fluxo: ligados`
          )
        ]
      },
      questions: [
        mcq('q1', 'Pela fórmula 2 elevado a (32 menos o prefixo), quantos endereços tem uma faixa /26?', 'b', [
          '256',
          '64',
          '26',
          '128'
        ], 'Com prefixo 26 sobram 6 bits livres e 2 elevado a 6 é 64. O número 26 é só o prefixo, 128 seria um /25 e 256 seria um /24.'),
        mcq('q2', 'Onde colocar um banco de dados interno, usado só pelas aplicações da própria rede?', 'a', [
          'Em uma sub-rede privada, sem rota direta da internet',
          'Em uma sub-rede com origem liberada para 0.0.0.0/0',
          'Em uma sub-rede pública, para facilitar o acesso de quem administra',
          'Na mesma sub-rede do ponto de entrada web, porque precisam conversar'
        ], 'Recursos internos ficam em sub-rede privada para reduzir a exposição. Pública ou liberada para o mundo expõe o banco, e proximidade ao ponto de entrada não justifica expô-lo.'),
        mcq('q3', 'Uma regra libera a porta 22 para a origem 0.0.0.0/0. Qual é o problema e a correção?', 'b', [
          'Está correta: 0.0.0.0/0 representa a faixa da rede interna',
          'Deixa a administração aberta a qualquer endereço; a correção é restringir a origem a uma faixa conhecida ou usar acesso intermediado',
          'Nenhum, pois a porta 22 só funciona dentro da rede privada',
          'O problema é o número da porta; trocar por 23 resolve'
        ], '0.0.0.0/0 significa qualquer endereço, então a administração fica aberta ao mundo. Restringir a origem resolve. Trocar a porta não muda a exposição e 0.0.0.0/0 não é a rede interna.'),
        fill('q4', 'Complete com o atributo do ipaddress que informa quantos endereços uma rede tem (256 para /24).', `rede = ipaddress.ip_network('192.0.2.0/24')
print(rede.___)   # 256`, ['num_addresses'], 'num_addresses informa o total de endereços da rede.'),
        mcq('q5', 'A rede 192.0.2.0/24 foi dividida em /26: 192.0.2.0/26, 192.0.2.64/26, 192.0.2.128/26 e 192.0.2.192/26. O endereço 192.0.2.70 pertence a qual sub-rede?', 'd', [
          'Ao último bloco, 192.0.2.192/26, que vai de .192 a .255',
          'À terceira, 192.0.2.128/26, que vai de .128 a .191',
          'À primeira, 192.0.2.0/26, que vai de .0 a .127',
          'À segunda, 192.0.2.64/26, que vai de .64 a .127'
        ], 'Cada /26 tem 64 endereços: .64 a .127 é a segunda. A primeira acaba em .63, a terceira começa em .128 e a última começa em .192.'),
        mcq('q6', 'Duas sub-redes com faixas que se sobrepõem foram criadas. Qual é a consequência?', 'b', [
          'Sem consequência, pois a ferramenta ajusta as faixas sozinha',
          'Endereços ambíguos e conflito de roteamento, o que atrapalha conectar as redes; as faixas devem ser planejadas sem sobreposição',
          'Só os nomes dos recursos ficam repetidos',
          'Mais desempenho, pois há mais endereços disponíveis'
        ], 'A sobreposição cria ambiguidade de endereços. Não aumenta desempenho, a ferramenta não conserta o planejamento e o efeito vai além dos nomes.'),
        mcq('q7', 'Como o código ajuda na segurança de redes?', 'c', [
          'Impede qualquer ataque por existir como código',
          'Dispensa a necessidade de sub-redes privadas',
          'Regras versionadas e revisadas, com checagem automática antes de aplicar',
          'Esconde as regras de acesso de quem não é da equipe e por isso as protege'
        ], 'Versionar, revisar e verificar reduz erros. Código não impede ataques por si, não substitui a segmentação e esconder regras não é segurança.'),
        fill('q8', 'Complete: em 192.0.2.0/24, o número 24 é o ___ da faixa (quantos bits são fixos).', `192.0.2.0/24    # o 24 é o ___ da faixa`, ['prefixo'], 'O número depois da barra é o prefixo da faixa.')
      ]
    },
    {
      id: 'icb-29-identidade-e-permissoes-como-codigo',
      title: 'Identidade e permissões como código',
      goal: 'Entender usuários, papéis e políticas, aplicar o privilégio mínimo e ver por que permissões também devem ser descritas e revisadas como código.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quem é quem e quem pode o quê',
            'Toda infraestrutura precisa responder duas perguntas. A primeira é "quem é você?": isso é a IDENTIDADE (um usuário, que pode ser uma pessoa ou um programa, como um pipeline). Confirmar a identidade, por exemplo com senha, é a AUTENTICAÇÃO. A segunda é "o que você pode fazer?": isso é a AUTORIZAÇÃO, decidida por PERMISSÕES. Exemplo: Maria entra no sistema (autenticação ok), mas só pode ler relatórios, não apagar bancos (autorização limitada). Confundir as duas etapas é um erro comum: estar autenticado não significa ter permissão para tudo.'
          ),
          sl(
            'Papéis: permissões agrupadas por função',
            'Dar permissões uma a uma para cada pessoa vira bagunça. Um PAPEL é um conjunto de permissões que corresponde a uma função, como "leitor" ou "operador". Você atribui o papel à pessoa. Quando alguém muda de função, troca-se o papel, sem caçar permissões soltas. Com papéis, duas pessoas na mesma função têm exatamente o mesmo acesso, e a revisão fica simples: basta olhar o que o papel permite. O erro comum é criar um usuário "especial" com permissões avulsas que ninguém mais lembra por que existem.'
          ),
          sl(
            'Políticas: regras de permitir e negar',
            'Uma POLÍTICA é uma lista de regras. Cada regra diz o efeito (permitir ou negar), a ação (ler, escrever, apagar) e o recurso (relatórios, logs, um banco). Duas regras de ouro: 1) o padrão é NEGAR: o que não foi permitido de forma explícita é recusado; 2) uma negação explícita vence qualquer permissão. O JSON abaixo é apenas uma ilustração do formato; cada ferramenta e provedor tem sua própria sintaxe, então confira a documentação da ferramenta na versão em uso.',
            `// ILUSTRATIVO, NÃO EXECUTADO AQUI (a sintaxe real varia por provedor)
{
  "papel": "operador",
  "regras": [
    { "efeito": "permitir", "acoes": ["ler"],       "recursos": ["relatorios"] },
    { "efeito": "permitir", "acoes": ["escrever"],  "recursos": ["logs"] },
    { "efeito": "negar",    "acoes": ["apagar"],    "recursos": ["logs"] }
  ]
}`
          ),
          sl(
            'Privilégio mínimo',
            'O PRIVILÉGIO MÍNIMO diz que cada identidade recebe apenas o que precisa para sua tarefa, e nada além disso. Quanto menos poder, menor o estrago se a conta for usada por engano ou roubada. O atalho perigoso é liberar tudo em tudo "só para funcionar" (o curinga "*"). Abaixo, o exemplo inseguro vem seguido da correção.',
            `// INSEGURO (ilustrativo): poder total para uma tarefa pequena
{ "efeito": "permitir", "acoes": ["*"], "recursos": ["*"] }

// CORREÇÃO: só a ação e o recurso que a tarefa exige
{ "efeito": "permitir", "acoes": ["ler"], "recursos": ["relatorios"] }`
          ),
          sl(
            'Por que permissões como código',
            'Permissões escritas em código ganham tudo o que o Git dá: histórico (quem deu acesso, quando e por quê), revisão por outra pessoa antes de valer, e possibilidade de desfazer. Quem altera as permissões altera o poder de todos, então essas mudanças merecem a revisão mais cuidadosa. O mesmo vale para programas: o pipeline que aplica a infraestrutura deve ter identidade própria, com papel restrito e credenciais temporárias, e não a senha de uma pessoa administradora.'
          ),
          sl(
            'Simulação: um avaliador de permissões',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. A função pode() recebe usuário, ação e recurso. Linha a linha: usuarios.get devolve o papel do usuário, ou None se ele não existe, e nesse caso a resposta é False (negar). O laço percorre as regras do papel; se uma regra combina com a ação e o recurso e é de negar, retorna False na hora (negação vence); se for de permitir, marca permitido. No fim devolve o que foi marcado: sem regra, continua False (negado por padrão).',
            `# Avaliador simples de permissões (simulação didática)
politicas = {
    "papel-leitor": [
        {"efeito": "permitir", "acao": "ler", "recurso": "relatorios"},
    ],
    "papel-operador": [
        {"efeito": "permitir", "acao": "ler", "recurso": "relatorios"},
        {"efeito": "permitir", "acao": "escrever", "recurso": "logs"},
        {"efeito": "negar", "acao": "apagar", "recurso": "logs"},
    ],
}
usuarios = {"ana": "papel-leitor", "bruno": "papel-operador"}


def pode(usuario, acao, recurso):
    papel = usuarios.get(usuario)
    if papel is None:
        return False  # usuário desconhecido: negar
    permitido = False
    for regra in politicas[papel]:
        if regra["acao"] == acao and regra["recurso"] == recurso:
            if regra["efeito"] == "negar":
                return False  # negação explícita vence
            permitido = True
    return permitido  # sem regra: negado por padrão


testes = [
    ("ana", "ler", "relatorios"),
    ("ana", "escrever", "logs"),
    ("bruno", "escrever", "logs"),
    ("bruno", "apagar", "logs"),
    ("carla", "ler", "relatorios"),
]
for u, a, r in testes:
    print(u, a, r, "->", "PERMITIDO" if pode(u, a, r) else "NEGADO")`
          ),
          sl(
            'Saída real e leitura',
            'Ana (leitora) lê relatórios, mas não escreve em logs: nenhuma regra permite. Bruno (operador) escreve em logs, mas não apaga: a negação explícita vence. Carla não existe, então tudo é negado. Repare que o avaliador nunca "adivinha" permissão: sem regra clara, a resposta é não.',
            `ana ler relatorios -> PERMITIDO
ana escrever logs -> NEGADO
bruno escrever logs -> PERMITIDO
bruno apagar logs -> NEGADO
carla ler relatorios -> NEGADO`
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma estagiária precisa apenas consultar relatórios mensais. Qual configuração segue o privilégio mínimo?', 'd', [
          'Dar o papel de administrador por alguns dias e removê-lo depois, para ela não precisar pedir mais nada',
          'Usar o login de uma colega que já tem acesso a tudo, para não criar uma conta nova',
          'Permitir qualquer ação em qualquer recurso e confiar que ela só vai abrir os relatórios',
          'Permitir somente a ação de ler no recurso relatórios, por meio de um papel de leitor'
        ], 'Privilégio mínimo é dar só a ação e o recurso necessários. Administrador temporário e curinga dão poder muito além da tarefa, e usar a conta de outra pessoa destrói a rastreabilidade de quem fez o quê.'),
        mcq('q2', 'Um papel tem uma regra que permite apagar logs e outra regra que nega apagar logs. O que o avaliador de permissões deve responder ao tentar apagar?', 'c', [
          'Permitido, porque a regra de permitir aparece primeiro na lista',
          'Permitido, porque duas regras contrárias se anulam e vale o padrão do sistema',
          'Negado, porque a negação explícita vence a permissão',
          'Gera um erro e o usuário precisa pedir novo papel ao administrador'
        ], 'Negar vence permitir. A ordem das regras não muda isso, e duas regras contrárias não se anulam: a negação explícita prevalece.'),
        mcq('q3', 'Por que agrupar permissões em papéis, em vez de dar permissões soltas a cada pessoa?', 'c', [
          'Papéis dispensam a revisão por outra pessoa, já que são padronizados',
          'Papéis tornam as permissões automaticamente mais seguras, qualquer que seja o conteúdo',
          'Fica mais simples revisar e trocar o acesso quando alguém muda de função',
          'Permissões soltas não podem ser escritas em código, só papéis podem'
        ], 'Papéis reúnem o acesso de uma função, facilitando auditoria e troca. Eles não substituem a revisão, não são seguros por si só (um papel amplo demais continua sendo um problema) e permissões avulsas também podem ser descritas em código.'),
        fill('q4', 'Complete com o resultado padrão quando nenhuma regra combina com a ação pedida.', `    return permitido  # sem regra: ___ por padrão`, ['negado', 'negar', 'nega'], 'Sem regra que permita, a ação é negada por padrão: é o comportamento seguro.'),
        mcq('q5', 'Maria digitou usuário e senha corretos, mas ao tentar apagar um banco recebeu uma recusa. Qual etapa recusou o pedido?', 'd', [
          'A autenticação: a senha estava certa, mas o sistema duvidou da identidade',
          'O pipeline: ele bloqueia por conta própria qualquer pedido de exclusão feito por pessoas comuns',
          'O estado: o arquivo de estado impede qualquer exclusão por contas comuns',
          'A autorização: a identidade foi confirmada, mas o papel dela não permite apagar'
        ], 'Autenticação confirmou quem é Maria; a autorização decidiu o que ela pode fazer, e apagar não está incluído. Pipeline e estado não têm esse papel de decidir permissões de pessoas.'),
        mcq('q6', 'Como o pipeline que aplica a infraestrutura deve obter acesso ao ambiente?', 'b', [
          'Com a senha pessoal de uma administradora, guardada nas configurações do pipeline',
          'Com identidade própria, papel restrito ao que precisa aplicar e credenciais temporárias',
          'Com uma conta de poder total, para que as etapas não falhem por falta de permissão',
          'Sem identidade própria, já que o pipeline é um programa interno e confiável'
        ], 'Programas também são identidades e seguem o privilégio mínimo; credenciais temporárias reduzem o dano de um vazamento. Senha pessoal e conta total ampliam o risco, e acesso sem identidade não deixa rastro.'),
        mcq('q7', 'Na função pode(), o usuário "carla" não existe no dicionário de usuários. O que a função devolve?', 'b', [
          'True, porque não existe regra que proíba especificamente a carla',
          'False, porque usuário desconhecido é negado',
          'None, que o chamador interpreta como permitido',
          'Um erro, e o programa para até alguém cadastrar a carla'
        ], 'O avaliador segue "negar por padrão": identidade desconhecida recebe False. A ausência de proibição não é permissão.'),
        fill('q8', 'Complete o nome do princípio: dar a cada identidade apenas as permissões necessárias.', `# principio do privilegio ___ (so o necessario)`, ['mínimo', 'minimo'], 'É o princípio do privilégio mínimo.')
      ]
    },
    {
      id: 'icb-30-segredos-nunca-no-codigo',
      title: 'Segredos nunca no código',
      goal: 'Saber por que segredos vazam, como guardá-los de forma segura, o que fazer se vazarem e como uma varredura simples ajuda a encontrá-los.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um segredo e onde ele vaza',
            'Segredo é qualquer informação que dá acesso a algo: senha, token de API, chave de acesso. Em infraestrutura como código eles vazam em quatro lugares comuns: no próprio código ("senha = ..."); em arquivos de variáveis que acabam no repositório; no ARQUIVO DE ESTADO, que pode guardar valores dos recursos; e em logs e imagens de contêiner. O erro típico é a pressa: "é só para testar" e o segredo é salvo no Git. Neste curso, todo exemplo usa placeholders como <SEGREDO>; nenhum valor é real.'
          ),
          sl(
            'O Git não esquece',
            'O Git guarda todo o histórico. Se alguém comita uma senha e no commit seguinte apaga o arquivo, a senha continua nos commits antigos, e qualquer pessoa que clonou o repositório (ou um robô que o copiou) a tem. Por isso apagar não resolve: um segredo que foi parar no repositório deve ser considerado vazado. Repositórios costumam ter muitos leitores e cópias, o que amplia o alcance do problema.'
          ),
          sl(
            'Alternativas seguras',
            '1) Cofre de segredos: serviço feito para guardar segredos, que controla quem lê cada um e registra os acessos; o código guarda só a referência ("busque o segredo X"), nunca o valor. 2) Variáveis de ambiente: o valor é entregue ao programa na hora de executar, fora do repositório (cuide para não imprimi-lo em logs). 3) Credenciais temporárias: o acesso expira sozinho em minutos ou horas, então um vazamento tem vida curta. A forma segura de escrever aparece abaixo.',
            `// ILUSTRATIVO, NÃO EXECUTADO AQUI (sintaxe varia por ferramenta)
// INSEGURO: valor dentro do código
senha_banco = "<SEGREDO>"        // se isto fosse um valor real, estaria vazado

// CORREÇÃO: só a referência; o valor vem do cofre/ambiente na execução
senha_banco = ler_do_cofre("banco/senha")`
          ),
          sl(
            'O estado também é sensível',
            'O arquivo de estado (que registra o que a ferramenta criou) pode conter atributos dos recursos, inclusive valores sensíveis. Trate-o como um segredo: guarde em local remoto, cifrado, com acesso restrito a poucas identidades e com bloqueio para evitar duas aplicações ao mesmo tempo. Não o envie ao Git. Erro comum: achar que "como o segredo veio de uma variável, ele não aparece no estado". Ele pode aparecer.'
          ),
          sl(
            'Vazou: o que fazer',
            'Passo 1, REVOGAR: invalidar a credencial agora, no sistema que a emitiu, e criar outra (trocar). Só limpar o histórico do Git não basta, porque quem copiou já tem o valor. Passo 2: verificar nos registros de acesso se alguém a usou. Passo 3: avisar o responsável pela segurança, para que possíveis dados pessoais expostos sejam tratados conforme a política da organização. Passo 4: corrigir a causa (cofre, varredura) e só então limpar o histórico, como medida complementar.'
          ),
          sl(
            'Simulação: varredura de segredos',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Todo o texto é FICTÍCIO. A expressão regular (re.compile) casa linhas no formato nome = "valor". O laço enumerate numera as linhas. Para cada linha casada, o código vê se o nome contém uma palavra suspeita (senha, token, chave, segredo) e se o valor é um placeholder entre < e >. Se o nome é suspeito e o valor não é placeholder, imprime um alerta. Ferramentas reais de varredura usam muito mais padrões e rodam antes do commit ou no pipeline.',
            `import re

# Texto FICTÍCIO: nenhum valor abaixo é real.
arquivo = """
regiao = "regiao-exemplo-1"
nome_banco = "banco-exemplo"
senha_banco = "exemplo-senha-fake-123"
token_api = "exemplo-token-fake-456"
chave_acesso = var.chave_acesso
senha_admin = "<SEGREDO>"
porta = 5432
"""

SUSPEITOS = ("senha", "token", "chave", "segredo")
padrao = re.compile(r'^\\s*(\\w+)\\s*=\\s*"([^"]*)"\\s*$')

for numero, linha in enumerate(arquivo.splitlines(), start=1):
    m = padrao.match(linha)
    if not m:
        continue
    nome, valor = m.groups()
    nome_suspeito = any(p in nome for p in SUSPEITOS)
    eh_placeholder = valor.startswith("<") and valor.endswith(">")
    if nome_suspeito and not eh_placeholder:
        print("linha", numero, "- possível segredo no texto:", nome)`
          ),
          sl(
            'Saída real e limites',
            'Foram sinalizadas as linhas 4 e 5, com valores literais. A linha da chave de acesso foi ignorada porque é uma referência a variável (var.chave_acesso), sem valor escrito, e a senha_admin é só um placeholder <SEGREDO>. Limites: varreduras simples têm falsos positivos (alertam à toa) e falsos negativos (deixam passar segredos em formatos que não conhecem). Elas complementam, não substituem, o cofre.',
            `linha 4 - possível segredo no texto: senha_banco
linha 5 - possível segredo no texto: token_api`
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma pessoa comitou uma senha de banco por engano e, no commit seguinte, apagou o arquivo. O problema está resolvido?', 'd', [
          'Sim, porque o arquivo atual já não contém a senha',
          'Sim, desde que o repositório seja privado, pois só a equipe vê o histórico',
          'Não, mas basta renomear o repositório para que ninguém encontre o histórico',
          'Não, ela segue no histórico: revogar e trocar'
        ], 'O histórico preserva os commits antigos e pode ter sido copiado. Apagar no commit seguinte ou esconder o repositório não invalida a credencial; só revogar e trocar resolve.'),
        mcq('q2', 'Qual é a forma mais segura de o código usar a senha do banco?', 'd', [
          'Escrever a senha no código e proteger bem o repositório, deixando-o privado e com acesso restrito a poucas pessoas',
          'Codificar a senha em outro formato dentro do código para não ficar legível',
          'Colocar a senha em um arquivo de variáveis e comitar o arquivo junto do código',
          'Guardar só uma referência e obter o valor de um cofre de segredos ou do ambiente na execução'
        ], 'O valor deve ficar fora do repositório. Permissões no repositório não impedem cópias e histórico, e outra codificação do mesmo segredo no código continua sendo um vazamento; arquivo de variáveis comitado é igualmente exposto.'),
        mcq('q3', 'Por que o arquivo de estado deve ser cifrado e ter acesso restrito?', 'b', [
          'Ele contém o código-fonte completo da infraestrutura, que precisa ficar oculto',
          'Ele pode guardar atributos dos recursos, inclusive valores sensíveis',
          'Ele só existe em ambientes de produção, onde há mais risco',
          'Ele é grande e a cifragem reduz o espaço de armazenamento'
        ], 'O estado pode conter valores sensíveis dos recursos. Ele não é o código-fonte, existe em qualquer ambiente e a cifragem serve à confidencialidade, não ao tamanho.'),
        fill('q4', 'Complete a primeira ação ao descobrir que um segredo vazou.', `acao_urgente = "___ a credencial e criar outra"`, ['revogar', 'invalidar'], 'Revogar significa invalidar a credencial no sistema que a emitiu; só depois vêm investigação e limpeza.'),
        mcq('q5', 'Qual a principal vantagem das credenciais temporárias?', 'a', [
          'Se vazarem, expiram sozinhas, o que limita o tempo em que podem ser usadas',
          'Elas dispensam o uso de permissões, pois o acesso termina rápido',
          'Elas podem ser escritas no código sem risco, já que duram pouco',
          'Elas impedem que o arquivo de estado guarde qualquer valor sensível dos recursos criados'
        ], 'A janela de uso curta limita o dano. Mesmo assim continuam precisando de privilégio mínimo e não devem ir para o código.'),
        mcq('q6', 'Na varredura simulada, a linha chave_acesso = var.chave_acesso não foi sinalizada. Por quê?', 'a', [
          'Não há valor literal, só uma referência',
          'O nome chave_acesso não contém palavra considerada suspeita',
          'Linhas com ponto no valor são ignoradas por padrão pela expressão regular',
          'O valor é um placeholder entre os sinais < e >'
        ], 'A expressão regular só casa nome = "valor" entre aspas; a referência não tem valor escrito. O nome contém "chave", que é suspeita, e o valor não é um placeholder.'),
        mcq('q7', 'Em que momento uma varredura de segredos ajuda mais?', 'c', [
          'Depois que a infraestrutura já está em produção e funcionando há meses',
          'Só numa auditoria anual, quando há tempo para revisar tudo',
          'Antes de o segredo chegar ao repositório compartilhado, por exemplo ao comitar ou na primeira etapa do pipeline',
          'Ao final de cada mês, junto com a conciliação de custos'
        ], 'Quanto antes, menor o estrago: pegar antes do compartilhamento evita revogações. Auditorias tardias ainda ajudam, mas encontram o segredo depois de ele já estar exposto.'),
        fill('q8', 'Complete o nome dado a um valor de exemplo no formato <SEGREDO>, usado no lugar de um valor real.', `eh_placeholder = valor.startswith("<")  # ___ de exemplo`, ['placeholder', 'marcador'], 'Placeholder é o marcador no lugar do valor real; a varredura o ignora.')
      ]
    },
    {
      id: 'icb-31-seguranca-basica-em-iac',
      title: 'Segurança básica em IaC',
      goal: 'Aplicar segurança por padrão: criptografia ligada, sem acesso público, registros ativos e portas mínimas, verificando isso automaticamente.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Segurança por padrão',
            'Com infraestrutura como código, cada recurso nasce da configuração escrita. Se a configuração for segura desde o início, todo ambiente criado a partir dela também será. Esse é o princípio de segurança por padrão: o jeito mais fácil é também o seguro. Quatro hábitos cobrem boa parte do básico: criptografia ligada, sem acesso público, registros (logs) ativos e portas de rede mínimas. Nos slides seguintes cada um é explicado e depois verificado por um auditor simples.'
          ),
          sl(
            'Criptografia ligada',
            'Criptografar é embaralhar o dado com uma chave para que só quem tem a chave o entenda. Criptografia EM REPOUSO protege o que está gravado (discos, bancos, backups): se alguém obtiver o disco, não lê o conteúdo. Criptografia EM TRÂNSITO protege o que viaja pela rede, como o tráfego HTTPS. Em IaC isso costuma ser um campo da configuração do recurso; o erro comum é deixá-lo desligado "porque dá menos trabalho" e esquecer de ligá-lo depois.'
          ),
          sl(
            'Sem acesso público e com registros',
            'Um armazenamento "público" pode ser lido por qualquer pessoa da internet que descubra o endereço: é uma das causas mais comuns de vazamento de dados. Por padrão, deixe privado e conceda acesso a identidades específicas. Os REGISTROS (logs) de acesso dizem quem leu ou alterou o quê e quando: sem eles, não dá para investigar um incidente nem auditar. Ligue os registros e restrinja quem pode apagá-los.'
          ),
          sl(
            'Portas mínimas',
            'Uma PORTA é a "entrada" de um serviço numa rede (a 443 costuma atender HTTPS; a 22, administração remota). Uma regra de rede diz de onde (ORIGEM) se pode chegar a cada porta. A origem 0.0.0.0/0 significa "qualquer lugar da internet". Abrir portas de administração para o mundo é um risco típico; abra só o necessário e, para administração, só a partir de origens conhecidas. Abaixo, o inseguro seguido da correção.',
            `// ILUSTRATIVO, NÃO EXECUTADO AQUI
// INSEGURO: administração remota aberta para qualquer origem
regra_rede { porta = 22   origem = "0.0.0.0/0" }

// CORREÇÃO: origem restrita a um endereço de documentação (exemplo)
regra_rede { porta = 22   origem = "198.51.100.10/32" }`
          ),
          sl(
            'Simulação: um auditor de configuração',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Cada recurso é um dicionário com campos fictícios. A função auditar() devolve uma lista de achados. Para armazenamento, anota "sem criptografia" se criptografado é falso, "acesso publico" se publico é verdadeiro e "sem registros" se registros é falso. Para regra de rede, anota quando a porta é de administração (22 ou 3389) e a origem é 0.0.0.0/0. O laço final imprime OK quando a lista está vazia, ou os achados separados por ponto e vírgula.',
            `# Auditor simples de configuração (recursos fictícios)
recursos = [
    {"nome": "bucket-relatorios", "tipo": "armazenamento",
     "criptografado": False, "publico": True, "registros": False},
    {"nome": "bucket-backups", "tipo": "armazenamento",
     "criptografado": True, "publico": False, "registros": True},
    {"nome": "regra-acesso-remoto", "tipo": "regra-de-rede",
     "porta": 22, "origem": "0.0.0.0/0"},
    {"nome": "regra-web", "tipo": "regra-de-rede",
     "porta": 443, "origem": "0.0.0.0/0"},
    {"nome": "regra-admin", "tipo": "regra-de-rede",
     "porta": 22, "origem": "198.51.100.10/32"},
]
PORTAS_ADMIN = {22, 3389}


def auditar(r):
    achados = []
    if r["tipo"] == "armazenamento":
        if not r["criptografado"]:
            achados.append("sem criptografia")
        if r["publico"]:
            achados.append("acesso publico")
        if not r["registros"]:
            achados.append("sem registros de acesso")
    if r["tipo"] == "regra-de-rede":
        if r["porta"] in PORTAS_ADMIN and r["origem"] == "0.0.0.0/0":
            achados.append("porta de administracao aberta ao mundo")
    return achados


for r in recursos:
    achados = auditar(r)
    print(r["nome"], "->", "OK" if not achados else "; ".join(achados))`
          ),
          sl(
            'Saída real e uso no pipeline',
            'O bucket-relatorios acumulou três achados; a regra de acesso remoto aberta ao mundo foi apontada; a regra-web na porta 443 é aceitável (serviço público); e a regra-admin, restrita a um endereço, passou. Ferramentas reais de política como código fazem isso em escala e rodam no pipeline, bloqueando a mudança antes de aplicar. A verificação automática não cansa nem esquece, mas só acha o que foi programada para achar.',
            `bucket-relatorios -> sem criptografia; acesso publico; sem registros de acesso
bucket-backups -> OK
regra-acesso-remoto -> porta de administracao aberta ao mundo
regra-web -> OK
regra-admin -> OK`
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma revisão encontra um armazenamento de relatórios com dados de clientes configurado como público. Qual a correção adequada?', 'a', [
          'Torná-lo privado e conceder leitura apenas às identidades que precisam, por papel',
          'Manter público e esconder o endereço, que é longo e difícil de adivinhar',
          'Manter público e ligar os registros, já que assim os acessos ficam anotados',
          'Torná-lo privado e distribuir uma única senha compartilhada a toda a empresa, para facilitar o acesso'
        ], 'Dados de clientes não devem ficar públicos; acesso é dado a identidades específicas. Esconder o endereço não é controle, registros só anotam o acesso, e senha compartilhada impede saber quem acessou.'),
        mcq('q2', 'O que a criptografia em repouso protege?', 'b', [
          'Só o tráfego que passa pela rede entre o navegador e o servidor',
          'Dados gravados em discos, bancos e backups, caso alguém obtenha o armazenamento sem a chave',
          'O código da infraestrutura, evitando que seja lido no repositório',
          'O acesso de usuários, bloqueando quem não tem senha'
        ], 'Em repouso refere-se ao dado armazenado. O tráfego é a criptografia em trânsito, e controle de acesso por senha é autenticação, outro mecanismo.'),
        mcq('q3', 'Uma regra libera a porta 22 (administração remota) para 0.0.0.0/0. Qual é a melhor correção?', 'b', [
          'Trocar a porta 22 pela 443 para disfarçar o serviço',
          'Restringir a origem a endereços conhecidos',
          'Manter a regra e confiar na senha forte do serviço',
          'Remover os registros de rede para reduzir o ruído'
        ], 'Limitar a origem reduz quem consegue sequer tentar a conexão. Mudar o número da porta não restringe quem chega, a senha forte não substitui reduzir a exposição, e remover registros piora a auditoria.'),
        fill('q4', 'Complete: a origem 0.0.0.0/0 aceita conexões de ___ lugar da internet.', `origem = "0.0.0.0/0"  # aceita de ___ lugar`, ['qualquer'], 'A faixa 0.0.0.0/0 representa todos os endereços, ou seja, qualquer lugar.'),
        mcq('q5', 'Para que servem os registros (logs) de acesso ligados?', 'd', [
          'Acelerar o acesso aos dados, pois guardam uma cópia em cache das leituras mais frequentes dos usuários',
          'Substituir a criptografia, pois quem lê o log já está identificado',
          'Impedir acessos indevidos, pois o log bloqueia a conexão',
          'Mostrar quem acessou ou alterou o quê e quando, apoiando investigação e auditoria'
        ], 'Logs registram eventos; não aceleram, não cifram e não bloqueiam. Eles dão rastreabilidade para investigar.'),
        mcq('q6', 'No auditor, um armazenamento tem criptografado=True, publico=False e registros=False. Qual é o resultado impresso?', 'a', [
          'Um único achado: sem registros de acesso',
          'OK, porque criptografia e privacidade são os únicos pontos que bloqueiam',
          'Três achados, porque qualquer campo falso conta como falha',
          'Dois achados: sem criptografia e acesso publico'
        ], 'Só a regra de registros falha: criptografia está ligada e o acesso não é público. O auditor testa cada campo de forma independente.'),
        mcq('q7', 'Por que colocar um auditor automático no pipeline, além da revisão por pessoas?', 'c', [
          'Ele garante que a infraestrutura tenha falhas de segurança',
          'Ele dispensa a revisão por outra pessoa, que se torna redundante',
          'A regra é aplicada de forma igual em toda mudança, sem depender de atenção ou cansaço',
          'Ele corrige sozinho a configuração e aplica a versão segura'
        ], 'Automação é consistente, mas só cobre as regras programadas: não garante ausência de falhas, não substitui o julgamento humano e (neste auditor) apenas aponta, não corrige.'),
        fill('q8', 'Complete: criptografia em ___ protege o dado gravado em disco.', `criptografia em ___  # protege o dado gravado`, ['repouso'], 'Criptografia em repouso protege o dado armazenado, em oposição à criptografia em trânsito.')
      ]
    },
    {
      id: 'icb-32-validacao-lint-e-revisao-do-plano',
      title: 'Validação, lint e revisão do plano',
      goal: 'Usar camadas de checagem antes de aplicar: validar, rodar lint, ler o plano com atenção e revisar a mudança como código.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Várias redes de proteção',
            'Aplicar uma mudança de infraestrutura sem checar é como publicar um texto sem ler. Antes de aplicar existem camadas, cada uma pega um tipo de erro: 1) validação (o código está bem formado?); 2) lint (segue boas práticas e padrões?); 3) plano (o que de fato vai mudar?); 4) revisão por outra pessoa. Quanto mais cedo o erro é pego, mais barato é corrigi-lo, e nenhuma camada sozinha basta.'
          ),
          sl(
            'Validar',
            'VALIDAR é checar se a configuração está correta em si: sintaxe certa, campos obrigatórios presentes, referências que existem (um servidor apontando para uma rede que não foi declarada é erro). Ferramentas reais têm comando próprio para isso (conforme a documentação da ferramenta na versão em uso) e rodam sem mexer em nada. Exemplo: esquecer o campo "ambiente" de um recurso. O erro comum é achar que "validou, então está certo": a validação olha a forma, não a intenção.'
          ),
          sl(
            'Lint',
            'LINT é uma análise automática de estilo e boas práticas: nomes fora do padrão, variáveis não usadas, configurações arriscadas. Um aviso de lint não impede o código de funcionar, mas mostra problemas que cansam a equipe depois. Exemplo: um recurso chamado "servidor_Web" quando o padrão do time é minúsculas com hífen. Combine lint com validação e rode ambos a cada mudança, de preferência no pipeline.'
          ),
          sl(
            'Ler o plano',
            'O PLANO é a lista de mudanças que a ferramenta calcula comparando o estado desejado (seu código) com o atual: o que será criado, alterado e apagado. É a etapa mais importante da revisão, porque mostra o EFEITO real. Procure surpresas: algo sendo apagado ou substituído que você não esperava (principalmente bancos de dados), alterações em muitos recursos por uma mudança pequena. Se o plano mostra o que você não pediu, pare e investigue antes de aplicar.'
          ),
          sl(
            'Revisar como código',
            'A mudança de infraestrutura entra por um pedido de revisão (pull request): outra pessoa lê o diff do código e também o plano gerado. Boas práticas: mudanças pequenas, descrição que explica o porquê, quem escreveu não aprova sozinho, e o plano anexado à revisão. Erro comum: o revisor olhar só o código e não o plano, perdendo o efeito colateral (por exemplo, um recurso que seria substituído).'
          ),
          sl(
            'Simulação: três checagens',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O dicionário config é o desejado e ATUAL é o que existe. validar() acusa recursos sem tipo, tamanho ou ambiente. lint() acusa nomes com maiúsculas ou sublinhado. planejar() compara: criar o que só existe em config, apagar o que só existe em ATUAL e mudar o que existe nos dois com valores diferentes (list comprehensions filtram os nomes). Se a lista de apagar não é vazia, o programa avisa para revisar.',
            `# Simulação de checagens antes do apply
config = {
    "servidor-app": {"tipo": "servidor", "tamanho": "medio", "ambiente": "dev"},
    "servidor_Web": {"tipo": "servidor", "tamanho": "pequeno"},
    "banco-dados": {"tipo": "banco", "tamanho": "grande", "ambiente": "dev"},
}
ATUAL = {
    "servidor-app": {"tipo": "servidor", "tamanho": "pequeno", "ambiente": "dev"},
    "banco-dados": {"tipo": "banco", "tamanho": "grande", "ambiente": "dev"},
    "fila-antiga": {"tipo": "fila", "tamanho": "pequeno", "ambiente": "dev"},
}


def validar(cfg):
    erros = []
    for nome, r in cfg.items():
        for campo in ("tipo", "tamanho", "ambiente"):
            if campo not in r:
                erros.append(nome + ": falta o campo " + campo)
    return erros


def lint(cfg):
    avisos = []
    for nome in cfg:
        if nome != nome.lower() or "_" in nome:
            avisos.append(nome + ": use minusculas e hifen")
    return avisos


def planejar(desejado, atual):
    criar = [n for n in desejado if n not in atual]
    apagar = [n for n in atual if n not in desejado]
    mudar = [n for n in desejado if n in atual and desejado[n] != atual[n]]
    return criar, mudar, apagar


print("validar:", validar(config))
print("lint:", lint(config))
criar, mudar, apagar = planejar(config, ATUAL)
print("plano: criar", criar, "| mudar", mudar, "| apagar", apagar)
if apagar:
    print("ATENCAO: o plano apaga recursos. Revise antes de aplicar.")`
          ),
          sl(
            'Saída real e leitura',
            'A validação achou o campo ambiente faltando em servidor_Web; o lint pegou o nome fora do padrão (são problemas diferentes, de camadas diferentes). O plano diz: criar servidor_Web, mudar servidor-app (tamanho de pequeno para medio) e apagar fila-antiga. Perceba que a fila seria apagada só porque saiu do código: se isso não foi intencional, é aqui que você descobre, antes de aplicar.',
            `validar: ['servidor_Web: falta o campo ambiente']
lint: ['servidor_Web: use minusculas e hifen']
plano: criar ['servidor_Web'] | mudar ['servidor-app'] | apagar ['fila-antiga']
ATENCAO: o plano apaga recursos. Revise antes de aplicar.`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual checagem encontra um campo obrigatório faltando, sem tocar no ambiente real?', 'c', [
          'O lint de estilo e nomes',
          'A aplicação em produção, que acusa o erro ao falhar',
          'A validação da configuração',
          'A leitura do arquivo de estado'
        ], 'Validar checa a forma e os campos obrigatórios localmente. Lint trata de estilo, aplicar já mexe no ambiente e o estado não valida a configuração.'),
        mcq('q2', 'Para que serve o lint?', 'b', [
          'Calcular quais recursos serão criados, alterados ou apagados no ambiente, comparando código e estado atual',
          'Apontar problemas de estilo e boas práticas, como um nome fora do padrão, mesmo que o código funcione',
          'Garantir que não haja segredos em qualquer parte do repositório',
          'Aplicar a mudança de forma segura, com reversão automática'
        ], 'Lint aponta estilo e práticas; calcular mudanças é o plano, varredura de segredos é outra ferramenta e aplicar é a etapa final.'),
        mcq('q3', 'Você esperava alterar um único servidor, mas o plano mostra 1 alteração e 2 recursos a apagar. Qual a atitude certa?', 'a', [
          'Parar, descobrir por que há exclusões e corrigir código ou estado antes de aplicar',
          'Aplicar assim mesmo, pois a ferramenta sabe o que faz',
          'Aplicar em produção primeiro para ver o resultado real',
          'Ignorar as exclusões se a alteração principal estiver correta, pois o restante é efeito colateral normal da ferramenta'
        ], 'Exclusões inesperadas são o sinal de alerta típico do plano. Aplicar sem entender é o erro que causa perda de dados.'),
        fill('q4', 'Complete o nome da lista do plano que guarda o que será removido.', `criar, mudar, ___ = planejar(config, ATUAL)`, ['apagar', 'remover'], 'A terceira lista, apagar, guarda os recursos que existem mas saíram do código.'),
        mcq('q5', 'Por que a validação passar não prova que a mudança está certa?', 'd', [
          'Ela só funciona em arquivos pequenos e ignora o resto',
          'Ela é executada depois da aplicação, quando o dano já ocorreu',
          'Ela depende do lint e falha se houver avisos de estilo',
          'Ela verifica a forma do código, não se a intenção está correta: pode estar bem escrito e apagar o banco errado'
        ], 'Código válido pode ter efeito indesejado, por isso existem plano e revisão. A validação roda antes, independe do lint e examina todo o arquivo.'),
        mcq('q6', 'Além do diff do código, o que o revisor deve olhar num pedido de revisão de infraestrutura?', 'a', [
          'O plano gerado, para ver o efeito real da mudança',
          'A mensagem do commit, já que ela resume tudo',
          'O número de linhas, e aprovando as menores',
          'O arquivo de estado completo, procurando segredos para copiar'
        ], 'O plano revela criações, alterações e exclusões que o diff não mostra. Mensagem de commit e tamanho ajudam, mas não mostram o efeito, e o estado não deve ser lido para copiar nada.'),
        mcq('q7', 'Na simulação, o recurso servidor_Web tem o nome com sublinhado e maiúscula e não tem o campo ambiente. Quais checagens acusam problema?', 'a', [
          'Ambas: a validação pelo campo faltando e o lint pelo nome fora do padrão',
          'Só a validação, pois o nome não tem importância para a ferramenta',
          'Apenas o lint, pois campos obrigatórios só são verificados na hora de gerar o plano, e não antes dele',
          'Nenhuma das duas, pois o plano lista o recurso para criação'
        ], 'Cada camada pega um tipo de problema: validar acusa o campo faltando e lint acusa o nome. Estar no plano para criação não quer dizer que passou nas outras checagens.'),
        fill('q8', 'Complete: antes de aplicar, a pessoa deve ___ o plano inteiro.', `# antes do apply: ___ o plano inteiro`, ['ler', 'revisar'], 'Ler o plano inteiro é a etapa que revela exclusões e substituições inesperadas.')
      ]
    },
    {
      id: 'icb-33-pipelines-ci-cd-visao-inicial',
      title: 'Pipelines de CI/CD: visão inicial',
      goal: 'Entender um pipeline de infraestrutura (validar, planejar, aprovar, aplicar) e os cuidados básicos de segurança ao automatizá-lo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um pipeline',
            'Um PIPELINE é uma sequência automática de etapas que roda quando alguém propõe ou aprova uma mudança. CI (integração contínua) significa checar cada mudança automaticamente assim que ela chega. CD (entrega contínua) significa automatizar também o caminho até o ambiente. Em vez de cada pessoa rodar comandos no seu computador, o pipeline roda sempre do mesmo jeito, num lugar controlado e com registro. Exemplo: ao abrir um pedido de revisão, o pipeline valida e gera o plano sozinho.'
          ),
          sl(
            'As quatro etapas',
            '1) Validar: sintaxe, lint e verificações de segurança. 2) Planejar: gerar o plano e anexá-lo à revisão. 3) Aprovar: uma pessoa autorizada confirma, obrigatória para produção e para qualquer exclusão. 4) Aplicar: executar o plano aprovado. Cada etapa só começa se a anterior passou; se uma falha, o pipeline é INTERROMPIDO. Erro comum: pular a aprovação "para ir mais rápido" e aplicar em produção a cada envio de código.'
          ),
          sl(
            'Segurança do pipeline',
            'O pipeline concentra poder: quem o controla pode alterar a infraestrutura. Cuidados iniciais: identidade própria com privilégio mínimo; credenciais temporárias em vez de senhas fixas; segredos guardados no cofre do pipeline, não no código; logs que não imprimem segredos; ramo principal protegido (ninguém envia direto, só por revisão); e separar quem edita o código de quem aprova. Se alguém alterar o próprio pipeline sem revisão, pode contornar todas as outras proteções.'
          ),
          sl(
            'Um pipeline descrito em texto',
            'Pipelines também são código (um arquivo de configuração da ferramenta de CI). A sintaxe real varia por ferramenta; confira a documentação da ferramenta na versão em uso.',
            `# ILUSTRATIVO, NÃO EXECUTADO AQUI (a sintaxe real varia por ferramenta de CI)
etapas:
  - validar:   rodar validação, lint e verificações de segurança
  - planejar:  gerar o plano e anexá-lo ao pedido de revisão
  - aprovar:   exigir aprovação de uma pessoa (obrigatória em produção)
  - aplicar:   aplicar o plano aprovado, com credencial temporária`
          ),
          sl(
            'Simulação: pipeline que para na falha',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Cada etapa é uma função que recebe um contexto (dicionário ctx) e devolve True ou False. ETAPAS é uma lista de pares (nome, função), na ordem. rodar() percorre a lista; se uma etapa devolve False, imprime FALHOU, avisa que o pipeline foi interrompido e sai com return, e as etapas seguintes não rodam. A regra de aprovação: se há destruições e nenhuma pessoa aprovou, falha.',
            `# Simulação de pipeline: validar -> planejar -> aprovar -> aplicar
def validar(ctx):
    return ctx["sintaxe_ok"]


def planejar(ctx):
    print("   plano:", ctx["mudancas"], "mudancas,", ctx["destruicoes"], "destruicoes")
    return True


def aprovar(ctx):
    # destruição exige aprovação de uma pessoa
    if ctx["destruicoes"] > 0 and not ctx["aprovado_por_pessoa"]:
        return False
    return True


def aplicar(ctx):
    print("   aplicando", ctx["mudancas"], "mudancas")
    return True


ETAPAS = [("validar", validar), ("planejar", planejar),
          ("aprovar", aprovar), ("aplicar", aplicar)]


def rodar(nome, ctx):
    print("Execucao:", nome)
    for etapa, funcao in ETAPAS:
        ok = funcao(ctx)
        print(" ", etapa, "->", "ok" if ok else "FALHOU")
        if not ok:
            print("  pipeline interrompido")
            return
    print("  concluido")


rodar("mudanca simples", {"sintaxe_ok": True, "mudancas": 2,
                          "destruicoes": 0, "aprovado_por_pessoa": False})
rodar("com destruicao sem aprovacao", {"sintaxe_ok": True, "mudancas": 3,
                                        "destruicoes": 1, "aprovado_por_pessoa": False})
rodar("erro de sintaxe", {"sintaxe_ok": False, "mudancas": 1,
                          "destruicoes": 0, "aprovado_por_pessoa": True})`
          ),
          sl(
            'Saída real e leitura',
            'Na primeira execução tudo passa e o plano é aplicado. Na segunda, o plano tem 1 destruição sem aprovação humana: a etapa aprovar falha e o aplicar nem executa, o que protege o ambiente. Na terceira, a sintaxe falha logo na validação, e o plano nem é gerado. Esse comportamento "falhar cedo e parar" é a ideia central: o pipeline é um guarda que não deixa passar o que não cumpriu as etapas.',
            `Execucao: mudanca simples
  validar -> ok
   plano: 2 mudancas, 0 destruicoes
  planejar -> ok
  aprovar -> ok
   aplicando 2 mudancas
  aplicar -> ok
  concluido
Execucao: com destruicao sem aprovacao
  validar -> ok
   plano: 3 mudancas, 1 destruicoes
  planejar -> ok
  aprovar -> FALHOU
  pipeline interrompido
Execucao: erro de sintaxe
  validar -> FALHOU
  pipeline interrompido`
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que a etapa de planejar vem antes da etapa de aplicar?', 'b', [
          'Porque aplicar exige que o plano esteja gravado no estado remoto',
          'Para mostrar o efeito da mudança e permitir revisão e aprovação antes de alterar o ambiente',
          'Porque o plano substitui a validação e a torna desnecessária',
          'Porque a ferramenta só consegue aplicar com o plano de uma semana antes'
        ], 'O plano é a prévia do efeito: é nele que se decide se vale aplicar. Ele não substitui a validação nem tem relação com prazos.'),
        mcq('q2', 'Um pipeline aplica automaticamente em produção a cada envio de código, sem aprovação. Qual é o principal risco?', 'c', [
          'O pipeline ficará lento e consumirá o orçamento mensal de nuvem, pois rodará a cada envio de código feito por qualquer pessoa',
          'As validações deixarão de rodar, pois só funcionam com aprovação manual',
          'Uma mudança errada, inclusive uma exclusão, chega à produção sem que ninguém a tenha olhado',
          'O código ficará ilegível, pois o Git não aceita envios automáticos'
        ], 'Sem etapa de aprovação, erros vão direto à produção. As validações continuam rodando e o Git não depende disso.'),
        mcq('q3', 'Como o pipeline deve obter acesso ao ambiente de nuvem?', 'b', [
          'Pela senha fixa de uma pessoa, guardada no arquivo do pipeline',
          'Por uma identidade própria com privilégio mínimo e credenciais temporárias',
          'Por uma conta com poder total sobre o ambiente, para evitar falhas por falta de permissão em qualquer etapa',
          'Por chaves escritas no código do repositório, para ficarem versionadas'
        ], 'Identidade própria, restrita e temporária reduz o dano caso o pipeline seja comprometido. Senhas pessoais, poder total e chaves no código ampliam o risco.'),
        fill('q4', 'Complete a ordem das etapas: validar, planejar, ___, aplicar.', `ETAPAS = [validar, planejar, ___, aplicar]`, ['aprovar'], 'A aprovação humana fica entre o plano e a aplicação.'),
        mcq('q5', 'Na simulação, a execução tem 3 mudanças, 1 destruição e nenhuma aprovação humana. Em que ponto ela para?', 'b', [
          'Na etapa validar, porque há destruições',
          'Na etapa aprovar; aplicar nem roda',
          'Na etapa aplicar, que recusa executar a destruição',
          'Não para: o pipeline só avisa e segue até o fim'
        ], 'A função aprovar devolve False quando há destruição sem aprovação, e o pipeline é interrompido antes do aplicar.'),
        mcq('q6', 'Qual benefício de rodar a infraestrutura por um pipeline, em vez de cada pessoa rodar no seu computador?', 'c', [
          'Elimina a necessidade de revisar o código, porque a máquina decide',
          'Permite compartilhar uma única senha de administrador entre a equipe inteira',
          'Toda mudança passa pelas mesmas checagens e deixa registro de quem executou e quando',
          'Faz o plano ficar menor e a aplicação mais rápida em qualquer caso, pois o computador do pipeline é mais potente'
        ], 'O ganho é padronização e rastreabilidade. O pipeline não substitui a revisão, não justifica senha compartilhada e não garante velocidade.'),
        mcq('q7', 'Por que não imprimir segredos nos logs do pipeline?', 'a', [
          'Os logs costumam ser lidos por muita gente e guardados por tempo, então o segredo ficaria exposto',
          'Porque imprimir deixa o pipeline mais lento',
          'Porque logs não aceitam texto com caracteres especiais',
          'Porque o segredo se apaga do cofre depois de impresso'
        ], 'Logs têm muitos leitores e longa retenção, o que vaza o segredo. Lentidão e caracteres não são o ponto, e imprimir não apaga nada do cofre.'),
        fill('q8', 'Complete: quando uma etapa falha, o pipeline é ___ e as etapas seguintes não rodam.', `print("pipeline ___")  # etapa falhou`, ['interrompido', 'parado', 'interrompe'], 'Falhar cedo e interromper evita aplicar algo que não passou nas checagens.')
      ]
    },
    {
      id: 'icb-34-nomenclatura-tags-e-documentacao',
      title: 'Nomenclatura, tags e documentação',
      goal: 'Adotar padrões de nome, etiquetas (tags) de dono e custo, README e comentários que explicam o porquê, e validar isso automaticamente.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que padronizar',
            'Em um ambiente real existem dezenas ou centenas de recursos. Sem padrão, ninguém sabe o que é "servidor2-novo-FINAL", de quem é e se pode ser apagado. Padrões de nome, etiquetas e documentação permitem ENCONTRAR recursos (busca e filtros), SABER quem responde por eles e evitar colisões de nomes. Como a infraestrutura é código, esses padrões podem ser escritos, revisados e verificados por programa.'
          ),
          sl(
            'Padrões de nome',
            'Um padrão comum é ambiente-sistema-função, tudo em minúsculas e separado por hífen: "prod-loja-banco" lê-se "banco da loja, em produção". Regras práticas: o mesmo padrão em todo o código, nomes curtos mas descritivos, sem espaços nem acentos (muitos sistemas rejeitam), e sem dados pessoais. Nunca coloque o nome de uma pessoa ou de um cliente no nome de um recurso: nomes aparecem em faturas, logs e telas vistas por muita gente. Use o nome da equipe ou do sistema.'
          ),
          sl(
            'Tags (etiquetas)',
            'TAGS são pares chave-valor anexados a um recurso, como dono = equipe-loja. Elas não mudam o funcionamento, mas servem para responder perguntas: quem é responsável? Qual centro de custo paga? Qual o ambiente? Um conjunto mínimo útil é dono, centro-custo e ambiente. Com tags, a conta de nuvem pode ser dividida por equipe e um recurso esquecido pode ser rastreado até quem o criou. Pelo mesmo motivo dos nomes, tags não devem conter e-mail pessoal nem dado de cliente: use endereços de equipe.'
          ),
          sl(
            'README e comentários',
            'O README é o arquivo de apresentação de uma pasta ou módulo. Deve dizer: o que o código faz, quais entradas (variáveis) recebe, quais saídas entrega, como usar e quem mantém. Comentários no código devem explicar o PORQUÊ, não repetir o QUE: "# porta 8443 por exigência do sistema legado" ajuda; "# define a porta" não acrescenta nada. Documentação que mora junto do código é revisada junto com ele e envelhece menos. Erro comum: documentar uma vez e nunca atualizar.'
          ),
          sl(
            'Simulação: validando nomes e tags',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. A expressão regular exige o formato ambiente-sistema-função, com o ambiente restrito a dev, hom ou prod e as outras duas partes só com letras minúsculas. TAGS_OBRIGATORIAS é um conjunto; a subtração TAGS_OBRIGATORIAS - set(tags) dá as tags que faltam. Para cada recurso o código junta os problemas numa lista e imprime OK se ela estiver vazia. Todos os nomes e valores são fictícios.',
            `import re

PADRAO_NOME = re.compile(r"^(dev|hom|prod)-[a-z]+-[a-z]+$")
TAGS_OBRIGATORIAS = {"dono", "centro-custo", "ambiente"}

recursos = [
    {"nome": "prod-loja-banco",
     "tags": {"dono": "equipe-loja", "centro-custo": "cc-10", "ambiente": "prod"}},
    {"nome": "BancoDaLoja",
     "tags": {"dono": "equipe-loja", "centro-custo": "cc-10", "ambiente": "prod"}},
    {"nome": "dev-loja-fila", "tags": {"dono": "equipe-loja"}},
]

for r in recursos:
    problemas = []
    if not PADRAO_NOME.match(r["nome"]):
        problemas.append("nome fora do padrao")
    faltando = TAGS_OBRIGATORIAS - set(r["tags"])
    if faltando:
        problemas.append("faltam tags: " + ", ".join(sorted(faltando)))
    print(r["nome"], "->", "OK" if not problemas else "; ".join(problemas))`
          ),
          sl(
            'Saída real e leitura',
            'O primeiro recurso está no padrão e com as três tags. O segundo, "BancoDaLoja", viola o padrão de nome (maiúsculas, sem ambiente). O terceiro tem nome correto, mas só a tag dono: faltam ambiente e centro-custo (o código mostra em ordem alfabética). Rodar essa verificação a cada mudança, no pipeline, impede que a bagunça entre no repositório.',
            `prod-loja-banco -> OK
BancoDaLoja -> nome fora do padrao
dev-loja-fila -> faltam tags: ambiente, centro-custo`
          )
        ]
      },
      questions: [
        mcq('q1', 'Seguindo o padrão ambiente-sistema-função, em minúsculas e com hífen, qual nome está correto para a fila de pedidos do ambiente de homologação?', 'c', [
          'Fila_Pedidos_NOVO_final2',
          'pedidos fila homologação (maria)',
          'hom-pedidos-fila',
          'FilaDePedidos-hom-v2-Joao'
        ], 'O nome correto traz ambiente, sistema e função em minúsculas e sem espaços. Os demais misturam maiúsculas, sublinhados, espaços, acentos ou nomes de pessoas, fugindo do padrão.'),
        mcq('q2', 'Qual é a principal utilidade da tag "dono" em um recurso?', 'c', [
          'Definir quem pode acessar o recurso, pois a tag funciona como permissão de acesso',
          'Reduzir o custo do recurso, pois o provedor dá desconto a quem informa o responsável',
          'Saber quem responde por ele',
          'Impedir que o recurso seja destruído enquanto o dono não aprovar a exclusão'
        ], 'Tags são metadados para organização, custo e responsabilidade. Elas não concedem acesso, não dão desconto e não travam exclusões (isso é a proteção contra exclusão).'),
        mcq('q3', 'Qual comentário de código é mais útil?', 'd', [
          '# define a porta do serviço',
          '# configuração do servidor',
          '# código escrito em janeiro',
          '# porta 8443 por exigência do sistema legado, que não aceita a 443'
        ], 'O bom comentário explica o porquê, que não está visível no código. Os outros repetem o que o código já mostra ou não informam nada útil.'),
        fill('q4', 'Complete o conjunto mínimo de tags: dono, centro-custo e ___.', `TAGS_OBRIGATORIAS = {"dono", "centro-custo", "___"}`, ['ambiente'], 'A tag ambiente indica se o recurso é de dev, hom ou prod.'),
        mcq('q5', 'Por que não usar e-mails pessoais nem nomes de clientes em nomes e tags de recursos?', 'c', [
          'Tags com acentos ou arrobas são recusadas pelos provedores de nuvem',
          'O padrão de nomes proíbe qualquer caractere que não seja uma letra minúscula ou um número',
          'Ficam visíveis em faturas, logs e telas de muita gente, expondo dado pessoal sem necessidade',
          'Pessoas reais podem mudar de equipe, e nomes de pessoas deixam as buscas mais lentas'
        ], 'Nomes e tags são vistos por muita gente em faturas, logs e telas, então dados pessoais ali ficam expostos sem necessidade. Prefira nomes de equipe ou sistema.'),
        mcq('q6', 'Na simulação, o padrão de nome é ambiente-sistema-função e as tags obrigatórias são dono, ambiente e centro-custo. O recurso "dev-loja-fila" tem apenas a tag dono. Qual é a saída para ele?', 'a', [
          'Nome OK, mas faltam as tags ambiente e centro-custo',
          'OK, porque a tag dono é a única realmente exigida pelo auditor',
          'Nome fora do padrão e faltam as tags ambiente e centro-custo',
          'Nome OK e falta a tag ambiente, que é a mais importante'
        ], 'O nome segue ambiente-sistema-função, então é aceito; das três tags obrigatórias só dono está presente, faltando as outras duas.'),
        mcq('q7', 'O que um README de módulo de infraestrutura deve conter?', 'd', [
          'O código completo do módulo, copiado em texto corrido para facilitar a leitura',
          'Só o nome do autor e a data de criação do arquivo',
          'As senhas de teste usadas para executar o módulo em desenvolvimento, para quem precisar reproduzir',
          'O que o módulo faz, as entradas, as saídas, como usar e quem o mantém'
        ], 'Um bom README orienta quem vai usar e manter. Copiar código é redundante; autor e data não bastam, e senhas jamais devem estar em documentação.'),
        fill('q8', 'Complete: em "prod-loja-banco", a primeira parte indica o ___.', `nome = "prod-loja-banco"  # prod = ___`, ['ambiente'], 'No padrão ambiente-sistema-função, a primeira parte é o ambiente.')
      ]
    },
    {
      id: 'icb-35-custos-e-iac',
      title: 'Custos e IaC',
      goal: 'Estimar custos antes de aplicar, desligar o que não é usado, definir orçamentos e fazer contas simples em unidades fictícias.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Infraestrutura tem custo',
            'Na nuvem, muitos recursos cobram pelo tempo em que ficam ligados e pelo tamanho: um servidor grande ligado o mês inteiro custa mais que um pequeno ligado algumas horas. Como o código cria recursos com facilidade, também é fácil criar demais e esquecer. Neste curso todos os valores são em UNIDADES FICTÍCIAS (u.f.): servem para aprender a conta, e os preços reais variam por provedor e mudam, então consulte sempre a tabela oficial do provedor que usar. Veja também o curso de Modelos de Nuvem, que trata de FinOps.'
          ),
          sl(
            'Estimar antes de aplicar',
            'Como o plano lista o que será criado e com qual tamanho, ele permite ESTIMAR o custo ANTES de aplicar: some, para cada recurso, preço por hora × horas ligado. A conta é uma aproximação (há tráfego, armazenamento e outros itens), mas já evita a surpresa de um recurso gigante criado por engano. Algumas ferramentas oferecem estimativas no próprio pipeline; confira a documentação da ferramenta na versão em uso. Boa prática: colocar a estimativa no pedido de revisão.'
          ),
          sl(
            'Desligar o que não se usa',
            'A economia mais fácil é não pagar pelo que ninguém usa. Ambientes de teste e desenvolvimento podem ficar ligados só em horário comercial, ou existir só durante os testes e ser destruídos depois (ambientes efêmeros). Como tudo está em código, recriar é rápido e igual. Cuidado: desligar não vale para tudo. Recursos com dados ou de segurança (bancos, backups, registros) não devem ser cortados para economizar, ou o custo de um incidente supera a economia.'
          ),
          sl(
            'Orçamentos, alertas e tags',
            'Um ORÇAMENTO é um limite de gasto definido para um período, e um ALERTA avisa quando o gasto se aproxima do limite. Eles avisam, não impedem sozinhos que o gasto ocorra, então alguém precisa agir. As tags de centro de custo (vistas na lição anterior) dividem a conta por equipe, mostrando onde está o gasto. Erro comum: criar recursos sem tags e depois ninguém saber de quem é a conta.'
          ),
          sl(
            'Simulação: conta em unidades fictícias',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. PRECO_HORA dá o preço por hora de cada tamanho (1, 2 e 4 u.f.). custo(tamanho, horas) é preço × horas. O primeiro total soma todos os servidores ligados 720 horas (30 dias × 24 h). No segundo, o servidor de teste só fica 220 horas (horário comercial); a expressão condicional "HORAS_UTIL if nome == \'teste\' else HORAS_MES" escolhe as horas. O final compara cada total ao ORCAMENTO fixado em 6000 u.f.',
            `# Custos em UNIDADES FICTÍCIAS (u.f.) por hora
PRECO_HORA = {"pequeno": 1, "medio": 2, "grande": 4}
HORAS_MES = 720   # 30 dias x 24 horas
HORAS_UTIL = 220  # ligado só em horário comercial

servidores = {"web-1": "medio", "web-2": "medio", "banco": "grande", "teste": "pequeno"}


def custo(tamanho, horas):
    return PRECO_HORA[tamanho] * horas


total_24h = sum(custo(t, HORAS_MES) for t in servidores.values())
print("sempre ligados:", total_24h, "u.f./mes")

# 'teste' só precisa ficar ligado em horário comercial
total_otimizado = sum(
    custo(t, HORAS_UTIL if nome == "teste" else HORAS_MES)
    for nome, t in servidores.items()
)
print("com teste desligado fora do horario:", total_otimizado, "u.f./mes")
print("economia:", total_24h - total_otimizado, "u.f./mes")

ORCAMENTO = 6000
for nome_cenario, valor in (("atual", total_24h), ("otimizado", total_otimizado)):
    print(nome_cenario, "dentro do orcamento?", valor <= ORCAMENTO)`
          ),
          sl(
            'Saída real e leitura',
            'Sempre ligados, os quatro servidores somam 6480 u.f./mês: 2×720 + 2×720 + 4×720 + 1×720. Desligando o de teste fora do expediente, ele passa de 720 para 220 horas, economizando 500 u.f. e ficando em 5980, dentro do orçamento de 6000. Moral: pequenas decisões de agenda e tamanho, escritas no código e revisadas, controlam o custo sem sacrificar o que importa.',
            `sempre ligados: 6480 u.f./mes
com teste desligado fora do horario: 5980 u.f./mes
economia: 500 u.f./mes
atual dentro do orcamento? False
otimizado dentro do orcamento? True`
          )
        ]
      },
      questions: [
        mcq('q1', 'Três servidores pequenos, cada um a 1 u.f. por hora, ficam ligados 720 horas no mês. Qual o custo total em unidades fictícias?', 'd', [
          '720',
          '1440',
          '3600',
          '2160'
        ], 'Cada servidor custa 1 × 720 = 720 u.f.; com três, são 2160. As outras opções contam um servidor, dois servidores ou usam um preço errado.'),
        mcq('q2', 'Um servidor grande custa 4 u.f. por hora. Em vez de ficar ligado 720 horas, passa a ficar 200 horas por mês. Qual a economia mensal, em u.f.?', 'b', [
          '800',
          '2080',
          '2880',
          '520'
        ], 'Ligado o mês todo: 4 × 720 = 2880. Com 200 horas: 4 × 200 = 800. A economia é 2880 − 800 = 2080. As outras opções são um dos custos ou um cálculo incorreto.'),
        mcq('q3', 'Por que estimar o custo a partir do plano, antes de aplicar?', 'c', [
          'Porque o provedor cobra só pelo que consta no plano, e o resto é grátis',
          'Porque o plano garante o valor exato da fatura, sem variação alguma',
          'Evita surpresas na conta, pois o plano mostra o que será criado e em que tamanho',
          'Porque estimar custo substitui a revisão de segurança do plano, já que ambos analisam o mesmo plano'
        ], 'A estimativa antecipa o impacto financeiro, mas é aproximada. Não define o que o provedor cobra, não garante o valor da fatura e não substitui a revisão de segurança.'),
        fill('q4', 'Complete a fórmula do custo de um recurso.', `custo = preco_hora * ___`, ['horas', 'hora'], 'O custo é o preço por hora multiplicado pelo número de horas ligado.'),
        mcq('q5', 'Para que servem as tags de centro de custo?', 'c', [
          'Para reduzir automaticamente o preço dos recursos que possuem etiquetas completas',
          'Para impedir que a conta ultrapasse o orçamento, bloqueando a criação de recursos',
          'Para dividir a conta por equipe e mostrar onde está o gasto',
          'Para escolher o tamanho adequado do servidor com base no histórico de uso'
        ], 'Tags organizam e atribuem custos. Elas não dão desconto, não bloqueiam gastos por si e não dimensionam recursos.'),
        mcq('q6', 'Qual destas economias é uma má ideia?', 'd', [
          'Desligar o servidor de testes fora do horário comercial, quando ninguém o usa',
          'Destruir um ambiente efêmero depois de terminados os testes',
          'Escolher um tamanho menor para um servidor de desenvolvimento',
          'Desligar backups e registros do banco de produção para reduzir a conta'
        ], 'Backups e registros protegem dados e permitem investigar incidentes; cortá-los arrisca perdas maiores que a economia. As demais opções reduzem uso sem comprometer dados.'),
        mcq('q7', 'Um alerta de orçamento dispara quando o gasto chega a 80% do limite. O que isso significa?', 'a', [
          'Alguém foi avisado e precisa avaliar e agir; o alerta, sozinho, não desliga nada',
          'Os recursos são desligados automaticamente até o início do próximo mês',
          'O limite do orçamento foi ampliado para cobrir os gastos extras que surgirem',
          'A ferramenta cancela o plano e recusa novas aplicações enquanto durar o mês'
        ], 'Alertas avisam; a decisão é humana (ou de uma automação configurada à parte). Eles não desligam recursos, não ampliam limite e não cancelam planos.'),
        fill('q8', 'Complete: o servidor de teste fica ligado apenas em horário ___.', `HORAS_UTIL = 220  # ligado so em horario ___`, ['comercial'], 'Horário comercial são as horas de expediente; fora delas o servidor de teste pode ficar desligado.')
      ]
    },
    {
      id: 'icb-36-deriva-o-que-e',
      title: 'Deriva: o que é e como detectar',
      goal: 'Reconhecer a deriva (mudança fora do código), detectá-la comparando o desejado com o real e decidir o que fazer.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é deriva',
            'DERIVA (em inglês, drift) é a diferença entre o que o código diz que deve existir (estado desejado) e o que existe de fato no ambiente (estado real), causada por uma mudança feita FORA do código. Exemplo: o código declara um servidor médio, mas alguém, durante um incidente, o aumentou para grande direto no painel do provedor. A partir daí, o código mente: ele descreve uma infraestrutura que não existe mais.'
          ),
          sl(
            'De onde ela vem',
            'Causas comuns: mudanças manuais no painel ou na linha de comando ("é só uma vez"); correções de emergência que ninguém levou de volta ao código; recursos criados à mão para testar e esquecidos; outro sistema ou outra ferramenta alterando o mesmo recurso. Quanto mais gente com permissão de escrita no painel, maior a chance de deriva. Ela é perigosa por três motivos: a documentação (o código) fica errada, ambientes deixam de ser iguais e o próximo "aplicar" pode desfazer sem aviso uma correção que estava funcionando.'
          ),
          sl(
            'Como detectar',
            'A detecção é uma comparação: lê-se o estado real do ambiente e confronta-se com o desejado no código. Há três tipos de achado: recurso que falta no real; recurso que existe só no real (criado fora do código); e atributos com valores diferentes. Ferramentas reais mostram isso em seu comando de plano (conforme a documentação da ferramenta na versão em uso), e o pipeline pode rodar a comparação em horários fixos e avisar a equipe. Detectar cedo reduz a surpresa.'
          ),
          sl(
            'O que fazer ao encontrar deriva',
            'Não corrija no automático: primeiro entenda. Pergunte: a mudança manual era certa? Se SIM (por exemplo, o servidor realmente precisa ser maior), passe a mudança para o código num pedido de revisão, e o código volta a ser a verdade. Se NÃO, reaplique o código para reverter o ambiente ao desejado. Em ambos os casos registre o motivo. Prevenção: restringir permissões de escrita no painel (privilégio mínimo), fazer mudanças só pelo pipeline, e checar a deriva com regularidade.'
          ),
          sl(
            'Simulação: detector de deriva',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. desejado e real são dicionários de recursos. A função detectar_deriva() percorre a união dos nomes (set(desejado) | set(real), em ordem). Se o nome não está no real, "faltando no real"; se não está no desejado, "existe fora do codigo"; se está nos dois, compara campo a campo e descreve a diferença. As duas diferenças estão marcadas nos comentários do dicionário real, e todo o exemplo é fictício.',
            `# Detecção de deriva: comparar o código (desejado) com o que existe de fato
desejado = {
    "app": {"tamanho": "medio", "porta": 443},
    "banco": {"tamanho": "grande", "porta": 5432},
}
real = {
    "app": {"tamanho": "grande", "porta": 443},  # alguém mudou no painel
    "banco": {"tamanho": "grande", "porta": 5432},
    "teste-manual": {"tamanho": "pequeno", "porta": 8080},  # criado à mão
}


def detectar_deriva(desejado, real):
    achados = []
    for nome in sorted(set(desejado) | set(real)):
        if nome not in real:
            achados.append((nome, "faltando no real"))
        elif nome not in desejado:
            achados.append((nome, "existe fora do codigo"))
        else:
            for campo in desejado[nome]:
                if desejado[nome][campo] != real[nome][campo]:
                    achados.append((nome, campo + ": codigo=" + str(desejado[nome][campo])
                                    + " real=" + str(real[nome][campo])))
    return achados


for nome, motivo in detectar_deriva(desejado, real):
    print("DERIVA em", nome, "->", motivo)`
          ),
          sl(
            'Saída real e leitura',
            'O app foi aumentado de médio para grande no painel (diferença de atributo) e existe um recurso chamado teste-manual criado à mão (existe fora do código). O banco está igual e não aparece. A decisão humana vem depois: o tamanho grande é necessário? E o teste-manual ainda é usado? Só então se muda o código ou se reaplica.',
            `DERIVA em app -> tamanho: codigo=medio real=grande
DERIVA em teste-manual -> existe fora do codigo`
          )
        ]
      },
      questions: [
        mcq('q1', 'Durante um incidente, alguém aumentou o tamanho de um servidor direto no painel, e o código continua dizendo "médio". Como isso se chama?', 'b', [
          'Idempotência',
          'Deriva',
          'Plano',
          'Reversão'
        ], 'Diferença entre o código e o ambiente causada por mudança fora do código é deriva. Idempotência, plano e reversão são outros conceitos.'),
        mcq('q2', 'Como a deriva é detectada?', 'a', [
          'Comparando o estado desejado, descrito no código, com o estado real do ambiente',
          'Lendo o histórico do Git, que registra as mudanças feitas no ambiente por qualquer meio',
          'Reiniciando todos os recursos e vendo quais deixam de funcionar',
          'Pedindo que cada pessoa informe se mexeu em algo no painel durante a semana'
        ], 'Só a comparação entre código e realidade revela a diferença. O Git registra o código, não o que foi feito no painel; reiniciar e perguntar não são métodos confiáveis.'),
        mcq('q3', 'A mudança manual era correta e deve permanecer. Qual o próximo passo?', 'd', [
          'Reaplicar o código antigo, que desfaz a mudança e preserva o histórico limpo',
          'Apagar o recurso e deixar que a ferramenta o crie de novo conforme o código antigo',
          'Nada: o ambiente funciona e o código pode continuar diferente do real',
          'Levá-la para o código por um pedido de revisão, para que o código volte a ser a verdade'
        ], 'Se a mudança é boa, o código precisa refleti-la; senão a próxima aplicação a desfaz. Deixar a divergência cria dívida e risco.'),
        fill('q4', 'Complete: deriva é a diferença entre o estado desejado e o estado ___.', `# deriva = desejado != ___`, ['real', 'atual'], 'A deriva compara o desejado (código) com o real (ambiente).'),
        mcq('q5', 'Na simulação, o recurso "teste-manual" aparece só no ambiente real. Qual a mensagem de deriva?', 'c', [
          'Faltando no real',
          'Tamanho diferente do código',
          'Existe fora do código',
          'Porta diferente do código'
        ], 'Um recurso presente no real e ausente do desejado foi criado fora do código. "Faltando no real" é o caso inverso.'),
        mcq('q6', 'Qual prática ajuda a evitar deriva?', 'a', [
          'Restringir a escrita no painel e fazer as mudanças somente pelo pipeline, com revisão',
          'Dar permissão de administrador a toda a equipe para que ninguém dependa de outra pessoa',
          'Desligar a comparação periódica para não gerar alertas desnecessários',
          'Evitar escrever o código, já que o que existe no ambiente é a fonte da verdade'
        ], 'Limitar quem altera o ambiente e centralizar mudanças no pipeline reduz alterações por fora. Dar poder total, desligar a checagem e abandonar o código aumentam a deriva.'),
        mcq('q7', 'Por que reaplicar o código às cegas para "consertar" a deriva é arriscado?', 'b', [
          'Porque reaplicar exige antes apagar o estado, e isso deixa o ambiente sem controle',
          'Pode desfazer uma correção de emergência legítima ou apagar algo criado à mão que ainda é usado',
          'Porque a ferramenta recusa aplicar quando existe deriva',
          'Porque reaplicar recria do zero os recursos, mesmo os que não têm diferença'
        ], 'A divergência pode ser intencional ou importante; entender antes evita perdas. Aplicar não exige apagar o estado, a ferramenta aplica mesmo com deriva e só altera o que o plano indica.'),
        fill('q8', 'Complete: um recurso criado à mão existe fora do ___.', `("teste-manual", "existe fora do ___")`, ['codigo', 'código'], 'Recurso fora do código é aquele que não foi declarado e, portanto, não é gerenciado por ele.')
      ]
    },
    {
      id: 'icb-37-ciclo-de-vida-protecao-contra-exclusao-e-backups',
      title: 'Ciclo de vida: proteção contra exclusão e backups',
      goal: 'Entender destruir e recriar, tratar recursos com dados com cuidado, usar proteção contra exclusão e ensaiar a restauração de backups.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Criar, alterar, substituir, destruir',
            'Todo recurso tem um ciclo de vida: é criado, às vezes alterado, às vezes destruído. Algumas alterações não cabem "no lugar" e exigem SUBSTITUIÇÃO: destruir o recurso e criar outro (por exemplo, trocar a rede de um servidor). O plano mostra isso (leia sempre!). Para um servidor descartável, tudo bem. Para um banco de dados, destruir significa perder os dados. O erro clássico é aplicar um plano de substituição sem perceber que ele inclui um recurso com dados.'
          ),
          sl(
            'Recursos com e sem dados',
            'Recursos SEM dados próprios (servidores de aplicação criados a partir de uma imagem, regras de rede) podem ser destruídos e recriados sem perda. Recursos COM dados (bancos, armazenamento de arquivos, discos) guardam algo que o código não recria sozinho. Regra de bolso: se destruir o recurso apaga informações que não existem em outro lugar, ele merece proteção extra e backup antes de qualquer mudança.'
          ),
          sl(
            'Proteção contra exclusão',
            'A PROTEÇÃO CONTRA EXCLUSÃO é uma trava: enquanto ela estiver ligada, a ferramenta recusa destruir aquele recurso, mesmo que o código mande. Existe tanto em ferramentas de IaC quanto nos provedores (o nome e a sintaxe variam: conforme a documentação da ferramenta na versão em uso). Para destruir de propósito, a pessoa precisa primeiro desligar a trava, o que exige um commit revisado. É uma rede de segurança contra o engano, não contra todos os riscos, e não substitui o backup.'
          ),
          sl(
            'Backups e o ensaio de restauração',
            'BACKUP é uma cópia dos dados guardada em outro lugar, para recuperar em caso de perda. Um backup só vale se for possível RESTAURAR: por isso se faz o ENSAIO DE RESTAURAÇÃO, recuperando a cópia em um recurso temporário e conferindo os dados, sem tocar no original. Backup nunca testado é esperança, não garantia. Cuidados: backups contêm os mesmos dados do original, inclusive pessoais, então precisam de criptografia, acesso restrito e prazo de retenção definido.'
          ),
          sl(
            'Simulação: bloqueio e backup',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. recursos guarda, para cada nome, se tem dados e se está protegido; backups guarda a cópia existente. destruir() recusa se protegido; recusa também se há dados e não há backup; do contrário apaga (del). restaurar_ensaio() procura a cópia e, se existe, "restaura" em um recurso temporário, sem alterar o original. Os nomes são fictícios.',
            `# Ciclo de vida: proteção contra exclusão e backup (simulação)
recursos = {
    "servidor-app": {"tem_dados": False, "protegido": False},
    "banco-clientes": {"tem_dados": True, "protegido": True},
    "banco-antigo": {"tem_dados": True, "protegido": False},
}
backups = {"banco-clientes": "copia-001"}


def destruir(nome):
    r = recursos[nome]
    if r["protegido"]:
        print("BLOQUEADO:", nome, "tem protecao contra exclusao")
        return False
    if r["tem_dados"] and nome not in backups:
        print("PERIGO:", nome, "tem dados e nao tem backup")
        return False
    del recursos[nome]
    print("destruido:", nome)
    return True


def restaurar_ensaio(nome):
    # ensaio: restaurar a cópia em um recurso NOVO, sem tocar no original
    copia = backups.get(nome)
    if copia is None:
        print("ensaio falhou: nao ha backup de", nome)
        return False
    print("ensaio ok: restaurado", copia, "em recurso temporario")
    return True


destruir("servidor-app")
destruir("banco-clientes")
destruir("banco-antigo")
restaurar_ensaio("banco-clientes")
restaurar_ensaio("banco-antigo")`
          ),
          sl(
            'Saída real e leitura',
            'O servidor-app (sem dados) foi destruído sem problema. O banco-clientes foi bloqueado pela proteção. O banco-antigo tem dados, não tem proteção e não tem backup: a destruição foi recusada por prudência. O ensaio para o banco-clientes deu certo, e para o banco-antigo falhou, pois não há cópia: é exatamente o problema que o ensaio deve revelar ANTES de uma emergência.',
            `destruido: servidor-app
BLOQUEADO: banco-clientes tem protecao contra exclusao
PERIGO: banco-antigo tem dados e nao tem backup
ensaio ok: restaurado copia-001 em recurso temporario
ensaio falhou: nao ha backup de banco-antigo`
          )
        ]
      },
      questions: [
        mcq('q1', 'O plano indica que o banco de dados será substituído (destruído e recriado) por causa de uma mudança de configuração. Qual o cuidado mais importante?', 'c', [
          'Aplicar fora do horário comercial, pois assim os dados ficam preservados na recriação',
          'Aplicar em produção primeiro, para só então testar a mudança em desenvolvimento',
          'Confirmar que existe backup recente e restaurável e que a substituição é mesmo necessária, antes de aplicar',
          'Confiar na ferramenta, que copia os dados automaticamente para o recurso novo'
        ], 'Substituir um banco apaga os dados; backup restaurável é a salvaguarda. O horário não preserva dados, produção não é lugar de teste e a ferramenta não copia dados sozinha.'),
        mcq('q2', 'Qual destes recursos pode ser recriado com menos risco?', 'b', [
          'Um banco de dados com o cadastro de clientes',
          'Um servidor de aplicação sem dados',
          'Um disco com arquivos enviados por usuários',
          'Um bucket com os backups da empresa'
        ], 'Sem dados próprios, o servidor é recriado igual. Banco, disco com arquivos e armazenamento de backups guardam informações que não existem em outro lugar.'),
        mcq('q3', 'O que faz a proteção contra exclusão?', 'd', [
          'Cria um backup completo do recurso toda vez que alguém tenta destruí-lo',
          'Impede qualquer alteração no recurso, inclusive as de configuração e as de tamanho, até a trava ser removida',
          'Criptografa o recurso para que, se for apagado, os dados fiquem ilegíveis',
          'Bloqueia a destruição acidental do recurso até que ela seja desligada deliberadamente'
        ], 'É uma trava contra exclusão por engano. Ela não faz backup, não impede alterações comuns e não criptografa.'),
        fill('q4', 'Complete: é preciso ensaiar a ___ do backup, e não só criá-lo.', `ensaio_de = "___"  # recuperar a copia num recurso temporario`, ['restauração', 'restauracao'], 'O ensaio de restauração prova que a cópia realmente pode ser recuperada.'),
        mcq('q5', 'Uma equipe faz backups há um ano, mas nunca tentou recuperar um. O que falta?', 'c', [
          'Mais um backup por dia, pois quantidade garante qualidade',
          'Remover a criptografia dos backups, para facilitar a leitura na emergência',
          'Um ensaio de restauração em um recurso temporário, para provar que a cópia funciona',
          'Nada, porque backup concluído com sucesso já comprova a recuperação'
        ], 'Só restaurando se sabe se o backup serve. Mais cópias não garantem que funcionem, remover criptografia piora a segurança e "concluído" não prova que dá para restaurar.'),
        mcq('q6', 'Na simulação, o recurso banco-antigo tem dados, não está protegido e não tem backup. O que acontece ao chamar destruir("banco-antigo")?', 'c', [
          'O banco é destruído, pois não está protegido',
          'O banco é destruído e o backup é criado depois',
          'A destruição é recusada, pois há dados sem backup',
          'A função gera um backup e em seguida destrói o banco'
        ], 'A função recusa quando há dados e nenhum backup, mesmo sem a proteção. Ela não cria backups por conta própria.'),
        mcq('q7', 'Os backups do banco contêm dados pessoais de clientes (fictícios, neste exemplo). Qual cuidado se aplica a eles?', 'a', [
          'Criptografar, restringir o acesso e definir por quanto tempo serão guardados',
          'Guardar em um local público para que a equipe de qualquer área restaure rapidamente',
          'Mantê-los por prazo indefinido, pois apagar dados antigos é proibido',
          'Deixá-los sem criptografia, pois os dados já estão protegidos no banco original'
        ], 'Backup repete os dados do original e precisa dos mesmos controles: cifragem, acesso mínimo e retenção. Local público, retenção infinita e ausência de cifragem aumentam o risco.'),
        fill('q8', 'Complete: um recurso ___ não pode ser destruído enquanto a trava estiver ligada.', `if r["___"]:  # trava contra exclusao`, ['protegido'], 'No código, o campo protegido liga a trava que recusa a destruição.')
      ]
    },
    {
      id: 'icb-38-erros-comuns-de-iniciantes',
      title: 'Erros comuns de iniciantes',
      goal: 'Reconhecer seis erros frequentes (aplicar sem ler o plano, segredo no Git, mudar no painel, estado perdido, módulos sem versão, ambientes misturados) e a correção de cada um.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Aprender com os erros dos outros',
            'Quase todo incidente de infraestrutura como código de quem está começando cai numa lista curta. Conhecê-la antecipa o problema. Cada erro vem com a correção. Nos próximos slides: 1) aplicar sem ler o plano; 2) segredo no Git; 3) mudar no painel; 4) estado perdido; 5) módulos sem versão; 6) ambientes misturados.'
          ),
          sl(
            'Erros 1, 2 e 3',
            'ERRO 1, aplicar sem ler o plano: pode apagar recursos importantes. CORREÇÃO: ler o plano inteiro, exigir aprovação de outra pessoa e proteger recursos críticos contra exclusão. ERRO 2, segredo no Git: o histórico guarda para sempre. CORREÇÃO: cofre ou variáveis de ambiente, varredura antes do commit e, se vazou, revogar e trocar. ERRO 3, "só dessa vez" no painel: cria deriva e o próximo aplicar pode desfazer. CORREÇÃO: mudar pelo código, com revisão; em emergência, levar a mudança ao código logo depois.'
          ),
          sl(
            'Erros 4, 5 e 6',
            'ERRO 4, estado perdido: o estado guardado só no computador de uma pessoa some com ele, e ninguém mais consegue aplicar sem risco. CORREÇÃO: estado remoto, cifrado, com acesso restrito e bloqueio contra aplicações simultâneas. ERRO 5, módulos sem versão fixada: uma atualização inesperada muda o comportamento ou traz código indevido. CORREÇÃO: fixar versões exatas e verificar a integridade do que se baixa. ERRO 6, ambientes misturados: aplicar a configuração de teste em produção. CORREÇÃO: ambientes separados, nomes claros, credenciais diferentes e conferir o alvo antes de aplicar.'
          ),
          sl(
            'Outros erros frequentes',
            'Mais dois: permissões amplas demais "para funcionar" (corrija com privilégio mínimo) e ignorar a deriva por meses (corrija com comparação periódica). Em comum, todos nascem de pressa e de pular etapas. A resposta estrutural é o fluxo que você já viu: escrever em código, revisar, validar, planejar, aprovar, aplicar por pipeline. Quando o fluxo é o caminho mais fácil, o erro fica mais difícil.'
          ),
          sl(
            'Checklist antes de aplicar',
            'Um bom hábito é percorrer uma lista curta antes de cada aplicação: li o plano inteiro? Há segredo no código? O estado é remoto e com bloqueio? As versões de módulos estão fixadas? O ambiente selecionado é o correto? Se algum item for "não", não aplique ainda. O código abaixo é uma SIMULAÇÃO didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa.',
            `# Checklist pré-apply (simulação)
checagens = {
    "li o plano inteiro": True,
    "nenhum segredo no codigo": True,
    "estado remoto com bloqueio": False,
    "versoes dos modulos fixadas": False,
    "ambiente correto selecionado": True,
}
pendentes = [nome for nome, ok in checagens.items() if not ok]
for nome, ok in checagens.items():
    print("[x]" if ok else "[ ]", nome)
if pendentes:
    print("NAO aplique ainda. Pendentes:", len(pendentes))
else:
    print("Pode aplicar.")`
          ),
          sl(
            'Saída real e o hábito',
            'Dois itens ficaram pendentes (estado remoto com bloqueio e versões fixadas), então o programa manda NÃO aplicar. O dicionário checagens guarda cada pergunta com True ou False; a lista pendentes filtra os False; o if decide a mensagem. A força do checklist está em ser sempre o mesmo, inclusive nos dias de pressa.',
            `[x] li o plano inteiro
[x] nenhum segredo no codigo
[ ] estado remoto com bloqueio
[ ] versoes dos modulos fixadas
[x] ambiente correto selecionado
NAO aplique ainda. Pendentes: 2`
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma pessoa aplicou uma mudança sem ler o plano, e o plano apagava um banco de dados. Qual conjunto de práticas evita repetir o erro?', 'a', [
          'Ler o plano inteiro, exigir aprovação de outra pessoa e ligar a proteção contra exclusão no recurso crítico',
          'Aplicar à noite e confiar que haverá menos usuários afetados',
          'Aplicar duas vezes seguidas, porque a segunda execução corrige falhas da primeira',
          'Desligar as validações para que o pipeline responda mais depressa'
        ], 'A prevenção é revisar o plano, ter aprovação e travar recursos críticos. Mudar o horário, repetir a aplicação e desligar validações não impedem a exclusão.'),
        mcq('q2', 'O estado de infraestrutura está só no notebook de uma pessoa. Qual o risco e a correção?', 'd', [
          'Não há risco, pois o estado pode ser reconstruído a partir do código',
          'O risco é de espaço em disco; basta limpar arquivos antigos',
          'Pode ser lido por qualquer pessoa; a correção é comitar o arquivo no repositório',
          'Pode se perder; use estado remoto, cifrado e com bloqueio'
        ], 'O estado é a memória da ferramenta sobre o que ela criou, e perdê-lo é grave. Ele não se reconstrói só do código, o problema não é espaço, e comitá-lo no Git expõe valores sensíveis.'),
        mcq('q3', 'Por que fixar a versão dos módulos usados?', 'b', [
          'Para que o módulo deixe de aceitar variáveis e fique mais rápido',
          'Para evitar mudanças inesperadas por atualização',
          'Porque módulos sem versão fixada não podem ser usados em produção',
          'Porque a versão fixada dispensa a revisão do código do módulo'
        ], 'Versão fixa dá reprodutibilidade e controle sobre o que entra. Não altera variáveis nem velocidade, e a revisão e a verificação de integridade continuam necessárias.'),
        fill('q4', 'Complete: para evitar mudanças inesperadas, as versões dos módulos devem ser ___ em um valor exato.', `versoes_dos_modulos = "___"  # travadas`, ['fixadas', 'fixas', 'travadas', 'fixada'], 'Fixar a versão significa travá-la em um valor exato, e só atualizar de propósito.'),
        mcq('q5', 'Alguém aplicou a configuração de testes no ambiente de produção por estar na pasta errada. Qual a correção estrutural?', 'c', [
          'Usar o mesmo nome para todos os ambientes, assim o erro de pasta deixa de importar',
          'Dar a todos acesso total ao ambiente de produção, para consertar rápido',
          'Separar ambientes com nomes claros e credenciais diferentes e conferir o alvo antes de aplicar',
          'Apagar a pasta de testes e trabalhar direto em produção'
        ], 'A separação e a conferência do alvo evitam o engano. Nomes iguais agravam a confusão, acesso total amplia o dano e trabalhar só em produção elimina o lugar seguro de testes.'),
        mcq('q6', 'Na simulação do checklist, dois itens estão pendentes. Qual a decisão correta?', 'a', [
          'Não aplicar até resolver os pendentes',
          'Aplicar e resolver os pendentes depois',
          'Aplicar a metade das mudanças',
          'Marcar os itens como feitos para o programa liberar'
        ], 'O checklist existe para barrar a aplicação enquanto houver pendência. Marcar como feito sem ter feito derrota o propósito.'),
        mcq('q7', 'Alguém propõe fazer uma mudança "só dessa vez" direto no painel. Qual consequência é mais provável?', 'c', [
          'O código passa a refletir a mudança automaticamente, sem passar por revisão',
          'A mudança é registrada no histórico do Git com o nome de quem a fez',
          'Surge deriva e o próximo aplicar pode desfazer a mudança sem aviso',
          'A ferramenta apaga o painel para impedir novas mudanças manuais'
        ], 'Mudança fora do código gera deriva, e o código não sabe dela. O Git não registra o que se faz no painel, e a ferramenta não apaga painéis.'),
        fill('q8', 'Complete: um ___ jamais deve ser guardado no repositório Git.', `# no Git: nada de ___ (senha, token, chave)`, ['segredo', 'segredos', 'senha', 'senhas'], 'Segredos no repositório ficam no histórico; use cofre ou ambiente.')
      ]
    },
    {
      id: 'icb-39-privacidade-e-lgpd-em-iac',
      title: 'Privacidade e LGPD em IaC',
      goal: 'Ver, em visão geral, como o código de infraestrutura pode impor criptografia, região dos dados, retenção, acessos e auditoria, e por que dados pessoais não entram no código nem no estado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Aviso e visão geral',
            'Esta lição é uma visão geral técnica e NÃO substitui orientação jurídica: para decidir o que a lei exige no seu caso, consulte a área jurídica ou o encarregado de proteção de dados da sua organização. A LGPD (Lei Geral de Proteção de Dados, Lei 13.709/2018) é a lei brasileira que trata do uso de DADOS PESSOAIS, isto é, informações sobre uma pessoa identificada ou identificável (nome, CPF, e-mail pessoal, endereço). Entre outros pontos, ela espera que as organizações adotem medidas técnicas e administrativas para proteger esses dados. A infraestrutura como código ajuda na parte técnica.'
          ),
          sl(
            'O que o código pode impor',
            'Como a configuração é escrita, revisada e aplicada sempre do mesmo jeito, ela pode IMPOR controles técnicos: 1) criptografia ligada nos recursos que guardam dados; 2) REGIÃO: onde os dados ficam armazenados, escolhida e limitada por política; 3) RETENÇÃO: por quanto tempo se guarda um dado antes de apagá-lo, definida como configuração; 4) ACESSO mínimo: só as identidades que precisam, por papel; 5) TRILHA DE AUDITORIA: registros de quem acessou e alterou, ligados e protegidos. Cada controle fica no repositório, com histórico de quem o definiu e quem aprovou.'
          ),
          sl(
            'Dados pessoais fora do código e do estado',
            'Dados pessoais REAIS não devem aparecer em código, arquivos de variáveis, exemplos, testes ou no arquivo de estado: o repositório e o estado têm muitos leitores e cópias, e apagar depois é difícil (lembre-se do histórico do Git). Para testes e exemplos use dados FICTÍCIOS, como usuario@example.com. A infraestrutura deve descrever ONDE os dados vivem e COMO são protegidos, nunca conter os dados. Erro comum: colocar uma planilha de clientes "de exemplo" no repositório do módulo.'
          ),
          sl(
            'Política como código, em visão geral',
            'Regras como "só regiões aprovadas", "criptografia obrigatória", "retenção máxima" podem ser escritas como POLÍTICA COMO CÓDIGO: um programa verifica a configuração e bloqueia a mudança que viola a regra, antes de aplicar. Existem ferramentas próprias para isso (por exemplo, OPA); o conceito é o mesmo do auditor da lição «Segurança básica em IaC». Assim, o requisito de privacidade vira uma checagem automática no pipeline.'
          ),
          sl(
            'Simulação: verificador de requisitos',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. REGIOES_PERMITIDAS e RETENCAO_MAXIMA_DIAS são as regras da organização (fictícias). Para cada banco, o código acumula problemas: região fora da lista, sem criptografia, retenção acima do limite, sem auditoria ou acesso público. Depois uma expressão regular (re.findall) extrai o domínio de e-mails no texto, e avisa se não for example.com, pois poderia ser dado pessoal real. Todos os valores são fictícios.',
            `# Verificador de requisitos de privacidade em configuração (dados fictícios)
import re

REGIOES_PERMITIDAS = {"regiao-br-1", "regiao-br-2"}
RETENCAO_MAXIMA_DIAS = 365

bancos = [
    {"nome": "prod-clientes", "regiao": "regiao-br-1", "criptografado": True,
     "retencao_dias": 180, "auditoria": True, "acesso_publico": False},
    {"nome": "prod-marketing", "regiao": "regiao-exterior-9", "criptografado": False,
     "retencao_dias": 1500, "auditoria": False, "acesso_publico": False},
]

for b in bancos:
    problemas = []
    if b["regiao"] not in REGIOES_PERMITIDAS:
        problemas.append("regiao fora da politica")
    if not b["criptografado"]:
        problemas.append("sem criptografia")
    if b["retencao_dias"] > RETENCAO_MAXIMA_DIAS:
        problemas.append("retencao acima do limite")
    if not b["auditoria"]:
        problemas.append("sem trilha de auditoria")
    if b["acesso_publico"]:
        problemas.append("acesso publico")
    print(b["nome"], "->", "OK" if not problemas else "; ".join(problemas))

# Varredura: e-mail que não seja de example.com pode ser dado pessoal real
texto = 'contato = "usuario@example.com"\\nresponsavel = "pessoa@outro-dominio.test"'
for dominio in re.findall(r"[\\w.]+@([\\w.-]+)", texto):
    if dominio != "example.com":
        print("atencao: e-mail com dominio", dominio, "- confirme que nao e dado pessoal real")`
          ),
          sl(
            'Saída real e limites',
            'O banco prod-clientes cumpre as regras. O prod-marketing viola quatro (região, criptografia, retenção e auditoria). O e-mail com domínio diferente foi sinalizado para conferência humana. Limites importantes: o verificador só olha configuração. Ter essas checagens NÃO significa que a organização está em conformidade com a LGPD (ou com normas como ISO/IEC 27001, SOC 2 ou PCI DSS): conformidade envolve processos, base legal, contratos e pessoas, e deve ser avaliada com apoio jurídico e de segurança.',
            `prod-clientes -> OK
prod-marketing -> regiao fora da politica; sem criptografia; retencao acima do limite; sem trilha de auditoria
atencao: e-mail com dominio outro-dominio.test - confirme que nao e dado pessoal real`
          )
        ]
      },
      questions: [
        mcq('q1', 'A política da organização limita a retenção dos dados a 365 dias. Como a infraestrutura como código pode ajudar a impor esse limite?', 'a', [
          'Definindo o prazo máximo de retenção como configuração do recurso, revisada e verificada automaticamente no pipeline',
          'Pedindo que cada pessoa se lembre de apagar os dados antigos manualmente a cada semestre',
          'Guardando os dados dentro do repositório, onde o histórico do Git faz a limpeza periódica',
          'Deixando a retenção sem configuração, pois o provedor decide sozinho o prazo ideal'
        ], 'Retenção é um parâmetro que pode estar no código e ser checado. Depender de memória é frágil, o Git preserva histórico em vez de limpar e deixar sem configuração abre mão do controle.'),
        mcq('q2', 'Qual exemplo de e-mail é adequado para um teste ou documentação?', 'd', [
          'o e-mail pessoal de um colega que aceitou ajudar',
          'o e-mail de um cliente real, só para a fase de testes',
          'o e-mail de um funcionário, retirado da lista interna',
          'usuario@example.com'
        ], 'example.com é reservado para exemplos e não pertence a pessoa real. E-mails de colegas, clientes ou funcionários são dados pessoais reais, mesmo em testes.'),
        mcq('q3', 'Uma equipe cria um verificador que confere criptografia, região e retenção. Isso garante conformidade com a LGPD?', 'a', [
          'Não: ele checa só a configuração técnica, e conformidade envolve processos, base legal e orientação jurídica',
          'Sim, porque a lei só exige criptografia e região',
          'Sim, desde que o verificador rode em todos os ambientes e bloqueie qualquer mudança que viole as regras definidas',
          'Não, porque verificadores automáticos não podem ser usados com dados pessoais'
        ], 'Controles técnicos ajudam, mas a conformidade é mais ampla e requer avaliação jurídica. A lei não se resume a essas checagens, rodar em todos os ambientes não basta, e verificar configuração é compatível com proteger dados.'),
        fill('q4', 'Complete: o verificador compara a ___ do banco com a lista de regiões permitidas.', `if b["___"] not in REGIOES_PERMITIDAS:`, ['regiao', 'região'], 'A região indica onde os dados ficam armazenados e pode ser limitada por política.'),
        mcq('q5', 'Por que não colocar dados pessoais reais em arquivos de variáveis do repositório?', 'd', [
          'Porque o arquivo de variáveis só aceita números e não aceita texto',
          'Porque arquivos de variáveis são ignorados pela ferramenta, então qualquer valor escrito neles é descartado na aplicação',
          'Porque dados pessoais ocupam muito espaço e deixam o plano mais lento',
          'Eles ficam no histórico, em cópias e no estado, com muitos leitores, e são difíceis de apagar depois'
        ], 'O repositório e o estado multiplicam cópias e leitores, ampliando a exposição. A restrição não é de formato, a lei não trata de arquivos de variáveis e o argumento de espaço não é o motivo.'),
        mcq('q6', 'Na simulação, o banco prod-marketing tem retenção de 1500 dias e o limite é 365. O que o verificador imprime sobre isso?', 'b', [
          'OK, porque a retenção só é checada para o prod-clientes',
          'retencao acima do limite',
          'regiao fora da politica, que é o único problema de retenção',
          'sem trilha de auditoria, pois a retenção depende de auditoria'
        ], 'A condição b["retencao_dias"] > limite é verdadeira (1500 > 365) e gera "retencao acima do limite". As demais mensagens tratam de outros campos.'),
        mcq('q7', 'Para que serve a trilha de auditoria (registros de acesso e alteração) em um recurso com dados pessoais?', 'b', [
          'Impedir fisicamente que qualquer pessoa leia os dados armazenados',
          'Registrar quem acessou ou alterou os dados, permitindo investigar incidentes e prestar contas',
          'Reduzir o tamanho do banco, pois substitui os dados antigos por registros resumidos e libera espaço de armazenamento',
          'Dispensar o controle de acesso, já que tudo é registrado'
        ], 'Auditoria dá rastreabilidade, mas não bloqueia leitura, não diminui o banco e não substitui o controle de acesso.'),
        fill('q8', 'Complete: em exemplos e testes usamos dados ___, nunca dados reais.', `# em testes use dados ___ (ex.: usuario@example.com)`, ['fictícios', 'ficticios', 'fictício', 'ficticio', 'falsos'], 'Dados fictícios evitam expor pessoas reais.')
      ]
    },
    {
      id: 'icb-40-trabalho-em-equipe-e-colaboracao',
      title: 'Trabalho em equipe e colaboração',
      goal: 'Praticar revisão por pares, donos de código, mudanças pequenas, comunicação, janelas de mudança e documentação no trabalho de equipe com infraestrutura como código.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Infraestrutura é compartilhada',
            'Quando várias pessoas alteram a mesma infraestrutura, o risco de conflito e de erro cresce: duas pessoas mudam o mesmo recurso, alguém altera algo sem avisar quem depende dele, ninguém sabe por que uma regra existe. Como a infraestrutura é código, a colaboração usa as mesmas ferramentas de qualquer equipe de software, com cuidados extras porque o erro pode derrubar um serviço ou expor dados.'
          ),
          sl(
            'Revisão por pares',
            'REVISÃO POR PARES é a prática em que outra pessoa da equipe examina uma mudança antes de ela entrar. Pede-se que o revisor leia o código E o plano gerado, que o autor não aprove a própria mudança e que a revisão seja construtiva (pergunte o porquê, sugira alternativas). Além de achar erros, a revisão espalha conhecimento: mais gente passa a entender cada parte. Erro comum: aprovar sem ler ("confio em você") ou revisar só a estética.'
          ),
          sl(
            'Donos de código e mudanças pequenas',
            'DONOS DE CÓDIGO são pessoas ou equipes responsáveis por uma parte do repositório (por exemplo, a equipe de rede cuida da pasta rede/). Muitos sistemas de hospedagem de código permitem exigir automaticamente a revisão dos donos quando a pasta muda (confira a documentação da ferramenta que você usa). Complemente com MUDANÇAS PEQUENAS: uma mudança de poucas dezenas de linhas, com um objetivo, é fácil de revisar, de testar e de desfazer; uma mudança gigante esconde erros e atrasa a revisão.'
          ),
          sl(
            'Comunicação e janelas de mudança',
            'Nem toda mudança deve ocorrer a qualquer hora. Uma JANELA DE MUDANÇA é um horário combinado para aplicar mudanças de risco, com a equipe disponível e os interessados avisados. Antes de aplicar algo relevante, comunique: o que muda, quando, qual o impacto esperado e qual o PLANO DE REVERSÃO (como voltar atrás se der errado). Depois, informe o resultado. Em períodos críticos (por exemplo, picos de uso), muitas organizações restringem mudanças. Erro comum: aplicar na sexta-feira à tarde sem aviso nem plano de reversão.'
          ),
          sl(
            'Documentação viva',
            'Registre decisões onde a equipe as encontre: README das pastas, descrição dos pedidos de revisão (o porquê da mudança) e guias curtos de operação (o que fazer se algo falhar). Quem chega depois entende a razão de cada regra e evita desfazer algo importante sem saber. Documentação que vive no repositório é revisada junto do código; trate-a como parte da mudança, não como tarefa extra.'
          ),
          sl(
            'Simulação: donos de código e tamanho',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. DONOS liga prefixos de pastas a equipes. revisores_necessarios() devolve as equipes donas dos arquivos alterados (usa a.startswith(prefixo) e um conjunto para não repetir). avaliar() imprime quem precisa revisar, avisa quando o dono é o próprio autor (precisa de outra pessoa) e quando a mudança passa de LIMITE_LINHAS. Nomes de equipes e arquivos são fictícios.',
            `# Donos de código e tamanho da mudança (simulação)
DONOS = {
    "rede/": "equipe-rede",
    "banco/": "equipe-dados",
    "app/": "equipe-app",
}
LIMITE_LINHAS = 200


def revisores_necessarios(arquivos):
    donos = set()
    for a in arquivos:
        for prefixo, dono in DONOS.items():
            if a.startswith(prefixo):
                donos.add(dono)
    return sorted(donos)


def avaliar(nome, arquivos, linhas, autor):
    print("Mudanca:", nome)
    for d in revisores_necessarios(arquivos):
        if d == autor:
            print("  dono", d, "e o autor: precisa de outra pessoa revisar")
        else:
            print("  precisa de revisao de", d)
    if linhas > LIMITE_LINHAS:
        print("  grande demais (", linhas, "linhas): divida em mudancas menores")


avaliar("abrir porta 443", ["rede/regras.tf"], 12, "equipe-app")
avaliar("refatoracao enorme", ["rede/a.tf", "banco/b.tf", "app/c.tf"], 450, "equipe-app")`
          ),
          sl(
            'Saída real e leitura',
            'A mudança pequena na pasta rede/ pede revisão da equipe de rede. A grande mexe em três áreas: a equipe-rede e a equipe-dados precisam revisar; a equipe-app é a autora e por isso o sistema avisa que uma pessoa diferente do autor deve revisar a parte dela; e os 450 linhas passam do limite, o que pede para dividir. Perceba como pequenas regras no código de colaboração evitam erros comuns.',
            `Mudanca: abrir porta 443
  precisa de revisao de equipe-rede
Mudanca: refatoracao enorme
  dono equipe-app e o autor: precisa de outra pessoa revisar
  precisa de revisao de equipe-dados
  precisa de revisao de equipe-rede
  grande demais ( 450 linhas): divida em mudancas menores`
          )
        ]
      },
      questions: [
        mcq('q1', 'O autor de uma mudança também é dono da área e aprova a própria mudança. Qual o problema?', 'd', [
          'Não há problema, porque o dono conhece melhor a área do que um revisor',
          'A mudança fica inválida, pois o sistema de versionamento não aceita que autor e aprovador sejam a mesma pessoa',
          'O plano gerado deixa de mostrar o que será alterado nesse caso',
          'Falta um segundo par de olhos: outra pessoa precisa revisar antes de aplicar'
        ], 'A revisão por pares existe para pegar o que o autor não vê. O Git não impede, mas a política da equipe deve exigir outra pessoa; o plano não depende de quem aprova.'),
        mcq('q2', 'Uma mudança tem 450 linhas e mexe nas pastas de rede, banco de dados e aplicação. Qual a melhor atitude?', 'b', [
          'Aprovar rápido, já que revisar 450 linhas atrasa a equipe',
          'Dividi-la em mudanças menores, cada uma com um objetivo e revisada pelos donos da respectiva área',
          'Aplicar em produção e acompanhar os alertas',
          'Pedir só à equipe de aplicação que revise tudo'
        ], 'Mudanças pequenas são mais fáceis de revisar, testar e desfazer, e os donos de cada área devem opinar. Aprovar sem ler, testar em produção ou concentrar a revisão em uma área são riscos.'),
        mcq('q3', 'Para que serve uma janela de mudança?', 'a', [
          'Concentrar mudanças de risco em um horário combinado, com a equipe disponível e os interessados avisados',
          'Impedir que qualquer mudança seja aplicada durante o mês',
          'Permitir aplicar sem revisão, desde que seja em horário de menor uso, pois nesse período o risco de impacto é pequeno',
          'Substituir o plano de reversão, pois a janela já garante o sucesso'
        ], 'A janela organiza quando e com quem se aplica. Ela não proíbe mudanças, não dispensa revisão e não substitui o plano de reversão.'),
        fill('q4', 'Complete: antes de aplicar algo relevante, a equipe combina um plano de ___ para voltar atrás se necessário.', `plano_de = "___"  # como voltar atras se der errado`, ['reversão', 'reversao', 'rollback'], 'O plano de reversão descreve como desfazer a mudança caso algo dê errado.'),
        mcq('q5', 'Qual benefício dos donos de código?', 'c', [
          'Só os donos podem ler o código da pasta, e os demais ficam sem acesso',
          'Os donos aprovam suas mudanças sem precisar de revisão de ninguém',
          'Quem mantém a pasta é chamado automaticamente a revisar as mudanças nela',
          'Os donos pagam a conta dos recursos descritos na pasta'
        ], 'Donos garantem a revisão por quem entende a área. Não se trata de sigilo de leitura, de dispensar revisão nem de custos.'),
        mcq('q6', 'Na simulação, uma mudança altera rede/a.tf e banco/b.tf, e o autor é a equipe-app. Quem precisa revisar?', 'b', [
          'Somente a equipe-app, pois é a autora',
          'A equipe-rede e a equipe-dados',
          'Só a equipe-rede, pois a pasta de rede vem primeiro na lista',
          'Ninguém, pois a mudança é de poucas linhas'
        ], 'Cada pasta tem seu dono, e as duas áreas alteradas exigem revisão de seus donos. A autora não revisa a própria mudança, e o tamanho não dispensa revisão.'),
        mcq('q7', 'Por que registrar o porquê de uma decisão no repositório (README ou descrição da revisão)?', 'c', [
          'Porque o plano só funciona se houver texto explicativo no commit',
          'Para aumentar o tamanho do histórico e provar à gestão que a equipe trabalhou bastante em cada período',
          'Quem chega depois entende a razão e evita desfazer algo importante sem saber',
          'Porque a ferramenta exige comentários em todas as linhas do código'
        ], 'Documentar o motivo preserva o contexto. A ferramenta não depende de texto para planejar, volume de texto não é objetivo e comentário em todas as linhas não é exigência.'),
        fill('q8', 'Complete: a prática em que outra pessoa examina a mudança antes de entrar chama-se revisão por ___.', `tipo_de_revisao = "por ___"  # outra pessoa examina`, ['pares', 'par'], 'Revisão por pares é a prática de colegas revisarem as mudanças uns dos outros.')
      ]
    },
    {
      id: 'icb-46-praticando-com-seguranca-laboratorio-e-custos',
      title: 'Praticando com segurança: laboratório e custos',
      goal: 'Montar um laboratório seguro para praticar IaC: ambiente separado, limite de gasto, privilégio mínimo, dados fictícios e destruição ao final.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que praticar com cuidado',
            'IaC aplica mudanças de verdade. Um erro de digitação pode apagar um banco de dados ou criar dezenas de servidores caros, e um segredo salvo por descuido pode vazar. Por isso, quem está aprendendo precisa de um jeito seguro de praticar: o laboratório. Laboratório é um ambiente reservado a testes, onde errar não afeta usuários, dinheiro relevante nem dados de ninguém. Esta lição reúne as práticas que mantêm o aprendizado barato e seguro.'
          ),
          sl(
            'Ambiente separado da produção',
            'O laboratório deve ser separado da produção: em um provedor de nuvem, isso significa uma conta (ou projeto, ou assinatura, conforme o provedor) própria para testes, sem ligação com a de produção, como visto em «Ambientes: desenvolvimento, homologação e produção». Assim, um erro no laboratório não alcança sistemas reais. Dê nomes e etiquetas reconhecíveis aos recursos, como o prefixo lab- e uma etiqueta com o dono e a data, para achar e apagar sobras depois. Erro comum: testar na mesma conta de produção porque dá menos trabalho.'
          ),
          sl(
            'Limite de gasto, alertas e privilégio mínimo',
            'Configure um orçamento com limite de gasto e alertas em percentuais (por exemplo, avisar a 50% e a 80% do limite). O alerta é um aviso: não destrói recursos sozinho, então alguém precisa agir. Use também privilégio mínimo: a identidade usada no laboratório deve ter só as permissões necessárias, preferindo credenciais temporárias a chaves permanentes. Exemplo inseguro: usar sua credencial pessoal de administrador, de uso amplo. Correção: criar uma identidade própria do laboratório, com poucas permissões, proteção por autenticação em dois fatores e prazo de validade curto. Aponta-se para a conta de nuvem real só quando se tem certeza do que se faz; para conceitos de nuvem e controle de custos, veja o curso de Modelos de Nuvem.'
          ),
          sl(
            'Custo e destruir tudo ao final',
            'Recursos continuam cobrando enquanto existirem, mesmo sem uso. A conta de um laboratório é aproximadamente quantidade x preço por hora x horas ligado. O exemplo calcula isso com unidades fictícias, pois preços reais variam e não são afirmados aqui. Linha a linha: PRECO_HORA é o preço fictício por hora; RECURSOS diz quantas unidades de cada tipo existem; a primeira soma considera destruir depois de 3 horas; a segunda, o esquecimento por 30 dias (24 x 30 horas); a comparação com LIMITE mostra se o orçamento estouraria. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Regra de ouro: ao terminar, destruir tudo e conferir se sobrou algo pelas etiquetas.',
            `PRECO_HORA = 0.5
RECURSOS = {"servidor": 2, "banco": 1}
horas = 3
total = sum(q * PRECO_HORA * horas for q in RECURSOS.values())
print("custo se destruir apos 3h:", total)
esquecido = sum(q * PRECO_HORA * 24 * 30 for q in RECURSOS.values())
print("custo se esquecer por 30 dias:", esquecido)
LIMITE = 100
print("estoura limite:", esquecido > LIMITE)

# Saída real (unidades fictícias):
# custo se destruir apos 3h: 4.5
# custo se esquecer por 30 dias: 1080.0
# estoura limite: True`
          ),
          sl(
            'Dados e credenciais do laboratório',
            'No laboratório, nunca use dados pessoais reais: nem cópias de bases de clientes, nem e-mails ou documentos de pessoas verdadeiras. Crie dados fictícios (usuario@example.com, nomes genéricos), o que também respeita a privacidade e a LGPD em visão geral, sem substituir orientação jurídica. Quanto às credenciais, não as coloque em código nem em repositórios: use placeholders como <CHAVE-DE-ACESSO> e um arquivo .gitignore para impedir que arquivos sensíveis sejam versionados. Se o repositório for de estudo e público, o cuidado vale em dobro. Se um segredo vazar, revogue e troque.'
          ),
          sl(
            'Ferramentas locais e simuladores',
            'Nem tudo precisa de uma conta de nuvem. Muitas ferramentas oferecem validação e plano sem criar nada, e há simuladores e ambientes locais (como contêineres na sua máquina) para praticar sem custo. Simulações em Python, como as deste curso, ensinam a lógica sem tocar em recursos reais. Siga a escada: simular localmente, validar e ler o plano, só então aplicar em um laboratório isolado e com limite de gasto. A produção vem muito depois, com revisão por outra pessoa.'
          ),
          sl(
            'Checklist de laboratório seguro',
            'Antes de começar: conta ou projeto separado da produção; orçamento com limite e alertas; identidade própria com privilégio mínimo e credenciais temporárias; dados somente fictícios; nomes e etiquetas dos recursos com dono e data; repositório sem segredos. Durante: ler o plano antes de aplicar. Ao terminar: destruir tudo, conferir sobras e o gasto, e revogar credenciais que não serão mais usadas. Esse hábito vale também no trabalho: o mesmo cuidado protege a empresa. Confira a documentação da ferramenta e do provedor para os detalhes de cada passo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que o laboratório deve ficar em uma conta (ou projeto) separada da produção?', 'd', [
          'Para que os recursos do laboratório fiquem mais rápidos que os de produção.',
          'Para dispensar o uso de etiquetas e nomes reconhecíveis nos recursos.',
          'Para que o plano da ferramenta não precise ser lido antes de aplicar.',
          'Para que um erro de teste não consiga alterar nem apagar sistemas reais.'
        ], 'A separação limita o alcance dos erros. Ela não altera o desempenho dos recursos nem dispensa etiquetas ou a leitura do plano, que continuam sendo boas práticas.'),
        mcq('q2', 'No laboratório ficam 2 servidores que custam 0,5 unidade fictícia por hora cada um. Eles são esquecidos ligados por 10 horas. Qual é o custo, usando quantidade x preço por hora x horas?', 'b', [
          '5 unidades, pois 0,5 x 10 dá 5, sem contar a quantidade de servidores.',
          '10 unidades, pois 2 servidores x 0,5 x 10 horas dá 10 unidades.',
          '1 unidade, pois 2 x 0,5 dá 1, sem contar as horas ligadas.',
          '20 unidades, pois 2 x 10 dá 20, sem contar o preço por hora.'
        ], 'A fórmula multiplica os três fatores: 2 x 0,5 x 10 = 10. Cada alternativa errada omite um dos fatores (quantidade, horas ou preço).'),
        mcq('q3', 'O orçamento do laboratório tem limite de 100 unidades fictícias com alerta em 80%. O alerta dispara. O que isso significa?', 'a', [
          'Que o gasto chegou a 80 unidades e alguém precisa agir, pois o alerta só avisa.',
          'Que os recursos foram destruídos automaticamente para impedir o estouro do limite.',
          'Que o gasto já ultrapassou 100 unidades e a conta foi bloqueada.',
          'Que o alerta substitui a necessidade de destruir o laboratório ao final.'
        ], 'Alerta é aviso: 80% de 100 é 80 e a ação continua sendo humana. Ele não destrói nada sozinho, não indica estouro e não dispensa a destruição final.'),
        fill('q4', 'Complete o cálculo de custo do laboratório: quantidade x preço por hora x ___.', `custo = quantidade * preco_hora * ___`, ['horas'], 'O custo cresce com o tempo em que os recursos ficam ligados, por isso a fórmula multiplica pelas horas.'),
        mcq('q5', 'Uma pessoa vai praticar IaC e usa a credencial pessoal de administrador da conta da empresa. Qual é a alternativa mais segura?', 'c', [
          'Manter a credencial de administrador, mas guardá-la em um arquivo do repositório.',
          'Usar a credencial de administrador, porque ela evita erros de permissão.',
          'Criar uma identidade só do laboratório, com poucas permissões e credenciais temporárias.',
          'Compartilhar a credencial com colegas, para que a equipe pratique junta.'
        ], 'Privilégio mínimo e credenciais temporárias limitam o dano de um erro ou vazamento. Guardar a credencial no repositório, usar acesso total sem necessidade ou compartilhá-la ampliam o risco.'),
        mcq('q6', 'Na sexta-feira o laboratório foi concluído, mas ninguém destruiu os recursos. O que tende a acontecer e o que fazer?', 'b', [
          'Os recursos pararam de cobrar, pois sem uso o provedor não registra custo algum.',
          'Continuam cobrando; deve-se destruí-los e conferir as sobras pelas etiquetas.',
          'Os recursos são destruídos automaticamente ao fim da semana pelo provedor.',
          'Nada, porque recursos de laboratório não entram na fatura.'
        ], 'Recursos existentes geram custo mesmo ociosos, e o provedor não os apaga por conta própria. Destruir e conferir as etiquetas encerra a cobrança.'),
        mcq('q7', 'Para deixar o banco do laboratório mais realista, alguém propõe copiar a base de clientes de produção. Qual é a melhor decisão?', 'd', [
          'Copiar a base real, mas só durante a semana de teste.',
          'Copiar a base real e proteger com uma senha simples no laboratório.',
          'Copiar só os dados dos clientes que já autorizaram verbalmente o uso.',
          'Gerar dados fictícios, como usuario@example.com, e não copiar dados pessoais reais.'
        ], 'Dados pessoais reais não pertencem a um laboratório: dados fictícios dão realismo sem expor ninguém. Prazo curto, senha simples ou autorização verbal não tornam a cópia adequada (LGPD em visão geral, sem substituir orientação jurídica).'),
        fill('q8', 'Complete a verificação que compara o custo previsto com o orçamento.', `LIMITE = 100
if esquecido > ___:
    print("estoura limite")`, ['limite'], 'A comparação usa a variável LIMITE (a comparação do curso não diferencia maiúsculas de minúsculas): se o custo ultrapassa o orçamento, o aviso é impresso.')
      ]
    },
    {
      id: 'icb-41-mini-projeto-de-iac-simulado',
      title: 'Mini-projeto de IaC simulado',
      goal: 'Percorrer o ciclo completo de ponta a ponta de forma simulada: descrever, validar, planejar, aplicar, detectar deriva e corrigir, com Git real e simulação em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O projeto e as etapas',
            'Vamos juntar o que você aprendeu em um mini-projeto de uma loja fictícia, com uma rede e um servidor que depende dela. As etapas: 1) DESCREVER a infraestrutura em um arquivo, versionado no Git por meio de uma branch e de uma revisão; 2) VALIDAR a descrição; 3) PLANEJAR o que será criado; 4) APLICAR; 5) planejar de novo (deve estar vazio); 6) DETECTAR a deriva quando alguém muda por fora; 7) CORRIGIR. Nenhuma ferramenta real é usada: Git é real, o resto é simulação didática em Python puro, onde o conceito é o mesmo e a ferramenta real é muito mais complexa.'
          ),
          sl(
            'Passo 1: descrever e revisar com Git',
            'Comandos Git reais, executados em um diretório temporário. git init -b main cria o repositório; git config guarda uma identidade de teste (fictícia, só neste repositório); git add e git commit registram o arquivo; git switch -c cria e entra em uma branch para a mudança; git diff main mostra o que a branch muda; git merge --no-ff junta a branch na principal (representando a revisão aprovada); git log --format="%s" lista só as mensagens. Não há push nem conta externa. Os hashes foram escondidos.',
            `set -e
D=$(mktemp -d)
cd "$D"
git init -q -b main
git config user.name "Pessoa Teste"
git config user.email "teste@example.com"
git config core.autocrlf false
printf 'rede loja-rede faixa=10.0.0.0/24\\n' > infra.txt
git add infra.txt
git commit -q -m "feat: descreve a rede da loja"
git switch -q -c mudanca/servidor
printf 'servidor loja-app tamanho=pequeno\\n' >> infra.txt
git add infra.txt
git commit -q -m "feat: adiciona o servidor da loja"
git diff main --stat
git diff main | grep -v '^index'
git switch -q main
git merge -q --no-ff mudanca/servidor -m "revisado: adiciona o servidor"
git log --format="%s"`
          ),
          sl(
            'Saída real do Git',
            'A primeira parte é o resumo do diff (uma linha inserida) e o diff em si: a linha com o sinal + é o servidor adicionado, que é exatamente o que um revisor leria. Depois, o log mostra três mensagens: a junção revisada e os dois commits. (A linha de índice do diff foi omitida, pois contém hashes.) Repare como a mudança de infraestrutura fica pequena, legível e com autoria registrada.',
            ` infra.txt | 1 +
 1 file changed, 1 insertion(+)
diff --git a/infra.txt b/infra.txt
--- a/infra.txt
+++ b/infra.txt
@@ -1 +1,2 @@
 rede loja-rede faixa=10.0.0.0/24
+servidor loja-app tamanho=pequeno
revisado: adiciona o servidor
feat: adiciona o servidor da loja
feat: descreve a rede da loja`
          ),
          sl(
            'Passo 2: validar, planejar e aplicar',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. desejado é o que o código diz; real é o ambiente (começa vazio). validar() confere que todo recurso tem tipo e que a referência "rede" aponta para algo declarado. planejar() devolve a lista de ações: criar o que falta, alterar o que difere, apagar o que sobra; como o dicionário mantém a ordem, a rede vem antes do servidor que depende dela. aplicar() executa cada ação. No final, a deriva é provocada alterando real por fora, e o plano a detecta e a corrige. Os nomes e faixas são fictícios.',
            `# Mini-projeto simulado: descrever -> validar -> planejar -> aplicar -> deriva -> corrigir
desejado = {
    "rede-loja": {"tipo": "rede", "faixa": "10.0.0.0/24"},
    "servidor-loja": {"tipo": "servidor", "tamanho": "pequeno", "rede": "rede-loja"},
}
real = {}  # nada existe ainda


def validar(cfg):
    for nome, r in cfg.items():
        if "tipo" not in r:
            return False
        ref = r.get("rede")
        if ref is not None and ref not in cfg:
            return False
    return True


def planejar(desejado, real):
    acoes = []
    for nome in desejado:  # a rede vem antes do servidor que depende dela
        if nome not in real:
            acoes.append(("criar", nome))
        elif real[nome] != desejado[nome]:
            acoes.append(("alterar", nome))
    for nome in real:
        if nome not in desejado:
            acoes.append(("apagar", nome))
    return acoes


def aplicar(acoes, desejado, real):
    for acao, nome in acoes:
        if acao == "apagar":
            del real[nome]
        else:
            real[nome] = dict(desejado[nome])
        print("  ", acao, nome)


print("1) validar:", validar(desejado))
acoes = planejar(desejado, real)
print("2) plano:", acoes)
print("3) aplicar:")
aplicar(acoes, desejado, real)
print("4) plano de novo (deve ser vazio):", planejar(desejado, real))

real["servidor-loja"]["tamanho"] = "grande"  # alguém mudou no painel
print("5) deriva detectada:", planejar(desejado, real))
aplicar(planejar(desejado, real), desejado, real)
print("6) apos corrigir:", planejar(desejado, real))`
          ),
          sl(
            'Saída real da simulação',
            '1) a validação passa; 2) o plano manda criar a rede e depois o servidor (a dependência define a ordem); 3) a aplicação cria os dois; 4) um segundo plano sai vazio: o ambiente já é igual ao código (isso é a idempotência); 5) depois de alguém mudar o tamanho no painel, o plano aponta alterar o servidor: é a deriva; 6) reaplicar traz o ambiente de volta ao código e o plano fica vazio de novo.',
            `1) validar: True
2) plano: [('criar', 'rede-loja'), ('criar', 'servidor-loja')]
3) aplicar:
   criar rede-loja
   criar servidor-loja
4) plano de novo (deve ser vazio): []
5) deriva detectada: [('alterar', 'servidor-loja')]
   alterar servidor-loja
6) apos corrigir: []`
          ),
          sl(
            'Checklist e segurança do projeto',
            'Antes de considerar o projeto bem feito: o arquivo não tem senha, token nem dado pessoal real (apenas nomes fictícios); a mudança entrou por branch e revisão; o plano foi lido; o ambiente alvo estava correto; a deriva foi tratada decidindo entre mudar o código e reverter o ambiente; e tudo ficou registrado no histórico. Se algum item falhar, volte uma etapa. É esse laço (descrever, revisar, planejar, aplicar, verificar) que você leva para as ferramentas reais, nos próximos níveis.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a ordem correta das etapas do mini-projeto?', 'd', [
          'Aplicar, descrever, planejar, validar e detectar deriva, deixando a correção para o final do processo',
          'Planejar, aplicar, descrever, corrigir e validar',
          'Validar, aplicar, planejar, descrever e corrigir',
          'Descrever, validar, planejar, aplicar, detectar deriva e corrigir'
        ], 'Primeiro se descreve o desejado; depois valida-se, planeja-se e aplica-se; mais adiante a deriva é detectada e corrigida. As outras ordens colocam o plano ou a aplicação antes de existir descrição.'),
        mcq('q2', 'Por que o segundo plano, logo após aplicar, saiu vazio?', 'b', [
          'Porque a aplicação apagou o código depois de usá-lo',
          'Porque o real já é igual ao código',
          'Porque o plano só lista mudanças feitas por outras pessoas',
          'Porque a validação bloqueou o plano por segurança'
        ], 'Com estado real igual ao desejado, não há ações: é a idempotência. O código continua existindo, o plano compara desejado e real e a validação havia passado.'),
        mcq('q3', 'Na simulação, a rede é criada antes do servidor. Por quê?', 'a', [
          'O servidor depende da rede, e a dependência define a ordem de criação',
          'A ordem é alfabética, e "rede" vem antes de "servidor"',
          'Porque redes são mais baratas e a ferramenta cria primeiro o que custa menos',
          'Porque o servidor só pode existir depois de o plano ser apagado'
        ], 'Quando um recurso referencia outro, o referenciado precisa existir antes. Na simulação a ordem vem da sequência no dicionário, que reflete a dependência; alfabeto, preço e apagar o plano não são o motivo.'),
        fill('q4', 'Complete o comando Git que registra as mudanças preparadas com uma mensagem.', `git ___ -m "feat: descreve a rede da loja"`, ['commit'], 'git commit registra no histórico o que foi preparado com git add.'),
        mcq('q5', 'Depois que alguém aumentou o tamanho do servidor no painel, o plano mostra [("alterar", "servidor-loja")]. O que isso indica?', 'd', [
          'Um erro de sintaxe no código do servidor',
          'Que o servidor foi apagado e precisa ser criado de novo',
          'Que a rede deixou de existir e o servidor ficou sem conexão',
          'Deriva: o real difere do código, e o plano propõe reverter o ambiente ao desejado'
        ], 'Uma ação de alterar sem mudança no código revela diferença entre real e desejado, ou seja, deriva. Sintaxe, exclusão e rede não aparecem como alterar no servidor.'),
        mcq('q6', 'Por que usar uma branch e um merge revisado, em vez de comitar direto na principal?', 'b', [
          'Branches impedem que o arquivo seja lido por outras pessoas',
          'A mudança pode ser examinada antes de entrar na principal',
          'Commits diretos na principal não ficam registrados no histórico',
          'O merge apaga a branch e com ela todo o histórico das mudanças'
        ], 'A branch isola a mudança até a revisão. Ela não restringe leitura, commits diretos também são registrados e o merge preserva os commits.'),
        mcq('q7', 'Qual conteúdo não pode estar no arquivo infra.txt do mini-projeto?', 'c', [
          'O nome do recurso',
          'A faixa de rede de exemplo',
          'Senhas, tokens ou dados pessoais reais',
          'O tamanho do servidor'
        ], 'Segredos e dados pessoais reais nunca entram no código. Nomes, faixas de exemplo e tamanhos são configuração normal.'),
        fill('q8', 'Complete o comando que mostra as diferenças entre a branch atual e a main.', `git ___ main --stat`, ['diff'], 'git diff compara versões; --stat resume quantas linhas mudaram.')
      ]
    },
    {
      id: 'icb-42-glossario-e-proximos-passos',
      title: 'Glossário e próximos passos',
      goal: 'Revisar os conceitos do nível iniciante em um glossário e em um mapa conceitual, e saber em linhas gerais o que vem no nível seguinte.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O caminho até aqui',
            'Você aprendeu a descrever infraestrutura em código, guardá-la no Git, revisá-la, planejar antes de aplicar, separar ambientes, proteger segredos e dados e detectar deriva. O mapa abaixo resume a ideia central em uma linha.',
            `CÓDIGO (estado DESEJADO, no Git, revisado)
   |  validar + lint + verificações de segurança
   v
PLANO  = desejado  comparado com  real (atual)
   |  aprovação de uma pessoa
   v
APLICAR (pipeline, identidade de privilégio mínimo)
   |
   v
AMBIENTE (real)  --- alguém muda por fora? ---> DERIVA
   ^                                              |
   +------ detectar comparando e corrigir <-------+`
          ),
          sl(
            'Glossário A: conceitos centrais',
            'RECURSO: item de infraestrutura descrito no código (rede, servidor, banco). ESTADO DESEJADO: o que o código diz que deve existir. ESTADO ATUAL (real): o que existe de fato. PLANO: lista de mudanças calculada antes de aplicar. APLICAR: executar o plano para igualar o real ao desejado. IDEMPOTÊNCIA: aplicar de novo, sem mudar o código, não altera nada. MÓDULO: bloco reutilizável de código de infraestrutura. ESTADO (arquivo): memória da ferramenta sobre o que ela criou; é sensível.'
          ),
          sl(
            'Glossário B: operação e segurança',
            'PIPELINE: sequência automática validar, planejar, aprovar, aplicar. DERIVA: diferença entre código e real por mudança manual. PRIVILÉGIO MÍNIMO: só as permissões necessárias à tarefa. PAPEL e POLÍTICA: conjunto de permissões e regras de permitir/negar. SEGREDO: senha, token ou chave; nunca em código, repositório, variáveis versionadas ou estado; use cofre e credenciais temporárias; se vazar, revogar e trocar. TAGS: etiquetas de dono, custo e ambiente. PROTEÇÃO CONTRA EXCLUSÃO: trava contra destruir recursos críticos. BACKUP: cópia que precisa de ensaio de restauração. REVISÃO POR PARES: outra pessoa examina antes.'
          ),
          sl(
            'Simulação: consultando o glossário',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. glossario é um dicionário de termo para definição. consultar() baixa o termo para minúsculas (termo.lower()) e usa glossario.get com uma mensagem padrão quando o termo não existe. O laço consulta quatro termos, um deles ausente, e len() informa quantos termos existem. Serve para ver que um dicionário é a estrutura natural de muitas configurações de infraestrutura, só que aqui com textos.',
            `# Glossário do nível iniciante (consulta rápida)
glossario = {
    "recurso": "item de infraestrutura descrito no codigo (rede, servidor, banco)",
    "estado desejado": "o que o codigo diz que deve existir",
    "estado atual": "o que existe de fato no ambiente",
    "plano": "lista de mudancas calculada antes de aplicar",
    "aplicar": "executar o plano para tornar o atual igual ao desejado",
    "deriva": "diferenca entre o codigo e o que existe, por mudanca manual",
    "idempotencia": "aplicar de novo nao muda nada se ja esta certo",
    "modulo": "bloco reutilizavel de codigo de infraestrutura",
    "pipeline": "sequencia automatica de etapas: validar, planejar, aprovar, aplicar",
    "privilegio minimo": "dar so as permissoes necessarias para a tarefa",
}


def consultar(termo):
    return glossario.get(termo.lower(), "termo nao encontrado no glossario")


for t in ["plano", "deriva", "Privilegio minimo", "provider"]:
    print(t, "=>", consultar(t))
print("total de termos:", len(glossario))`
          ),
          sl(
            'Saída real',
            'Os três termos presentes foram encontrados (note que "Privilegio minimo" com maiúscula funcionou graças ao lower) e "provider" não está no glossário, então voltou a mensagem padrão: ele pertence ao próximo nível. O glossário tem dez termos.',
            `plano => lista de mudancas calculada antes de aplicar
deriva => diferenca entre o codigo e o que existe, por mudanca manual
Privilegio minimo => dar so as permissoes necessarias para a tarefa
provider => termo nao encontrado no glossario
total de termos: 10`
          ),
          sl(
            'O que vem no nível intermediário',
            'De modo geral, o próximo nível aprofunda o que você viu: organizar o código em módulos reutilizáveis e versionados; guardar o estado de forma remota, com bloqueio e controle de acesso; lidar com vários ambientes sem duplicar código; testar a infraestrutura; gerenciar dependências e integridade de módulos; usar políticas como código; e construir pipelines mais completos. Os detalhes e a sintaxe de cada ferramenta variam: sempre confira a documentação da ferramenta na versão em uso.'
          ),
          sl(
            'Hábitos para levar',
            '1) Escreva infraestrutura em código e revise por outra pessoa. 2) Leia o plano inteiro antes de aplicar. 3) Segredos e dados pessoais reais ficam fora do código e do estado. 4) Privilégio mínimo para pessoas e pipelines. 5) Proteja o que tem dados e ensaie a restauração. 6) Verifique a deriva e corrija pelo código. 7) Documente o porquê. Lembre: o que você aprendeu sobre privacidade e LGPD é uma visão geral e não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual par define corretamente "plano" e "aplicar"?', 'd', [
          'Plano é o arquivo de estado; aplicar é apagá-lo ao final',
          'Plano é um backup do ambiente feito antes de cada mudança; aplicar é restaurá-lo quando algo der errado',
          'Plano é o pipeline inteiro; aplicar é a etapa de validação',
          'Plano é a lista de mudanças calculada antes; aplicar é executá-la para igualar o ambiente ao código'
        ], 'Plano é a prévia das mudanças e aplicar é a execução dessa prévia. Estado, backup, pipeline e validação são outros conceitos.'),
        mcq('q2', 'O código diz "servidor médio", mas no ambiente alguém deixou o servidor grande pelo painel. Esse é o conceito de:', 'a', [
          'Deriva, a diferença entre código e real',
          'Idempotência, porque o servidor continuou funcionando',
          'Privilégio mínimo, porque só o servidor foi alterado',
          'Módulo, porque o servidor foi alterado de forma isolada'
        ], 'A diferença causada por mudança fora do código é deriva. Idempotência, privilégio mínimo e módulo tratam de outras ideias.'),
        mcq('q3', 'Um pipeline precisa aplicar mudanças. Qual configuração de acesso está alinhada ao privilégio mínimo?', 'a', [
          'Papel restrito ao necessário e credenciais temporárias',
          'A conta de administrador total da empresa, guardada nas variáveis do repositório',
          'A senha pessoal de quem criou o pipeline',
          'Nenhuma autenticação, pois o pipeline roda numa rede interna'
        ], 'Papel restrito e acesso temporário limitam o dano. As demais opções ampliam poder, expõem segredos ou removem a identidade.'),
        fill('q4', 'Complete: aplicar de novo, sem mudar o código, não altera nada; essa propriedade se chama ___.', `# aplicar duas vezes = mesmo resultado: ___`, ['idempotência', 'idempotencia'], 'Idempotência é a propriedade de o resultado repetido ser igual ao primeiro.'),
        mcq('q5', 'Descobriu-se que um token foi comitado por engano no repositório. Qual é a ação correta?', 'd', [
          'Apagar o arquivo em um novo commit e seguir normalmente',
          'Trocar o nome do repositório para que o token não seja encontrado',
          'Guardar o token em um arquivo de variáveis, também no repositório',
          'Revogar o token, criar outro e verificar nos registros se foi usado; só depois limpar o histórico'
        ], 'O histórico já expôs o valor, então a credencial deve ser invalidada. Apagar no commit seguinte, renomear ou mover o segredo dentro do repositório não resolvem.'),
        mcq('q6', 'O que é um módulo, no contexto de infraestrutura como código?', 'd', [
          'Um tipo de servidor com mais memória que os demais',
          'A etapa do pipeline em que se pede aprovação',
          'A cópia de segurança de um banco de dados',
          'Um bloco reutilizável de código de infraestrutura'
        ], 'Módulo é reutilização de código. Servidor, etapa de aprovação e backup são outros conceitos.'),
        mcq('q7', 'Qual afirmação sobre a LGPD, vista neste nível, está correta?', 'b', [
          'Basta ligar a criptografia dos recursos para a organização estar em conformidade com a lei e com normas de segurança',
          'É uma visão técnica geral: o código ajuda a impor controles, mas não substitui orientação jurídica',
          'Dados pessoais reais podem ficar no código, desde que o repositório seja privado',
          'O arquivo de estado é o lugar recomendado para guardar dados de clientes'
        ], 'O código impõe controles técnicos, mas a conformidade envolve mais e requer apoio jurídico. Criptografia sozinha não basta, dados pessoais reais não devem ir ao código ou ao estado.'),
        fill('q8', 'Complete: o estado ___ é o que o código diz que deve existir.', `# estado ___ = o que o codigo declara`, ['desejado'], 'O estado desejado é o descrito no código, comparado ao atual para formar o plano.')
      ]
    },
  ]
};

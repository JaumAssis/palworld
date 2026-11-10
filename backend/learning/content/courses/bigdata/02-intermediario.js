// Módulo "Intermediário" do curso de Big Data — parte A (lições 1 a 17): formatos colunares e com esquema,
// compressão, particionamento, small files, modelagem dimensional e NoSQL, SQL analítico, joins distribuídos,
// skew, MapReduce avançado e YARN. Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes).
// Todo dado dos exemplos é FICTÍCIO e gerado no próprio código; sistemas como Parquet real, Avro e Protobuf
// aparecem como ilustrativos (não executados), e os conceitos distribuídos são simulados em Python puro.
// Nenhuma versão, preço ou estatística de produto é afirmada. LGPD só em visão geral (não é aconselhamento jurídico).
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
  id: 'intermediario-bigdata',
  levelKey: 'intermediate',
  order: 2,
  title: 'Big Data Intermediário',
  subtitle: 'Formatos colunares, modelagem dimensional, SQL analítico, joins distribuídos, skew, MapReduce e agendamento de recursos',
  accent: '#f59e0b',
  lessons: [
    {
      id: 'bdi-01-parquet-e-orc-colunares',
      title: 'Parquet e ORC: arquivos colunares por dentro',
      goal: 'Entender como um arquivo colunar é organizado (row groups, column chunks, rodapé, estatísticas) e por que ele lê só o necessário.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'De volta ao colunar, agora em arquivo',
            'No iniciante você viu que o armazenamento por coluna favorece análises: uma consulta como "some o valor das vendas" precisa de UMA coluna, não da linha inteira. Só que isso era um conceito. Em um data lake o conceito vira ARQUIVO: Parquet e ORC são formatos de arquivo abertos, colunares, que guardam o esquema (nomes e tipos das colunas) dentro do próprio arquivo e aplicam compressão por coluna. Qualquer ferramenta de análise do ecossistema (Spark, Hive e outras) sabe lê-los, e é por isso que viraram o padrão para dados analíticos em lagos.'
          ),
          sl(
            'Anatomia: arquivo, row groups, column chunks',
            'Um arquivo colunar não guarda "todas as linhas da coluna A, depois todas da B" de uma vez só. Ele corta as linhas em blocos, os ROW GROUPS (por exemplo, milhares ou milhões de linhas cada). Dentro de cada row group, cada coluna vira um COLUMN CHUNK, um pedaço contíguo só daquela coluna naquelas linhas (por sua vez dividido em páginas, que são a unidade de compressão). No final do arquivo fica o RODAPÉ (footer) com o esquema e os metadados de cada chunk: onde começa, quantos bytes tem e suas estatísticas. Quem lê abre primeiro o rodapé, descobre onde está cada coisa e só então busca os pedaços que interessam.',
            `arquivo
 |- row group 0 (linhas 0..999)
 |    |- column chunk id
 |    |- column chunk regiao
 |    |- column chunk valor   <- min, max, contagem
 |- row group 1 (linhas 1000..1999)
 |    ...
 |- rodape: esquema + posição e estatísticas de cada chunk`
          ),
          sl(
            'Estatísticas por bloco e poda',
            'Para cada column chunk o rodapé guarda estatísticas simples: valor mínimo, valor máximo, quantidade de nulos. Numa consulta com filtro (valor > 380), o leitor compara 380 com o máximo de cada chunk: se o máximo do bloco é 300, é impossível haver linha que satisfaça o filtro ali, e o bloco inteiro é PULADO sem ser lido (isso é o predicate pushdown: empurrar o filtro para dentro da leitura do arquivo). Erro comum: achar que a poda funciona sempre. Ela só ajuda quando os valores estão minimamente agrupados (por exemplo, dados gravados em ordem de data). Se os valores estão espalhados ao acaso, todo bloco tem mínimo baixo e máximo alto e nada é pulado.'
          ),
          sl(
            'Tamanho do row group: trade-off',
            'Row groups pequenos geram mais metadados e chunks minúsculos, que comprimem mal e exigem muitas leituras; row groups muito grandes exigem muita memória para gravar e para ler, e dão poda menos fina (um bloco enorme quase sempre tem algum valor que passa no filtro). Os formatos trazem um tamanho padrão razoável (consulte a documentação do formato em uso) e o ajuste fino só vale depois de medir. Outro cuidado: formatos colunares são feitos para gravar uma vez e ler muitas; atualizar uma única linha exige reescrever o bloco, por isso eles não substituem um banco transacional.'
          ),
          sl(
            'Simulação em Python: poda e leitura só da coluna certa',
            'Esta é uma simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código gera 8000 vendas fictícias, divide em row groups de 1000 linhas, guarda mínimo e máximo de cada chunk e responde "soma de valor onde valor > 380" lendo só a coluna valor dos blocos que podem conter resposta. Os bytes são estimados com o tamanho do JSON de cada valor. Saída real da execução:',
            `import random, json
random.seed(7)
REGIOES = ["Norte", "Sul", "Leste", "Oeste"]
# 8000 vendas ficticias; o valor cresce com o id (dados chegam em ordem de tempo)
linhas = []
for i in range(8000):
    linhas.append({"id": i, "regiao": random.choice(REGIOES),
                   "produto": "P%02d" % random.randint(1, 20),
                   "valor": round(i * 0.05 + random.uniform(0, 5), 2),
                   "obs": "texto livre longo de observacao numero %d" % i})
COLS = ["id", "regiao", "produto", "valor", "obs"]
TAM_GRUPO = 1000

def tam(v):
    return len(json.dumps(v))

# layout por linha: para achar o valor, passa por TODOS os campos de TODAS as linhas
bytes_linha = sum(tam(l[c]) for l in linhas for c in COLS)

# layout colunar: row groups -> column chunks, com min/max por chunk
grupos = []
for ini in range(0, len(linhas), TAM_GRUPO):
    bloco = linhas[ini:ini + TAM_GRUPO]
    chunks = {}
    for c in COLS:
        vals = [l[c] for l in bloco]
        chunks[c] = {"vals": vals, "min": min(vals), "max": max(vals),
                     "bytes": sum(tam(v) for v in vals)}
    grupos.append(chunks)
print("row groups:", len(grupos))

# consulta: SELECT SUM(valor) WHERE valor > 380
LIM = 380
soma = 0.0
lidos = 0
bytes_lidos = 0
for g in grupos:
    if g["valor"]["max"] <= LIM:
        continue  # a estatistica diz: nada aqui serve, pula o bloco
    lidos += 1
    bytes_lidos += g["valor"]["bytes"]  # so a coluna valor e lida
    soma += sum(v for v in g["valor"]["vals"] if v > LIM)
print("blocos lidos:", lidos, "de", len(grupos))
print("bytes layout por linha (le tudo):", bytes_linha)
print("bytes colunar com poda:", bytes_lidos)
print("soma:", round(soma, 2))

# Saída real da execução:
# row groups: 8
# blocos lidos: 1 de 8
# bytes layout por linha (le tudo): 526876
# bytes colunar com poda: 5905
# soma: 174180.39`
          ),
          sl(
            'Parquet de verdade (ilustrativo) e cuidados',
            'Com a biblioteca pyarrow, gravar e ler com filtro e seleção de colunas tem esta cara (ilustrativo, NÃO executado aqui; a sintaxe muda entre versões, confira a documentação). Do ponto de vista de privacidade, ler só as colunas necessárias é também minimização de dados na prática: uma análise que não precisa de documento ou e-mail simplesmente não os lê. Colunas sensíveis podem ser mascaradas ou separadas em outro dataset com acesso restrito, e os formatos têm opções de criptografia de colunas, conforme a documentação do formato na versão em uso.',
            `import pyarrow.parquet as pq

# ilustrativo: nao executado aqui
tabela = pq.read_table(
    "vendas.parquet",
    columns=["regiao", "valor"],          # so estas colunas sao lidas
    filters=[("valor", ">", 380)],        # estatisticas podam row groups
)
print(tabela.num_rows)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Você vai ler um arquivo Parquet que está em um armazenamento remoto. O que o leitor faz primeiro?', 'd', [
          'Percorre o arquivo do primeiro byte ao último, decodificando linha por linha, até achar as colunas pedidas',
          'Descomprime as páginas das colunas na memória para só então decidir quais interessam à consulta',
          'Pergunta ao catálogo do lago qual coluna está em qual linha, pois o arquivo em si não guarda informação sobre seu conteúdo',
          'Lê o rodapé (footer) no fim do arquivo para saber o esquema e onde está cada column chunk'
        ], 'O rodapé guarda esquema e a posição e estatísticas de cada chunk, então ele é o ponto de partida. Varrer tudo ou descomprimir tudo anularia a vantagem do formato, e o arquivo guarda sim o próprio esquema.'),
        mcq('q2', 'Uma tabela tem 40 colunas e a consulta é SELECT SUM(valor) FROM vendas. O que um leitor colunar lê?', 'a', [
          'Os column chunks da coluna valor, em cada row group',
          'As 40 colunas dos row groups, porque a compressão exige descomprimir o bloco inteiro de cada vez',
          'A coluna valor e também a chave primária, que é obrigatória para ler formatos colunares',
          'O primeiro row group, já que a soma pode ser estimada a partir das estatísticas de mínimo e máximo'
        ], 'Cada coluna fica em chunks separados, então só os de valor são lidos. A compressão é por coluna, não obriga a ler as outras, não existe chave obrigatória, e mínimo e máximo não bastam para calcular uma soma exata.'),
        mcq('q3', 'Um row group tem, na coluna valor, mínimo 12 e máximo 90. A consulta filtra valor > 100. O que acontece com esse bloco?', 'c', [
          'É lido normalmente, porque só dá para decidir olhando linha por linha, e as estatísticas servem apenas para auditoria',
          'É lido, mas só a coluna valor, para confirmar o resultado antes de descartá-lo na etapa final da consulta',
          'É pulado: pelo máximo, nenhuma linha dele pode passar no filtro',
          'É relido em outra ordem, pois o mínimo 12 indica que o bloco está desordenado e precisa de reorganização'
        ], 'Se o máximo (90) não passa de 100, nenhuma linha do bloco satisfaz o filtro, então ele é descartado sem leitura. As estatísticas existem justamente para esta decisão, e a ordem interna do bloco não importa para ela.'),
        fill('q4', 'Complete com a estatística guardada por bloco que permite pular um bloco quando o filtro é valor > LIM.', `if g["valor"]["___"] <= LIM:
    continue  # nada neste bloco serve`, ['max', 'maximo', 'máximo'], 'Se o MÁXIMO do chunk não ultrapassa o limite, nenhuma linha do bloco passa no filtro valor > LIM e ele é pulado.'),
        mcq('q5', 'Uma equipe grava eventos em ordem aleatória de data e depois filtra por um intervalo estreito de datas, mas quase nenhum row group é pulado. Qual é a explicação mais provável?', 'b', [
          'O formato Parquet não suporta estatísticas para colunas de data, que são tratadas como texto e ignoradas pela poda',
          'Cada bloco mistura datas antigas e novas, então mínimo e máximo são amplos e o filtro não exclui blocos',
          'Os row groups são grandes demais para caber no cache do leitor, o que desliga a poda automaticamente',
          'O filtro por intervalo não usa estatísticas; filtros de igualdade exata (data = valor) conseguem podar blocos'
        ], 'A poda depende de os valores estarem agrupados: com datas misturadas, todo bloco tem um intervalo mínimo-máximo largo. Datas têm estatísticas normalmente, o tamanho do cache não desliga a poda e filtros de intervalo também usam mínimo e máximo.'),
        mcq('q6', 'Um sistema precisa atualizar o status de pedidos individuais centenas de vezes por segundo. Parquet é uma boa escolha para guardar isso?', 'd', [
          'Sim, porque a compressão por coluna torna cada atualização pontual mais barata que em um banco transacional',
          'Sim, porque o rodapé permite alterar um único valor no lugar sem tocar no restante do arquivo, sem custo adicional',
          'Só funciona se o arquivo for convertido para CSV antes de cada atualização e depois convertido de volta para Parquet',
          'Não é a melhor: atualizar uma linha exige reescrever blocos, e o formato é pensado para gravar uma vez e ler muito'
        ], 'Formatos colunares são otimizados para análise com leitura em massa; mudar linhas individuais obriga reescrever blocos. A compressão não ajuda atualizações pontuais e o rodapé não permite edição no lugar.'),
        mcq('q7', 'Uma análise de marketing só precisa de região e valor, mas a tabela também tem colunas com documento e e-mail de clientes. Qual benefício de privacidade o formato colunar traz aqui?', 'b', [
          'Os dados pessoais ficam anonimizados automaticamente, pois colunas separadas não identificam ninguém',
          'A consulta pode nem ler as colunas pessoais, apoiando a minimização, mas o controle de acesso continua necessário',
          'As colunas pessoais são criptografadas por padrão em arquivos Parquet, sem configuração adicional',
          'O controle de acesso se torna dispensável, já que as consultas não chegam às colunas que não foram pedidas'
        ], 'Ler só colunas necessárias reduz a exposição, mas quem puder ler o arquivo ainda poderá pedir as outras colunas: controle de acesso continua obrigatório, e criptografia ou anonimização não vêm automáticas do formato.'),
        fill('q8', 'Complete a hierarquia de um arquivo colunar com o nome do pedaço contíguo que guarda uma só coluna dentro de um row group.', `arquivo -> row group -> column ___ -> páginas`, ['chunk'], 'O column chunk é o pedaço de uma coluna dentro de um row group; dentro dele ficam as páginas.')
      ]
    },
    {
      id: 'bdi-02-avro-protobuf-e-evolucao-de-esquema',
      title: 'Avro, Protobuf e evolução de esquema',
      goal: 'Entender formatos por linha com esquema (Avro, Protobuf) e as regras que permitem mudar o esquema sem quebrar produtores e consumidores.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Formato por linha COM esquema',
            'CSV e JSON, que você já conhece, não impõem esquema: cada JSON repete os nomes dos campos e nada impede alguém de mandar "idade" como texto. Avro e Protobuf são formatos binários por LINHA (cada registro é gravado inteiro, ao contrário do colunar) que usam um ESQUEMA explícito: uma descrição dos campos, seus tipos e, no caso do Avro, valores padrão. Como o esquema é conhecido, os dados gravados não repetem nomes de campos: só os valores, em ordem. Resultado: registros menores, validação de tipos e um contrato claro entre quem escreve e quem lê. Por serem por linha, são ótimos para mensagens em fluxo (por exemplo em Kafka) e escrita de registros completos; para análise em colunas, Parquet e ORC são melhores.'
          ),
          sl(
            'Como é um esquema (ilustrativo)',
            'Um esquema Avro é um JSON que descreve os campos. Um esquema Protobuf é um arquivo .proto com números de campo. Os dois abaixo descrevem o mesmo evento fictício. Note o campo pais com valor padrão: ele será a peça central da evolução de esquema. Código ilustrativo, não executado aqui (a sintaxe e as ferramentas variam; confira a documentação).',
            `// Avro (JSON)
{"type": "record", "name": "Cliente", "fields": [
  {"name": "id",   "type": "int"},
  {"name": "nome", "type": "string"},
  {"name": "pais", "type": "string", "default": "BR"}
]}

// Protobuf (.proto)
message Cliente {
  int32  id   = 1;
  string nome = 2;
  string pais = 3;   // o NUMERO identifica o campo, nao o nome
}`
          ),
          sl(
            'Por que esquemas precisam evoluir',
            'Dados vivem mais que o código: hoje você tem id e nome, amanhã o negócio pede país. Só que existem produtores (quem grava) e consumidores (quem lê) em times e momentos diferentes, e é impossível atualizar todos ao mesmo tempo. Dados antigos continuam nos arquivos e no histórico de mensagens. Evolução de esquema é o conjunto de regras que permite mudar o esquema SEM quebrar quem ainda usa a versão anterior.'
          ),
          sl(
            'Compatibilidade para trás e para frente',
            'Compatibilidade PARA TRÁS (backward): um leitor com o esquema NOVO consegue ler dados gravados com o esquema ANTIGO. Exemplo: o leitor v2 encontra um dado v1 sem país e usa o valor padrão. Compatibilidade PARA FRENTE (forward): um leitor com o esquema ANTIGO consegue ler dados gravados com o esquema NOVO: ele simplesmente ignora o campo que não conhece. Regra prática: adicionar campo COM valor padrão é seguro nos dois sentidos; adicionar campo obrigatório sem padrão quebra a leitura de dados antigos; remover campo só é seguro se ele tinha padrão; mudar o tipo de um campo costuma quebrar. No Protobuf, nunca reaproveite o número de um campo removido.'
          ),
          sl(
            'Simulação: leitor e escritor com esquemas diferentes',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo (Avro de verdade também faz a resolução entre esquema do escritor e do leitor). O código grava só os valores na ordem do esquema e lê resolvendo as diferenças. Saída real:',
            `import json
# Esquema v1 (escritor antigo) e v2 (campo novo 'pais' com default)
V1 = [{"name": "id", "type": "int"}, {"name": "nome", "type": "string"}]
V2 = V1 + [{"name": "pais", "type": "string", "default": "BR"}]

def escrever(registro, esquema):
    # grava SO os valores, na ordem do esquema (o esquema e conhecido, nao viaja em cada registro)
    return json.dumps([registro[c["name"]] for c in esquema])

def ler(dado, esq_escritor, esq_leitor):
    vals = dict(zip([c["name"] for c in esq_escritor], json.loads(dado)))
    saida = {}
    for c in esq_leitor:
        if c["name"] in vals:
            saida[c["name"]] = vals[c["name"]]   # campo existe nos dois
        elif "default" in c:
            saida[c["name"]] = c["default"]      # leitor novo, dado antigo
        else:
            raise ValueError("campo sem default ausente: " + c["name"])
    return saida  # campos extras do escritor sao ignorados

antigo = escrever({"id": 1, "nome": "Ana Exemplo"}, V1)
novo = escrever({"id": 2, "nome": "Bia Exemplo", "pais": "PT"}, V2)
print("dado antigo:", antigo)
print("dado novo  :", novo)
print("leitor v2 le dado v1:", ler(antigo, V1, V2))
print("leitor v1 le dado v2:", ler(novo, V2, V1))
V3 = V1 + [{"name": "documento", "type": "string"}]  # campo novo SEM default
try:
    ler(antigo, V1, V3)
except ValueError as e:
    print("erro esperado:", e)

# Saída real da execução:
# dado antigo: [1, "Ana Exemplo"]
# dado novo  : [2, "Bia Exemplo", "PT"]
# leitor v2 le dado v1: {'id': 1, 'nome': 'Ana Exemplo', 'pais': 'BR'}
# leitor v1 le dado v2: {'id': 2, 'nome': 'Bia Exemplo'}
# erro esperado: campo sem default ausente: documento`
          ),
          sl(
            'Schema registry e governança',
            'Em plataformas com muitos times, os esquemas ficam em um registro central (schema registry): produtores registram o esquema, e o registro RECUSA versões que violem a regra de compatibilidade escolhida (para trás, para frente ou ambas). Assim a quebra é barrada antes de chegar à produção. Para dados pessoais, o esquema também é documentação: marcar quais campos são pessoais (nome, documento) ajuda a aplicar mascaramento, retenção e controle de acesso. E cuidado: não coloque dados pessoais desnecessários só porque "o campo existe no esquema"; cada campo novo é dado novo a proteger.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem de Avro e Protobuf sobre JSON para milhões de mensagens por dia?', 'd', [
          'Eles são legíveis diretamente em um editor comum, o que facilita muito a depuração em produção',
          'Eles guardam os dados por coluna, o que acelera consultas analíticas sobre alguns campos',
          'Eles dispensam qualquer contrato entre produtor e consumidor, pois cada mensagem se descreve sozinha',
          'O esquema é conhecido, então os registros não repetem nomes de campos e os tipos são validados'
        ], 'Com esquema conhecido só os valores são gravados e os tipos são checados. Eles são binários (não legíveis em editor), são por linha (não por coluna) e justamente EXIGEM contrato (o esquema).'),
        mcq('q2', 'Um leitor com o esquema novo (v2, com campo pais e padrão BR) lê um dado gravado com o esquema v1. Que tipo de compatibilidade isso exige?', 'a', [
          'Compatibilidade para trás: o leitor novo lê dado antigo usando o valor padrão do campo ausente',
          'Compatibilidade para frente: o leitor antigo ignora campos que não conhece e lê o dado novo',
          'Compatibilidade total entre formatos: só funciona se o dado for convertido para JSON antes da leitura',
          'Compatibilidade é irrelevante aqui, pois o leitor recebe o esquema do escritor junto com cada registro'
        ], 'Leitor novo + dado antigo é compatibilidade para trás. A situação inversa é a "para frente". Não há conversão obrigatória para JSON e não se pode contar com receber sempre o esquema do escritor.'),
        mcq('q3', 'Um time adiciona o campo obrigatório documento, sem valor padrão, ao esquema. Os arquivos antigos continuam armazenados. Qual é o problema?', 'a', [
          'O leitor novo não tem valor para preencher o campo ao ler dados antigos, e a leitura falha',
          'Os dados antigos são apagados automaticamente, porque o esquema novo substitui o antigo no armazenamento',
          'O leitor antigo deixa de ler dados novos, pois não aceita campos além dos que já conhecia',
          'Nada acontece, desde que o campo seja o último da lista, pois campos finais são opcionais'
        ], 'Sem padrão, o leitor novo não sabe o que colocar nos registros antigos, que não têm o campo. Dados antigos não são apagados, o leitor antigo ignora campos extras e a posição do campo não o torna opcional.'),
        fill('q4', 'Complete com o recurso do esquema que permite adicionar um campo novo sem quebrar a leitura de dados antigos.', `{"name": "pais", "type": "string", "___": "BR"}`, ['default', 'padrão', 'padrao'], 'O valor default (padrão) é usado pelo leitor quando o dado antigo não traz o campo.'),
        mcq('q5', 'Em um esquema Protobuf, o campo pais = 3 foi removido. Meses depois, alguém quer criar um campo novo "moeda". O que é mais seguro?', 'c', [
          'Reaproveitar o número 3, já que ninguém mais usa o campo removido e isso economiza espaço',
          'Reaproveitar o 3 mas mudar o nome do campo, porque o Protobuf identifica campos pelo nome',
          'Usar um número novo (por exemplo 4) e não reaproveitar o 3',
          'Renumerar os campos de 1 em diante para manter a sequência sem buracos no arquivo'
        ], 'O número identifica o campo no dado binário: dados antigos com o 3 seriam lidos como o campo novo, gerando valores errados. O nome não é o identificador e renumerar quebraria toda leitura existente.'),
        mcq('q6', 'Um schema registry está configurado para exigir compatibilidade para trás. Um produtor tenta registrar uma versão que muda o tipo de id de int para string. O que se espera?', 'b', [
          'O registro aceita, pois mudar tipo é compatível desde que o nome do campo seja o mesmo',
          'O registro recusa a versão, impedindo a quebra antes de chegar à produção',
          'O registro aceita e converte automaticamente os dados já gravados para o novo tipo',
          'O registro apaga a versão anterior para que só exista um esquema válido em cada momento'
        ], 'Mudar o tipo costuma quebrar a leitura de dados antigos, e a função do registro é barrar essas versões. Ele não converte dados já gravados nem apaga versões anteriores (elas são necessárias para ler o histórico).'),
        mcq('q7', 'Ao evoluir um esquema de eventos, um desenvolvedor propõe adicionar os campos cpf_completo e data_nascimento "para o futuro". Qual a melhor postura?', 'b', [
          'Adicionar, pois o custo de um campo extra em Avro é zero e dados a mais não prejudicam o projeto',
          'Adicionar só com finalidade definida: cada dado pessoal novo exige proteção e retenção',
          'Adicionar e depois anonimizar com hash simples, já que isso elimina a obrigação de proteger o campo',
          'Adicionar, mas sem documentar no esquema, para que menos pessoas saibam que o dado existe'
        ], 'Minimização e finalidade: coletar dado pessoal só com propósito claro. Hash simples é pseudonimização, não anonimização, e esconder a existência do dado piora a governança.'),
        fill('q8', 'Complete: um leitor com esquema ANTIGO que lê dados novos ignora os campos extras. Isso é compatibilidade para ___.', `# leitor antigo + dado novo  ==>  compatibilidade para ___`, ['frente', 'forward'], 'Leitor antigo lendo dado novo é compatibilidade para frente (forward).')
      ]
    },
    {
      id: 'bdi-03-compressao-e-codificacao',
      title: 'Compressão e codificação: dicionário, RLE, delta',
      goal: 'Entender como dados colunares ficam menores (dicionário, RLE, delta, compressão geral) e o trade-off entre CPU e espaço.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Menor também é mais rápido',
            'Em Big Data o gargalo costuma ser mover bytes: ler do disco, trafegar pela rede, guardar caro. Arquivo menor significa menos disco, menos rede e menos leitura. Existem duas famílias de técnicas e vale distingui-las. CODIFICAÇÃO é representar o dado de um jeito mais compacto aproveitando a estrutura dele (dicionário, RLE, delta). COMPRESSÃO GERAL (gzip, zlib e semelhantes) procura padrões repetidos nos bytes sem saber o que eles significam. Formatos como Parquet e ORC combinam as duas: primeiro codificam cada coluna, depois comprimem.'
          ),
          sl(
            'Dicionário e RLE',
            'CODIFICAÇÃO POR DICIONÁRIO: numa coluna com poucos valores distintos (país com BR, PT, AR), cria-se uma tabela {AR:0, BR:1, PT:2} e a coluna passa a guardar só os códigos pequenos, em vez do texto repetido milhões de vezes. Funciona bem quando há poucos valores distintos (baixa cardinalidade); com valores todos diferentes (como identificadores) o dicionário não ajuda. RLE (run-length encoding) troca uma sequência de valores repetidos por (valor, quantidade): AAAAAB vira (A,5),(B,1). RLE brilha quando valores iguais ficam juntos, por exemplo numa coluna ordenada. Erro comum: aplicar RLE em coluna desordenada, onde quase não há repetições seguidas.'
          ),
          sl(
            'Delta e compressão geral',
            'CODIFICAÇÃO DELTA guarda a diferença entre valores vizinhos em vez do valor completo. Timestamps que crescem de 60 em 60 segundos viram uma lista de números pequenos (60, 60, 61, 58...) que ocupam bem menos espaço que os valores inteiros de 10 dígitos. Serve para números que crescem de forma regular (datas, contadores, ids sequenciais). Já gzip e zlib não conhecem o dado: usam o algoritmo DEFLATE para substituir sequências de bytes repetidas por referências curtas. Eles funcionam em qualquer arquivo, mas tendem a render mais quando o dado já foi arrumado por uma codificação.'
          ),
          sl(
            'O trade-off CPU x espaço',
            'Comprimir não é de graça: gasta CPU para comprimir (na escrita) e para descomprimir (em cada leitura). Níveis mais altos de compressão tentam mais combinações e demoram mais, mas o ganho de espaço costuma ficar cada vez menor. A escolha depende do uso: dado quente, lido o tempo todo, pede compressão leve e rápida; dado frio e de arquivo morto, lido raramente, pede compressão forte. Também há o tema da divisão do arquivo: alguns formatos de compressão não permitem processar partes do arquivo em paralelo, o que atrapalha em sistemas distribuídos (consulte a documentação do formato em uso).'
          ),
          sl(
            'Medindo na prática',
            'Simulação didática em Python puro e biblioteca padrão (zlib e gzip são reais; o resto é uma versão simples das ideias): o código mostra dicionário, RLE, delta e compara níveis de zlib. Os tamanhos são determinísticos (sementes fixas); os tempos variam por máquina e por isso o código não imprime tempo. Saída real:',
            `import zlib, gzip, json, time, random
random.seed(1)
paises = ["BR"] * 70 + ["PT"] * 20 + ["AR"] * 10
col = [random.choice(paises) for _ in range(10000)]
print("bruto (JSON):", len(json.dumps(col)), "bytes")

# dicionario: cada valor distinto vira um codigo pequeno
dic = {v: i for i, v in enumerate(sorted(set(col)))}
cods = [dic[v] for v in col]
print("dicionario:", dic, "-> 1 byte por valor =", len(cods), "bytes")

# RLE: (valor, repeticoes) numa coluna ordenada
ordenada = sorted(col)
rle = []
for v in ordenada:
    if rle and rle[-1][0] == v:
        rle[-1][1] += 1
    else:
        rle.append([v, 1])
print("RLE da coluna ordenada:", rle)

# delta: guarda so a diferenca entre vizinhos (timestamps crescentes)
ts = [1700000000 + i * 60 + random.randint(0, 2) for i in range(10000)]
deltas = [ts[0]] + [ts[i] - ts[i - 1] for i in range(1, len(ts))]
print("timestamps JSON:", len(json.dumps(ts)), "| deltas JSON:", len(json.dumps(deltas)))
print("amostra deltas:", deltas[1:9])

# compressao generica e o trade-off CPU x espaco
dados = "\\n".join("%d;%s;%d" % (i, random.choice(paises), random.randint(0, 99))
                  for i in range(60000)).encode()
print("original:", len(dados), "bytes")
for nivel in (1, 6, 9):
    t = time.perf_counter()
    c = zlib.compress(dados, nivel)
    ms = round((time.perf_counter() - t) * 1000)
    print("zlib nivel", nivel, "->", len(c), "bytes (tempo varia por maquina)")
print("gzip padrao:", len(gzip.compress(dados)), "bytes")
print("volta identica?", zlib.decompress(c) == dados)

# Saída real da execução:
# bruto (JSON): 60000 bytes
# dicionario: {'AR': 0, 'BR': 1, 'PT': 2} -> 1 byte por valor = 10000 bytes
# RLE da coluna ordenada: [['AR', 963], ['BR', 7049], ['PT', 1988]]
# timestamps JSON: 120000 | deltas JSON: 40008
# amostra deltas: [60, 60, 61, 58, 62, 58, 60, 61]
# original: 702899 bytes
# zlib nivel 1 -> 262954 bytes (tempo varia por maquina)
# zlib nivel 6 -> 224964 bytes (tempo varia por maquina)
# zlib nivel 9 -> 225109 bytes (tempo varia por maquina)
# gzip padrao: 225121 bytes
# volta identica? True`
          ),
          sl(
            'Cuidados de segurança com compressão',
            'Dois pontos. Primeiro, compressão NÃO é criptografia: dado comprimido continua legível por qualquer um que tenha o descompressor. Para proteger, criptografe (em repouso e em trânsito). Segundo, a ordem importa: dados criptografados parecem aleatórios e quase não comprimem, então comprime-se ANTES de criptografar (com atenção a riscos específicos descritos na documentação de segurança do seu ambiente, quando um atacante controla parte do conteúdo). Fora isso, lembre que dados pessoais comprimidos nos arquivos continuam sujeitos às mesmas regras de retenção e acesso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'A coluna pais de 10 milhões de linhas tem só três valores: BR, PT e AR. Qual codificação reduz melhor o tamanho?', 'a', [
          'Dicionário, trocando cada texto repetido por um código pequeno',
          'Delta, guardando a diferença entre o valor de cada linha e o da linha anterior',
          'RLE sobre a coluna na ordem original, que agrupa os mesmos países em sequência',
          'Codificação não ajuda aqui, porque colunas de texto não podem ser codificadas'
        ], 'Poucos valores distintos (baixa cardinalidade) é o caso ideal para dicionário. Delta é para números que variam pouco entre vizinhos, RLE em ordem aleatória quase não acha repetições seguidas, e texto pode sim ser codificado.'),
        mcq('q2', 'Uma coluna de timestamps cresce aproximadamente de 60 em 60 segundos. Qual técnica tende a funcionar melhor?', 'c', [
          'Dicionário, pois cada timestamp se repete muitas vezes ao longo da coluna',
          'RLE, pois valores consecutivos são iguais entre si',
          'Delta: guardar as pequenas diferenças entre vizinhos, não os valores',
          'Criptografia, que reduz o tamanho ao embaralhar os dígitos'
        ], 'As diferenças (60, 61, 58...) são números pequenos que ocupam pouco espaço. Timestamps quase não se repetem (dicionário e RLE não ajudam) e criptografia não reduz tamanho.'),
        mcq('q3', 'Um engenheiro comprime com RLE uma coluna de status com valores misturados aleatoriamente (A, C, B, A, A, C). O que esperar?', 'b', [
          'Ganho máximo, porque RLE conta quantas vezes cada valor aparece na coluna toda, em ordem arbitrária',
          'Pouco ganho, ou até aumento: quase não há repetições seguidas para resumir',
          'A coluna é reordenada automaticamente pelo RLE antes de comprimir, o que preserva a ordem original das linhas',
          'Erro de execução, pois RLE só aceita colunas numéricas'
        ], 'RLE resume sequências IGUAIS CONSECUTIVAS; sem elas cada valor vira um par (valor, 1). Ele não conta globalmente, não reordena e aceita qualquer tipo.'),
        fill('q4', 'Complete o nome da técnica que troca "AAAAB" por (A,4),(B,1).', `# AAAAB  ->  (A,4),(B,1)   (técnica: ___)`, ['rle', 'run-length', 'run length', 'run-length encoding'], 'RLE (run-length encoding) substitui repetições seguidas por valor e quantidade.'),
        mcq('q5', 'Para um arquivo morto de logs, lido uma vez por ano, qual escolha de compressão faz mais sentido?', 'a', [
          'Compressão forte: a CPU extra é paga uma vez, o espaço economizado dura e a leitura é rara',
          'Sem compressão, porque a CPU gasta ao comprimir custa mais que o armazenamento',
          'Compressão mais leve possível, porque dado frio precisa ser lido com o menor tempo possível todos os dias',
          'Criptografia no lugar da compressão, pois ela também diminui o tamanho dos arquivos'
        ], 'Dado frio e raro: o custo de CPU se paga uma vez e o espaço economizado vale durante todo o armazenamento. Armazenamento de longo prazo raramente compensa abrir mão da compressão, e criptografia não reduz tamanho.'),
        mcq('q6', 'Na ordem correta de operações para um arquivo que será comprimido e criptografado, o que se faz?', 'd', [
          'Criptografar primeiro e comprimir depois, pois assim a compressão trabalha sobre dado já protegido',
          'Tanto faz a ordem, porque os dois processos produzem sempre exatamente o mesmo tamanho final',
          'Só comprimir, porque a compressão já garante a confidencialidade dos dados',
          'Comprimir primeiro e criptografar depois, pois dado criptografado parece aleatório e não comprime'
        ], 'Dado criptografado perde as repetições que a compressão explora, então comprime-se antes. A ordem importa para o tamanho, e compressão não oferece confidencialidade.'),
        mcq('q7', 'Na execução da simulação, o zlib no nível 9 gerou um arquivo praticamente igual ao do nível 6 (até um pouco maior). O que isso ilustra?', 'd', [
          'Que o nível 9 está com defeito, pois níveis maiores deveriam gerar arquivos menores',
          'Que a compressão deixa de ser reversível acima do nível 6, por isso o resultado não melhora',
          'Que o tamanho final depende do sistema operacional, e não do conteúdo dos dados',
          'Retornos decrescentes: acima de certo nível o ganho de espaço é mínimo'
        ], 'Aumentar o nível busca mais combinações, mas depois de certo ponto o ganho é pequeno enquanto o custo de CPU cresce. A compressão continua reversível (o código conferiu) e o conteúdo importa.'),
        fill('q8', 'Complete com o nome do algoritmo de compressão geral da biblioteca padrão usada no exemplo, que tem a função compress(dados, nivel).', `import zlib
c = ___.compress(dados, 6)`, ['zlib'], 'O módulo zlib da biblioteca padrão do Python oferece compress e decompress com níveis de 1 a 9.')
      ]
    },
    {
      id: 'bdi-04-particionamento-de-diretorios',
      title: 'Particionamento de diretórios e partition pruning',
      goal: 'Organizar arquivos em diretórios por chave (ano=/mes=), usar a poda de partições e escolher bem a chave para evitar partições demais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Particionar o lago em pastas',
            'No iniciante você viu particionamento como dividir dados entre máquinas. Aqui é a versão para armazenamento em lago: os arquivos são organizados em DIRETÓRIOS cujo nome carrega o valor de uma coluna, por exemplo vendas/ano=2024/mes=03/part-0.parquet. O valor de ano e mes não precisa estar dentro do arquivo: o caminho já o informa. Esse layout é lido por Hive, Spark e outras ferramentas, que entendem o padrão chave=valor e tratam os diretórios como colunas da tabela.',
            `vendas/
  ano=2023/
    mes=11/part-0.parquet
    mes=12/part-0.parquet
  ano=2024/
    mes=01/part-0.parquet
    mes=02/part-0.parquet`
          ),
          sl(
            'Partition pruning (poda de partições)',
            'Se a consulta filtra por ano=2024 e mes=3, o motor nem precisa abrir os diretórios dos outros meses: ele olha os NOMES dos diretórios, descarta os que não batem e lê só os restantes. Isso se chama partition pruning (poda de partições) e é a otimização mais barata e eficaz em lagos, pois evita até listar e abrir arquivos. Ela só funciona se o filtro da consulta usa a COLUNA de partição. Filtrar por uma coluna que não é chave de partição lê tudo. Erro comum: particionar por uma coluna que quase ninguém usa no WHERE.'
          ),
          sl(
            'Como escolher a chave',
            'A boa chave de partição reúne três propriedades: (1) aparece nos filtros das consultas mais comuns, (2) tem cardinalidade moderada, isto é, um número controlado de valores distintos (dias, meses, região, país) e (3) distribui os dados de forma razoavelmente equilibrada. Data é a chave clássica porque a maioria das análises filtra por período, e os dados novos entram em uma partição nova, sem mexer nas antigas. Evite chaves de cardinalidade alta, como id de cliente ou e-mail: criariam milhares ou milhões de diretórios minúsculos.'
          ),
          sl(
            'Excesso de partições',
            'Partições demais é um erro clássico. Cada partição é um diretório com pelo menos um arquivo: milhares de partições com poucos dados significam muitos arquivos pequenos (tema da próxima lição), listagem lenta e metadados enormes. Regra de bolso didática: cada partição deve conter dados suficientes para justificar um arquivo de bom tamanho. Se a chave ideal tem cardinalidade alta, prefira outra estratégia (por exemplo, particionar por dia e organizar internamente por cliente, ou usar bucketing, quando a ferramenta suportar). Um segundo risco é a privacidade: o valor da partição vira NOME DE DIRETÓRIO, que aparece em listagens e logs. Nunca particione por documento, e-mail ou outro dado pessoal.'
          ),
          sl(
            'Simulação: podando diretórios ano=/mes=',
            'O código cria em um diretório temporário 24 arquivos (2 anos x 12 meses, 500 vendas fictícias cada) e compara três consultas: sem filtro, filtro por ano e filtro por ano e mês. Cada consulta conta quantos arquivos precisou abrir. A parte final calcula quantas partições criaria a chave id_cliente. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Saída real:',
            `import os, tempfile, random
random.seed(3)
raiz = tempfile.mkdtemp()
# grava vendas ficticias em diretorios ano=/mes=
total = 0
for ano in (2023, 2024):
    for mes in range(1, 13):
        d = os.path.join(raiz, "ano=%d" % ano, "mes=%02d" % mes)
        os.makedirs(d)
        with open(os.path.join(d, "part-0.csv"), "w") as f:
            for _ in range(500):
                f.write("%d;%.2f\\n" % (random.randint(1, 9999), random.uniform(5, 300)))
                total += 1
print("linhas gravadas:", total)

def consulta(raiz, ano=None, mes=None):
    lidos = 0
    linhas = 0
    for dano in sorted(os.listdir(raiz)):
        a = int(dano.split("=")[1])
        if ano is not None and a != ano:
            continue  # poda de particao
        for dmes in sorted(os.listdir(os.path.join(raiz, dano))):
            m = int(dmes.split("=")[1])
            if mes is not None and m != mes:
                continue  # poda de particao
            with open(os.path.join(raiz, dano, dmes, "part-0.csv")) as f:
                linhas += sum(1 for _ in f)
            lidos += 1
    return lidos, linhas

print("sem filtro      (arquivos, linhas):", consulta(raiz))
print("ano=2024        (arquivos, linhas):", consulta(raiz, 2024))
print("ano=2024 mes=3  (arquivos, linhas):", consulta(raiz, 2024, 3))

# escolha ruim de chave: id de cliente com milhares de valores distintos
ids = {random.randint(1, 5000) for _ in range(20000)}
print("particionar por id_cliente criaria", len(ids), "diretorios para 20000 linhas")
print("particionar por mes criaria 12 diretorios")

# Saída real da execução:
# linhas gravadas: 12000
# sem filtro      (arquivos, linhas): (24, 12000)
# ano=2024        (arquivos, linhas): (12, 6000)
# ano=2024 mes=3  (arquivos, linhas): (1, 500)
# particionar por id_cliente criaria 4907 diretorios para 20000 linhas
# particionar por mes criaria 12 diretorios`
          ),
          sl(
            'Resumo e armadilhas',
            'Particionar bem: escolha a chave pelos filtros reais, mantenha cardinalidade moderada, filtre sempre pela coluna de partição, e não deixe os dados da chave em formatos diferentes (mes=3 e mes=03 viram partições diferentes!). Particionar mal: alta cardinalidade, chave que ninguém filtra, ou dados muito desiguais (uma partição com 90% dos dados continua lenta). Mudar a chave depois significa reescrever o dataset inteiro, então valide com as consultas antes de decidir. E lembre: particionar não é indexar; ele apenas permite pular pastas inteiras.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em vendas/ano=2024/mes=03/part-0.parquet, de onde o motor tira o valor de mes para a consulta?', 'b', [
          'De uma coluna mes obrigatoriamente repetida dentro de cada linha do arquivo Parquet',
          'Do nome do diretório, que informa o valor da coluna de partição',
          'De um índice central em banco de dados, que o motor precisa consultar antes de abrir os arquivos',
          'Da data de modificação do arquivo no sistema de arquivos, comparada com o calendário'
        ], 'O padrão chave=valor faz o caminho carregar o valor da coluna. Não é obrigatório repetir a coluna no arquivo, não há índice central exigido e a data de modificação não é a data do negócio.'),
        mcq('q2', 'A consulta SELECT SUM(valor) FROM vendas WHERE ano = 2024 AND mes = 3 roda sobre um lago particionado por ano e mes. O que o motor faz?', 'a', [
          'Lê só o diretório ano=2024/mes=03, descartando os demais pelos nomes',
          'Lê os diretórios e filtra linha por linha, porque a poda só existe em bancos relacionais',
          'Lê o diretório ano=2024 inteiro, já que mes é ignorado na poda de partições',
          'Lê o primeiro arquivo de cada diretório, para estimar a soma'
        ], 'Partition pruning usa os nomes de diretório para descartar o que não casa com o filtro. A poda existe em lagos, usa todas as colunas de partição presentes no filtro e não faz estimativas.'),
        mcq('q3', 'Uma tabela é particionada por mes, mas as consultas filtram por regiao. O que acontece?', 'a', [
          'Não há poda por regiao: o motor precisa ler as partições de cada mês',
          'A poda funciona do mesmo jeito, porque o motor deduz a partição pela região automaticamente',
          'A consulta falha com erro, pois só é permitido filtrar pela coluna de partição',
          'O motor reparticiona a tabela por regiao em tempo de consulta e guarda o resultado'
        ], 'A poda só ocorre quando o filtro usa a coluna de partição; filtros por outras colunas leem tudo (a menos de estatísticas dentro dos arquivos). Não há erro nem reparticionamento automático.'),
        fill('q4', 'Complete com o nome da técnica que descarta diretórios inteiros pelos seus nomes, sem abri-los (duas palavras em inglês: partition ___).', `# diretorios ano=2023 descartados pelo nome: partition ___`, ['pruning', 'prune'], 'Partition pruning é a poda de partições a partir dos valores nos nomes de diretório.'),
        mcq('q5', 'Uma equipe propõe particionar a tabela de eventos por id_cliente (cerca de 5 mil clientes distintos, poucos eventos cada). Qual é o principal problema?', 'a', [
          'Milhares de diretórios minúsculos: muitos arquivos pequenos, listagem lenta e pouca poda',
          'O sistema de arquivos recusa nomes de diretório com números, o que impede criar as partições',
          'Cada id exige uma senha própria, o que torna a leitura impossível para as ferramentas de análise',
          'A consulta por id deixa de funcionar, pois o valor está no nome do diretório e não nos dados'
        ], 'Cardinalidade alta gera partições demais e arquivos pequenos. Números em nomes são aceitos, não há senha por diretório e a consulta funcionaria (apenas ineficientemente em escala).'),
        mcq('q6', 'Alguém sugere particionar por cpf_cliente para acelerar buscas individuais. Qual a objeção mais forte além do excesso de partições?', 'c', [
          'CPF tem formato com pontos e traço, e diretórios não aceitam esses caracteres na maioria dos sistemas',
          'CPF é número demais para ordenar, e a ordenação é obrigatória para particionar',
          'O valor do CPF viraria nome de diretório, aparecendo em listagens e logs, expondo dado pessoal',
          'Não há objeção, pois nomes de diretório não são considerados dados e não precisam de proteção'
        ], 'O valor da partição fica visível no caminho, que é exposto em listagens e logs: dado pessoal nunca deve ir para nome de diretório. Nomes de diretório podem ter pontos e traços, não há ordenação obrigatória e nomes de diretório podem sim conter dado pessoal.'),
        mcq('q7', 'Os diretórios mes=3 e mes=03 aparecem no mesmo dataset, escritos por jobs diferentes. Qual é o risco?', 'a', [
          'Serem tratadas como partições distintas, causando dados duplicados ou perdidos',
          'Não há risco, pois 3 e 03 são o mesmo número e o motor os une automaticamente em uma partição só',
          'O sistema apaga um dos diretórios por segurança, preservando o de nome mais curto',
          'Só afeta a estética das listagens e não muda o resultado das consultas'
        ], 'Como o valor vem do texto do diretório, formatos diferentes causam partições separadas e comportamentos inconsistentes; padronize o formato na escrita. Nada é unido ou apagado automaticamente e o efeito não é só estético.'),
        fill('q8', 'Complete o caminho de diretório no padrão chave=valor para a partição do mês de março de 2024.', `vendas/ano=2024/___=03/part-0.parquet`, ['mes', 'mês'], 'O nome da coluna de partição é mes, formando o diretório mes=03 dentro de ano=2024.')
      ]
    },
    {
      id: 'bdi-05-small-files-e-compactacao',
      title: 'O problema dos small files e a compactação',
      goal: 'Entender por que muitos arquivos pequenos prejudicam lagos e sistemas distribuídos e como a compactação resolve.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que são small files',
            'Small files são arquivos MUITO menores que o tamanho de bloco ideal do sistema (em sistemas como HDFS ou armazenamento de objetos, o ideal costuma ser da ordem de dezenas a centenas de megabytes, conforme a documentação do sistema em uso). Eles aparecem com naturalidade: um pipeline em fluxo que grava a cada minuto, partições demais, jobs com muitas tarefas que gravam um arquivo cada. Cada arquivo carrega custos FIXOS, independentes do tamanho dele, e quando os dados são pequenos esses custos dominam.'
          ),
          sl(
            'Por que prejudicam',
            'Três custos. (1) Metadados: no HDFS, o NameNode guarda na memória informações de cada arquivo e bloco; milhões de arquivinhos esgotam essa memória. Em armazenamento de objetos, listar milhares de objetos é lento. (2) Abertura e tarefas: ler um arquivo exige abrir, buscar o rodapé, planejar; muitos arquivos pequenos viram muitas tarefas minúsculas cujo custo de agendamento supera o trabalho útil. (3) Compressão e poda piores: blocos pequenos comprimem mal e as estatísticas por bloco ficam pouco úteis. O efeito: consultas lentas em um lago onde os dados "estão todos lá".'
          ),
          sl(
            'Compactação (compaction)',
            'A solução é COMPACTAR: reescrever muitos arquivos pequenos como poucos arquivos grandes, com o mesmo conteúdo. Pode ser um job periódico (por exemplo, à noite, junte os arquivos de cada partição do dia), ou um recurso do formato de tabela (Delta Lake, Iceberg e Hudi têm operações de compactação, conforme a documentação do produto em uso). Cuidados: durante a compactação leitores podem estar usando os arquivos antigos, então a troca deve ser atômica (os formatos de tabela modernos fazem isso com um registro de versões) e os arquivos antigos só podem ser removidos depois. Erro comum: compactar com tamanho-alvo errado, grande demais para a memória ou pequeno demais para resolver o problema.'
          ),
          sl(
            'Prevenir é melhor que compactar',
            'Antes de compactar, reduza a causa: grave em lotes maiores (acumule antes de escrever), reduza o número de partições, controle o paralelismo de escrita (menos tarefas de escrita, menos arquivos) e escolha o tamanho do lote de streaming pensando no equilíbrio entre latência (dado rápido) e quantidade de arquivos (dado organizado). Compactar tem custo: leitura e escrita de todos os dados. Por isso o ideal é compactar só as partições recentes que ainda recebem arquivos pequenos, não o histórico inteiro todo dia.'
          ),
          sl(
            'Simulação: 1500 arquivos viram 3',
            'O código cria 1500 arquivos de 20 linhas (30000 linhas no total), depois os junta em arquivos de cerca de 10000 linhas e lê as duas pastas, medindo o tempo. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O tempo VARIA por máquina e o sistema de arquivos local é muito mais rápido que um sistema distribuído: use só para ver que a razão é grande, nunca como número geral. Saída real desta execução:',
            `import os, tempfile, time, random
random.seed(5)
raiz = tempfile.mkdtemp()
N_ARQ, LINHAS = 1500, 20  # 30000 linhas espalhadas em 1500 arquivinhos
for i in range(N_ARQ):
    with open(os.path.join(raiz, "p%05d.csv" % i), "w") as f:
        for _ in range(LINHAS):
            f.write("%d;%.2f\\n" % (random.randint(1, 999), random.uniform(1, 99)))

def ler_pasta(pasta):
    t = time.perf_counter()
    n = 0
    arqs = 0
    for nome in sorted(os.listdir(pasta)):
        with open(os.path.join(pasta, nome)) as f:
            n += sum(1 for _ in f)
        arqs += 1
    return arqs, n, time.perf_counter() - t

a, n, t_peq = ler_pasta(raiz)
print("antes:", a, "arquivos,", n, "linhas")

# compactacao: junta arquivos pequenos em poucos arquivos maiores
destino = tempfile.mkdtemp()
ALVO = 10000  # linhas por arquivo compactado
buf = []
k = 0
for nome in sorted(os.listdir(raiz)):
    with open(os.path.join(raiz, nome)) as f:
        buf.extend(f.readlines())
    if len(buf) >= ALVO:
        with open(os.path.join(destino, "c%03d.csv" % k), "w") as g:
            g.writelines(buf)
        k += 1
        buf = []
if buf:
    with open(os.path.join(destino, "c%03d.csv" % k), "w") as g:
        g.writelines(buf)

a2, n2, t_gr = ler_pasta(destino)
print("depois:", a2, "arquivos,", n2, "linhas")
print("mesmas linhas?", n == n2)
print("tempo relativo (varia por maquina): pequenos/compactado =", round(t_peq / t_gr, 1), "x")

# Saída real da execução:
# antes: 1500 arquivos, 30000 linhas
# depois: 3 arquivos, 30000 linhas
# mesmas linhas? True
# tempo relativo (varia por maquina): pequenos/compactado = 125.6 x`
          ),
          sl(
            'Governança: compactação e eliminação de dados',
            'A compactação é uma oportunidade e um risco para a privacidade. Oportunidade: ao reescrever arquivos você pode aplicar, ao mesmo tempo, regras de retenção (não copiar para o arquivo novo linhas vencidas) e eliminação de dados de pessoas que pediram exclusão. Risco: cópias antigas ficam acessíveis até serem apagadas de fato, e versões históricas de tabelas (time travel) podem manter o dado removido. Por isso, defina o prazo de limpeza das versões antigas e inclua a compactação no plano de eliminação de dados, em consulta ao jurídico sobre prazos e obrigações.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um pipeline em streaming grava um arquivo a cada minuto em cada partição de hora. Ao fim do mês há dezenas de milhares de arquivos de poucos kilobytes. Qual é o sintoma típico?', 'a', [
          'Consultas lentas, pois há muitos arquivos para abrir e planejar, e muitas tarefas minúsculas',
          'Arquivos corrompidos, porque gravar com frequência altera o formato interno dos dados já gravados',
          'Falta de espaço em disco, pois cada arquivo pequeno ocupa sempre exatamente o mesmo espaço que um grande',
          'Perda de dados, pois o sistema só aceita um arquivo por partição e descarta os demais'
        ], 'O custo fixo por arquivo (abrir, planejar, tarefa) domina quando os dados são pequenos. Gravar muitos arquivos não corrompe nada, ocupa espaço proporcional ao conteúdo e não há limite de um arquivo por partição.'),
        mcq('q2', 'No HDFS, qual recurso do sistema é mais pressionado por milhões de arquivos pequenos?', 'd', [
          'A velocidade da rede entre DataNodes, que passa a transmitir um dado diferente para cada arquivo',
          'O limite de usuários simultâneos, que cai conforme o número de arquivos cresce',
          'O espaço de disco, que fica ocupado por completo mesmo sem dados novos',
          'A memória do NameNode, que guarda metadados de cada arquivo e bloco'
        ], 'O NameNode mantém metadados na memória, e cada arquivo e bloco consome parte dela. Rede, número de usuários e espaço bruto não crescem por causa da contagem de arquivos.'),
        mcq('q3', 'O que faz a compactação de um dataset?', 'c', [
          'Remove as linhas duplicadas e as inválidas, alterando o conteúdo lógico dos dados armazenados',
          'Cria cópias adicionais de cada arquivo em outras máquinas para aumentar a tolerância a falhas',
          'Reescreve muitos arquivos pequenos como poucos grandes, mantendo o mesmo conteúdo lógico',
          'Troca o formato dos arquivos para texto simples para facilitar a leitura humana'
        ], 'Compactar é reescrever mantendo o conteúdo. Limpeza de duplicados é outro processo, replicação é outro mecanismo e converter para texto não é objetivo da compactação.'),
        fill('q4', 'Complete com o termo (em inglês) usado para juntar muitos arquivos pequenos em poucos grandes.', `# juntar arquivos pequenos em grandes: ___ (compactação)`, ['compaction', 'compactação', 'compactacao'], 'Compaction (compactação) é a reescrita de muitos arquivos pequenos em poucos arquivos maiores.'),
        mcq('q5', 'Uma equipe compacta toda a tabela de 5 anos todos os dias, mas só a última hora recebe arquivos novos. Qual é o problema?', 'a', [
          'Desperdício: reescreve todo o histórico, mas só as partições recentes têm arquivos pequenos',
          'A compactação do histórico corrompe os dados antigos, porque arquivos velhos não podem ser reescritos',
          'Não há problema, pois compactar é uma operação gratuita que não consome CPU nem leitura',
          'A tabela deixa de aceitar novas gravações enquanto contiver mais de um ano de dados'
        ], 'Compactar custa leitura e escrita de tudo que toca; o histórico já está em bom tamanho. Reescrever não corrompe, não é gratuito e não há bloqueio por idade da tabela.'),
        mcq('q6', 'Além de compactar, qual medida PREVINE a criação de small files na origem?', 'c', [
          'Aumentar o número de tarefas de escrita para que cada uma grave ainda menos dados',
          'Particionar por um identificador de alta cardinalidade, espalhando bem os dados',
          'Gravar em lotes maiores e reduzir o número de partições e de tarefas de escrita',
          'Desativar a compressão, pois ela é a causa de arquivos pequenos'
        ], 'Menos partições e tarefas e lotes maiores resultam em arquivos maiores. Mais tarefas ou alta cardinalidade multiplicam arquivos, e a compressão reduz tamanho dos dados sem causar a fragmentação.'),
        mcq('q7', 'Durante a compactação, um analista está consultando os arquivos antigos. Qual cuidado é essencial?', 'd', [
          'Apagar os arquivos antigos imediatamente, pois manter duas cópias viola a regra de consistência',
          'Pausar as consultas do lago por horas, pois não há outro jeito de compactar com segurança',
          'Renomear os arquivos antigos para que o analista perceba que mudaram',
          'Trocar os arquivos de forma atômica e só apagar os antigos depois que ninguém mais os use'
        ], 'Leitores em andamento precisam continuar enxergando uma visão consistente; formatos de tabela modernos usam registro de versões para trocar atomicamente. Apagar na hora quebra quem lê, e pausar tudo não é necessário.'),
        fill('q8', 'Complete com o nome do cuidado de privacidade: ao reescrever, não copie as linhas ___ pela política de retenção.', `# na compactacao, nao copiar as linhas ___ pela retencao`, ['vencidas', 'expiradas', 'vencido', 'expirado', 'vencidos'], 'Linhas vencidas (expiradas) pela política de retenção podem ser descartadas durante a reescrita, ajudando a eliminação de dados.')
      ]
    },
    {
      id: 'bdi-06-modelagem-dimensional-fato-e-dimensao',
      title: 'Modelagem dimensional: fato e dimensão',
      goal: 'Entender as tabelas fato e dimensão, a ideia de medidas e contexto, e como uma pergunta de negócio vira um join com agregação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Modelar para analisar',
            'Bancos transacionais (OLTP) são modelados para gravar com consistência: muitas tabelas pequenas e normalizadas, sem repetir informação. Um data warehouse (OLAP) tem outro objetivo: responder perguntas de negócio rápido ("quanto vendemos por categoria e por estado em cada mês?"). A MODELAGEM DIMENSIONAL, popularizada por Ralph Kimball, organiza os dados em um desenho simples de entender e rápido de consultar, em torno de dois tipos de tabela: FATO e DIMENSÃO.'
          ),
          sl(
            'Tabela fato',
            'A tabela FATO registra eventos de negócio que se pode medir: cada linha é uma venda, um clique, um pagamento. Contém (1) MEDIDAS, valores numéricos que se somam ou calculam (quantidade, valor) e (2) chaves que apontam para as dimensões (qual produto, qual loja, qual data). A fato costuma ser a maior tabela do warehouse, com milhões ou bilhões de linhas, e cresce sempre (eventos novos acontecem). Dica: se a coluna é algo que faz sentido somar ou tirar média, é provavelmente uma medida.'
          ),
          sl(
            'Tabela dimensão',
            'A tabela DIMENSÃO descreve o CONTEXTO do evento, as perguntas "quem, o que, onde, quando": produto (nome, categoria), loja (cidade, estado), cliente, data. Tem poucas linhas comparadas à fato e muitas colunas descritivas (atributos), que viram os filtros e agrupamentos das consultas: "por categoria", "por estado". Erro comum: guardar na fato o texto do nome do produto em vez da chave: gasta espaço, e se o nome mudar é preciso reescrever milhões de linhas. Atributos descritivos moram na dimensão.'
          ),
          sl(
            'Da pergunta de negócio ao SQL',
            'O padrão de consulta dimensional é sempre o mesmo: junte a fato com as dimensões necessárias (JOIN), filtre por atributos das dimensões (WHERE) e agregue as medidas (SUM, COUNT) agrupando por atributos (GROUP BY). Para "receita por categoria e estado": fato JOIN dim_produto JOIN dim_loja, GROUP BY categoria, estado, SUM(valor). Como cada join segue uma chave simples da fato para a dimensão, o desenho é fácil para analistas e o otimizador entende bem.'
          ),
          sl(
            'Executando no SQLite',
            'O código cria duas dimensões pequenas e uma fato com seis vendas fictícias, e responde a pergunta de negócio com dois JOINs e GROUP BY. Note que produto_sk e loja_sk na fato são só números; os textos estão nas dimensões. Saída real da execução:',
            `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE dim_produto (produto_sk INTEGER PRIMARY KEY, nome TEXT, categoria TEXT);
CREATE TABLE dim_loja    (loja_sk INTEGER PRIMARY KEY, cidade TEXT, estado TEXT);
CREATE TABLE fato_venda  (produto_sk INTEGER, loja_sk INTEGER, data TEXT,
                          quantidade INTEGER, valor REAL);
INSERT INTO dim_produto VALUES (1,'Caneta','Papelaria'),(2,'Caderno','Papelaria'),(3,'Mouse','Informatica');
INSERT INTO dim_loja VALUES (1,'Campinas','SP'),(2,'Niteroi','RJ');
INSERT INTO fato_venda VALUES
 (1,1,'2024-01-05',10,25.0),(2,1,'2024-01-06',3,45.0),(3,2,'2024-01-06',1,80.0),
 (1,2,'2024-02-10',20,50.0),(3,1,'2024-02-11',2,160.0),(2,2,'2024-02-12',5,75.0);
""")
# a pergunta de negocio: quanto vendemos por categoria e estado?
q = """
SELECT p.categoria, l.estado, SUM(f.quantidade) AS itens, SUM(f.valor) AS receita
FROM fato_venda f
JOIN dim_produto p ON p.produto_sk = f.produto_sk
JOIN dim_loja    l ON l.loja_sk    = f.loja_sk
GROUP BY p.categoria, l.estado
ORDER BY p.categoria, l.estado
"""
for linha in db.execute(q):
    print(linha)

# Saída real da execução:
# ('Informatica', 'RJ', 1, 80.0)
# ('Informatica', 'SP', 2, 160.0)
# ('Papelaria', 'RJ', 25, 125.0)
# ('Papelaria', 'SP', 13, 70.0)`
          ),
          sl(
            'Dados pessoais e modelagem dimensional',
            'Dimensões de cliente costumam concentrar dados pessoais (nome, documento, endereço). Boas práticas: guarde só os atributos que as análises realmente usam (faixa etária em vez de data de nascimento completa, cidade em vez de endereço), separe os atributos sensíveis em uma tabela com acesso restrito, use a chave substituta em vez do documento como ligação e aplique mascaramento nas visões de uso geral. A fato, que só tem chaves e medidas, tende a ser menos sensível, o que ajuda a liberar acesso amplo a ela com segurança.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em uma tabela com colunas produto_sk, loja_sk, data, quantidade e valor, qual coluna é uma MEDIDA?', 'd', [
          'loja_sk, pois identifica a loja e é a coluna mais usada na consulta',
          'produto_sk, pois cada produto tem um número único que pode ser somado',
          'data, pois toda coluna que não é chave de dimensão é uma medida',
          'valor, pois é numérico e faz sentido somar ou tirar média'
        ], 'Medidas são valores numéricos agregáveis (valor, quantidade). Colunas _sk são chaves de dimensão, e somar identificadores não tem sentido, e data é contexto.'),
        mcq('q2', 'Onde deve ficar o atributo categoria do produto em um modelo dimensional?', 'b', [
          'Na tabela fato, repetida em cada venda, para evitar o custo de fazer join',
          'Na dimensão de produto, e a fato guarda a chave que aponta para ela',
          'Em ambas, mantendo as duas cópias sincronizadas manualmente por um processo noturno',
          'Em uma coluna de texto livre na tabela fato, para permitir categorias diferentes por venda'
        ], 'Atributos descritivos pertencem à dimensão; a fato guarda chaves e medidas. Repetir texto na fato desperdiça espaço e dificulta mudanças, duplicar exige sincronizar, e texto livre destrói a padronização.'),
        mcq('q3', 'Qual é a estrutura típica de uma consulta dimensional para "receita por estado"?', 'd', [
          'SELECT da dimensão de loja, ordenando por estado, sem consultar a fato',
          'JOIN entre as dimensões, pois a fato só é usada para auditoria',
          'GROUP BY na chave da fato, somando o texto do nome da loja',
          'JOIN da fato com a dimensão de loja, GROUP BY estado e SUM da medida valor'
        ], 'A medida está na fato; o atributo estado está na dimensão: juntam-se, agrupam-se por estado e soma-se o valor. Sem a fato não há medidas, e não se soma texto.'),
        fill('q4', 'Complete com o tipo de tabela que guarda os eventos mensuráveis (vendas, cliques) e costuma ser a maior do warehouse.', `-- tabela ___ = eventos + medidas + chaves das dimensoes`, ['fato', 'fact'], 'A tabela fato registra os eventos com suas medidas e chaves para as dimensões.'),
        mcq('q5', 'Quando o nome de um produto muda, o que acontece em um modelo bem feito?', 'b', [
          'Reescrevem-se as linhas da fato que mencionam o produto, para manter o histórico consistente',
          'Atualiza-se uma linha na dimensão de produto, e a fato com milhões de linhas fica intacta',
          'Cria-se uma nova tabela fato inteira, pois o nome é uma chave primária da fato',
          'Nada pode ser alterado, pois dimensões são imutáveis por definição'
        ], 'A fato só tem a chave; o nome está na dimensão, então basta uma linha. Dimensões podem mudar (veremos SCD adiante) e o nome não é chave da fato.'),
        mcq('q6', 'Qual das tabelas costuma ter MAIS linhas em um warehouse de varejo?', 'd', [
          'A dimensão de data, que ganha novas linhas a cada venda realizada',
          'A dimensão de loja, pois cada venda cria uma nova loja',
          'Elas têm o mesmo tamanho, pois as chaves precisam coincidir',
          'A fato de vendas, que ganha uma linha por evento'
        ], 'Eventos geram linhas na fato continuamente. Dimensões são descritivas e crescem pouco; as chaves não exigem que tenham o mesmo número de linhas.'),
        mcq('q7', 'Para uma dimensão de cliente que será usada em dashboards amplos, qual prática reduz o risco de privacidade?', 'd', [
          'Expor os campos, pois dentro do warehouse a informação já é considerada protegida',
          'Copiar o documento para a fato para facilitar o join, já que a fato é menos consultada',
          'Transformar o documento em hash simples e liberá-lo para a empresa, pois hash é anonimização',
          'Expor só atributos necessários (faixa etária, cidade) e restringir documento e endereço'
        ], 'Minimização e controle de acesso reduzem a exposição. Copiar o documento espalha o dado e hash simples é pseudonimização, não anonimização.'),
        fill('q8', 'Complete com a cláusula SQL que agrupa as linhas por atributo antes de somar a medida.', `SELECT estado, SUM(valor)
FROM fato_venda JOIN dim_loja USING (loja_sk)
___ BY estado`, ['group'], 'GROUP BY agrupa as linhas por estado para que SUM calcule a receita de cada grupo.')
      ]
    },
    {
      id: 'bdi-07-star-e-snowflake-schema',
      title: 'Star schema, snowflake, granularidade e chaves substitutas',
      goal: 'Diferenciar star e snowflake, definir a granularidade da fato e usar chaves substitutas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Star schema',
            'No STAR SCHEMA (esquema em estrela) há uma fato no centro e dimensões ao redor, cada uma em UMA tabela achatada, ligada diretamente à fato. A dimensão de produto contém nome e categoria na mesma tabela, mesmo que a categoria se repita em vários produtos. Vantagens: consultas com poucos joins (um por dimensão), simples para quem analisa e muito favorável a motores analíticos. Desvantagem: alguma redundância nas dimensões, que são pequenas, então o custo é baixo.'
          ),
          sl(
            'Snowflake schema',
            'No SNOWFLAKE SCHEMA (floco de neve) as dimensões são NORMALIZADAS em várias tabelas: produto aponta para categoria, que pode apontar para departamento. Elimina a repetição de texto, economiza algum espaço e facilita manter listas únicas (a categoria é editada em um só lugar). O custo: mais joins por consulta, esquema mais difícil de entender e de otimizar. Como as dimensões são pequenas, o ganho de espaço é raramente relevante; por isso, a recomendação comum é começar com star e usar snowflake só quando houver um motivo claro (como hierarquia grande e compartilhada).'
          ),
          sl(
            'Granularidade (grão) da fato',
            'A GRANULARIDADE (ou grão) diz o que UMA LINHA da fato representa: um item de pedido? um pedido inteiro? o total vendido por loja por dia? É a decisão mais importante da modelagem e deve ser tomada primeiro. Grão fino (por item) permite responder mais perguntas, mas gera mais linhas; grão grosso (resumo diário) é pequeno, mas não permite detalhar. Regra de ouro: todas as medidas e chaves da fato precisam fazer sentido NO MESMO GRÃO. Erro comum: misturar na mesma fato linhas de grãos diferentes (itens e totais do pedido), o que faz as somas contarem em dobro.'
          ),
          sl(
            'Chaves substitutas',
            'A CHAVE SUBSTITUTA (surrogate key, sk) é um número sem significado de negócio, gerado pelo warehouse, que identifica cada linha da dimensão (produto_sk = 1, 2, 3). Contrasta com a CHAVE DE NEGÓCIO (o código do produto no sistema de origem, como CAN-01). Por que usar sk: o código de negócio pode mudar, ser reaproveitado ou vir de sistemas diferentes com formatos distintos; a sk é estável, pequena (inteiro) e é essencial para guardar versões históricas da dimensão, como veremos na lição sobre SCD. A chave de negócio continua na dimensão como atributo para ligar com a origem.'
          ),
          sl(
            'Executando: star x snowflake e grão',
            'O código monta a mesma informação nas duas formas: o star com 1 join e o snowflake com 2 joins, com resultados idênticos. Depois mostra o efeito do grão (a fato é por item, então contar pedidos exige COUNT DISTINCT) e a chave substituta ligando ao código de negócio. Saída real:',
            `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
-- STAR: dimensao achatada (categoria repetida em cada produto)
CREATE TABLE dim_produto_star (produto_sk INTEGER PRIMARY KEY, produto_codigo TEXT,
                               nome TEXT, categoria TEXT);
-- SNOWFLAKE: a categoria vira tabela propria
CREATE TABLE dim_categoria (categoria_sk INTEGER PRIMARY KEY, categoria TEXT);
CREATE TABLE dim_produto_snow (produto_sk INTEGER PRIMARY KEY, produto_codigo TEXT,
                               nome TEXT, categoria_sk INTEGER);
-- fato com granularidade: UMA LINHA POR ITEM DE PEDIDO
CREATE TABLE fato_item (pedido INTEGER, produto_sk INTEGER, quantidade INTEGER, valor REAL);

INSERT INTO dim_produto_star VALUES (1,'CAN-01','Caneta','Papelaria'),(2,'CAD-07','Caderno','Papelaria'),
                                    (3,'MOU-03','Mouse','Informatica');
INSERT INTO dim_categoria VALUES (10,'Papelaria'),(20,'Informatica');
INSERT INTO dim_produto_snow VALUES (1,'CAN-01','Caneta',10),(2,'CAD-07','Caderno',10),(3,'MOU-03','Mouse',20);
INSERT INTO fato_item VALUES (100,1,5,12.5),(100,3,1,80.0),(101,2,2,30.0),(102,1,10,25.0);
""")
print("STAR (1 join):")
for r in db.execute("""SELECT d.categoria, SUM(f.valor) FROM fato_item f
                       JOIN dim_produto_star d ON d.produto_sk = f.produto_sk
                       GROUP BY d.categoria ORDER BY 1"""):
    print(" ", r)
print("SNOWFLAKE (2 joins):")
for r in db.execute("""SELECT c.categoria, SUM(f.valor) FROM fato_item f
                       JOIN dim_produto_snow d ON d.produto_sk = f.produto_sk
                       JOIN dim_categoria c ON c.categoria_sk = d.categoria_sk
                       GROUP BY c.categoria ORDER BY 1"""):
    print(" ", r)
# granularidade: com o grao 'item', contar pedidos exige COUNT DISTINCT
print("itens (linhas do fato):", db.execute("SELECT COUNT(*) FROM fato_item").fetchone()[0])
print("pedidos distintos     :", db.execute("SELECT COUNT(DISTINCT pedido) FROM fato_item").fetchone()[0])
# chave substituta: o codigo de negocio pode ser reaproveitado/alterado, a SK nao muda
print("produto_sk 1 ->", db.execute("SELECT produto_codigo FROM dim_produto_star WHERE produto_sk=1").fetchone()[0])

# Saída real da execução:
# STAR (1 join):
#   ('Informatica', 80.0)
#   ('Papelaria', 67.5)
# SNOWFLAKE (2 joins):
#   ('Informatica', 80.0)
#   ('Papelaria', 67.5)
# itens (linhas do fato): 4
# pedidos distintos     : 3
# produto_sk 1 -> CAN-01`
          ),
          sl(
            'Escolhendo na prática',
            'Checklist: (1) defina o processo de negócio (vendas) e o GRÃO da fato; (2) liste as dimensões que descrevem o contexto desse grão; (3) crie sk para cada dimensão e guarde a chave de negócio como atributo; (4) comece por star; (5) denormalize hierarquias pequenas (categoria dentro de produto) e normalize só se a repetição virar problema real. Em termos de dados pessoais, prefira ligar tabelas pela sk e manter documentos e contatos apenas na dimensão, com acesso restrito, nunca como chave de junção espalhada pelos datasets.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença estrutural entre star e snowflake?', 'b', [
          'No star existem várias tabelas fato e no snowflake uma, central às consultas',
          'No star a dimensão é uma só tabela achatada; no snowflake é normalizada em várias',
          'No star os dados ficam por coluna e no snowflake por linha, o que muda o formato dos arquivos',
          'No star não há chaves e no snowflake toda ligação usa chaves substitutas'
        ], 'A diferença é a normalização das dimensões. Ambos têm uma fato central (no modelo básico), nada a ver com layout por coluna ou linha e ambos usam chaves.'),
        mcq('q2', 'Por que muitas equipes preferem começar com star em vez de snowflake?', 'b', [
          'O star ocupa muito menos espaço, o que é decisivo em warehouses grandes, pois dimensões são enormes',
          'Menos joins e esquema mais simples, com pouca redundância em dimensões pequenas',
          'O snowflake não permite agregações, o que o torna inadequado para análise',
          'O star dispensa a tabela fato, deixando as consultas mais simples'
        ], 'Menos joins e simplicidade compensam a redundância pequena. O star não economiza espaço (o oposto), o snowflake permite agregação e o star tem fato.'),
        mcq('q3', 'Uma fato tem uma linha por item de pedido. Para saber quantos PEDIDOS existiram, qual consulta evita contar em dobro?', 'a', [
          'COUNT(DISTINCT pedido), pois um pedido pode ter vários itens',
          'COUNT(*), pois cada linha da fato corresponde a um pedido diferente',
          'SUM(quantidade), que soma os itens e portanto os pedidos',
          'COUNT(produto_sk), que conta os produtos e portanto os pedidos'
        ], 'O grão é o item: vários itens compartilham pedido, então é preciso contar pedidos distintos. COUNT(*) conta itens, SUM(quantidade) conta unidades e produtos não são pedidos.'),
        fill('q4', 'Complete com o nome do conceito que define o que uma linha da tabela fato representa.', `-- decisao nº 1: a ___ (grão) da fato: uma linha = um item de pedido`, ['granularidade', 'grão', 'grao', 'grain'], 'A granularidade (grão) define o que uma linha da fato representa e deve ser definida primeiro.'),
        mcq('q5', 'Por que usar produto_sk em vez do código do produto como chave da dimensão?', 'c', [
          'A sk traz o nome do produto embutido, dispensando a dimensão nas consultas',
          'O código do produto não pode ser guardado no warehouse, por regra do modelo',
          'A sk é estável e independe da origem, e permite versionar a dimensão',
          'A sk é gerada pelo sistema de origem, o que garante o vínculo com ele'
        ], 'A chave de negócio pode mudar ou colidir entre sistemas; a sk não. O código continua como atributo e a sk é criada pelo warehouse, sem significado.'),
        mcq('q6', 'Uma fato mistura linhas de itens e linhas de total do pedido. Qual o efeito mais provável?', 'b', [
          'Não há efeito, pois o otimizador identifica automaticamente quais linhas são totais',
          'Somas dobradas ou incorretas, porque as linhas têm grãos diferentes',
          'As consultas ficam mais rápidas, já que há menos joins para fazer',
          'A fato vira uma dimensão, pois passa a ter atributos descritivos'
        ], 'Misturar grãos faz a mesma venda contar duas vezes. Nenhum otimizador sabe distinguir, não há ganho de velocidade e não há conversão em dimensão.'),
        mcq('q7', 'Um engenheiro quer ligar vários datasets por CPF do cliente por ser mais fácil. Qual a alternativa mais adequada?', 'c', [
          'Usar o CPF nos datasets, pois é um identificador oficial e portanto seguro',
          'Guardar o CPF em texto na tabela fato e esconder o nome da coluna',
          'Ligar por chave substituta e manter o CPF só na dimensão, com acesso restrito',
          'Trocar o CPF por e-mail, que é menos sensível que o CPF'
        ], 'A sk evita espalhar o dado pessoal pelo lago e concentra o controle na dimensão. Ser oficial não torna seguro, esconder o nome da coluna não protege e o e-mail também é dado pessoal.'),
        fill('q8', 'Complete com a sigla em inglês da chave substituta (surrogate key) usada nas dimensões.', `produto_sk = chave ___ (surrogate key)`, ['sk'], 'sk significa surrogate key, a chave substituta gerada pelo warehouse.')
      ]
    },
    {
      id: 'bdi-08-scd-dimensoes-que-mudam',
      title: 'SCD: dimensões que mudam ao longo do tempo',
      goal: 'Escolher entre SCD tipo 1, 2 e 3 e entender o impacto no histórico das análises.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: o mundo muda',
            'Dimensões descrevem coisas que mudam: cliente muda de cidade, produto muda de categoria, vendedor muda de equipe. Se você só sobrescrever o valor, vendas antigas passarão a aparecer com a cidade nova, e o relatório "receita por cidade em 2023" fica errado. SCD (Slowly Changing Dimension, dimensão que muda lentamente) é o conjunto de técnicas para decidir como tratar essas mudanças. A escolha é de negócio: precisamos do histórico ou só do valor atual?'
          ),
          sl(
            'Tipo 1: sobrescrever',
            'No SCD TIPO 1 a linha é simplesmente atualizada: cidade Campinas vira Niterói e o valor antigo se perde. Simples e sem crescimento de tabela, serve quando o histórico não importa (corrigir um erro de digitação, por exemplo). O efeito: relatórios passados mudam de resultado, pois todas as vendas antigas passam a mostrar a cidade nova. Útil para correções e atributos sem valor histórico.'
          ),
          sl(
            'Tipo 2: nova linha por versão',
            'No SCD TIPO 2 a mudança cria UMA NOVA LINHA para o mesmo cliente, com uma nova chave substituta, e a linha antiga recebe a data de fim. Colunas típicas: data de início, data de fim (nula na versão vigente) e um indicador de vigente. A fato aponta para a sk da versão válida NO MOMENTO do evento, então a venda de janeiro continua ligada a "Campinas" e a de abril a "Niterói". É a técnica mais usada para preservar histórico fiel. Custo: a dimensão cresce, e a carga precisa detectar mudanças e fechar a versão anterior. Aqui vemos por que a chave substituta é essencial: o mesmo cliente tem várias sks.'
          ),
          sl(
            'Tipo 3: coluna do valor anterior',
            'No SCD TIPO 3 a mesma linha ganha uma coluna extra com o valor anterior (cidade_atual e cidade_anterior). Guarda só UMA versão passada, sem criar linhas. Serve para analisar "antes e depois" de uma mudança pontual (reorganização de regiões, por exemplo), mas não para histórico completo: uma terceira mudança apaga a primeira. Resumo: tipo 1 = sem histórico; tipo 2 = histórico completo; tipo 3 = histórico limitado ao último valor.'
          ),
          sl(
            'Executando os três tipos',
            'O código aplica a mesma mudança (cliente fictício C1 foi de Campinas para Niterói) nos três modelos e mostra o resultado. Depois soma a receita por cidade no modelo tipo 2: a venda de janeiro (sk 1) fica em Campinas e a de abril (sk 2) em Niterói. Saída real:',
            `import sqlite3
db = sqlite3.connect(":memory:")
# Cliente ficticio 'C1' mudou de cidade de Campinas para Niteroi em 2024-03-01
db.executescript("""
-- Tipo 1: sobrescreve (perde historico)
CREATE TABLE cli_t1 (cliente_codigo TEXT PRIMARY KEY, cidade TEXT);
INSERT INTO cli_t1 VALUES ('C1','Campinas');
UPDATE cli_t1 SET cidade='Niteroi' WHERE cliente_codigo='C1';

-- Tipo 2: nova linha por versao, com validade e flag de vigente
CREATE TABLE cli_t2 (cliente_sk INTEGER PRIMARY KEY AUTOINCREMENT, cliente_codigo TEXT, cidade TEXT,
                     inicio TEXT, fim TEXT, vigente INTEGER);
INSERT INTO cli_t2 (cliente_codigo,cidade,inicio,fim,vigente) VALUES ('C1','Campinas','2023-01-01',NULL,1);
UPDATE cli_t2 SET fim='2024-02-29', vigente=0 WHERE cliente_codigo='C1' AND vigente=1;
INSERT INTO cli_t2 (cliente_codigo,cidade,inicio,fim,vigente) VALUES ('C1','Niteroi','2024-03-01',NULL,1);

-- Tipo 3: coluna extra guarda so o valor anterior
CREATE TABLE cli_t3 (cliente_codigo TEXT PRIMARY KEY, cidade_atual TEXT, cidade_anterior TEXT);
INSERT INTO cli_t3 VALUES ('C1','Campinas',NULL);
UPDATE cli_t3 SET cidade_anterior=cidade_atual, cidade_atual='Niteroi' WHERE cliente_codigo='C1';

CREATE TABLE fato (cliente_sk INTEGER, data TEXT, valor REAL);
INSERT INTO fato VALUES (1,'2024-01-10',100.0),(2,'2024-04-02',50.0);
""")
print("Tipo 1:", db.execute("SELECT * FROM cli_t1").fetchall())
print("Tipo 2:")
for r in db.execute("SELECT * FROM cli_t2"):
    print(" ", r)
print("Tipo 3:", db.execute("SELECT * FROM cli_t3").fetchall())
print("Receita por cidade NA EPOCA da venda (tipo 2):")
for r in db.execute("""SELECT c.cidade, SUM(f.valor) FROM fato f
                       JOIN cli_t2 c ON c.cliente_sk = f.cliente_sk GROUP BY c.cidade ORDER BY 1"""):
    print(" ", r)

# Saída real da execução:
# Tipo 1: [('C1', 'Niteroi')]
# Tipo 2:
#   (1, 'C1', 'Campinas', '2023-01-01', '2024-02-29', 0)
#   (2, 'C1', 'Niteroi', '2024-03-01', None, 1)
# Tipo 3: [('C1', 'Niteroi', 'Campinas')]
# Receita por cidade NA EPOCA da venda (tipo 2):
#   ('Campinas', 100.0)
#   ('Niteroi', 50.0)`
          ),
          sl(
            'Privacidade: histórico também é dado pessoal',
            'O SCD tipo 2 guarda, por definição, VERSÕES ANTIGAS de atributos de pessoas (endereços anteriores, por exemplo). Isso pode conflitar com o princípio da minimização e com pedidos de correção ou eliminação. Boas práticas: aplique SCD 2 só aos atributos cujo histórico tem finalidade analítica clara (região comercial, não endereço completo), defina retenção das versões antigas e tenha um procedimento para anonimizar ou excluir todas as versões de uma pessoa quando for obrigatório (todas as linhas com a mesma chave de negócio). Consulte o jurídico para prazos e obrigações; a LGPD é citada aqui só como visão geral.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um cliente mudou de cidade e o relatório "receita por cidade em 2023" precisa continuar mostrando a cidade antiga. Qual tipo de SCD é o adequado?', 'a', [
          'Tipo 2, que cria uma nova linha por versão e preserva o histórico fiel',
          'Tipo 1, que sobrescreve o valor, mantendo os relatórios antigos intactos pela atualização',
          'Tipo 3, porque guarda o histórico completo das cidades do cliente em uma coluna',
          'Dimensões não registram mudanças depois de criadas, então não há tipo adequado'
        ], 'Para histórico fiel usa-se SCD 2. O tipo 1 sobrescreve e mudaria relatórios antigos, o tipo 3 guarda só um valor anterior e dimensões podem ser versionadas.'),
        mcq('q2', 'O que acontece em um SCD tipo 1 quando o valor de um atributo muda?', 'c', [
          'Uma nova linha é criada e a antiga recebe data de fim, para registrar a mudança',
          'O valor antigo é movido para a coluna anterior e o novo ocupa a coluna atual',
          'A linha é atualizada no lugar e o valor antigo se perde',
          'A mudança é rejeitada se o cliente já tiver aparecido em alguma venda'
        ], 'Tipo 1 é sobrescrita. Nova linha é o tipo 2, coluna anterior é o tipo 3, e não há rejeição.'),
        mcq('q3', 'Em um SCD tipo 2, o mesmo cliente de negócio aparece em duas linhas da dimensão. O que as distingue?', 'c', [
          'O mesmo código de negócio com letras maiúsculas e minúsculas diferentes em cada linha',
          'A ordem física das linhas na tabela, que representa a ordem das versões no tempo',
          'Chaves substitutas diferentes, e datas de validade que mostram a versão vigente',
          'Uma coluna de senha, que só a versão atual possui'
        ], 'Cada versão tem sua sk e seu período de validade. Maiúsculas, ordem física e senhas não são mecanismos de versionamento.'),
        fill('q4', 'Complete com o número do tipo de SCD que guarda o valor anterior em uma coluna extra, sem criar novas linhas.', `-- cidade_atual, cidade_anterior  ==> SCD tipo ___`, ['3', 'três', 'tres'], 'O SCD tipo 3 mantém uma coluna extra com o valor anterior, guardando só uma versão passada.'),
        mcq('q5', 'Em um SCD tipo 2, a venda de abril referencia a sk 2 do cliente (Niterói) e a de janeiro a sk 1 (Campinas). Qual é o resultado de receita por cidade?', 'd', [
          'Tudo soma em Niterói, pois a cidade atual do cliente substitui as anteriores nas consultas',
          'Tudo soma em Campinas, pois a primeira versão prevalece sobre as seguintes',
          'As vendas ficam sem cidade, já que há duas versões e o join não consegue escolher',
          'Janeiro soma em Campinas e abril em Niterói, refletindo onde o cliente estava na época'
        ], 'A fato aponta para a versão vigente no evento, então cada venda herda a cidade da época. As outras opções descrevem tipo 1 ou um join mal modelado.'),
        mcq('q6', 'Qual o custo típico do SCD tipo 2 em comparação com o tipo 1?', 'd', [
          'Os relatórios passam a ser menos precisos, pois a história fica menos fiel',
          'A tabela fato precisa ser removida, pois não é mais necessária',
          'O warehouse perde a capacidade de usar chaves substitutas',
          'A dimensão cresce e a carga precisa fechar a versão anterior'
        ], 'Mais linhas e mais lógica de carga são o preço do histórico completo. A precisão histórica melhora, a fato continua necessária e as sks são essenciais no tipo 2.'),
        mcq('q7', 'Uma pessoa pede a exclusão dos seus dados. A dimensão de cliente usa SCD tipo 2 com 5 versões dela. O que fazer?', 'd', [
          'Excluir só a versão vigente, pois as antigas estão fechadas e deixam de ser dado pessoal',
          'Nada, pois histórico de dimensão não pode ser alterado',
          'Apagar a tabela fato inteira, para que as vendas deixem de apontar para a pessoa',
          'Localizar as versões da pessoa pela chave de negócio e tratá-las conforme orientação jurídica'
        ], 'Versões antigas continuam sendo dado pessoal, então todas as linhas da mesma chave de negócio devem ser tratadas, com apoio do jurídico. Apagar a fato inteira seria desproporcional.'),
        fill('q8', 'Complete com o número do tipo de SCD que simplesmente sobrescreve o valor antigo.', `UPDATE cli SET cidade = 'Niteroi' WHERE codigo = 'C1';  -- SCD tipo ___`, ['1', 'um'], 'Atualizar no lugar, perdendo o valor anterior, é o SCD tipo 1.')
      ]
    },
    {
      id: 'bdi-09-data-vault-visao-geral',
      title: 'Data Vault: visão geral',
      goal: 'Conhecer hubs, links e satellites do Data Vault e saber quando considerá-lo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que existe o Data Vault',
            'O modelo dimensional é ótimo para consumo, mas sofre quando há muitas fontes que mudam o tempo todo: cada mudança de fonte obriga a reescrever dimensões e fatos. O DATA VAULT é uma modelagem pensada para a camada de integração de um warehouse: guardar tudo que veio das fontes, de forma auditável e fácil de estender, sem se preocupar ainda com a forma final de consumo. Tipicamente ele é a camada do meio, e as visões dimensionais (star) são construídas por cima dele para os analistas.'
          ),
          sl(
            'Hub, link e satellite',
            'Três tipos de tabela. HUB: guarda só a CHAVE DE NEGÓCIO de um conceito (cliente, produto) uma única vez, mais um hash dessa chave, data de carga e a fonte. LINK: registra a RELAÇÃO entre hubs (um cliente comprou um produto), também com data de carga e fonte. SATELLITE: guarda os ATRIBUTOS descritivos de um hub ou link (nome, cidade) COM HISTÓRICO, uma linha nova a cada mudança, com a data de carga. Em resumo: hubs dizem "o que existe", links dizem "o que se relaciona", satellites dizem "como era, e quando".'
          ),
          sl(
            'Insert-only e auditoria',
            'No Data Vault, as cargas só INSERIM linhas; nada é atualizado nem apagado. Cada linha guarda de qual fonte veio e quando foi carregada, o que dá rastreabilidade (lineage) e auditoria. Se uma fonte nova chega, cria-se um novo satellite sem mexer no existente; se surge uma nova relação, um novo link. Isso torna a evolução barata e as cargas paralelizáveis. O custo: muito mais tabelas e joins que um star, e consultas diretas são mais complicadas, por isso quase sempre se constrói uma camada de consumo por cima.'
          ),
          sl(
            'Executando um mini vault',
            'O código cria dois hubs (cliente e produto), um link de compra e um satellite de cliente com histórico (C1 mudou de Campinas para Niterói, e as duas versões ficam). A consulta final pega a versão mais recente de cada cliente. As chaves hash do exemplo são textos curtos fictícios (em um vault real, são hashes calculados sobre a chave de negócio). Saída real:',
            `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
-- HUB: so a chave de negocio + metadados de carga
CREATE TABLE hub_cliente (hub_cliente_hk TEXT PRIMARY KEY, cliente_codigo TEXT, carga_em TEXT, fonte TEXT);
CREATE TABLE hub_produto (hub_produto_hk TEXT PRIMARY KEY, produto_codigo TEXT, carga_em TEXT, fonte TEXT);
-- LINK: relacao entre hubs
CREATE TABLE link_compra (link_hk TEXT PRIMARY KEY, hub_cliente_hk TEXT, hub_produto_hk TEXT,
                          carga_em TEXT, fonte TEXT);
-- SATELLITE: atributos descritivos com historico (uma linha por mudanca)
CREATE TABLE sat_cliente (hub_cliente_hk TEXT, carga_em TEXT, cidade TEXT, fonte TEXT,
                          PRIMARY KEY (hub_cliente_hk, carga_em));

INSERT INTO hub_cliente VALUES ('hkC1','C1','2024-01-01','crm'),('hkC2','C2','2024-01-01','crm');
INSERT INTO hub_produto VALUES ('hkP1','CAN-01','2024-01-01','erp');
INSERT INTO link_compra VALUES ('l1','hkC1','hkP1','2024-01-02','erp'),('l2','hkC2','hkP1','2024-01-03','erp');
INSERT INTO sat_cliente VALUES ('hkC1','2024-01-01','Campinas','crm'),
                               ('hkC1','2024-03-01','Niteroi','crm'),
                               ('hkC2','2024-01-01','Recife','crm');
""")
# versao mais recente de cada cliente (insert-only: nada e apagado ou sobrescrito)
q = """
SELECT h.cliente_codigo, s.cidade, s.carga_em
FROM hub_cliente h JOIN sat_cliente s ON s.hub_cliente_hk = h.hub_cliente_hk
WHERE s.carga_em = (SELECT MAX(carga_em) FROM sat_cliente WHERE hub_cliente_hk = h.hub_cliente_hk)
ORDER BY h.cliente_codigo
"""
for r in db.execute(q):
    print(r)
print("compras:", db.execute("""SELECT hc.cliente_codigo, hp.produto_codigo FROM link_compra l
      JOIN hub_cliente hc ON hc.hub_cliente_hk=l.hub_cliente_hk
      JOIN hub_produto hp ON hp.hub_produto_hk=l.hub_produto_hk ORDER BY 1""").fetchall())

# Saída real da execução:
# ('C1', 'Niteroi', '2024-03-01')
# ('C2', 'Recife', '2024-01-01')
# compras: [('C1', 'CAN-01'), ('C2', 'CAN-01')]`
          ),
          sl(
            'Quando considerar (e quando não)',
            'Considere Data Vault quando há MUITAS fontes que mudam, exigências fortes de auditoria e rastreabilidade, equipes grandes carregando em paralelo e necessidade de evoluir sem refazer tudo. Não considere quando o escopo é pequeno, há poucas fontes estáveis e uma equipe pequena: o ganho não paga a complexidade, e um star direto resolve. Erro comum: adotar a técnica por moda. Nenhuma modelagem é a melhor sempre: a escolha depende do contexto, e muitas organizações misturam (vault na integração, star no consumo).'
          ),
          sl(
            'Privacidade e o desafio da eliminação',
            'Insert-only é ótimo para auditoria e péssimo para eliminação: como nada é apagado, um pedido de exclusão exige uma exceção ao desenho. Estratégias comuns: separar atributos pessoais em satellites próprios (para poder eliminar ou anonimizar só aqueles), usar pseudonimização com chave guardada em local restrito (apagar a chave inutiliza os dados vinculados, conforme avaliação jurídica), e registrar as eliminações. Lembre também que o hash da chave de negócio de um dado pessoal ainda pode ser revertido por tentativa quando o espaço de valores é pequeno (como CPF): hash simples sem segredo NÃO anonimiza.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que um HUB guarda no Data Vault?', 'c', [
          'Os atributos descritivos do cliente, com o histórico completo de mudanças ao longo do tempo',
          'A relação entre dois conceitos de negócio, como cliente e produto, em cada compra',
          'A chave de negócio de um conceito (como o código do cliente), uma vez, com data e fonte',
          'As medidas numéricas agregadas, prontas para os dashboards'
        ], 'O hub registra o que existe: chave de negócio e metadados. Atributos com histórico são do satellite, relações são do link e medidas agregadas são da camada de consumo.'),
        mcq('q2', 'Onde ficam os atributos que mudam (como a cidade do cliente) e como o histórico é preservado?', 'c', [
          'No hub, atualizando a mesma linha a cada mudança, sem guardar a anterior',
          'No link, sobrescrevendo a relação a cada mudança de cidade',
          'Em satellites, com uma nova linha a cada mudança e a data de carga',
          'Em um arquivo de log externo, fora do modelo, que o vault consulta quando precisa'
        ], 'Satellites guardam atributos com histórico insert-only. Hubs só têm chave, links guardam relações e logs externos não fazem parte do modelo.'),
        mcq('q3', 'Qual característica das cargas distingue o Data Vault?', 'c', [
          'Atualizam as linhas existentes para evitar crescimento das tabelas ao longo do tempo',
          'Apagam os registros antigos após cada carga para economizar espaço de armazenamento',
          'São insert-only, e cada linha traz a fonte e a data de carga para rastreabilidade',
          'Dispensam a informação sobre a origem dos dados, que é obtida só no consumo'
        ], 'O vault só insere e carimba fonte e data, permitindo auditoria. Atualizar ou apagar contraria o desenho, e a origem é registrada, não dispensada.'),
        fill('q4', 'Complete com o nome da tabela do Data Vault que registra a relação entre dois hubs (por exemplo, cliente comprou produto).', `hub_cliente --- ___ (compra) --- hub_produto`, ['link'], 'O link registra as relações entre hubs.'),
        mcq('q5', 'Uma empresa pequena tem três fontes estáveis, uma equipe de duas pessoas e um único relatório. O que é mais sensato?', 'd', [
          'Data Vault completo, pois seria superior ao dimensional para o crescimento futuro da empresa',
          'Sem modelagem, deixando as tabelas das fontes como estão, pois são pequenas',
          'Snowflake com dezenas de dimensões normalizadas para prever o crescimento',
          'Um star direto, pois a complexidade do vault não se paga neste escopo'
        ], 'Em escopo pequeno e estável, a complexidade do vault não compensa. Nenhuma técnica é sempre superior, ficar sem modelagem dificulta a análise e normalizar demais adiciona complexidade desnecessária.'),
        mcq('q6', 'Como o Data Vault costuma se relacionar com o modelo dimensional?', 'a', [
          'O vault integra e, por cima dele, constroem-se star schemas para consumo',
          'O vault substitui o dimensional, pois analistas devem consultar hubs e links diretamente',
          'O dimensional deve ser construído antes e o vault depois, para fins de arquivo morto',
          'Os dois não podem coexistir no mesmo warehouse'
        ], 'É comum usar o vault na integração e o star para consumo. Consultar o vault diretamente é complicado, a ordem é invertida e os dois coexistem.'),
        mcq('q7', 'Um pedido de eliminação de dados chega a um vault insert-only. Qual abordagem de projeto ajuda?', 'b', [
          'Ignorar o pedido, pois um vault insert-only não permite alteração por definição',
          'Isolar os atributos pessoais em satellites próprios para eliminar ou anonimizar só eles',
          'Apagar os hubs, pois as chaves de negócio são o único lugar onde há dado pessoal',
          'Aplicar hash simples sobre o documento e considerar o dado anonimizado'
        ], 'Isolar atributos pessoais facilita o tratamento sem destruir o restante. Ignorar o pedido não é aceitável, hubs não são o único lugar e hash simples de CPF é reversível por tentativa, ou seja, pseudonimização.'),
        fill('q8', 'Complete com o nome da tabela que guarda atributos descritivos com histórico no Data Vault.', `hub_cliente --- ___ (cidade, nome, versões por data de carga)`, ['satellite', 'sat'], 'O satellite guarda atributos descritivos com histórico, em uma linha nova por mudança.')
      ]
    },
    {
      id: 'bdi-10-modelagem-nosql-por-consulta',
      title: 'Modelagem NoSQL: desenhar a partir das consultas',
      goal: 'Modelar bancos NoSQL partindo das consultas, usando desnormalização e escolhendo bem a chave de partição.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Inverter o raciocínio',
            'No modelo relacional você modela as ENTIDADES (cliente, pedido, produto), normaliza e depois escreve as consultas que quiser, pois joins resolvem tudo. Em bancos NoSQL distribuídos (Cassandra, DynamoDB, MongoDB e semelhantes, conforme o produto), os dados ficam espalhados em várias máquinas e joins entre máquinas são caros ou inexistentes. Por isso o raciocínio se inverte: primeiro liste as CONSULTAS que a aplicação precisa responder, depois desenhe as estruturas de dados de modo que cada consulta seja respondida lendo POUCO e em UM lugar. As consultas mandam no modelo.'
          ),
          sl(
            'Chave de partição',
            'Em muitos bancos NoSQL distribuídos cada registro tem uma CHAVE DE PARTIÇÃO: o valor dela, passado por uma função de hash, decide em qual máquina os dados ficam. Todos os registros com a mesma chave ficam juntos, e dentro da partição eles costumam ser ordenados por uma segunda chave (por exemplo, a data). Resultado: a consulta "pedidos do cliente c1, do mais recente ao mais antigo" lê UMA partição, já ordenada. Consultas que NÃO informam a chave de partição precisam varrer todas as máquinas, e por isso são evitadas ou tratadas com tabelas extras.'
          ),
          sl(
            'Desnormalização como estratégia',
            'Para evitar joins, os dados são DESNORMALIZADOS: copiam-se informações para dentro do registro que precisa delas. O pedido guarda os itens dentro dele e, em cada item, o nome e o preço do produto no momento da compra. Vantagens: uma leitura traz tudo e o preço gravado é o que o cliente pagou (histórico correto). Custos: duplicação de dados, e se o dado original muda (o nome do produto), as cópias NÃO mudam sozinhas: a aplicação decide se atualiza ou se aceita o valor histórico. Outra prática comum: manter VÁRIAS tabelas com os mesmos dados organizados por chaves diferentes, uma por consulta.'
          ),
          sl(
            'Simulação: modelo por consulta',
            'O código parte de duas consultas (pedidos de um cliente, itens de um pedido), organiza os pedidos em um dicionário cuja chave é o cliente (a chave de partição) com ordenação por data e itens aninhados, e mostra os custos: o preço copiado não acompanha mudanças e uma consulta nova (por data) vira varredura de tudo. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Saída real:',
            `import json
# Consultas que o app precisa responder (SEMPRE antes de modelar):
#  Q1: pedidos de um cliente, do mais novo para o mais antigo
#  Q2: itens de um pedido (e nome do produto, sem ir buscar em outra tabela)
clientes = {"c1": "Ana Exemplo", "c2": "Bia Exemplo"}
produtos = {"p1": ("Caneta", 2.5), "p2": ("Caderno", 15.0)}
pedidos = [("o1", "c1", "2024-01-10", [("p1", 4), ("p2", 1)]),
           ("o2", "c1", "2024-02-02", [("p2", 2)]),
           ("o3", "c2", "2024-02-03", [("p1", 10)])]

# Modelo "por consulta": a particao (chave de particao) e o cliente; dentro dela, ordenado por data.
# Itens ficam DENTRO do pedido e o nome do produto e copiado (desnormalizacao).
tabela_pedidos_por_cliente = {}
for oid, cid, data, itens in pedidos:
    doc = {"pedido": oid, "data": data,
           "itens": [{"produto": pid, "nome": produtos[pid][0], "qtd": q,
                      "preco_unit": produtos[pid][1]} for pid, q in itens]}
    tabela_pedidos_por_cliente.setdefault(cid, []).append(doc)
for cid in tabela_pedidos_por_cliente:
    tabela_pedidos_por_cliente[cid].sort(key=lambda d: d["data"], reverse=True)

# Q1 e Q2 viram UMA leitura numa particao: sem join
print("Q1 pedidos de c1:", [d["pedido"] for d in tabela_pedidos_por_cliente["c1"]])
print("Q2 itens de o1 :", json.dumps(tabela_pedidos_por_cliente["c1"][1]["itens"], ensure_ascii=False))

# preco do produto mudou: a copia desnormalizada NAO acompanha (custo do modelo)
produtos["p1"] = ("Caneta", 3.0)
print("preco atual de p1:", produtos["p1"][1], "| preco gravado no pedido o1:",
      tabela_pedidos_por_cliente["c1"][1]["itens"][0]["preco_unit"])

# uma consulta nova, sem tabela pensada para ela, vira varredura total
achados = [d["pedido"] for docs in tabela_pedidos_por_cliente.values() for d in docs if d["data"] == "2024-02-03"]
print("Q3 pedidos de uma data (varre tudo):", achados)

# Saída real da execução:
# Q1 pedidos de c1: ['o2', 'o1']
# Q2 itens de o1 : [{"produto": "p1", "nome": "Caneta", "qtd": 4, "preco_unit": 2.5}, {"produto": "p2", "nome": "Caderno", "qtd": 1, "preco_unit": 15.0}]
# preco atual de p1: 3.0 | preco gravado no pedido o1: 2.5
# Q3 pedidos de uma data (varre tudo): ['o3']`
          ),
          sl(
            'Escolhendo uma boa chave de partição',
            'Duas armadilhas. HOT PARTITION (partição quente): uma chave com valor muito popular recebe tráfego desproporcional (se a chave é "país" e 80% dos usuários são de um país, uma máquina trabalha enquanto as outras descansam). Partição gigante: uma chave que acumula dados sem fim (todo o histórico de um sensor) cresce sem limite; combine com um período (sensor + mês). Uma boa chave tem muitos valores distintos, distribui bem a carga e aparece em todas as consultas principais. Esse tema aparecerá de novo na lição sobre data skew.'
          ),
          sl(
            'Privacidade na desnormalização',
            'Copiar dados espalha dados pessoais: se o nome e o e-mail do cliente são copiados para cada pedido, uma exclusão exige achar e tratar TODAS as cópias. Antes de desnormalizar, pergunte quais campos pessoais realmente precisam ser copiados (um identificador pseudonimizado costuma bastar para o fluxo da aplicação), mantenha o dado pessoal em um só lugar com acesso restrito e registre onde as cópias existem. Com mais cópias, mais superfície de risco e mais trabalho para atender pedidos de titulares.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o ponto de partida correto para modelar uma aplicação em um banco NoSQL distribuído de partição por chave?', 'c', [
          'Normalizar as entidades até a terceira forma normal e escrever as consultas depois, como no relacional',
          'Escolher uma chave de partição aleatória e adaptar as consultas aos dados que ficarem gravados',
          'Listar as consultas que a aplicação precisa responder e desenhar os dados para elas',
          'Criar uma única tabela com os campos possíveis e filtrar na aplicação'
        ], 'Sem joins baratos, as consultas guiam o modelo. Normalizar primeiro é o raciocínio relacional, chave aleatória não atende a nenhuma consulta e uma tabela única com filtro na aplicação varre tudo.'),
        mcq('q2', 'A consulta "pedidos do cliente c1 do mais novo ao mais antigo" deve ser eficiente. Como organizar os dados?', 'd', [
          'Chave de partição = data, de modo que os pedidos de c1 fiquem espalhados pelas máquinas',
          'Chave de partição = valor do pedido, ordenada pelo nome do cliente',
          'Uma partição por produto, juntando depois os pedidos do cliente na aplicação',
          'Chave de partição = cliente e ordenação interna por data, lendo uma só partição já ordenada'
        ], 'Com o cliente como chave todos os seus pedidos ficam juntos, ordenados por data. As outras opções espalhariam os pedidos de c1 ou os agrupariam por algo que a consulta não informa.'),
        mcq('q3', 'Qual é o principal custo da desnormalização, em que o nome do produto é copiado para dentro de cada pedido?', 'd', [
          'O banco passa a recusar pedidos que contenham mais de um item, por causa da duplicação',
          'As consultas ficam mais lentas, pois é preciso fazer joins entre pedidos e itens',
          'O nome do produto deixa de poder ser lido, pois fica criptografado por padrão',
          'As cópias não acompanham mudanças do original, e é preciso decidir como atualizá-las'
        ], 'O custo é duplicação e risco de divergência. Nada impede vários itens, a desnormalização elimina joins (não os cria) e não há criptografia automática.'),
        fill('q4', 'Complete com o nome da chave que, passada por uma função de hash, decide em qual máquina o dado fica.', `# chave de ___ = quem decide a maquina do registro`, ['partição', 'particao', 'particionamento', 'partition'], 'A chave de partição decide, via hash, a máquina em que o registro fica.'),
        mcq('q5', 'Uma tabela usa "pais" como chave de partição e 80% dos usuários são do mesmo país. Qual problema aparece?', 'a', [
          'Partição quente: uma máquina recebe quase todo o tráfego enquanto as outras ficam ociosas',
          'Os dados dos outros países são perdidos, pois só o país mais frequente tem partição própria',
          'O banco converte automaticamente a chave em outra mais equilibrada, sem intervenção',
          'As consultas por país deixam de funcionar, pois a chave não é única'
        ], 'Uma chave concentrada gera hot partition. Nenhum dado se perde, o banco não troca a chave sozinho e consultas por chave continuam possíveis (só desequilibradas).'),
        mcq('q6', 'Surge uma consulta nova: "todos os pedidos de uma data, de qualquer cliente". A tabela está particionada por cliente. O que acontece?', 'c', [
          'A consulta continua sendo uma leitura de uma partição, pois a data está dentro de cada pedido',
          'O banco reorganiza automaticamente toda a tabela por data na primeira execução da consulta',
          'Varre as partições da tabela, e o ideal é criar uma tabela extra organizada por data',
          'A consulta é rejeitada, pois só é permitido consultar pelo cliente'
        ], 'Sem a chave de partição na consulta, é preciso varrer tudo; a solução típica é outra tabela com os mesmos dados organizada pela nova consulta. Não há reorganização automática e a consulta não é proibida, apenas cara.'),
        mcq('q7', 'Uma equipe vai copiar nome, e-mail e endereço do cliente para cada pedido "para evitar joins". Qual a melhor reação?', 'b', [
          'Aprovar, pois dados duplicados não contam como dados pessoais adicionais para fins de proteção',
          'Rever: copiar só o necessário (como um identificador pseudonimizado), pois cada cópia complica a eliminação e amplia o risco',
          'Aprovar, desde que as cópias sejam criptografadas com a mesma chave usada no banco inteiro, o que dispensa controles de acesso',
          'Rejeitar a desnormalização, pois ela é proibida nos bancos NoSQL'
        ], 'Cópias de dado pessoal multiplicam obrigações e riscos; reduza o que se copia. Dado duplicado continua sendo dado pessoal, criptografia não substitui controle de acesso e desnormalizar não é proibido.'),
        fill('q8', 'Complete com o termo que descreve guardar dados duplicados dentro do registro para responder a consulta sem join.', `# copiar o nome do produto para dentro do pedido: ___`, ['desnormalização', 'desnormalizacao', 'desnormalizar', 'denormalization'], 'A desnormalização copia dados para dentro do registro, trocando duplicação por leituras rápidas.')
      ]
    },
    {
      id: 'bdi-11-sql-window-functions',
      title: 'SQL: window functions',
      goal: 'Usar funções de janela (ROW_NUMBER, RANK, LAG, soma acumulada, média móvel) para análises sem perder as linhas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que são window functions',
            'Um GROUP BY colapsa várias linhas em uma só: depois dele você perde o detalhe. As WINDOW FUNCTIONS (funções de janela) calculam um valor olhando para um conjunto de linhas relacionadas (a "janela") MAS mantêm todas as linhas na saída. É como adicionar uma coluna calculada com contexto: o ranking da linha dentro do grupo, o valor da linha anterior, o total acumulado. São essenciais para análises: top N por grupo, variação entre períodos, acumulados. Funcionam em SQLite, nos principais bancos e em motores de Big Data (a sintaxe básica é padronizada).'
          ),
          sl(
            'OVER, PARTITION BY e ORDER BY',
            'A cláusula OVER define a janela. PARTITION BY divide as linhas em grupos independentes (um por vendedor); ORDER BY define a ordem dentro de cada grupo. Exemplo: ROW_NUMBER() OVER (PARTITION BY vendedor ORDER BY valor DESC) numera as vendas de cada vendedor da maior para a menor, recomeçando do 1 a cada vendedor. Sem PARTITION BY, a janela é a tabela toda. Erro comum: esquecer que ORDER BY dentro do OVER é diferente do ORDER BY no fim da consulta, que só ordena a saída.'
          ),
          sl(
            'ROW_NUMBER, RANK e empates',
            'ROW_NUMBER dá um número único a cada linha (1, 2, 3, 4), desempatando de forma arbitrária se não houver critério extra. RANK dá a empates a mesma posição e PULA os números seguintes (1, 1, 3). Com valores 150, 150 e 100, ROW_NUMBER é 1, 2, 3 e RANK é 1, 1, 3. Para "o melhor de cada grupo", use ROW_NUMBER = 1 (garante uma linha); para "todos os empatados em primeiro", use RANK = 1. Se quiser desempate determinístico, acrescente uma segunda coluna ao ORDER BY.'
          ),
          sl(
            'LAG, acumulado e média móvel',
            'LAG(coluna) traz o valor da linha ANTERIOR dentro da janela (LEAD traz o próximo): ideal para calcular variações (valor de hoje menos o de ontem). SUM(valor) OVER (PARTITION BY ... ORDER BY dia) com ORDER BY vira SOMA ACUMULADA: cada linha soma tudo até ela. A MÉDIA MÓVEL define uma moldura (frame) com ROWS BETWEEN 1 PRECEDING AND CURRENT ROW, ou seja, a linha atual e a anterior, suavizando oscilações. A moldura diz quais linhas da janela entram no cálculo daquela linha.'
          ),
          sl(
            'Executando no SQLite',
            'O código usa vendas fictícias de dois vendedores e calcula, lado a lado, ROW_NUMBER, RANK, LAG, soma acumulada e média móvel de 2 dias. Observe o empate de Ana nos dias 2 e 3 (valor 150): RANK repete 1, ROW_NUMBER desempata. Depois obtém o melhor dia de cada vendedor com ROW_NUMBER dentro de uma subconsulta. Saída real:',
            `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE vendas (vendedor TEXT, dia INTEGER, valor INTEGER);
INSERT INTO vendas VALUES
 ('Ana',1,100),('Ana',2,150),('Ana',3,150),('Ana',4,90),
 ('Beto',1,200),('Beto',2,80),('Beto',3,120);
""")
q = """
SELECT vendedor, dia, valor,
       ROW_NUMBER() OVER (PARTITION BY vendedor ORDER BY valor DESC, dia) AS rn,
       RANK()       OVER (PARTITION BY vendedor ORDER BY valor DESC)      AS rk,
       LAG(valor)   OVER (PARTITION BY vendedor ORDER BY dia)             AS anterior,
       SUM(valor)   OVER (PARTITION BY vendedor ORDER BY dia)             AS acumulado,
       AVG(valor)   OVER (PARTITION BY vendedor ORDER BY dia
                          ROWS BETWEEN 1 PRECEDING AND CURRENT ROW)       AS media_movel2
FROM vendas ORDER BY vendedor, dia
"""
print("vendedor dia valor rn rk anterior acumulado media_movel2")
for r in db.execute(q):
    print(r)
# top-1 por vendedor: window function dentro de subconsulta
print("melhor dia de cada vendedor:")
for r in db.execute("""SELECT vendedor, dia, valor FROM (
        SELECT *, ROW_NUMBER() OVER (PARTITION BY vendedor ORDER BY valor DESC, dia) AS rn FROM vendas)
        WHERE rn = 1 ORDER BY vendedor"""):
    print(" ", r)

# Saída real da execução:
# vendedor dia valor rn rk anterior acumulado media_movel2
# ('Ana', 1, 100, 3, 3, None, 100, 100.0)
# ('Ana', 2, 150, 1, 1, 100, 250, 125.0)
# ('Ana', 3, 150, 2, 1, 150, 400, 150.0)
# ('Ana', 4, 90, 4, 4, 150, 490, 120.0)
# ('Beto', 1, 200, 1, 1, None, 200, 200.0)
# ('Beto', 2, 80, 3, 3, 200, 280, 140.0)
# ('Beto', 3, 120, 2, 2, 80, 400, 100.0)
# melhor dia de cada vendedor:
#   ('Ana', 2, 150)
#   ('Beto', 1, 200)`
          ),
          sl(
            'Cuidados de desempenho e privacidade',
            'Window functions exigem ordenar dados dentro de cada partição: em bases enormes, uma PARTITION BY com poucos valores muito populares cria partições gigantes (relacione com data skew). Prefira filtrar antes de aplicar a janela. Em privacidade, funções de janela são úteis para amostrar "o último registro por pessoa" ou deduplicar, mas lembre que uma coluna de ranking sobre dados pessoais continua sendo derivada de dado pessoal; trate o resultado com o mesmo controle de acesso e não exponha identificadores desnecessários nas tabelas de saída.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença essencial entre GROUP BY e uma window function?', 'b', [
          'GROUP BY mantém as linhas e a window function colapsa cada grupo em uma única linha',
          'GROUP BY colapsa as linhas de cada grupo; a window function preserva as linhas',
          'A window function só funciona em tabelas sem grupos, e GROUP BY só em tabelas com grupos',
          'Não há diferença, pois as duas produzem a mesma saída para essa consulta'
        ], 'Window functions adicionam colunas sem perder linhas. A descrição invertida está errada, as duas se combinam com grupos e os resultados são diferentes.'),
        mcq('q2', 'Com valores 150, 150 e 100 (ordem decrescente), quais são os resultados de RANK()?', 'd', [
          '1, 2, 3',
          '1, 1, 2',
          '1, 2, 2',
          '1, 1, 3'
        ], 'RANK dá a mesma posição aos empates e pula os números seguintes: 1, 1, 3. 1, 2, 3 seria ROW_NUMBER, 1, 1, 2 seria DENSE_RANK e a quarta sequência não corresponde a nenhuma função.'),
        mcq('q3', 'Como obter exatamente UMA linha com a maior venda de cada vendedor, mesmo havendo empate?', 'c', [
          'RANK() sem PARTITION BY, filtrando posição 1 para os vendedores de uma vez',
          'GROUP BY vendedor com SUM(valor), pois a soma identifica a maior venda',
          'ROW_NUMBER() com PARTITION BY vendedor e ORDER BY valor DESC, filtrando 1',
          'LAG(valor) sobre a tabela inteira, pegando o valor anterior à maior venda'
        ], 'ROW_NUMBER garante uma linha por partição. RANK pode devolver várias em caso de empate (e sem partição seria global), SUM não identifica a maior venda e LAG traz a linha anterior.'),
        fill('q4', 'Complete com a função de janela que traz o valor da linha anterior dentro da partição.', `SELECT dia, valor, ___(valor) OVER (ORDER BY dia) AS anterior FROM vendas`, ['lag'], 'LAG traz o valor da linha anterior na ordem da janela; LEAD traz o seguinte.'),
        mcq('q5', 'Qual expressão calcula a soma acumulada de valor por vendedor, em ordem de dia?', 'a', [
          'SUM(valor) OVER (PARTITION BY vendedor ORDER BY dia)',
          'SUM(valor) GROUP BY vendedor ORDER BY dia',
          'ROW_NUMBER() OVER (PARTITION BY vendedor ORDER BY valor)',
          'AVG(valor) OVER (PARTITION BY dia)'
        ], 'SUM com OVER e ORDER BY dentro da janela acumula linha a linha. A segunda numera linhas, a primeira não é uma window function válida e AVG por dia calcula média por dia, não acumulado.'),
        mcq('q6', 'A média móvel de 2 dias usa ROWS BETWEEN 1 PRECEDING AND CURRENT ROW. O que essa moldura inclui para o dia 3?', 'c', [
          'A linha do dia 3',
          'As linhas dos dias 1, 2 e 3',
          'As linhas dos dias 2 e 3',
          'As linhas dos dias 3 e 4'
        ], '1 PRECEDING é a linha anterior; junto com a atual são duas linhas, dias 2 e 3. Só a atual seria CURRENT ROW sozinho, e incluir o dia 1 ou o 4 exigiria outras molduras.'),
        mcq('q7', 'Uma consulta com ROW_NUMBER particionada por país está lenta, pois 85% dos dados são de um único país. Qual é a causa provável?', 'a', [
          'A partição desse país é gigante e concentra o trabalho de ordenação, um caso de skew',
          'Window functions não funcionam com mais de um país, e o banco refaz o cálculo várias vezes',
          'O ROW_NUMBER precisa de criptografia para ordenar, o que o torna lento',
          'O ORDER BY dentro do OVER é ignorado quando há PARTITION BY'
        ], 'Partições desiguais concentram trabalho em uma máquina. Window functions suportam muitos grupos, criptografia não é necessária e o ORDER BY do OVER é respeitado.'),
        fill('q8', 'Complete com a cláusula que define a janela de cálculo (partições e ordem) de uma window function.', `ROW_NUMBER() ___ (PARTITION BY vendedor ORDER BY valor DESC)`, ['over'], 'A cláusula OVER define a janela: partições, ordem e moldura.')
      ]
    },
    {
      id: 'bdi-12-sql-cte-e-planos-de-execucao',
      title: 'SQL: CTEs, subconsultas e planos de execução',
      goal: 'Escrever consultas legíveis com CTE e subconsultas e ler um plano de execução (EXPLAIN) para entender o que o banco faz.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Subconsultas e CTEs',
            'Uma SUBCONSULTA é um SELECT dentro de outro: "clientes cujo total está acima da média" precisa antes calcular a média. Aninhar muitas fica ilegível. A CTE (Common Table Expression) resolve com a cláusula WITH: você dá NOME a cada passo intermediário e a consulta final lê esses nomes como se fossem tabelas, de cima para baixo. WITH total_por_cliente AS (...), media AS (...) SELECT ... A CTE vale só para aquela consulta (não é gravada no banco) e deixa a lógica em etapas. Erro comum: achar que a CTE sempre "guarda" o resultado; dependendo do motor, ela é só uma forma de escrever e pode ser recalculada.'
          ),
          sl(
            'O que é um plano de execução',
            'SQL diz O QUE você quer; o otimizador do banco decide COMO obtê-lo: qual tabela ler primeiro, se usa índice, em que ordem fazer os joins. O PLANO DE EXECUÇÃO é a descrição dessa estratégia, e você o vê com EXPLAIN (no SQLite, EXPLAIN QUERY PLAN; em outros bancos e motores, conforme a documentação do produto). Ler o plano é a primeira ferramenta de diagnóstico de uma consulta lenta: ele mostra se o banco está varrendo tudo ou buscando pelo caminho certo.'
          ),
          sl(
            'Lendo SCAN e SEARCH',
            'No SQLite, as duas palavras mais importantes são SCAN e SEARCH. SCAN tabela significa varredura completa: o banco lê todas as linhas e testa o filtro em cada uma. SEARCH tabela USING INDEX ... (coluna=?) significa busca direta pelo índice, indo só às linhas necessárias. Quando a consulta filtra por uma coluna sem índice, o plano mostra SCAN; criar o índice muda para SEARCH. Outros bancos usam nomes diferentes (Seq Scan, Index Scan, TableScan), mas a ideia é a mesma: varredura x acesso direcionado.'
          ),
          sl(
            'Executando CTE e EXPLAIN',
            'O código cria cinco pedidos fictícios, usa duas CTEs para achar clientes acima da média e mostra o plano de execução de um filtro por cliente antes e depois de criar um índice, além da busca pela chave primária. Note que o parâmetro é passado com ? (consulta parametrizada), prática obrigatória para evitar injeção de SQL. Saída real:',
            `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente TEXT, valor REAL);
INSERT INTO pedidos VALUES (1,'c1',50),(2,'c1',70),(3,'c2',20),(4,'c3',300),(5,'c3',10);
""")
# CTE: da nome a um passo intermediario, deixando a consulta legivel de cima para baixo
q = """
WITH total_por_cliente AS (
    SELECT cliente, SUM(valor) AS total FROM pedidos GROUP BY cliente
), media AS (
    SELECT AVG(total) AS m FROM total_por_cliente
)
SELECT t.cliente, t.total FROM total_por_cliente t, media
WHERE t.total > media.m ORDER BY t.total DESC
"""
print("clientes acima da media:", db.execute(q).fetchall())

# ler o plano de execucao antes e depois de criar um indice
consulta = "SELECT * FROM pedidos WHERE cliente = ?"
def plano(sql):
    for linha in db.execute("EXPLAIN QUERY PLAN " + sql, ("c3",)):
        print("  ", linha[3])
print("plano sem indice:")
plano(consulta)
db.execute("CREATE INDEX idx_pedidos_cliente ON pedidos(cliente)")
print("plano com indice:")
plano(consulta)
print("plano de busca pela chave primaria:")
for linha in db.execute("EXPLAIN QUERY PLAN SELECT * FROM pedidos WHERE id = ?", (4,)):
    print("  ", linha[3])

# Saída real da execução:
# clientes acima da media: [('c3', 310.0)]
# plano sem indice:
#    SCAN pedidos
# plano com indice:
#    SEARCH pedidos USING INDEX idx_pedidos_cliente (cliente=?)
# plano de busca pela chave primaria:
#    SEARCH pedidos USING INTEGER PRIMARY KEY (rowid=?)`
          ),
          sl(
            'Dicas para ler planos',
            'Passos práticos: (1) rode o EXPLAIN da consulta lenta; (2) procure varreduras completas de tabelas grandes; (3) verifique se os filtros usam colunas indexadas ou de partição; (4) veja a ordem dos joins (tabelas pequenas primeiro costuma ser melhor); (5) mude UMA coisa por vez (índice, reescrita, estatísticas) e compare. Planos dependem de estatísticas sobre os dados: se estiverem desatualizadas, o otimizador escolhe mal. E lembre que o plano mostra a estratégia, não o tempo; medir continua sendo necessário.'
          ),
          sl(
            'Segurança: parâmetros e logs',
            'Consultas devem receber valores por PARÂMETROS (o ? do exemplo), nunca por concatenação de texto: concatenar entrada de usuário na string SQL abre espaço para injeção de SQL, que é a manipulação do significado da consulta. Isso vale para análises também. Outro cuidado: planos e consultas lentas costumam ir para logs, e as consultas podem conter valores literais com dados pessoais; configure os logs para registrar o texto parametrizado (com ?), não os valores. Veja o curso de OWASP para aprofundar injeção.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Para que serve uma CTE (WITH ... AS)?', 'b', [
          'Gravar permanentemente o resultado de uma etapa em uma tabela do banco para consultas futuras',
          'Dar nome a etapas intermediárias de uma consulta, deixando-a legível em passos',
          'Criar um índice temporário automático sobre as colunas das tabelas usadas',
          'Executar a consulta em paralelo em vários servidores, ganhando velocidade'
        ], 'A CTE organiza a consulta em passos nomeados e vale só para ela. Não grava tabela, não cria índice e não garante paralelismo.'),
        mcq('q2', 'Em EXPLAIN QUERY PLAN do SQLite, o que significa a linha SCAN pedidos?', 'b', [
          'O banco busca diretamente as linhas desejadas usando um índice sobre o filtro',
          'O banco lê todas as linhas da tabela e testa o filtro em cada uma',
          'A tabela está vazia e a consulta termina imediatamente sem ler nada',
          'A tabela está criptografada e precisa ser verificada contra vírus antes da leitura'
        ], 'SCAN é varredura completa. Busca direta é SEARCH, tabela vazia não gera esse aviso e o plano não trata de criptografia nem de vírus.'),
        mcq('q3', 'Depois de CREATE INDEX em pedidos(cliente), o plano mudou de SCAN para SEARCH ... USING INDEX. O que isso indica?', 'b', [
          'A consulta agora lê a tabela inteira duas vezes, uma pelo índice e outra pelos dados',
          'A consulta por cliente agora vai direto às linhas necessárias pelo índice',
          'O índice substituiu a tabela, que foi removida para economizar espaço',
          'A consulta deixou de aceitar parâmetros, pois o índice exige valores fixos'
        ], 'SEARCH com índice é acesso direcionado. Não lê a tabela duas vezes, o índice não substitui a tabela e continua aceitando parâmetros.'),
        fill('q4', 'Complete com o comando que mostra o plano de execução de uma consulta no SQLite (EXPLAIN QUERY ___).', `EXPLAIN QUERY ___ SELECT * FROM pedidos WHERE cliente = ?`, ['plan'], 'EXPLAIN QUERY PLAN mostra a estratégia escolhida pelo otimizador.'),
        mcq('q5', 'Uma consulta ficou lenta. Qual é o melhor primeiro passo de diagnóstico?', 'd', [
          'Aumentar a memória do servidor sem olhar o plano, pois toda lentidão é falta de memória',
          'Reescrever todas as consultas do sistema com CTEs, que sempre aceleram o resultado',
          'Apagar as tabelas antigas, que tornam as consultas mais lentas',
          'Ver o plano de execução e achar varreduras completas e filtros sem índice ou partição'
        ], 'O plano mostra o que o banco faz e onde está o custo. Memória pode não ser a causa, CTE nem sempre acelera e apagar tabelas é destrutivo e sem relação.'),
        mcq('q6', 'Qual é a forma correta de passar o código do cliente digitado por um usuário a uma consulta?', 'a', [
          'Como parâmetro (WHERE cliente = ?), deixando o banco tratar o valor como dado',
          'Concatenando o texto digitado na string SQL, pois o usuário já foi autenticado',
          'Removendo as aspas simples do texto digitado e concatenando o restante',
          'Convertendo o texto para maiúsculas antes de concatenar na consulta'
        ], 'Parâmetros impedem que a entrada altere a estrutura da consulta. Autenticação, remoção de aspas e maiúsculas não bastam contra injeção.'),
        mcq('q7', 'Por que logs de consultas lentas merecem cuidado com privacidade?', 'd', [
          'Porque logs são públicos e podem ser lidos por pessoas da internet',
          'Porque logs gravam o plano e não contêm texto de consulta',
          'Porque a LGPD proíbe o uso de logs em bancos de dados',
          'Podem conter valores literais com dados pessoais; registre o texto parametrizado'
        ], 'Valores literais no texto da consulta podem vazar dados pessoais para logs. Logs não são públicos por natureza, costumam conter o texto e logs são legítimos (e úteis para segurança) quando bem projetados.'),
        fill('q8', 'Complete com a palavra que o SQLite mostra no plano quando a consulta lê TODAS as linhas da tabela.', `-- plano sem indice:  ___ pedidos`, ['scan'], 'SCAN indica varredura completa; SEARCH indica acesso por índice ou chave.')
      ]
    },
    {
      id: 'bdi-13-indices-e-analitica',
      title: 'Índices e analítica: quando ajudam e quando não',
      goal: 'Entender o que um índice faz, quando ele acelera, quando é inútil e por que scans completos são normais em analítica.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um índice',
            'Um ÍNDICE é uma estrutura auxiliar (geralmente uma árvore ordenada) que guarda os valores de uma coluna junto com a localização das linhas. É como o índice remissivo de um livro: em vez de ler o livro todo para achar uma palavra, você consulta o índice e vai direto à página. Uma busca pontual (WHERE usuario = 123) passa de varrer milhões de linhas para algumas poucas leituras. Índices existem em bancos relacionais e em vários NoSQL; já nos formatos colunares, o papel é feito por estatísticas por bloco e partições.'
          ),
          sl(
            'O custo dos índices',
            'Índice não é de graça: (1) ocupa espaço extra; (2) torna escritas mais lentas, pois cada INSERT, UPDATE ou DELETE precisa atualizar também os índices; (3) precisa ser mantido e pode ficar desatualizado em estatísticas. Por isso não se indexa tudo, e sim as colunas usadas em filtros e junções frequentes. Em cargas de escrita intensa (ingestão de milhões de eventos por segundo), cada índice a mais pesa muito. Erro comum: criar um índice para cada coluna "por garantia".'
          ),
          sl(
            'Quando o índice NÃO ajuda',
            'Três situações. (1) BAIXA SELETIVIDADE: se o filtro devolve uma grande fração da tabela (tipo = view em 80% das linhas), ler pelo índice é pior que varrer, pois cada linha exigiria um salto aleatório; o motor pode ignorar o índice. (2) FUNÇÃO NA COLUNA: WHERE usuario + 0 = ? ou LOWER(nome) = ? impede o uso direto do índice, pois o índice guarda o valor puro. (3) ANALÍTICA: consultas que somam, contam ou calculam médias sobre grandes partes da tabela precisam de qualquer jeito ler muitas linhas; aí vale mais o armazenamento colunar, a compressão, a poda de partições e o processamento paralelo que índices.'
          ),
          sl(
            'Scan completo não é pecado',
            'Em OLTP, SCAN de tabela grande é sinal de problema. Em OLAP/Big Data, varrer muitos dados é o jeito normal, e os motores são construídos para isso: leitura sequencial de blocos grandes é muito mais barata por byte que muitos saltos aleatórios, e o trabalho é dividido em paralelo entre máquinas. A pergunta certa em analítica não é "tem índice?" e sim "estou lendo só as colunas e partições necessárias, em paralelo, com bons arquivos?". Por isso data warehouses em nuvem e motores como Spark focam em colunar + partição + paralelismo, e não em índices por coluna.'
          ),
          sl(
            'Executando: índice, scan e baixa seletividade',
            'O código cria 300000 eventos fictícios com índices em usuario e tipo e mostra: a busca por usuário com SEARCH (e o scan forçado com NOT INDEXED), a consulta em tipo (80% de view) e o caso da função na coluna. Os tempos VARIAM por máquina: use só a ordem de grandeza relativa. Saída real desta execução:',
            `import sqlite3, random, time
random.seed(11)
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE ev (id INTEGER PRIMARY KEY, usuario INTEGER, tipo TEXT, valor REAL)")
tipos = ["view", "view", "view", "view", "view", "view", "view", "view", "buy", "cart"]  # ~80% view
db.executemany("INSERT INTO ev (usuario, tipo, valor) VALUES (?,?,?)",
               [(random.randint(1, 50000), random.choice(tipos), random.uniform(1, 100))
                for _ in range(300000)])
db.execute("CREATE INDEX idx_usuario ON ev(usuario)")
db.execute("CREATE INDEX idx_tipo ON ev(tipo)")

def plano(sql, params=()):
    return [l[3] for l in db.execute("EXPLAIN QUERY PLAN " + sql, params)]
def tempo(sql, params=()):
    t = time.perf_counter()
    r = db.execute(sql, params).fetchall()
    return r, (time.perf_counter() - t) * 1000

# 1) busca pontual: indice ajuda muito
r, ms1 = tempo("SELECT COUNT(*) FROM ev WHERE usuario = ?", (123,))
print("busca por usuario:", plano("SELECT COUNT(*) FROM ev WHERE usuario = ?", (123,)))
# 2) mesma consulta SEM poder usar o indice (INDEXED BY proibe; NOT INDEXED desliga)
r, ms2 = tempo("SELECT COUNT(*) FROM ev NOT INDEXED WHERE usuario = ?", (123,))
print("sem indice       :", plano("SELECT COUNT(*) FROM ev NOT INDEXED WHERE usuario = ?", (123,)))
print("tempo com indice vs scan (varia por maquina):", round(ms1, 3), "ms vs", round(ms2, 3), "ms")
# 3) analitica: agregar coluna de baixa seletividade (80% das linhas sao 'view')
print("filtro tipo='view':", plano("SELECT AVG(valor) FROM ev WHERE tipo = ?", ("view",)))
print("linhas 'view':", db.execute("SELECT COUNT(*) FROM ev WHERE tipo='view'").fetchone()[0], "de 300000")
# 4) funcao sobre a coluna impede o uso do indice
print("com funcao na coluna:", plano("SELECT COUNT(*) FROM ev WHERE usuario + 0 = ?", (123,)))

# Saída real da execução:
# busca por usuario: ['SEARCH ev USING COVERING INDEX idx_usuario (usuario=?)']
# sem indice       : ['SCAN ev']
# tempo com indice vs scan (varia por maquina): 0.039 ms vs 8.293 ms
# filtro tipo='view': ['SEARCH ev USING INDEX idx_tipo (tipo=?)']
# linhas 'view': 240243 de 300000
# com funcao na coluna: ['SCAN ev USING COVERING INDEX idx_usuario']`
          ),
          sl(
            'Segurança: índices guardam dados',
            'Um índice é uma CÓPIA dos valores da coluna: indexar uma coluna de dados pessoais (e-mail, documento) cria outra cópia do dado, com seus próprios requisitos de acesso, criptografia em repouso e eliminação (apagar a linha deve apagar também a entrada do índice, e backups guardam ambos). Quando precisar buscar por documento, considere indexar o valor pseudonimizado (HMAC com chave guardada em local restrito), e não o valor em texto. Lembre que pseudonimizar NÃO é anonimizar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual analogia descreve melhor um índice de banco de dados?', 'c', [
          'Uma cópia de segurança completa do banco guardada em outra máquina para emergências',
          'Um dicionário de compressão que troca textos repetidos por códigos curtos',
          'O índice remissivo de um livro, que aponta para a página sem ler tudo',
          'Uma regra de acesso que define quais usuários podem ler cada linha'
        ], 'O índice aponta para a localização das linhas. Backup, dicionário de compressão e controle de acesso são outros mecanismos.'),
        mcq('q2', 'Qual é o custo típico de adicionar vários índices a uma tabela com ingestão pesada de eventos?', 'd', [
          'As leituras ficam mais lentas, pois o banco precisa ler os índices antes de cada consulta',
          'Os dados deixam de poder ser apagados, pois o índice os protege contra exclusão',
          'Sem custo, pois índices são mantidos pelo sistema sem trabalho adicional',
          'As escritas ficam mais lentas e o armazenamento cresce, pois cada índice é atualizado'
        ], 'Cada escrita atualiza também os índices e eles ocupam espaço. Leituras geralmente melhoram, apagar continua possível e a manutenção tem custo.'),
        mcq('q3', 'Uma coluna tipo tem o valor view em 80% das linhas. Por que um índice nela ajuda pouco ao filtrar tipo = view?', 'a', [
          'O filtro devolve a maior parte da tabela, e ler pelo índice sai mais caro que varrer',
          'O índice não aceita colunas de texto, então é ignorado nas consultas sobre tipo',
          'O índice só funciona para colunas numéricas, e tipo é texto',
          'O banco apaga o índice automaticamente quando um valor passa de 50% das linhas'
        ], 'Baixa seletividade: a fração devolvida é grande. Índices aceitam texto, não há restrição a numéricos e o banco não apaga índices por esse motivo.'),
        fill('q4', 'Complete com a propriedade do filtro que mede o quão pouco ele devolve da tabela (alta ___ = poucas linhas).', `-- indice ajuda quando a ___ do filtro e alta (poucas linhas)`, ['seletividade', 'selectividade'], 'Alta seletividade significa que o filtro devolve poucas linhas, caso em que o índice ajuda.'),
        mcq('q5', 'Por que WHERE usuario + 0 = ? impede o uso direto do índice em usuario?', 'b', [
          'Porque somar zero altera o tipo da coluna de forma permanente no banco',
          'O índice guarda o valor puro, e a expressão na coluna impede a busca direta',
          'Porque o índice só funciona quando o filtro usa o operador de desigualdade',
          'Porque funções são proibidas em consultas SQL parametrizadas'
        ], 'O índice está ordenado pelo valor puro; aplicar uma função na coluna impede a busca direta (use a expressão do lado do valor, ou índice sobre a expressão quando o banco permitir). Somar zero não altera a coluna e funções são permitidas.'),
        mcq('q6', 'Em analítica sobre bilhões de linhas, qual é a pergunta de desempenho mais útil?', 'c', [
          'Existe um índice em cada coluna da tabela, garantindo busca direta por filtro?',
          'A consulta evita varreduras, lendo uma linha por vez?',
          'Estou lendo só as colunas e partições necessárias, em paralelo e com bons arquivos?',
          'Os dados estão em formato texto, para facilitar a leitura humana nos logs?'
        ], 'Em analítica, a varredura é normal e a eficiência vem de colunar, poda, paralelismo e bons arquivos. Indexar tudo é inviável, evitar varredura não é o objetivo e texto é mais lento.'),
        mcq('q7', 'Uma equipe precisa buscar rapidamente clientes por CPF. Qual abordagem protege melhor a privacidade?', 'b', [
          'Indexar o CPF em texto e liberar a leitura do índice para toda a empresa',
          'Indexar o valor pseudonimizado (HMAC com chave restrita) e proteger a chave',
          'Guardar o CPF em texto no nome de um arquivo, para busca rápida pelo sistema',
          'Calcular um hash simples sem segredo e considerar o dado anonimizado'
        ], 'Um HMAC com chave protegida permite buscar sem expor o CPF, embora seja pseudonimização. CPF em texto no índice ou em nome de arquivo espalha o dado, e hash simples de CPF é reversível por tentativa.'),
        fill('q8', 'Complete com a opção do SQLite que mostra o plano e a palavra do plano para varredura completa de tabela (scan).', `EXPLAIN QUERY PLAN SELECT * FROM ev NOT INDEXED WHERE usuario = ?  --> ___ ev`, ['scan'], 'Sem poder usar índice, o plano mostra SCAN ev: varredura completa.')
      ]
    },
    {
      id: 'bdi-53-sql-com-json-e-dados-semiestruturados',
      title: 'SQL com JSON e dados semiestruturados',
      goal: 'Consultar JSON dentro do SQL (extrair campos, achatar listas aninhadas), entender esquema na leitura x na escrita e decidir quando promover um campo a coluna.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: dados que chegam como JSON',
            'Muitas fontes (APIs, eventos de aplicativos, logs) entregam JSON, formato que você viu na primeira parte do curso: objetos com campos aninhados e listas. Já o SQL trabalha com tabelas de colunas fixas. Dado semiestruturado é o dado que tem alguma organização (campos nomeados) mas sem um esquema rígido: um evento de compra tem \'itens\', um evento de visita tem \'pagina\', e cada registro pode ter campos diferentes. Uma saída simples é guardar o JSON inteiro, como texto, numa coluna (aqui chamada payload), e deixar o próprio SQL abrir o JSON na hora da consulta. Esta lição mostra como fazer isso e quando deixa de valer a pena.\n\nO SQLite que usamos aqui tem funções JSON; outros bancos e motores têm funções parecidas com nomes e sintaxes próprios (confira a documentação do produto na versão em uso). Para conferir no SQLite da sua máquina, rode SELECT json_valid(\'{}\'): devolve 1 se as funções JSON existem.'
          ),
          sl(
            'json_extract: pegar um campo pelo caminho',
            'json_extract(texto_json, caminho) devolve o valor que está no caminho indicado. O caminho começa com $ (a raiz do documento) e segue por pontos e colchetes: $.usuario é o campo usuario; $.itens[0].sku é o campo sku do primeiro item da lista (a contagem começa em 0). Se o campo não existe naquele registro, o resultado é NULL (não é erro): é por isso que registros diferentes convivem na mesma coluna. Erro comum: esquecer que o texto precisa ser JSON válido; um registro quebrado faz a função falhar ou devolver resultado inesperado, e json_valid(payload) permite filtrar ou contar os inválidos antes.',
            `con = sqlite3.connect(':memory:')
con.execute('CREATE TABLE eventos (id INTEGER, payload TEXT)')
docs = [
 {"usuario": "u1", "tipo": "compra", "itens": [{"sku": "A1", "qtd": 2, "preco": 10.0}, {"sku": "B2", "qtd": 1, "preco": 25.5}]},
 {"usuario": "u2", "tipo": "visita", "pagina": "/home"},
 {"usuario": "u1", "tipo": "compra", "itens": [{"sku": "A1", "qtd": 1, "preco": 10.0}]},
]
con.executemany('INSERT INTO eventos VALUES (?, ?)', [(i, json.dumps(d)) for i, d in enumerate(docs, 1)])
print('-- extrair campos')
for r in con.execute("SELECT id, json_extract(payload,'$.usuario'), json_extract(payload,'$.tipo'), json_extract(payload,'$.pagina') FROM eventos"): print(r)

# saída real (id, usuario, tipo, pagina):
# (1, 'u1', 'compra', None)
# (2, 'u2', 'visita', '/home')
# (3, 'u1', 'compra', None)`
          ),
          sl(
            'Achatar JSON aninhado com json_each',
            'Uma compra tem uma LISTA de itens dentro do mesmo registro. Para analisar por item (somar valor por SKU, por exemplo) precisamos de uma linha por item: isso se chama achatar (flatten) o JSON. A função json_each(texto, caminho) funciona como uma tabela: devolve uma linha para cada elemento da lista indicada, e a coluna value traz o elemento (um objeto JSON), do qual extraímos campos com json_extract. Ela entra na cláusula FROM, depois do nome da tabela original, e cada evento se repete uma vez por item. Registros sem a lista (como a visita) simplesmente não produzem linha. Depois de achatado, GROUP BY e SUM funcionam como em qualquer tabela. Erro comum: somar valores da compra inteira DEPOIS de achatar e contar a mesma compra várias vezes; sempre pergunte qual é o grão (uma linha por quê?).',
            `q = """SELECT e.id, json_extract(e.payload,'$.usuario') AS usuario,
       json_extract(i.value,'$.sku') AS sku,
       json_extract(i.value,'$.qtd') * json_extract(i.value,'$.preco') AS total
FROM eventos e, json_each(e.payload,'$.itens') AS i"""
for r in con.execute(q): print(r)
print('-- agregacao sobre o achatado')
for r in con.execute("SELECT usuario, SUM(total) FROM (%s) GROUP BY usuario" % q): print(r)

# saída real do achatamento e da soma por usuário:
# (1, 'u1', 'A1', 20.0)
# (1, 'u1', 'B2', 25.5)
# (3, 'u1', 'A1', 10.0)
# ('u1', 55.5)`
          ),
          sl(
            'Esquema na escrita x esquema na leitura',
            'Esquema na escrita (schema on write): a tabela tem colunas e tipos definidos de antemão e o dado é validado quando entra; o que não cabe no esquema é rejeitado ou tratado na carga. É o modelo dos bancos relacionais e dos data warehouses. Esquema na leitura (schema on read): guarda-se o dado bruto (por exemplo JSON em texto) e a estrutura é aplicada só na consulta, como fizemos com json_extract. É o modelo típico de lagos de dados.\n\nTroca: na leitura você ganha flexibilidade (campos novos passam sem alterar nada, nenhum evento é recusado), mas os erros aparecem tarde, dentro da consulta (um campo que mudou de número para texto, um nome de campo digitado errado que vira NULL em silêncio), cada consulta repete o trabalho de interpretar o JSON e fica mais lenta, e a equipe precisa combinar o significado dos campos fora do banco. Na escrita você ganha qualidade e velocidade, ao custo de ter que evoluir o esquema (veja a lição sobre evolução de esquema) a cada mudança da fonte.'
          ),
          sl(
            'Quando promover um campo a coluna',
            'Promover é extrair um campo do JSON e guardá-lo como coluna própria, com tipo definido. Vale a pena quando o campo: (1) aparece em filtros, junções ou GROUP BY de quase toda consulta; (2) tem tipo e significado estáveis; (3) é consultado com frequência suficiente para justificar o custo de extrair uma vez só. Colunas próprias podem receber índice (lembra da lição de índices?) e, em formato colunar como Parquet, são lidas sem abrir o resto do documento. Campos raros ou instáveis ficam no JSON. O padrão comum é híbrido: colunas para o que é frequente, mais o payload bruto para o que ainda não se sabe que vai importar. No exemplo, usuario e tipo viram colunas, o índice acelera filtros e o payload original continua guardado.',
            `con.execute("CREATE TABLE eventos_col AS SELECT id, json_extract(payload,'$.usuario') AS usuario, json_extract(payload,'$.tipo') AS tipo, payload FROM eventos")
con.execute("CREATE INDEX ix_u ON eventos_col(usuario)")
print(con.execute("SELECT usuario, COUNT(*) FROM eventos_col WHERE tipo='compra' GROUP BY usuario").fetchall())

# saída real:
# [('u1', 2)]`
          ),
          sl(
            'Armadilhas, privacidade e segurança',
            'Dado pessoal escondido: um JSON de evento pode trazer e-mail, IP ou identificador dentro de um campo aninhado que ninguém catalogou. Trate o payload bruto como se contivesse dado pessoal: restrinja o acesso a ele, crie visões ou colunas só com os campos necessários (minimização) e deixe de fora ou mascare e-mail, nome e IP. Ao promover colunas, não promova dado pessoal sem finalidade clara.\n\nTipos inconsistentes: o mesmo campo pode vir como número num registro e como texto noutro (\'10\' e 10); valide antes de somar. Campo digitado errado devolve NULL sem erro; confira a contagem de NULLs. Segurança: o caminho JSON ($.campo) é parte do texto da consulta; se ele puder vir de um usuário, monte-o só a partir de uma lista de campos permitidos, e passe valores sempre como parâmetros (?), nunca concatenados. Retenção: quando for preciso apagar os dados de uma pessoa, o JSON bruto também precisa ser tratado, não só as colunas promovidas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'A tabela eventos tem uma coluna payload (texto) com {"usuario":"u1","tipo":"compra"} em cada linha. Qual consulta devolve apenas o usuário de cada evento?', 'd', [
          'SELECT payload.usuario AS usuario FROM eventos WHERE payload IS NOT NULL',
          'SELECT json_each(payload, \'usuario\') AS usuario FROM eventos ORDER BY id',
          'SELECT SUBSTR(payload, \'usuario\', 10) FROM eventos GROUP BY id',
          'SELECT json_extract(payload, \'$.usuario\') FROM eventos'
        ], 'json_extract recebe o texto JSON e um caminho começando em $, que aponta o campo desejado. A notação payload.usuario é de colunas e tabelas, não de documentos dentro de texto. json_each serve para percorrer listas, não para pegar um campo único. SUBSTR corta texto por posição e não entende a estrutura do JSON.'),
        mcq('q2', 'Alguns eventos não têm o campo pagina, e você roda json_extract(payload, \'$.pagina\') sobre um evento de compra que não possui esse campo. O que acontece?', 'b', [
          'A consulta é interrompida com erro de campo inexistente, e o resultado inteiro é descartado',
          'O resultado é NULL para aquela linha e a consulta continua normalmente',
          'O resultado é uma string vazia, que se comporta como valor preenchido nos filtros',
          'O resultado é 0, porque o SQL converte campo ausente para número'
        ], 'Campo ausente produz NULL, e isso é o que permite registros de formatos diferentes conviverem na mesma coluna. Não há erro de campo inexistente. NULL não é string vazia nem zero: filtros e somas tratam NULL de forma própria, e por isso vale contar NULLs para detectar nomes de campo digitados errado.'),
        mcq('q3', 'Cada compra tem uma lista com vários itens, e você precisa somar o valor por SKU. Qual é o passo correto?', 'd', [
          'Usar json_extract no caminho $.itens, que já devolve uma linha por item',
          'Aplicar GROUP BY direto sobre a coluna payload, pois o banco entende a lista',
          'Converter o payload para número com CAST e somar a coluna inteira',
          'Achatar a lista com json_each e só então agrupar por SKU'
        ], 'Para agrupar por item é preciso uma linha por item, e json_each cria isso a partir da lista. json_extract devolve um único valor (a lista inteira como texto), não várias linhas. GROUP BY sobre o texto bruto agruparia documentos inteiros, não SKUs. CAST de um JSON para número não faz sentido.'),
        fill('q4', 'Complete a função que transforma a lista $.itens em uma linha por item:', `SELECT e.id, json_extract(i.value, '$.sku') AS sku
FROM eventos e, ___(e.payload, '$.itens') AS i`, ['json_each'], 'json_each atua como uma tabela com uma linha por elemento da lista indicada; a coluna value traz cada elemento, de onde json_extract tira os campos.'),
        mcq('q5', 'Uma equipe guarda os eventos como JSON bruto e só define as colunas dentro das consultas. Qual é a principal vantagem dessa abordagem (esquema na leitura) e o seu custo?', 'a', [
          'Aceita campos novos sem mudar a carga, mas erros só aparecem na consulta',
          'Garante tipos corretos porque o banco valida cada campo antes de gravar o JSON',
          'Deixa as consultas mais rápidas, já que o JSON é pré-processado na gravação',
          'Dispensa combinar o significado dos campos, pois o próprio JSON documenta tudo'
        ], 'Esquema na leitura é flexível: nada é recusado na entrada. O custo é que problemas só surgem quando alguém consulta, e cada consulta repete a interpretação do JSON. Validação na gravação é o esquema na escrita, o oposto. A consulta sobre JSON bruto tende a ser mais lenta, não mais rápida, e o significado dos campos continua precisando de combinados e catálogo.'),
        mcq('q6', 'O campo usuario é filtrado em quase todas as consultas do time, tem sempre o mesmo tipo e a tabela de eventos tem milhões de linhas. O que é mais indicado?', 'a', [
          'Promover usuario a coluna própria e indexá-lo, mantendo o payload bruto para o resto',
          'Manter tudo no JSON, porque coluna própria impede que novos campos sejam aceitos pelo restante da tabela',
          'Apagar o payload original logo depois de extrair usuario, para economizar espaço de armazenamento',
          'Criar uma coluna temporária a cada consulta, extraindo o campo na hora, sem guardar nada'
        ], 'Campo frequente, estável e usado em filtros é o caso clássico de promoção, e a coluna pode receber índice. Manter o payload preserva a flexibilidade para o resto. Promover uma coluna não impede campos novos no JSON. Apagar o bruto perde dados que ainda podem ser úteis (e a decisão de retenção é outra). Extrair a cada consulta é justamente o custo repetido que a promoção elimina.'),
        mcq('q7', 'Um payload JSON de eventos traz, dentro de um campo aninhado, o e-mail da pessoa usuária. Qual é a conduta mais adequada para análises?', 'd', [
          'Liberar o payload completo aos analistas, pois dentro de um JSON o dado deixa de ser considerado pessoal',
          'Promover o e-mail a uma coluna para facilitar consultas, independentemente da finalidade da análise',
          'Apagar a coluna payload da tabela inteira, perdendo também os dados que não têm relação com pessoas nem com a finalidade',
          'Tratar o payload bruto como dado pessoal, restringir seu acesso e expor aos analistas uma visão sem o e-mail'
        ], 'O e-mail identifica pessoa mesmo estando dentro de um JSON; o controle precisa valer para o bruto, e a visão com o mínimo necessário aplica a minimização. O formato do dado não o torna anônimo. Promover o e-mail sem finalidade espalha ainda mais o dado pessoal. Apagar tudo é desproporcional e destrói valor sem necessidade.'),
        fill('q8', 'Complete a criação da tabela com a coluna usuario extraída do JSON:', `CREATE TABLE eventos_col AS
SELECT id, ___(payload, '$.usuario') AS usuario
FROM eventos`, ['json_extract'], 'json_extract(payload, \'$.usuario\') lê o campo usuario do documento e o grava como coluna comum, que pode ser indexada e filtrada sem reabrir o JSON.')
      ]
    },
    {
      id: 'bdi-14-joins-distribuidos-broadcast-e-shuffle',
      title: 'Joins distribuídos: broadcast e shuffle',
      goal: 'Entender como um join funciona quando os dados estão em várias máquinas e escolher entre broadcast e shuffle.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema do join distribuído',
            'Em um banco de uma máquina, o join é local. Em um cluster, as duas tabelas estão espalhadas por várias máquinas (nós), e as linhas que precisam se encontrar (mesmo cliente_id) podem estar em nós diferentes. Para unir, alguém precisa MOVER dados pela rede, que é o recurso mais caro e lento do cluster. Toda a estratégia de join distribuído é: mover o mínimo possível de dados. Duas estratégias dominam: shuffle join e broadcast join.'
          ),
          sl(
            'Shuffle join',
            'No SHUFFLE JOIN (também chamado de join por reparticionamento), as DUAS tabelas são reorganizadas pela chave do join: uma função de hash da chave decide para qual nó vai cada linha, de modo que todas as linhas de um mesmo cliente_id, das duas tabelas, cheguem ao mesmo nó. Depois, cada nó faz o join local. É a estratégia geral, funciona com qualquer tamanho de tabelas, mas move uma grande fração das DUAS tabelas pela rede e pode exigir gravar dados temporários em disco. É o mesmo shuffle do MapReduce que você viu no iniciante.'
          ),
          sl(
            'Broadcast join',
            'No BROADCAST JOIN, a tabela PEQUENA é copiada inteira para TODOS os nós, e a tabela grande fica onde está. Cada nó junta seus pedaços da grande com a cópia local da pequena, sem mover a grande. É muito mais barato quando uma das tabelas é pequena (dimensões, listas de referência). Limite: a tabela copiada precisa caber na memória de cada nó, e seu custo cresce com o NÚMERO de nós, pois cada um recebe uma cópia. Se a tabela "pequena" crescer, o broadcast deixa de compensar ou até falha por falta de memória. Em motores reais há um limiar configurável (conforme a documentação do produto).'
          ),
          sl(
            'Simulação: contando linhas enviadas',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Um cluster de 4 nós, 100000 pedidos e 1000 clientes fictícios. O código faz o join pelas duas estratégias, confere que o resultado é igual e conta as linhas que viajariam pela rede (linhas enviadas, não bytes). No final, mostra como a vantagem do broadcast some quando a tabela pequena cresce. Saída real:',
            `import random, zlib
random.seed(2)
NOS = 4
# tabela grande (pedidos) espalhada em 4 nos; tabela pequena (clientes) tambem
pedidos = [(i, random.randint(1, 1000), round(random.uniform(5, 200), 2)) for i in range(100000)]
clientes = [(c, "Cidade%02d" % (c % 20)) for c in range(1, 1001)]
no_ped = [pedidos[i::NOS] for i in range(NOS)]       # divisao qualquer, sem relacao com a chave
no_cli = [clientes[i::NOS] for i in range(NOS)]

def h(chave):
    return zlib.crc32(str(chave).encode()) % NOS

# --- SHUFFLE JOIN: reparticiona AS DUAS tabelas pela chave; so linhas que mudam de no andam na rede
movidas = 0
dest_ped = [[] for _ in range(NOS)]
dest_cli = [[] for _ in range(NOS)]
for n in range(NOS):
    for p in no_ped[n]:
        d = h(p[1]); dest_ped[d].append(p); movidas += (d != n)
    for c in no_cli[n]:
        d = h(c[0]); dest_cli[d].append(c); movidas += (d != n)
res_shuffle = 0.0
for n in range(NOS):
    cid = dict(dest_cli[n])
    res_shuffle += sum(p[2] for p in dest_ped[n] if p[1] in cid)
print("shuffle: linhas enviadas pela rede =", movidas)

# --- BROADCAST JOIN: copia a tabela PEQUENA inteira para todos os nos; a grande nao se move
enviadas = len(clientes) * (NOS - 1)  # cada no ja tem 1/4; recebe o resto (aprox. a tabela toda)
res_broadcast = 0.0
cid_total = dict(clientes)
for n in range(NOS):
    res_broadcast += sum(p[2] for p in no_ped[n] if p[1] in cid_total)
print("broadcast: linhas enviadas pela rede =", enviadas, "(clientes copiados a cada no)")
print("mesmo resultado?", round(res_shuffle, 2) == round(res_broadcast, 2), round(res_broadcast, 2))

# se a tabela 'pequena' crescer, o broadcast perde a vantagem
for tam in (1000, 20000, 100000):
    print("clientes =", tam, "-> broadcast envia", tam * (NOS - 1), "| shuffle envia ~", int((100000 + tam) * (NOS - 1) / NOS))

# Saída real da execução:
# shuffle: linhas enviadas pela rede = 75757
# broadcast: linhas enviadas pela rede = 3000 (clientes copiados a cada no)
# mesmo resultado? True 10250766.22
# clientes = 1000 -> broadcast envia 3000 | shuffle envia ~ 75750
# clientes = 20000 -> broadcast envia 60000 | shuffle envia ~ 90000
# clientes = 100000 -> broadcast envia 300000 | shuffle envia ~ 150000`
          ),
          sl(
            'Como escolher',
            'Regra de bolso: uma tabela pequena (cabe na memória com folga) e outra grande ⇒ broadcast; as duas grandes ⇒ shuffle. Boas práticas: filtre e projete (escolha só as colunas necessárias) ANTES do join, para mover menos dados; confira o plano de execução para ver qual estratégia o motor escolheu; mantenha estatísticas atualizadas para o otimizador estimar tamanhos. Se as duas tabelas já estiverem particionadas pela mesma chave, o join pode ser local, sem mover nada (colocalização). Cuidado com a chave do join muito desigual (próxima lição, data skew).'
          ),
          sl(
            'Segurança e privacidade no shuffle',
            'Dados em movimento e dados temporários também precisam de proteção. O shuffle trafega dados pela rede interna e grava arquivos temporários (spill) nos discos dos nós: habilite criptografia em trânsito entre os nós e em repouso nos discos temporários, conforme a documentação do motor, e garanta que esses arquivos sejam apagados ao fim do job. Ao fazer broadcast de uma tabela com dados pessoais (cadastro completo), você espalha uma cópia por TODOS os nós: faça antes uma projeção só com as colunas necessárias (id e região, por exemplo), nunca copie documentos ou contatos sem necessidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que o join distribuído precisa mover dados pela rede?', 'a', [
          'Porque as linhas que devem se unir (mesma chave) podem estar em nós diferentes',
          'Porque o SQL proíbe que duas tabelas fiquem no mesmo nó do cluster ao mesmo tempo',
          'Porque a rede é o único lugar onde se pode aplicar a função de hash a uma chave',
          'Porque o join precisa de uma cópia das tabelas em um servidor central'
        ], 'Sem colocalização, linhas com a mesma chave estão em nós distintos. Não há essa proibição, hash é local e não há servidor central obrigatório.'),
        mcq('q2', 'No shuffle join, o que acontece com as linhas das duas tabelas?', 'c', [
          'Só a tabela menor é movida, e a maior permanece onde está',
          'São enviadas para o nó com mais memória, que executa o join sozinho',
          'Reparticionadas pelo hash da chave, juntando chaves iguais no mesmo nó',
          'São ordenadas pela data de gravação, sem relação com a chave do join'
        ], 'O shuffle usa o hash da chave nas duas tabelas. Mover só a menor é o broadcast, e um único nó executando tudo e ordenar por data não são a estratégia.'),
        mcq('q3', 'Em quais condições o broadcast join é mais indicado?', 'c', [
          'As duas tabelas têm bilhões de linhas e precisam ser copiadas para os nós',
          'As duas tabelas já estão ordenadas por data de gravação, mesmo com tamanhos diferentes',
          'Uma das tabelas é pequena o suficiente para caber na memória de cada nó, e a outra é grande',
          'A chave do join tem muitos valores nulos'
        ], 'Broadcast copia a pequena para todos e evita mover a grande. Copiar duas tabelas enormes não cabe, a ordenação por data não é critério e nulos não definem a estratégia.'),
        fill('q4', 'Complete com o nome da estratégia em que a tabela pequena é copiada para todos os nós.', `# a tabela pequena é copiada para todos os nós: ___ join`, ['broadcast'], 'No broadcast join a tabela pequena é replicada para cada nó, e a grande não se move.'),
        mcq('q5', 'Na simulação, com 1000 clientes e 100000 pedidos em 4 nós, o broadcast enviou 3000 linhas e o shuffle mais de 75000. O que acontece se a tabela de clientes crescer para 100000 linhas?', 'b', [
          'O broadcast continua enviando 3000 linhas, pois o tamanho da tabela não influencia o custo',
          'O broadcast passa a enviar mais linhas que o shuffle, e deixa de compensar',
          'O shuffle passa a enviar menos que antes, pois mais linhas facilitam o hash',
          'Os dois passam a enviar zero linhas, pois a tabela deixou de ser pequena'
        ], 'O custo do broadcast cresce com tamanho x (nós - 1): com 100000 clientes são 300000 linhas, contra cerca de 150000 do shuffle. O custo do broadcast depende do tamanho, o shuffle não diminui e nenhum envia zero.'),
        mcq('q6', 'Qual prática diminui os dados movidos antes de um join distribuído?', 'c', [
          'Selecionar as colunas, para que o join tenha mais informação para combinar',
          'Copiar as tabelas inteiras para um bucket temporário antes de aplicar filtros',
          'Filtrar linhas e selecionar só as colunas necessárias antes do join',
          'Executar o join duas vezes e comparar os resultados'
        ], 'Filtrar e projetar cedo reduz o volume que viaja pela rede. Selecionar tudo e copiar tudo aumentam o movimento, e repetir o join dobra o custo.'),
        mcq('q7', 'Uma equipe vai fazer broadcast da tabela de clientes completa (nome, documento, e-mail) só para obter a região de cada pedido. Qual ajuste é mais adequado?', 'b', [
          'Manter tudo, pois dentro do cluster os nós são confiáveis e não precisam de proteção',
          'Projetar só id e região antes do broadcast, evitando espalhar dados pessoais pelos nós',
          'Trocar por shuffle, pois shuffle não grava dados temporários em disco',
          'Criptografar a tabela e fazer o broadcast do conteúdo ainda criptografado para os nós'
        ], 'Minimização: copie só o necessário. Confiar cegamente nos nós não é política de segurança, o shuffle também grava dados temporários e dado criptografado não pode ser unido pela chave sem decifrar.'),
        fill('q8', 'Complete com a operação que reparticiona linhas pela chave via hash para que linhas iguais cheguem ao mesmo nó.', `# reparticionar por hash da chave entre os nós: ___ join`, ['shuffle'], 'O shuffle reparticiona por hash da chave, levando linhas com a mesma chave ao mesmo nó.')
      ]
    },
    {
      id: 'bdi-15-data-skew-e-salting',
      title: 'Data skew e salting',
      goal: 'Reconhecer a distribuição desigual de chaves (skew), entender seu efeito em processamento paralelo e aplicar salting.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é data skew',
            'Em processamento distribuído, o trabalho é dividido por chave: todos os registros de uma mesma chave vão para o mesmo trabalhador (reducer, partição). Se todas as chaves têm quantidade parecida de registros, a divisão é equilibrada. DATA SKEW (assimetria de dados) é quando algumas chaves concentram uma fração desproporcional dos registros: um produto campeão de vendas, um valor nulo muito frequente, um usuário-robô. Os dados "inclinam" para um lado e um trabalhador recebe muito mais que os outros.'
          ),
          sl(
            'Por que o skew é tão ruim',
            'O job termina quando o ÚLTIMO trabalhador termina. Se um trabalhador recebe 55% dos dados e três recebem 15%, os três ficam ociosos esperando o primeiro: você pagou por quatro máquinas e usou uma. Pior: o trabalhador sobrecarregado pode estourar a memória e fazer o job inteiro falhar ou ser repetido. Sintomas típicos: uma tarefa que demora muito mais que as demais, a maioria das tarefas termina rápido e uma fica "presa" no fim. Adicionar máquinas não resolve, pois a chave quente continua indo para um só trabalhador.'
          ),
          sl(
            'Salting: espalhar a chave quente',
            'SALTING (salgar) é adicionar um pedaço aleatório à chave quente para que ela se divida em várias sub-chaves: popular vira (popular,0), (popular,1), ... (popular,7). Como o hash da nova chave é diferente para cada sub-chave, os registros se espalham por vários trabalhadores. Para agregações como contagem e soma, o processo tem DUAS ETAPAS: (1) agregar por chave salgada, obtendo resultados parciais; (2) remover o sal e agregar os parciais por chave original. O resultado final é idêntico ao sem sal. Em joins, a tabela do outro lado precisa ser replicada para cada valor de sal da chave quente.'
          ),
          sl(
            'Simulação: sem e com salting',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código gera 100000 eventos fictícios em que 40% pertencem à chave popular, distribui por 4 reducers com hash e mostra a carga por reducer. Depois aplica salting com 8 sub-chaves, mostra a nova carga e confere que a contagem final é a mesma. Saída real:',
            `import random, zlib
from collections import Counter
random.seed(4)
REDUCERS = 4
# 100000 eventos: 40% pertencem a UMA chave "popular" (skew)
chaves = ["popular" if random.random() < 0.4 else "k%04d" % random.randint(1, 2000) for _ in range(100000)]

def h(chave):
    return zlib.crc32(str(chave).encode()) % REDUCERS

carga = Counter(h(k) for k in chaves)
print("sem salting, linhas por reducer:", [carga[i] for i in range(REDUCERS)])

# salting: espalha a chave quente em SALT sub-chaves aleatorias
SALT = 8
salgadas = [(k, random.randrange(SALT)) if k == "popular" else (k, 0) for k in chaves]
carga2 = Counter(h(s) for s in salgadas)
print("com salting, linhas por reducer:", [carga2[i] for i in range(REDUCERS)])

# etapa 1: contagem parcial por (chave, sal); etapa 2: remove o sal e soma
parcial = Counter(salgadas)
final = Counter()
for (k, _), n in parcial.items():
    final[k] += n
print("contagem de 'popular' igual nos dois metodos?", final["popular"] == Counter(chaves)["popular"], final["popular"])
print("resultado completo igual?", final == Counter(chaves))
print("sub-chaves de 'popular' criadas:", sum(1 for (k, _) in parcial if k == "popular"))

# Saída real da execução:
# sem salting, linhas por reducer: [14983, 55175, 14755, 15087]
# com salting, linhas por reducer: [25325, 24807, 24886, 24982]
# contagem de 'popular' igual nos dois metodos? True 40201
# resultado completo igual? True
# sub-chaves de 'popular' criadas: 8`
          ),
          sl(
            'Outras abordagens e limites',
            'Além do salting: tratar a chave quente separadamente (processar a chave popular com uma estratégia e o resto com outra); broadcast join quando o lado pequeno cabe na memória (a chave quente deixa de ser reparticionada); filtrar chaves inúteis (nulos que não participam do join); recursos automáticos de alguns motores que detectam e dividem partições assimétricas (conforme a documentação do produto na versão em uso). Escolha o número de sub-chaves pensando no equilíbrio: poucas deixam o skew, muitas criam trabalho extra na etapa final. E primeiro DIAGNOSTIQUE: conte registros por chave antes de salgar.'
          ),
          sl(
            'Privacidade: chaves e logs',
            'Para diagnosticar skew é comum olhar "as chaves mais frequentes". Se a chave é um identificador de pessoa (id de usuário, CPF), esse relatório vira uma lista de pessoas identificadas: use identificadores pseudonimizados e não imprima chaves reais em logs ou painéis de monitoramento. O sal desta lição é aleatório e serve só para balancear carga; não confunda com o "sal" de hashing de senhas ou de pseudonimização, que tem outro propósito (impedir ataques por tabela pré-calculada).'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é data skew?', 'b', [
          'Perda de registros durante a transferência entre nós por falha de rede',
          'Poucas chaves concentram a maioria dos registros',
          'Dados armazenados em formato diferente em cada nó do cluster',
          'Uso de chaves duplicadas por engano nas tabelas do warehouse'
        ], 'Skew é desequilíbrio entre chaves. Perda de registros, formatos diferentes e chaves duplicadas são problemas distintos.'),
        mcq('q2', 'Em um job com skew, 3 de 4 reducers terminam rápido e o quarto continua por muito tempo. Por que adicionar mais máquinas não resolve?', 'a', [
          'A chave quente continua indo para um único reducer, que segue sobrecarregado',
          'As máquinas novas só entram no cluster no próximo dia, por causa do escalonamento',
          'O sistema recusa mais de quatro reducers por job nessa configuração',
          'Mais máquinas aumentam a quantidade de dados, piorando a divisão'
        ], 'O trabalho de uma chave não se divide sozinho: seguirá em um só trabalhador. Não há essa espera nem esse limite, e mais máquinas não aumentam os dados.'),
        mcq('q3', 'O que faz o salting de uma chave quente?', 'a', [
          'Divide a chave em sub-chaves aleatórias para espalhar seus registros',
          'Criptografa a chave para que ninguém consiga ler os registros nos reducers',
          'Remove os registros duplicados da chave para reduzir o volume',
          'Ordena os registros da chave por data antes de enviá-los ao reducer'
        ], 'O sal cria sub-chaves e muda o hash, espalhando a carga. Não criptografa, não deduplica e não ordena.'),
        fill('q4', 'Complete com o nome do pedaço aleatório que a técnica de salting adiciona à chave quente para espalhá-la.', `# chave popular -> (popular, 0), (popular, 1), ... : ___ (salting)`, ['sal', 'salt', 'salting'], 'O salting adiciona um sal aleatório à chave quente, criando sub-chaves.'),
        mcq('q5', 'Depois de salgar a chave e agregar por (chave, sal), qual passo é necessário para obter o resultado correto por chave original?', 'd', [
          'Não é preciso outro passo, pois o resultado por chave salgada já é o resultado final',
          'Repetir a primeira etapa com um novo sal, até ficar igual ao original',
          'Apagar as sub-chaves e manter a primeira como resultado',
          'Segunda etapa que remove o sal e soma os parciais por chave original'
        ], 'O salting divide a agregação em duas etapas: parcial e final. Sem a segunda etapa há várias linhas parciais; repetir ou apagar sub-chaves perde resultado.'),
        mcq('q6', 'Antes de aplicar salting, qual é o primeiro passo recomendado?', 'b', [
          'Aplicar salting nas chaves com um número muito grande de sub-chaves',
          'Contar registros por chave para confirmar o skew e achar as chaves quentes',
          'Reduzir o número de reducers para um, eliminando a diferença de carga',
          'Converter os dados para JSON, que distribui melhor a carga'
        ], 'Diagnosticar evita complexidade desnecessária. Salgar tudo cria muito trabalho, um único reducer elimina o paralelismo e o formato não muda a distribuição das chaves.'),
        mcq('q7', 'Na simulação, a chave popular tinha 40% dos eventos. Qual foi o efeito do salting com 8 sub-chaves na carga dos 4 reducers?', 'd', [
          'A carga ficou ainda mais concentrada em um reducer, mas a contagem final mudou',
          'Os reducers ficaram sem carga, pois o sal removeu os registros',
          'A contagem final aumentou em 8 vezes, pois cada sub-chave repete a contagem',
          'A carga ficou distribuída de forma bem mais equilibrada entre os reducers, com a mesma contagem final'
        ], 'Os registros se espalharam e as contagens por chave foram conferidas como iguais. Não houve concentração, perda ou multiplicação da contagem.'),
        fill('q8', 'Complete com o termo (em inglês) para o desequilíbrio de dados entre chaves.', `# distribuição desigual de dados entre chaves: data ___`, ['skew'], 'Data skew é o desequilíbrio de registros entre chaves.')
      ]
    },
    {
      id: 'bdi-16-mapreduce-combiner-e-partitioner',
      title: 'MapReduce: combiner e partitioner',
      goal: 'Entender como o combiner reduz o volume do shuffle e como o partitioner decide para qual reducer cada chave vai.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Revisando as fases',
            'No iniciante você viu o MapReduce básico: MAP transforma cada registro em pares (chave, valor); o SHUFFLE agrupa os pares por chave e os envia pela rede; o REDUCE combina os valores de cada chave. O gargalo costuma ser o shuffle, porque a rede é lenta e cara. Duas peças permitem controlar esse custo e a distribuição: o combiner e o partitioner.'
          ),
          sl(
            'Combiner: pré-agregação local',
            'O COMBINER é um "mini-reduce" executado no próprio nó do mapper, ANTES do shuffle. Na contagem de palavras, em vez de enviar o par (dados, 1) cinquenta vezes, o mapper envia (dados, 50) uma vez. Menos pares enviados significa menos rede e menos trabalho no reducer. Condição importante: o combiner só é correto quando a operação é associativa e comutativa (soma, contagem, máximo, mínimo funcionam; a média direta NÃO funciona, pois a média das médias parciais não é a média geral, a menos que se envie soma e contagem). Outro cuidado: o combiner é uma otimização que o framework pode executar zero, uma ou várias vezes, então o resultado final não pode depender dele.'
          ),
          sl(
            'Partitioner: quem recebe cada chave',
            'O PARTITIONER decide, para cada chave, qual reducer a recebe. O padrão é hash(chave) módulo número de reducers: a mesma chave sempre vai para o mesmo reducer, requisito para que todos os valores de uma chave se encontrem. Um partitioner customizado pode agrupar chaves por critério de negócio (todas as chaves de uma região no mesmo reducer) ou distribuir melhor chaves quentes. Armadilhas: um partitioner ruim concentra carga (relacionado ao data skew) e o número de reducers define quantos arquivos de saída existem (e portanto o problema de small files).'
          ),
          sl(
            'Simulação com multiprocessing',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O código usa um Pool de 2 processos como mappers, aplica o combiner a cada saída, distribui as chaves entre 3 reducers com um partitioner por hash (crc32, determinístico) e confere o resultado final. Compare os pares enviados ao shuffle com e sem combiner. Saída real:',
            `import zlib
from collections import Counter
from multiprocessing import Pool

REDUCERS = 3

def mapper(texto):
    # fase map: emite (palavra, 1) para cada palavra do bloco
    return [(p, 1) for p in texto.split()]

def combiner(pares):
    # mini-reduce LOCAL, antes de mandar pela rede
    c = Counter()
    for p, n in pares:
        c[p] += n
    return list(c.items())

def particionador(chave):
    # decide para qual reducer vai cada chave (a mesma chave sempre vai ao mesmo reducer)
    return zlib.crc32(chave.encode()) % REDUCERS

if __name__ == "__main__":
    blocos = ["dados dados batch dados tabela", "tabela dados dados batch batch",
              "dados tabela tabela dados dados", "batch dados dados dados tabela"]
    with Pool(2) as pool:                      # 2 processos fazem o papel de mappers
        saida_map = pool.map(mapper, blocos)
        saida_comb = pool.map(combiner, saida_map)
    sem = sum(len(s) for s in saida_map)
    com = sum(len(s) for s in saida_comb)
    print("pares enviados ao shuffle sem combiner:", sem)
    print("pares enviados ao shuffle com combiner:", com)

    # shuffle + reduce: o particionador agrupa as chaves e cada reducer soma
    reducers = [Counter() for _ in range(REDUCERS)]
    for s in saida_comb:
        for chave, n in s:
            reducers[particionador(chave)][chave] += n
    for i, r in enumerate(reducers):
        print("reducer", i, "->", dict(r))
    total = Counter()
    for r in reducers:
        total.update(r)
    esperado = Counter(" ".join(blocos).split())
    print("resultado correto?", total == esperado)

# Saída real da execução:
# pares enviados ao shuffle sem combiner: 20
# pares enviados ao shuffle com combiner: 11
# reducer 0 -> {'dados': 11}
# reducer 1 -> {'batch': 4}
# reducer 2 -> {'tabela': 5}
# resultado correto? True`
          ),
          sl(
            'Quando usar cada um',
            'Use combiner sempre que a operação for associativa e comutativa e houver muita repetição de chaves no mapper: ganho grande em contagens e somas. Evite quando as chaves quase não se repetem (o combiner só gasta CPU) ou quando a operação não é combinável. Use partitioner customizado apenas com motivo claro: o padrão por hash costuma equilibrar bem, a menos que haja skew. Em Spark, a ideia equivalente aparece em operações como reduceByKey, que pré-agrega localmente antes do shuffle (conforme a documentação do produto), e é uma razão para preferi-la a agrupar tudo antes de reduzir.'
          ),
          sl(
            'Segurança e privacidade em jobs MapReduce',
            'Os arquivos intermediários do shuffle ficam nos discos dos nós: criptografe em repouso e em trânsito, conforme a documentação do framework, e garanta limpeza ao fim do job. Os contadores e logs do job não devem registrar chaves ou valores com dados pessoais (por exemplo, "palavras" que são nomes ou documentos). Quando o job agrega dados de pessoas, pense na agregação mínima: relatórios com contagens muito pequenas podem identificar indivíduos (grupo de uma só pessoa), então defina um mínimo de registros por grupo antes de divulgar resultados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que o combiner faz em um job MapReduce?', 'a', [
          'Pré-agrega localmente a saída do mapper antes do shuffle, reduzindo a rede',
          'Substitui o reducer, executando a agregação final no lugar dele',
          'Distribui as chaves entre os reducers por hash, garantindo equilíbrio de carga',
          'Descomprime os dados recebidos dos mappers para que o reducer os leia'
        ], 'O combiner é um mini-reduce local antes do shuffle. Não substitui o reducer, quem distribui chaves é o partitioner e descompressão não é sua função.'),
        mcq('q2', 'Na contagem de palavras, qual resultado o combiner produz para um mapper que viu 50 vezes a palavra dados?', 'a', [
          'Um único par (dados, 50) em vez de 50 pares (dados, 1)',
          'Cinquenta pares (dados, 1), pois o combiner só reordena os pares',
          'Um par (dados, 1), pois o combiner mantém valores únicos',
          'Zero pares, pois o combiner apaga palavras muito frequentes'
        ], 'O combiner soma localmente os valores da mesma chave. Reordenar não reduz volume, valores únicos perdem a contagem e apagar palavras muda o resultado.'),
        mcq('q3', 'Qual operação NÃO pode ser usada diretamente como combiner?', 'a', [
          'A média, pois a média de médias parciais difere da média geral',
          'A soma, pois soma não é associativa e dá resultados diferentes conforme a ordem',
          'O máximo, pois comparar valores exige conhecer os dados de uma só vez',
          'A contagem, pois não pode ser calculada em partes'
        ], 'Média direta não é combinável. Soma, máximo e contagem são associativas e comutativas e funcionam em partes.'),
        fill('q4', 'Complete com o componente que decide qual reducer recebe cada chave (por padrão, hash da chave módulo número de reducers).', `# decide o reducer de cada chave: ___ (partitioner)`, ['partitioner', 'particionador'], 'O partitioner mapeia chave para reducer; a mesma chave sempre vai ao mesmo reducer.'),
        mcq('q5', 'Por que a mesma chave precisa ir sempre para o mesmo reducer?', 'b', [
          'Para que cada reducer receba a mesma quantidade de registros',
          'Para que todos os valores da chave se encontrem em um único resultado',
          'Para que o shuffle seja dispensado quando houver mais de um mapper',
          'Para que os arquivos de saída sejam gravados em ordem alfabética'
        ], 'Se uma chave fosse dividida entre reducers, cada um produziria resultado parcial. Equilíbrio, dispensa do shuffle e ordenação alfabética não são o motivo.'),
        mcq('q6', 'Na simulação, sem combiner foram enviados 20 pares e com combiner 11. Por que o ganho não foi ainda maior?', 'd', [
          'O combiner só funciona em um dos 4 blocos, ignorando os outros três',
          'O combiner falhou, pois deveria gerar um único par no total',
          'O Pool de 2 processos impede que o combiner reduza mais de 50% dos pares',
          'Cada mapper ainda envia um par por palavra distinta que viu'
        ], 'Cada mapper ainda envia um par por palavra distinta que viu, e o ganho depende da repetição. O combiner rodou em todos os blocos e o número de processos não limita a redução.'),
        mcq('q7', 'Um job agrega acessos por usuário e imprime nos logs as chaves e contagens para depuração. Qual a objeção?', 'a', [
          'As chaves podem identificar pessoas, e logs com dados pessoais ampliam a exposição',
          'Logs de depuração são proibidos em jobs distribuídos por limitação técnica',
          'Imprimir as contagens atrasa o shuffle, e esse é o único problema',
          'Não há objeção, pois chaves em logs não são consideradas dados'
        ], 'Chaves de usuário podem ser dados pessoais e logs costumam ter acesso amplo e longa retenção. Logs não são proibidos, o impacto não é só de desempenho e chaves podem sim ser dados.'),
        fill('q8', 'Complete com a fase que agrupa os pares por chave e os envia pela rede entre mappers e reducers.', `# map -> ___ -> reduce`, ['shuffle'], 'O shuffle agrupa por chave e move os pares pela rede, sendo o ponto mais caro do MapReduce.')
      ]
    },
    {
      id: 'bdi-54-python-em-escala-chunks-geradores-e-paralelismo',
      title: 'Python em escala: chunks, geradores e paralelismo',
      goal: 'Processar dados maiores que a memória em Python com geradores e chunks, usar agregação parcial e combinação e entender quando multiprocessing compensa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quando o arquivo não cabe na memória',
            'O erro mais comum com dados grandes é ler tudo de uma vez (por exemplo, guardar todas as linhas numa lista) e esgotar a memória da máquina. A saída é processar em pedaços, chamados chunks (blocos): lê-se um pedaço, calcula-se um resultado parcial, descarta-se o pedaço e passa-se ao seguinte. A memória usada passa a depender do tamanho do chunk, não do tamanho do arquivo. Este é o mesmo princípio do streaming de arquivos que você viu antes e é a base da ideia de MapReduce: calcular parciais e depois combinar.\n\nNesta lição usamos Python 3 puro e dados fictícios gerados no próprio código: nenhuma pessoa real aparece, e as linhas são do tipo \'cat3,57\' (categoria e valor).'
          ),
          sl(
            'Geradores: uma linha de cada vez',
            'Um gerador é uma função que usa yield em vez de return: cada vez que o laço pede um item, ela produz um e fica \'pausada\' até o próximo pedido. Nada é guardado inteiro na memória. Compare: [f(x) for x in dados] (colchetes) cria a lista inteira antes de continuar; (f(x) for x in dados) (parênteses) cria um gerador. Abaixo, gerar_linhas imita a leitura de um arquivo enorme sem criar arquivo, e em_chunks agrupa o fluxo de linhas em blocos de tamanho fixo usando islice (que pega os N próximos itens do fluxo). Erro comum: transformar o gerador em lista (list(...)) no meio do caminho e perder a economia de memória.',
            `def gerar_linhas(n, seed=7):
    rnd = random.Random(seed)
    for _ in range(n):
        yield 'cat%d,%d' % (rnd.randint(1, 5), rnd.randint(1, 100))

def em_chunks(it, tamanho):
    it = iter(it)
    while True:
        bloco = list(islice(it, tamanho))
        if not bloco:
            return
        yield bloco`
          ),
          sl(
            'Agregação parcial e combinação',
            'Para cada chunk calculamos um resultado parcial pequeno (aqui, um Counter com a soma por categoria). Depois combinamos os parciais num resultado final. Isso só funciona quando a operação pode ser combinada em qualquer ordem e por partes: soma, contagem, máximo e mínimo funcionam. A média NÃO se combina assim: a média das médias dos chunks erra quando os chunks têm tamanhos diferentes. Para a média, cada parcial deve devolver soma e contagem, e a divisão acontece uma única vez no final. Esse é exatamente o papel do combiner que você viu em MapReduce, agora numa máquina só.',
            `def soma_parcial(linhas):
    parcial = Counter()
    for l in linhas:
        cat, v = l.split(',')
        parcial[cat] += int(v)
    return parcial

def combinar(parciais):
    total = Counter()
    for p in parciais:
        total.update(p)
    return total`
          ),
          sl(
            'Paralelismo com multiprocessing',
            'Cada chunk é independente, então vários podem ser calculados ao mesmo tempo, em núcleos diferentes. Em Python, threads (linhas de execução dentro de um mesmo processo) compartilham um bloqueio do interpretador (o GIL) que deixa só uma executar código Python por vez: servem bem para esperar I/O (rede, disco), mas não aceleram cálculo. Para cálculo usamos processos: cada um tem seu próprio interpretador e roda de verdade em paralelo. multiprocessing.Pool cria um conjunto de processos; p.imap(função, blocos) distribui os blocos e devolve os parciais conforme ficam prontos, sem exigir que todos os blocos estejam na memória ao mesmo tempo. O bloco de entrada é copiado (serializado) para o processo trabalhador, e o parcial volta da mesma forma; por isso o parcial deve ser pequeno.',
            `if __name__ == '__main__':
    N = 400_000
    t = time.perf_counter()
    seq = combinar(soma_parcial(b) for b in em_chunks(gerar_linhas(N), 50_000))
    t1 = time.perf_counter() - t
    print('sequencial em chunks:', sorted(seq.items()))
    t = time.perf_counter()
    with Pool(2) as p:
        par = combinar(p.imap(soma_parcial, em_chunks(gerar_linhas(N), 50_000)))
    t2 = time.perf_counter() - t
    print('paralelo (2 processos):', sorted(par.items()))
    print('resultados iguais:', seq == par)
    print('tempos (variam por maquina): seq %.2fs, par %.2fs' % (t1, t2))

# saída real:
# sequencial em chunks: [('cat1', 4040367), ('cat2', 4024122), ('cat3', 4033666), ('cat4', 4062673), ('cat5', 4044677)]
# paralelo (2 processos): [('cat1', 4040367), ('cat2', 4024122), ('cat3', 4033666), ('cat4', 4062673), ('cat5', 4044677)]
# resultados iguais: True
# tempos (variam por maquina): seq 0.44s, par 0.52s`
          ),
          sl(
            'O paralelismo compensa sempre?',
            'Não. O código do slide anterior processa 400 mil linhas em 8 blocos e mede o tempo das duas versões (a saída mostrada foi obtida de verdade; os tempos variam por máquina e por execução, então use-os só para comparar ordens de grandeza). Os resultados são idênticos, mas, neste teste, a versão paralela não foi mais rápida que a sequencial. Motivos: criar processos e copiar os blocos entre eles custa tempo (overhead), e o trabalho por bloco aqui é pequeno. O paralelismo compensa quando o cálculo por bloco é pesado em relação ao custo de transportar os dados, e o ganho é limitado pelo número de núcleos. Regra prática: meça antes de paralelizar, comece pelo caso sequencial em chunks, que já resolve a memória; paralelize quando o cálculo, e não a leitura, for o gargalo. Se o gargalo for ler o disco, mais processos podem até piorar.'
          ),
          sl(
            'Limites, segurança e quando sair do Python puro',
            'Limites: tudo roda numa máquina; se mesmo em chunks e em paralelo não der conta (dados de centenas de gigabytes, prazos curtos), é hora de um motor distribuído como o Spark (veja as lições de Spark deste módulo): o raciocínio de parciais e combinação continua o mesmo, mas a execução se espalha por várias máquinas. Para detalhes de Python, veja o curso de Python do catálogo.\n\nPrivacidade e segurança: se as linhas tiverem dado pessoal, cada chunk, cada processo e cada arquivo temporário passa a conter esses dados. Não grave chunks em arquivos temporários sem necessidade (e apague-os depois), não imprima linhas em logs ou mensagens de erro (registre só contagens e identificadores de bloco), leia só as colunas de que precisa e agregue o mais cedo possível, de modo que o que sai do job já seja o mínimo necessário. O processo trabalhador herda as permissões do processo principal: rode o job com credenciais de menor privilégio.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um arquivo de 50 GB precisa ser somado por categoria numa máquina com 8 GB de memória. Qual é a abordagem adequada em Python?', 'c', [
          'Carregar as linhas numa lista e usar sum, porque o sistema operacional usa o disco como memória sem perda',
          'Dividir os valores por 8 antes de somar, para caberem na memória',
          'Ler o arquivo em chunks, somar cada chunk num resultado parcial e combinar os parciais ao final, mantendo a memória limitada ao tamanho do chunk',
          'Ler só as primeiras linhas, já que a soma de uma amostra representa o total'
        ], 'Chunks mantêm o uso de memória limitado pelo tamanho do bloco, e soma parcial é combinável. Carregar tudo numa lista esgota a memória (o uso de disco como memória virtual torna o processo ordens de grandeza mais lento). Dividir valores corrompe o resultado. Uma amostra da soma não dá o total, apenas uma estimativa.'),
        mcq('q2', 'Qual é a diferença prática entre a lista [x * 2 for x in dados] e o gerador (x * 2 for x in dados)?', 'b', [
          'A lista é preguiçosa e só calcula quando consultada, e o gerador calcula tudo antes',
          'O gerador entrega um item por vez, sob demanda, e a lista guarda o conjunto completo',
          'Os dois guardam o conjunto completo dos resultados, mas o gerador o guarda ordenado',
          'O gerador só funciona com sequências de números inteiros, enquanto a lista aceita qualquer tipo de valor'
        ], 'Gerador é preguiçoso: calcula conforme o laço pede, mantendo a memória baixa. A lista com colchetes é a que materializa tudo de imediato; a afirmação inversa troca os papéis. Nenhum dos dois ordena resultados, e ambos aceitam qualquer tipo de valor.'),
        mcq('q3', 'Você quer a MÉDIA de valores processando em chunks de tamanhos diferentes. O que cada parcial deve devolver?', 'd', [
          'A média do chunk, e depois tirar a média das médias',
          'Só a contagem do chunk, porque a soma pode ser refeita a partir dela',
          'O maior valor do chunk, que representa a tendência do bloco',
          'A soma e a contagem do chunk, para dividir uma única vez no final'
        ], 'Média não é combinável diretamente, mas soma e contagem são. A média das médias dá peso igual a chunks de tamanhos diferentes e erra. A contagem sozinha não permite reconstruir a soma. O máximo não informa nada sobre a média.'),
        fill('q4', 'Complete o trecho que cria um conjunto de 2 processos de trabalho:', `with ___(2) as p:
    par = combinar(p.imap(soma_parcial, em_chunks(gerar_linhas(N), 50_000)))`, ['Pool', 'multiprocessing.Pool'], 'multiprocessing.Pool cria o conjunto de processos; imap distribui os blocos entre eles e devolve os parciais conforme terminam.'),
        mcq('q5', 'No teste da lição, a versão paralela com 2 processos levou praticamente o mesmo tempo da sequencial. Qual é a explicação mais plausível?', 'c', [
          'O Python não consegue executar processos ao mesmo tempo em máquinas que tenham mais de um núcleo de CPU',
          'O resultado paralelo estava errado, e o tempo igual prova isso',
          'O custo de criar processos e copiar blocos consumiu o ganho, pois o cálculo por bloco era pequeno',
          'Os processos foram usados como threads por causa do GIL, então nada rodou realmente em paralelo no teste'
        ], 'Paralelismo tem overhead de serialização e de criação de processos; quando o trabalho por bloco é pequeno, ele consome o ganho. Processos rodam em paralelo de verdade (o GIL afeta threads). O resultado conferido foi idêntico ao sequencial, então o tempo igual não indica erro.'),
        mcq('q6', 'Uma tarefa lê milhares de páginas de uma API e espera respostas de rede, gastando quase nenhum tempo de CPU. Qual alternativa descreve a escolha mais coerente com o que a lição ensinou?', 'b', [
          'Só processos funcionam, pois threads não conseguem fazer requisições de rede',
          'Threads atendem bem: o tempo é de espera de I/O, e o GIL pouco atrapalha',
          'Paralelismo não ajuda aqui, porque esperar a resposta da rede é uma operação sequencial por natureza',
          'Um gerador resolve, pois ele usa vários núcleos automaticamente'
        ], 'Enquanto uma thread espera a rede, outras avançam: o GIL só pesa quando há código Python em execução. Threads podem fazer requisições normalmente. Esperas de rede podem se sobrepor, então paralelizar ajuda. Um gerador economiza memória, mas executa tudo em um só fluxo.'),
        mcq('q7', 'Um job processa linhas com dado pessoal em vários processos e, para depurar, grava cada chunk em arquivos temporários e imprime linhas com erro no log. O que corrigir primeiro?', 'd', [
          'Aumentar o tamanho do chunk, para gerar menos arquivos temporários e menos linhas de log por execução',
          'Trocar o Pool por threads, pois assim os dados não são mais copiados entre processos e o risco some',
          'Nada: dados em arquivos temporários não contam como armazenamento de dado pessoal, só os do banco',
          'Registrar só contagens e ids de bloco no log e apagar os arquivos temporários com dado pessoal'
        ], 'Logs e temporários espalham dado pessoal fora dos controles previstos; registrar apenas metadados e apagar o que for temporário reduz o risco. O tamanho do chunk não muda o conteúdo exposto. Threads não resolvem logs nem arquivos. Arquivos temporários são, sim, armazenamento do dado e estão sujeitos às mesmas obrigações.'),
        fill('q8', 'Complete a função geradora que entrega blocos de linhas:', `def em_chunks(it, tamanho):
    it = iter(it)
    while True:
        bloco = list(islice(it, tamanho))
        if not bloco:
            return
        ___ bloco`, ['yield'], 'yield entrega o bloco e pausa a função até o próximo pedido, sem acumular todos os blocos na memória; return encerra o gerador quando acabam os dados.')
      ]
    },
    {
      id: 'bdi-55-dataframes-estilo-pandas-e-limites-de-memoria',
      title: 'DataFrames estilo pandas e limites de memória',
      goal: 'Entender o modelo de DataFrame (colunas, índice, operações vetorizadas, groupby, merge), por que ele estoura a memória e como reduzir o consumo ou migrar para um motor distribuído.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O modelo de DataFrame',
            'Um DataFrame é uma tabela em memória: colunas com nome e tipo (cada coluna guarda valores de um mesmo tipo) e um índice que identifica as linhas (por padrão, 0, 1, 2...). Você já viu o conceito em DataFrames nas lições de fundamentos e de Spark; aqui vemos a versão de uma máquina só, popularizada pela biblioteca pandas, que NÃO está instalada neste ambiente. Por isso todo código pandas desta lição é ilustrativo e não foi executado; o que foi executado de verdade é o equivalente em Python puro e em SQL, que mostra o que a biblioteca faz por baixo.\n\nA ideia central é pensar em colunas inteiras, não em linhas: em vez de escrever um laço que visita linha a linha, você escreve uma operação sobre a coluna toda (operação vetorizada) e a biblioteca a aplica a todos os valores, em código otimizado.',
            `# ILUSTRATIVO, NÃO EXECUTADO AQUI (pandas não está instalado; confira a documentação da versão em uso)
import pandas as pd

vendas = pd.DataFrame({
    'loja':  ['L1', 'L2', 'L1', 'L3', 'L2', 'L1'],
    'valor': [10.0, 20.0, 5.0, 8.0, 12.0, 7.5],
    'qtd':   [1, 2, 1, 1, 3, 2],
})
vendas['total'] = vendas['valor'] * vendas['qtd']   # operação vetorizada
print(vendas.dtypes)                                # tipo de cada coluna`
          ),
          sl(
            'Operação vetorizada em Python puro',
            'Vetorizada quer dizer: uma expressão sobre colunas inteiras, sem você escrever o laço sobre as linhas. Em pandas é vendas[\'valor\'] * vendas[\'qtd\']. No Python puro que roda aqui, o equivalente didático guarda cada coluna como uma lista (um dicionário de colunas) e combina duas colunas posição a posição com zip, que emparelha o primeiro elemento de cada lista, depois o segundo, e assim por diante. Cuidado com a regra básica: todas as colunas precisam ter o mesmo tamanho, ou as linhas ficam desalinhadas.',
            `vendas = {
    'loja':  ['L1', 'L2', 'L1', 'L3', 'L2', 'L1'],
    'valor': [10.0, 20.0, 5.0, 8.0, 12.0, 7.5],
    'qtd':   [1, 2, 1, 1, 3, 2],
}
lojas = {'loja': ['L1', 'L2', 'L3'], 'cidade': ['Norte', 'Sul', 'Norte']}

# operacao "vetorizada": uma coluna nova a partir de colunas existentes
vendas['total'] = [v * q for v, q in zip(vendas['valor'], vendas['qtd'])]`
          ),
          sl(
            'groupby e merge',
            'groupby agrupa as linhas por uma ou mais colunas e calcula uma agregação por grupo (soma, média, contagem); é o GROUP BY do SQL. merge junta dois DataFrames por uma chave, como um JOIN. No código abaixo, o dicionário soma acumula o total por loja (groupby) e cidade_de funciona como uma tabela de consulta pela chave loja (merge). Atenção a um erro clássico do merge: se a chave se repete na tabela menor (a loja L1 aparecendo duas vezes em lojas), cada venda de L1 é duplicada na junção e os totais inflam; confira que a chave é única onde deveria ser. Em seguida, o mesmo resultado em SQL (SQLite), que mostra que é a mesma ideia com outra sintaxe:',
            `# groupby + soma
soma = defaultdict(float)
for l, t in zip(vendas['loja'], vendas['total']):
    soma[l] += t
print('groupby loja:', dict(soma))

# merge (join) pela chave 'loja'
cidade_de = dict(zip(lojas['loja'], lojas['cidade']))
vendas['cidade'] = [cidade_de[l] for l in vendas['loja']]
print('merge cidade:', vendas['cidade'])

con = sqlite3.connect(':memory:')
con.execute('CREATE TABLE v (loja TEXT, valor REAL, qtd INTEGER)')
con.executemany('INSERT INTO v VALUES (?,?,?)', zip(vendas['loja'], vendas['valor'], vendas['qtd']))
con.execute('CREATE TABLE l (loja TEXT, cidade TEXT)')
con.executemany('INSERT INTO l VALUES (?,?)', zip(lojas['loja'], lojas['cidade']))
print('SQL:', con.execute('SELECT v.loja, l.cidade, SUM(v.valor*v.qtd) FROM v JOIN l USING(loja) GROUP BY v.loja ORDER BY v.loja').fetchall())

# saída real:
# groupby loja: {'L1': 30.0, 'L2': 76.0, 'L3': 8.0}
# merge cidade: ['Norte', 'Sul', 'Norte', 'Norte', 'Sul', 'Norte']
# SQL: [('L1', 'Norte', 30.0), ('L2', 'Sul', 76.0), ('L3', 'Norte', 8.0)]`
          ),
          sl(
            'Por que estoura a memória',
            'O DataFrame mantém TODOS os dados na memória RAM da máquina. Um arquivo CSV de 5 GB costuma ocupar mais do que 5 GB em memória, porque os números viram objetos com tamanho próprio e as operações geram cópias intermediárias (filtrar, juntar e ordenar criam novos DataFrames). Quando a RAM acaba, o programa falha ou o sistema passa a usar o disco como memória e fica muito lento. A primeira defesa é o tipo certo para cada coluna: um inteiro de 0 a 255 cabe em 1 byte, mas por padrão pode ocupar 8. No teste abaixo, um milhão de valores ocupa 8 vezes menos com o tipo menor. (A lista Python mostra só o tamanho dos ponteiros, 8 bytes por posição; cada int ainda ocupa memória própria além disso.) O mesmo vale para textos repetidos: guardar uma categoria com poucos valores distintos como categoria codificada, e não como texto repetido, economiza muito.',
            `n = 1_000_000
lista = list(range(n))
arr8 = array.array('q', range(n))      # inteiros de 8 bytes
arr1 = array.array('B', [i % 256 for i in range(n)])  # 1 byte
print('lista Python de ints (so os ponteiros):', sys.getsizeof(lista), 'bytes')
print('array de 8 bytes:', arr8.itemsize * len(arr8), 'bytes')
print('array de 1 byte :', arr1.itemsize * len(arr1), 'bytes')

# saída real:
# lista Python de ints (so os ponteiros): 8000056 bytes
# array de 8 bytes: 8000000 bytes
# array de 1 byte : 1000000 bytes`
          ),
          sl(
            'Ler em chunks e escolher só o que precisa',
            'Outra defesa é não carregar tudo: ler o arquivo em chunks e manter só o resultado parcial, como na lição de Python em escala, e ler apenas as colunas necessárias (minimização, que também reduz a exposição de dado pessoal). Em pandas isso é feito com parâmetros de leitura (ilustrativo, não executado):\n\nO trecho em Python puro, executado, calcula a média de um milhão de valores em blocos de 100 mil, guardando apenas soma e contagem, sem nunca tratar o conjunto inteiro de uma vez.',
            `# ILUSTRATIVO, NÃO EXECUTADO AQUI
soma = cont = 0
for bloco in pd.read_csv('vendas.csv', usecols=['valor'], dtype={'valor': 'float32'}, chunksize=100_000):
    soma += bloco['valor'].sum()
    cont += len(bloco)
print(soma / cont)

# EXECUTADO (Python puro):
def media_em_chunks(valores, tam):
    soma = cont = 0
    for i in range(0, len(valores), tam):
        bloco = valores[i:i + tam]
        soma += sum(bloco); cont += len(bloco)
    return soma / cont
print('media em chunks:', media_em_chunks(arr8, 100_000))

# saída real:
# media em chunks: 499999.5`
          ),
          sl(
            'Quando migrar para um motor distribuído',
            'Antes de migrar, esgote o que é barato: tipos menores, só as colunas necessárias, chunks e filtros cedo. Migrar para um motor distribuído (Spark, por exemplo, como nas lições de Spark do módulo) faz sentido quando: (1) o dado, mesmo otimizado, não cabe na memória de uma máquina razoável, ou o processamento demora demais para o prazo; (2) o dado já está espalhado num lago de arquivos e mover tudo para uma máquina seria caro; (3) várias pessoas precisam de acesso concorrente aos mesmos dados. O preço é complexidade: cluster, custos, depuração mais difícil. Se os dados cabem numa máquina, o DataFrame de uma máquina costuma ser mais simples e rápido de desenvolver. A API de DataFrame do Spark é parecida na ideia (colunas, groupby, join), e o conhecimento se transfere.\n\nPrivacidade: notebooks e exibições de amostra (head, print) podem gravar dado pessoal no arquivo do notebook, no histórico e em logs. Limpe as saídas antes de compartilhar, trabalhe com colunas pseudonimizadas ou amostras fictícias e apague extrações locais com dado pessoal quando a finalidade terminar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa dizer que uma operação sobre um DataFrame é vetorizada?', 'a', [
          'Ela é escrita sobre colunas inteiras e a biblioteca a aplica a cada valor, sem laço escrito pela pessoa',
          'Ela usa vetores geométricos para posicionar as linhas no disco e acelerar a leitura sequencial',
          'Ela só pode ser aplicada a colunas cujos valores se repetem em muitas linhas da tabela',
          'Ela executa o cálculo em várias máquinas ao mesmo tempo, por padrão, sem configuração'
        ], 'Vetorizar é pensar em colunas inteiras: vendas[\'valor\'] * vendas[\'qtd\'] atua em todas as linhas de uma vez, em código otimizado. Não tem relação com geometria nem com layout em disco. Não exige valores repetidos. Um DataFrame de uma máquina não distribui o cálculo entre máquinas.'),
        mcq('q2', 'Qual comando SQL corresponde ao groupby de um DataFrame, usado para somar o total de vendas por loja?', 'b', [
          'SELECT loja, total FROM vendas ORDER BY loja, total DESC',
          'SELECT loja, SUM(total) FROM vendas GROUP BY loja',
          'SELECT DISTINCT loja FROM vendas WHERE total > 0 ORDER BY loja',
          'SELECT loja, total FROM vendas JOIN lojas ON vendas.loja = lojas.loja'
        ], 'GROUP BY com uma agregação (SUM) é a forma SQL do groupby: uma linha por loja com o total somado. ORDER BY só ordena, sem agregar. DISTINCT lista lojas sem somar nada. JOIN combina tabelas, que é o equivalente do merge, e não agrega nada.'),
        mcq('q3', 'Ao fazer o merge de vendas com uma tabela de lojas, o total geral aumentou sem motivo. A loja L1 aparece em duas linhas na tabela de lojas. Qual é a explicação?', 'd', [
          'O merge soma os valores das duas tabelas antes de juntá-las, o que dobra os totais',
          'O DataFrame converteu as vendas para um tipo numérico maior ao juntar, dobrando os valores',
          'A coluna de índice foi somada às vendas por engano durante a operação de junção',
          'A chave repetida na tabela de lojas duplicou cada venda de L1 na junção'
        ], 'Quando a chave não é única no lado que deveria ser, a junção produz uma linha para cada combinação e as vendas se repetem, inflando os totais. O merge não soma valores por conta própria. Conversão de tipo não replicaria linhas. O índice não entra na soma de valores.'),
        fill('q4', 'Complete o trecho que cria a coluna total multiplicando valor e quantidade posição a posição:', `vendas['total'] = [v * q for v, q in ___(vendas['valor'], vendas['qtd'])]`, ['zip'], 'zip emparelha os elementos das duas listas por posição (primeiro com primeiro, segundo com segundo), o que permite calcular linha a linha de forma compacta.'),
        mcq('q5', 'Um arquivo CSV de 5 GB estoura a memória de uma máquina com 8 GB ao ser carregado num DataFrame. Qual é a causa mais provável?', 'b', [
          'O arquivo CSV foi corrompido durante a leitura e acabou duplicando as linhas dentro do DataFrame',
          'Em memória o dado ocupa mais que no arquivo e as operações criam cópias intermediárias',
          'O DataFrame guarda os dados no disco e usa a RAM só para o índice e os nomes das colunas',
          'A máquina limita o DataFrame a no máximo metade da RAM instalada, por regra do sistema'
        ], 'A representação em memória costuma ser maior que a do arquivo, e filtros, junções e ordenações geram novos DataFrames, de modo que o pico passa de 5 GB. Corrupção não é a explicação típica. O DataFrame guarda os dados na RAM, não no disco. Não existe um teto fixo de metade da RAM.'),
        mcq('q6', 'Uma coluna idade guarda inteiros de 0 a 120 em 10 milhões de linhas, usando 8 bytes por valor. Qual é a medida mais direta para reduzir a memória?', 'c', [
          'Converter a coluna para texto, pois cadeias curtas ocupam menos espaço que números inteiros',
          'Trocar a coluna por uma lista Python de objetos int, que são mais compactos que arrays',
          'Usar um tipo inteiro menor (1 byte sem sinal cobre de 0 a 255): a coluna cai a cerca de um oitavo',
          'Duplicar a coluna para ter uma cópia de segurança em memória caso a leitura falhe'
        ], 'O tamanho do tipo define quanto cada valor ocupa; para 0 a 120, 1 byte basta, e a coluna cai para cerca de um oitavo. Texto costuma ocupar mais, não menos. Lista de objetos int é uma representação mais pesada, como o teste da lição mostrou. Duplicar aumenta o consumo.'),
        mcq('q7', 'Uma análise usa 40 GB de dados que já estão num lago de arquivos, vários analistas precisam consultá-los e uma máquina com 16 GB já falhou mesmo com tipos menores e chunks. O que faz mais sentido?', 'd', [
          'Comprar mais RAM até caber e manter um DataFrame por analista, cada pessoa com sua própria cópia dos 40 GB',
          'Descartar 3/4 dos dados aleatoriamente e analisar só a amostra sem avisar ninguém',
          'Executar o notebook várias vezes até a memória sobrar para a análise',
          'Migrar para um motor distribuído que lê os arquivos do lago e divide o trabalho entre máquinas'
        ], 'Os dados já estão no lago, não cabem numa máquina mesmo otimizados e há uso concorrente: é o cenário típico de motor distribuído. Uma cópia por analista multiplica custo e espalha dados. Descartar dados em silêncio compromete a análise e a confiança. Repetir execuções não muda o tamanho do problema.'),
        fill('q8', 'Complete o SQL equivalente ao groupby por loja:', `SELECT loja, SUM(valor * qtd) FROM v ___ BY loja`, ['group', 'GROUP'], 'GROUP BY agrupa as linhas pela coluna indicada e a agregação (SUM) é calculada por grupo, exatamente como o groupby do DataFrame.')
      ]
    },
    {
      id: 'bdi-17-yarn-e-agendamento-de-recursos',
      title: 'YARN e agendamento de recursos',
      goal: 'Entender o papel de um gerenciador de recursos de cluster (YARN), containers de execução e filas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: muitos jobs, um cluster',
            'Um cluster tem um conjunto fixo de recursos (CPU e memória em muitas máquinas) e vários times querem rodar jobs ao mesmo tempo: ETL noturno, consultas de analistas, treinos de modelos. Sem um árbitro, um job grande poderia ocupar tudo e bloquear os pequenos. O GERENCIADOR DE RECURSOS (resource manager) é o componente que decide quem usa o quê e quando. No ecossistema Hadoop, esse papel é do YARN (Yet Another Resource Negotiator), que separou a gestão de recursos do MapReduce, permitindo que vários motores (MapReduce, Spark e outros) compartilhem o mesmo cluster. Outros sistemas, como Kubernetes, também podem fazer papel semelhante.'
          ),
          sl(
            'Peças do YARN',
            'Conceitualmente: o RESOURCE MANAGER é o árbitro central do cluster e decide as alocações. Em cada máquina roda um NODE MANAGER, que informa os recursos disponíveis e executa as tarefas. Cada aplicação (job) tem o seu APPLICATION MASTER, que negocia recursos com o resource manager e coordena as tarefas do job. A unidade de alocação é o CONTAINER: uma fatia reservada de CPU e memória em um nó, dentro da qual roda uma tarefa. Resumo: o job pede containers; o resource manager concede; os node managers os executam. Nomes e detalhes dependem do produto e da versão: confira a documentação.'
          ),
          sl(
            'Filas e políticas de agendamento',
            'O agendador (scheduler) decide a ordem. FIFO: primeiro a chegar, primeiro a ser atendido: simples, mas um job gigante atrasa todos os pequenos que chegam depois. CAPACITY: o cluster é dividido em FILAS com capacidade garantida (por exemplo, 60% para ETL e 40% para BI); jobs de uma fila têm um mínimo reservado e podem usar a folga das outras quando elas estão ociosas. FAIR: o objetivo é que, ao longo do tempo, todos os jobs recebam uma parte justa dos recursos. Filas podem ser por time, projeto ou tipo de carga, com permissões e limites próprios.'
          ),
          sl(
            'Simulação: FIFO x capacidade garantida',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo (o scheduler real tem preempção, prioridades, localidade de dados e muito mais). Um cluster de 10 containers: o job A (fila etl) chega no minuto 0 com 30 tarefas de 4 minutos; o job B (fila bi) chega no minuto 1 com 4 tarefas. Na política FIFO, B espera. Na política de capacidade, 4 containers ficam reservados para a fila de B. Saída real:',
            `# Simulacao didatica de agendamento: cluster com 10 "containers" (fatias de CPU/memoria).
# Job A (fila 'etl', grande): 30 tarefas de 4 minutos, chega no minuto 0.
# Job B (fila 'bi', pequeno): 4 tarefas de 4 minutos, chega no minuto 1.
CAPACIDADE = 10

def simular(politica):
    pend = {"A": [(0, 4)] * 30, "B": [(1, 4)] * 4}   # (chegada, duracao)
    rodando = []   # (job, termina_em)
    fim = {}
    t = 0
    while pend["A"] or pend["B"] or rodando:
        rodando = [(j, e) for j, e in rodando if e > t]        # libera containers que terminaram
        for j in ("A", "B"):
            if not pend[j] and not any(x == j for x, _ in rodando) and j not in fim and t > 0:
                fim[j] = t
        livres = CAPACIDADE - len(rodando)
        usados_B = sum(1 for j, _ in rodando if j == "B")
        ordem = ["A", "B"]                                      # FIFO: A chegou primeiro
        for j in ordem:
            while livres > 0 and pend[j] and pend[j][0][0] <= t:
                if politica == "capacidade" and j == "A":
                    # garante 4 containers reservados para a fila 'bi' enquanto ela tem trabalho
                    reservados = 4 if (pend["B"] or usados_B) else 0
                    usados_A = sum(1 for x, _ in rodando if x == "A")
                    if usados_A >= CAPACIDADE - reservados:
                        break
                tarefa = pend[j].pop(0)
                rodando.append((j, t + tarefa[1]))
                livres -= 1
                if j == "B":
                    usados_B += 1
        t += 1
    return fim

for p in ("fifo", "capacidade"):
    r = simular(p)
    print(p.ljust(10), "-> job A termina no min", r["A"], "| job B termina no min", r["B"])

# Saída real da execução:
# fifo       -> job A termina no min 12 | job B termina no min 16
# capacidade -> job A termina no min 16 | job B termina no min 5`
          ),
          sl(
            'Trade-offs e armadilhas',
            'Reserva garantida protege jobs pequenos, mas ociosa desperdiça recursos (a folga pode ser emprestada, e então precisa ser devolvida). Pedir containers MAIORES que o necessário desperdiça o cluster e atrasa os outros; pedir MENORES causa falhas por falta de memória. Tarefas com skew prendem containers por muito tempo (veja a lição sobre skew). Sem limites por fila, um erro pode consumir tudo. Em nuvem, é comum criar clusters temporários por job (efêmeros), trocando o agendamento compartilhado por isolamento e custo sob demanda, conforme a plataforma.'
          ),
          sl(
            'Segurança e governança do cluster',
            'O gerenciador de recursos é um ponto sensível: quem submete jobs executa código nas máquinas do cluster. Boas práticas: autenticação forte de usuários e serviços (em ambientes Hadoop, comumente Kerberos, conforme a documentação), autorização por fila (quem pode submeter onde), isolamento das tarefas entre usuários, criptografia da comunicação entre os componentes, credenciais passadas por mecanismos de segredo (nunca escritas no código ou em parâmetros de job) e auditoria de quem rodou o quê. Logs de aplicação ficam acessíveis por muitos: garanta que não registrem dados pessoais. Para containers em geral, veja o curso de Containers.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel do gerenciador de recursos (como o YARN) em um cluster compartilhado?', 'b', [
          'Armazenar os dados dos jobs em blocos replicados no sistema de arquivos distribuído',
          'Arbitrar CPU e memória entre os jobs, decidindo quem executa e quando',
          'Converter as consultas SQL em código MapReduce antes da execução',
          'Fazer o backup diário das tabelas do warehouse em outro data center'
        ], 'O gerenciador de recursos aloca CPU e memória. Armazenamento replicado é papel do HDFS, tradução de SQL é do motor de consulta e backup é outro processo.'),
        mcq('q2', 'No YARN, o que é um container?', 'b', [
          'Uma tabela do warehouse com o resultado final de um job concluído',
          'Uma fatia reservada de CPU e memória em um nó, onde roda uma tarefa do job',
          'Um arquivo de configuração com as senhas dos usuários do cluster',
          'Um servidor físico dedicado a um único usuário, desligado ao fim do job'
        ], 'Container é a unidade de alocação de recursos. Não é tabela de resultado, arquivo de senhas nem um servidor inteiro dedicado.'),
        mcq('q3', 'Em uma política FIFO, um job de 30 tarefas chega antes de um job de 4 tarefas. Qual o efeito sobre o job pequeno?', 'c', [
          'Passa na frente, pois o scheduler prioriza sempre os jobs com menos tarefas',
          'É descartado automaticamente se o cluster estiver ocupado',
          'Espera o job grande liberar recursos, mesmo sendo pequeno',
          'Roda em um cluster separado criado na hora para ele'
        ], 'FIFO atende por ordem de chegada, então o job pequeno espera. Prioridade por tamanho, descarte e cluster separado não fazem parte do FIFO.'),
        fill('q4', 'Complete com o nome da unidade de alocação do YARN (fatia reservada de CPU e memória).', `# unidade de alocação de recursos no YARN: ___`, ['container'], 'O container é a fatia de CPU e memória em um nó onde uma tarefa roda.'),
        mcq('q5', 'O que caracteriza uma política de capacidade (capacity scheduler)?', 'd', [
          'As filas recebem a mesma quantidade fixa, sem poder usar a folga de outras',
          'Os jobs são executados em ordem alfabética do nome da aplicação',
          'Cada job escolhe livremente quantos containers vai ocupar, sem limites',
          'Filas com capacidade garantida, que usam a folga das outras quando ociosas'
        ], 'Capacidade garante o mínimo por fila e permite empréstimo de folga. Divisão rígida igual, ordem alfabética e ausência de limites não descrevem a política.'),
        mcq('q6', 'Na simulação, com a política de capacidade o job B terminou no minuto 5 (em FIFO, no 16), enquanto o job A terminou mais tarde (16 em vez de 12). O que isso ilustra?', 'c', [
          'Que a política de capacidade é inferior ao FIFO e deve ser abandonada',
          'Que o job A falhou e precisou ser reexecutado desde o início',
          'O trade-off: proteger a fila pequena custa desempenho da fila grande',
          'Que o resultado depende de sorte, pois o agendamento é aleatório'
        ], 'A reserva beneficia B e atrasa A: é uma escolha de política. Não é melhor nem pior sempre, A não falhou e a simulação é determinística.'),
        mcq('q7', 'Um time pede containers com 10 vezes mais memória que o necessário "por garantia". Qual o efeito mais provável?', 'c', [
          'Os jobs terminam sempre mais rápido, porque memória em excesso garante velocidade',
          'O YARN passa a executar o job em outro cluster',
          'Desperdício do cluster e atraso de outros jobs, que ficam sem recursos',
          'Sem efeito, pois memória não usada é devolvida imediatamente ao pool'
        ], 'Containers grandes ocupam recursos reservados, mesmo sem usar, bloqueando outros jobs. Mais memória não garante velocidade, e não há troca de cluster nem devolução automática da reserva.'),
        fill('q8', 'Complete com o componente que roda em cada máquina, informa os recursos disponíveis e executa as tarefas no YARN (___ Manager).', `# em cada máquina roda um Node ___ (YARN)`, ['manager'], 'O Node Manager executa as tarefas e informa os recursos do nó ao Resource Manager.')
      ]
    },
    {
      id: 'bdi-18-hive-e-sql-on-hadoop',
      title: 'Hive e SQL sobre Hadoop',
      goal: 'Entender como o Hive permite consultar arquivos distribuídos com SQL, o papel do metastore e a diferença entre tabelas externas e gerenciadas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: SQL sobre arquivos',
            'Em um lago de dados os dados são arquivos (CSV, Parquet, ORC) espalhados em diretórios do HDFS ou de um armazenamento de objetos. Analistas sabem SQL, não sabem escrever programas MapReduce. O Hive resolve isso: você escreve uma consulta em HiveQL (um SQL com extensões) e o Hive a traduz em um plano de execução distribuído, que roda no cluster conforme o motor configurado. Isso é o que chamamos de SQL sobre Hadoop (SQL-on-Hadoop): o SQL é a interface, os arquivos continuam sendo o armazenamento. Hive não é um banco de dados transacional de baixa latência: foi pensado para varreduras grandes (lotes), não para buscar uma linha em milissegundos.'
          ),
          sl(
            'Metastore: o catálogo que descreve os arquivos',
            'Um arquivo Parquet sozinho não diz "sou a tabela vendas, com estas colunas, particionada por data". Quem guarda essa descrição é o metastore: um catálogo (em geral um banco relacional comum) com o nome das tabelas, as colunas e tipos, o formato dos arquivos, o local (LOCATION) onde estão e a lista de partições. Ponto-chave: o metastore guarda METADADOS, não os dados. Os dados continuam nos arquivos. Por isso vários motores (Hive, Spark, Presto/Trino e outros) podem compartilhar o mesmo metastore e enxergar as mesmas tabelas. Se o metastore for perdido, os arquivos continuam lá, mas ninguém sabe mais dizer quais são as tabelas.'
          ),
          sl(
            'Tabela gerenciada x tabela externa',
            'Há duas formas de criar a tabela. Gerenciada: o Hive é dono dos arquivos, que ficam no diretório padrão dele; DROP TABLE apaga metadados E dados. Externa (EXTERNAL): o dado vive em um LOCATION que você informa e que pode ser alimentado por outros processos; DROP TABLE apaga só os metadados, e os arquivos permanecem. Regra prática: dados que chegam de outro sistema ou são compartilhados entre equipes devem ser externos, para que um DROP acidental não destrua a única cópia. Erro comum: usar tabela gerenciada para dados brutos valiosos e perdê-los com um DROP.'
          ),
          sl(
            'HiveQL ilustrativo',
            'O exemplo cria uma tabela externa particionada em Parquet e registra uma partição nova. É ilustrativo, não executado aqui: a sintaxe exata varia conforme a documentação do produto na versão em uso. PARTITIONED BY cria um diretório por valor (dt=2025-01-01/), e filtros em dt leem só os diretórios necessários (poda de partições, vista na lição de particionamento).',
            `CREATE EXTERNAL TABLE vendas (
  id_pedido BIGINT,
  id_cliente_pseudo STRING,
  valor DECIMAL(10,2)
)
PARTITIONED BY (dt STRING)
STORED AS PARQUET
LOCATION 'armazenamento://lago/bruto/vendas/';

-- registra um diretório que chegou depois (ou use o comando de reparo de partições do produto)
ALTER TABLE vendas ADD IF NOT EXISTS PARTITION (dt = '2025-01-01');

SELECT dt, SUM(valor) AS total
FROM vendas
WHERE dt = '2025-01-01'   -- poda: só o diretório dt=2025-01-01 é lido
GROUP BY dt;`
          ),
          sl(
            'Esquema na leitura (schema on read)',
            'Um banco tradicional valida os dados na escrita (schema on write): se o tipo não bate, o INSERT falha. No Hive o esquema é aplicado na LEITURA: os arquivos já existem e o esquema da tabela apenas diz como interpretá-los. Consequência: um valor que não combina com o tipo declarado (texto em coluna inteira) costuma aparecer como NULL na consulta, sem erro e sem alterar o arquivo. Vantagem: carregar dados é rápido e flexível. Risco: erros silenciosos. Defesa: validar a qualidade na ingestão e testar contagens de NULL nas colunas importantes.'
          ),
          sl(
            'Segurança e privacidade em tabelas Hive',
            'Tabelas de um lago costumam ter dados pessoais. Pontos para levar: (1) minimização: crie tabelas com as colunas necessárias, usando identificador pseudonimizado em vez do documento real quando possível; (2) controle de acesso por tabela, coluna ou visão conforme o produto de autorização usado: dê acesso a uma view que mascara colunas sensíveis; (3) criptografia em repouso e em trânsito na camada de armazenamento; (4) eliminação: como a tabela externa não apaga os arquivos no DROP, um pedido de eliminação de dados de uma pessoa exige remover ou reescrever os arquivos (e cópias derivadas), não só os metadados. Esta é uma visão geral e não substitui orientação jurídica sobre a LGPD.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe executa DROP TABLE em uma tabela EXTERNA de vendas. O que acontece com os arquivos no LOCATION?', 'b', [
          'São apagados junto com a tabela, porque o Hive é dono de todo arquivo que a tabela referencia.',
          'Permanecem no armazenamento; só a descrição da tabela no metastore é removida.',
          'São movidos para uma lixeira interna do Hive, de onde podem ser restaurados com um comando.',
          'São convertidos para o formato padrão do Hive e passam a ser gerenciados por ele.'
        ], 'Em tabela externa o DROP remove só os metadados; os arquivos continuam. Apagar dados no DROP é o comportamento da tabela gerenciada, e não existe lixeira nem conversão automática de formato.'),
        mcq('q2', 'O que o metastore do Hive armazena?', 'b', [
          'Uma cópia compactada de os arquivos de dados, para acelerar as consultas.',
          'Metadados: nomes de tabelas, colunas, tipos, formato, local e partições.',
          'Os resultados das últimas consultas executadas, reaproveitados quando a mesma consulta se repete.',
          'Os blocos dos arquivos distribuídos no cluster, com suas réplicas e checksums.'
        ], 'O metastore descreve onde estão os arquivos e como interpretá-los. Ele não guarda os dados nem resultados de consultas; blocos e réplicas são assunto do sistema de arquivos distribuído.'),
        mcq('q3', 'Os arquivos de pedidos são entregues todos os dias por outro sistema em um diretório compartilhado por três equipes. Que tipo de tabela é mais adequado para consultá-los?', 'a', [
          'Externa, apontando para o diretório compartilhado.',
          'Gerenciada, para que o Hive controle os arquivos e proteja a única cópia dos dados.',
          'Gerenciada, porque tabelas gerenciadas são as únicas que aceitam particionamento por data.',
          'Externa, mas só depois de copiar os arquivos para o diretório interno que o Hive escolhe.'
        ], 'Dados compartilhados e alimentados por terceiros devem ficar fora do ciclo de vida da tabela: externa evita que um DROP destrua a cópia comum. Particionamento existe nos dois tipos, e não é preciso copiar para o diretório interno.'),
        fill('q4', 'Complete a palavra que torna a tabela externa: o DROP passa a apagar só os metadados.', `CREATE ___ TABLE vendas (id_pedido BIGINT)
STORED AS PARQUET
LOCATION 'armazenamento://lago/bruto/vendas/';`, ['EXTERNAL'], 'A palavra EXTERNAL indica que o dado vive em um LOCATION próprio e que o DROP não o apaga.'),
        mcq('q5', 'Uma coluna é declarada INT na tabela, mas alguns arquivos têm o texto "abc" nela. Ao consultar, o que costuma acontecer em um motor com esquema na leitura?', 'c', [
          'A carga teria sido recusada antes, porque o Hive valida o tipo de cada valor ao gravar o arquivo.',
          'O Hive corrige sozinho o valor, convertendo "abc" em zero para respeitar o tipo.',
          'Esses valores aparecem como NULL, sem erro, e o arquivo não é alterado.',
          'A consulta falha por inteiro e nenhuma linha da tabela pode ser lida enquanto o arquivo existir.'
        ], 'Com esquema na leitura os arquivos já existem e a validação não acontece na gravação; o valor incompatível vira NULL na leitura. Por isso é preciso medir NULLs. Conversão automática para zero e recusa prévia não são o comportamento típico.'),
        mcq('q6', 'Qual é o efeito de declarar PARTITIONED BY (dt) em uma tabela de vendas?', 'c', [
          'As linhas são distribuídas aleatoriamente entre diretórios, para equilibrar o tamanho dos arquivos.',
          'O Hive cria um índice B-tree em dt e deixa de usar arquivos para essa coluna.',
          'Os dados ficam em um diretório por valor de dt, e filtros em dt leem só os diretórios necessários.',
          'A coluna dt é removida dos arquivos e não pode mais ser usada em filtros.'
        ], 'A partição por diretório permite poda: quem filtra por dt não lê os demais diretórios. Não é distribuição aleatória nem índice, e a coluna continua disponível como coluna de partição.'),
        mcq('q7', 'Uma pessoa pede a eliminação dos seus dados pessoais, que estão em uma tabela externa do lago. Executar DROP TABLE resolve?', 'a', [
          'Não: o DROP externo não apaga os arquivos, que precisam ser removidos.',
          'Sim: o DROP elimina a tabela, e sem tabela os dados deixam de existir para qualquer finalidade.',
          'Sim, desde que a tabela seja recriada logo em seguida com as mesmas colunas e sem as linhas da pessoa.',
          'Não, e nada pode ser feito: arquivos de um lago são imutáveis e por isso o pedido deve ser recusado.'
        ], 'Em tabela externa o DROP mexe só no catálogo; os arquivos seguem com os dados. A eliminação exige reescrever ou apagar arquivos e tratar cópias e backups. Imutabilidade é um desafio, não um motivo de recusa; a decisão jurídica cabe à organização.'),
        fill('q8', 'Complete com o nome do componente que guarda esquema, localização e partições das tabelas.', `-- O Hive consulta o ___ para saber onde ficam os arquivos da tabela e como ler as colunas.`, ['metastore'], 'O metastore é o catálogo de metadados compartilhado entre motores.')
      ]
    },
    {
      id: 'bdi-56-motores-sql-interativos-e-federacao',
      title: 'Motores SQL interativos e federação',
      goal: 'Entender motores de consulta distribuídos e interativos sobre arquivos do lago, catálogo, federação de fontes, pushdown, poda de partições e custo por dado lido.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que um motor SQL interativo',
            'No lago de dados os arquivos (Parquet, ORC, CSV) ficam num armazenamento de objetos barato. Na lição de Hive você viu o SQL sobre Hadoop, pensado para consultas longas em lote. Uma categoria mais recente é a dos motores SQL distribuídos e interativos sobre arquivos do lago (exemplos de produtos dessa categoria: os de estilo Presto/Trino e os serviços de consulta de nuvem que leem arquivos direto do armazenamento de objetos, como o Athena; os detalhes variam conforme a documentação do produto na versão em uso). A promessa: você escreve SQL e obtém resposta em segundos ou minutos, sem carregar os dados para dentro de um banco, porque o motor lê os arquivos onde eles estão. É a separação entre computação e armazenamento: os dados ficam num lugar, e o poder de cálculo é ligado quando necessário. Diferem do Spark (lição de Spark) por serem focados em SQL interativo, e do warehouse por não exigirem carga prévia (lição de warehouses em nuvem).'
          ),
          sl(
            'Como uma consulta é executada (visão geral)',
            'Em geral há um coordenador, que recebe o SQL, consulta o catálogo, monta um plano e o divide em tarefas, e vários trabalhadores (workers), que leem pedaços dos arquivos em paralelo, filtram, agregam e trocam resultados parciais entre si (como o shuffle da lição de joins distribuídos). O coordenador junta o resultado final. Isso funciona bem para consultas analíticas que varrem muitos dados e devolvem pouco; não é desenhado para milhares de pequenas transações por segundo (isso é OLTP).\n\nO catálogo é o repositório de metadados (lembra da lição de metadados e catálogo?): ele registra que a tabela vendas existe, quais colunas e tipos ela tem, onde estão seus arquivos e como é particionada. Sem catálogo, o motor não sabe o que são aqueles arquivos. Definir uma tabela externa apenas aponta o catálogo para os arquivos; os dados não são copiados nem apagados ao remover a definição.',
            `-- ILUSTRATIVO, NÃO EXECUTADO AQUI (sintaxe varia entre motores e versões: confira a documentação)
CREATE EXTERNAL TABLE vendas (
    cliente_id INT,
    valor      INT
)
PARTITIONED BY (dia STRING)
STORED AS PARQUET
LOCATION 's3://<BUCKET>/lago/vendas/';`
          ),
          sl(
            'Federação de fontes',
            'Federação é consultar fontes diferentes com um único SQL, como se fossem tabelas do mesmo lugar: por exemplo, juntar vendas que estão em arquivos no lago com o cadastro de clientes que está num banco operacional. Cada fonte é exposta ao motor por um conector. É prático para análises pontuais e para evitar cópias, mas tem custos: o desempenho depende da fonte mais lenta, e uma consulta pesada pode competir com as transações do banco operacional (o sistema que atende os clientes). Por isso, aponte consultas analíticas para uma réplica de leitura, limite a taxa e o volume, ou copie periodicamente os dados necessários para o lago (como em ETL/ELT).',
            `-- ILUSTRATIVO, NÃO EXECUTADO AQUI
SELECT c.segmento, SUM(v.valor) AS total
FROM lago.vendas v
JOIN operacional.clientes c ON v.cliente_id = c.id
WHERE v.dia = '2024-01-02' AND v.valor >= 50
GROUP BY c.segmento;`
          ),
          sl(
            'Poda de partições e pushdown (simulação)',
            'Duas otimizações reduzem o que é lido. Poda de partições: se a tabela é particionada por dia (lição de particionamento de diretórios) e a consulta filtra por dia, os arquivos dos outros dias nem são abertos. Pushdown: empurrar para a fonte o trabalho que ela pode fazer (aplicar o filtro, ler só as colunas pedidas), em vez de trazer tudo para o motor e filtrar lá; com isso trafegam menos dados. É a ideia de empurrar o filtro para perto do dado.\n\nSimulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O \'lago\' são três arquivos simulados (um por dia, mil linhas cada) e o cadastro está num SQLite. Contamos as linhas lidas e as enviadas ao motor:',
            `def ler_lago(dias, filtro=None):
    lidas, saida = 0, []
    for d in dias:
        for linha in lago[d]:
            lidas += 1
            if filtro is None or filtro(linha):
                saida.append(linha)
    return saida, lidas

_, lidas1 = ler_lago(list(lago))
print('Plano 1 (sem poda, sem pushdown): linhas lidas =', lidas1, '| enviadas ao motor =', lidas1)
# Plano 2: poda de particao
l2, lidas2 = ler_lago(['2024-01-02'])
print('Plano 2 (poda de particao)      : linhas lidas =', lidas2, '| enviadas ao motor =', len(l2))
# Plano 3: poda + filtro empurrado para a leitura
l3, lidas3 = ler_lago(['2024-01-02'], lambda l: l['valor'] >= 50)
print('Plano 3 (poda + pushdown)       : linhas lidas =', lidas3, '| enviadas ao motor =', len(l3))

# saída real:
# Plano 1 (sem poda, sem pushdown): linhas lidas = 3000 | enviadas ao motor = 3000
# Plano 2 (poda de particao)      : linhas lidas = 1000 | enviadas ao motor = 1000
# Plano 3 (poda + pushdown)       : linhas lidas = 1000 | enviadas ao motor = 546`
          ),
          sl(
            'Custo por dado lido',
            'Muitos serviços de consulta sobre o lago cobram, ou consomem recursos, em proporção à quantidade de dados lidos (o modelo exato e os preços dependem do provedor e mudam: confira a documentação). Isso muda o jeito de pensar: cada byte lido custa, então reduzir o volume lido reduz o custo e o tempo. As alavancas são as mesmas que você viu em formatos colunares e particionamento: usar um formato colunar (lê só as colunas pedidas), particionar pelos filtros mais comuns (poda), compactar arquivos pequenos, filtrar por coluna de partição e evitar SELECT *. Um filtro numa coluna que NÃO é de partição (como valor) não elimina arquivos: o motor ainda lê todas as partições para conferir cada linha (no plano 3 acima, o pushdown reduziu o que foi ENVIADO, não o que foi lido). Veja também a lição de custos e FinOps de dados.'
          ),
          sl(
            'Segurança e privacidade em consultas federadas',
            'Centralizar o acesso num motor concentra riscos e também controles. Boas práticas: (1) o motor acessa cada fonte com credenciais de menor privilégio (somente leitura, só nos objetos necessários), guardadas num cofre de segredos e nunca no código ou no SQL (<SEGREDO>); (2) as permissões por tabela, coluna e linha e o mascaramento de colunas pessoais (CPF, e-mail) devem ser aplicados no catálogo ou no motor, e não deixados à confiança de cada analista; (3) o tráfego entre motor, fontes e clientes deve ser criptografado em trânsito, e os arquivos, em repouso; (4) mantenha auditoria de quem consultou o quê, mas lembre que o texto das consultas pode conter valores pessoais digitados em filtros: trate o log de consultas como dado sensível; (5) em federação, um usuário pode juntar fontes que isoladas pareciam inofensivas e reidentificar pessoas: avalie o risco da junção, não só de cada tabela. Veja as lições de segurança e de governança deste módulo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe quer consultar com SQL arquivos Parquet que já estão no armazenamento de objetos, sem carregá-los num banco. Qual categoria de ferramenta atende melhor?', 'a', [
          'Um motor SQL distribuído e interativo que lê os arquivos onde estão, usando um catálogo para saber o esquema e a localização das tabelas',
          'Um banco transacional (OLTP) para onde os arquivos precisam ser importados linha a linha antes de qualquer consulta',
          'Um sistema de mensageria, que armazena os arquivos em tópicos e responde consultas SQL sobre eles',
          'Uma planilha eletrônica comum, que abre os arquivos Parquet diretamente e consulta bilhões de linhas'
        ], 'Motores desse tipo separam computação de armazenamento, leem os arquivos no lago e usam o catálogo para saber o esquema. Um banco transacional exigiria a carga e não foi pensado para varrer grandes volumes. Mensageria transporta eventos, não responde SQL sobre arquivos. Uma planilha não escala para esse volume.'),
        mcq('q2', 'Numa consulta federada que junta vendas do lago com o cadastro de um banco operacional, qual risco merece atenção especial?', 'd', [
          'O banco operacional deixa de aceitar novas gravações até a consulta federada terminar, por regra do SQL',
          'Os arquivos do lago são apagados depois da junção para liberar espaço',
          'A junção só funciona se as duas fontes usarem exatamente o mesmo formato de arquivo',
          'A consulta analítica pesada pode competir com as transações do banco operacional'
        ], 'O motor lê do banco operacional também, e uma leitura grande consome recursos que o sistema transacional precisava; réplicas de leitura e limites ajudam. Não existe uma regra do SQL que bloqueie gravações. A leitura não apaga arquivos. Federação existe justamente para combinar fontes de formatos diferentes.'),
        mcq('q3', 'O motor pede à fonte para aplicar o filtro valor >= 50 e devolver só as colunas necessárias, em vez de trazer tudo. Qual é o benefício direto?', 'b', [
          'O resultado final muda, porque o filtro deixa de valer sobre as linhas que ficaram na fonte',
          'Menos dados trafegam da fonte para o motor, reduzindo tempo e custo',
          'As partições deixam de existir no armazenamento, pois o filtro as consolida num só arquivo',
          'O catálogo passa a guardar os valores filtrados, que viram uma nova tabela permanente'
        ], 'Empurrar o filtro e a seleção de colunas para a fonte reduz o volume transferido sem alterar o resultado lógico. O resultado final continua o mesmo. As partições continuam existindo. O catálogo guarda metadados, não os valores das linhas.'),
        fill('q4', 'Complete: o repositório de metadados que registra esquema, localização e partições das tabelas do lago chama-se:', `-- o ___ diz ao motor que a tabela vendas existe,
-- quais são suas colunas e onde estão os arquivos`, ['catalogo', 'catálogo'], 'O catálogo guarda os metadados das tabelas (esquema, localização, partições); sem ele o motor não saberia interpretar os arquivos do lago.'),
        mcq('q5', 'Uma consulta filtra WHERE dia = \'2024-01-02\' numa tabela particionada por dia, com três dias de dados. Como mostrou a simulação, o que muda ao usar a poda de partições?', 'a', [
          'O motor lê só os arquivos do dia pedido: mil linhas em vez de três mil',
          'O motor lê os três dias e descarta os outros depois, sem ganho algum de leitura',
          'O motor lê metade das linhas de cada dia, escolhidas por amostragem automática',
          'O motor passa a ler também os dias vizinhos ao dia pedido, por segurança'
        ], 'A poda usa a partição para nem abrir os arquivos dos outros dias: no exemplo, de 3000 para 1000 linhas lidas. Ler tudo e descartar depois é o plano sem poda. Metade das linhas e dias vizinhos não fazem parte do mecanismo.'),
        mcq('q6', 'A tabela é particionada por dia, mas a análise filtra apenas por valor >= 50, sem restringir o dia. Qual é o efeito esperado?', 'b', [
          'A poda funciona mesmo assim, pois o filtro em valor também seleciona as partições do dia de interesse',
          'A poda não ajuda: o filtro não é pela coluna de partição, e os três dias continuam sendo lidos',
          'O motor ignora o filtro por não ser de partição e devolve as linhas sem restrição',
          'A consulta falha com erro, porque as consultas nessa tabela precisam mencionar a coluna dia'
        ], 'Poda depende de filtro na coluna de partição; filtrar por valor obriga a ler as partições para checar cada linha (o pushdown pode reduzir o tráfego, mas não os arquivos abertos). O filtro é respeitado. A consulta é válida sem a coluna dia.'),
        mcq('q7', 'Analistas consultam, por um motor federado, uma tabela com CPF e e-mail. Qual é a forma mais sólida de controlar o acesso?', 'b', [
          'Pedir aos analistas que evitem selecionar as colunas pessoais ao escreverem as consultas',
          'Permissões por coluna e mascaramento no catálogo ou no motor, com auditoria',
          'Esconder o nome da tabela do catálogo e confiar que ninguém vai encontrá-la',
          'Dar à equipe a credencial de administrador da fonte para evitar bloqueios de acesso'
        ], 'O controle técnico no ponto de acesso (permissão por coluna, mascaramento e auditoria) não depende de boa vontade. Pedir cuidado é apenas orientação. Esconder o nome é segurança por obscuridade. Credencial de administrador viola o menor privilégio e amplia o dano de qualquer erro.'),
        fill('q8', 'Complete o termo: empurrar o filtro para ser executado pela própria fonte, trazendo menos dados ao motor, chama-se:', `-- Plano 3: poda de partição + ___ do filtro na leitura`, ['pushdown'], 'Pushdown é empurrar para a fonte operações como filtro e seleção de colunas, reduzindo o volume que trafega até o motor.')
      ]
    },
    {
      id: 'bdi-19-spark-arquitetura',
      title: 'Spark: arquitetura',
      goal: 'Entender os papéis de driver, executors e cluster manager, e como um programa vira jobs, stages e tasks.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é o Spark',
            'O Spark é um motor de processamento distribuído: você descreve uma transformação sobre um conjunto grande de dados e ele divide o trabalho entre várias máquinas, mantendo resultados intermediários em memória quando possível. Atende lotes (batch), consultas SQL e fluxos (streaming) com a mesma base. Diferente do MapReduce clássico, que grava resultados intermediários em disco a cada etapa, o Spark encadeia várias etapas sem gravar tudo em disco, o que reduz o custo de pipelines com muitas etapas (o conceito importa: não existe um número fixo de ganho). Esta lição mostra COMO ele se organiza; as próximas mostram como programá-lo.'
          ),
          sl(
            'Driver, executors e cluster manager',
            'Três papéis. DRIVER: o processo que roda o seu programa principal, monta o plano de execução, divide o trabalho em tarefas e as envia. EXECUTORS: processos que rodam nos nós do cluster; executam as tarefas e podem guardar dados em memória para reuso (cache). CLUSTER MANAGER: quem aloca os recursos (CPU e memória) para a aplicação; pode ser o YARN (visto em lição anterior), o Kubernetes ou o gerenciador próprio do Spark. O driver pede recursos ao cluster manager, que sobe os executors; depois driver e executors conversam diretamente. Erro comum: achar que o driver processa os dados. Ele coordena; quem processa são os executors.',
            `   [ Driver ]  plano, agendamento das tarefas
        |
   [ Cluster manager ]  aloca CPU/memória (YARN, Kubernetes, ...)
        |
   [ Executor 1 ] [ Executor 2 ] [ Executor 3 ]  <- rodam tasks, guardam cache`
          ),
          sl(
            'Job, stage e task',
            'O trabalho é dividido em três níveis. JOB: disparado por uma ação (como contar linhas ou gravar um resultado). STAGE: um trecho do job que pode rodar sem mover dados entre máquinas; um novo stage começa onde há um shuffle (redistribuição de dados por chave, tema de uma lição próxima). TASK: a menor unidade, que processa UMA partição de dados; um stage com 200 partições tem 200 tasks. Exemplo: ler, filtrar e somar por cliente. Ler e filtrar formam o stage 1; o shuffle por cliente separa o stage 2, que faz a soma final.'
          ),
          sl(
            'Paralelismo: slots e ondas',
            'Cada executor tem um número de núcleos (cores); cada núcleo roda uma task por vez. O total de núcleos de todos os executors é o número de SLOTS. Se um stage tem mais tasks do que slots, as tasks rodam em ondas. Conta: 100 tasks e 4 executors com 5 núcleos cada dão 20 slots, logo 100 / 20 = 5 ondas. Dois erros opostos: poucas partições deixam slots ociosos (pouco paralelismo); partições demais fazem o custo de agendar cada task pesar mais do que o trabalho dela.'
          ),
          sl(
            'Submetendo uma aplicação (ilustrativo)',
            'O comando abaixo é ilustrativo, não executado aqui; opções e nomes mudam conforme a documentação do produto na versão em uso. Note o que ele mostra: o cluster manager (YARN), a quantidade e o tamanho dos executors, e o programa. Segredos e credenciais NÃO vão na linha de comando nem no código (ficam em variáveis de ambiente injetadas ou em um gerenciador de segredos), porque a linha de comando aparece em listas de processos e em logs.',
            `spark-submit \\
  --master yarn \\
  --num-executors 4 \\
  --executor-cores 5 \\
  --executor-memory 4g \\
  meu_job.py --entrada armazenamento://lago/bruto/vendas/ --data 2025-01-01
# credenciais: <SEGREDO> vem do ambiente/gerenciador de segredos, nunca daqui`
          ),
          sl(
            'Falhas e o cuidado com o driver',
            'Se um executor morre, o Spark reexecuta só as tasks perdidas em outro executor (o plano de transformações permite recalcular a partição). Já o driver é um ponto único: se ele cai, a aplicação cai. Um cuidado clássico: operações que trazem o resultado inteiro para o driver (como collect) funcionam em dados pequenos, mas estouram a memória do driver em dados grandes. Regra: reduza e agregue nos executors e traga ao driver só resultados pequenos; grave o resto direto no armazenamento.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel do driver em uma aplicação Spark?', 'c', [
          'Processar sozinho as partições, enquanto os executors só guardam cópias dos dados.',
          'Alocar CPU e memória no cluster, decidindo em quais nós os executors sobem.',
          'Rodar o programa principal, montar o plano e distribuir as tasks aos executors.',
          'Armazenar de forma permanente os dados de entrada e os resultados finais do job.'
        ], 'O driver coordena: monta o plano e agenda tasks. Quem processa são os executors, quem aloca recursos é o cluster manager, e o armazenamento permanente fica no sistema de arquivos ou de objetos.'),
        mcq('q2', 'Quem é responsável por alocar CPU e memória para a aplicação no cluster?', 'a', [
          'O cluster manager, como o YARN ou o Kubernetes.',
          'O driver, que reserva diretamente as máquinas físicas antes de montar o plano.',
          'Cada executor, que negocia sozinho com os demais quanto de memória pode usar.',
          'O metastore, que registra a capacidade livre de cada nó do cluster.'
        ], 'O cluster manager gerencia recursos e sobe os executors a pedido do driver. O driver pede, mas não aloca; executors não negociam entre si; o metastore é um catálogo de tabelas.'),
        mcq('q3', 'Um stage tem 100 tasks e a aplicação tem 4 executors com 5 núcleos cada. Quantas ondas de tasks são necessárias?', 'a', [
          '5 ondas, pois são 20 slots e 100 / 20 = 5.',
          '4 ondas, uma por executor, já que cada executor pega 25 tasks de uma vez.',
          '25 ondas, porque cada task usa o executor inteiro e roda sozinha.',
          '1 onda, pois o Spark cria slots novos que faltam núcleos.'
        ], 'Slots = 4 x 5 = 20 tasks simultâneas; 100 tasks em lotes de 20 resultam em 5 ondas. Cada núcleo roda uma task por vez, e o número de slots é limitado pelos recursos alocados.'),
        fill('q4', 'Complete: cada ___ processa uma partição dos dados dentro de um stage.', `# stage com 200 partições -> 200 ___s no stage`, ['task', 'tasks', 'tarefa'], 'A task é a menor unidade de trabalho e processa uma partição.'),
        mcq('q5', 'O que dispara a execução de um job no Spark?', 'b', [
          'Qualquer linha do programa que cria um DataFrame, no instante em que é escrita.',
          'Uma ação, como contar linhas ou gravar o resultado.',
          'A conexão do driver com o cluster manager, quando a aplicação é submetida.',
          'O início de cada executor, que executa o programa inteiro desde a primeira linha.'
        ], 'Jobs nascem de ações; criar ou transformar dados só monta o plano (próxima lição). Conectar ao cluster manager e subir executors prepara os recursos, mas não inicia o trabalho.'),
        mcq('q6', 'Onde o Spark costuma separar um job em stages diferentes?', 'c', [
          'A cada linha de código do programa, já que cada linha vira um stage próprio.',
          'Quando um executor termina as tasks que recebeu, pois cada executor encerrado inicia um novo stage.',
          'Nas fronteiras de shuffle, quando dados precisam ser redistribuídos entre máquinas.',
          'Quando o número de partições é par, para dividir o trabalho em duas metades.'
        ], 'Um stage reúne trabalho que roda sem mover dados; o shuffle força um novo stage. Linhas de código, término de executor e paridade de partições não definem stages.'),
        mcq('q7', 'Um job grava 500 GB de resultado e o programa chama collect() para trazê-lo ao driver e depois salvá-lo. Qual o problema?', 'a', [
          'O driver precisa caber o resultado todo em memória e tende a falhar com dados desse tamanho.',
          'Nenhum: o driver tem mais memória que o conjunto dos executors.',
          'Collect() grava o resultado em formato inválido, e os dados se corrompem no caminho.',
          'Collect() só funciona em dados que já passaram por cache, senão devolve vazio.'
        ], 'collect() leva tudo ao driver, que é um único processo com memória limitada. O correto é gravar direto do cluster no armazenamento. O driver não tem memória ilimitada, e collect() não corrompe nem exige cache.'),
        fill('q8', 'Complete com o papel que roda nos nós do cluster, executa as tasks e pode guardar dados em memória.', `# driver coordena; ___s executam as tasks e mantêm o cache`, ['executor', 'executors'], 'Executors são os processos que executam tasks e mantêm o cache nos nós do cluster.')
      ]
    },
    {
      id: 'bdi-20-spark-rdd-lazy-e-dag',
      title: 'Spark: transformações, ações e avaliação preguiçosa',
      goal: 'Distinguir transformações de ações, entender a avaliação preguiçosa e o plano em forma de DAG, simulando o comportamento com geradores Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'RDD: o conjunto distribuído de dados',
            'RDD (Resilient Distributed Dataset) é a abstração original do Spark: uma coleção de registros dividida em partições espalhadas pelo cluster, imutável (não se altera, gera-se uma nova coleção). "Resiliente" porque o Spark lembra COMO cada partição foi calculada (a linhagem, ou lineage) e, se uma partição se perder por falha de nó, recalcula só ela. DataFrames (próxima lição) são construídos sobre essa base e hoje são a forma mais usada; entender RDDs ajuda a entender o modelo de execução.'
          ),
          sl(
            'Transformações x ações',
            'Duas famílias de operações. TRANSFORMAÇÕES descrevem um novo conjunto a partir de outro e NÃO executam nada na hora: filter, map, join, groupBy. AÇÕES pedem um resultado e fazem o plano rodar de fato: count, collect, take, gravar em armazenamento. Erro comum: achar que, ao escrever map(f), a função f já rodou. Ela só roda quando uma ação é chamada. Consequência prática: um erro de dados dentro de f só aparece na ação, longe da linha onde você escreveu a transformação.'
          ),
          sl(
            'Avaliação preguiçosa e DAG',
            'Avaliação preguiçosa (lazy evaluation) significa adiar o cálculo até que seja necessário. O Spark vai registrando as transformações em um DAG (grafo dirigido sem ciclos: cada nó é uma transformação, cada seta indica de quem ela depende). Só na ação ele olha o grafo inteiro, otimiza (por exemplo, junta filtro e map no mesmo passo) e agenda a execução. Vantagem: o plano completo permite otimizações e evita calcular o que ninguém pediu. Além disso, o DAG é a linhagem usada para recalcular partições perdidas.'
          ),
          sl(
            'Simulando a preguiça com geradores (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Um gerador Python também só trabalha quando alguém o consome. As funções so_pares e dobrar fazem o papel de transformações; list(...) faz o papel de ação. Observe na saída que "plano montado" aparece ANTES de qualquer "lendo", e que os elementos fluem um a um pela cadeia.',
            `# Simulação didática em Python puro: geradores são preguiçosos como as transformações do Spark.
def ler(linhas):
    for l in linhas:
        print("  lendo:", l)
        yield l

def so_pares(it):                      # "transformação": nada roda ao chamar
    return (x for x in it if x % 2 == 0)

def dobrar(it):                        # outra "transformação"
    return (x * 2 for x in it)

plano = dobrar(so_pares(ler([1, 2, 3, 4])))
print("plano montado, nada foi lido ainda")
resultado = list(plano)                # "ação": agora o trabalho acontece
print("resultado:", resultado)

# --- saída real (execução na máquina de autoria) ---
# plano montado, nada foi lido ainda
#   lendo: 1
#   lendo: 2
#   lendo: 3
#   lendo: 4
# resultado: [4, 8]`
          ),
          sl(
            'PySpark equivalente (ilustrativo)',
            'O mesmo raciocínio em PySpark. Ilustrativo, não executado aqui; confira a documentação do produto na versão em uso. As linhas de filter e map apenas montam o plano; a linha com collect (ou count) é a ação. Note que reduceByKey é uma transformação "larga", que exige shuffle (tema da lição 22).',
            `from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("exemplo-lazy").getOrCreate()
sc = spark.sparkContext

linhas = sc.parallelize([1, 2, 3, 4])      # dados fictícios
pares = linhas.filter(lambda x: x % 2 == 0)   # transformação: nada roda
dobro = pares.map(lambda x: x * 2)            # transformação: nada roda

print(dobro.collect())     # ação: agora o job executa -> [4, 8]
print(dobro.count())       # outra ação: recalcula tudo, a menos que haja cache`
          ),
          sl(
            'Cuidados: a mesma cadeia roda de novo a cada ação',
            'Cada ação dispara um job novo e, sem cache, refaz a cadeia desde a leitura. Se você chama count e depois collect sobre o mesmo plano caro, paga duas vezes (a lição de cache resolve isso). Outro cuidado: funções dentro das transformações devem ser puras, sem efeitos colaterais como gravar em banco ou escrever dados pessoais em log, porque podem rodar mais de uma vez (reexecução de task após falha) e em ordem imprevisível.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual das operações abaixo é uma AÇÃO no Spark?', 'b', [
          'Filter(), que seleciona registros e já devolve a contagem do que sobrou.',
          'count(), que devolve quantos registros existem e faz o plano executar.',
          'Map(), que aplica a função e grava o resultado no armazenamento.',
          'Join(), que combina dois conjuntos e executa a leitura imediatamente.'
        ], 'count() pede um resultado e dispara o job. filter, map e join são transformações: só descrevem o plano. Nenhuma delas executa ou grava sozinha.'),
        mcq('q2', 'Um programa define filter e map sobre um conjunto de 1 TB e termina sem chamar nenhuma ação. O que foi processado?', 'b', [
          'O terabyte inteiro, pois o filter lê os dados assim que é escrito.',
          'Nada: só o plano foi montado, porque transformações são preguiçosas.',
          'Metade dos dados, que o Spark lê para estimar o custo do plano.',
          'Os dados do primeiro executor, que roda a primeira transformação como teste.'
        ], 'Sem ação não há job; o DAG fica só planejado. Não há leitura antecipada nem execução parcial de teste.'),
        mcq('q3', 'No simulador com geradores, por que a mensagem "plano montado, nada foi lido ainda" aparece antes de qualquer "lendo:"?', 'a', [
          'Porque os geradores só produzem valores quando list() os consome, igual a uma ação.',
          'Porque a função ler é executada em outro processo, que termina mais tarde.',
          'Porque print tem prioridade sobre as demais instruções do Python.',
          'Porque o Python lê o arquivo em segundo plano e só mostra os valores no final.'
        ], 'Gerar o plano (encadear geradores) não consome nada; é o list(plano) que puxa os elementos. Não há outro processo, prioridade de print nem leitura em segundo plano.'),
        fill('q4', 'Complete a linha que faz o papel de AÇÃO na simulação, consumindo o gerador:', `plano = dobrar(so_pares(ler([1, 2, 3, 4])))
resultado = ___(plano)
print(resultado)   # [4, 8]`, ['list'], 'list() consome o gerador e dispara o trabalho, como count() ou collect() disparam o job.'),
        mcq('q5', 'O que é a linhagem (lineage) de um RDD?', 'b', [
          'Uma cópia completa de cada partição guardada em três nós diferentes.',
          'O registro de como cada partição foi calculada.',
          'O histórico de quem consultou o RDD, usado para auditoria de acesso.',
          'A ordem física em que os blocos foram gravados em disco.'
        ], 'A linhagem é a receita das transformações, que permite recalcular só o que se perdeu. Réplicas são outro mecanismo (do sistema de arquivos); auditoria e ordem de blocos não têm relação.'),
        mcq('q6', 'Um programa chama count() e depois collect() sobre a mesma cadeia cara, sem cache. Quantas vezes a cadeia é calculada?', 'a', [
          'Duas vezes, uma por ação, a menos que o resultado seja guardado em cache.',
          'Uma vez só, pois o Spark guarda automaticamente o resultado do primeiro job.',
          'Zero vezes até o programa terminar, porque as ações também são preguiçosas.',
          'Três vezes: uma por ação e outra para validar o plano.'
        ], 'Cada ação dispara um job que refaz a cadeia, e o Spark não guarda o resultado por conta própria. Ações não são preguiçosas e não há execução extra de validação.'),
        mcq('q7', 'Por que funções dentro de transformações devem evitar efeitos colaterais, como escrever dados pessoais em log?', 'd', [
          'Porque o Spark proíbe a função print dentro de qualquer transformação.',
          'Porque efeitos colaterais deixam o DAG cíclico e o Spark não consegue planejar.',
          'Porque só o driver tem permissão de escrita, e executors falham ao gravar.',
          'Porque podem rodar mais de uma vez e espalhar duplicatas e dados pessoais.'
        ], 'Tasks são reexecutadas após falhas e rodam em paralelo; efeito colateral vira duplicidade e vazamento. Não há proibição de print, o DAG não vira cíclico por isso e executors podem gravar.'),
        fill('q8', 'Complete: transformações só montam o plano; quem faz o job rodar é a ___ (resposta: uma única palavra).', `# filter, map, join  -> transformações
# count, collect, gravar -> ___`, ['ação', 'acao', 'ações', 'acoes'], 'Ações são as operações que pedem resultado e disparam o job.')
      ]
    },
    {
      id: 'bdi-21-spark-dataframes-e-sql',
      title: 'Spark: DataFrames e Spark SQL',
      goal: 'Entender o DataFrame como tabela distribuída com esquema, usar a API e o SQL como duas interfaces do mesmo motor e saber o que o otimizador Catalyst faz.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'DataFrame: tabela distribuída com esquema',
            'Um DataFrame é uma coleção distribuída de linhas com colunas nomeadas e tipadas, como uma tabela, dividida em partições pelo cluster. A grande diferença para o RDD é o ESQUEMA: o Spark sabe que há uma coluna valor decimal e uma coluna cliente texto. Saber o esquema permite otimizar muito mais, porque o motor entende o que cada operação faz, em vez de enxergar funções opacas. É a interface recomendada para quase todo trabalho com dados estruturados.'
          ),
          sl(
            'Duas interfaces, um motor',
            'Você pode escrever a mesma consulta de duas formas. API de DataFrame: encadear operações em código (select, filter, groupBy, agg). Spark SQL: registrar o DataFrame como uma view temporária e escrever SQL. As duas viram o mesmo plano interno e têm o mesmo desempenho para operações equivalentes. Escolha por clareza e por quem vai manter: SQL costuma ser mais legível para analistas; a API facilita composição, testes e reuso em código.'
          ),
          sl(
            'Exemplo equivalente (ilustrativo)',
            'Ilustrativo, não executado aqui; a sintaxe pode mudar conforme a versão em uso. Os dados são fictícios e, mesmo no exemplo, selecionamos só as colunas necessárias (minimização). As duas formas calculam o total por cliente pseudonimizado.',
            `from pyspark.sql import SparkSession, functions as F

spark = SparkSession.builder.appName("exemplo-df").getOrCreate()
df = spark.read.parquet("armazenamento://lago/curado/vendas/")

# 1) API de DataFrame
total = (df.select("id_cliente_pseudo", "valor", "dt")
           .filter(F.col("dt") == "2025-01-01")
           .groupBy("id_cliente_pseudo")
           .agg(F.sum("valor").alias("total")))

# 2) Spark SQL: mesma consulta
df.createOrReplaceTempView("vendas")
total_sql = spark.sql("""
  SELECT id_cliente_pseudo, SUM(valor) AS total
  FROM vendas
  WHERE dt = '2025-01-01'
  GROUP BY id_cliente_pseudo
""")
total.explain()   # mostra o plano que o otimizador escolheu`
          ),
          sl(
            'Catalyst: o otimizador (conceito)',
            'Antes de executar, o Spark transforma sua consulta em um plano lógico e o reescreve com o otimizador Catalyst, aplicando regras que preservam o resultado e reduzem trabalho. Exemplos do conceito: empurrar filtros para perto da leitura (predicate pushdown), ler só as colunas usadas (poda de colunas), reordenar joins e escolher a estratégia de join (por exemplo broadcast). Em formatos colunares como o Parquet, filtros e colunas escolhidas reduzem o que é lido do disco. Você escreve o QUE quer; o otimizador decide COMO. O nome e os detalhes do otimizador mudam entre versões; o conceito é estável.'
          ),
          sl(
            'O que atrapalha o otimizador',
            'Funções definidas pelo usuário (UDFs) em Python são "caixas-pretas": o otimizador não enxerga dentro delas, não consegue empurrá-las nem combiná-las, e cada linha precisa ser entregue ao Python. Regra: use as funções nativas do Spark sempre que existirem e deixe UDF só para o que realmente não tem equivalente. Outro erro comum é calcular tudo e só filtrar no fim em código que o otimizador não consegue reescrever. Para ver o que o motor decidiu, use explain() e confira se o filtro aparece perto da leitura.'
          ),
          sl(
            'Privacidade na consulta',
            'DataFrames facilitam aplicar minimização: selecione só as colunas necessárias logo no começo (a poda de colunas ajuda o desempenho e reduz exposição). Mascare ou pseudonimize antes de gravar tabelas de uso amplo. Evite df.show() ou logs com linhas reais em ambientes compartilhados, pois dados pessoais acabam em saídas de terminal e logs. Lembre: pseudonimizar (trocar o CPF por um hash com sal secreto) reduz risco, mas NÃO é anonimizar, pois com informação adicional a pessoa pode ser reidentificada.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual vantagem o DataFrame tem sobre o RDD para dados estruturados?', 'b', [
          'Ele dispensa o shuffle em qualquer agregação, pois os dados ficam numa só partição.',
          'O esquema conhecido permite ao motor entender as operações e otimizá-las.',
          'Ele guarda os dados na memória do driver, onde o acesso é mais rápido.',
          'Ele elimina a avaliação preguiçosa, executando cada linha de código na hora.'
        ], 'O esquema dá ao otimizador informação sobre colunas e tipos. DataFrames continuam distribuídos, continuam preguiçosos e continuam usando shuffle quando preciso.'),
        mcq('q2', 'Uma consulta é escrita primeiro com a API de DataFrame e depois em Spark SQL, com a mesma lógica. O que esperar?', 'b', [
          'A API é bem mais rápida, porque SQL passa por um interpretador externo ao Spark.',
          'Os dois caminhos resultam em planos equivalentes, com desempenho semelhante.',
          'O SQL é bem mais rápido, porque a API executa uma linha por vez no driver.',
          'Os resultados diferem, pois SQL e API usam esquemas distintos para as mesmas colunas.'
        ], 'Ambos são traduzidos para o mesmo plano interno e otimizados pelo mesmo mecanismo. Não há interpretador externo, execução linha a linha no driver nem esquemas distintos.'),
        mcq('q3', 'O que é o predicate pushdown?', 'c', [
          'Mover o resultado final do job para o driver antes de gravar o arquivo.',
          'Copiar as tabelas pequenas para os executors antes de um join.',
          'Empurrar filtros para perto da leitura dos dados, para ler menos.',
          'Reordenar as colunas do arquivo para que as mais usadas fiquem no início.'
        ], 'Pushdown aplica o filtro o mais cedo possível, reduzindo dados lidos. Levar resultado ao driver, copiar tabelas pequenas (broadcast) e reordenar colunas são outras coisas.'),
        fill('q4', 'Complete com o método que registra o DataFrame para ser consultado por SQL:', `df.___("vendas")
spark.sql("SELECT COUNT(*) FROM vendas")`, ['createOrReplaceTempView', 'createTempView'], 'Uma view temporária dá um nome ao DataFrame para uso em consultas SQL.'),
        mcq('q5', 'Por que UDFs em Python tendem a prejudicar o desempenho?', 'b', [
          'Porque o Spark proíbe UDFs em colunas numéricas, e as funções acabam ignoradas.',
          'O otimizador não enxerga dentro delas, e cada linha precisa passar pelo Python.',
          'Porque UDFs obrigam o Spark a gravar o DataFrame em CSV antes de continuar.',
          'Porque UDFs só rodam no driver, e os executors esperam parados.'
        ], 'UDFs são caixas-pretas para o Catalyst e têm custo de passar dados ao Python. Elas rodam nos executors, não exigem CSV e não são proibidas em colunas numéricas.'),
        mcq('q6', 'Ao rodar explain(), você quer confirmar que o filtro por data foi empurrado para a leitura. O que procurar?', 'c', [
          'O nome da coluna dt aparecendo no cabeçalho do relatório de erros do driver.',
          'A quantidade de executors listada na primeira linha do plano.',
          'O filtro aparecendo no nó de leitura (scan) do plano, e não só depois de uma junção.',
          'Uma linha com o texto UDF indicando que a função foi otimizada.'
        ], 'No plano, filtros aplicados no scan indicam pushdown. O número de executors e relatórios de erro não indicam isso, e a palavra UDF tende a indicar justamente perda de otimização.'),
        mcq('q7', 'Uma equipe faz df.show(50) em um cluster compartilhado, sobre uma tabela com CPF e nome reais. Qual o risco?', 'b', [
          'Nenhum risco, pois show só lê metadados da tabela e não os dados.',
          'Dados pessoais vão para terminais e logs, sem o controle da tabela.',
          'O Spark apaga as 50 linhas exibidas da tabela depois de mostrá-las.',
          'O risco é só de desempenho, pois show executa o job duas vezes.'
        ], 'show é uma ação que lê linhas reais; o que aparece em tela e logs fica fora do controle de acesso original, e não deveria ter dado pessoal. show não se limita a metadados nem apaga linhas, e o risco principal é de privacidade.'),
        fill('q8', 'Complete com o nome do otimizador do Spark SQL que reescreve o plano lógico:', `# O otimizador chamado ___ aplica regras como pushdown de filtros e poda de colunas.`, ['Catalyst'], 'O otimizador do Spark SQL é conhecido como Catalyst (o nome e os detalhes mudam; o conceito de otimizar o plano lógico permanece).')
      ]
    },
    {
      id: 'bdi-22-spark-shuffle-e-particoes',
      title: 'Spark: shuffle e partições',
      goal: 'Distinguir dependências estreitas e largas, entender por que o shuffle é o grande custo e escolher o número de partições com critério.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Partições: a unidade de paralelismo',
            'Um conjunto de dados no Spark é dividido em partições, e cada partição vira uma task. Mais partições permitem mais paralelismo, até o limite dos núcleos disponíveis. Ao ler arquivos, o número inicial de partições costuma seguir o tamanho e a quantidade de arquivos (por isso o problema de small files, visto antes, gera milhares de tasks minúsculas). Uma partição de Spark é um pedaço lógico em memória durante o processamento e não é a mesma coisa que uma partição de diretório (dt=...), embora ambas dividam dados.'
          ),
          sl(
            'Dependências estreitas x largas',
            'ESTREITA (narrow): cada partição de saída depende de uma única partição de entrada. Exemplos: filter, map, select. Rodam na própria máquina, sem tráfego de rede, e se encadeiam no mesmo stage. LARGA (wide): cada partição de saída precisa de dados de VÁRIAS partições de entrada. Exemplos: groupBy, join (sem broadcast), distinct, repartition. Exigem shuffle e criam um novo stage. Para somar vendas por loja, todos os registros da mesma loja, hoje espalhados em várias partições, precisam se encontrar na mesma partição.'
          ),
          sl(
            'Shuffle: redistribuir por chave (simulação executada)',
            'Shuffle é a redistribuição dos dados entre as partições, normalmente por hash da chave: partição_destino = hash(chave) mod N. Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Veja na saída que, depois do shuffle, todos os registros de cada loja ficam em UMA partição (então a soma por chave pode ser feita localmente) e que vários registros mudaram de partição, ou seja, viajaram. A distribuição do exemplo é desigual (uma partição recebeu 4 registros, as outras 2): isso é o germe do skew, tema de outra lição.',
            `# Simulação didática: shuffle = redistribuir registros por hash da chave.
import zlib
from collections import Counter
registros = [("loja_A", 10), ("loja_B", 5), ("loja_A", 7), ("loja_C", 3),
             ("loja_B", 8), ("loja_A", 1), ("loja_C", 4), ("loja_A", 9)]
N = 3
entrada = [registros[0:3], registros[3:6], registros[6:8]]
saida = [[] for _ in range(N)]
movidos = 0
for p_origem, part in enumerate(entrada):
    for chave, valor in part:
        p_destino = zlib.crc32(chave.encode()) % N
        if p_destino != p_origem:
            movidos += 1
        saida[p_destino].append((chave, valor))
for i, part in enumerate(saida):
    print("particao", i, "->", part)
print("registros que mudaram de particao:", movidos, "de", len(registros))
tot = Counter()
for chave, valor in registros:
    tot[chave] += valor
print("soma por chave:", dict(tot))

# --- saída real (execução na máquina de autoria) ---
# particao 0 -> [('loja_B', 5), ('loja_B', 8)]
# particao 1 -> [('loja_C', 3), ('loja_C', 4)]
# particao 2 -> [('loja_A', 10), ('loja_A', 7), ('loja_A', 1), ('loja_A', 9)]
# registros que mudaram de particao: 5 de 8
# soma por chave: {'loja_A': 27, 'loja_B': 13, 'loja_C': 7}`
          ),
          sl(
            'Por que o shuffle custa caro',
            'No shuffle real, cada task grava seus dados de saída em disco local, separados por partição de destino, e as tasks do stage seguinte buscam os pedaços pela rede. Há então disco, rede, serialização e uma barreira: o stage seguinte só começa quando o anterior termina. Por isso a regra de ouro do tuning é reduzir o volume que passa pelo shuffle: filtrar e selecionar colunas antes; pré-agregar localmente antes de redistribuir (reduceByKey combina valores iguais em cada partição ANTES do shuffle, enquanto groupByKey envia tudo e agrupa depois); usar broadcast join quando uma tabela é pequena.'
          ),
          sl(
            'Quantas partições?',
            'Poucas partições: tasks grandes, núcleos ociosos, risco de falta de memória por task. Partições demais: muito custo de agendamento e arquivos minúsculos na escrita. Ponto de partida conceitual: um múltiplo pequeno do total de núcleos, ajustando depois de medir (o número de partições resultantes de shuffles tem um parâmetro de configuração; confira o nome e o padrão na documentação do produto na versão em uso). Duas operações ajustam o número: repartition (redistribui com shuffle, aumenta ou diminui) e coalesce (só reduz, sem shuffle completo, mas pode gerar partições desiguais).'
          ),
          sl(
            'Exemplo ilustrativo e dados pessoais',
            'Ilustrativo, não executado aqui. Mostra a pré-agregação e o ajuste de partições. Atenção: o shuffle grava dados intermediários em disco local dos executors; se contiverem dados pessoais, o disco precisa de criptografia em repouso e os arquivos temporários devem ser removidos ao fim da aplicação, conforme a documentação do produto na versão em uso.',
            `# pré-agrega localmente antes de redistribuir
total = rdd.reduceByKey(lambda a, b: a + b)

# DataFrame: ajustar partições antes de gravar
df2 = df.repartition(64, "dt")      # com shuffle, agrupa por dt
df3 = df2.coalesce(16)              # reduz sem novo shuffle completo`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual operação gera uma dependência LARGA (exige shuffle)?', 'd', [
          'Filter, que descarta registros dentro de cada partição.',
          'Select, que escolhe colunas dentro de cada partição.',
          'Map, que transforma cada registro de forma independente.',
          'groupBy, que junta registros de várias partições.'
        ], 'groupBy precisa que registros com a mesma chave se encontrem, o que exige shuffle. filter, select e map trabalham partição a partição (dependências estreitas).'),
        mcq('q2', 'No simulador de shuffle, o que se pode afirmar depois da redistribuição?', 'd', [
          'As chaves ficaram divididas igualmente entre as partições, para balancear a carga.',
          'Os registros ficaram onde estavam, e só o rótulo da partição foi trocado.',
          'Os registros foram ordenados por valor, o que torna a soma desnecessária.',
          'Cada chave ficou inteira em uma partição, e a soma por chave é local.'
        ], 'O hash da chave decide a partição de destino, juntando chaves iguais. Registros mudaram de lugar (5 de 8 na saída) e o shuffle não ordena por valor.'),
        mcq('q3', 'Por que o shuffle é a operação mais cara de um job Spark?', 'b', [
          'Porque exige que o driver leia os dados e os reenvie um a um.',
          'Grava em disco, trafega pela rede e espera o stage anterior.',
          'Porque o Spark converte os dados para texto antes de cada shuffle.',
          'Porque cada shuffle recria o cluster com novos executors.'
        ], 'Disco, rede, serialização e a barreira entre stages são o custo. O driver não intermedeia os dados, não há conversão obrigatória para texto, e os executors permanecem.'),
        fill('q4', 'Complete com o nome da operação que combina valores iguais localmente ANTES do shuffle:', `total = rdd.___(lambda a, b: a + b)   # pré-agrega e reduz o volume do shuffle`, ['reduceByKey'], 'reduceByKey combina valores por chave em cada partição antes de redistribuir, enquanto groupByKey envia tudo.'),
        mcq('q5', 'Um job tem 5 partições e o cluster tem 40 núcleos livres. Qual o problema mais provável?', 'c', [
          'Partições demais: o custo de agendamento supera o trabalho das tasks.',
          'Núcleos demais fazem o Spark ignorar as partições existentes.',
          'Poucas partições: só 5 tasks rodam e 35 núcleos ficam ociosos.',
          'Nenhum, pois cada partição usa vários núcleos ao mesmo tempo.'
        ], 'Cada partição vira uma task que roda em um núcleo; com 5 tasks só 5 núcleos trabalham. O contrário (partições demais) é o outro extremo; uma task usa um núcleo.'),
        mcq('q6', 'Qual a diferença entre repartition e coalesce?', 'a', [
          'repartition redistribui com shuffle; coalesce só reduz, sem shuffle completo.',
          'Repartition só aumenta e coalesce só diminui, e ambos exigem shuffle completo.',
          'Coalesce grava os dados em disco e repartition os mantém na memória.',
          'São sinônimos: ambos produzem exatamente as mesmas partições.'
        ], 'repartition faz shuffle e aceita qualquer número; coalesce junta partições vizinhas sem shuffle completo, mas pode ficar desbalanceado. Não são sinônimos e a diferença não é disco versus memória.'),
        mcq('q7', 'Uma aplicação faz shuffle sobre dados com identificadores de clientes. Qual cuidado de segurança se aplica aos arquivos de shuffle?', 'd', [
          'Não há cuidado a tomar: arquivos de shuffle ficam só na memória e desaparecem sozinhos.',
          'Enviar os arquivos de shuffle por e-mail ao time de segurança, para auditoria.',
          'Copiar os arquivos de shuffle para um bucket público, para facilitar a depuração.',
          'Criptografar o disco local e remover os arquivos temporários ao fim.'
        ], 'O shuffle grava dados intermediários em disco local, que podem conter dados pessoais; é preciso criptografar e limpar. Eles não ficam só na memória, e enviar por e-mail ou torná-los públicos criaria exposição.'),
        fill('q8', 'Complete: uma dependência em que cada partição de saída depende de uma só de entrada é chamada de ___ (narrow).', `# filter, map, select -> dependência ___ (sem shuffle)`, ['estreita', 'narrow'], 'Dependências estreitas não exigem shuffle e se encadeiam no mesmo stage.')
      ]
    },
    {
      id: 'bdi-23-spark-cache-e-memoria',
      title: 'Spark: cache, memória e spill',
      goal: 'Saber quando cachear um dataset, escolher o nível de armazenamento e entender o que acontece quando a memória não basta (spill).',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que cachear',
            'Como as transformações são preguiçosas, cada ação recalcula o plano desde a leitura. Se o mesmo dataset caro é usado por várias ações, ou por iterações de um algoritmo, esse recálculo repete trabalho. Cache (ou persist) pede ao Spark para guardar as partições calculadas nos executors e reaproveitá-las nas próximas ações. A simulação a seguir (Python puro, didática) mostra a ideia: o conceito é o mesmo, o sistema real é muito mais complexo.',
            `# Simulação didática: sem cache, cada ação recalcula o plano desde o início.
chamadas = 0
def caro(x):
    global chamadas
    chamadas += 1
    return x * x

dados = range(5)
def plano():
    return (caro(x) for x in dados)

print("soma:", sum(plano()))
print("maximo:", max(plano()))
print("chamadas a caro() sem cache:", chamadas)

chamadas = 0
em_cache = list(plano())      # "cache": guarda o resultado na memória
print("soma:", sum(em_cache))
print("maximo:", max(em_cache))
print("chamadas a caro() com cache:", chamadas)

# --- saída real (execução na máquina de autoria) ---
# soma: 30
# maximo: 16
# chamadas a caro() sem cache: 10
# soma: 30
# maximo: 16
# chamadas a caro() com cache: 5`
          ),
          sl(
            'Lendo a simulação',
            'Sem cache, soma e máximo recalculam a função cara: 5 chamadas para cada ação, 10 no total. Com cache (resultado guardado em lista), a função roda 5 vezes e as duas ações reaproveitam. Dois detalhes do Spark real: o cache também é PREGUIÇOSO (as partições só são guardadas na primeira ação depois de cache()); e o cache é uma otimização, não uma garantia: se faltar memória ou um executor cair, as partições são recalculadas pela linhagem.'
          ),
          sl(
            'Níveis de armazenamento',
            'persist permite escolher onde guardar. Conceitos: só memória (rápido; partição que não cabe é recalculada quando necessária); memória e disco (o que não cabe vai para disco, que é mais lento que a memória, mas costuma ser mais barato que recalcular algo muito caro); formas serializadas (ocupam menos espaço e custam CPU para ler); e réplicas em mais de um executor (tolerância a falhas com mais custo de espaço). Os nomes exatos dos níveis e o padrão do cache variam conforme a documentação do produto na versão em uso. cache() é o atalho para o nível padrão.'
          ),
          sl(
            'Spill: quando a memória não basta',
            'Spill é o derramamento de dados da memória para o disco durante operações como shuffle, ordenação e agregação, quando a memória reservada à task não comporta a estrutura. O job não falha por isso, mas fica mais lento, porque lê e grava disco. Spill frequente é sinal de partições grandes demais ou de skew. Remédios: mais partições (cada uma menor), mais memória por executor, filtrar e pré-agregar antes. Falha por falta de memória (OOM) acontece quando nem o spill resolve, como no collect de dado enorme no driver.'
          ),
          sl(
            'Quando cachear e quando não',
            'Cacheie quando: o dataset é reusado por várias ações ou iterações, é caro de recalcular e cabe razoavelmente na memória disponível. Não cacheie quando: o dataset é usado uma única vez (só ocupa memória), é lido do armazenamento de forma barata e rápida, ou é enorme e expulsaria outros dados. Boa prática: chame unpersist quando terminar, para liberar memória; confira no Spark UI o que realmente está em cache; meça o antes e o depois (cache nem sempre ajuda).'
          ),
          sl(
            'Exemplo ilustrativo e privacidade',
            'Ilustrativo, não executado aqui. O dataset cacheado foi reduzido antes (filtro e colunas) e é liberado ao fim. Cuidado de segurança: dados pessoais em cache e em spill ficam na memória e no disco local dos executors; use criptografia dos discos locais e do spill conforme a documentação do produto, e não deixe a aplicação em execução sem necessidade.',
            `from pyspark import StorageLevel

base = (spark.read.parquet("armazenamento://lago/curado/eventos/")
             .filter("dt = '2025-01-01'")
             .select("id_cliente_pseudo", "tipo", "valor"))   # reduz antes de cachear

base.persist(StorageLevel.MEMORY_AND_DISK)   # guarda; só materializa na 1ª ação
print(base.count())                          # 1ª ação: calcula e guarda
print(base.groupBy("tipo").count().collect())  # reaproveita o cache
base.unpersist()                             # libera a memória`
          )
        ]
      },
      questions: [
        mcq('q1', 'Quando cachear um DataFrame traz o maior benefício?', 'd', [
          'Quando ele é lido uma única vez e gravado em seguida no armazenamento.',
          'Quando ele é muito maior que a memória somada de os executors.',
          'Quando a leitura vem de um arquivo pequeno que já é carregado em instantes.',
          'Quando ele é reutilizado por várias ações e é caro de recalcular.'
        ], 'Cache evita recalcular o que será reaproveitado. Dado de uso único, dado enorme demais para a memória e leitura barata não compensam o espaço ocupado.'),
        mcq('q2', 'Na simulação, quantas vezes caro() foi chamada com e sem cache?', 'd', [
          'Sem cache 5 chamadas e com cache 10, pois guardar o resultado dobra o trabalho.',
          'Em ambos os casos 5 chamadas, pois o Python já guarda o resultado de funções.',
          'Sem cache 10 e com cache 0, pois o cache dispensa o cálculo inicial.',
          'Sem cache 10 chamadas e com cache 5, pois as ações reaproveitaram o resultado.'
        ], 'Cada uma das duas ações percorre as 5 entradas sem cache (10) e, com cache, o cálculo ocorre uma vez (5). Sempre há um cálculo inicial; o Python não memoiza sozinho.'),
        mcq('q3', 'O que é spill?', 'b', [
          'Apagar partições antigas do armazenamento permanente quando ele fica cheio.',
          'Derramar dados da memória para o disco quando a memória não basta.',
          'Copiar os dados para outro cluster quando o primeiro falha.',
          'Comprimir o resultado final para economizar espaço no armazenamento de objetos.'
        ], 'Spill usa o disco local como extensão da memória durante shuffle, ordenação e agregação; torna o job mais lento. Não apaga dados permanentes, não replica entre clusters nem comprime resultados.'),
        fill('q4', 'Complete com o método que libera a memória de um dataset cacheado:', `base.persist()
# ... usa base em várias ações ...
base.___()   # libera a memória`, ['unpersist'], 'unpersist remove o dataset do cache e libera memória dos executors.'),
        mcq('q5', 'Um dataset foi marcado com cache(), mas o programa não chamou nenhuma ação. O que está guardado em memória?', 'd', [
          'O dataset inteiro, pois cache() força a leitura imediata.',
          'O esquema do dataset, que fica no driver.',
          'Metade das partições, que o Spark escolhe aleatoriamente.',
          'Nada ainda: o cache também é preguiçoso.'
        ], 'cache() só marca o dataset; as partições são guardadas quando uma ação as calcula. Não há leitura imediata nem materialização parcial.'),
        mcq('q6', 'Qual nível de armazenamento é mais adequado para um dataset caro de recalcular e que talvez não caiba na memória?', 'c', [
          'Só memória, pois partições que não cabem simplesmente não existem mais.',
          'Só disco com réplicas em os nós, pois a memória é insuficiente.',
          'Memória e disco: o que não cabe vai para disco em vez de ser recalculado.',
          'Nesses casos o Spark proíbe o cache e exige recalcular a cada ação.'
        ], 'Memória e disco evita recálculo caro quando a memória falta. Só memória recalcularia as partições que não couberem; réplicas em todos os nós e a proibição do cache não correspondem ao comportamento descrito.'),
        mcq('q7', 'Um job com dados pessoais usa persist e sofre spill intenso. Que cuidado de segurança se aplica?', 'c', [
          'Nenhum, pois o spill vai para a memória do driver, que é protegida.',
          'Desligar o cache resolve, pois spill só existe quando há cache.',
          'Os discos locais guardam dados pessoais e pedem criptografia e limpeza.',
          'Basta mascarar os dados na tela, pois o disco local não é acessado por ninguém.'
        ], 'Spill e cache escrevem em disco local dos executors, que pode ser lido por quem tiver acesso à máquina. Spill ocorre também sem cache e mascarar a tela não protege o disco.'),
        fill('q8', 'Complete: quando a memória da task não basta, os dados são derramados para o disco, fenômeno chamado de ___.', `# memória insuficiente na ordenação/agregação -> ___ para o disco`, ['spill'], 'Spill é o derramamento de dados da memória para o disco durante o processamento.')
      ]
    },
    {
      id: 'bdi-24-spark-tuning-basico',
      title: 'Spark: tuning básico',
      goal: 'Aplicar uma ordem sensata de otimização: medir primeiro, ler menos, reduzir o shuffle, usar broadcast join e tratar skew.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Regra zero: medir antes de otimizar',
            'Tuning sem medição vira superstição. O método é: (1) descobrir ONDE o tempo vai (a interface do Spark, o Spark UI, mostra tempo por stage, tasks mais lentas, volume de shuffle e spill); (2) formular uma hipótese; (3) mudar UMA coisa; (4) medir de novo e comparar com a execução anterior; (5) manter só o que ajudou. Erros comuns: copiar uma configuração de um blog sem saber se o seu problema é o mesmo, mudar vários parâmetros ao mesmo tempo e otimizar um trecho que representa 2% do tempo total.'
          ),
          sl(
            'Ler menos: formato colunar, partições e filtros',
            'A otimização mais barata é não ler o que não é necessário. Formato colunar (Parquet, ORC) permite ler só as colunas usadas e pular blocos pelas estatísticas; particionamento por diretório (por exemplo por data) permite poda de partições; filtros e select cedo (pushdown) reduzem o volume antes de qualquer shuffle. Também ajuda gravar arquivos de tamanho razoável (evitar small files) e comprimir. Tudo isso foi visto nas lições de formatos e particionamento: aqui você as usa como as primeiras alavancas.'
          ),
          sl(
            'Broadcast join: não mover a tabela grande',
            'Num join por shuffle as duas tabelas são redistribuídas pela chave. Se uma delas é pequena (uma dimensão com poucas centenas de linhas), é muito melhor COPIAR a pequena para cada executor (broadcast) e deixar a grande onde está. A conta abaixo é feita pelo próprio código (simulação didática: o conceito é o mesmo, o sistema real é muito mais complexo). A razão depende dos tamanhos e do número de executores; não é um ganho fixo do Spark.',
            `# Simulação didática: registros movidos pela rede em join por shuffle x broadcast (contas do próprio código).
grande = 1_000_000        # linhas da tabela de fatos
pequena = 500             # linhas da dimensão (cabe na memória de cada executor)
executores = 10
shuffle = grande + pequena          # as duas tabelas são redistribuídas pela chave
broadcast = pequena * executores    # só a pequena é copiada para cada executor
print("registros movidos no join por shuffle  :", shuffle)
print("registros movidos no join por broadcast:", broadcast)
print("razao:", round(shuffle / broadcast))

# --- saída real (execução na máquina de autoria) ---
# registros movidos no join por shuffle  : 1000500
# registros movidos no join por broadcast: 5000
# razao: 200`
          ),
          sl(
            'Skew: chaves desiguais',
            'Skew (assimetria) é quando poucas chaves concentram a maior parte dos registros (por exemplo, um cliente "padrão" ou um valor NULL em milhões de linhas). Depois do shuffle, uma partição fica enorme e uma única task demora muito mais do que as outras: o stage inteiro espera por ela. Sintoma no Spark UI: tasks do mesmo stage com tempos e volumes muito diferentes. Defesas conceituais: tratar a chave problemática à parte (filtrar NULLs, separar a chave quente), "salting" (acrescentar um sufixo aleatório à chave para espalhar a chave quente por várias partições e depois combinar os resultados) e recursos de execução adaptativa do próprio motor, conforme a documentação do produto na versão em uso.'
          ),
          sl(
            'Exemplo ilustrativo de broadcast e salting',
            'Ilustrativo, não executado aqui; a sintaxe pode mudar conforme a versão. O broadcast usa uma dica explícita para o otimizador. O salting divide a chave quente em até 8 sub-chaves; a tabela pequena é replicada 8 vezes, uma para cada sufixo.',
            `from pyspark.sql import functions as F

# broadcast: a dimensão pequena é copiada para cada executor
resultado = fatos.join(F.broadcast(dimensao), "id_produto")

# salting (conceito): espalha a chave quente em 8 sub-chaves
N = 8
fatos_s = fatos.withColumn("sal", (F.rand() * N).cast("int"))
dim_s = dimensao.crossJoin(spark.range(N).withColumnRenamed("id", "sal"))
resultado2 = fatos_s.join(dim_s, ["id_produto", "sal"])`
          ),
          sl(
            'Outros cuidados e o que NÃO fazer',
            'Evite UDFs quando há função nativa; evite collect em dados grandes; ajuste o número de partições conforme o volume; prefira funções que pré-agregam. Não "resolva" lentidão apenas contratando mais máquinas: se o gargalo é uma task de skew ou um shuffle excessivo, mais máquinas não ajudam. Registre o que mudou e o resultado medido, e não coloque dados pessoais reais em logs de depuração do tuning (use amostras sintéticas). Tempos medidos variam por máquina e por dia: compare ordens de grandeza relativas no mesmo ambiente.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o primeiro passo antes de ajustar parâmetros de um job Spark lento?', 'd', [
          'Dobrar a memória dos executors, que costuma resolver qualquer lentidão.',
          'Reescrever o job inteiro em outra linguagem, para eliminar o gargalo.',
          'Copiar as configurações usadas por outra equipe em um job parecido.',
          'Medir onde o tempo é gasto, por exemplo por stage e por task no Spark UI.'
        ], 'Sem medir não se sabe qual é o gargalo. Aumentar memória, reescrever tudo ou copiar configuração são palpites que podem não atacar o problema real.'),
        mcq('q2', 'Um join liga 1 milhão de linhas de fatos a uma dimensão de 500 linhas. Qual estratégia reduz mais a movimentação de dados?', 'd', [
          'Shuffle join com as duas tabelas redistribuídas, que é a opção mais leve.',
          'Cache da tabela de fatos, que elimina a necessidade de qualquer join.',
          'Repartition da dimensão em 1.000 partições, uma para cada mil linhas de fatos.',
          'Broadcast join: copiar a dimensão pequena e deixar os fatos onde estão.'
        ], 'Replicar 500 linhas é muito mais barato do que redistribuir 1 milhão. Cache não substitui o join, e aumentar partições de uma tabela minúscula só cria overhead; o shuffle join é o caso geral, não o mais leve.'),
        mcq('q3', 'No stage de um job, 199 tasks terminam em segundos e 1 task roda por muito tempo, com volume de dados muito maior. Qual o diagnóstico mais provável?', 'd', [
          'Falta de núcleos no cluster, pois as outras tasks já terminaram.',
          'Cache excessivo, que deixaria as tasks lentas por igual.',
          'Erro de sintaxe no SQL, que causaria falha imediata do job.',
          'Skew: uma chave concentra muitos registros e cai em uma única partição.'
        ], 'Uma task lenta e muito maior que as demais é o sintoma clássico de skew. Falta de núcleos atrasaria todas, cache excessivo afetaria todas e erro de sintaxe falharia antes de executar.'),
        fill('q4', 'Complete com a técnica que acrescenta um sufixo aleatório à chave quente para espalhá-la em várias partições:', `# técnica de ___: chave 'cliente_padrao' vira 'cliente_padrao_0..7'`, ['salting', 'sal'], 'Salting espalha uma chave quente em sub-chaves, e os resultados parciais são combinados depois.'),
        mcq('q5', 'Qual destas ações costuma reduzir o volume lido de um arquivo Parquet particionado por data?', 'c', [
          'Converter o arquivo para CSV, que é mais simples de ler em paralelo.',
          'Aumentar o número de executors sem mudar a consulta.',
          'Filtrar pela coluna de partição e selecionar só as colunas necessárias.',
          'Usar collect no driver e filtrar depois em Python.'
        ], 'Poda de partições e de colunas reduz o que é lido. CSV perde as vantagens do formato colunar, mais executors não diminuem o volume lido e collect leva tudo ao driver.'),
        mcq('q6', 'Uma equipe muda cinco parâmetros ao mesmo tempo e o job fica 20% mais rápido. Qual o problema do método?', 'b', [
          'Nenhum: mudar vários parâmetros juntos é o método recomendado para ganhar tempo.',
          'Não é possível saber quais mudanças ajudaram e se alguma piorou algo.',
          'O Spark exige que parâmetros sejam alterados só às segundas-feiras para não perder estado.',
          'Mudar parâmetros invalida o plano e força o job a recomeçar do zero sempre.'
        ], 'Mudar uma coisa por vez permite atribuir o efeito. Misturar cinco mudanças esconde o que funcionou. Não existe regra de calendário nem invalidação de plano nesse sentido.'),
        mcq('q7', 'Para depurar a lentidão, alguém sugere imprimir nos logs 10 mil linhas reais da tabela de clientes. Qual a melhor conduta?', 'c', [
          'Imprimir as linhas reais, já que o log é interno e ninguém o consulta.',
          'Imprimir só os CPFs, que ocupam menos espaço que as linhas inteiras.',
          'Usar uma amostra sintética ou mascarada e logar só contagens e tempos.',
          'Gravar as linhas reais em um arquivo público para o time analisar com calma.'
        ], 'Logs raramente têm o mesmo controle de acesso dos dados e duram muito; use amostra sintética e métricas agregadas. CPF isolado ainda é dado pessoal, e expor arquivos publicamente agrava o problema.'),
        fill('q8', 'Complete com o nome do recurso de interface do Spark usado para ver tempo por stage, tasks e shuffle:', `# Para medir, abra o Spark ___ e compare stages e tasks antes e depois da mudança.`, ['UI'], 'O Spark UI mostra tempos por stage, tasks, shuffle e spill, base para diagnosticar antes de ajustar.')
      ]
    },
    {
      id: 'bdi-25-pyspark-na-pratica',
      title: 'PySpark na prática: um job completo',
      goal: 'Ler um job PySpark de ponta a ponta (leitura, transformação, agregação e escrita particionada) e aplicar um checklist de boas práticas, incluindo segredos fora do código.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Anatomia de um job de lote',
            'Um job de lote bem feito tem cinco partes: (1) parâmetros (a data a processar, caminhos) vindos de fora, não escritos no código; (2) leitura com esquema explícito; (3) transformação (limpeza, filtros, derivação de colunas, proteção de dados pessoais); (4) agregação; (5) escrita particionada e idempotente. Rodar o mesmo job duas vezes para a mesma data deve dar o mesmo resultado, sem duplicar linhas. As próximas telas mostram o código; ele é ilustrativo, não executado aqui, e a sintaxe pode mudar conforme a documentação do produto na versão em uso.'
          ),
          sl(
            'Parte 1: parâmetros, segredos e leitura',
            'Esquema explícito evita que o Spark leia parte dos dados para adivinhar tipos (lento e instável: uma coluna pode ser lida como texto num dia e número no outro). O sal usado para pseudonimizar vem do ambiente (injetado pelo orquestrador ou por um gerenciador de segredos), nunca do código nem do repositório. Os valores <SEGREDO> e os caminhos abaixo são placeholders.',
            `import os, sys
from pyspark.sql import SparkSession, functions as F, types as T

data_ref = sys.argv[1]                          # ex.: 2025-01-01 (parâmetro, não fixo no código)
sal = os.environ["SAL_PSEUDONIMIZACAO"]         # <SEGREDO> injetado no ambiente
entrada = "armazenamento://lago/bruto/pedidos/"
saida = "armazenamento://lago/curado/pedidos_diarios/"

spark = (SparkSession.builder.appName("pedidos-diarios")
         .config("spark.sql.sources.partitionOverwriteMode", "dynamic")  # sobrescreve só as partições gravadas
         .getOrCreate())

esquema = T.StructType([
    T.StructField("id_pedido", T.LongType(), False),
    T.StructField("id_cliente", T.StringType(), False),
    T.StructField("valor", T.DecimalType(10, 2), True),
    T.StructField("dt", T.StringType(), False),
])
pedidos = spark.read.schema(esquema).parquet(entrada)`
          ),
          sl(
            'Parte 2: transformação e agregação',
            'Filtra pela data de referência (poda de partições), descarta valores inválidos, troca o identificador real por um pseudônimo e agrega. O hash com sal (sha2 sobre id + sal) é PSEUDONIMIZAÇÃO: permite juntar tabelas pelo pseudônimo, mas não é anonimização, pois quem tiver o sal e a lista de ids consegue refazer o vínculo. A coluna id_cliente real não é gravada na saída (minimização).',
            `limpos = (pedidos
          .filter(F.col("dt") == data_ref)
          .filter(F.col("valor").isNotNull() & (F.col("valor") > 0)))

com_pseudo = limpos.withColumn(
    "id_cliente_pseudo",
    F.sha2(F.concat(F.col("id_cliente"), F.lit(sal)), 256)
).drop("id_cliente")

diario = (com_pseudo
          .groupBy("dt", "id_cliente_pseudo")
          .agg(F.count("*").alias("qtd_pedidos"),
               F.sum("valor").alias("total")))`
          ),
          sl(
            'Parte 3: escrita particionada e idempotente',
            'A escrita em modo overwrite com sobrescrita dinâmica de partições troca só o diretório dt gravado: reexecutar o job para a mesma data substitui o resultado, em vez de duplicá-lo. Ajustar o número de arquivos por partição (coalesce/repartition antes da escrita) evita small files. Nunca gravar direto sobre o diretório de entrada nem misturar leitura e escrita no mesmo caminho no mesmo job.',
            `(diario
   .repartition("dt")                      # evita muitos arquivos minúsculos por partição
   .write
   .mode("overwrite")                      # com partitionOverwriteMode=dynamic troca só dt=data_ref
   .partitionBy("dt")
   .parquet(saida))

spark.stop()
# log de operação: só contagens e a data, nunca linhas com dados pessoais`
          ),
          sl(
            'Checklist de boas práticas',
            'Antes de promover um job para produção, confira: parâmetros externos; esquema explícito; filtros e colunas cedo; sem UDF desnecessária; sem collect em dado grande; sem df.show com dados reais em ambiente compartilhado; segredos fora do código e do repositório (variável de ambiente ou gerenciador de segredos); pseudonimização com sal secreto (e a ressalva de que não é anonimização); saída sem as colunas pessoais que não são necessárias; escrita idempotente por partição; testes com dados fictícios pequenos; logs sem dados pessoais; permissões mínimas para a conta que executa o job; e um dono claro para o job e para a retenção dos dados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que o job lê os dados com esquema explícito em vez de deixar o Spark inferir?', 'a', [
          'Para evitar leitura extra e tipos inconsistentes entre execuções.',
          'Porque o Spark não consegue ler Parquet sem um esquema escrito à mão.',
          'Porque o esquema explícito criptografa as colunas durante a leitura.',
          'Porque, sem esquema, o Spark apaga as colunas que não reconhece.'
        ], 'Inferir custa leitura adicional e pode produzir tipos diferentes a cada dia. O Spark lê Parquet sem esquema manual, e o esquema não criptografa nem apaga colunas.'),
        mcq('q2', 'Onde deve ficar o sal usado para pseudonimizar o identificador do cliente?', 'c', [
          'Fixo no script, assim quem roda o job usa o mesmo valor sem esforço.',
          'Em um arquivo de configuração versionado junto do código no repositório.',
          'Fora do código: em variável de ambiente injetada ou em um gerenciador de segredos.',
          'Na saída do job, ao lado do pseudônimo, para facilitar a conferência.'
        ], 'O sal é um segredo: quem o tem consegue refazer os pseudônimos. Código e repositório são lidos por muita gente, e gravar o sal na saída anula a proteção.'),
        mcq('q3', 'O que a combinação mode("overwrite") com sobrescrita dinâmica de partições garante ao reexecutar o job para a mesma data?', 'c', [
          'As linhas novas são anexadas às antigas, dobrando os totais da data.',
          'As partições da tabela de saída são apagadas e só a nova permanece.',
          'A data reprocessada é substituída, sem duplicar nem apagar as outras.',
          'A reexecução falha com erro, porque o diretório de destino já existe.'
        ], 'Com a sobrescrita dinâmica só as partições presentes na escrita são trocadas, o que dá idempotência. Anexar duplicaria; sobrescrever tudo apagaria o histórico; a existência do diretório não causa erro nesse modo.'),
        fill('q4', 'Complete com a função usada no exemplo para calcular o hash de 256 bits do identificador com sal:', `F.___(F.concat(F.col("id_cliente"), F.lit(sal)), 256)`, ['sha2'], 'sha2 calcula o hash do texto concatenado; com sal secreto é pseudonimização, não anonimização.'),
        mcq('q5', 'O hash do id do cliente com sal torna os dados anônimos?', 'a', [
          'Não: é pseudonimização, e quem tem o sal e a lista de ids pode refazer o vínculo.',
          'Sim: um hash não pode ser calculado de novo e, por isso, ninguém reidentifica a pessoa.',
          'Sim, desde que o hash tenha 256 bits, pois isso impede qualquer reversão.',
          'Não, e por isso o hash não tem utilidade para proteger dados.'
        ], 'Pseudonimizar reduz risco, mas o vínculo pode ser refeito por quem tem sal e ids (ou por combinação com outros dados). O tamanho do hash não muda isso, e a técnica ainda é útil como camada de proteção.'),
        mcq('q6', 'Qual prática do checklist evita criar muitos arquivos minúsculos em cada partição de saída?', 'a', [
          'Ajustar o número de partições antes da escrita com repartition ou coalesce.',
          'Gravar uma linha por arquivo para facilitar a leitura em paralelo.',
          'Aumentar o número de colunas para que cada arquivo fique maior.',
          'Desligar o particionamento por data e gravar tudo em CSV.'
        ], 'Controlar quantas partições Spark escrevem reduz small files. Uma linha por arquivo é o próprio problema, mais colunas não resolvem e CSV perde as vantagens colunares.'),
        mcq('q7', 'O que registrar nos logs do job?', 'b', [
          'As primeiras linhas de cada tabela, para facilitar a depuração rápida.',
          'Contagens de linhas, data processada e tempos, sem linhas com dados pessoais.',
          'O valor do sal e das credenciais, para repetir a execução no futuro.',
          'Os CPFs rejeitados na limpeza, para auditoria interna do time.'
        ], 'Logs devem trazer métricas operacionais; dados pessoais e segredos em logs se espalham e duram. Linhas de exemplo, sal e CPFs rejeitados não deveriam ser registrados.'),
        fill('q8', 'Complete com o modo de escrita que, junto da sobrescrita dinâmica, troca só a partição gravada:', `diario.write.mode("___").partitionBy("dt").parquet(saida)`, ['overwrite'], 'No modo overwrite com partitionOverwriteMode dinâmico, apenas as partições presentes na escrita são substituídas.')
      ]
    },
    {
      id: 'bdi-26-streaming-tempo-e-janelas',
      title: 'Streaming: tempo e janelas',
      goal: 'Distinguir tempo do evento de tempo de processamento e agregar fluxos com janelas fixas, deslizantes e de sessão.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dados sem fim',
            'Um stream é um fluxo de eventos sem fim previsível: cliques, leituras de sensores, pagamentos. Em vez de esperar um arquivo completo, o sistema processa continuamente e produz resultados atualizados. Como o fluxo não termina, não dá para "somar tudo": é preciso agregar em recortes de tempo, as JANELAS. E aparece uma pergunta nova: de que tempo estamos falando?'
          ),
          sl(
            'Tempo do evento x tempo de processamento',
            'Tempo do evento (event time): quando o fato aconteceu, registrado no próprio evento (a hora do clique no aparelho). Tempo de processamento (processing time): quando o sistema recebeu e processou o evento. Os dois diferem por causa de rede lenta, aparelho offline, filas e reprocessamento. Um evento das 10h00 pode chegar às 10h07. Se você agrupar por tempo de processamento, o resultado depende da velocidade da rede naquele dia; para responder "quantos cliques houve entre 10h e 10h10", o tempo correto é o do evento.'
          ),
          sl(
            'Três tipos de janela',
            'TUMBLING (fixa, sem sobreposição): intervalos consecutivos de tamanho fixo, como [0,10), [10,20); cada evento cai em UMA janela. SLIDING (deslizante): tamanho e passo (tamanho 10, passo 5): as janelas se sobrepõem e cada evento cai em várias (aqui, duas). Serve para médias móveis. SESSION (sessão): não tem tamanho fixo; agrupa eventos da mesma chave (usuário) separados por menos que um intervalo de inatividade; a sessão fecha quando o silêncio ultrapassa esse limite.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Os eventos são fictícios: cada um tem tempo do evento, tempo de chegada e usuário; o evento (9, 15, u3) chegou atrasado (aconteceu em 9 e chegou em 15). Compare as contagens por tempo do evento e por tempo de processamento, e veja a janela deslizante e as sessões.',
            `# Simulação didática em Python puro: tempo do evento x tempo de processamento, janelas de 10 s.
# (tempo_evento, tempo_chegada, usuario) -- dados fictícios
from collections import defaultdict
eventos = [(3, 4, "u1"), (8, 9, "u2"), (12, 13, "u1"), (9, 15, "u3"),   # u3 chegou atrasado
           (14, 16, "u2"), (21, 22, "u1"), (27, 28, "u2")]
def janela(t, tam=10):
    ini = (t // tam) * tam
    return (ini, ini + tam)
por_evento, por_proc = defaultdict(int), defaultdict(int)
for te, tc, u in eventos:
    por_evento[janela(te)] += 1
    por_proc[janela(tc)] += 1
print("por tempo do evento       :", dict(sorted(por_evento.items())))
print("por tempo de processamento:", dict(sorted(por_proc.items())))

# janela deslizante: tamanho 10, passo 5 -> cada evento cai em 2 janelas
desliz = defaultdict(int)
for te, tc, u in eventos:
    ult = (te // 5) * 5
    for ini in (ult, ult - 5):
        if ini >= 0 and ini <= te < ini + 10:
            desliz[(ini, ini + 10)] += 1
print("deslizante 10/5           :", dict(sorted(desliz.items())))

# janela de sessão: fecha após 6 s sem eventos do mesmo usuário
sess = defaultdict(list)
for te, tc, u in sorted(eventos):
    sess[u].append(te)
for u, ts in sorted(sess.items()):
    grupos, atual = [], [ts[0]]
    for t in ts[1:]:
        if t - atual[-1] <= 6:
            atual.append(t)
        else:
            grupos.append(atual)
            atual = [t]
    grupos.append(atual)
    print("sessoes de", u, ":", grupos)

# --- saída real (execução na máquina de autoria) ---
# por tempo do evento       : {(0, 10): 3, (10, 20): 2, (20, 30): 2}
# por tempo de processamento: {(0, 10): 2, (10, 20): 3, (20, 30): 2}
# deslizante 10/5           : {(0, 10): 3, (5, 15): 4, (10, 20): 2, (15, 25): 1, (20, 30): 2, (25, 35): 1}
# sessoes de u1 : [[3], [12], [21]]
# sessoes de u2 : [[8, 14], [27]]
# sessoes de u3 : [[9]]`
          ),
          sl(
            'Lendo o resultado',
            'Por tempo do evento: {0-10: 3, 10-20: 2, 20-30: 2}. Por tempo de processamento: {0-10: 2, 10-20: 3, 20-30: 2}. O evento atrasado (acontecido em 9) foi contado na janela 10-20 quando se usa o tempo de processamento: o resultado muda só porque o evento chegou atrasado. Na deslizante 10/5 cada evento aparece em duas janelas (o total é maior que 7). Nas sessões com limite de 6 s, u2 tem uma sessão com os eventos 8 e 14 (diferença 6, que não passa do limite) e outra com 27.'
          ),
          sl(
            'Escolhas de projeto e privacidade',
            'Como escolher: contagens por intervalo fixo (painel por minuto) usam tumbling; indicadores suavizados usam sliding; comportamento de usuário (uma visita ao site) usa session. Use tempo do evento sempre que o resultado deve refletir a realidade e não a infraestrutura; isso cria o problema dos dados atrasados, tratado na próxima lição com watermarks. Privacidade: sessões e janelas por usuário constroem perfis de comportamento; use identificadores pseudonimizados, janelas curtas, retenção mínima do estado e agregue o máximo possível antes de gravar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é o tempo do evento (event time)?', 'd', [
          'O momento em que o sistema de streaming terminou de processar o evento.',
          'O momento em que o evento foi gravado no disco do consumidor.',
          'O intervalo entre dois eventos consecutivos da mesma chave.',
          'O momento em que o fato aconteceu, registrado no próprio evento.'
        ], 'Event time é a hora do fato. O momento de processamento é outro conceito (processing time), e o intervalo entre eventos é a base das sessões.'),
        mcq('q2', 'Um celular fica offline e envia, às 10h07, um clique ocorrido às 10h02. Para contar cliques de 10h00 a 10h05, que tempo usar?', 'c', [
          'O tempo de processamento, que coloca o clique na janela de 10h05 a 10h10.',
          'Qualquer um dos dois, pois dão o mesmo resultado.',
          'O tempo do evento, que coloca o clique na janela de 10h00 a 10h05.',
          'O tempo de gravação no disco, pois é o único que não atrasa.'
        ], 'Para refletir quando o fato ocorreu, usa-se o tempo do evento. Os tempos diferem quando há atraso, como na saída da simulação, e o tempo de gravação também depende da infraestrutura.'),
        mcq('q3', 'Em janelas deslizantes de tamanho 10 e passo 5, em quantas janelas cai um evento comum?', 'a', [
          'Em duas janelas, porque elas se sobrepõem.',
          'Em uma única janela, como nas janelas fixas.',
          'Em dez janelas, uma para cada segundo do tamanho.',
          'Em zero janelas, pois a deslizante só guarda médias.'
        ], 'Com tamanho 10 e passo 5 há sobreposição de metade, e cada evento pertence a duas janelas. Em uma só é o caso do tumbling; dez e nenhuma não decorrem do tamanho e do passo.'),
        fill('q4', 'Complete com o tipo de janela que fecha quando há um intervalo de inatividade da mesma chave:', `# janela de ___: agrupa eventos do usuário até haver silêncio maior que o limite`, ['sessão', 'sessao', 'session'], 'Janelas de sessão têm tamanho variável e se fecham pela inatividade.'),
        mcq('q5', 'Na saída da simulação, por que a contagem da janela 10-20 foi 3 por tempo de processamento e 2 por tempo do evento?', 'c', [
          'Porque o Python contou um evento duas vezes por engano.',
          'Porque eventos do usuário u1 não são contados no tempo do evento.',
          'Porque o evento atrasado (9) chegou em 15, na janela 10-20.',
          'Porque a janela 10-20 é maior que as outras na simulação.'
        ], 'O evento (9, 15, u3) tem tempo de evento 9 e chegada 15; por isso as contagens trocam entre as janelas 0-10 e 10-20. Não houve contagem dupla, nem regra por usuário, nem janelas de tamanhos diferentes.'),
        mcq('q6', 'Qual caso é o mais adequado para janela tumbling?', 'a', [
          'Um painel que mostra o total de pedidos por minuto.',
          'Uma média móvel suavizada dos últimos 10 minutos, atualizada a cada 1 minuto.',
          'O agrupamento das ações de um usuário em uma visita ao site.',
          'A detecção de eventos que chegaram atrasados.'
        ], 'Totais por intervalo fixo sem sobreposição são tumbling. Média móvel é sliding, visita de usuário é sessão, e atraso é tema de watermark.'),
        mcq('q7', 'Qual cuidado de privacidade se aplica a janelas de sessão por usuário?', 'd', [
          'Guardar o CPF em cada evento para que a sessão seja identificada sem erro.',
          'Manter o estado de cada sessão por tempo indeterminado, para análises futuras.',
          'Gravar cada evento bruto com IP e nome em uma tabela de uso geral.',
          'Usar identificador pseudonimizado, pouco estado e agregação antes de gravar.'
        ], 'Sessões formam perfis de comportamento; minimizar identificação e retenção reduz risco. CPF, retenção indefinida e eventos brutos abertos vão no sentido contrário.'),
        fill('q8', 'Complete: janelas fixas, consecutivas e sem sobreposição, onde cada evento cai em uma só janela, são chamadas em inglês de ___.', `# tamanho 10 -> janelas [0,10), [10,20), [20,30): janelas ___`, ['tumbling'], 'Janelas tumbling são fixas e sem sobreposição.')
      ]
    },
    {
      id: 'bdi-27-watermarks-e-dados-atrasados',
      title: 'Watermarks e dados atrasados',
      goal: 'Entender como o watermark estima até quando esperar por eventos atrasados, quando uma janela pode ser fechada e o que fazer com o que chega tarde demais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O dilema da espera',
            'Com tempo do evento, um evento pode chegar muito depois de acontecer. Então, quando fechar a janela das 10h00 às 10h10? Fechar cedo demais perde eventos atrasados e o resultado fica errado. Esperar para sempre mantém a janela (e seu estado na memória) aberta indefinidamente e o resultado nunca sai. É preciso uma regra que diga: "daqui em diante, considero que eventos mais antigos que X não vão mais chegar". Essa regra é o watermark.'
          ),
          sl(
            'O que é o watermark',
            'Watermark é uma estimativa de progresso do tempo do evento: a afirmação "não espero mais eventos com tempo de evento menor que W". Uma definição comum: W = (maior tempo de evento visto até agora) menos um ATRASO TOLERADO. Quando W ultrapassa o fim de uma janela, a janela é fechada e seu resultado é emitido; eventos que chegarem depois para essa janela são DESCARTADOS (ou tratados à parte). O atraso tolerado é uma troca: grande = resultados mais completos, porém mais lentos e com mais estado na memória; pequeno = resultados rápidos, porém com mais descarte.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Janelas de 10 unidades, atraso tolerado 5. Os tempos de evento chegam na ordem 1, 4, 8, 12, 6, 15, 9, 22, 2. Acompanhe: o evento 6 chega tarde, mas ainda dentro da tolerância (o watermark ainda era 7, menor que o fim da janela 0-10), então é contado. Quando chega 15 o watermark vai a 10 e fecha a janela 0-10. Depois disso, os eventos 9 e 2 são descartados.',
            `# Simulação didática em Python puro: watermark = maior tempo de evento visto - atraso tolerado.
ATRASO = 5
janelas = {}          # (ini, fim) -> contagem das abertas
fechadas = {}
watermark = 0
chegadas = [1, 4, 8, 12, 6, 15, 9, 22, 2]     # tempos de evento, na ordem de chegada
for te in chegadas:
    ini = (te // 10) * 10
    if (ini, ini + 10) in fechadas:
        print("evento", te, "DESCARTADO (janela", (ini, ini + 10), "ja fechada)")
        continue
    janelas[(ini, ini + 10)] = janelas.get((ini, ini + 10), 0) + 1
    watermark = max(watermark, te - ATRASO)
    for j in sorted(list(janelas)):
        if j[1] <= watermark:
            fechadas[j] = janelas.pop(j)
            print("evento", te, "-> watermark", watermark, "fecha janela", j, "com", fechadas[j])
print("abertas:", janelas)
print("fechadas:", fechadas)

# --- saída real (execução na máquina de autoria) ---
# evento 15 -> watermark 10 fecha janela (0, 10) com 4
# evento 9 DESCARTADO (janela (0, 10) ja fechada)
# evento 2 DESCARTADO (janela (0, 10) ja fechada)
# abertas: {(10, 20): 2, (20, 30): 1}
# fechadas: {(0, 10): 4}`
          ),
          sl(
            'Lendo as contas',
            'Evento 12: watermark = 12 - 5 = 7, janela 0-10 ainda aberta (fim 10 > 7). Evento 6: aceito, janela 0-10 passa a 4 eventos (1, 4, 8 e 6). Evento 15: watermark = 15 - 5 = 10, e como o fim da janela (10) não é maior que o watermark, ela fecha com 4. O watermark nunca recua: usa-se o máximo entre o anterior e o novo. O evento 22 leva o watermark a 17, mas a janela 10-20 só fecha quando o watermark chegar a 20; por isso ela continua aberta no final, com 2 eventos (12 e 15).'
          ),
          sl(
            'E os eventos descartados?',
            'Descartar em silêncio é um risco: a métrica fica subestimada sem que ninguém perceba. Boas práticas: contar e monitorar quantos eventos foram descartados por atraso; enviar os eventos tardios para uma área separada (fila de eventos tardios ou tabela de correção) e reprocessá-los em lote; ajustar o atraso tolerado olhando a distribuição real de atrasos, não um palpite; e, quando a exatidão é obrigatória, complementar o resultado de streaming com uma recontagem em lote (o resultado em streaming é o rápido, o lote é o definitivo). A recontagem em lote acaba atualizando o que o streaming descartou.'
          ),
          sl(
            'Ilustrativo e privacidade',
            'Em um motor de streaming real, o watermark é declarado na consulta. O exemplo é ilustrativo, não executado aqui, e a sintaxe muda conforme a documentação do produto na versão em uso. O watermark também ajuda a limitar o estado mantido: janelas já fechadas são removidas da memória, o que reduz o tempo em que dados por usuário ficam guardados (menos retenção, menos risco).',
            `eventos = (leitura_stream
    .withWatermark("tempo_evento", "5 minutes")      # tolera até 5 min de atraso
    .groupBy(F.window("tempo_evento", "10 minutes"), "tipo")
    .count())
# eventos mais atrasados que o watermark deixam de alterar janelas já fechadas`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que o watermark representa em um processamento de streaming?', 'b', [
          'O limite máximo de memória disponível para cada janela do streaming.',
          'Estimativa do avanço do tempo do evento, usada para fechar janelas.',
          'A data de expiração dos dados pessoais mantidos pelo sistema.',
          'O número de eventos já processados desde o início do fluxo.'
        ], 'O watermark indica "não espero eventos mais velhos que W", permitindo fechar janelas. Memória, expiração de dados e contagem de eventos são outros assuntos.'),
        mcq('q2', 'Com atraso tolerado 5, o maior tempo de evento visto é 15. Qual é o watermark?', 'c', [
          '20, pois 15 mais 5.',
          '15, pois o watermark acompanha o maior tempo visto.',
          '10, pois 15 menos 5.',
          '5, pois o watermark é o próprio atraso tolerado.'
        ], 'Watermark = maior tempo de evento visto menos o atraso tolerado, isto é, 15 - 5 = 10. Somar o atraso ou usar só o atraso não segue a definição.'),
        mcq('q3', 'Na simulação, por que o evento 6 foi contado mesmo chegando depois do 12?', 'c', [
          'Porque o evento 6 tem prioridade por ser menor que 12.',
          'Porque o Python ignora a ordem de chegada e ordena os eventos antes.',
          'Porque o watermark ainda era 7, menor que o fim da janela 0-10.',
          'Porque eventos atrasados são aceitos até o fim do programa.'
        ], 'A janela 0-10 só fecha quando o watermark chega a 10; no evento 6 ele valia 7. Não há prioridade por valor, ordenação prévia nem aceitação ilimitada de atrasados.'),
        fill('q4', 'Complete com o termo da fórmula do watermark: maior tempo de evento visto menos o atraso ___.', `# watermark = maior tempo de evento visto - atraso ___   (quanto estamos dispostos a esperar)`, ['tolerado'], 'O atraso tolerado define quanto tempo de evento esperamos por dados atrasados.'),
        mcq('q5', 'Aumentar bastante o atraso tolerado tem qual efeito principal?', 'a', [
          'Resultados mais completos, porém mais lentos e com mais estado na memória.',
          'Resultados mais rápidos, pois o motor deixa de checar eventos novos.',
          'Mais descarte de eventos, já que o motor passa a rejeitar os atrasados.',
          'Efeito só em janelas de sessão, pois o atraso não vale para as demais.'
        ], 'Esperar mais captura mais atrasados, mas adia o fechamento e retém estado. O efeito é oposto ao de rapidez e de descarte, e vale para qualquer janela por tempo de evento.'),
        mcq('q6', 'Os eventos 9 e 2 foram descartados na simulação. Qual a prática recomendada para eventos tardios assim?', 'c', [
          'Ignorá-los em silêncio, pois é o comportamento normal do sistema.',
          'Reabrir a janela fechada e emitir o resultado de novo a cada atraso.',
          'Contá-los e enviá-los a uma área à parte para reprocessar em lote.',
          'Aumentar o atraso tolerado até que o descarte chegue a zero.'
        ], 'Descartes devem ser medidos e tratados à parte, com recontagem em lote quando a exatidão importa. Ignorar esconde o erro, reabrir janelas quebra a promessa do watermark e crescer o atraso sem limite impede o resultado.'),
        mcq('q7', 'Qual benefício de privacidade o watermark traz ao limitar o estado?', 'c', [
          'Ele anonimiza automaticamente os dados dos eventos descartados.',
          'Ele criptografa o estado de cada janela com uma chave por usuário.',
          'Janelas fechadas saem da memória e reduzem a retenção por usuário.',
          'Ele impede que qualquer evento contenha dado pessoal.'
        ], 'Fechar janelas libera estado e reduz retenção. O watermark não anonimiza, não criptografa por conta própria e não filtra conteúdo dos eventos.'),
        fill('q8', 'Complete com o que acontece, na simulação, com um evento que chega depois que a janela fechou:', `# chegou depois do fechamento da janela -> é ___ (ou desviado para tratamento à parte)`, ['descartado', 'descartada', 'descartar'], 'Eventos que chegam depois do fechamento são descartados ou desviados para tratamento à parte.')
      ]
    },
    {
      id: 'bdi-28-semanticas-de-entrega-e-idempotencia',
      title: 'Semânticas de entrega e idempotência',
      goal: 'Diferenciar at-most-once, at-least-once e exactly-once e usar idempotência e deduplicação por chave para obter resultados corretos mesmo com mensagens repetidas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Falhas acontecem no meio do caminho',
            'Um consumidor lê uma mensagem, processa e depois confirma o recebimento (commit/ack). Se ele cai entre processar e confirmar, o sistema não sabe se o trabalho foi feito. Duas decisões possíveis: reenviar (risco de repetir) ou não reenviar (risco de perder). Daí vêm as semânticas de entrega, que descrevem o que o sistema garante diante de falhas.'
          ),
          sl(
            'As três semânticas',
            'AT-MOST-ONCE (no máximo uma vez): a confirmação acontece ANTES do processamento; se cair no meio, a mensagem se perde, mas nunca é duplicada. AT-LEAST-ONCE (pelo menos uma vez): a confirmação acontece DEPOIS do processamento; se cair no meio, a mensagem é reenviada, então nada se perde mas pode haver duplicatas. EXACTLY-ONCE (exatamente uma vez): o EFEITO sobre o resultado acontece uma vez. Na prática costuma ser obtido combinando at-least-once com idempotência ou com gravação transacional de resultado e offset; as garantias reais dependem do sistema e da configuração, conforme a documentação do produto na versão em uso. Exatamente uma vez de ponta a ponta exige que também o destino colabore.'
          ),
          sl(
            'Idempotência e deduplicação por chave',
            'Uma operação é idempotente se aplicá-la várias vezes dá o mesmo resultado que aplicá-la uma vez. "Definir o saldo como 100" é idempotente; "somar 100 ao saldo" não é. Técnicas: (1) deduplicar por chave: guardar os identificadores já processados e ignorar repetidos; (2) upsert por chave primária: gravar "se existe, substitui; se não, insere", de modo que reaplicar não duplica. A chave precisa ser ESTÁVEL: um id de evento gerado na origem, e não um timestamp de chegada ou um número gerado no consumidor, que mudariam a cada reenvio.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. O consumidor processou pedido-2, caiu antes de confirmar e a mensagem foi reenviada (at-least-once). A soma ingênua conta a duplicata. A soma com deduplicação por id ignora a repetida. O upsert por chave mostra que reaplicar tudo duas vezes não muda o estado final.',
            `# Simulação didática: entrega at-least-once gera duplicata; idempotência por chave resolve.
mensagens = [("pedido-1", 100), ("pedido-2", 250), ("pedido-3", 80)]
# o consumidor processou pedido-2, caiu antes de confirmar, e a mensagem foi reenviada
entrega = [mensagens[0], mensagens[1], mensagens[1], mensagens[2]]

total_ingenuo = 0
for chave, valor in entrega:
    total_ingenuo += valor
print("soma ingenua (conta duplicata)   :", total_ingenuo)

vistos, total_idem = set(), 0
for chave, valor in entrega:
    if chave in vistos:
        print("ignorando repetida:", chave)
        continue
    vistos.add(chave)
    total_idem += valor
print("soma idempotente (dedupe por id) :", total_idem)

tabela = {}
for chave, valor in entrega + entrega:      # upsert: reaplicar produz o mesmo estado
    tabela[chave] = valor
print("estado apos reaplicar tudo 2 vezes:", tabela)

# --- saída real (execução na máquina de autoria) ---
# soma ingenua (conta duplicata)   : 680
# ignorando repetida: pedido-2
# soma idempotente (dedupe por id) : 430
# estado apos reaplicar tudo 2 vezes: {'pedido-1': 100, 'pedido-2': 250, 'pedido-3': 80}`
          ),
          sl(
            'Lendo o resultado e armadilhas',
            'Soma ingênua 680 (100 + 250 + 250 + 80) contra o valor correto 430. A deduplicação resolve, e o upsert dá o mesmo estado final mesmo reaplicando o lote inteiro duas vezes. Armadilhas: guardar para sempre todas as chaves vistas faz o conjunto crescer sem limite (use uma janela de retenção coerente com o prazo máximo de reenvio, ou um upsert no destino); deduplicar por conteúdo pode descartar dois pedidos legítimos idênticos; e somas e contadores acumulados (incrementar) não são idempotentes e precisam ser recalculados de forma determinística a partir dos dados.'
          ),
          sl(
            'Exemplo ilustrativo e privacidade',
            'O SQL abaixo (estilo SQLite; outros bancos têm sintaxe própria) aplica um upsert idempotente. Ilustrativo: parâmetros ligados com ?, nunca montando texto com valores. Privacidade: a tabela de chaves já vistas deve guardar identificadores opacos (o id do evento ou um hash), não nome, e-mail ou documento; e a retenção dessa tabela deve ser curta e justificada pela finalidade.',
            `INSERT INTO pedidos (id_evento, id_cliente_pseudo, valor)
VALUES (?, ?, ?)
ON CONFLICT (id_evento) DO UPDATE SET
  id_cliente_pseudo = excluded.id_cliente_pseudo,
  valor = excluded.valor;
-- reaplicar a mesma mensagem não cria linha nova: é idempotente`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um consumidor confirma a mensagem ANTES de processá-la e cai no meio do processamento. Qual semântica é essa?', 'a', [
          'At-most-once: a mensagem pode se perder, mas não se repete.',
          'At-least-once: a mensagem é reenviada e pode duplicar.',
          'Exactly-once: o efeito acontece uma única vez com certeza.',
          'É um erro de configuração: confirmar antes de processar é proibido pelos sistemas de mensagens.'
        ], 'Confirmar antes implica que, se cair, o sistema considera a mensagem entregue e ela se perde; é at-most-once. At-least-once confirma depois, e exactly-once exige mecanismos adicionais.'),
        mcq('q2', 'Qual semântica permite duplicatas, mas não perde mensagens?', 'd', [
          'At-most-once, pois só confirma depois de processar.',
          'Exactly-once, pois reenvia mensagens até que o consumidor reclame.',
          'Isso é impossível, pois duplicar é o mesmo que perder.',
          'At-least-once, pois a mensagem é reenviada quando a confirmação não chega.'
        ], 'At-least-once confirma depois do processamento; falhas geram reenvio, logo duplicatas. At-most-once é o oposto e exactly-once busca eliminar tanto perda quanto duplicata no efeito.'),
        mcq('q3', 'Qual das operações é idempotente?', 'd', [
          'Somar 100 ao saldo da conta.',
          'Anexar uma linha ao final de um arquivo de log.',
          'Incrementar um contador de acessos em uma unidade.',
          'Definir o saldo da conta como 100.'
        ], 'Definir um valor dá o mesmo resultado em qualquer número de repetições. Somar, anexar e incrementar mudam o estado a cada aplicação.'),
        fill('q4', 'Complete com o termo da operação que, a cada chave, substitui se existe e insere se não existe:', `-- INSERT ... ON CONFLICT DO UPDATE é um ___ (update + insert) por chave`, ['upsert'], 'Upsert por chave é uma forma comum de obter idempotência na gravação.'),
        mcq('q5', 'Por que a chave de deduplicação deve ser um id gerado na origem do evento?', 'a', [
          'Porque ela precisa ser a mesma em todos os reenvios do mesmo evento.',
          'Porque ids gerados na origem ocupam menos espaço em disco.',
          'Porque o consumidor não consegue gerar números aleatórios.',
          'Porque ids de origem são criptografados pelo sistema de mensagens.'
        ], 'Se a chave mudasse a cada entrega (um timestamp de chegada, por exemplo), o reenvio pareceria um evento novo e a duplicata passaria. Espaço, geração de números e criptografia não são o motivo.'),
        mcq('q6', 'Na simulação, a soma ingênua deu 680 e a idempotente 430. O que explica a diferença?', 'd', [
          'A deduplicação removeu 250 do pedido-1 por engano.',
          'A soma ingênua usa moeda diferente da soma idempotente.',
          'O Python arredonda valores grandes de modo diferente a cada soma.',
          'pedido-2 (250) foi entregue duas vezes e só a dedupe contou uma.'
        ], 'A diferença é 250, exatamente o pedido-2 repetido. Não houve remoção do pedido-1, mudança de moeda nem arredondamento.'),
        mcq('q7', 'Uma tabela guarda os ids já processados para deduplicar. Qual cuidado de privacidade e de operação se aplica a ela?', 'd', [
          'Guardar o CPF e o nome completo junto, para facilitar a conferência humana.',
          'Guardar por prazo indefinido, porque apagar chaves quebra a deduplicação.',
          'Não proteger a tabela, já que contém ids.',
          'Guardar só identificadores opacos e manter por um prazo limitado e justificado.'
        ], 'Ids opacos reduzem exposição e a retenção limitada evita crescimento ilimitado, alinhada ao prazo de reenvio. CPF e nome são dados pessoais desnecessários; retenção eterna e ausência de proteção não se justificam.'),
        fill('q8', 'Complete: uma operação que dá o mesmo resultado quando aplicada uma ou várias vezes é chamada de ___.', `# aplicar a mesma mensagem N vezes = aplicar 1 vez  ->  operação ___`, ['idempotente'], 'Operação idempotente é a que pode ser repetida sem mudar o resultado, base da recuperação segura de falhas.')
      ]
    },
    {
      id: 'bdi-29-kafka-topicos-particoes-offsets',
      title: 'Kafka: tópicos, partições e offsets',
      goal: 'Entender o log append-only particionado, a ordem apenas dentro da partição, o papel dos offsets e dos consumer groups, simulando um log em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O log como estrutura central',
            'O Kafka é uma plataforma de eventos baseada em um LOG distribuído: uma sequência de registros em que novos eventos são sempre ANEXADOS ao final (append-only) e nunca alterados no meio. Cada registro ganha um número sequencial, o OFFSET. Produtores escrevem no log; consumidores leem a partir do offset que quiserem; o log é RETIDO por um período ou tamanho configurado, independentemente de ter sido lido. Detalhes e nomes mudam conforme a documentação do produto na versão em uso; o modelo conceitual é estável.'
          ),
          sl(
            'Tópicos, partições e chave',
            'Um TÓPICO é um fluxo nomeado de eventos (por exemplo, pedidos). Para escalar, o tópico é dividido em PARTIÇÕES, cada uma um log independente, que pode ficar em máquinas diferentes. Cada partição tem sua própria numeração de offsets. Ao produzir, a CHAVE do evento define a partição (hash da chave mod número de partições): eventos com a mesma chave caem na mesma partição. Consequência importante: a ORDEM só é garantida DENTRO de uma partição; entre partições não há ordem global.'
          ),
          sl(
            'Simulação do log (executada)',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Um tópico com 3 partições; cada produção devolve (partição, offset). Note que todos os eventos da mesma chave caem na mesma partição, com offsets crescentes. Em seguida, três consumidores de um mesmo grupo leem uma partição cada, o grupo guarda o offset por partição, e um replay volta o offset ao início. (Os números das partições dependem do hash usado na simulação; no Kafka real o algoritmo é outro.)',
            `# Simulação didática em Python puro de um log particionado (a ideia do Kafka, muito simplificada).
import zlib
class Topico:
    def __init__(self, n):
        self.particoes = [[] for _ in range(n)]
    def produzir(self, chave, valor):
        p = zlib.crc32(chave.encode()) % len(self.particoes)
        self.particoes[p].append((chave, valor))     # só anexa no fim (append-only)
        return p, len(self.particoes[p]) - 1          # (particao, offset)

t = Topico(3)
for chave, valor in [("cli-1", "a"), ("cli-2", "b"), ("cli-1", "c"), ("cli-4", "d"), ("cli-1", "e"), ("cli-2", "f")]:
    print(chave, valor, "-> (particao, offset) =", t.produzir(chave, valor))

offsets = {0: 0, 1: 0, 2: 0}      # o grupo guarda um offset por partição
def ler(p, max_msgs):
    ini = offsets[p]
    lote = t.particoes[p][ini:ini + max_msgs]
    offsets[p] = ini + len(lote)       # "commit" do offset
    return lote
print("consumidor A (particao 2):", ler(2, 2))
print("consumidor B (particao 1):", ler(1, 2))
print("consumidor C (particao 0):", ler(0, 2))
print("offsets do grupo:", offsets)
offsets = {0: 0, 1: 0, 2: 0}                 # replay: voltar o offset ao início
print("replay da particao 2:", ler(2, 10))

# --- saída real (execução na máquina de autoria) ---
# cli-1 a -> (particao, offset) = (2, 0)
# cli-2 b -> (particao, offset) = (1, 0)
# cli-1 c -> (particao, offset) = (2, 1)
# cli-4 d -> (particao, offset) = (0, 0)
# cli-1 e -> (particao, offset) = (2, 2)
# cli-2 f -> (particao, offset) = (1, 1)
# consumidor A (particao 2): [('cli-1', 'a'), ('cli-1', 'c')]
# consumidor B (particao 1): [('cli-2', 'b'), ('cli-2', 'f')]
# consumidor C (particao 0): [('cli-4', 'd')]
# offsets do grupo: {0: 1, 1: 2, 2: 2}
# replay da particao 2: [('cli-1', 'a'), ('cli-1', 'c'), ('cli-1', 'e')]`
          ),
          sl(
            'Consumer groups',
            'Um GRUPO DE CONSUMIDORES divide o trabalho: cada partição é lida por NO MÁXIMO um consumidor do grupo ao mesmo tempo. Com 3 partições e 3 consumidores, cada um cuida de uma; com 3 partições e 5 consumidores, 2 ficam ociosos (o número de partições limita o paralelismo do grupo). Grupos diferentes são independentes: cada grupo mantém os próprios offsets, e todos recebem todos os eventos. O offset confirmado (commit) é o ponto de retomada: se um consumidor cai, outro assume a partição a partir do último offset confirmado, o que reabre a discussão de at-least-once e idempotência da lição anterior.'
          ),
          sl(
            'Kafka real (ilustrativo)',
            'Ilustrativo, não executado aqui; comandos e bibliotecas mudam conforme a versão. O comando cria um tópico com 3 partições; o pseudocódigo do produtor usa a chave para manter a ordem por cliente. Endereços, usuários e senhas são placeholders: em produção use TLS (criptografia em trânsito), autenticação e permissões por tópico (ACLs), com segredos em gerenciador de segredos.',
            `# criar tópico (ilustrativo)
kafka-topics --create --topic pedidos --partitions 3 --replication-factor 3 \\
  --bootstrap-server <BROKER>:9093 --command-config <ARQUIVO_COM_SEGREDOS_FORA_DO_REPOSITORIO>

# pseudocódigo de produtor (chave = id pseudonimizado do cliente)
produtor.enviar(topico="pedidos",
                chave=id_cliente_pseudo,       # mesma chave -> mesma partição -> ordem preservada
                valor=json({"id_evento": "evt-001", "valor": 100}))`
          ),
          sl(
            'Privacidade em um log retido',
            'O log guarda eventos por dias ou meses, o que é ótimo para replay e problemático para dados pessoais. Cuidados: minimização (não coloque no evento o que o consumidor não precisa; use id pseudonimizado); retenção curta e justificada; ACLs mínimas por tópico; criptografia em trânsito e em repouso; e atenção ao direito de eliminação: como o log é append-only, apagar um registro específico é difícil. Estratégias conceituais: não enviar dado pessoal direto; criptografar campos sensíveis com uma chave por titular e descartar a chave quando for preciso eliminar (a chamada eliminação criptográfica); e compactação de tópico por chave, conforme a documentação do produto. Esta é uma visão geral e não substitui orientação jurídica sobre a LGPD.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um offset em uma partição?', 'b', [
          'O identificador do consumidor que leu o registro por último.',
          'O número sequencial de um registro dentro daquela partição.',
          'O tamanho em bytes da partição inteira.',
          'A data em que a partição foi criada no cluster.'
        ], 'Offset é a posição sequencial do registro na partição, e cada partição tem a sua. Consumidor, tamanho e data de criação são outras informações.'),
        mcq('q2', 'Em quais condições o Kafka garante a ordem dos eventos?', 'b', [
          'Entre as partições do tópico, pela hora de chegada ao cluster.',
          'Dentro de uma mesma partição, mas não entre partições diferentes.',
          'Dentro de um mesmo grupo de consumidores, mesmo entre partições.',
          'Não há garantia de ordem: eventos podem ser reordenados a qualquer momento.'
        ], 'A ordem vale na partição, que é um log sequencial; entre partições não há ordem global. Grupos de consumidores não impõem ordem entre partições.'),
        mcq('q3', 'Um tópico tem 3 partições e um grupo tem 5 consumidores. O que acontece?', 'a', [
          'Três consumidores ficam com uma partição cada e dois ficam ociosos.',
          'Os cinco leem partes iguais de cada partição ao mesmo tempo.',
          'O Kafka cria duas partições novas automaticamente para ocupar os dois restantes.',
          'O grupo falha e nenhum consumidor consegue ler.'
        ], 'Cada partição é lida por no máximo um consumidor do grupo; o número de partições limita o paralelismo. Não há criação automática de partições nem falha do grupo.'),
        fill('q4', 'Complete com o nome do número sequencial de um registro em uma partição:', `# cada registro tem um ___ crescente dentro da partição (0, 1, 2, ...)`, ['offset'], 'O offset identifica a posição do registro e é usado para retomar a leitura.'),
        mcq('q5', 'Na simulação, os eventos da chave cli-1 caíram sempre na partição 2, com offsets 0, 1, 2. Por quê?', 'b', [
          'Porque a partição 2 é a única que aceita escrita.',
          'Porque a chave define a partição de destino.',
          'Porque o Python escolhe a partição pela ordem alfabética dos valores.',
          'Porque cada consumidor escolhe a partição que quer ler.'
        ], 'O hash da chave define a partição de destino, e a mesma chave mantém a ordem na mesma partição. As demais partições aceitam escrita, o valor não influencia e consumidores só escolhem o que ler, não onde escrever.'),
        mcq('q6', 'Qual a diferença entre um grupo de consumidores e dois grupos diferentes lendo o mesmo tópico?', 'a', [
          'O grupo divide as partições; grupos diferentes recebem todos os eventos.',
          'Os dois grupos dividem os eventos entre si, de modo que cada evento é lido por um só grupo.',
          'Grupos diferentes compartilham o mesmo offset, para não reler eventos.',
          'Não há diferença: grupo é só um nome para identificar o consumidor.'
        ], 'O grupo divide o trabalho; grupos distintos são independentes e cada um vê todo o fluxo. Compartilhar offset ou dividir eventos entre grupos não é o comportamento.'),
        mcq('q7', 'O log retém eventos com dados pessoais por meses. Qual estratégia ajuda a atender um pedido de eliminação, já que o log é append-only?', 'd', [
          'Editar o registro no meio do log, trocando o valor pelo texto apagado.',
          'Reiniciar os brokers até que o registro desapareça do disco.',
          'Ignorar o pedido, pois logs de eventos não estão sujeitos a regras de proteção de dados.',
          'Criptografar por titular e descartar a chave, além de minimizar o evento.'
        ], 'Como o registro não pode ser editado, usa-se minimização, retenção curta e criptografia por titular com descarte da chave. Editar o meio do log não é o modelo, reiniciar não apaga dados e a legislação de dados se aplica a logs também (decisão jurídica cabe à organização).'),
        fill('q8', 'Complete com o termo da estrutura onde novos eventos só são anexados ao final e nunca alterados no meio:', `# estrutura append-only: o ___ de eventos`, ['log'], 'O log append-only é a estrutura central da plataforma de eventos.')
      ]
    },
    {
      id: 'bdi-30-mensageria-x-log-distribuido',
      title: 'Mensageria tradicional x log distribuído',
      goal: 'Comparar fila de mensagens tradicional com log retido e escolher o modelo conforme o caso de uso, incluindo replay.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dois modelos para mover eventos',
            'Sistemas de mensageria tradicionais (filas) e plataformas de log distribuído (como o Kafka) movem mensagens entre produtores e consumidores, mas com modelos diferentes. Entender a diferença evita escolher a ferramenta pelo nome. Esta lição compara os modelos conceituais; produtos específicos têm variações, conforme a documentação do produto na versão em uso.'
          ),
          sl(
            'Fila tradicional: a mensagem é uma tarefa',
            'Na fila, a mensagem é entregue a UM consumidor entre vários concorrentes (competing consumers) e, depois de confirmada, SAI da fila. Pense em uma fila de pedidos de envio de e-mail: cada pedido deve ser feito uma vez, por um trabalhador qualquer. Pontos fortes: distribuição simples de tarefas, confirmação por mensagem, bom para trabalho pontual. Limitações: depois de consumida, a mensagem some e não dá para reler; um segundo sistema interessado nos mesmos eventos exige outra fila e duplicação na origem.'
          ),
          sl(
            'Log retido: a mensagem é um fato',
            'No log, o evento é um FATO registrado, que permanece pelo período de retenção, independentemente de quem leu. Cada consumidor (ou grupo) guarda seu próprio offset; consumir apenas move o offset. Vários grupos leem o mesmo log de forma independente, e um grupo pode VOLTAR o offset e reler (replay) para reprocessar após um bug, recriar uma tabela ou alimentar um sistema novo. Em troca, a distribuição fina por mensagem é menos flexível (o paralelismo é limitado pelo número de partições) e há custo de armazenar a retenção.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Na fila, pop retira a mensagem; na lista que representa o log, ler só avança o offset de cada grupo. Observe que o grupo analytics consegue refazer a leitura (replay), e que o log continua com as três mensagens.',
            `# Simulação didática: fila tradicional (mensagem some ao consumir) x log retido (consumir só move o offset).
fila = ["m1", "m2", "m3"]
print("fila: consumidor 1 leu", fila.pop(0), "; consumidor 2 leu", fila.pop(0))
print("fila restante:", fila, "-> nao ha como reler m1")

log = ["m1", "m2", "m3"]
offsets = {"analytics": 0, "auditoria": 0}
def consumir(grupo, n):
    ini = offsets[grupo]
    lote = log[ini:ini + n]
    offsets[grupo] += len(lote)
    return lote
print("log: analytics leu", consumir("analytics", 3))
print("log: auditoria leu", consumir("auditoria", 1))
offsets["analytics"] = 0
print("log: analytics refez a leitura (replay)", consumir("analytics", 3))
print("log continua com:", log)

# --- saída real (execução na máquina de autoria) ---
# fila: consumidor 1 leu m1 ; consumidor 2 leu m2
# fila restante: ['m3'] -> nao ha como reler m1
# log: analytics leu ['m1', 'm2', 'm3']
# log: auditoria leu ['m1']
# log: analytics refez a leitura (replay) ['m1', 'm2', 'm3']
# log continua com: ['m1', 'm2', 'm3']`
          ),
          sl(
            'Como escolher',
            'Use fila quando: a mensagem é uma tarefa a executar uma vez (enviar e-mail, gerar um relatório), quando o consumidor só precisa do próximo item e não de histórico. Use log quando: vários sistemas independentes precisam dos mesmos eventos; é preciso reprocessar o passado; a ordem por chave importa; ou o fluxo alimenta um lago de dados. Na prática muitos sistemas usam os dois. Cuidado com a ideia errada de que o log "substitui o banco": ele registra a sequência de eventos, mas consultar o estado atual por chave é trabalho de uma tabela derivada.'
          ),
          sl(
            'Privacidade e retenção',
            'A retenção, que dá o poder do replay, também aumenta a exposição: dados pessoais ficam disponíveis por mais tempo e para mais consumidores. Defina retenção curta e justificada pela finalidade; limite quem pode ler cada tópico; envie ao log identificadores pseudonimizados e só os campos necessários; criptografe em trânsito e em repouso. Já na fila, a mensagem some depois de consumida, o que reduz retenção, mas mensagens com falha (fila de mensagens mortas) podem ficar acumulando dados pessoais e precisam do mesmo cuidado e de prazo de limpeza.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que acontece com uma mensagem de fila tradicional depois que o consumidor a confirma?', 'd', [
          'Ela permanece na fila durante o período de retenção, para replay.',
          'Ela é copiada para os outros consumidores da fila.',
          'Ela volta ao início da fila para ser consumida novamente.',
          'Ela é removida da fila e não pode ser relida por outro consumidor.'
        ], 'Na fila a confirmação retira a mensagem. A permanência para replay e a entrega a todos os consumidores são características do log com grupos independentes.'),
        mcq('q2', 'Em um log distribuído, o que significa consumir uma mensagem?', 'b', [
          'Ler o registro e apagá-lo da partição para liberar espaço.',
          'Ler o registro e avançar o offset do grupo, sem remover o registro do log.',
          'Mover o registro para outro tópico reservado para mensagens lidas.',
          'Gerar uma cópia do registro e entregá-la a os grupos.'
        ], 'O log é retido; consumir só movimenta o offset do grupo. Apagar ao ler é o comportamento da fila, e não há movimentação nem cópia para todos os grupos.'),
        mcq('q3', 'Um serviço novo precisa processar os eventos dos últimos 7 dias, para criar uma tabela. Qual modelo atende melhor?', 'c', [
          'Fila tradicional, pois as mensagens antigas voltam à fila quando entra um consumidor novo.',
          'Fila tradicional, desde que o consumidor novo peça ao produtor para reenviar os eventos.',
          'Log retido, no qual o novo grupo lê desde o offset inicial (replay).',
          'Isso não é possível, pois eventos antigos expiram.'
        ], 'O log retém os eventos e permite que um novo grupo comece do início. Mensagens de fila já confirmadas se foram; pedir reenvio à origem não é replay; e a retenção do log existe justamente para isso.'),
        fill('q4', 'Complete com o nome da operação de voltar o offset para reler eventos já processados:', `# voltar o offset do grupo ao início para reler o log = ___`, ['replay'], 'Replay é reler eventos retidos, voltando o offset.'),
        mcq('q5', 'Qual caso é mais adequado para uma fila tradicional?', 'c', [
          'Alimentar quatro sistemas diferentes com a mesma sequência de eventos de pedidos.',
          'Recriar uma tabela de saldos a partir de o histórico de transações.',
          'Distribuir tarefas de envio de e-mail entre trabalhadores, cada uma feita uma vez.',
          'Manter registro ordenado dos fatos para auditoria por meses.'
        ], 'Tarefas pontuais com consumidores concorrentes combinam com fila. Vários consumidores dos mesmos fatos, reconstrução de histórico e auditoria combinam com log retido.'),
        mcq('q6', 'Na simulação, o que mostra que o log suporta consumidores independentes?', 'b', [
          'A fila ficou vazia depois que os dois grupos consumiram.',
          'Cada grupo avançou o próprio offset e o log seguiu intacto.',
          'O grupo auditoria apagou as mensagens que leu.',
          'Os dois grupos precisaram dividir as mesmas três mensagens entre si.'
        ], 'Cada grupo avançou seu próprio offset e o log manteve as três mensagens. Esvaziar a fila, apagar ao ler e dividir mensagens são comportamentos da fila.'),
        mcq('q7', 'Qual cuidado de privacidade é mais específico de logs com longa retenção?', 'b', [
          'Não há cuidado especial: dados em log são anônimos por serem sequenciais.',
          'Definir retenção curta e restringir quem lê cada tópico.',
          'Enviar os dados pessoais completos de cada cliente para que os consumidores validem.',
          'Armazenar o log em um diretório de acesso público para facilitar auditoria.'
        ], 'Quanto maior a retenção e o número de leitores, maior a exposição; por isso retenção mínima, ACLs e minimização. Dados sequenciais não são anônimos, e enviar dados completos ou abrir acesso público agravam o risco.'),
        fill('q8', 'Complete com o modelo em que a mensagem é um fato retido e cada consumidor guarda o seu offset:', `# fila: a mensagem some ao ser consumida
# ___ distribuído: o evento permanece e o consumo só move o offset`, ['log'], 'No log distribuído os eventos são retidos e o consumo só move o offset.')
      ]
    },
    {
      id: 'bdi-31-structured-streaming-e-flink',
      title: 'Structured Streaming e Flink: modelo, estado e checkpoints',
      goal: 'Entender o modelo de programação de stream como tabela sem fim, o estado mantido pelo motor e o papel dos checkpoints na recuperação após falhas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O fluxo como uma tabela que não para de crescer',
            'Motores de stream modernos oferecem uma ideia simples: um stream é como uma tabela à qual novas linhas são acrescentadas sem parar. Você escreve a consulta como se fosse sobre uma tabela comum (filtrar, agrupar, juntar) e o motor a executa de forma incremental, atualizando o resultado conforme chegam linhas. É o modelo do Spark Structured Streaming. O Flink segue um modelo nativo de fluxo, que processa evento a evento, e expõe operadores sobre fluxos com estado. Dois jeitos de executar: em micro-lotes (pequenos lotes frequentes) e evento a evento; os dois cabem no mesmo modelo de programação.'
          ),
          sl(
            'Estado: a memória do processamento',
            'Contar eventos por usuário em uma janela exige LEMBRAR a contagem entre eventos. Essa memória é o ESTADO (state): contadores, janelas abertas, o conjunto de chaves já vistas para deduplicar. O estado fica no motor, particionado por chave: cada tarefa cuida do estado das suas chaves. Problemas típicos: o estado cresce sem limite (por exemplo, chaves que nunca expiram) e passa a estourar memória e disco. Defesas: janelas e watermarks (que descartam estado velho), tempo de vida (TTL) para chaves e monitoramento do tamanho do estado. Estado contém dados por pessoa, então vale tudo o que se aprendeu sobre retenção mínima.'
          ),
          sl(
            'Checkpoints: como sobreviver a falhas',
            'Uma aplicação de stream roda por dias; falhas vão acontecer. CHECKPOINT é um instantâneo periódico do estado e da posição de leitura (offsets), gravado em armazenamento durável. Se algo falha, o motor reinicia e RETOMA do último checkpoint: restaura o estado e volta a ler da posição guardada. Eventos processados depois do checkpoint e antes da falha são reprocessados, o que dá at-least-once por padrão; resultados corretos exigem um destino idempotente ou transacional (lição 28). O diretório de checkpoint deve ser tratado como dado sensível, pois contém estado, e precisa de acesso restrito e de criptografia em repouso.'
          ),
          sl(
            'Exemplo ilustrativo: Structured Streaming',
            'Ilustrativo, não executado aqui; a sintaxe e as opções mudam conforme a documentação do produto na versão em uso. Lê eventos de um tópico, aplica watermark e janela, conta por tipo e grava com um local de checkpoint. Endereços e credenciais são placeholders; o formato do valor do evento e o esquema são fictícios.',
            `from pyspark.sql import functions as F

bruto = (spark.readStream.format("kafka")
         .option("kafka.bootstrap.servers", "<BROKER>:9093")
         .option("subscribe", "pedidos")
         .load())

eventos = (bruto
    .select(F.from_json(F.col("value").cast("string"), esquema).alias("e"))
    .select("e.*"))

contagem = (eventos
    .withWatermark("tempo_evento", "5 minutes")
    .groupBy(F.window("tempo_evento", "10 minutes"), "tipo")
    .count())

consulta = (contagem.writeStream
    .outputMode("update")
    .option("checkpointLocation", "armazenamento://checkpoints/pedidos-contagem/")
    .format("console")        # no uso real: um destino idempotente
    .start())`
          ),
          sl(
            'Flink: o mesmo conceito, outro modelo de execução',
            'No Flink, o programa descreve um fluxo de dados (DataStream) com operadores; cada operador pode ter estado por chave (keyed state) que o motor gerencia, e checkpoints periódicos salvam o estado e as posições. As ideias são as mesmas de antes: tempo do evento, watermarks, janelas, estado e checkpoint. Em ambos os motores, trocar o código do job exige cuidado com a compatibilidade do estado salvo (o formato do estado e do checkpoint fica preso ao programa), o que deve ser planejado, conforme a documentação do produto na versão em uso.'
          ),
          sl(
            'Boas práticas de operação',
            'Escolha chaves bem distribuídas (skew também existe em stream); limite o estado com watermark e TTL; nomeie e isole o local de checkpoint por consulta; teste a recuperação derrubando o job de propósito em ambiente de teste; monitore atraso (quanto o processamento está atrás do fluxo), tamanho do estado e eventos descartados; mantenha o destino idempotente; e não grave dados pessoais em logs nem em consoles de produção. O destino "console" do exemplo é só para estudo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a ideia central do modelo de programação do Structured Streaming?', 'a', [
          'Tratar o fluxo como uma tabela que não para de crescer.',
          'Exigir que os eventos sejam gravados em arquivos antes de qualquer consulta.',
          'Obrigar o programador a escrever laços que tratam cada evento manualmente.',
          'Descartar o estado a cada micro-lote para economizar memória.'
        ], 'O modelo permite escrever consultas declarativas que o motor executa de forma incremental. Gravar antes em arquivos, laços manuais e descartar o estado a cada lote não descrevem o modelo.'),
        mcq('q2', 'O que é o estado (state) em um processamento de stream?', 'b', [
          'O código do programa salvo em armazenamento durável.',
          'O que o motor lembra entre eventos, como contadores.',
          'A lista de usuários autorizados a consultar o resultado.',
          'O conjunto de logs de erro gerados pelo motor.'
        ], 'Estado é o que o motor precisa lembrar entre eventos (contagens, janelas, chaves vistas). Código, permissões e logs de erro são outras coisas.'),
        mcq('q3', 'O que o checkpoint guarda?', 'c', [
          'Os resultados finais já enviados ao destino.',
          'Uma cópia integral de os eventos recebidos desde o início.',
          'Um instantâneo do estado e das posições de leitura.',
          'A lista de máquinas do cluster com seus endereços IP.'
        ], 'O checkpoint permite retomar de onde parou com estado e offsets. Não é um arquivo de resultados finais, nem cópia de todos os eventos, nem inventário de máquinas.'),
        fill('q4', 'Complete com a opção que define onde o checkpoint é gravado no exemplo:', `.option("___", "armazenamento://checkpoints/pedidos-contagem/")`, ['checkpointLocation'], 'checkpointLocation indica o diretório durável de checkpoint da consulta.'),
        mcq('q5', 'Depois de uma falha, o job é reiniciado a partir do último checkpoint. O que isso implica para o destino?', 'b', [
          'Nada: o reinício garante que os eventos não sejam processados duas vezes.',
          'Eventos após o checkpoint são relidos; o destino deve ser idempotente.',
          'O destino deve ser apagado antes do reinício, para evitar duplicatas.',
          'Os eventos entre o checkpoint e a falha são perdidos de forma definitiva.'
        ], 'A retomada reprocessa o que veio depois do checkpoint, daí a necessidade de idempotência. Não há garantia automática de zero repetição, apagar o destino é desnecessário e os eventos não se perdem, pois são relidos do log.'),
        mcq('q6', 'Um job de stream agrupa por id de usuário sem watermark nem TTL, e roda há meses. Qual risco principal?', 'c', [
          'O job perde a capacidade de ler novos eventos após uma semana.',
          'O checkpoint deixa de funcionar e o job para de se recuperar.',
          'O estado cresce sem limite e acaba estourando memória e disco.',
          'Os eventos novos passam a ser descartados automaticamente.'
        ], 'Sem mecanismo de expiração, o estado de chaves antigas se acumula. Perder a leitura, desativar o checkpoint ou descartar eventos novos não são consequências diretas.'),
        mcq('q7', 'Por que o diretório de checkpoint deve ter acesso restrito e criptografia?', 'b', [
          'Porque ele guarda a senha do cluster em texto claro.',
          'Porque contém o estado do processamento, que pode incluir dados por pessoa.',
          'Porque o motor só funciona se o diretório for criptografado.',
          'Porque o checkpoint é um arquivo executável que pode rodar código malicioso.'
        ], 'O estado pode conter identificadores e agregações por usuário, então segue as regras de proteção de dados. Senha do cluster, exigência técnica de criptografia e arquivo executável não descrevem o checkpoint.'),
        fill('q8', 'Complete com o nome do instantâneo periódico do estado e das posições de leitura:', `# instantâneo periódico do estado + offsets, em armazenamento durável = ___`, ['checkpoint'], 'O checkpoint é o instantâneo que permite recuperar o processamento após falhas.')
      ]
    },
    {
      id: 'bdi-32-cdc-change-data-capture',
      title: 'CDC: Change Data Capture',
      goal: 'Entender como capturar as mudanças de um banco operacional a partir do log de transações e como aplicá-las em uma tabela destino de forma correta e idempotente.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: copiar um banco que muda o tempo todo',
            'Para levar dados de um banco operacional (o do aplicativo) ao lago ou ao data warehouse, a forma mais simples é copiar a tabela inteira de tempos em tempos. Isso sobrecarrega o banco de origem, demora com tabelas grandes e deixa o destino desatualizado entre as cópias. CDC (Change Data Capture, captura de dados de mudança) resolve capturando só o QUE MUDOU (inserções, atualizações e remoções) e propagando essas mudanças ao destino quase em tempo real.'
          ),
          sl(
            'Formas de capturar mudanças',
            'POR LOG DE TRANSAÇÕES: o banco já registra toda mudança em um log interno para se recuperar de falhas (o log de transações); ferramentas de CDC leem esse log. Vantagens: impacto baixo na origem, captura também as remoções e preserva a ordem das mudanças. POR CONSULTA (polling): uma consulta periódica busca linhas com data de atualização maior que a última lida. É simples, mas NÃO enxerga remoções, pode perder atualizações no mesmo instante e depende de a coluna de data ser sempre atualizada pela aplicação. POR TRIGGERS: gatilhos gravam mudanças em tabelas auxiliares; funcionam, mas aumentam o custo de cada transação. Para volume e fidelidade, o CDC por log costuma ser o preferido.'
          ),
          sl(
            'Anatomia de um evento de mudança',
            'Um evento CDC traz: a OPERAÇÃO (I inserção, U atualização, D remoção), a CHAVE primária da linha, os valores novos (e às vezes os antigos) e uma posição de ORDEM no log (sequência). Exemplo fictício: (3, "U", 1, "Cliente A", "premium") significa: na sequência 3, a linha de id 1 foi atualizada e agora tem plano premium. A chave identifica a linha, e a posição de ordem permite aplicar os eventos na sequência original, o que é essencial: aplicar um D antes de um I da mesma chave deixaria um registro que deveria estar removido.'
          ),
          sl(
            'Aplicando o CDC em uma tabela destino (executado)',
            'Simulação didática com SQLite: o conceito é o mesmo, o sistema real é muito mais complexo. O log fictício tem inserções, uma atualização, uma remoção e outra inserção. A função aplicar faz upsert para I e U e DELETE para D. Depois o mesmo log é reaplicado para mostrar que o resultado não muda (idempotência). Os comandos usam parâmetros ligados com ?, nunca montam o SQL concatenando valores.',
            `# CDC didático com sqlite: eventos de mudança aplicados em uma tabela destino.
import sqlite3
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE destino (id INTEGER PRIMARY KEY, nome TEXT, plano TEXT)")
# log de mudanças (fictício): sequência, operação, id, valores
log = [
    (1, "I", 1, "Cliente A", "basico"),
    (2, "I", 2, "Cliente B", "basico"),
    (3, "U", 1, "Cliente A", "premium"),
    (4, "D", 2, None, None),
    (5, "I", 3, "Cliente C", "basico"),
]
def aplicar(ev):
    seq, op, id_, nome, plano = ev
    if op == "I" or op == "U":
        con.execute("INSERT OR REPLACE INTO destino VALUES (?, ?, ?)", (id_, nome, plano))
    elif op == "D":
        con.execute("DELETE FROM destino WHERE id = ?", (id_,))
for ev in log:
    aplicar(ev)
print("destino apos aplicar o log:", con.execute("SELECT * FROM destino ORDER BY id").fetchall())
for ev in log:                          # reaplicar o mesmo log: idempotente
    aplicar(ev)
print("apos reaplicar o log      :", con.execute("SELECT * FROM destino ORDER BY id").fetchall())

# --- saída real (execução na máquina de autoria) ---
# destino apos aplicar o log: [(1, 'Cliente A', 'premium'), (3, 'Cliente C', 'basico')]
# apos reaplicar o log      : [(1, 'Cliente A', 'premium'), (3, 'Cliente C', 'basico')]`
          ),
          sl(
            'Cuidados de projeto',
            'Comece com um SNAPSHOT inicial (cópia completa) e depois aplique o log a partir da posição em que o snapshot foi tirado, sem lacunas nem sobreposição mal tratada. Aplique em ordem por chave; escolha entre manter o histórico das mudanças (tabela de eventos, útil para auditoria e SCD) e apenas o estado atual. Mudanças de esquema na origem (coluna nova) precisam de tratamento no destino. E lembre: o destino fica atrasado em relação à origem por alguns instantes (consistência eventual), o que deve ser aceitável para o caso de uso.'
          ),
          sl(
            'Privacidade e segurança',
            'O log de transações contém TODAS as colunas das linhas alteradas, inclusive as sensíveis (documentos, e-mails, saúde). Portanto: selecione só as tabelas e colunas necessárias para a finalidade; mascare ou pseudonimize antes de gravar no lago; restrinja quem lê o fluxo de mudanças; use criptografia em trânsito e em repouso; e crie um usuário de leitura da replicação com permissões mínimas, com a credencial em gerenciador de segredos (nunca no código). Eliminação de dados: PROPAGUE as remoções (eventos D) ao destino e às cópias derivadas; manter só o histórico de eventos significa manter os dados antigos. Esta visão geral não substitui orientação jurídica sobre a LGPD.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem do CDC por log de transações sobre a consulta periódica por data de atualização?', 'a', [
          'Captura as remoções e preserva a ordem, com pouco impacto na origem.',
          'Dispensa a necessidade de um snapshot inicial do banco de origem.',
          'Funciona mesmo que o banco de origem não registre mudanças em log.',
          'Elimina qualquer atraso entre origem e destino.'
        ], 'O log registra inserções, atualizações e remoções em ordem. O snapshot inicial continua necessário, a leitura do log depende de ele existir e ainda há um pequeno atraso (consistência eventual).'),
        mcq('q2', 'Uma linha foi removida na origem. Qual método de captura NÃO a enxerga naturalmente?', 'd', [
          'O CDC por log de transações, que registra eventos de remoção.',
          'Qualquer método de CDC, pois remoções não geram registros.',
          'O CDC por triggers, que não consegue gravar remoções.',
          'O polling por data de atualização, que só lê linhas existentes.'
        ], 'Um polling lê linhas existentes; o que foi apagado some. Logs registram remoções e triggers podem gravá-las, então a afirmação de que remoções nunca geram registros é falsa.'),
        mcq('q3', 'Por que a posição de ordem do evento no log é importante ao aplicar mudanças na tabela destino?', 'a', [
          'Fora de ordem, uma linha removida pode reaparecer no destino.',
          'Porque a ordem define o tamanho que cada linha terá no destino.',
          'Porque o destino só aceita eventos com número par.',
          'Porque a ordem escolhe a cor das linhas na tabela de destino.'
        ], 'Eventos da mesma chave precisam ser aplicados na sequência original; inverter I e D, por exemplo, traz de volta uma linha que deveria ter sido removida. Tamanho, paridade e cor não têm relação.'),
        fill('q4', 'Complete com a sigla da operação do evento CDC que representa a remoção de uma linha (na simulação):', `(4, "___", 2, None, None)   # sequência 4: a linha de id 2 foi removida`, ['D'], 'No exemplo, I é inserção, U atualização e D remoção (delete).'),
        mcq('q5', 'Na simulação, depois de aplicar o log, a tabela destino ficou com as linhas de id 1 (premium) e 3. O que aconteceu com id 2?', 'd', [
          'Nunca foi inserida, pois o evento 2 foi ignorado.',
          'Foi atualizada para NULL no evento 4 e continua na tabela.',
          'Foi movida para outra tabela no evento 4.',
          'Foi inserida no evento 2 e removida no 4.'
        ], 'A sequência I (evento 2) e D (evento 4) deixa o destino sem a linha. O evento 4 é uma remoção, não atualização para NULL nem movimentação.'),
        mcq('q6', 'O que mostra a segunda impressão da simulação, depois de reaplicar o mesmo log?', 'a', [
          'O resultado idêntico: aplicar upsert e delete por chave é idempotente.',
          'Linhas duplicadas, pois cada reaplicação insere novas linhas.',
          'Uma tabela vazia, pois reaplicar apaga os dados.',
          'Um erro de chave duplicada interrompendo o programa.'
        ], 'Com INSERT OR REPLACE e DELETE por chave, repetir os eventos leva ao mesmo estado. A tabela não duplica, não esvazia e não falha por chave duplicada.'),
        mcq('q7', 'Uma pessoa pediu a eliminação dos seus dados. O que o pipeline de CDC deve fazer?', 'b', [
          'Manter o histórico completo de eventos, pois ele não é dado pessoal.',
          'Propagar a remoção ao destino e às cópias derivadas.',
          'Ignorar remoções no destino, para preservar a história completa.',
          'Remover da origem, pois o lago não é coberto por proteção de dados.'
        ], 'Remoções precisam chegar ao destino e às derivações, e o histórico de eventos também pode conter dados da pessoa. Ignorar remoções ou considerar o lago fora do escopo não é adequado; a decisão jurídica cabe à organização.'),
        fill('q8', 'Complete com o comando SQL usado na simulação para aplicar eventos de remoção:', `con.execute("___ FROM destino WHERE id = ?", (id_,))`, ['DELETE'], 'DELETE ... WHERE id = ? remove a linha cuja chave aparece no evento D, com parâmetro ligado.')
      ]
    },
    {
      id: 'bdi-33-ingestao-apis-arquivos-backfill',
      title: 'Ingestão: APIs, arquivos, incremental e backfill',
      goal: 'Projetar ingestão incremental com marca d’água, paginação e respeito a limites de taxa, e fazer backfill sem quebrar o processamento regular.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Formas de ingerir dados',
            'Ingestão é trazer dados de uma fonte para a plataforma. Duas fontes comuns: ARQUIVOS (exportações diárias deixadas em um diretório ou no armazenamento de objetos) e APIS (serviços que devolvem dados em respostas por rede). Para ambos há duas estratégias: carga COMPLETA (traz tudo toda vez, simples, mas cara e redundante) e carga INCREMENTAL (traz só o que é novo ou mudou desde a última execução). Incremental exige lembrar até onde já se foi.'
          ),
          sl(
            'Marca d’água e paginação',
            'A MARCA D’ÁGUA (watermark de ingestão, ou cursor) é o valor guardado da última carga, como o maior atualizado_em já ingerido. Na próxima execução pede-se "tudo com atualizado_em maior que a marca". Cuidados: grave a nova marca SOMENTE depois de gravar os dados com sucesso (senão uma falha no meio perde registros); e prefira uma coluna realmente confiável (muitos sistemas atualizam o campo com atraso). PAGINAÇÃO: APIs devolvem os resultados em páginas pequenas; o cliente pede página após página (por número ou por um cursor devolvido pela API) até receber uma página vazia. Erro comum: parar na primeira página.'
          ),
          sl(
            'Limites de taxa e boa educação com a fonte',
            'Serviços limitam quantas chamadas aceitam por intervalo (rate limit) e respondem com um erro específico quando o limite é excedido. O cliente deve ESPERAR entre chamadas e, ao receber o erro de limite, recuar (esperar mais antes de tentar de novo, com recuo exponencial) em vez de insistir em sequência. Também: usar timeouts, tratar falhas transitórias com novas tentativas limitadas, e identificar-se corretamente. Credenciais de API são segredos: variável de ambiente ou gerenciador de segredos, nunca no código, nunca em logs.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Uma API FICTÍCIA é simulada em memória (nenhum serviço real é acessado), com 7 registros e páginas de 3. A carga 1 percorre as páginas até receber uma página vazia, pausa um pouco entre chamadas e guarda a marca d’água. Depois chegam 2 registros novos e a carga 2 traz só eles. Por fim, um backfill reprocessa um intervalo passado sem alterar a marca.',
            `# Ingestão incremental com marca dagua, paginação e pausa entre chamadas. API FICTÍCIA simulada em memória.
import time
FONTE = [{"id": i, "atualizado_em": 100 + i} for i in range(1, 8)]   # 7 registros fictícios
chamadas = 0
def api(desde, pagina, tam=3):
    global chamadas
    chamadas += 1
    itens = [r for r in FONTE if r["atualizado_em"] > desde]
    return itens[pagina * tam:(pagina + 1) * tam]

def ingerir(marca):
    novos, pagina = [], 0
    while True:
        lote = api(marca, pagina)
        if not lote:
            break
        novos.extend(lote)
        pagina += 1
        time.sleep(0.01)              # respeita o limite de taxa (pausa entre chamadas)
    return novos

marca = 0
r1 = ingerir(marca)
marca = max(r["atualizado_em"] for r in r1)
print("carga 1:", len(r1), "registros; nova marca dagua:", marca, "; chamadas:", chamadas)
FONTE.append({"id": 8, "atualizado_em": 108})
FONTE.append({"id": 9, "atualizado_em": 109})
r2 = ingerir(marca)
print("carga 2:", [r["id"] for r in r2], "; nova marca dagua:", max(r["atualizado_em"] for r in r2))
backfill = [r["id"] for r in FONTE if 102 < r["atualizado_em"] <= 105]    # reprocessa intervalo passado
print("backfill do intervalo (102,105]:", backfill)

# --- saída real (execução na máquina de autoria) ---
# carga 1: 7 registros; nova marca dagua: 107 ; chamadas: 4
# carga 2: [8, 9] ; nova marca dagua: 109
# backfill do intervalo (102,105]: [3, 4, 5]`
          ),
          sl(
            'Lendo o resultado e o backfill',
            'Carga 1: 7 registros em 4 chamadas (3 páginas com dados e uma vazia que sinaliza o fim), marca 107. Carga 2: só os ids 8 e 9, e a marca vai a 109. BACKFILL é reprocessar dados históricos de um intervalo (por correção de bug, nova coluna ou carga inicial de histórico). Regras: o backfill recebe um intervalo explícito e não mexe na marca da carga regular; a gravação deve ser idempotente por partição ou por chave (lição de reprocessamento), para não duplicar; em lotes pequenos, respeitando os limites da fonte e fora do horário de pico; e com a carga regular não colidindo com o backfill.'
          ),
          sl(
            'Segurança, privacidade e legalidade',
            'Ao ingerir, aplique minimização desde a entrada: pegue só os campos necessários; remova ou pseudonimize dados pessoais o quanto antes (na camada de pouso, não só no final). Respeite os termos de uso e as autorizações da fonte, e a finalidade original dos dados (não use dados coletados para um fim em outro incompatível). Use TLS, valide o esquema do que chega (arquivos e respostas podem vir malformados ou com campos inesperados) e trate o conteúdo como não confiável. Guarde na área bruta com controle de acesso estrito, e registre em logs apenas contagens, intervalos e identificadores de execução.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é uma carga incremental?', 'c', [
          'Trazer a tabela completa, mas em horários diferentes.',
          'Trazer os dados em ordem crescente de tamanho de arquivo.',
          'Trazer apenas os dados novos ou alterados desde a última execução.',
          'Trazer os dados após aprovação manual de cada registro.'
        ], 'Incremental depende de lembrar até onde se foi (a marca d’água) e traz só a diferença. Trazer tudo é a carga completa; tamanho de arquivo e aprovação manual não definem o conceito.'),
        mcq('q2', 'Quando a nova marca d’água deve ser gravada?', 'b', [
          'Antes de pedir os dados à fonte, para garantir que ela seja salva.',
          'Depois que os dados foram gravados com sucesso no destino.',
          'No início de cada página, a cada resposta da API.',
          'No final do mês, junto com o fechamento contábil.'
        ], 'Se a marca avançar antes da gravação e a carga falhar, os registros entre a marca antiga e a nova nunca serão buscados. As outras opções avançam a marca cedo demais ou tarde demais.'),
        mcq('q3', 'Uma API devolve 3 registros por página. O cliente lê só a primeira página e termina. O que acontece?', 'a', [
          'Os demais registros não são ingeridos, e o problema pode passar despercebido.',
          'A API envia automaticamente as páginas restantes em segundo plano.',
          'O cliente recebe um erro e a marca d’água não é gravada.',
          'O Python completa as páginas ausentes pelo cache local.'
        ], 'Paginação exige pedir página após página até receber uma vazia. Sem isso, os dados ficam incompletos, sem erro. A API não envia por conta própria e o Python não tem cache dessas páginas.'),
        fill('q4', 'Complete com a operação de reprocessar um intervalo histórico, sem alterar a carga regular:', `# reprocessar o intervalo (102, 105] sem mexer na marca d’água = ___`, ['backfill'], 'Backfill é o reprocessamento de dados históricos de um intervalo explícito.'),
        mcq('q5', 'Ao receber o erro de limite de taxa da API, qual a reação adequada?', 'd', [
          'Repetir a chamada o mais rápido possível, até a API aceitar.',
          'Abrir várias conexões em paralelo para dividir o limite.',
          'Desativar o limite no cliente e continuar normalmente.',
          'Esperar e tentar de novo com recuo crescente.'
        ], 'O recuo respeita o limite e dá tempo à fonte. Insistir ou paralelizar piora o excesso e pode levar a bloqueios; o limite é imposto pela fonte, não pelo cliente.'),
        mcq('q6', 'Na simulação, por que a carga 1 fez 4 chamadas para 7 registros e páginas de 3?', 'a', [
          'Três páginas com dados (3, 3 e 1) e uma quarta vazia.',
          'Porque cada registro exige uma chamada separada à API.',
          'Porque a API cobra quatro chamadas por registro.',
          'Porque a primeira chamada falha e é repetida.'
        ], 'Páginas com 3, 3 e 1 registros somam 7, e a página vazia encerra o laço. As outras explicações não correspondem ao código.'),
        mcq('q7', 'Qual cuidado de privacidade se aplica na camada de pouso (área bruta) da ingestão?', 'd', [
          'Guardar tudo o que a fonte entregar, pois pode ser útil no futuro.',
          'Deixar o acesso aberto na área bruta, pois ainda não foi tratada.',
          'Registrar nos logs os registros recebidos, para conferência.',
          'Pegar só os campos necessários e pseudonimizar cedo.'
        ], 'Minimização e controle de acesso valem desde a entrada. Guardar tudo por precaução, abrir acesso e logar registros contrariam finalidade, minimização e proteção.'),
        fill('q8', 'Complete com o nome do valor guardado a cada carga incremental, que indica até onde a ingestão já foi (ex.: maior atualizado_em):', `# valor da última carga, usado para pedir só o que é novo: marca d’___`, ['água', 'agua'], 'A marca d’água guarda o ponto até onde a ingestão já chegou.')
      ]
    },
    {
      id: 'bdi-34-orquestracao-de-pipelines',
      title: 'Orquestração de pipelines',
      goal: 'Entender DAGs de tarefas, dependências, agendamento, retries e backfill, e ordenar tarefas com ordenação topológica.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que orquestrar',
            'Um pipeline real tem várias etapas que dependem umas das outras: extrair pedidos, extrair clientes, limpar, juntar, publicar o relatório. Rodar scripts soltos por cron não dá conta de: respeitar dependências, tentar de novo após falhas, saber o que rodou, reexecutar só o que falhou e avisar a equipe. O ORQUESTRADOR (como o Airflow, entre outros) descreve o pipeline como um conjunto de tarefas com dependências, agenda, executa, registra o estado e permite reprocessar. Ele cuida de QUANDO e EM QUE ORDEM; o processamento pesado (Spark, SQL) continua nos motores de dados.'
          ),
          sl(
            'DAG: tarefas e dependências',
            'O pipeline é modelado como um DAG (grafo dirigido acíclico): cada nó é uma TAREFA, cada seta é uma DEPENDÊNCIA ("B só começa depois que A terminar com sucesso"). Acíclico significa sem ciclos: se A depende de B e B depende de A, ninguém pode começar, então o orquestrador rejeita. Tarefas sem dependência entre si podem rodar em PARALELO. A ORDENAÇÃO TOPOLÓGICA é uma ordem na qual cada tarefa aparece depois de todas as suas dependências; a biblioteca graphlib do Python faz isso.'
          ),
          sl(
            'Simulação executada com graphlib',
            'Código real da biblioteca padrão do Python (graphlib), mostrando o conceito que os orquestradores usam. Cada tarefa mapeia para o conjunto do que precisa terminar antes. Na execução em rodadas, get_ready devolve as tarefas liberadas (podem rodar em paralelo) e done avisa que terminaram. No fim, um ciclo é criado de propósito e detectado.',
            `from graphlib import TopologicalSorter, CycleError
# cada tarefa -> conjunto de dependências (o que precisa terminar antes)
dag = {
    "extrair_pedidos": set(),
    "extrair_clientes": set(),
    "limpar_pedidos": {"extrair_pedidos"},
    "juntar": {"limpar_pedidos", "extrair_clientes"},
    "publicar_relatorio": {"juntar"},
}
ts = TopologicalSorter(dag)
ts.prepare()
rodada = 1
while ts.is_active():
    prontas = ts.get_ready()
    print("rodada", rodada, "(podem rodar em paralelo):", sorted(prontas))
    ts.done(*prontas)
    rodada += 1

dag["extrair_pedidos"] = {"publicar_relatorio"}     # cria um ciclo
try:
    list(TopologicalSorter(dag).static_order())
except CycleError as e:
    print("ciclo detectado entre:", sorted(set(e.args[1])))

# --- saída real (execução na máquina de autoria) ---
# rodada 1 (podem rodar em paralelo): ['extrair_clientes', 'extrair_pedidos']
# rodada 2 (podem rodar em paralelo): ['limpar_pedidos']
# rodada 3 (podem rodar em paralelo): ['juntar']
# rodada 4 (podem rodar em paralelo): ['publicar_relatorio']
# ciclo detectado entre: ['extrair_pedidos', 'juntar', 'limpar_pedidos', 'publicar_relatorio']`
          ),
          sl(
            'Agendamento, retries e backfill',
            'AGENDAMENTO: uma expressão (como cron, "todo dia às 03h") define quando uma execução do DAG começa; cada execução tem uma DATA LÓGICA (o período de dados que ela cobre, e não a hora em que de fato rodou). Boa prática: cada tarefa lê e grava com base na data lógica, o que a torna idempotente e reexecutável. RETRIES: tarefas podem tentar de novo automaticamente após falhas transitórias, com número limitado e espera crescente. BACKFILL: executar o DAG para datas lógicas passadas (por exemplo, os últimos 30 dias após corrigir um bug); só funciona bem se as tarefas forem idempotentes por data. SLAs e alertas avisam quando algo atrasa ou falha.'
          ),
          sl(
            'Airflow ilustrativo',
            'Ilustrativo, não executado aqui: a sintaxe e os nomes mudam bastante entre versões, confira a documentação do produto na versão em uso. O exemplo define um DAG diário com as dependências da simulação. As tarefas recebem a data lógica como parâmetro e as funções reais (extrair, limpar) ficam em módulos testáveis. Regras: não passe dados grandes entre tarefas (passe referências, como caminhos de partições); credenciais ficam em conexões ou no gerenciador de segredos do orquestrador; e logs de tarefa não devem conter dados pessoais.',
            `from datetime import datetime
from airflow import DAG
from airflow.operators.python import PythonOperator

with DAG(dag_id="relatorio_pedidos",
         schedule="0 3 * * *",                  # todo dia às 03h
         start_date=datetime(2025, 1, 1),
         catchup=False,
         default_args={"retries": 3}) as dag:

    extrair_pedidos = PythonOperator(task_id="extrair_pedidos", python_callable=extrair_pedidos_fn)
    extrair_clientes = PythonOperator(task_id="extrair_clientes", python_callable=extrair_clientes_fn)
    limpar_pedidos = PythonOperator(task_id="limpar_pedidos", python_callable=limpar_fn)
    juntar = PythonOperator(task_id="juntar", python_callable=juntar_fn)
    publicar = PythonOperator(task_id="publicar_relatorio", python_callable=publicar_fn)

    extrair_pedidos >> limpar_pedidos
    [limpar_pedidos, extrair_clientes] >> juntar >> publicar`
          ),
          sl(
            'Boas práticas e governança',
            'Tarefas pequenas, com um propósito claro e idempotentes; dependências explícitas (não dependa de "o outro job costuma terminar antes das 2h"); retries só para falhas transitórias; alertas com contexto útil e SEM dados pessoais; permissões mínimas para a conta do orquestrador; acesso à interface do orquestrador restrito e auditado (ele pode disparar execuções e ler logs); e versionamento dos DAGs em repositório com revisão. Manter um catálogo do que cada pipeline faz, que dados pessoais toca e qual a retenção ajuda a responder a auditorias e pedidos de titulares.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa o A de DAG (grafo dirigido acíclico)?', 'a', [
          'Que não há ciclos: nenhuma tarefa depende de si mesma.',
          'Que as tarefas rodam em paralelo, sem esperar umas pelas outras.',
          'Que as tarefas só podem ser executadas por um administrador.',
          'Que o grafo tem no máximo uma tarefa por nível.'
        ], 'Acíclico significa sem ciclos, o que permite uma ordem de execução. Execução toda em paralelo, restrição de administrador e uma tarefa por nível não fazem parte da definição.'),
        mcq('q2', 'Na simulação, por que extrair_pedidos e extrair_clientes aparecem juntas na rodada 1?', 'c', [
          'Porque as duas têm o mesmo nome no início da palavra.',
          'Porque o graphlib agrupa as duas primeiras tarefas da lista.',
          'Porque nenhuma delas depende de outra tarefa, então podem rodar em paralelo.',
          'Porque o Python executa tudo em uma só rodada se houver menos de 10 tarefas.'
        ], 'Sem dependências entre si, ambas estão prontas ao mesmo tempo. Nome parecido, posição na lista e número de tarefas não influenciam.'),
        mcq('q3', 'O que ocorre quando o DAG tem um ciclo (A depende de B e B de A)?', 'd', [
          'As tarefas rodam em ordem alfabética para desempatar.',
          'O orquestrador executa o ciclo para sempre, repetindo as tarefas.',
          'As tarefas do ciclo são ignoradas silenciosamente, e o resto do DAG roda.',
          'A ordenação falha e o ciclo é detectado (CycleError).'
        ], 'No ciclo não existe tarefa que possa ser a primeira; a simulação levantou CycleError. Desempate alfabético, repetição infinita e omissão silenciosa não são comportamentos corretos.'),
        fill('q4', 'Complete com o nome da exceção do graphlib que sinaliza um ciclo de dependências:', `from graphlib import TopologicalSorter, CycleError
try:
    list(TopologicalSorter(dag).static_order())
except ___ as e:
    print("ciclo detectado")`, ['CycleError'], 'CycleError é levantada quando a ordenação topológica encontra um ciclo.'),
        mcq('q5', 'O que é a data lógica de uma execução agendada?', 'a', [
          'O período de dados que aquela execução cobre.',
          'A hora exata em que o servidor iniciou a execução.',
          'A data de criação do arquivo de código do DAG.',
          'A data em que o último erro foi registrado.'
        ], 'Usar a data lógica torna a execução reproduzível: reexecutar o dia 2025-01-01 processa os dados daquele dia, não os do dia em que se reexecuta. As outras opções são datas de eventos diferentes.'),
        mcq('q6', 'Por que um backfill de 30 dias exige tarefas idempotentes por data?', 'd', [
          'Porque o orquestrador só aceita backfill em tarefas sem parâmetros.',
          'Porque tarefas idempotentes rodam trinta vezes mais rápido.',
          'Porque sem idempotência o backfill apaga os DAGs de produção.',
          'Porque repetir uma data não pode duplicar nem corromper dados.'
        ], 'Backfill reexecuta datas passadas, e a idempotência garante que o resultado final seja o mesmo. A velocidade e a exclusão de DAGs não decorrem da idempotência, e o backfill aceita parâmetros.'),
        mcq('q7', 'Uma tarefa falha por causa de um erro de dados (valor inválido que sempre existirá). Qual a melhor conduta?', 'd', [
          'Aumentar para centenas de retries até a tarefa passar.',
          'Desativar os alertas para não incomodar a equipe.',
          'Apagar o arquivo de entrada para a tarefa terminar sem erro.',
          'Limitar as tentativas, alertar e tratar os dados à parte.'
        ], 'Retry resolve falhas transitórias; erro de dados se repete a cada tentativa, então precisa de tratamento específico e alerta. Insistir, silenciar alertas e apagar a entrada escondem o problema.'),
        fill('q8', 'Complete com o nome do tipo de ordenação em que cada tarefa aparece depois de todas as suas dependências:', `# ordenação ___ (topological sort), usada pelos orquestradores`, ['topológica', 'topologica'], 'A ordenação topológica produz uma ordem válida de execução para um DAG.')
      ]
    },
    {
      id: 'bdi-35-reprocessamento-e-retries',
      title: 'Reprocessamento e retries seguros',
      goal: 'Aplicar idempotência, escrita atômica, tabelas de controle e retries com recuo para reprocessar dados com segurança.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Reprocessar é rotina, não exceção',
            'Em engenharia de dados reprocessar é normal: um bug foi corrigido, uma fonte reenviou dados, um job caiu pela metade, uma regra de negócio mudou. O pipeline precisa ser desenhado para que reexecutar seja seguro: sem duplicar linhas, sem deixar saída pela metade e sem precisar de intervenção manual. Os quatro pilares desta lição: idempotência, escrita atômica, tabela de controle e retries bem comportados.'
          ),
          sl(
            'Escrita atômica: nunca expor resultado pela metade',
            'Se um job cai no meio da gravação, o leitor pode encontrar um arquivo truncado ou uma partição com metade dos dados. Padrão: escrever em local temporário e só depois TROCAR para o destino final em uma operação atômica (renomear/substituir), que acontece inteira ou não acontece: o leitor vê ou o resultado antigo completo ou o novo completo. Em arquivos locais usa-se rename atômico (em Python, os.replace); em lagos de dados, formatos de tabela transacionais e commits de partição cumprem o mesmo papel, conforme a documentação do produto na versão em uso. Erro comum: gravar direto sobre o destino.'
          ),
          sl(
            'Tabela de controle e retries',
            'TABELA DE CONTROLE: uma tabela pequena que registra, por unidade de trabalho (partição de data), o status (ok, falhou), número de tentativas e horário. Permite pular o que já terminou, reexecutar só o que falhou e responder "o que foi processado?". Ela guarda metadados operacionais e não dados pessoais. RETRIES: falhas TRANSITÓRIAS (rede, limite de taxa, indisponibilidade breve) merecem novas tentativas com RECUO EXPONENCIAL (esperar 2, 4, 8, 16 segundos...) e limite máximo; falhas PERMANENTES (dado inválido, bug) não melhoram ao repetir, então devem ir para análise e alerta, e não para um laço infinito.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro e SQLite: o conceito é o mesmo, o sistema real é muito mais complexo. A função de escrita grava em arquivo temporário e usa os.replace. O processamento falha de forma aleatória com semente fixa (random.seed), para a saída ser reproduzível. A tabela de controle impede reprocessar a partição já concluída. Os tempos de espera são apenas impressos (nada dorme de verdade).',
            `# Reprocessamento seguro: escrita atômica + tabela de controle (sqlite) + retry com recuo.
import os, sqlite3, tempfile, random
pasta = tempfile.mkdtemp()
con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE controle (particao TEXT PRIMARY KEY, status TEXT, tentativas INTEGER)")
random.seed(7)

def escrever_atomico(destino, conteudo):
    tmp = destino + ".tmp"
    with open(tmp, "w") as f:
        f.write(conteudo)
    os.replace(tmp, destino)             # troca atômica: o leitor vê o arquivo antigo ou o novo inteiro

def processar(particao):
    if random.random() < 0.6:
        raise RuntimeError("falha transitoria")
    escrever_atomico(os.path.join(pasta, particao + ".csv"), "id,valor\\n1,10\\n")

def rodar(particao, max_tent=5):
    ja = con.execute("SELECT status FROM controle WHERE particao=?", (particao,)).fetchone()
    if ja and ja[0] == "ok":
        print(particao, "ja concluida, pulando")
        return
    for t in range(1, max_tent + 1):
        try:
            processar(particao)
            con.execute("INSERT OR REPLACE INTO controle VALUES (?, 'ok', ?)", (particao, t))
            print(particao, "ok na tentativa", t)
            return
        except RuntimeError as e:
            print(particao, "tentativa", t, "falhou:", e, "; esperaria", 2 ** t, "s (recuo exponencial)")
    con.execute("INSERT OR REPLACE INTO controle VALUES (?, 'falhou', ?)", (particao, max_tent))

rodar("dt=2025-01-01")
rodar("dt=2025-01-01")                    # reexecução: idempotente
rodar("dt=2025-01-02")
print(con.execute("SELECT * FROM controle ORDER BY particao").fetchall())
print(sorted(os.listdir(pasta)))

# --- saída real (execução na máquina de autoria) ---
# dt=2025-01-01 tentativa 1 falhou: falha transitoria ; esperaria 2 s (recuo exponencial)
# dt=2025-01-01 tentativa 2 falhou: falha transitoria ; esperaria 4 s (recuo exponencial)
# dt=2025-01-01 ok na tentativa 3
# dt=2025-01-01 ja concluida, pulando
# dt=2025-01-02 tentativa 1 falhou: falha transitoria ; esperaria 2 s (recuo exponencial)
# dt=2025-01-02 tentativa 2 falhou: falha transitoria ; esperaria 4 s (recuo exponencial)
# dt=2025-01-02 tentativa 3 falhou: falha transitoria ; esperaria 8 s (recuo exponencial)
# dt=2025-01-02 tentativa 4 falhou: falha transitoria ; esperaria 16 s (recuo exponencial)
# dt=2025-01-02 tentativa 5 falhou: falha transitoria ; esperaria 32 s (recuo exponencial)
# [('dt=2025-01-01', 'ok', 3), ('dt=2025-01-02', 'falhou', 5)]
# ['dt=2025-01-01.csv']`
          ),
          sl(
            'Lendo o resultado',
            'A primeira partição (dt=2025-01-01) falhou duas vezes e deu certo na terceira; a reexecução imediata foi pulada porque a tabela de controle já tinha status ok (idempotência por unidade de trabalho). A segunda partição falhou nas 5 tentativas e ficou com status falhou, sem arquivo de saída: nenhum arquivo parcial foi exposto, e só a partição 01 existe na pasta. As esperas impressas dobram a cada tentativa. Em produção, uma partição com status falhou dispara alerta e fica disponível para reexecução manual ou automática depois que a causa for corrigida.'
          ),
          sl(
            'Checklist e privacidade',
            'Checklist de reprocessamento seguro: unidade de trabalho pequena e bem definida (partição de data); escrita atômica por unidade; resultado determinístico a partir da entrada (sem depender da hora atual ou de números aleatórios sem semente); tabela de controle; retries limitados com recuo; alerta para falha permanente; e logs só com contagens e identificadores. Privacidade: o reprocessamento pode reintroduzir dados pessoais que já deveriam ter sido eliminados (por exemplo, relendo um arquivo bruto antigo): mantenha a lista de eliminações aplicada também ao reprocessamento, e remova as cópias temporárias e intermediárias ao final.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um job cai no meio da gravação de um arquivo de saída. Qual padrão evita que leitores vejam um arquivo truncado?', 'c', [
          'Gravar direto no destino, pois o sistema de arquivos descarta o que ficou incompleto.',
          'Gravar o arquivo duas vezes no destino e apagar a cópia pior.',
          'Gravar em um arquivo temporário e trocá-lo para o destino final com uma operação atômica.',
          'Avisar os leitores por e-mail para não lerem enquanto o job roda.'
        ], 'A troca atômica faz o leitor ver o resultado antigo completo ou o novo completo. O sistema de arquivos não descarta gravações parciais, duplicar a gravação não resolve e avisos não impedem a leitura.'),
        mcq('q2', 'Para que serve a tabela de controle?', 'b', [
          'Guardar uma cópia dos dados pessoais para consulta rápida.',
          'Registrar o status de cada unidade, para pular o que terminou.',
          'Substituir o orquestrador no agendamento dos jobs.',
          'Armazenar as senhas das fontes de dados utilizadas pelo pipeline.'
        ], 'A tabela de controle guarda metadados operacionais (status, tentativas). Não contém dados pessoais nem senhas e não agenda jobs.'),
        mcq('q3', 'Qual tipo de falha justifica novas tentativas automáticas?', 'c', [
          'Falha permanente causada por um valor inválido nos dados de entrada.',
          'Qualquer falha, pois repetir acaba resolvendo.',
          'Falha transitória, como queda breve de rede ou limite de taxa.',
          'Falha de sintaxe no código do job, repetida a cada tentativa.'
        ], 'Falhas transitórias desaparecem com o tempo; as permanentes, como dado inválido ou bug de código, se repetem. Repetir qualquer falha cegamente apenas gasta recursos.'),
        fill('q4', 'Complete com a função usada na simulação para trocar o arquivo temporário pelo destino de forma atômica:', `import os
os.___(tmp, destino)   # o leitor vê o arquivo antigo ou o novo inteiro`, ['replace'], 'os.replace substitui o destino de forma atômica pelo arquivo temporário.'),
        mcq('q5', 'Na simulação, por que a segunda chamada de rodar(dt=2025-01-01) apenas pulou o processamento?', 'b', [
          'Porque o Python lembra o último argumento passado a cada função.',
          'Porque a tabela de controle já mostrava a partição com status ok.',
          'Porque o arquivo da partição foi apagado depois da primeira execução.',
          'Porque a função rodar só aceita ser chamada uma vez por programa.'
        ], 'O controle indicou que a unidade já estava concluída, o que torna a reexecução idempotente. O Python não memoiza sozinho, o arquivo continua na pasta e a função pode ser chamada várias vezes.'),
        mcq('q6', 'Na simulação, a partição dt=2025-01-02 falhou nas 5 tentativas. O que o resultado mostra?', 'a', [
          'Status falhou no controle e nenhum arquivo parcial no destino.',
          'Um arquivo CSV incompleto no destino, que os leitores podem usar.',
          'Status ok no controle, pois cinco tentativas bastam para considerar concluído.',
          'Que a partição foi apagada do controle, como se nunca tivesse existido.'
        ], 'O destino só recebe arquivos completos e o controle registra a falha. Arquivo incompleto, status ok e remoção do controle não correspondem à saída.'),
        mcq('q7', 'Por que o reprocessamento exige atenção às eliminações de dados pessoais?', 'd', [
          'Porque o reprocessamento apaga automaticamente os dados pessoais de os arquivos.',
          'Porque reprocessar converte dados pessoais em dados anônimos.',
          'Porque a proteção de dados só vale para o primeiro processamento.',
          'Porque reler arquivos brutos antigos pode trazer dados já eliminados.'
        ], 'Se a eliminação não valer para as fontes do reprocessamento, os dados voltam. O reprocessamento não apaga nem anonimiza por si só, e a proteção vale durante todo o tratamento (decisão jurídica cabe à organização).'),
        fill('q8', 'Complete com o tipo de espera que dobra a cada tentativa nos retries (2, 4, 8, 16 segundos):', `# recuo ___ : 2, 4, 8, 16, 32 segundos entre as tentativas`, ['exponencial'], 'No recuo exponencial o tempo de espera cresce multiplicativamente a cada tentativa.')
      ]
    },
    {
      id: 'bdi-57-elt-moderno-e-transformacoes-como-codigo',
      title: 'ELT moderno e transformações como código',
      goal: 'Tratar transformações de dados como código: modelos SQL versionados em camadas, modelos incrementais, testes de dados, revisão, CI/CD e ambientes separados.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Transformação como código',
            'No ELT (lição de ETL e ELT) o dado bruto é carregado primeiro e transformado depois, dentro do próprio banco ou warehouse, em SQL. O ELT moderno trata essas transformações como código de software: cada transformação é um modelo, um arquivo com um SELECT que descreve a tabela resultante; os modelos ficam num repositório com controle de versão (Git), referenciam uns aos outros, são testados, revisados por outra pessoa e publicados por um processo automático. Ferramentas dessa categoria (a mais conhecida é o dbt) cuidam de descobrir a ordem de execução pelas dependências entre modelos e de materializar cada um como visão ou tabela. Esta lição ensina o CONCEITO, que é estável; a ferramenta é apenas ilustrativa aqui e sua sintaxe deve ser conferida na documentação da versão em uso. Tudo que foi executado usa SQLite e Python puro, com dados fictícios.\n\nPor que isso importa? Sem código versionado, a regra de negócio vive em consultas coladas em planilhas e painéis, ninguém sabe quem mudou o quê, e um ajuste silencioso muda números de relatórios. Para orquestrar a execução (agendar, dependências, retries), veja as lições de orquestração e de reprocessamento.'
          ),
          sl(
            'Modelos em camadas: staging e marts',
            'Uma organização comum em camadas: raw (dado bruto como chegou, intocado), staging (limpeza simples: renomear, tipar, remover linhas inválidas, uma visão por tabela de origem) e marts (tabelas de negócio prontas para análise, com as regras de negócio). É a mesma ideia da arquitetura medalhão. Cada modelo lê do anterior, nunca do bruto de forma espalhada, e assim uma correção na limpeza vale para tudo que vem depois. Uma materialização como visão (VIEW) não guarda dados: apenas salva a consulta, que roda a cada uso; como tabela, o resultado é gravado e fica rápido de ler, mas precisa ser atualizado. Simulação com SQLite, executada:',
            `# Modelo 1 (staging): limpeza simples, versionada como um arquivo SQL
STG = "SELECT id, cliente, valor, status, atualizado FROM raw_pedidos WHERE valor IS NOT NULL"
con.execute("CREATE VIEW stg_pedidos AS " + STG)
# Modelo 2 (mart): regra de negocio em cima do staging
con.execute("""CREATE TABLE fct_receita AS
SELECT cliente, SUM(valor) AS receita, MAX(atualizado) AS ate FROM stg_pedidos WHERE status='pago' GROUP BY cliente""")
print('mart inicial:', con.execute('SELECT * FROM fct_receita ORDER BY cliente').fetchall())

# saída real:
# mart inicial: [('c1', 130.0, '2024-01-02')]`
          ),
          sl(
            'Modelos incrementais',
            'Recalcular tudo a cada execução fica caro quando a tabela cresce. Um modelo incremental processa só o que chegou desde a última execução: guarda-se uma marca d\'água (aqui, a maior data já processada) e cada execução trata só as linhas mais novas que ela, combinando o resultado com o que já existe (somando, ou inserindo o que é novo). Ganho: custo proporcional ao dado novo. Riscos: (1) dado atrasado, com data menor que a marca d\'água, é perdido (a mesma ideia de dados atrasados no streaming); mitigue reprocessando uma janela recente a cada execução; (2) a lógica de combinação precisa ser idempotente (rodar duas vezes não pode somar duas vezes; veja idempotência na lição de entrega e na de reprocessamento); (3) se a regra de negócio mudar, o histórico já calculado fica errado: faça um full refresh (recalcular tudo do zero). No exemplo, o resultado incremental bate com o recálculo completo, que é como se valida um modelo incremental.',
            `# Chegam dados novos; modelo INCREMENTAL processa so o que passou da marca d'agua
con.execute("INSERT INTO raw_pedidos VALUES (4,'c2',70,'pago','2024-01-03'),(5,'c1',20,'pago','2024-01-03')")
marca = con.execute("SELECT MAX(ate) FROM fct_receita").fetchone()[0]
novos = con.execute("SELECT COUNT(*) FROM stg_pedidos WHERE atualizado > ?", (marca,)).fetchone()[0]
print('marca dagua:', marca, '| linhas novas a processar:', novos)
con.execute("""CREATE TEMP TABLE delta AS
SELECT cliente, SUM(valor) AS receita, MAX(atualizado) AS ate FROM stg_pedidos
WHERE status='pago' AND atualizado > ? GROUP BY cliente""", (marca,))
for cliente, receita, ate in con.execute("SELECT * FROM delta").fetchall():
    existe = con.execute("SELECT 1 FROM fct_receita WHERE cliente=?", (cliente,)).fetchone()
    if existe:
        con.execute("UPDATE fct_receita SET receita=receita+?, ate=? WHERE cliente=?", (receita, ate, cliente))
    else:
        con.execute("INSERT INTO fct_receita VALUES (?,?,?)", (cliente, receita, ate))
print('mart incremental:', con.execute('SELECT * FROM fct_receita ORDER BY cliente').fetchall())
cheio = con.execute("SELECT cliente, SUM(valor) FROM stg_pedidos WHERE status='pago' GROUP BY cliente ORDER BY cliente").fetchall()
print('recalculo completo:', cheio)

# saída real:
# marca dagua: 2024-01-02 | linhas novas a processar: 2
# mart incremental: [('c1', 150.0, '2024-01-03'), ('c2', 70.0, '2024-01-03')]
# recalculo completo: [('c1', 150.0), ('c2', 70.0)]`
          ),
          sl(
            'Testes de dados',
            'Teste de dados é uma consulta que procura linhas que VIOLAM uma regra: se não devolve nenhuma, o teste passou; se devolve linhas, falhou, e as linhas mostram onde está o problema. Os testes básicos: unicidade (id sem repetição), não nulo, valores aceitos (status só pago ou cancelado), integridade referencial (todo cliente do pedido existe no cadastro) e regras de negócio (valor positivo). Eles rodam a cada execução, antes de os dados chegarem a quem consome (relembre a lição de qualidade de dados na prática). No exemplo, chega um registro ruim (valor negativo, com um id que já existia) e dois testes passam a falhar, apontando o id 4.',
            `# Testes de dados: cada teste e uma consulta que deve devolver ZERO linhas
testes = {
  'id_unico': "SELECT id FROM stg_pedidos GROUP BY id HAVING COUNT(*) > 1",
  'valor_positivo': "SELECT id FROM stg_pedidos WHERE valor <= 0",
  'status_valido': "SELECT id FROM stg_pedidos WHERE status NOT IN ('pago','cancelado')",
}
for nome, sql in testes.items():
    falhas = con.execute(sql).fetchall()
    print('teste', nome, '->', 'OK' if not falhas else 'FALHOU %s' % falhas)

# saída real:
# teste id_unico -> OK
# teste valor_positivo -> OK
# teste status_valido -> OK
# apos dado ruim, teste id_unico -> FALHOU [(4,)]
# apos dado ruim, teste valor_positivo -> FALHOU [(4,)]
# apos dado ruim, teste status_valido -> OK`
          ),
          sl(
            'Revisão, CI/CD, documentação e ambientes (ilustrativo)',
            'Revisão de código: toda mudança vai por um pedido de revisão (pull request) lido por outra pessoa, que olha regra de negócio, desempenho e dado pessoal. CI (integração contínua): a cada pedido, um processo automático roda os modelos e os testes num ambiente isolado e bloqueia a mudança se algo falhar. CD (entrega contínua): depois de aprovada, a mudança é publicada em produção por automação, sem alterações manuais. Documentação: descrições de modelos e colunas ficam junto do código, gerando o catálogo e a linhagem (veja a lição de catálogo e linhagem). Ambientes: dev (para desenvolver), e prod (o que alimenta relatórios), com credenciais e esquemas separados, para que um teste não sobrescreva dados de produção.\n\nExemplo ilustrativo no estilo dbt (NÃO executado aqui; confira a documentação do produto na versão em uso):',
            `-- models/marts/fct_receita.sql
{{ config(materialized='incremental', unique_key='cliente') }}
SELECT cliente, SUM(valor) AS receita, MAX(atualizado) AS ate
FROM {{ ref('stg_pedidos') }}
WHERE status = 'pago'
{% if is_incremental() %}
  AND atualizado > (SELECT MAX(ate) FROM {{ this }})
{% endif %}
GROUP BY cliente

# models/schema.yml
models:
  - name: stg_pedidos
    description: 'Pedidos limpos, um por linha'
    columns:
      - name: id
        tests: [unique, not_null]
      - name: cliente
        meta: {pii: pseudonimizado}`
          ),
          sl(
            'Segurança e privacidade no pipeline de transformações',
            'Segredos: credenciais do warehouse ficam no cofre ou em variáveis do ambiente de CI (<SEGREDO>), nunca no repositório; um segredo commitado fica no histórico do Git mesmo depois de apagado e deve ser considerado vazado e trocado. Dev sem dado pessoal: o ambiente de desenvolvimento deve usar dados fictícios, amostras mascaradas ou pseudonimizadas, e não uma cópia de produção; assim, quem desenvolve não precisa acessar dado pessoal. Minimização e mascaramento entram como modelos: o mart exposto a analistas pode já omitir ou mascarar colunas pessoais, e a camada staging pode fazer a pseudonimização. Marque colunas pessoais na documentação (como o meta do exemplo) para que o catálogo e a linhagem mostrem por onde o dado pessoal passa, o que facilita atender pedidos de eliminação. Testes e logs de CI não devem imprimir linhas com dado pessoal: mostre só contagens e ids. Esta é uma visão geral, e não substitui orientação jurídica sobre a LGPD.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em uma abordagem de transformações como código, o que é um modelo?', 'c', [
          'Um algoritmo de aprendizado de máquina treinado com os dados da empresa',
          'Uma cópia completa do banco de produção, mantida em outro servidor para testar mudanças',
          'Um arquivo versionado com um SELECT que descreve a tabela ou visão resultante',
          'Uma planilha com as regras de negócio escritas em texto livre, mantida pela equipe'
        ], 'No contexto ELT, modelo é a definição, em SQL e sob versionamento, de uma tabela derivada; as referências entre modelos permitem à ferramenta descobrir a ordem de execução. Não se trata de aprendizado de máquina. Uma cópia do banco não é um modelo. Regras em planilha são justamente o que se quer evitar, pois não são testáveis nem versionadas.'),
        mcq('q2', 'Um modelo incremental guarda a marca d\'água 2024-01-02 e, no dia seguinte, chega um pedido atrasado com data 2024-01-01. O que acontece com ele se o filtro for atualizado > marca?', 'b', [
          'Ele é incluído automaticamente, pois o banco compara as datas pela ordem de chegada das linhas',
          'Ele é ignorado pelo incremental; só reprocessar uma janela recente ou um full refresh o inclui',
          'Ele corrompe a marca d\'água e derruba o pipeline até alguém reiniciar o job',
          'Ele é movido para a data atual pelo próprio SQL durante a gravação da tabela'
        ], 'O filtro só pega linhas com data posterior à marca; um registro atrasado fica de fora até que se reprocesse uma janela recente ou se faça full refresh. A comparação é por valor da data, não por chegada. A marca d\'água não é corrompida por isso. O SQL não altera datas por conta própria.'),
        mcq('q3', 'Um teste de unicidade de id devolveu uma linha com o id 4. O que isso significa?', 'c', [
          'O teste passou: o id 4 é o único id considerado válido, e as demais linhas foram descartadas',
          'O teste não rodou, pois os testes bem-sucedidos devolvem uma linha de confirmação',
          'Falhou: há mais de uma linha com id 4, e a linha devolvida mostra exatamente onde investigar o problema',
          'O teste mediu a quantidade de linhas da tabela e o resultado foi 4 linhas'
        ], 'Teste de dados é uma consulta que devolve as linhas que violam a regra; qualquer linha devolvida é falha, e o id aponta o problema. Passar significa zero linhas. O resultado não é uma contagem nem um valor aprovado.'),
        fill('q4', 'Complete a criação do modelo de staging que apenas salva a consulta, sem guardar dados:', `CREATE ___ stg_pedidos AS
SELECT id, cliente, valor, status, atualizado
FROM raw_pedidos
WHERE valor IS NOT NULL`, ['view', 'VIEW'], 'Uma VIEW guarda só a definição da consulta e executa a cada uso, ideal para limpezas leves; a tabela física, em contraste, grava o resultado.'),
        mcq('q5', 'Por que o ambiente de desenvolvimento deve ficar separado da produção e usar dados fictícios ou mascarados?', 'a', [
          'Para que testes não sobrescrevam produção e ninguém use dado pessoal real sem necessidade',
          'Porque dados fictícios fazem as consultas rodarem mais rápido e gastarem menos armazenamento',
          'Porque a produção não aceita código versionado em Git, só alterações manuais',
          'Porque ambientes separados dispensam a revisão de código antes da publicação'
        ], 'A separação protege a produção de erros e a minimização evita dar acesso desnecessário a dado pessoal. Dados fictícios não aceleram nada por si. Produção recebe código versionado normalmente, e a revisão continua necessária em qualquer ambiente.'),
        mcq('q6', 'Num fluxo de CI/CD, uma alteração em um modelo faz um teste de dados falhar no ambiente isolado. Qual é o resultado esperado?', 'c', [
          'A mudança é publicada em produção e o teste é ignorado para não atrasar',
          'O teste é apagado automaticamente para que o pedido consiga ser aprovado',
          'A mudança é bloqueada até a correção, e nada é publicado em produção',
          'A produção é reconstruída do zero para compensar a falha detectada no teste'
        ], 'O objetivo do CI é impedir que mudanças que quebram regras cheguem à produção: a falha bloqueia a aprovação. Publicar ignorando o teste anula o sentido do processo. Apagar testes esconde o problema, e reconstruir a produção não corrige o modelo.'),
        mcq('q7', 'A regra de negócio da receita mudou (cancelamentos passam a ser descontados) e o histórico inteiro precisa refletir a nova regra. Qual estratégia é a mais adequada para o modelo incremental?', 'a', [
          'Fazer um full refresh, recalculando todo o histórico com a nova regra',
          'Rodar só o incremental normal, pois ele corrige os dados antigos sozinho',
          'Mudar a marca d\'água para a data de amanhã',
          'Apagar o teste de unicidade para evitar conflitos'
        ], 'Incremental só processa dado novo; mudar a regra deixa o histórico calculado com a regra antiga, então é preciso recalcular tudo (full refresh). O incremental normal não revisita o passado. Mover a marca d\'água para o futuro pularia dados. O teste de unicidade não tem relação com a mudança.'),
        fill('q8', 'Complete a referência a outro modelo, no estilo dbt (ilustrativo):', `SELECT * FROM {{ ___('stg_pedidos') }}`, ['ref'], 'ref(\'nome_do_modelo\') declara a dependência entre modelos; a ferramenta usa isso para montar a ordem de execução e o grafo de linhagem (conforme a documentação do produto na versão em uso).')
      ]
    },
    {
      id: 'bdi-36-qualidade-de-dados-na-pratica',
      title: 'Qualidade de dados na prática',
      goal: 'Escrever testes de dados e contratos de dados, e decidir o que fazer quando uma regra de validação falha.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é qualidade de dados',
            'Qualidade de dados é o grau em que os dados servem ao uso para o qual foram coletados. Ela se mede em dimensões: COMPLETUDE (campos obrigatórios preenchidos), UNICIDADE (sem duplicatas indevidas), VALIDADE (valores dentro do formato e da faixa permitidos), CONSISTÊNCIA (o mesmo fato não se contradiz entre tabelas) e FRESCOR (os dados chegaram a tempo). Exemplo: uma tabela de pedidos com valor negativo falha em validade; com dois pedidos de mesmo id falha em unicidade. Erro comum: achar que qualidade é "limpar uma vez"; dados novos chegam todo dia e precisam ser testados todo dia.'
          ),
          sl(
            'Testes de dados',
            'Um teste de dados é uma regra automática que verifica uma expectativa sobre os dados e responde passou ou falhou, como um teste unitário de código. Os mais comuns: not null (coluna obrigatória), unique (chave sem repetição), faixa (idade entre 0 e 120), conjunto permitido (status só pode ser "novo", "pago" ou "cancelado") e integridade referencial (todo cliente_id do pedido existe na tabela de clientes). Cada teste devolve quantas linhas violam a regra, e não só um sim ou não, porque 1 linha ruim em 10 milhões e 40% de linhas ruins pedem reações diferentes.'
          ),
          sl(
            'Contratos de dados',
            'Um contrato de dados é um acordo explícito entre quem PRODUZ um conjunto de dados e quem o CONSOME: schema (nomes e tipos das colunas), significado de cada campo, regras de qualidade, frequência de entrega (SLA) e um dono responsável. O contrato transforma expectativas implícitas em algo testável: se o produtor renomeia uma coluna ou muda a unidade de reais para centavos, o contrato é quebrado e a mudança deve ser combinada antes, não descoberta depois por um painel errado. Mudanças compatíveis (adicionar coluna opcional) são toleradas; mudanças incompatíveis (remover ou mudar tipo) exigem nova versão do contrato.'
          ),
          sl(
            'Checagens em Python',
            'O código abaixo implementa cinco regras sobre dados fictícios. Cada função recebe a lista de linhas e devolve os IDS das linhas que violam a regra (nunca o valor da linha, pois e-mails e outros campos podem ser dados pessoais e não devem ir parar em logs de falha). O teste do e-mail usa uma expressão regular simples, só para ilustrar. Execução real, biblioteca padrão.',
            `import re

rows = [
    {'id': 1, 'email': 'usuario1@example.com', 'idade': 34, 'status': 'pago'},
    {'id': 2, 'email': None, 'idade': 29, 'status': 'novo'},
    {'id': 3, 'email': 'usuario3@example.com', 'idade': 210, 'status': 'pago'},
    {'id': 3, 'email': 'usuario4@example.com', 'idade': 41, 'status': 'enviado'},
    {'id': 5, 'email': 'sem-arroba', 'idade': 52, 'status': 'cancelado'},
]

def nao_nulo(rows, col):
    return [r['id'] for r in rows if r[col] is None]

def unico(rows, col):
    vistos, dup = set(), set()
    for r in rows:
        (dup if r[col] in vistos else vistos).add(r[col])
    return sorted(dup)

def faixa(rows, col, lo, hi):
    return [r['id'] for r in rows if not (lo <= r[col] <= hi)]

def conjunto(rows, col, validos):
    return [r['id'] for r in rows if r[col] not in validos]

def formato_email(rows):
    pad = re.compile(r'^[^@\\s]+@[^@\\s]+\\.[a-z]+$')
    return [r['id'] for r in rows if r['email'] is not None and not pad.match(r['email'])]

testes = {
    'email nao nulo': nao_nulo(rows, 'email'),
    'id unico': unico(rows, 'id'),
    'idade 0..120': faixa(rows, 'idade', 0, 120),
    'status valido': conjunto(rows, 'status', {'novo', 'pago', 'cancelado'}),
    'formato email': formato_email(rows),
}
for nome, falhas in testes.items():
    print(f"{nome:15} -> {'OK' if not falhas else 'FALHOU'} ids_com_problema={falhas}")

# Saída real (executado):
# email nao nulo  -> FALHOU ids_com_problema=[2]
# id unico        -> FALHOU ids_com_problema=[3]
# idade 0..120    -> FALHOU ids_com_problema=[3]
# status valido   -> FALHOU ids_com_problema=[3]
# formato email   -> FALHOU ids_com_problema=[5]`
          ),
          sl(
            'O que fazer quando um teste falha',
            'Falhar não precisa significar parar tudo. Três reações: (1) BLOQUEAR o pipeline, quando o dado ruim causaria dano maior (um total financeiro errado vai para o balanço); (2) QUARENTENA: separar as linhas ruins numa tabela à parte para análise e seguir com as boas; (3) ALERTAR e seguir, para regras de severidade baixa. Cada regra deve ter uma severidade (erro ou aviso) e, quando fizer sentido, um limiar: "até 0,1% de e-mails nulos é aviso; acima disso é erro". Registre no log o nome da regra, a contagem e os ids, nunca o conteúdo de campos pessoais.'
          ),
          sl(
            'Onde e quando testar',
            'Teste nas FRONTEIRAS: na entrada (dado bruto recém-ingerido: formato, completude), entre transformações (depois de um join, o número de linhas explodiu?) e na saída (métricas finais batem com a fonte?). Quanto mais cedo o problema é pego, menos tabelas derivadas ficam contaminadas. Erros comuns: testar só uma amostra pequena e deixar passar o problema raro, escrever regras que ninguém sabe a quem pertencem (sem dono, ninguém corrige) e tratar todo teste como bloqueante, o que gera tanto alarme falso que a equipe passa a ignorar os alertas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma tabela de pedidos traz dois registros com o mesmo pedido_id, ambos com valores diferentes. Qual dimensão de qualidade foi violada?', 'd', [
          'Completude, pois faltam colunas obrigatórias em um dos dois registros duplicados',
          'Frescor, pois o segundo registro chegou depois e tornou o primeiro desatualizado',
          'Validade, pois o valor está fora da faixa permitida para o tipo numérico',
          'Unicidade, pois uma chave que deveria identificar um único pedido aparece repetida'
        ], 'Chave repetida é problema de unicidade. Completude trata de campo vazio, validade de formato ou faixa e frescor de atraso na chegada; nenhum deles descreve duplicata de chave.'),
        mcq('q2', 'O que um contrato de dados acrescenta em relação a apenas documentar as colunas num wiki?', 'a', [
          'Transforma expectativas em regras testáveis, com versão e dono',
          'Garante que os dados não terão erros, já que o produtor assume a responsabilidade legal por eles',
          'Substitui os testes de dados, pois o schema já cobre as regras de qualidade possíveis',
          'Obriga o consumidor a copiar os dados para uma tabela própria antes de qualquer análise'
        ], 'O contrato é um acordo verificável (schema, semântica, SLA, dono) e versionado. Ele não elimina erros nem substitui testes: ao contrário, é a base dos testes. Copiar dados não faz parte dele.'),
        mcq('q3', 'O produtor passa a enviar o campo valor em centavos, antes enviava em reais, mantendo nome e tipo da coluna. O que isso é?', 'c', [
          'Uma mudança compatível, porque nome e tipo da coluna continuam exatamente iguais',
          'Uma melhoria de qualidade, pois inteiros em centavos evitam erros de arredondamento',
          'Uma mudança de significado que quebra o contrato, mesmo com o schema idêntico',
          'Um problema de frescor, pois consumidores antigos receberão os valores com atraso'
        ], 'Contrato inclui semântica e unidade, não só nome e tipo. Trocar reais por centavos distorce todo cálculo do consumidor e exige nova versão combinada. Não é frescor nem mudança compatível.'),
        fill('q4', 'Complete com o tipo de teste que verifica se a coluna não pode ter valores vazios (resposta em inglês).', `# regra: coluna obrigatória
teste = '___'   # not null
falhas = [r['id'] for r in rows if r['email'] is None]`, ['not null', 'not_null', 'notnull'], 'O teste que exige preenchimento é not null (não nulo), a regra de completude para colunas obrigatórias.'),
        mcq('q5', 'Uma regra de validade de e-mail falhou em 0,02% das linhas, e a equipe definiu que até 0,1% é aviso. Qual reação segue a política?', 'b', [
          'Parar o pipeline inteiro até a origem corrigir os registros inválidos',
          'Registrar aviso com contagem e ids, seguir o pipeline e acompanhar a tendência',
          'Apagar silenciosamente as linhas inválidas para que a contagem final fique zerada',
          'Gravar o e-mail inválido completo no log para facilitar a investigação da equipe'
        ], 'Abaixo do limiar de erro, a política é avisar e seguir, registrando contagem e ids. Bloquear tudo seria desproporcional; apagar sem rastro esconde o problema; logar o e-mail expõe dado pessoal nos logs.'),
        mcq('q6', 'Por que as funções de teste do slide de código devolvem os ids das linhas problemáticas e não as linhas completas?', 'd', [
          'Porque ids ocupam menos memória e esse é o único motivo técnico para a escolha',
          'Porque a linguagem Python não permite devolver dicionários a partir de funções simples',
          'Porque as linhas completas só podem ser lidas pelo banco de dados e não pelo código',
          'Para não espalhar dados pessoais em logs de falha, mantendo a investigação possível'
        ], 'Com o id é possível localizar a linha na fonte, com acesso controlado, sem copiar e-mails ou outros campos pessoais para logs amplamente acessíveis. Python devolve dicionários normalmente; memória não é o motivo central.'),
        mcq('q7', 'Onde faz mais sentido adicionar uma checagem do número de linhas antes e depois de um join?', 'b', [
          'No painel final, depois que as tabelas derivadas já foram publicadas',
          'Entre transformações, para pegar duplicação ou perda de linhas antes de contaminar tabelas derivadas',
          'Na ingestão, pois depois dela o dado não muda mais de volume',
          'Em ponto algum, pois joins preservam o número de linhas da tabela da esquerda e nada precisa ser conferido depois'
        ], 'Um join com chave repetida multiplica linhas; checar volume entre transformações detecta isso cedo. Esperar o painel deixa o erro propagado, e joins não preservam linhas quando a chave do outro lado se repete.'),
        fill('q8', 'Complete com a reação de separar as linhas inválidas em outra tabela e seguir com as válidas (uma palavra).', `# estratégia de falha parcial
estrategia = '___'   # separa as linhas ruins para análise posterior
if falhas:
    destino = 'tabela_' + estrategia`, ['quarentena', 'quarantine'], 'Quarentena isola as linhas ruins para análise sem parar o fluxo das boas, ao contrário de bloquear tudo ou ignorar o problema.')
      ]
    },
    {
      id: 'bdi-37-observabilidade-de-dados',
      title: 'Observabilidade de dados',
      goal: 'Monitorar frescor, volume, distribuição e schema drift de tabelas e configurar alertas que ajudam em vez de atrapalhar.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Do teste ao monitoramento contínuo',
            'Testes de dados verificam regras que você já conhecia. Observabilidade de dados é o monitoramento contínuo da saúde das tabelas para detectar também o que você NÃO previu, e entender onde e por que quebrou. Os sinais mais usados são cinco: FRESCOR (quando chegou o último dado), VOLUME (quantas linhas chegaram), DISTRIBUIÇÃO (a forma dos valores mudou?), SCHEMA (colunas e tipos mudaram?) e LINHAGEM (de onde vem e para onde vai). Exemplo real de dor: o painel de vendas está "verde", mas a tabela parou de atualizar ontem; ninguém viu porque nenhuma consulta falhou.'
          ),
          sl(
            'Frescor e volume',
            'Frescor é a idade do dado mais recente: agora menos o carimbo de tempo da última linha ou da última carga. Cada tabela tem um limite aceitável, o SLA de frescor ("atualiza a cada hora, tolerância de 2 horas"). Volume é a contagem de linhas por carga; compara-se com o comportamento histórico (a média e a variação dos últimos dias, respeitando sazonalidade como fim de semana). Queda brusca de volume costuma indicar fonte quebrada; salto brusco costuma indicar duplicação. Erro comum: usar limite fixo para tudo, quando o normal de um domingo é diferente do de uma segunda.'
          ),
          sl(
            'Distribuição e schema drift',
            'Distribuição olha o conteúdo: percentual de nulos, valores distintos, média, mínimo e máximo de cada coluna. Se a média do valor do pedido salta de 100 para 100.000, provavelmente a unidade mudou, mesmo com o volume normal. Schema drift (deriva de schema) é a mudança não planejada na estrutura: coluna nova, removida, renomeada ou com tipo alterado. Detecta-se comparando o schema atual com o anterior ou com o contrato. O drift é perigoso porque pode não dar erro: uma coluna que passa a vir toda nula só aparece na análise de distribuição.'
          ),
          sl(
            'Simulação de monitores',
            'Abaixo, uma simulação em Python puro: oito dias de cargas fictícias, com um dia de queda de volume, um com o valor médio fora do padrão e um com coluna nova. A regra usa a média e o desvio padrão dos dias normais anteriores; é só um exemplo simples de limite estatístico, não a única forma de fazer. Execução real com biblioteca padrão.',
            `import statistics as st

dias = [
    {'dia': 1, 'linhas': 1000, 'valor_medio': 100.0, 'colunas': ('id', 'valor')},
    {'dia': 2, 'linhas': 1040, 'valor_medio': 102.0, 'colunas': ('id', 'valor')},
    {'dia': 3, 'linhas': 980,  'valor_medio': 99.0,  'colunas': ('id', 'valor')},
    {'dia': 4, 'linhas': 1010, 'valor_medio': 101.0, 'colunas': ('id', 'valor')},
    {'dia': 5, 'linhas': 120,  'valor_medio': 100.0, 'colunas': ('id', 'valor')},
    {'dia': 6, 'linhas': 1000, 'valor_medio': 100.0, 'colunas': ('id', 'valor')},
    {'dia': 7, 'linhas': 1020, 'valor_medio': 9800.0, 'colunas': ('id', 'valor')},
    {'dia': 8, 'linhas': 990,  'valor_medio': 101.0, 'colunas': ('id', 'valor', 'canal')},
]

hist_linhas, hist_valor = [], []
esperado = ('id', 'valor')
for d in dias:
    alertas = []
    if len(hist_linhas) >= 3:
        m, s = st.mean(hist_linhas), st.pstdev(hist_linhas)
        if abs(d['linhas'] - m) > 3 * max(s, 1):
            alertas.append(f"volume {d['linhas']} fora de {m:.0f} +- 3*{s:.0f}")
        mv, sv = st.mean(hist_valor), st.pstdev(hist_valor)
        if abs(d['valor_medio'] - mv) > 3 * max(sv, 1):
            alertas.append(f"valor medio {d['valor_medio']} fora do padrao")
    if d['colunas'] != esperado:
        novas = set(d['colunas']) - set(esperado)
        alertas.append(f"schema drift: colunas novas {sorted(novas)}")
    print(d['dia'], 'ALERTA:' if alertas else 'ok', '; '.join(alertas))
    if not alertas:           # so aprende com dias normais
        hist_linhas.append(d['linhas']); hist_valor.append(d['valor_medio'])

# Saída real (executado):
# 1 ok 
# 2 ok 
# 3 ok 
# 4 ok 
# 5 ALERTA: volume 120 fora de 1008 +- 3*22
# 6 ok 
# 7 ALERTA: valor medio 9800.0 fora do padrao
# 8 ALERTA: schema drift: colunas novas ['canal']`
          ),
          sl(
            'Alertas que ajudam',
            'Monitorar sem cuidado gera FADIGA DE ALERTA: tantos avisos que ninguém reage a nenhum. Boas práticas: alertar sobre o que importa para o consumidor (frescor de uma tabela usada em decisão diária, sim; coluna de depuração, não); dar severidade e um responsável (dono) a cada alerta; incluir contexto no aviso (tabela, métrica, valor atual, valor esperado, link para linhagem e runbook com o primeiro passo de investigação); agrupar alertas relacionados (uma fonte caída gera um alerta, não cinquenta tabelas derivadas gritando) e revisar regularmente os alertas que nunca levaram a ação, para ajustá-los ou removê-los. Logs de monitoramento guardam métricas agregadas, não conteúdo de linhas com dados pessoais.'
          ),
          sl(
            'Observabilidade e incidentes',
            'Quando um alerta dispara, o ciclo é: detectar, avaliar o impacto (quem consome essa tabela?), mitigar (pausar a publicação, voltar à versão anterior), corrigir a causa e registrar o aprendizado (post-mortem sem culpados). A linhagem, tema de outra lição, mostra o impacto a jusante. Um bom indicador de maturidade é o tempo entre o problema ocorrer e a equipe saber: se quem descobre é o executivo olhando o painel errado, falta observabilidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'A tabela de vendas recebe cargas normalmente de hora em hora, mas hoje a última carga foi há 9 horas e nenhuma consulta falhou. Qual sinal deveria alertar?', 'd', [
          'Distribuição, porque a média dos valores dos pedidos deixou de variar durante o dia',
          'Schema drift, porque as consultas deveriam ter falhado ao encontrar colunas ausentes',
          'Linhagem, porque a tabela perdeu seus consumidores a jusante sem aviso',
          'Frescor, porque a idade do dado mais recente passou do limite aceitável'
        ], 'O problema é atraso: o dado está velho, e isso é frescor. Sem carga nova nada muda de schema nem de distribuição, e as consultas continuam funcionando sobre dados antigos.'),
        mcq('q2', 'A carga de segunda-feira costuma ter 10 vezes mais linhas que a de domingo. Que cuidado a regra de volume precisa ter?', 'a', [
          'Comparar com o histórico do mesmo tipo de dia, respeitando a sazonalidade',
          'Usar um único limite fixo de linhas para todos os dias da semana, para simplificar a regra',
          'Desligar o alerta de volume nos domingos, já que o volume lá é menor que o esperado',
          'Comparar cada carga com a do dia imediatamente anterior'
        ], 'Sazonalidade exige comparar com o comportamento esperado para aquele dia. Limite fixo dispara em todo domingo; comparar só com o dia anterior faz domingo e segunda se estranharem toda semana.'),
        mcq('q3', 'O volume de linhas está normal, mas a média do valor do pedido saltou de 100 para 9.800. O que isso sugere?', 'a', [
          'Mudança na distribuição, possivelmente de unidade ou de lógica na origem',
          'Falta de dados, pois menos linhas causam médias mais altas',
          'Schema drift, porque o nome da coluna precisa ter mudado',
          'Problema de frescor, pois dados antigos tendem a ter valores maiores que os dados recentes'
        ], 'Volume normal com média muito diferente aponta para mudança de conteúdo (distribuição), como troca de unidade. Não houve queda de linhas nem atraso, e o schema pode estar idêntico.'),
        fill('q4', 'Complete com o nome da mudança não planejada na estrutura de uma tabela, como coluna nova ou tipo alterado (uma palavra).', `# comparacao entre o schema de ontem e o de hoje
if schema_hoje != schema_ontem:
    alerta('schema ___')   # em portugues: deriva de schema`, ['drift'], 'Schema drift (deriva de schema) é a alteração inesperada de colunas e tipos, que pode quebrar consumidores sem erro óbvio.'),
        mcq('q5', 'Uma fonte caiu e 50 tabelas derivadas dispararam alertas de frescor ao mesmo tempo. Qual melhoria reduz a fadiga de alerta?', 'c', [
          'Remover o alerta de frescor das tabelas derivadas definitivamente',
          'Enviar os 50 alertas para os integrantes das equipes da empresa',
          'Agrupar alertas relacionados e mostrar a causa raiz na fonte',
          'Aumentar a tolerância de frescor para vários dias nas tabelas'
        ], 'Agrupar por causa raiz usa a linhagem e entrega um alerta acionável. Remover ou afrouxar tudo cega o monitoramento; enviar a todos aumenta a fadiga.'),
        mcq('q6', 'Qual informação NÃO deve ser colocada nas mensagens de alerta e nos logs de monitoramento?', 'b', [
          'O nome da tabela e da métrica que ultrapassou o limite configurado',
          'Valores de campos com dados pessoais das linhas que causaram o problema',
          'A contagem de linhas esperada e a contagem observada na última carga',
          'O link para o runbook com o primeiro passo de investigação do incidente'
        ], 'Monitoramento trabalha com métricas agregadas; copiar conteúdo pessoal para alertas e logs amplia o acesso indevido. Nome, contagens e link para runbook são contexto útil sem expor ninguém.'),
        mcq('q7', 'No simulador, por que o código só adiciona ao histórico os dias sem alerta?', 'b', [
          'Porque dias com alerta são descartados dos relatórios finais por regra do sistema',
          'Para que dias anômalos não contaminem a média e o desvio usados como referência',
          'Porque a biblioteca statistics falha quando recebe valores muito diferentes entre si',
          'Para economizar memória, já que a lista de histórico não pode ter mais de dez itens'
        ], 'Se o dia anômalo entrasse no histórico, a média e o desvio seriam distorcidos e os próximos problemas passariam despercebidos. Nada a ver com limites da biblioteca ou de memória.'),
        fill('q8', 'Complete com o termo que designa receber tantos alertas que a equipe passa a ignorá-los: fadiga de ___.', `# problema classico de monitoramento
problema = 'fadiga de ___'   # excesso de avisos sem acao`, ['alerta', 'alertas'], 'Fadiga de alerta é o efeito de excesso de avisos de baixo valor, que leva a ignorar também os importantes.')
      ]
    },
    {
      id: 'bdi-38-catalogo-e-linhagem',
      title: 'Catálogo de dados e linhagem',
      goal: 'Entender catálogo de dados, linhagem de tabela e de coluna e metadados ativos, e consultar um grafo de linhagem em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema de achar e confiar nos dados',
            'Quando uma empresa tem milhares de tabelas, surgem três perguntas: que dados existem? Posso confiar neles? Quem os usa? Um CATÁLOGO DE DADOS é o inventário pesquisável dos dados da organização: para cada tabela, guarda nome, descrição, colunas, dono, classificação de sensibilidade, frescor, qualidade e exemplos de uso. É como o catálogo de uma biblioteca: sem ele, as pessoas recriam tabelas que já existem ou usam a errada. Erro comum: tratar catálogo como documento que se preenche uma vez; sem manutenção, vira cemitério de descrições desatualizadas.'
          ),
          sl(
            'Metadados: o que o catálogo guarda',
            'Metadados são dados sobre dados. Há três famílias. TÉCNICOS: schema, tipos, formato do arquivo, partições, tamanho. DE NEGÓCIO: descrição humana, glossário (o que é "cliente ativo"), dono, steward. OPERACIONAIS: quando foi atualizada, quantas linhas, resultado dos testes de qualidade, quem consultou. Metadados ATIVOS são metadados que o sistema usa para agir, e não só para mostrar: uma coluna marcada como "dado pessoal" mascara automaticamente em consultas de quem não tem permissão; uma tabela marcada como obsoleta gera aviso a quem a consulta.'
          ),
          sl(
            'Linhagem de dados',
            'Linhagem (lineage) é o mapa de onde o dado vem e para onde vai: quais tabelas alimentam quais, passando por quais transformações. A de TABELA mostra dependências entre tabelas. A de COLUNA vai além: diz que a coluna receita_liquida do painel vem de vendas.valor menos vendas.desconto. Para que serve: análise de IMPACTO (se eu mudar esta coluna, quem quebra?), análise de CAUSA RAIZ (este número está errado; de onde veio?), auditoria e privacidade (onde está o CPF e por onde ele se espalhou, essencial para atender pedidos de titulares). "A jusante" significa depois, nos consumidores; "a montante" significa antes, nas fontes.'
          ),
          sl(
            'Grafo de linhagem em Python',
            'A linhagem é naturalmente um GRAFO dirigido: nós são tabelas (ou colunas) e setas indicam "alimenta". O código abaixo guarda as setas em um dicionário e usa busca em profundidade para listar tudo que é afetado a jusante (impacto) e tudo que alimenta um nó (origem). Os nomes de tabelas e colunas são fictícios; execução real, biblioteca padrão.',
            `fluxo = {  # origem -> destinos que ela alimenta
    'raw.vendas.valor': ['silver.vendas.valor_brl'],
    'raw.vendas.desconto': ['silver.vendas.desconto_brl'],
    'silver.vendas.valor_brl': ['gold.receita.receita_liquida'],
    'silver.vendas.desconto_brl': ['gold.receita.receita_liquida'],
    'gold.receita.receita_liquida': ['painel.receita_mensal'],
    'raw.clientes.cpf': ['silver.clientes.cpf_hash'],
    'silver.clientes.cpf_hash': ['gold.clientes.id_anonimo'],
}

def a_jusante(no, grafo):
    achados, pilha = [], list(grafo.get(no, []))
    while pilha:
        atual = pilha.pop()
        if atual not in achados:
            achados.append(atual)
            pilha.extend(grafo.get(atual, []))
    return sorted(achados)

def a_montante(no, grafo):
    inverso = {}
    for origem, destinos in grafo.items():
        for d in destinos:
            inverso.setdefault(d, []).append(origem)
    return a_jusante(no, inverso)

print('Impacto de mudar raw.vendas.valor:')
for n in a_jusante('raw.vendas.valor', fluxo):
    print('  ', n)
print('Origens do painel.receita_mensal:')
for n in a_montante('painel.receita_mensal', fluxo):
    print('  ', n)
print('Por onde passa o CPF:', a_jusante('raw.clientes.cpf', fluxo))

# Saída real (executado):
# Impacto de mudar raw.vendas.valor:
#    gold.receita.receita_liquida
#    painel.receita_mensal
#    silver.vendas.valor_brl
# Origens do painel.receita_mensal:
#    gold.receita.receita_liquida
#    raw.vendas.desconto
#    raw.vendas.valor
#    silver.vendas.desconto_brl
#    silver.vendas.valor_brl
# Por onde passa o CPF: ['gold.clientes.id_anonimo', 'silver.clientes.cpf_hash']`
          ),
          sl(
            'Como a linhagem é coletada',
            'Há três caminhos. Por ANÁLISE do código SQL das transformações (lendo os comandos para descobrir quais colunas entram e saem). Por INSTRUMENTAÇÃO dos motores e orquestradores, que emitem eventos "este job leu A e escreveu B" em cada execução. E por DECLARAÇÃO manual, mais frágil, só para casos que as outras duas não alcançam. Limites: linhagem automática falha com código dinâmico, planilhas e processos fora da plataforma, então vale informar no catálogo o que é cobertura automática e o que é manual. A linhagem de coluna é mais cara de obter, mas é a que responde "onde está o CPF".'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma analista precisa saber se já existe uma tabela de clientes ativos antes de criar outra. Que recurso resolve melhor?', 'a', [
          'O catálogo de dados, com busca por nome, descrição e dono',
          'O log do orquestrador, que lista os horários de execução dos jobs e os nomes das tabelas gravadas',
          'Uma cópia da tabela de produção no ambiente de testes de cada analista',
          'A linhagem de coluna de uma tabela que ela já conhece, sem outras buscas'
        ], 'O catálogo é o inventário pesquisável com descrição e dono. O log do orquestrador não descreve conteúdo; copiar tabelas multiplica o problema; linhagem parte de algo já conhecido.'),
        mcq('q2', 'Qual item é um metadado de negócio, e não técnico ou operacional?', 'c', [
          'O tipo inteiro de 64 bits de uma coluna de identificador',
          'O horário da última atualização bem-sucedida da tabela',
          'A definição oficial de "cliente ativo" no glossário',
          'O tamanho total da tabela em gigabytes no armazenamento'
        ], 'Definições de glossário, donos e descrições humanas são metadados de negócio. Tipos e tamanhos são técnicos; horário de atualização é operacional.'),
        mcq('q3', 'O que torna um metadado "ativo"?', 'b', [
          'Ele é atualizado manualmente toda semana pela equipe de governança',
          'O sistema o usa para agir automaticamente, como mascarar uma coluna marcada como pessoal',
          'Ele aparece em destaque na tela inicial do catálogo para todos os usuários e é visto pelos usuários da organização',
          'Ele é escrito em formato JSON em vez de texto livre na descrição'
        ], 'Metadado ativo dispara comportamento em outros sistemas. Atualização manual, destaque na tela ou formato não mudam o que ele faz.'),
        fill('q4', 'Complete com o termo (em português) que designa o mapa de origem e destino dos dados entre tabelas e colunas.', `# fluxo origem -> destino
grafo = calcular_mapa(pipelines, tipo='___')   # em ingles: lineage`, ['linhagem', 'lineage'], 'Linhagem (lineage) é o rastro de onde o dado vem e para onde vai, base para análise de impacto e de causa raiz.'),
        mcq('q5', 'Uma equipe quer renomear a coluna raw.vendas.valor. Qual análise da linhagem responde se isso quebra algo?', 'a', [
          'Impacto a jusante: listar tudo que depende dessa coluna',
          'Origem a montante: listar as fontes que alimentam essa coluna',
          'Frescor: verificar quando a coluna foi atualizada pela última vez',
          'Volume: comparar o número de linhas antes e depois da renomeação'
        ], 'Quem consome a coluna está a jusante dela; é isso que será quebrado. A montante mostra de onde ela vem, o que não responde sobre consumidores. Frescor e volume são outros sinais.'),
        mcq('q6', 'Por que a linhagem de coluna é valiosa para a privacidade?', 'd', [
          'Elimina automaticamente os dados pessoais das tabelas que o receberam',
          'Substitui a necessidade de classificar dados por sensibilidade no catálogo, pois o rastro já indica o risco de cada coluna',
          'Permite que qualquer pessoa leia o conteúdo da coluna sem pedir permissão',
          'Mostra por onde o dado pessoal se espalhou, o que ajuda a atender pedidos de titulares'
        ], 'Saber os destinos de uma coluna pessoal permite localizar e tratar todas as cópias. A linhagem não apaga dados, não substitui a classificação e não concede acesso.'),
        mcq('q7', 'No código do slide, por que a função a_montante constrói um dicionário inverso?', 'd', [
          'Porque o dicionário original não aceita consultas por destino diretamente',
          'Porque inverter o grafo é necessário para remover ciclos antes de cada busca',
          'Porque a ordem alfabética dos nós só funciona depois de inverter o grafo',
          'Porque a busca a montante é a mesma busca a jusante sobre as setas invertidas'
        ], 'Inverter as setas transforma "quem me alimenta" em "quem eu alimento", reaproveitando a mesma função. Ciclos e ordem alfabética não têm relação com a inversão.'),
        fill('q8', 'Complete com a estrutura de dados que representa nós e setas, usada para modelar a linhagem (uma palavra, em português).', `# nos = tabelas, setas = "alimenta"
estrutura = '___'   # em ingles: graph`, ['grafo', 'graph'], 'Linhagem é um grafo dirigido: nós (tabelas ou colunas) ligados por setas de dependência.')
      ]
    },
    {
      id: 'bdi-39-governanca-de-dados',
      title: 'Governança de dados',
      goal: 'Definir donos, stewards, políticas, classificação e ciclo de vida para dados confiáveis e seguros.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é governança de dados',
            'Governança de dados é o conjunto de papéis, regras e processos que definem quem decide o quê sobre os dados e como eles são tratados do nascimento ao descarte. Não é uma ferramenta nem um comitê que atrasa tudo: é o que permite aumentar o uso dos dados sem perder controle. Sem governança surgem sintomas conhecidos: dois painéis com números diferentes para o mesmo indicador, ninguém sabendo a quem pedir correção, cópias de dados pessoais espalhadas e acessos concedidos "para sempre". Erro comum: confundir governança com TI; as decisões sobre dados são também do negócio.'
          ),
          sl(
            'Papéis: dono, steward e custodiante',
            'O DONO do dado (data owner) é a pessoa de negócio que responde pelo conjunto: decide quem pode acessar, para que finalidades e qual a qualidade mínima aceitável. O STEWARD (curador) cuida do dia a dia: mantém definições no glossário, resolve questões de qualidade, orienta quem usa. O CUSTODIANTE (custodian), em geral a equipe técnica, opera a infraestrutura: armazenamento, backups, controles de acesso, conforme as decisões do dono. Exemplo: dados de clientes têm como dona a diretoria comercial, steward do time de CRM e custodiante a plataforma de dados. Toda tabela precisa ter um dono nomeado; tabela sem dono é um risco. O TITULAR é outra coisa: a pessoa a quem os dados pessoais se referem.'
          ),
          sl(
            'Políticas e padrões',
            'Política é uma regra de alto nível ("dados pessoais só são acessados com finalidade justificada"); padrão é o detalhe aplicável ("colunas classificadas como pessoais são mascaradas por padrão"); procedimento é o passo a passo. Algumas políticas típicas em dados: nomenclatura e definições de métricas, qualidade mínima para publicar, retenção por tipo de dado, quem aprova acesso a dados sensíveis, como compartilhar com terceiros. Política sem automação vira papel; o ideal é que a plataforma imponha a regra (por exemplo, impedir publicar tabela sem dono e sem classificação).'
          ),
          sl(
            'Classificação de dados',
            'Classificar é rotular cada conjunto ou coluna pelo nível de sensibilidade, para que os controles sejam proporcionais ao risco. Um esquema comum tem quatro níveis: PÚBLICO (pode ser divulgado), INTERNO (uso da organização), CONFIDENCIAL (vazamento causa dano relevante, como contratos e dados pessoais) e RESTRITO (dados muito sensíveis, como dados pessoais sensíveis segundo a LGPD, por exemplo saúde, ou segredos de negócio, com acesso mínimo). O rótulo guia criptografia, mascaramento, retenção e quem pode ver. Atenção: classificar tudo como confidencial para "ficar seguro" gera tanta restrição que as pessoas contornam as regras, e o que é realmente crítico perde destaque.'
          ),
          sl(
            'Ciclo de vida dos dados',
            'Dados têm ciclo de vida: CRIAÇÃO ou coleta, ARMAZENAMENTO e uso, COMPARTILHAMENTO, ARQUIVAMENTO (guardar barato e raramente acessado) e DESCARTE (eliminar com segurança). A governança define o que acontece em cada fase: por quanto tempo guardar (retenção), quando mover para armazenamento frio, quando eliminar e como provar a eliminação. Guardar para sempre "porque pode servir um dia" aumenta custo e risco, em especial com dados pessoais, para os quais a LGPD pede que o tratamento se limite ao necessário. Visão geral apenas; para aplicação a um caso concreto, consulte a área jurídica.'
          ),
          sl(
            'Governança que funciona',
            'Governança bem-sucedida é pragmática: começa pelos dados mais críticos e sensíveis, e não por todo o lago; usa o catálogo como lugar único de donos, definições e classificações; mede indicadores simples (percentual de tabelas com dono, com classificação, com testes de qualidade); automatiza o cumprimento das regras na plataforma e cria um caminho fácil para fazer o certo (um pedido de acesso rápido evita atalhos como compartilhar planilhas). Revise acessos periodicamente e registre exceções com prazo de validade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quem decide quem pode acessar um conjunto de dados de clientes e para que finalidades?', 'b', [
          'O custodiante, por ser quem opera o armazenamento dos dados e conhece cada permissão concedida',
          'O dono do dado, em geral uma pessoa da área de negócio',
          'O steward, que decide sozinho sobre os pedidos de acesso',
          'Qualquer analista que tenha criado um painel com esses dados'
        ], 'Cabe ao dono decidir acesso e finalidades; o custodiante executa tecnicamente e o steward cuida do dia a dia e das definições. Quem apenas usa os dados não decide sobre eles.'),
        mcq('q2', 'A equipe de plataforma mantém backups, cuida do armazenamento e implementa os controles de acesso aprovados pelo dono. Qual é esse papel?', 'a', [
          'Custodiante',
          'Dono do dado',
          'Steward',
          'Titular dos dados'
        ], 'Quem opera a infraestrutura segundo decisões do dono é o custodiante. Dono decide; steward cura definições e qualidade; titular é a pessoa a quem os dados se referem.'),
        mcq('q3', 'Qual exemplo descreve um padrão (e não uma política de alto nível)?', 'a', [
          'Colunas classificadas como pessoais são mascaradas por padrão nas consultas',
          'Os dados pessoais só devem ser tratados quando houver necessidade justificada',
          'A organização valoriza o uso responsável e ético dos dados',
          'Todo dado deve ter um responsável claramente identificado'
        ], 'Padrão é o detalhe aplicável e verificável (mascarar colunas classificadas). As demais frases são princípios e políticas amplas, sem regra técnica concreta.'),
        fill('q4', 'Complete com o papel que cuida do dia a dia das definições e da qualidade no glossário, o curador dos dados (termo em inglês).', `# papeis de governanca
papel_que_cuida_das_definicoes = '___'   # em portugues: curador`, ['steward', 'data steward'], 'O steward (curador) mantém definições, orienta o uso e resolve questões de qualidade, enquanto o dono decide e o custodiante opera.'),
        mcq('q5', 'Uma equipe classifica todas as tabelas como confidenciais "por garantia". Qual consequência é mais provável?', 'a', [
          'As pessoas contornam as regras, e o que é realmente crítico perde destaque',
          'A segurança melhora automaticamente, pois mais restrição equivale a mais proteção',
          'O custo de armazenamento cai, porque dados confidenciais ocupam menos espaço',
          'O catálogo passa a ter linhagem de coluna sem esforço adicional da equipe'
        ], 'Classificação sem critério dilui o rótulo e incentiva atalhos. Restringir tudo não aumenta a proteção real, nem reduz custo, nem cria linhagem.'),
        mcq('q6', 'Por que a governança define retenção e descarte, e não apenas armazenamento?', 'c', [
          'Porque o descarte é a única fase do ciclo de vida que importa para a LGPD',
          'Porque dados antigos perdem automaticamente o valor depois de um ano de uso',
          'Guardar dados indefinidamente aumenta custo e risco',
          'Porque arquivos grandes não podem ser lidos depois de certo tempo guardados'
        ], 'Reter sem necessidade custa dinheiro e amplia o impacto de um vazamento, e para dados pessoais o tratamento deve se limitar ao necessário. As outras afirmações são falsas ou exageradas.'),
        mcq('q7', 'Qual indicador mede a maturidade de governança de forma simples e útil?', 'a', [
          'Percentual de tabelas com dono, classificação e testes de qualidade definidos',
          'Quantidade total de reuniões de governança realizadas por trimestre',
          'Número de páginas das políticas publicadas na intranet da organização',
          'Tamanho em terabytes do lago de dados no fim do ano'
        ], 'Cobertura de dono, classificação e testes mostra se as regras chegam aos dados reais. Reuniões, páginas e tamanho não indicam se há controle efetivo.'),
        fill('q8', 'Complete com o nível de classificação mais sensível do esquema do curso, para dados de acesso mínimo.', `niveis = ['publico', 'interno', 'confidencial', '___']
# o ultimo nivel exige o menor numero de acessos`, ['restrito'], 'Restrito é o nível mais alto do esquema apresentado, com acesso mínimo para dados muito sensíveis.')
      ]
    },
    {
      id: 'bdi-58-dados-mestres-e-resolucao-de-entidades',
      title: 'Dados mestres e resolução de entidades',
      goal: 'Entender MDM e registro dourado, deduplicação exata e aproximada (normalização, similaridade, bloqueio), os riscos de falso positivo e os cuidados de privacidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O mesmo cliente em cinco lugares',
            'Em qualquer organização a mesma pessoa, produto ou empresa aparece em vários sistemas, escrita de jeitos diferentes: \'Maria da Silva\', \'MARIA SILVA\', \'Maria D. Silva\'. Contá-las como três clientes distorce métricas, duplica contatos e quebra análises. Dados mestres (master data) são os dados de entidades centrais e compartilhadas do negócio (clientes, produtos, fornecedores, locais), que mudam pouco e são usados em muitos processos. MDM (Master Data Management) é o conjunto de processos e ferramentas para manter uma versão única e confiável dessas entidades. O resultado de unir os registros duplicados é o registro dourado (golden record): a versão consolidada, com a melhor informação de cada fonte. Resolução de entidades (entity resolution) é a técnica de descobrir quais registros se referem à mesma entidade do mundo real. Esta lição implementa o essencial em Python puro, com dados fictícios (nomes genéricos e e-mails de example.com). Relembre governança de dados: MDM é uma de suas práticas.'
          ),
          sl(
            'Normalizar e deduplicar de forma exata',
            'Deduplicação exata: considerar duplicados os registros com o mesmo valor em um campo identificador (por exemplo, o e-mail). Só funciona depois de normalizar, isto é, padronizar o texto antes de comparar: tudo em minúsculas, sem acentos, sem espaços repetidos ou nas pontas. Sem normalização, \'Maria.Silva@example.com\' e \'maria.silva@example.com\' parecem diferentes. A função abaixo usa unicodedata para separar letras de acentos (NFKD) e descartar os acentos, e uma expressão regular para colapsar espaços. Resultado: os registros 1 e 2 (mesmo e-mail com caixa diferente) e 5 e 6 (mesmo e-mail) são agrupados. Mas o 3 (outro e-mail) escapou: a exata não pega variações do identificador.',
            `registros = [
    {'id': 1, 'nome': 'Maria da Silva',  'email': 'maria.silva@example.com', 'cidade': 'Norte'},
    {'id': 2, 'nome': 'MARIA SILVA',     'email': 'Maria.Silva@example.com', 'cidade': 'Norte'},
    {'id': 3, 'nome': 'Maria D. Silva',  'email': 'm.silva@example.com',     'cidade': 'Norte'},
    {'id': 4, 'nome': 'Mario da Silva',  'email': 'mario.silva@example.com', 'cidade': 'Norte'},
    {'id': 5, 'nome': 'João Pereira',    'email': 'joao.p@example.com',      'cidade': 'Sul'},
    {'id': 6, 'nome': 'Joao  Pereira',   'email': 'joao.p@example.com',      'cidade': 'Sul'},
]

def normaliza(txt):
    txt = unicodedata.normalize('NFKD', txt).encode('ascii', 'ignore').decode()
    txt = re.sub(r'\\s+', ' ', txt.lower()).strip()
    return txt

# 1) Deduplicacao EXATA depois de normalizar o e-mail
por_email = {}
for r in registros:
    por_email.setdefault(normaliza(r['email']), []).append(r['id'])
print('grupos por e-mail normalizado:', [ids for ids in por_email.values() if len(ids) > 1])

# saída real:
# grupos por e-mail normalizado: [[1, 2], [5, 6]]`
          ),
          sl(
            'Deduplicação aproximada: similaridade de texto',
            'Quando não há identificador confiável, comparamos nomes parecidos. A similaridade de texto devolve um número entre 0 (nada em comum) e 1 (idêntico). Aqui usamos difflib.SequenceMatcher(...).ratio(), da biblioteca padrão, que mede a proporção de caracteres em sequências comuns; existem outras medidas (distância de edição, similaridade fonética), cada uma com pontos fortes e fracos. Define-se um limiar: acima dele, o par é candidato a duplicado. A escolha do limiar é um compromisso: baixo demais junta pessoas diferentes (falsos positivos); alto demais deixa duplicados escaparem (falsos negativos). Normalize antes de comparar.',
            `def sim(a, b):
    return difflib.SequenceMatcher(None, normaliza(a), normaliza(b)).ratio()`
          ),
          sl(
            'Bloqueio: não comparar todos com todos',
            'Comparar todos os pares de n registros exige n(n-1)/2 comparações, crescendo com o quadrado de n: com um milhão de registros são cerca de meio trilhão de pares, inviável. Bloqueio (blocking) divide os registros em blocos por uma chave barata (aqui: cidade e primeira letra do nome normalizado) e só compara dentro de cada bloco, apostando que duplicados verdadeiros caem no mesmo bloco. O custo da aposta: se a chave de bloqueio tiver erro (cidade escrita diferente, nome com a primeira letra errada), o par nunca é comparado. Por isso se usam várias chaves de bloqueio. No exemplo, os pares caem de 15 para 7.',
            `blocos = {}
for r in registros:   # bloqueio: mesma cidade + primeira letra do nome normalizado
    blocos.setdefault((r['cidade'], normaliza(r['nome'])[0]), []).append(r)
print('blocos:', {k: [r['id'] for r in v] for k, v in blocos.items()})
todos_pares = len(list(combinations(registros, 2)))
pares = [(a, b) for v in blocos.values() for a, b in combinations(v, 2)]
print('pares sem bloqueio:', todos_pares, '| com bloqueio:', len(pares))
for a, b in pares:
    print(a['id'], b['id'], 'sim = %.2f' % sim(a['nome'], b['nome']))

# saída real:
# blocos: {('Norte', 'm'): [1, 2, 3, 4], ('Sul', 'j'): [5, 6]}
# pares sem bloqueio: 15 | com bloqueio: 7
# 1 2 sim = 0.88
# 1 3 sim = 0.93
# 1 4 sim = 0.93
# 2 3 sim = 0.88
# 2 4 sim = 0.88
# 3 4 sim = 0.86
# 5 6 sim = 1.00`
          ),
          sl(
            'Falso positivo e o registro dourado',
            'Olhe a saída anterior: \'Maria da Silva\' (1) e \'Mario da Silva\' (4) têm similaridade 0,93, MAIOR que a de \'Maria da Silva\' e \'MARIA SILVA\' (0,88), que são a mesma pessoa. Um limiar de 0,90 juntaria duas pessoas diferentes e deixaria passar uma duplicata verdadeira: a similaridade textual sozinha não basta. Mesclar errado é grave: o histórico e os dados pessoais de uma pessoa passam para o cadastro de outra. Defesas: combinar sinais (nome mais e-mail, data de nascimento, telefone), usar limiares em faixas (acima de X: junta automático; entre Y e X: fila de revisão humana; abaixo: não junta) e registrar a origem de cada mescla.\n\nRegistro dourado: para cada campo, uma regra de sobrevivência escolhe o valor (o mais completo, o mais recente, o da fonte mais confiável). Guarde os identificadores dos registros de origem (linhagem) para poder desfazer uma mescla errada. Aqui o grupo 1, 2 e 3 vira um registro:',
            `grupo = [r for r in registros if r['id'] in (1, 2, 3)]
dourado = {'nome': max((r['nome'] for r in grupo), key=len), 'email': normaliza(grupo[0]['email'])}
print('registro dourado:', dourado)

# saída real:
# registro dourado: {'nome': 'Maria da Silva', 'email': 'maria.silva@example.com'}`
          ),
          sl(
            'Privacidade, LGPD e segurança',
            'Resolução de entidades é um processo de dado pessoal por natureza: junta informações sobre pessoas. Cuidados: (1) finalidade e minimização: use só os campos necessários para decidir se dois registros são a mesma pessoa; (2) pseudonimização: para cruzar bases, compare identificadores transformados com HMAC e uma chave guardada em cofre (placeholder <CHAVE> abaixo); isso reduz a exposição, mas pseudonimizar NÃO é anonimizar: quem tem a chave, ou outros dados, ainda pode reidentificar, e o dado continua pessoal sob a LGPD; (3) o risco de unir bases: o registro dourado concentra mais informação sobre cada pessoa do que qualquer fonte isolada, aumentando o dano de um vazamento e o risco de reidentificação, então restrinja o acesso e audite; (4) direitos do titular: correções e eliminações pedidas por uma pessoa precisam se propagar para o registro dourado e para as fontes, e a linhagem de origem torna isso possível; (5) falsos positivos podem expor dados de uma pessoa a outra. Visão geral, que não substitui orientação jurídica.',
            `CHAVE = b'<CHAVE>'   # placeholder: em producao vem de um cofre de segredos
print('chave de cruzamento:', hmac.new(CHAVE, normaliza('maria.silva@example.com').encode(), hashlib.sha256).hexdigest()[:16])

# saída real:
# chave de cruzamento: 437e5f7ba889afab`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é o registro dourado (golden record) em MDM?', 'a', [
          'A versão consolidada de uma entidade, reunindo a melhor informação de cada registro duplicado',
          'O registro mais antigo do banco, mantido protegido contra qualquer alteração futura pelo sistema',
          'Uma cópia de segurança criptografada do cadastro, guardada fora do ambiente de produção',
          'O registro com mais campos preenchidos entre os duplicados, escolhido sem outra regra'
        ], 'O registro dourado é o resultado da unificação: para cada campo, regras de sobrevivência escolhem o melhor valor. Não é o mais antigo nem é backup. Escolher só pelo número de campos preenchidos é uma regra possível, mas não define o conceito, que depende de regras por campo.'),
        mcq('q2', 'Dois cadastros trazem \'Maria.Silva@Example.com\' e \'maria.silva@example.com\'. Por que a normalização antes de comparar é importante?', 'd', [
          'Porque a normalização apaga o e-mail do cadastro e mantém só o nome da pessoa',
          'Porque a comparação só funciona com textos em maiúsculas, e a normalização converte tudo para esse formato',
          'Porque normalizar altera o e-mail original gravado na fonte para o formato novo',
          'Porque caixa, acentos e espaços diferentes fazem registros iguais parecerem distintos'
        ], 'Padronizar o texto elimina variações irrelevantes e permite à comparação exata reconhecer o mesmo identificador. A normalização não apaga o dado nem altera a fonte, pois é feita só para comparar. A comparação não exige maiúsculas: o importante é padronizar, e o formato escolhido (aqui, minúsculas) é uma convenção.'),
        mcq('q3', 'Uma base tem 1 milhão de registros e a comparação de todos os pares é inviável. Qual técnica reduz o número de comparações?', 'a', [
          'Bloqueio: comparar só dentro de grupos formados por uma chave barata',
          'Aumentar o limiar de similaridade para 1,0, aceitando só nomes idênticos',
          'Comparar cada registro apenas com o seu vizinho imediato no arquivo',
          'Trocar a similaridade de texto pelo hash MD5 do nome sem normalizar'
        ], 'Bloqueio evita o crescimento quadrático ao restringir as comparações a candidatos prováveis. Elevar o limiar muda a decisão, não o número de comparações feitas. Comparar só vizinhos de arquivo é arbitrário e perde duplicados. Um hash de nome sem normalizar só detecta cópias idênticas.'),
        fill('q4', 'Complete a medida de similaridade da biblioteca padrão (um objeto que compara duas sequências):', `difflib.___(None, normaliza(a), normaliza(b)).ratio()`, ['SequenceMatcher'], 'SequenceMatcher compara duas sequências e ratio() devolve a similaridade entre 0 e 1.'),
        mcq('q5', 'Na simulação, \'Maria da Silva\' e \'Mario da Silva\' (pessoas diferentes) tiveram similaridade 0,93, maior que a de duas grafias da mesma Maria (0,88). O que isso ensina?', 'd', [
          'Que a função de similaridade está com defeito, pois deveria dar nota maior para a mesma pessoa',
          'Que nomes parecidos indicam a mesma pessoa e devem ser mesclados automaticamente sem revisão',
          'Que o limiar deve ser reduzido para 0,5 para não perder duplicados verdadeiros',
          'Que a similaridade de texto isolada pode juntar pessoas diferentes, então vale combinar sinais'
        ], 'Nomes parecidos podem ser pessoas diferentes; combinar sinais (e-mail, data de nascimento) e revisar a faixa intermediária reduz mesclas erradas. A função não está com defeito: ela mede a semelhança de caracteres, não a identidade. Mesclar automaticamente tudo que é parecido aumenta os erros, e baixar o limiar para 0,5 aumentaria ainda mais os falsos positivos.'),
        mcq('q6', 'Depois de uma mescla, descobre-se que dois clientes diferentes foram unidos por engano. O que torna possível desfazer o erro com segurança?', 'b', [
          'Apagar os registros de origem logo após a mescla, para evitar duplicidade de dados',
          'Ter guardado os ids dos registros de origem (linhagem) junto do registro dourado',
          'Mesclar de novo os dois registros, agora com um limiar de similaridade mais baixo',
          'Nada, pois uma mescla já feita não pode mais ser separada por motivo técnico'
        ], 'Com a origem preservada é possível separar os registros e reconstruir cada um. Apagar as origens elimina a possibilidade de reverter. Baixar o limiar mescla ainda mais. Mesclas não são irreversíveis por natureza: depende de a linhagem ter sido guardada.'),
        mcq('q7', 'Uma equipe usa HMAC do e-mail normalizado, com chave num cofre, para cruzar duas bases. Qual afirmação sobre privacidade está correta?', 'a', [
          'O HMAC reduz a exposição, mas o resultado segue sendo dado pessoal pseudonimizado, com acesso restrito',
          'O HMAC torna o dado anônimo, então o resultado dispensa os controles de acesso',
          'O HMAC pode ser revertido por qualquer pessoa, então a transformação não protege nada',
          'O HMAC só é seguro se a chave ficar escrita no código-fonte, junto da consulta'
        ], 'Pseudonimizar protege contra o acesso casual, mas quem detém a chave ou dados auxiliares pode reidentificar; por isso o dado segue pessoal, com finalidade e controle de acesso ainda necessários. Não é anonimização. O HMAC com chave secreta não é reversível por qualquer pessoa. A chave nunca deve ficar no código-fonte.'),
        fill('q8', 'Complete a normalização que converte o texto para minúsculas antes de comparar:', `nome = nome.___().strip()`, ['lower'], 'lower() converte o texto para minúsculas e strip() remove espaços nas pontas, padronizando o texto antes da comparação.')
      ]
    },
    {
      id: 'bdi-40-seguranca-de-dados',
      title: 'Segurança de dados em plataformas',
      goal: 'Aplicar criptografia, controle de acesso, mascaramento, tokenização, auditoria e gestão de segredos em plataformas de dados.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Camadas de segurança em dados',
            'Segurança de dados em plataformas se faz em camadas, porque nenhuma defesa isolada basta (defesa em profundidade). Camadas principais: proteger o dado EM TRÂNSITO (enquanto viaja pela rede), EM REPOUSO (guardado em disco e armazenamento de objetos), controlar QUEM acessa o quê, reduzir a EXPOSIÇÃO do dado sensível (mascarar, tokenizar, minimizar), registrar o que acontece (AUDITORIA) e guardar SEGREDOS (senhas, chaves) fora do código. Pense no dado como o ativo e em cada camada como uma porta a mais entre o atacante e ele.'
          ),
          sl(
            'Criptografia em trânsito e em repouso',
            'Criptografia transforma dados legíveis em ilegíveis para quem não tem a chave. EM TRÂNSITO: usa-se TLS nas conexões (clientes, ingestão, entre serviços do cluster), para que quem observa a rede não leia nem altere o tráfego. EM REPOUSO: discos, volumes e armazenamento de objetos são cifrados, de modo que o roubo de um disco ou de um backup não revele os dados. As chaves ficam num serviço de gestão de chaves, separado dos dados, com rotação periódica e acesso restrito. Importante: a criptografia em repouso não protege contra um usuário legítimo com permissão que consulta e copia o dado; para isso servem controle de acesso, mascaramento e auditoria. Erro comum: guardar a chave junto com os dados cifrados.'
          ),
          sl(
            'RBAC e ABAC',
            'Controle de acesso decide quem pode fazer o quê. RBAC (controle baseado em papéis): permissões são dadas a papéis ("analista_vendas", "engenheiro_dados") e pessoas recebem papéis; simples de entender e auditar, mas pode gerar explosão de papéis. ABAC (baseado em atributos): a decisão considera atributos do usuário (departamento, país), do dado (classificação, região) e do contexto (horário, local), por regras como "analista vê dados pessoais só se o departamento do usuário for igual ao do dado e o propósito estiver aprovado". ABAC é mais flexível e fino, e mais complexo de gerenciar. Em qualquer modelo vale o PRIVILÉGIO MÍNIMO: cada pessoa e serviço só recebem o acesso necessário à sua função.'
          ),
          sl(
            'Mascaramento, tokenização e minimização',
            'Reduzir a exposição é melhor que apenas proteger o acesso. MASCARAMENTO oculta parte do valor para quem não precisa vê-lo (CPF mostrado como ***.***.***-12). Pode ser estático (gravado já mascarado, para ambientes de teste) ou dinâmico (aplicado na consulta conforme o papel). TOKENIZAÇÃO troca o valor real por um token sem relação matemática com ele; o mapeamento fica num cofre separado e fortemente protegido, assim sistemas de análise usam o token sem nunca ver o dado real. MINIMIZAÇÃO é não coletar nem copiar o que não é necessário: o dado que não existe não vaza. Em ambientes de desenvolvimento e teste, use dados sintéticos ou mascarados, nunca cópias de produção.'
          ),
          sl(
            'Auditoria e segredos',
            'AUDITORIA é registrar quem acessou ou alterou o quê, quando e de onde, em logs protegidos contra alteração, que permitem investigar incidentes e demonstrar controle. O log de auditoria registra identidade, ação, objeto e horário, mas NÃO o conteúdo dos dados pessoais consultados. SEGREDOS (senhas de banco, chaves de API, chaves de criptografia) não ficam no código, em arquivos versionados ou em variáveis expostas em logs: usam-se cofres de segredos, com acesso por identidade do serviço, rotação e revogação. No código de exemplo, o segredo é sempre um placeholder como <SEGREDO>. Se um segredo vazar, considere-o comprometido: revogue e troque, não basta apagar do repositório.'
          ),
          sl(
            'Ordem de prioridades',
            'Quando não se sabe por onde começar, uma ordem prática: (1) saber quais dados sensíveis existem (catálogo e classificação); (2) fechar acessos amplos demais e aplicar privilégio mínimo; (3) cifrar em trânsito e em repouso; (4) mascarar ou tokenizar o que não precisa ser visto em claro; (5) ligar auditoria e revisar acessos periodicamente; (6) tirar segredos do código e girar chaves. Segurança é processo contínuo: pessoas entram e saem, dados novos chegam, regras mudam. Para ataques e defesas em aplicações, veja o curso de Cibersegurança e o de OWASP; aqui o foco é o dado.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O disco de um servidor com dados cifrados em repouso é roubado. O que isso garante?', 'a', [
          'Sem a chave, quem ficou com o disco não consegue ler o conteúdo',
          'Os dados continuam legíveis, pois a cifra em repouso só protege o tráfego na rede',
          'O disco é destruído automaticamente quando perde a conexão com a rede',
          'O conteúdo é apagado do armazenamento de objetos na nuvem imediatamente'
        ], 'A criptografia em repouso impede a leitura sem a chave, mesmo com posse do disco. Ela não destrói dados, não apaga cópias remotas e não se limita ao tráfego de rede.'),
        mcq('q2', 'Uma analista com permissão legítima exporta uma tabela de clientes para a máquina pessoal. Qual controle melhor reduz esse risco?', 'd', [
          'Criptografia em repouso, pois ela impede que qualquer usuário, mesmo autorizado, leia os dados',
          'Troca da senha do banco a cada hora, mesmo sem suspeita de vazamento',
          'Aumento do tempo de retenção dos logs de auditoria, sem rever as permissões',
          'Mascaramento do dado pessoal, privilégio mínimo e auditoria das consultas'
        ], 'O risco vem de um acesso legítimo: mascarar, limitar ao necessário e auditar atacam isso. A criptografia em repouso é transparente para quem tem permissão e não impede a cópia.'),
        mcq('q3', 'Qual afirmação distingue RBAC de ABAC?', 'c', [
          'O RBAC usa atributos de contexto e o ABAC só funciona com papéis fixos por departamento',
          'O RBAC dispensa o princípio do privilégio mínimo, o que o ABAC exige nas regras',
          'No RBAC a permissão vem do papel; no ABAC a decisão usa atributos do usuário, do dado e do contexto',
          'O ABAC é mais simples de administrar, pois não precisa de regras para decidir acessos'
        ], 'RBAC concede por papéis; ABAC avalia atributos e contexto, com mais flexibilidade e mais complexidade. O privilégio mínimo vale para ambos.'),
        fill('q4', 'Complete com o protocolo que cifra os dados em trânsito nas conexões entre cliente e servidor (sigla de três letras).', `# conexao ao banco de dados
conexao = conectar(host='<HOST>', senha='<SEGREDO>', protocolo='___')`, ['tls'], 'TLS cifra e protege a integridade do tráfego em trânsito. Note também o segredo como placeholder, nunca a senha real no código.'),
        mcq('q5', 'Qual a diferença essencial entre tokenização e mascaramento?', 'a', [
          'O token é um substituto sem relação matemática com o valor',
          'Ambos são idênticos: trocam o valor por asteriscos e não existe forma de recuperar o original',
          'A tokenização cifra o disco inteiro, enquanto o mascaramento cifra a rede',
          'O mascaramento depende de um cofre de mapeamento e a tokenização funciona sem cofre'
        ], 'O token não pode ser derivado do dado e só o cofre reverte; o mascaramento oculta parte do valor na exibição. As demais descrições trocam ou inventam funções de cada técnica.'),
        mcq('q6', 'Qual registro é adequado em um log de auditoria de acesso a dados?', 'c', [
          'O texto completo das linhas pessoais retornadas pela consulta, para reconstituir o que foi visto',
          'A senha usada para autenticar no banco, para facilitar a investigação',
          'Identidade, ação, tabela consultada e horário',
          'A chave de criptografia da tabela, para poder reproduzir o acesso'
        ], 'Auditoria responde quem fez o quê e quando, sem copiar o conteúdo pessoal nem credenciais. Registrar senhas ou chaves cria um novo vazamento.'),
        mcq('q7', 'Uma chave de API de produção foi enviada por engano a um repositório de código e depois apagada no commit seguinte. O que fazer?', 'd', [
          'Nada, pois apagar o arquivo no commit seguinte elimina o risco por completo',
          'Avisar a equipe para não clonar o repositório até o próximo mês',
          'Renomear o repositório, já que o novo nome impede o acesso ao histórico anterior e avisar a equipe do projeto',
          'Considerar a chave comprometida: revogar, trocar e guardá-la em um cofre de segredos'
        ], 'O histórico de versões preserva a chave; só revogar e trocar elimina o risco. Apagar depois, avisar ou renomear não impedem o uso por quem já a viu.'),
        fill('q8', 'Complete com a palavra que completa o princípio de dar a cada pessoa e serviço só o acesso necessário à função: privilégio ___.', `# principio de controle de acesso
principio = 'privilegio ___'   # em ingles: least privilege`, ['minimo', 'mínimo'], 'Privilégio mínimo reduz o estrago possível de um erro ou de uma conta comprometida, pois cada identidade só alcança o necessário.')
      ]
    },
    {
      id: 'bdi-41-lgpd-em-pipelines',
      title: 'LGPD em pipelines de dados',
      goal: 'Aplicar minimização, finalidade, retenção, direitos do titular, eliminação e pseudonimização no desenho de pipelines, sabendo os limites de cada técnica.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Visão geral e ressalva',
            'A LGPD (Lei 13.709/2018) é a lei brasileira de proteção de dados pessoais. Vocabulário mínimo: DADO PESSOAL é a informação relacionada a pessoa natural identificada ou identificável; TITULAR é essa pessoa; CONTROLADOR é quem decide como e para que os dados são tratados; OPERADOR é quem trata os dados em nome do controlador; TRATAMENTO é qualquer operação com o dado (coletar, armazenar, consultar, compartilhar, eliminar). Dado ANONIMIZADO, que não permite identificar a pessoa por meios razoáveis, sai do alcance da lei; dado apenas PSEUDONIMIZADO continua sendo pessoal. Atenção: este curso dá uma visão técnica geral e NÃO substitui orientação jurídica; decisões sobre base legal, prazos e obrigações devem passar pela área jurídica e pelo encarregado de dados da organização.'
          ),
          sl(
            'Base legal, finalidade, necessidade e retenção',
            'Todo tratamento de dado pessoal precisa de uma BASE LEGAL, uma das hipóteses previstas na lei (o consentimento é uma delas, mas não a única); qual se aplica a cada caso é decisão jurídica. Do lado técnico, quatro princípios orientam o desenho do pipeline. FINALIDADE: o dado só é usado para o propósito informado ao titular (dados coletados para entregar um pedido não viram base de marketing sem nova avaliação). NECESSIDADE ou MINIMIZAÇÃO: coletar e copiar só as colunas indispensáveis. ADEQUAÇÃO: o uso é compatível com a finalidade. RETENÇÃO: guardar só pelo tempo necessário. Na prática, cada tabela com dados pessoais deve registrar no catálogo finalidade, base legal (informada pelo jurídico), dono e prazo de retenção, e o pipeline deve deixar de copiar colunas pessoais para camadas que não precisam delas.'
          ),
          sl(
            'Direitos do titular e o impacto nos dados',
            'A lei garante ao titular direitos como confirmar se há tratamento, acessar seus dados, corrigi-los, pedir a eliminação quando cabível e a portabilidade, entre outros, conforme a lei e as hipóteses nela previstas. Para atender, a organização precisa responder, tecnicamente: ONDE estão os dados desta pessoa? Num ambiente de big data a resposta é difícil: o mesmo dado pode estar na camada bruta, em tabelas derivadas, em extrações para análise, em logs e em backups. Por isso valem: um identificador estável (pseudonimizado) para localizar registros, linhagem de coluna para achar as cópias, poucas cópias e um procedimento documentado para cada tipo de pedido, com prazos definidos pela área jurídica.'
          ),
          sl(
            'Eliminar dados em lagos e arquivos imutáveis',
            'Arquivos colunares como Parquet são imutáveis: não se apaga uma linha no meio, reescreve-se o arquivo inteiro sem ela. Eliminar um titular de um lago exige estratégia. (1) PARTICIONAR por data e reter por prazo, descartando partições inteiras ao vencer. (2) Usar tabelas transacionais (veja a lição de tabelas ACID) com DELETE, depois COMPACTAÇÃO e limpeza dos arquivos antigos; sem a limpeza, versões anteriores (time travel) ainda guardam o dado. (3) CRIPTOGRAFIA POR TITULAR: cifrar os dados de cada pessoa com uma chave própria e, para eliminar, destruir a chave (crypto-shredding): os bytes continuam em disco, mas ilegíveis. (4) Considerar backups e cópias derivadas, que também precisam de política de expiração. Erro comum: apagar na tabela principal e esquecer extrações, caches e logs.'
          ),
          sl(
            'Pseudonimização com HMAC e sal',
            'Pseudonimizar é trocar o identificador direto (CPF, e-mail, matrícula) por um código, para analisar sem expor a pessoa. Um HASH simples (SHA-256 sem segredo) NÃO basta quando o espaço de valores é pequeno ou previsível: quem conhece o formato testa todos os valores possíveis e descobre quem é quem (ataque por enumeração ou dicionário). O HMAC combina o valor com uma CHAVE SECRETA guardada em cofre: sem a chave, a enumeração não funciona. O mesmo valor gera o mesmo código, o que permite juntar tabelas. Um SAL é um valor extra misturado ao dado antes do hash; com sal diferente por registro, valores iguais geram códigos diferentes (bom contra comparação em massa, mas impede juntar tabelas). Mesmo assim, pseudonimizar NÃO é anonimizar: quem tem a chave ou dados auxiliares pode reidentificar, então o dado segue sob a LGPD. O código abaixo usa matrículas fictícias de 4 dígitos e uma chave placeholder. Execução real, biblioteca padrão.',
            `import hashlib, hmac, random

matriculas = ['0042', '1234', '7777']          # dados ficticios

def hash_puro(v):
    return hashlib.sha256(v.encode()).hexdigest()

def hmac_pseudo(v, chave):
    return hmac.new(chave, v.encode(), hashlib.sha256).hexdigest()

CHAVE = b'<CHAVE-SECRETA-DO-COFRE>'             # placeholder: em producao vem de um cofre

# 1) hash puro sobre espaco pequeno (0000..9999): enumeracao reidentifica
publicados = {hash_puro(m) for m in matriculas}
achados = [f'{n:04d}' for n in range(10000) if hash_puro(f'{n:04d}') in publicados]
print('hash puro reidentificado por enumeracao:', achados)

# 2) HMAC: quem nao tem a chave nao reidentifica pelo mesmo metodo
publicados_h = {hmac_pseudo(m, CHAVE) for m in matriculas}
achados_h = [f'{n:04d}' for n in range(10000)
             if hmac_pseudo(f'{n:04d}', b'chave-errada') in publicados_h]
print('HMAC sem a chave certa reidentificou:', achados_h)

# 3) mesmo valor -> mesmo pseudonimo (permite join); sal por registro quebra isso
print('pseudonimo estavel:', hmac_pseudo('0042', CHAVE) == hmac_pseudo('0042', CHAVE))
rng = random.Random(7)
sal1, sal2 = rng.randbytes(8), rng.randbytes(8)
print('com sal diferente, mesmo valor gera codigos iguais?',
      hash_puro(sal1.hex() + '0042') == hash_puro(sal2.hex() + '0042'))

# Saída real (executado):
# hash puro reidentificado por enumeracao: ['0042', '1234', '7777']
# HMAC sem a chave certa reidentificou: []
# pseudonimo estavel: True
# com sal diferente, mesmo valor gera codigos iguais? False`
          ),
          sl(
            'RIPD e checklist de pipeline',
            'O RIPD (Relatório de Impacto à Proteção de Dados Pessoais) é um documento que descreve um tratamento de dados pessoais, os riscos que ele traz aos titulares e as medidas para mitigá-los. Quando ele é exigido ou recomendável é questão jurídica, mas a equipe de dados fornece o conteúdo técnico: quais dados, de onde vêm, para onde vão (linhagem), quem acessa, como são protegidos e por quanto tempo ficam. Checklist para um novo pipeline: finalidade e base legal registradas? só as colunas necessárias? dados pessoais classificados e mascarados nas camadas que não precisam deles? retenção definida e automatizada? há procedimento para localizar e eliminar dados de um titular? logs sem dados pessoais? chaves e segredos no cofre? Se alguma resposta for "não sei", comece por aí.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma tabela contém CPFs substituídos por pseudônimos gerados com HMAC. Para a LGPD, o que isso significa?', 'd', [
          'Os dados viraram anonimizados e saem do alcance da lei, pois o CPF original não aparece mais na tabela',
          'Os dados deixaram de precisar de retenção definida, pois ninguém consegue lê-los',
          'Os dados passam a poder ser compartilhados livremente com qualquer terceiro, sem avaliação',
          'Os dados seguem sendo pessoais, pois quem tem a chave ou dados auxiliares pode reidentificar'
        ], 'Pseudonimizar reduz o risco, mas não anonimiza: a reidentificação continua possível com a chave ou informações adicionais, então o tratamento segue sujeito à lei, inclusive retenção e compartilhamento.'),
        mcq('q2', 'Uma equipe coletou e-mails para enviar o comprovante de compra e quer usá-los para uma campanha de marketing. Que princípio exige avaliar isso primeiro?', 'b', [
          'Frescor: os e-mails precisam ter sido coletados nas últimas 24 horas',
          'Finalidade: o uso deve ser compatível com o propósito informado ao titular',
          'Particionamento: a tabela de e-mails deve ser dividida por data de coleta',
          'Linhagem: o e-mail precisa aparecer no grafo de dependências do catálogo'
        ], 'Usar o dado para propósito diferente do informado exige reavaliação de finalidade e de base legal com o jurídico. Frescor, partição e linhagem são conceitos técnicos úteis, mas não respondem a essa questão.'),
        mcq('q3', 'Qual prática de pipeline expressa a minimização de dados?', 'd', [
          'Guardar todas as colunas da origem por precaução, caso alguém precise depois',
          'Cifrar a tabela inteira e mantê-la acessível aos analistas da empresa',
          'Gerar um hash de cada coluna e publicar a tabela hash em um catálogo aberto',
          'Não copiar colunas pessoais para camadas e tabelas que não precisam delas'
        ], 'Minimizar é coletar e replicar só o necessário. Guardar tudo por precaução é o oposto; cifrar sem reduzir cópias ou acessos e publicar hashes não diminuem a quantidade de dado pessoal tratada.'),
        fill('q4', 'Complete com o nome da técnica de eliminar dados cifrados por titular destruindo a chave (uma palavra em inglês, com hífen).', `# eliminacao em arquivos imutaveis
tecnica = '___'   # destruir a chave do titular em vez de reescrever arquivos`, ['crypto-shredding', 'cryptoshredding', 'crypto shredding'], 'Crypto-shredding torna os bytes ilegíveis destruindo a chave de cada titular, útil quando reescrever arquivos imutáveis e backups é inviável.'),
        mcq('q5', 'Por que um hash SHA-256 simples de uma matrícula de 4 dígitos não protege a identidade?', 'b', [
          'O SHA-256 é reversível, ou seja, existe uma função que recupera o valor original',
          'O espaço de valores é pequeno: testar os 10 mil possíveis reidentifica rapidamente',
          'O hash muda a cada execução, e por isso não serve para identificar registros',
          'O SHA-256 só funciona para textos longos e falha com números curtos'
        ], 'Hash é de mão única, mas determinístico: com poucos valores possíveis, basta calcular o hash de todos e comparar. O HMAC com chave secreta impede isso. As outras explicações descrevem propriedades que o hash não tem.'),
        mcq('q6', 'Qual a diferença entre usar HMAC com chave e usar um sal aleatório diferente por registro?', 'd', [
          'O HMAC gera códigos diferentes para o mesmo valor, enquanto o sal gera o mesmo código',
          'O sal precisa ser secreto e o HMAC pode ser publicado junto com os dados sem risco',
          'Ambos produzem exatamente o mesmo resultado e servem para o mesmo fim em qualquer caso e dispensam o uso de uma chave',
          'O HMAC mantém o pseudônimo estável para juntar tabelas; o sal por registro impede juntar valores iguais'
        ], 'Com chave fixa, o mesmo valor dá o mesmo pseudônimo, permitindo joins; com sal diferente por registro, valores iguais divergem. O segredo do HMAC é a chave, que não pode ser publicada.'),
        mcq('q7', 'Um titular pede a eliminação dos seus dados. A equipe apaga a linha na tabela principal. Qual risco ainda existe?', 'd', [
          'Risco baixo: apagar na tabela principal elimina automaticamente as cópias existentes',
          'O risco é de desempenho, pois a tabela ficará fragmentada depois da exclusão',
          'O risco é o titular perder o direito de pedir acesso a outros dados no futuro, por já ter pedido eliminação',
          'Cópias na camada bruta, extrações, caches, versões antigas e backups ainda podem conter o dado'
        ], 'Em lagos o dado se espalha por camadas, versões e backups; a eliminação deve cobrir todos, com apoio da linhagem. Apagar a linha principal não propaga a exclusão para cópias.'),
        fill('q8', 'Complete com a sigla do documento que descreve um tratamento de dados pessoais, seus riscos e as medidas de mitigação.', `# documentacao de tratamento de alto risco
documento = '___'   # Relatorio de Impacto a Protecao de Dados Pessoais`, ['ripd'], 'O RIPD registra o tratamento, os riscos aos titulares e as medidas; a necessidade em cada caso é avaliação jurídica.')
      ]
    },
    {
      id: 'bdi-42-tabelas-acid-em-lake',
      title: 'Tabelas ACID em data lakes',
      goal: 'Entender o log de transações, os snapshots e o time travel das tabelas transacionais (Delta, Iceberg, Hudi) e simulá-los em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema do lago de arquivos soltos',
            'Num data lake, uma "tabela" costuma ser uma pasta de arquivos (Parquet, por exemplo) no armazenamento de objetos. Sem uma camada de controle isso gera problemas: um leitor que consulta enquanto o escritor grava vê dados pela metade; se o job falha no meio, ficam arquivos parciais que ninguém sabe se valem; duas cargas simultâneas se sobrescrevem; alterar ou apagar uma linha exige reescrever arquivos à mão; e não há como voltar ao estado de ontem. Faltam as garantias que os bancos de dados têm há décadas: as propriedades ACID. Veja o curso de Computação Distribuída para o lado teórico; aqui vemos como as tabelas de lake as obtêm.'
          ),
          sl(
            'ACID em uma frase cada',
            'ATOMICIDADE: uma escrita acontece por inteiro ou não acontece (nunca fica pela metade). CONSISTÊNCIA: a tabela passa de um estado válido para outro válido, respeitando suas regras. ISOLAMENTO: leitores e escritores simultâneos não enxergam estados intermediários uns dos outros. DURABILIDADE: depois de confirmada, a escrita não se perde. As tabelas ACID de lake (Delta Lake, Iceberg e Hudi, nomes de formatos de tabela abertos) entregam isso sem um servidor de banco no meio, usando um truque simples: um LOG DE TRANSAÇÕES de confirmações (commits) guardado junto aos arquivos.'
          ),
          sl(
            'Log de transações e snapshots',
            'A tabela passa a ser definida pelo LOG, e não pelo conteúdo da pasta. Cada commit é uma entrada que diz quais arquivos de dados foram ADICIONADOS e quais foram REMOVIDOS (logicamente). O estado da tabela numa versão é o conjunto de arquivos ativos depois de aplicar as entradas até aquela versão: um SNAPSHOT. Os arquivos de dados continuam imutáveis; um UPDATE vira "escreva um arquivo novo com as linhas corrigidas e registre: adiciona o novo, remove o antigo". Arquivos que existem na pasta mas não aparecem no log são invisíveis, e é assim que um job que falhou no meio não deixa lixo visível: sem commit, não há versão. Os três formatos citados guardam esse histórico de formas diferentes (log de arquivos JSON, árvore de manifestos, linha do tempo), mas o conceito é o mesmo; detalhes conforme a documentação do produto na versão em uso.'
          ),
          sl(
            'Simulação de log, time travel e conflito',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Os "arquivos" são listas num dicionário; o log é uma lista de commits; o commit só é aceito se a versão-base do escritor for a mais recente (controle de concorrência otimista); caso contrário o escritor deve reler e tentar de novo. Execução real.',
            `dados = {'a': [1, 2, 3], 'b': [4, 5], 'c': [10, 20], 'd': [7]}   # arquivos imutaveis
log = []   # cada commit: {'add': [...], 'remove': [...]}

def ativos(versao):
    s = set()
    for c in log[:versao + 1]:
        s |= set(c['add'])
        s -= set(c['remove'])
    return sorted(s)

def soma(versao):
    return sum(sum(dados[f]) for f in ativos(versao))

def commit(base, add, remove):
    if base != len(log) - 1:
        raise RuntimeError(f'conflito: base v{base}, atual v{len(log) - 1}')
    log.append({'add': add, 'remove': remove})
    return len(log) - 1

commit(-1, ['a', 'b'], [])          # v0: carga inicial
commit(0, ['c'], ['a'])             # v1: "update": reescreve a em c
print('v0:', ativos(0), 'soma', soma(0))
print('v1:', ativos(1), 'soma', soma(1), '<- time travel: v0 ainda consultavel')

# escritor A e B leem v1 ao mesmo tempo; A confirma primeiro
commit(1, ['d'], [])                # v2 (A)
try:
    commit(1, ['x'], [])            # B ainda acha que a base e v1
except RuntimeError as e:
    print('B falhou:', e, '-> reler v2 e tentar de novo')

# arquivo escrito mas nunca confirmado no log: invisivel
dados['orfao'] = [999]
print('com orfao no armazenamento, soma da versao atual:', soma(2))

# Saída real (executado):
# v0: ['a', 'b'] soma 15
# v1: ['b', 'c'] soma 39 <- time travel: v0 ainda consultavel
# B falhou: conflito: base v1, atual v2 -> reler v2 e tentar de novo
# com orfao no armazenamento, soma da versao atual: 46`
          ),
          sl(
            'Time travel, compactação e limpeza',
            'TIME TRAVEL é consultar a tabela como ela era numa versão ou data anterior; serve para auditoria, reprodução de relatórios e desfazer um erro (restaurar a versão anterior). Como cada versão é só uma lista de arquivos, o custo é guardar os arquivos antigos. Duas rotinas de manutenção: COMPACTAÇÃO (juntar muitos arquivos pequenos em poucos grandes, pois milhares de arquivos pequenos deixam as consultas lentas) e LIMPEZA ("vacuum": apagar fisicamente arquivos que nenhuma versão retida referencia). Impacto de privacidade: um DELETE lógico NÃO elimina o dado dos arquivos antigos; para eliminar de fato, é preciso apagar, compactar e limpar, e o histórico de time travel anterior à limpeza deixa de existir. Defina a retenção de versões de acordo com a retenção legal dos dados.'
          ),
          sl(
            'O que mais as tabelas ACID entregam',
            'Além da transação: MERGE ou upsert (atualizar o que existe e inserir o que é novo, base para CDC e reprocessamento idempotente), evolução de schema controlada (adicionar coluna sem reescrever tudo), esquema aplicado na escrita (rejeitar dado fora do contrato) e metadados que aceleram consultas (estatísticas por arquivo para pular o que não interessa). Quando usar: sempre que a tabela sofre atualizações, múltiplos escritores ou precisa de auditoria. Para dados que só recebem anexos e nunca mudam, arquivos simples podem bastar. Erro comum: achar que o formato de tabela substitui o armazenamento ou o motor de consulta; ele é uma camada de metadados sobre arquivos, lida por motores como Spark ou Flink.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um job de carga falha na metade depois de gravar 30 arquivos de dados, sem registrar o commit no log. O que os leitores da tabela veem?', 'b', [
          'Os 30 arquivos já gravados, pois a tabela é definida pelo conteúdo da pasta',
          'Nada dessa carga: sem commit no log, os arquivos gravados não fazem parte de nenhuma versão',
          'Um erro em toda consulta, até que um administrador apague os arquivos órfãos',
          'Metade dos dados da carga, porque a leitura ignora os arquivos após o ponto da falha'
        ], 'A tabela é definida pelo log: arquivos sem commit são invisíveis, o que garante atomicidade. Os leitores continuam vendo a última versão confirmada.'),
        mcq('q2', 'No código simulado, por que o escritor B falha ao confirmar?', 'b', [
          'O arquivo x tem um nome inválido e o log recusa nomes de uma letra',
          'A base que ele leu (v1) ficou desatualizada quando A confirmou a v2',
          'O log só aceita um commit por execução do programa, de qualquer escritor',
          'A versão v0 foi apagada pela limpeza e o log perdeu a referência inicial'
        ], 'O controle otimista só aceita commit sobre a versão mais recente. B partiu de v1, mas A já criou v2, então B precisa reler e tentar de novo. As outras causas não existem no código.'),
        mcq('q3', 'O que é time travel em uma tabela ACID de lake?', 'a', [
          'Consultar a tabela como ela estava em uma versão ou data anterior',
          'Executar consultas em horários diferentes sem alterar o resultado final',
          'Acelerar a leitura copiando os arquivos para um armazenamento mais próximo do motor',
          'Reverter o relógio dos servidores para reprocessar eventos com carimbo de tempo antigo'
        ], 'Como o log guarda a lista de arquivos de cada versão, é possível ler um snapshot anterior. Nada a ver com relógios, cache ou horário de execução das consultas.'),
        fill('q4', 'Complete com o nome do conjunto de arquivos ativos da tabela numa determinada versão (uma palavra em inglês).', `# estado da tabela na versao 3 = conjunto de arquivos ativos
estado = '___'   # em portugues: "retrato" da tabela em um instante`, ['snapshot'], 'Snapshot é o retrato da tabela numa versão: o conjunto de arquivos ativos após aplicar o log até ali.'),
        mcq('q5', 'Uma equipe executa DELETE lógico para eliminar os dados de um titular, mas não compacta nem limpa os arquivos antigos. O que acontece com o dado?', 'c', [
          'Some imediatamente dos arquivos e das versões anteriores retidas',
          'Fica cifrado automaticamente com uma chave que só o titular conhece',
          'Continua nos arquivos antigos e pode ser lido por time travel até a limpeza',
          'É copiado para uma tabela de quarentena, onde fica inacessível a qualquer pessoa'
        ], 'O DELETE gera uma versão nova sem o arquivo, mas os arquivos e versões antigas permanecem até a limpeza. Para eliminar de fato é preciso reescrever e limpar. As demais opções descrevem comportamentos que não existem.'),
        mcq('q6', 'Qual é o principal ganho da compactação?', 'b', [
          'Aumentar o número de versões disponíveis para time travel automaticamente',
          'Reduzir o número de arquivos pequenos, que deixam as consultas lentas',
          'Cifrar os arquivos de dados com a chave de cada titular',
          'Remover o log de transações para economizar espaço de metadados'
        ], 'Muitos arquivos pequenos geram custo de abertura e de metadados; compactar os agrupa em arquivos maiores. Não cria versões, não cifra e não elimina o log.'),
        mcq('q7', 'Para qual cenário uma tabela ACID de lake traz mais vantagem sobre pastas de arquivos simples?', 'c', [
          'Arquivo de log bruto que só recebe novos anexos e nunca é alterado depois',
          'Cópia única de um arquivo pequeno, consultada uma vez por mês por uma pessoa',
          'Tabela atualizada por vários jobs, com MERGE e necessidade de auditoria',
          'Dados que serão apagados por inteiro e recriados do zero a cada execução'
        ], 'Atualizações, concorrência e auditoria são onde o log de transações dá garantias. Dados só de anexo, pequenos ou recriados do zero têm menos a ganhar.'),
        fill('q8', 'Complete com a palavra que designa a rotina que apaga fisicamente arquivos antigos que nenhuma versão retida referencia (termo em inglês).', `# manutencao de tabela transacional
rotina = '___'   # limpeza de arquivos nao referenciados`, ['vacuum'], 'Vacuum remove arquivos não referenciados por versões retidas; depois dele, o time travel para versões anteriores deixa de existir.')
      ]
    },
    {
      id: 'bdi-43-arquitetura-medalhao',
      title: 'Arquitetura medalhão (bronze, prata e ouro)',
      goal: 'Organizar um lakehouse em camadas bronze, prata e ouro, com contratos claros entre elas, e simular as três camadas em SQL.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que camadas',
            'Despejar dados brutos num lago e deixar cada analista tratá-los do seu jeito leva a números diferentes e retrabalho. A arquitetura medalhão organiza os dados em camadas de qualidade crescente, cada uma com um papel e um contrato. BRONZE: dado bruto, como chegou da fonte, quase sem transformação, com metadados de ingestão (quando chegou, de onde). PRATA: dado limpo, tipado, deduplicado e conformado, a "fonte da verdade" técnica. OURO: dado pronto para o negócio, agregado e modelado para painéis, métricas e modelos. Os nomes variam entre organizações; o princípio (bruto, confiável, consumível) é o que importa.'
          ),
          sl(
            'O que cada camada garante',
            'Bronze GARANTE fidelidade à origem: nada se perde nem se altera, o que permite reprocessar o futuro a partir do passado (por isso é imutável e só recebe anexos). Prata GARANTE qualidade: tipos corretos, chaves únicas, valores válidos, nulos tratados, linhas inválidas separadas em quarentena e uma definição única de cada entidade (um "cliente" só). Ouro GARANTE significado: métricas com definição de negócio, granularidade e atualização conhecidas. Quanto à privacidade: dados pessoais diretos devem ser reduzidos ou pseudonimizados já na prata, e o ouro tende a trazer só agregados ou identificadores pseudonimizados, com acesso mais amplo que o da bronze, que fica restrita.'
          ),
          sl(
            'Contratos entre camadas',
            'Cada passagem de camada tem um contrato verificável: o que entra, o que sai e o que acontece com o que não cumpre. Bronze para prata: tipos convertíveis, chave presente, duplicatas resolvidas por regra explícita (por exemplo, vale a linha ingerida mais recentemente), linhas rejeitadas guardadas com o motivo. Prata para ouro: chaves existentes nas dimensões, totais conferem com a prata, regra de cálculo da métrica documentada. Regra de ouro (sem trocadilho): a transformação é um programa reexecutável e idempotente, de modo que corrigir uma regra e reprocessar a partir da bronze produz o resultado certo sem edição manual de tabelas.'
          ),
          sl(
            'Simulação das três camadas em SQL',
            'Simulação didática com SQLite em memória (o conceito é o mesmo; plataformas reais usam outros motores e formatos). A bronze guarda texto cru, inclusive uma linha duplicada e um valor inválido. A prata converte tipos, remove duplicata com ROW_NUMBER (mantendo a ingestão mais recente) e envia rejeitados para quarentena. A ouro soma por dia. Dados fictícios. Execução real.',
            `import sqlite3
con = sqlite3.connect(':memory:')
con.executescript("""
CREATE TABLE bronze_pedidos(id_origem TEXT, cliente TEXT, valor TEXT, dia TEXT, ingerido_em TEXT);
INSERT INTO bronze_pedidos VALUES
 ('P1','cli_1','120.50','2025-01-01','2025-01-02 08:00'),
 ('P2','cli_2',' 80 ','2025-01-01','2025-01-02 08:00'),
 ('P2','cli_2','85','2025-01-01','2025-01-03 08:00'),
 ('P3','cli_1','abc','2025-01-02','2025-01-03 08:00'),
 ('P4','cli_3','40.00','2025-01-02','2025-01-03 08:00');

CREATE TABLE quarentena AS
  SELECT *, 'valor nao numerico' AS motivo FROM bronze_pedidos
  WHERE CAST(TRIM(valor) AS REAL) = 0 AND TRIM(valor) NOT IN ('0', '0.0');

CREATE TABLE prata_pedidos AS
  SELECT id_origem AS id_pedido, cliente, CAST(TRIM(valor) AS REAL) AS valor, dia
  FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY id_origem ORDER BY ingerido_em DESC) AS rn
        FROM bronze_pedidos
        WHERE id_origem NOT IN (SELECT id_origem FROM quarentena))
  WHERE rn = 1;

CREATE TABLE ouro_receita_diaria AS
  SELECT dia, COUNT(*) AS pedidos, SUM(valor) AS receita
  FROM prata_pedidos GROUP BY dia;
""")
for nome in ('bronze_pedidos', 'quarentena', 'prata_pedidos'):
    print(nome, con.execute(f'SELECT COUNT(*) FROM {nome}').fetchone()[0], 'linhas')
print('ouro:', con.execute('SELECT * FROM ouro_receita_diaria ORDER BY dia').fetchall())

# Saída real (executado):
# bronze_pedidos 5 linhas
# quarentena 1 linhas
# prata_pedidos 3 linhas
# ouro: [('2025-01-01', 2, 205.5), ('2025-01-02', 1, 40.0)]`
          ),
          sl(
            'Armadilhas e boas práticas',
            'Erros comuns: transformar demais na bronze (perde-se a fidelidade para reprocessar); pular a prata e construir o ouro direto da bronze (cada painel reinventa a limpeza); camadas demais sem necessidade (cada camada tem custo de armazenamento, execução e manutenção); deixar o ouro virar um despejo de tabelas sem dono; e esquecer que a bronze contém dados pessoais completos e precisa de acesso restrito, retenção e criptografia. Boas práticas: testes de dados entre as camadas, linhagem automática, donos por tabela, nomenclatura consistente (bronze_, prata_, ouro_ ou esquemas separados) e idempotência. O medalhão combina bem com tabelas ACID (lição anterior), que dão MERGE e histórico às camadas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel da camada bronze?', 'a', [
          'Guardar o dado bruto como chegou, com metadados de ingestão, permitindo reprocessar',
          'Entregar métricas de negócio agregadas prontas para painéis executivos',
          'Aplicar as regras de limpeza e deduplicação e publicar o dado conformado',
          'Armazenar dados pessoais já anonimizados, descartando o restante'
        ], 'Bronze preserva fidelidade à origem para que seja possível reprocessar. Métricas são ouro; limpeza e deduplicação são prata; a bronze guarda dados originais, não só anonimizados.'),
        mcq('q2', 'Em qual camada é mais adequado converter tipos, remover duplicatas e enviar linhas inválidas para quarentena?', 'c', [
          'Bronze',
          'Ouro',
          'Prata',
          'Nas fontes, pois essas tarefas devem ficar na origem'
        ], 'A prata é a camada de limpeza e conformação. Fazer isso na bronze quebraria a fidelidade; no ouro, cada consumidor repetiria a limpeza; e as fontes nem sempre estão sob controle da equipe de dados.'),
        mcq('q3', 'Duas linhas do mesmo pedido chegaram em dias diferentes na bronze, com valores diferentes. Qual regra de deduplicação do slide de código mantém a linha correta?', 'c', [
          'DISTINCT sobre as colunas, o que remove só linhas totalmente idênticas',
          'Apagar as linhas do pedido e esperar nova ingestão da origem',
          'ROW_NUMBER particionado pelo id do pedido, ordenado pela ingestão mais recente primeiro',
          'Somar os valores das duas linhas para refletir tudo que chegou do pedido'
        ], 'ROW_NUMBER com ordem por ingestão decrescente mantém a versão mais recente. DISTINCT não resolve valores diferentes; apagar perde o pedido; somar duplicaria a receita.'),
        fill('q4', 'Complete com o nome da camada que contém métricas agregadas e modeladas para o negócio.', `-- camada de consumo pelo negocio
CREATE TABLE ___receita_diaria AS SELECT dia, SUM(valor) FROM prata_pedidos GROUP BY dia;`, ['ouro_', 'ouro'], 'A camada ouro é a de consumo: agregações e modelos com definição de negócio, prontos para painéis e métricas.'),
        mcq('q5', 'Por que a bronze deve ser mantida imutável e só receber anexos?', 'd', [
          'Para que os analistas possam editar manualmente os valores errados com segurança e corrigir a origem sem reprocessar nada',
          'Para reduzir o espaço de armazenamento usado pelas camadas seguintes',
          'Para dispensar testes de dados entre as camadas, já que a bronze é perfeita',
          'Para que correções de regras possam ser reaplicadas reprocessando a partir do dado original'
        ], 'Com a origem preservada, basta corrigir a transformação e reprocessar. Editar manualmente quebra a reprodutibilidade; imutabilidade não reduz espaço nem torna a bronze perfeita.'),
        mcq('q6', 'Uma equipe constrói todos os painéis diretamente da bronze, sem a camada prata. Qual consequência é mais provável?', 'd', [
          'Os painéis ficam mais seguros, pois os dados passam por menos cópias intermediárias',
          'As consultas ficam sempre mais rápidas, pois os arquivos brutos estão otimizados e não precisam de limpeza',
          'O catálogo deixa de precisar de donos, porque só existe uma camada para gerenciar',
          'Cada painel reimplementa limpeza e deduplicação, gerando números diferentes para a mesma métrica'
        ], 'Sem uma camada conformada, a lógica de limpeza se multiplica e diverge. Mais acesso a dado bruto não é mais seguro, e nada garante desempenho melhor ou dispensa de governança.'),
        mcq('q7', 'Do ponto de vista de privacidade, qual diretriz se encaixa no medalhão?', 'd', [
          'Liberar a bronze para os analistas, já que ela é só uma cópia técnica da origem',
          'Manter CPF e e-mail em claro na ouro, para facilitar a identificação em painéis',
          'Eliminar a bronze depois da primeira carga, já que a prata contém tudo que é necessário e a bronze só ocupa espaço',
          'Reduzir ou pseudonimizar dados pessoais diretos já na prata e restringir fortemente o acesso à bronze'
        ], 'A bronze tem dados completos e deve ter acesso restrito; a prata e a ouro devem expor só o necessário. Liberar a bronze ou expor identificadores em claro amplia riscos; apagá-la elimina a capacidade de reprocessar.'),
        fill('q8', 'Complete com a função de janela do SQL usada no código para numerar as linhas de cada pedido e manter só a primeira.', `SELECT * FROM (
  SELECT *, ___() OVER (PARTITION BY id_origem ORDER BY ingerido_em DESC) AS rn
  FROM bronze_pedidos) WHERE rn = 1;`, ['row_number'], 'ROW_NUMBER numera as linhas dentro de cada partição pela ordem pedida; com rn = 1 fica a mais recente.')
      ]
    },
    {
      id: 'bdi-44-warehouses-em-nuvem',
      title: 'Data warehouses em nuvem',
      goal: 'Entender a separação entre armazenamento e computação, a elasticidade e o custo por consulta dos data warehouses em nuvem, e como reduzir o custo de cada consulta.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um data warehouse em nuvem',
            'Um data warehouse é um sistema feito para consultas analíticas (agregar milhões de linhas, juntar tabelas grandes, alimentar painéis), em contraste com um banco transacional, feito para muitas operações pequenas. Um data warehouse EM NUVEM é essa mesma ideia oferecida como serviço gerenciado: você carrega tabelas, escreve SQL e a plataforma cuida de servidores, armazenamento colunar, otimização e atualizações. Trata-se de uma CATEGORIA de produtos; este curso não compara marcas, pois os nomes e preços mudam, mas os conceitos abaixo valem para todos. Para a modelagem das tabelas (estrela, dimensões, fatos), veja as lições de modelagem do curso.'
          ),
          sl(
            'Separação entre armazenamento e computação',
            'Nos sistemas antigos, discos e processadores ficavam nas mesmas máquinas: para guardar mais dados era preciso comprar também mais processamento, e vice-versa. A arquitetura moderna SEPARA as duas coisas: os dados ficam num armazenamento compartilhado, barato e durável (estilo armazenamento de objetos), e a COMPUTAÇÃO é feita por clusters de processamento que podem ser criados, redimensionados e desligados de forma independente. Consequências: dá para ter vários clusters lendo os mesmos dados ao mesmo tempo (um para cargas pesadas de transformação, outro para painéis, outro para ciência de dados) sem um atrapalhar o outro; escalar o processamento sem copiar dados; e pagar o armazenamento mesmo quando a computação está desligada. Perceba a semelhança com a ideia de Spark sobre armazenamento de objetos que já vimos.'
          ),
          sl(
            'Elasticidade e modelos de custo',
            'ELASTICIDADE é a capacidade de aumentar ou diminuir a computação conforme a demanda, de segundos a minutos. Dois modelos de cobrança são comuns (varia por produto, conforme a documentação do produto na versão em uso). (1) CAPACIDADE: você paga pelo tempo em que o cluster está ligado, em tamanhos crescentes; consultas pesadas pedem cluster maior; desligar automaticamente quando ocioso (auto-suspensão) evita pagar por nada. (2) SOB DEMANDA: paga-se pela quantidade de dados lidos por consulta, sem cluster para gerenciar. No primeiro modelo o erro típico é deixar o cluster ligado sem uso; no segundo, escrever consultas que leem mais dados do que precisam. Em ambos, o armazenamento é cobrado à parte, pelo volume guardado.'
          ),
          sl(
            'Custo por consulta: conta feita em Python',
            'O custo de uma consulta cresce com os dados que ela precisa ler. Em formatos colunares, ler 3 colunas de 50 custa uma fração do que ler todas (SELECT *); com partições por data, filtrar uma semana de um ano lê uma fração das partições. O código faz a conta com unidades abstratas (nada de preços reais), assumindo colunas de tamanho semelhante, uma simplificação didática. Depois compara um cluster ligado o dia todo com um que se auto-suspende. Execução real.',
            `tamanho_gb = 1000                 # tabela de fatos fictica
colunas_total, colunas_lidas = 50, 3
particoes_total, particoes_lidas = 365, 7   # filtro: 7 dias de um ano

frac_col = colunas_lidas / colunas_total
frac_part = particoes_lidas / particoes_total

print('SELECT * sem filtro :', tamanho_gb, 'GB lidos')
print('so 3 colunas        :', round(tamanho_gb * frac_col, 1), 'GB lidos')
print('3 colunas + 7 dias  :', round(tamanho_gb * frac_col * frac_part, 2), 'GB lidos')

creditos_por_hora = 4                      # unidade abstrata
ligado_24h = creditos_por_hora * 24
auto_suspende = creditos_por_hora * 6      # so 6h de uso real por dia
print('cluster ligado 24h  :', ligado_24h, 'creditos/dia')
print('com auto-suspensao  :', auto_suspende, 'creditos/dia')

# Saída real (executado):
# SELECT * sem filtro : 1000 GB lidos
# so 3 colunas        : 60.0 GB lidos
# 3 colunas + 7 dias  : 1.15 GB lidos
# cluster ligado 24h  : 96 creditos/dia
# com auto-suspensao  : 24 creditos/dia`
          ),
          sl(
            'Controles de custo, segurança e governança',
            'Controles de custo: auto-suspensão, limites de tempo e de dados lidos por consulta, cotas por equipe, alertas de gasto, visões materializadas ou tabelas agregadas para consultas repetidas e cache de resultados, e revisão periódica das consultas mais caras. Segurança e governança: controle de acesso por papéis, mascaramento dinâmico de colunas pessoais, criptografia em repouso e em trânsito geridas pela plataforma, auditoria de consultas, compartilhamento de dados com outras áreas sem copiá-los e atenção à REGIÃO onde os dados ficam armazenados, pois pode haver restrições legais para transferência internacional de dados pessoais (assunto para a área jurídica). Uma consulta que expõe CPF para quem não precisa é tão custosa quanto uma que lê terabytes à toa.'
          ),
          sl(
            'Warehouse, lake ou lakehouse',
            'Um warehouse entrega desempenho e facilidade para SQL sobre dados estruturados e já modelados. Um lake guarda qualquer tipo de arquivo, com flexibilidade e custo baixo, mas exige mais engenharia. O lakehouse (tabelas ACID sobre lake, lição anterior) tenta unir os dois, com formatos abertos que vários motores leem. Critérios de escolha: tipos de dado (só tabelas ou também texto, imagens, logs), perfil de uso (BI interativo, ciência de dados, streaming), equipe disponível, requisitos de governança e o risco de ficar preso a um fornecedor (formatos abertos reduzem esse risco). Muitas organizações combinam as categorias.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem de separar armazenamento e computação em um data warehouse em nuvem?', 'c', [
          'Eliminar o custo de armazenamento, já que os dados passam a ficar na memória dos clusters',
          'Garantir que as consultas rodem na mesma velocidade, independentemente do tamanho do cluster',
          'Escalar e ligar ou desligar a computação sem mexer nos dados',
          'Dispensar o controle de acesso, pois cada cluster só enxerga os dados da própria equipe'
        ], 'Com os dados em armazenamento compartilhado, a computação escala de forma independente e várias cargas leem os mesmos dados. Armazenamento continua cobrado, velocidade depende do cluster e o acesso ainda precisa ser controlado.'),
        mcq('q2', 'O time de BI reclama que os painéis ficam lentos quando as cargas pesadas de transformação rodam à noite e de manhã. Qual solução decorre da separação armazenamento/computação?', 'c', [
          'Copiar toda a base para um segundo warehouse e manter as cópias sincronizadas manualmente',
          'Limitar os painéis a um único usuário por vez para reduzir a competição por recursos',
          'Criar clusters de computação distintos para cargas e para painéis lendo os mesmos dados',
          'Mover os dados para uma planilha, cuja velocidade independe da carga do servidor'
        ], 'Clusters separados sobre o mesmo armazenamento isolam as cargas sem duplicar dados. Copiar a base cria custo e divergência; limitar usuários e usar planilhas não resolvem o problema.'),
        mcq('q3', 'Num modelo de cobrança por capacidade (tempo de cluster ligado), qual erro mais gera custo à toa?', 'c', [
          'Armazenar os dados em formato colunar em vez de formato de linha',
          'Usar particionamento por data nas tabelas de fatos grandes',
          'Deixar o cluster ligado 24 horas sem consultas',
          'Escrever consultas com filtros nas colunas de partição'
        ], 'Nesse modelo paga-se pelo tempo ligado, então o ocioso é puro desperdício. Formato colunar, partições e filtros reduzem o trabalho e o custo, não o aumentam.'),
        fill('q4', 'Complete com o termo que designa a capacidade de aumentar e diminuir a computação conforme a demanda.', `# propriedade de plataformas em nuvem
propriedade = '___'   # em ingles: elasticity`, ['elasticidade', 'elasticity'], 'Elasticidade é ajustar a computação à demanda, ligando, crescendo e desligando recursos em vez de manter capacidade fixa.'),
        mcq('q5', 'Uma consulta lê 3 de 50 colunas de uma tabela de 1000 GB e filtra 7 de 365 partições diárias. Aproximadamente quantos GB ela precisa ler, no modelo simplificado do slide?', 'd', [
          'Cerca de 60 GB',
          'Cerca de 1000 GB',
          'Cerca de 20 GB',
          'Cerca de 1 GB'
        ], 'Colunas: 3/50 = 6%; partições: 7/365 = cerca de 1,9%; combinados dão 1000 x 0,06 x 0,019, cerca de 1,15 GB. 60 GB ignora o filtro de partição; 1000 GB é leitura total; 20 GB não corresponde a nenhuma combinação.'),
        mcq('q6', 'Por que SELECT * costuma ser uma má prática em warehouses colunares cobrados por dados lidos?', 'a', [
          'Lê todas as colunas, aumentando dados lidos e custo mesmo quando só algumas são usadas',
          'Retorna as colunas em ordem aleatória, o que quebra os painéis que as consomem e obriga a refazer as visualizações',
          'Bloqueia a tabela para escrita de outros usuários enquanto a consulta executa',
          'Só funciona em tabelas pequenas e falha com erro nas tabelas de fatos grandes'
        ], 'Em armazenamento colunar, cada coluna lida custa; pedir todas gera custo e expõe também colunas pessoais desnecessárias. As outras alegações são falsas.'),
        mcq('q7', 'Que preocupação adicional existe ao escolher onde os dados pessoais ficam armazenados num warehouse em nuvem?', 'b', [
          'A região só afeta o preço do armazenamento e não questões de privacidade ou de conformidade legal',
          'A região de armazenamento pode ter implicações legais de transferência internacional',
          'Dados pessoais só podem ficar em warehouses e não em lagos de arquivos',
          'A região escolhida define quais colunas podem ser mascaradas pela plataforma'
        ], 'A localização dos dados pode ter implicações legais; a decisão envolve a área jurídica. Região não se limita a custo, a lei não restringe dados pessoais a warehouses e o mascaramento independe da região.'),
        fill('q8', 'Complete com o nome do recurso que desliga o cluster automaticamente quando ele fica ocioso, reduzindo o custo (auto-suspensão: escreva a palavra que completa o nome).', `# configuracao de cluster
cluster = criar(tamanho='M', auto___=True)   # desliga sozinho quando ocioso`, ['suspensao', 'suspensão', 'suspend'], 'A auto-suspensão desliga a computação ociosa; no modelo de cobrança por tempo ligado, evita pagar por capacidade sem uso.')
      ]
    },
    {
      id: 'bdi-59-bancos-olap-de-baixa-latencia',
      title: 'Bancos OLAP de baixa latência',
      goal: 'Entender bancos analíticos colunares para consultas interativas sobre eventos quase em tempo real: ingestão de streaming, segmentos, pré-agregação (rollup) e seus limites.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um banco OLAP de baixa latência',
            'Um data warehouse (lição de warehouses em nuvem) responde consultas analíticas sobre grandes volumes, mas costuma ser carregado em lotes e atender poucas pessoas analistas. Há casos em que se quer o oposto: painéis ou telas de produto que mostram métricas de eventos de poucos segundos atrás, consultados por muitas pessoas ao mesmo tempo, com resposta em fração de segundo (por exemplo, requisições por minuto de cada página de um site). Para isso existe a categoria dos bancos OLAP de baixa latência, colunares e distribuídos, desenhados para filtros e agregações rápidos sobre eventos que chegam continuamente (exemplos de produtos da categoria: Druid, ClickHouse e Pinot; as características exatas variam conforme a documentação do produto na versão em uso, e esta lição não compara desempenho). Recordando OLTP e OLAP: aqui a carga é analítica (varrer muitas linhas e agregar), mas com exigência de latência e concorrência típicas de aplicações.'
          ),
          sl(
            'Ingestão de streaming e segmentos',
            'Estes bancos costumam ingerir eventos direto de um log distribuído (como o Kafka, visto na lição de tópicos, partições e offsets). Conceito geral: os eventos recém-chegados ficam numa área em memória que já pode ser consultada, o que dá frescor de segundos; periodicamente esses dados são compactados em segmentos imutáveis, em formato colunar, particionados por tempo e distribuídos pelo cluster. A coluna de tempo é central: quase toda consulta filtra por intervalo de tempo, e o particionamento por tempo permite descartar segmentos inteiros (como a poda de partições). Por serem imutáveis, os segmentos são rápidos de ler e fáceis de replicar, mas corrigir ou apagar uma linha individual é difícil: reescreve-se um segmento inteiro (relembre a lição de tabelas ACID em lake para a mesma tensão). Outro traço de projeto: tabelas largas e desnormalizadas, com as dimensões já embutidas no evento, em vez de muitos joins no momento da consulta.'
          ),
          sl(
            'Pré-agregação (rollup)',
            'Rollup é agregar na ingestão: em vez de guardar cada evento, guarda-se uma linha por combinação de dimensões e tempo truncado (por exemplo, por minuto e por página), com métricas já calculadas (contagem, soma, máximo). A tabela fica muito menor e as consultas mais rápidas. O preço: perde-se o detalhe de cada evento individual; o que não foi agregado na ingestão não pode ser recuperado depois. Escolha as dimensões e a granularidade de tempo olhando para as perguntas que realmente serão feitas.\n\nSimulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Geramos 50 mil eventos fictícios (segundo, página, latência em ms), em 10 minutos, e fazemos o rollup por minuto e página:',
            `rnd = random.Random(11)
paginas = ['/home', '/busca', '/produto', '/carrinho']
# eventos brutos fictícios: (segundo_epoch, pagina, latencia_ms)
eventos = [(1_700_000_000 + rnd.randint(0, 599), rnd.choice(paginas), rnd.randint(20, 400)) for _ in range(50_000)]

# ROLLUP na ingestao: agrega por (minuto, pagina) guardando contagem, soma e maximo
rollup = defaultdict(lambda: [0, 0, 0])   # [contagem, soma_latencia, max_latencia]
for ts, pag, lat in eventos:
    r = rollup[(ts // 60, pag)]
    r[0] += 1; r[1] += lat; r[2] = max(r[2], lat)

print('eventos brutos:', len(eventos), '| linhas no rollup:', len(rollup))
print('reducao: %.0fx' % (len(eventos) / len(rollup)))

# saída real:
# eventos brutos: 50000 | linhas no rollup: 44
# reducao: 1136x`
          ),
          sl(
            'Consultando o rollup: o que se preserva e o que se perde',
            'Soma, contagem, máximo e mínimo são preservados e combináveis, então dá para responder \'qual a média de latência da página /busca?\' a partir do rollup, calculando soma total dividida pela contagem total. Cuidado com o erro clássico: a média das médias por minuto dá um número diferente (e errado), porque os minutos têm quantidades de eventos diferentes. Exemplo mental: o minuto 1 tem 2 eventos de média 10, o minuto 2 tem 8 eventos de média 20; a média correta é (20 + 160) / 10 = 18, e a média das médias seria 15. No código, a média por soma/contagem bate exatamente com a calculada nos dados brutos, e a média das médias difere:',
            `# Consulta sobre o rollup: latencia media da pagina /busca no periodo todo
cont = sum(v[0] for (m, p), v in rollup.items() if p == '/busca')
soma = sum(v[1] for (m, p), v in rollup.items() if p == '/busca')
print('media /busca pelo rollup: %.2f' % (soma / cont))
bruto = [lat for ts, p, lat in eventos if p == '/busca']
print('media /busca pelo bruto : %.2f' % (sum(bruto) / len(bruto)))

# Cuidado: media de medias erra; guarde soma e contagem
medias = [v[1] / v[0] for (m, p), v in rollup.items() if p == '/busca']
print('media das medias (errado em geral): %.2f' % (sum(medias) / len(medias)))

# saída real:
# media /busca pelo rollup: 210.69
# media /busca pelo bruto : 210.69
# media das medias (errado em geral): 210.42`
          ),
          sl(
            'Percentis e quando NÃO usar',
            'O que um rollup de soma e máximo não permite: percentis (p95 é a latência abaixo da qual ficam 95% das requisições). Uma saída é guardar no rollup um histograma por faixas (contar quantos eventos caíram em cada faixa de 100 ms) ou outras estruturas aproximadas (sketches), aceitando uma resposta aproximada; no exemplo, o p95 estimado cai na faixa certa, enquanto o valor exato exigiria os eventos brutos.\n\nQuando usar estes bancos: filtros e agregações sobre eventos em poucas tabelas largas, com baixa latência, muita concorrência e dados de poucos segundos de idade. Quando NÃO usar: análises ad hoc com muitos joins entre várias tabelas normalizadas, grande histórico explorado de forma exploratória, ou necessidade de atualizar e apagar linhas individuais com frequência: para isso o warehouse ou o lakehouse são mais adequados, e dados transacionais continuam em bancos OLTP. Muitas arquiteturas combinam os dois: o lago/warehouse para o histórico completo e o banco OLAP para a camada interativa recente.',
            `# Histograma por faixas (baldes de 100 ms) permite ESTIMAR percentis a partir do rollup
hist = defaultdict(int)
for ts, pag, lat in eventos:
    if pag == '/busca':
        hist[lat // 100] += 1
total = sum(hist.values()); acum = 0
for balde in sorted(hist):
    acum += hist[balde]
    if acum >= 0.95 * total:
        print('p95 estimado de /busca: na faixa %d-%d ms' % (balde * 100, balde * 100 + 99)); break
bruto.sort()
print('p95 exato pelo bruto:', bruto[int(0.95 * len(bruto)) - 1], 'ms')

# saída real:
# maximo pelo rollup: 400 | pelo bruto: 400
# p95 estimado de /busca: na faixa 300-399 ms
# p95 exato pelo bruto: 383 ms`
          ),
          sl(
            'Privacidade, retenção e segurança',
            'Eventos de navegação frequentemente trazem identificador de usuário, IP e dispositivo. Boas práticas: (1) minimização na ingestão: não leve para o banco OLAP campos pessoais de que as métricas não precisam; o rollup é uma oportunidade natural de descartar o detalhe individual, já que agrega por página e minuto sem guardar quem acessou; (2) pseudonimize o que for necessário (HMAC com chave em cofre, e lembre que pseudonimizar não é anonimizar); (3) cuidado com cardinalidade alta: se uma combinação de dimensões (cidade pequena, dispositivo raro, minuto específico) descreve uma única pessoa, o agregado deixa de proteger, e um painel pode expor alguém; defina um tamanho mínimo de grupo antes de exibir; (4) retenção: segmentos antigos devem expirar automaticamente conforme a política definida (TTL), e apagar uma pessoa específica de segmentos imutáveis é trabalhoso, o que reforça não ingerir o dado pessoal; (5) controle de acesso e criptografia em trânsito e em repouso, e logs sem dado pessoal. Visão geral que não substitui orientação jurídica sobre a LGPD.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma tela de produto precisa exibir requisições por minuto de cada página com dados de poucos segundos atrás, consultada por milhares de pessoas ao mesmo tempo. Qual categoria é mais adequada?', 'b', [
          'Um data warehouse carregado uma vez por noite, com consultas liberadas só no dia seguinte',
          'Um banco OLAP de baixa latência, colunar e distribuído, alimentado por streaming e consultável em frações de segundo',
          'Um banco OLTP normalizado, consultado com agregações e vários joins a cada requisição',
          'Um arquivo CSV atualizado manualmente a cada hora e enviado por e-mail às pessoas'
        ], 'A combinação de frescor de segundos, agregação e alta concorrência é o foco dos bancos OLAP de baixa latência. Uma carga noturna não atende ao frescor. Um OLTP não é desenhado para agregações pesadas sob alta concorrência de leitura analítica. Um CSV manual não escala nem tem frescor.'),
        mcq('q2', 'O que é o rollup na ingestão de um banco OLAP?', 'c', [
          'Compactar os arquivos de segmentos para ocupar menos espaço, sem alterar nenhuma linha',
          'Copiar cada evento para três máquinas do cluster, para garantir a durabilidade dos dados',
          'Agregar eventos por dimensões e tempo truncado, guardando métricas e não cada evento',
          'Reordenar os eventos por ordem de chegada para facilitar a leitura sequencial dos arquivos'
        ], 'Rollup troca eventos individuais por linhas agregadas (por exemplo, por minuto e página), reduzindo o volume; o detalhe individual se perde. Compactar arquivos é outra operação. Copiar para três máquinas é replicação. Reordenar eventos não reduz nem agrega nada.'),
        mcq('q3', 'No rollup por minuto, o minuto 1 tem 2 eventos com latência média 10 ms e o minuto 2 tem 8 eventos com média 20 ms. Qual é a latência média correta dos dois minutos juntos?', 'd', [
          '15 ms, que é a média simples das duas médias dos minutos',
          '30 ms, que é a soma das duas médias dos minutos',
          '10 ms, que é a média do primeiro minuto, por ter chegado antes dos demais',
          '18 ms, dividindo a soma total (180) pela contagem total (10 eventos)'
        ], 'A média verdadeira é soma total sobre contagem total: (2 x 10 + 8 x 20) / 10 = 18. A média das médias dá o mesmo peso a minutos com quantidades diferentes e erra. Somar médias não faz sentido. O minuto mais antigo não representa o conjunto.'),
        fill('q4', 'Complete a atualização do valor máximo de latência dentro do rollup:', `r[0] += 1; r[1] += lat; r[2] = ___(r[2], lat)`, ['max'], 'max(r[2], lat) mantém o maior valor visto até agora; contagem, soma e máximo são métricas combináveis, adequadas ao rollup.'),
        mcq('q5', 'Por que, nesses bancos, um evento que chegou há poucos segundos já pode aparecer em uma consulta?', 'c', [
          'Porque o banco espera o fim de cada dia para publicar os dados e depois mostra o dia anterior completo',
          'Porque a consulta reescreve o segmento com o evento novo antes de ler os dados',
          'Porque os eventos recentes ficam numa área em memória já consultável, antes de virarem segmentos imutáveis',
          'Porque o evento é copiado diretamente para o navegador da pessoa que abre o painel'
        ], 'A ingestão de streaming mantém os dados novos numa estrutura consultável, o que dá o frescor de segundos, e depois os compacta em segmentos. Esperar o fim do dia seria o modelo em lote. Reescrever segmentos a cada consulta seria lento. O navegador não recebe o evento bruto.'),
        mcq('q6', 'Uma equipe precisa explorar livremente cinco anos de histórico com joins entre muitas tabelas normalizadas e atualizar linhas individuais com frequência. O que a lição indica?', 'b', [
          'Usar só o banco OLAP de baixa latência, já que ele substitui as demais camadas de dados e de armazenamento',
          'Preferir um warehouse ou lakehouse, deixando o banco OLAP para a camada interativa recente',
          'Usar um arquivo de log, que permite consultar e atualizar linhas individuais com baixo custo',
          'Fazer o rollup por segundo e descartar o histórico mais antigo para economizar espaço'
        ], 'Joins complexos, histórico longo e exploração ad hoc combinam melhor com warehouse ou lakehouse; o banco OLAP cobre a camada recente e interativa. Ele não substitui as outras camadas. Um arquivo de log não é um mecanismo para consultas analíticas ou atualizações. Descartar o histórico contraria a necessidade.'),
        mcq('q7', 'Um painel precisa mostrar o p95 da latência por minuto, mas o rollup só guarda contagem, soma e máximo. O que fazer?', 'c', [
          'Calcular o p95 do dia como a média dos valores máximos registrados em cada minuto',
          'Usar o valor máximo do período como se fosse o p95 do painel',
          'Guardar também um histograma por faixas de latência, aceitando um percentil aproximado em vez de exato',
          'Multiplicar a média de latência por 0,95 e exibir o resultado como p95'
        ], 'Percentis exigem informação da distribuição: um histograma por faixas ou estrutura aproximada permite estimá-los a partir do rollup. A média dos máximos e o máximo não são o p95. Multiplicar a média por 0,95 não tem relação estatística com percentil.'),
        fill('q8', 'Complete a truncagem do tempo para minutos (o timestamp está em segundos):', `rollup[(ts // ___, pag)]`, ['60'], 'Dividir os segundos por 60 (divisão inteira) agrupa os eventos pelo minuto a que pertencem, que é a granularidade do rollup.')
      ]
    },
    {
      id: 'bdi-45-nosql-consistencia-e-quorum',
      title: 'NoSQL: consistência eventual e quorum',
      goal: 'Entender réplicas, consistência eventual, quorum R+W>N e reparo de réplicas em bancos NoSQL distribuídos, com uma simulação executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que bancos NoSQL e réplicas',
            'Bancos NoSQL ("não só SQL") surgiram para escalar horizontalmente e ficar disponíveis mesmo com falhas. Famílias principais: chave-valor (guardar e buscar por chave, como cache de sessões), documentos (objetos JSON flexíveis, como cadastros), colunas largas (muitas linhas e colunas distribuídas por chave, como histórico de eventos) e grafos (próxima lição). Para suportar falhas, cada dado é REPLICADO em N máquinas (por exemplo, N = 3). Replicar traz um problema: se uma escrita chega a uma réplica e ainda não às outras, uma leitura pode devolver um valor velho. A consequência é uma escolha entre consistência, disponibilidade e latência; o raciocínio teórico (teorema CAP, consenso) está no curso de Computação Distribuída. Aqui vemos o mecanismo de quorum que muitos bancos distribuídos usam.'
          ),
          sl(
            'N, W e R: o quorum',
            'Três números controlam o equilíbrio. N: quantas réplicas guardam cada dado. W: em quantas réplicas a escrita precisa ser confirmada para ser considerada bem-sucedida. R: de quantas réplicas a leitura consulta antes de responder, devolvendo o valor de versão mais recente entre as consultadas. Regra do quorum: se R + W > N, todo conjunto de leitura se sobrepõe a todo conjunto de escrita em pelo menos uma réplica, então a leitura enxerga a última escrita confirmada. Com N = 3: W=2 e R=2 (soma 4, consistente, equilíbrio comum); W=3 e R=1 (escrita lenta, leitura rápida); W=1 e R=3 (escrita rápida, leitura lenta); W=1 e R=1 (soma 2, mais rápido, mas pode ler valor velho). Falhas e relógios imperfeitos podem enfraquecer essa garantia na prática.'
          ),
          sl(
            'Consistência eventual e conflitos',
            'CONSISTÊNCIA EVENTUAL significa: se ninguém escrever mais, todas as réplicas acabam convergindo para o mesmo valor, mas durante a janela de convergência leituras podem divergir. É aceitável para um contador de curtidas ou um carrinho de compras; é perigoso para um saldo bancário. Quando duas escritas concorrentes chegam a réplicas diferentes, é preciso resolver o conflito: ÚLTIMO QUE ESCREVE VENCE (usa o carimbo de tempo; simples, mas pode perder uma escrita, sobretudo se os relógios das máquinas divergirem), VETORES DE VERSÃO (detectam que houve concorrência e devolvem as duas versões para a aplicação decidir) ou estruturas feitas para fundir sem conflito (conjuntos e contadores replicáveis, os CRDTs, só visão geral aqui).'
          ),
          sl(
            'Simulação do quorum',
            'Simulação didática em Python puro: o conceito é o mesmo, o sistema real é muito mais complexo. Com N = 3 réplicas, o código testa todas as combinações possíveis de réplicas que confirmaram uma escrita (W) e de réplicas consultadas numa leitura (R), e conta quantas leituras devolveriam o valor velho. Depois mostra um read repair. Execução real.',
            `from itertools import combinations

N = 3

def testa(W, R):
    velhas = total = 0
    for ws in combinations(range(N), W):          # escrita confirmada nestas W replicas
        estado = [(0, 'v0')] * N                  # (versao, valor)
        for i in ws:
            estado[i] = (1, 'v1')
        for rs in combinations(range(N), R):      # leitura consulta estas R replicas
            total += 1
            if max(estado[i] for i in rs)[0] != 1:
                velhas += 1
    return velhas, total

for W, R in [(1, 1), (1, 2), (2, 1), (2, 2), (3, 1), (1, 3)]:
    v, t = testa(W, R)
    rel = '>' if R + W > N else '<='
    print(f'W={W} R={R} R+W={R + W} {rel} N: leituras velhas {v}/{t}')

# read repair: a leitura percebe a divergencia e corrige a replica atrasada
estado = [(1, 'v1'), (0, 'v0'), (0, 'v0')]
lidas = [0, 1]
melhor = max(estado[i] for i in lidas)
for i in lidas:
    estado[i] = melhor
print('apos read repair das replicas 0 e 1:', estado)

# Saída real (executado):
# W=1 R=1 R+W=2 <= N: leituras velhas 6/9
# W=1 R=2 R+W=3 <= N: leituras velhas 3/9
# W=2 R=1 R+W=3 <= N: leituras velhas 3/9
# W=2 R=2 R+W=4 > N: leituras velhas 0/9
# W=3 R=1 R+W=4 > N: leituras velhas 0/3
# W=1 R=3 R+W=4 > N: leituras velhas 0/3
# apos read repair das replicas 0 e 1: [(1, 'v1'), (1, 'v1'), (0, 'v0')]`
          ),
          sl(
            'Mecanismos de reparo',
            'Mesmo com quorum, réplicas ficam defasadas (uma máquina caiu, a rede falhou). Os bancos usam reparos. READ REPAIR: ao ler de várias réplicas, se elas divergem, o sistema devolve o valor mais recente e atualiza as atrasadas. HINTED HANDOFF (entrega por dica): se uma réplica está fora, outra guarda a escrita e a entrega quando ela voltar. ANTI-ENTROPIA: processo em segundo plano que compara réplicas (muitas vezes por árvores de hash, para comparar grandes volumes sem trocar todos os dados) e corrige as diferenças. Nota de privacidade: em muitos sistemas distribuídos, apagar um dado grava um marcador de exclusão (tombstone) que precisa chegar a todas as réplicas e só some na compactação; eliminar dados de um titular exige entender esse ciclo e conferir a documentação do produto na versão em uso.'
          ),
          sl(
            'Escolhendo os níveis certos',
            'A escolha de consistência é por caso de uso, e muitos bancos permitem ajustar R e W por operação. Contador de visualizações: consistência eventual e W=1 bastam, ganhando velocidade. Perfil de usuário lido de vários países: um meio-termo, como quorum, para evitar leituras velhas frequentes. Saldo e estoque: requer garantias mais fortes (quorum com transações, ou um banco de outro tipo). Erros comuns: usar o nível mais forte para tudo e pagar latência desnecessária, ou o mais fraco para tudo e depois descobrir dados inconsistentes em decisões importantes. Veja também a lição de tabelas ACID: consistência forte é possível, mas tem custo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um banco NoSQL tem N=3 réplicas. Qual configuração garante que toda leitura enxergue a última escrita confirmada, ignorando falhas?', 'c', [
          'W=1 e R=1, pois R+W = 2 equivale a uma réplica de cada lado',
          'W=1 e R=2, pois R+W = 3 é igual a N e basta para sobrepor',
          'W=2 e R=2, pois R+W = 4 é maior que N',
          'W=2 e R=1, pois R+W = 3 é igual a N e basta para sobrepor'
        ], 'A garantia exige R+W maior que N, assim qualquer leitura e qualquer escrita compartilham ao menos uma réplica. Somas iguais ou menores que N permitem conjuntos disjuntos, como mostrou a simulação.'),
        mcq('q2', 'Por que W=3 e R=1 com N=3 pode ser uma boa escolha em alguns sistemas?', 'd', [
          'A escrita é mais rápida que com W=1, porque exige menos confirmações das réplicas',
          'Dispensa totalmente o uso de réplicas, pois uma única consulta basta para ler',
          'Permite que leituras devolvam valores velhos sem que isso seja um problema para o sistema, o que é desejável em qualquer cenário',
          'A leitura é rápida e sempre vê o dado mais recente, ao custo de escritas mais lentas e mais sensíveis a falhas'
        ], 'Como todas as réplicas confirmam a escrita, qualquer réplica consultada tem o dado atual (soma 4 > 3). O custo é escrita mais lenta e indisponível se uma réplica cair. As outras opções contrariam esse raciocínio.'),
        mcq('q3', 'Em qual dado a consistência eventual é mais aceitável?', 'd', [
          'Saldo de uma conta bancária',
          'Estoque restante de um produto raro em promoção',
          'Registro de que uma transferência já foi executada',
          'Contador de curtidas de uma publicação'
        ], 'Um contador defasado por instantes causa dano mínimo. Saldos, estoques e registros de transações exigem garantias fortes para evitar decisões erradas, como gastar duas vezes o mesmo valor.'),
        fill('q4', 'Complete com a sigla do número de réplicas que guardam cada dado no esquema de quorum.', `# parametros de replicacao
# regra: R + W > ___   (para leituras consistentes)`, ['n'], 'N é o número total de réplicas; R + W maior que N garante a sobreposição entre leitura e escrita.'),
        mcq('q5', 'Duas escritas concorrentes no mesmo registro chegam a réplicas diferentes, com relógios das máquinas levemente desajustados. Qual risco tem a política "último que escreve vence"?', 'a', [
          'Uma escrita legítima pode ser descartada silenciosamente',
          'As duas escritas são mantidas e a aplicação precisa escolher qual usar a cada leitura',
          'O banco recusa ambas as escritas e retorna erro ao cliente em todos os casos',
          'As réplicas deixam de convergir mesmo que cessem as escritas'
        ], 'A política escolhe pelo carimbo; com relógios imprecisos, a escrita realmente mais recente pode perder. Manter as duas versões é o comportamento de vetores de versão; as outras opções não decorrem dessa política.'),
        mcq('q6', 'O que faz o read repair?', 'c', [
          'Reescreve periodicamente todo o banco a partir de um backup mais antigo para limpar inconsistências e restaurar o estado anterior das réplicas',
          'Reenvia a escrita ao cliente quando uma réplica rejeita o dado, até conseguir confirmar',
          'Ao ler de várias réplicas e achar divergência, devolve o valor mais recente e atualiza as réplicas atrasadas',
          'Cifra novamente o dado lido para que as réplicas atrasadas não consigam acessá-lo'
        ], 'O read repair aproveita a leitura para corrigir réplicas defasadas. Restaurar backups, reenviar ao cliente ou recifrar não descrevem o mecanismo.'),
        mcq('q7', 'Por que apagar dados pessoais em um banco distribuído exige cuidado extra?', 'b', [
          'Bancos distribuídos não permitem exclusão de dados de forma direta',
          'O apagar grava um marcador de exclusão (tombstone) que precisa se propagar às réplicas e só some na compactação',
          'A exclusão só vale se for feita pelo mesmo cliente que gravou o dado originalmente e antes que as réplicas sincronizem',
          'O dado apagado é movido para o catálogo, onde passa a ser público para consulta'
        ], 'Em muitos sistemas a exclusão é um marcador replicado e a remoção física ocorre depois; é preciso conhecer o ciclo para provar a eliminação. As outras afirmações são falsas.'),
        fill('q8', 'Complete com o termo que designa a propriedade em que as réplicas convergem para o mesmo valor se ninguém escrever mais.', `# modelo de consistencia
modelo = 'consistencia ___'   # em ingles: eventual consistency`, ['eventual'], 'Na consistência eventual, as réplicas acabam convergindo quando as escritas cessam, ao custo de leituras divergentes na janela intermediária.')
      ]
    },
    {
      id: 'bdi-46-grafos-e-analise-de-grafos',
      title: 'Grafos e análise de grafos',
      goal: 'Modelar dados como grafo, calcular grau, caminhos e componentes com busca em largura em Python e reconhecer quando usar um banco de grafos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dados em que a relação é o assunto',
            'Um GRAFO é um conjunto de NÓS (também vértices: pessoas, contas, produtos) ligados por ARESTAS (relações: segue, transfere para, comprou). Num banco de grafos, nós e arestas podem ter RÓTULOS (tipo: Pessoa, Conta) e PROPRIEDADES (atributos como nome e data), no chamado modelo de grafo de propriedades. Quando usar: perguntas em que a ligação importa mais que a linha isolada, como "quem são os amigos dos amigos", "qual a rota mais curta", "estas contas estão ligadas a uma conta suspeita de fraude", recomendação ("quem comprou isto também comprou") e dependências entre sistemas. Para tabelas simples de pedidos e clientes, o modelo relacional continua sendo a melhor escolha.'
          ),
          sl(
            'Por que não só joins',
            'Dá para guardar um grafo em tabelas (uma tabela de nós, uma de arestas). Perguntas de um salto são joins simples. O problema aparece em TRAVESSIAS de profundidade variável ("alcançáveis em até 5 saltos"): cada salto é um join adicional sobre a tabela de arestas, e o custo e a complexidade crescem rápido. Bancos de grafos guardam cada nó junto com ponteiros diretos para seus vizinhos, de modo que percorrer uma aresta custa pouco, independentemente do tamanho total do grafo. Isso é um conceito, e o ganho depende de cada produto e dos dados; meça no seu caso. Repare na ligação com o que vimos sobre joins distribuídos: ligações entre dados espalhados em várias máquinas são caras.'
          ),
          sl(
            'Vocabulário de análise de grafos',
            'GRAU de um nó: quantas arestas ele tem (em grafos dirigidos, grau de entrada e de saída). Nós de grau muito alto são hubs (ou supernós), e causam desequilíbrio quando o grafo é particionado. CAMINHO: sequência de nós ligados por arestas; o CAMINHO MAIS CURTO tem o menor número de saltos. TRAVESSIA: percorrer o grafo a partir de um nó; BUSCA EM LARGURA (BFS) visita primeiro os vizinhos, depois os vizinhos dos vizinhos, e por isso encontra o caminho com menos saltos em grafos sem peso. COMPONENTE CONEXO: grupo de nós que se alcançam entre si; nós em componentes diferentes não têm caminho entre eles. CICLO: caminho que volta ao ponto de partida (importante em fraudes de "dinheiro em círculo"). CENTRALIDADE: medidas de importância de um nó, a mais simples sendo o próprio grau.'
          ),
          sl(
            'BFS, grau e componentes em Python',
            'O código constrói um grafo não dirigido fictício, calcula o grau de cada nó, encontra o caminho mais curto entre dois nós com BFS (usando uma fila) e lista os componentes conexos. Execução real, biblioteca padrão.',
            `from collections import deque, defaultdict

arestas = [('A', 'B'), ('B', 'C'), ('C', 'D'), ('A', 'E'), ('E', 'D'), ('F', 'G')]
g = defaultdict(set)
for a, b in arestas:
    g[a].add(b)
    g[b].add(a)               # nao dirigido: relacao nos dois sentidos

print('graus:', {n: len(g[n]) for n in sorted(g)})

def menor_caminho(origem, destino):
    fila = deque([[origem]])
    visitados = {origem}
    while fila:
        caminho = fila.popleft()
        no = caminho[-1]
        if no == destino:
            return caminho
        for viz in sorted(g[no]):
            if viz not in visitados:
                visitados.add(viz)
                fila.append(caminho + [viz])
    return None               # sem caminho: componentes diferentes

print('A -> D:', menor_caminho('A', 'D'))
print('A -> G:', menor_caminho('A', 'G'))

def componentes():
    vistos, grupos = set(), []
    for n in sorted(g):
        if n not in vistos:
            grupo, pilha = set(), [n]
            while pilha:
                x = pilha.pop()
                if x not in grupo:
                    grupo.add(x)
                    pilha.extend(g[x] - grupo)
            vistos |= grupo
            grupos.append(sorted(grupo))
    return grupos

print('componentes:', componentes())

# Saída real (executado):
# graus: {'A': 2, 'B': 2, 'C': 2, 'D': 2, 'E': 2, 'F': 1, 'G': 1}
# A -> D: ['A', 'E', 'D']
# A -> G: None
# componentes: [['A', 'B', 'C', 'D', 'E'], ['F', 'G']]`
          ),
          sl(
            'Neo4j e Cypher (ilustrativo, não executado aqui)',
            'Neo4j é um banco de grafos conhecido e Cypher é a sua linguagem de consulta, em que se desenha o padrão a procurar com parênteses para nós e setas para arestas. Abaixo, ilustrativo e não executado aqui (a sintaxe pode mudar entre versões: confira a documentação do produto). Note o parâmetro $id em vez de concatenar texto na consulta, para evitar injeção. Os dados seriam fictícios.',
            `// contas ligadas por transferencias, ate 3 saltos de uma conta
MATCH (a:Conta {id: $id})-[:TRANSFERE*1..3]->(b:Conta)
RETURN DISTINCT b.id AS conta_alcancada

// grau de saida de cada conta
MATCH (c:Conta)-[t:TRANSFERE]->()
RETURN c.id, count(t) AS grau_saida
ORDER BY grau_saida DESC
LIMIT 10`
          ),
          sl(
            'Escala, privacidade e armadilhas',
            'Processar grafos enormes é difícil porque as arestas ligam dados que não cabem numa só máquina e porque é complicado dividir um grafo sem cortar muitas ligações; frameworks de grafos sobre motores distribuídos usam o modelo "pensar como vértice", em que cada nó troca mensagens com seus vizinhos em rodadas (ideia próxima à do MapReduce iterativo). Privacidade: um grafo revela relações pessoais (quem fala com quem, quem transfere para quem), e mesmo sem nomes é possível reidentificar pessoas pelo padrão das conexões; trate o grafo como dado pessoal sempre que ele se refira a pessoas. Armadilhas comuns: usar grafo onde bastaria uma tabela, travessias sem limite de profundidade que explodem em tamanho e ignorar supernós.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual pergunta é mais natural para um banco de grafos do que para tabelas isoladas?', 'b', [
          'Qual é a soma de vendas por dia no último mês',
          'Quais contas estão ligadas, direta ou indiretamente, a uma conta suspeita de fraude',
          'Quantos clientes cadastrados possuem o mesmo estado de residência',
          'Qual foi o valor médio de cada pedido por categoria de produto em cada região no último trimestre'
        ], 'Alcançabilidade por vários saltos é o ponto forte do grafo. As demais são agregações e contagens que tabelas e SQL tradicional resolvem bem.'),
        mcq('q2', 'O que é o grau de um nó?', 'd', [
          'A distância do nó até o nó mais distante do grafo',
          'O rótulo que indica o tipo do nó, como Pessoa ou Conta',
          'A quantidade de propriedades armazenadas dentro do nó',
          'O número de arestas ligadas a ele'
        ], 'Grau é a contagem de arestas incidentes. Distância máxima, rótulo e quantidade de propriedades são outras noções.'),
        mcq('q3', 'Por que a BFS encontra o caminho com menos saltos em um grafo sem pesos?', 'c', [
          'Percorre cada caminho possível até o fim e depois escolhe o mais curto entre vários',
          'Usa uma pilha e mergulha em um único caminho até esgotá-lo antes de voltar',
          'Visita os nós por camadas de distância: primeiro os vizinhos, depois os vizinhos dos vizinhos',
          'Ordena os nós por grau e começa pelos hubs, que ficam no caminho curto'
        ], 'A fila garante que todos os nós a k saltos sejam visitados antes dos de k+1 saltos, então o primeiro encontro do destino usa o mínimo de saltos. Pilha é a busca em profundidade, que não garante o menor caminho.'),
        fill('q4', 'Complete com a estrutura de dados que o código usa para a BFS, em que o primeiro a entrar é o primeiro a sair.', `from collections import deque
estrutura = deque([['A']])     # a BFS usa uma ___ (primeiro a entrar, primeiro a sair)`, ['fila', 'queue'], 'A BFS usa uma fila (FIFO) para processar os nós por camadas de distância; com pilha seria busca em profundidade.'),
        mcq('q5', 'No grafo do exemplo, menor_caminho(\'A\', \'G\') retorna None. O que isso indica?', 'a', [
          'A e G estão em componentes conexos diferentes, sem caminho entre eles',
          'O nó G não existe e a função deveria ter lançado um erro de índice',
          'A BFS falhou porque o grafo contém um ciclo e a busca ficou presa nele',
          'A e G têm o mesmo grau, e por isso a função não consegue distingui-los'
        ], 'F e G formam um componente separado de A, B, C, D e E; sem aresta entre os grupos, não há caminho. O conjunto de visitados evita laços infinitos em ciclos, e o grau não influencia.'),
        mcq('q6', 'Qual é uma preocupação de privacidade específica de dados em grafo?', 'c', [
          'Grafos não podem conter dados pessoais, portanto não estão sujeitos à LGPD',
          'A BFS apaga as arestas visitadas e com isso elimina os dados pessoais do grafo',
          'As conexões podem permitir reidentificar pessoas mesmo sem nomes',
          'O rótulo dos nós é cifrado automaticamente por qualquer banco de grafos'
        ], 'O padrão de relações pode ser único e identificar pessoas. Grafos de pessoas contêm dados pessoais, a BFS apenas lê e nenhuma cifra é automática.'),
        mcq('q7', 'Por que o exemplo em Cypher usa $id em vez de montar o texto da consulta com o valor?', 'a', [
          'Para passar o valor como parâmetro, evitando injeção de código na consulta',
          'Porque a sintaxe da linguagem só aceita variáveis com o prefixo cifrão',
          'Porque o parâmetro faz a consulta percorrer o grafo em largura em vez de profundidade',
          'Porque o cifrão faz o banco ocultar o id nas respostas e logs de auditoria'
        ], 'Parametrizar separa dado de comando e evita injeção. O cifrão não define o tipo de travessia nem mascara resultados; literais também seriam aceitos pela sintaxe.'),
        fill('q8', 'Complete com o termo que designa um grupo de nós que se alcançam entre si por algum caminho (componente ___).', `# componentes do grafo
grupos = componentes()   # cada grupo e um componente ___ (nos que se alcancam)`, ['conexo', 'conectado'], 'Componente conexo é o conjunto máximo de nós alcançáveis entre si; nós em componentes diferentes não têm caminho entre eles.')
      ]
    },
    {
      id: 'bdi-47-series-temporais',
      title: 'Séries temporais',
      goal: 'Trabalhar com dados indexados por tempo: carimbos, downsampling, retenção em camadas e compressão por delta, com demonstração executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que são séries temporais',
            'Uma série temporal é uma sequência de medições ordenadas no tempo: temperatura de um sensor a cada segundo, uso de CPU de um servidor a cada minuto, consumo de energia de um medidor, preço de um ativo, contagem de acessos por hora. Cada ponto tem um CARIMBO DE TEMPO, um ou mais VALORES e, em geral, TAGS que identificam a fonte (sensor=s42, regiao=sul). O padrão de uso é muito particular: os dados chegam quase sempre em ordem de tempo e raramente são alterados (só anexados); as consultas pedem janelas de tempo ("últimos 15 minutos", "média por hora do mês passado") e as medições recentes importam mais que as antigas. Esse padrão justifica bancos e formatos especializados, que otimizam gravação sequencial, compressão e remoção de dados antigos.'
          ),
          sl(
            'Carimbos de tempo: cuidados',
            'Guarde o carimbo em UTC (tempo universal, sem fuso nem horário de verão) e converta para o fuso local só na exibição; misturar fusos é uma fonte clássica de erros, como horas duplicadas ou perdidas na mudança de horário. Defina a precisão (segundos, milissegundos) conforme o uso, pois precisão excessiva custa espaço. Distinga TEMPO DO EVENTO (quando a medição aconteceu) de TEMPO DE INGESTÃO (quando chegou ao sistema): eventos chegam atrasados e fora de ordem, tema que vimos em janelas e watermarks de streaming. Relógios de dispositivos podem estar desajustados; um sensor com relógio errado gera pontos "no futuro". Valide carimbos na ingestão (não pode estar muito à frente de agora, nem muito antes do esperado).'
          ),
          sl(
            'Downsampling e retenção em camadas',
            'DOWNSAMPLING é reduzir a resolução: transformar muitos pontos em poucos, agregando por janela (média, mínimo, máximo, contagem). Mil leituras por minuto viram um ponto por minuto e depois um por hora. Guarde min e max junto da média, porque a média esconde picos. RETENÇÃO é por quanto tempo cada resolução é mantida; o esquema típico é em camadas: dados brutos por poucos dias, agregados por minuto por semanas e agregados por hora por anos, com remoção automática do que venceu. Isso reduz custo e também risco: séries de medidores residenciais ou de localização podem revelar hábitos de uma pessoa (quando acorda, quando viaja), então agregue e apague o detalhe assim que ele deixa de ser necessário, e trate séries de pessoas como dados pessoais.'
          ),
          sl(
            'Compressão por delta, na prática',
            'Em séries, os valores vizinhos são parecidos e os carimbos costumam ser regulares. A COMPRESSÃO POR DELTA guarda a primeira medida inteira e depois só as diferenças em relação à anterior; o DELTA DE DELTA guarda a diferença das diferenças, que para um sensor regular é quase sempre zero, e zeros se comprimem extremamente bem. O código gera mil carimbos de um sensor a cada 60 segundos (fictício) e compara o tamanho do bruto, comprimido com zlib, com os deltas e com os deltas de deltas, verificando que dá para reconstruir os dados. Depois faz um downsampling por hora. Simulação didática; bancos de séries reais usam técnicas parecidas, mais sofisticadas. Execução real.',
            `import random, struct, zlib

rng = random.Random(1)
t0 = 1_700_000_000
ts = [t0 + 60 * i for i in range(1000)]               # 1 ponto por minuto
vals = [200 + (i % 7) + rng.randint(0, 2) for i in range(1000)]

bruto = struct.pack(f'>{len(ts)}q', *ts)                # 8 bytes por carimbo
deltas = [ts[0]] + [ts[i] - ts[i - 1] for i in range(1, len(ts))]
dd = [deltas[0], deltas[1]] + [deltas[i] - deltas[i - 1] for i in range(2, len(deltas))]

print('bruto            :', len(bruto), 'bytes')
print('bruto + zlib     :', len(zlib.compress(bruto)), 'bytes')
print('deltas + zlib    :', len(zlib.compress(struct.pack(f'>{len(deltas)}q', *deltas))), 'bytes')
print('delta-delta+zlib :', len(zlib.compress(struct.pack(f'>{len(dd)}q', *dd))), 'bytes')

# reconstrucao a partir do delta de delta
d = dd[:2]
for x in dd[2:]:
    d.append(d[-1] + x)
rec = [d[0]]
for x in d[1:]:
    rec.append(rec[-1] + x)
print('reconstrucao exata:', rec == ts)

# downsampling: de 1 ponto por minuto para 1 por hora (media, min, max)
horas = {}
for t, v in zip(ts, vals):
    horas.setdefault(t // 3600, []).append(v)
print('pontos antes:', len(vals), '| depois:', len(horas))
h0 = horas[min(horas)]
print('1a janela:', 'n =', len(h0), 'media =', round(sum(h0) / len(h0), 2), 'min =', min(h0), 'max =', max(h0))

# Saída real (executado):
# bruto            : 8000 bytes
# bruto + zlib     : 2225 bytes
# deltas + zlib    : 45 bytes
# delta-delta+zlib : 41 bytes
# reconstrucao exata: True
# pontos antes: 1000 | depois: 17
# 1a janela: n = 47 media = 203.79 min = 200 max = 207`
          ),
          sl(
            'Cardinalidade, bancos e consultas típicas',
            'CARDINALIDADE é o número de séries distintas, dado pelas combinações de tags. Uma tag com valores quase únicos (id de requisição, id de usuário) faz o número de séries explodir e derruba o desempenho; use tags para dimensões de poucos valores (região, tipo de sensor) e coloque identificadores únicos em outro lugar. Bancos de séries temporais (uma categoria de produtos, além de extensões de bancos relacionais) oferecem funções de janela de tempo, agregação por intervalos, interpolação de pontos faltantes, retenção automática e agregações contínuas (mantidas atualizadas). Consultas típicas: taxa de variação, média móvel, comparação com a mesma hora da semana anterior e detecção de anomalias, como vimos em observabilidade de dados. Para métricas de infraestrutura e para dados de IoT, o conceito é o mesmo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual característica distingue o padrão de uso de séries temporais de uma tabela transacional comum?', 'b', [
          'Atualizações frequentes de linhas antigas feitas por vários usuários ao mesmo tempo',
          'Dados anexados em ordem de tempo, raramente alterados, consultados por janelas de tempo',
          'Consultas que dependem de junções entre dezenas de tabelas de cadastro',
          'Registros que precisam ser lidos integralmente a cada consulta, sem uso de janelas'
        ], 'Séries são append-only e consultadas por intervalo de tempo, o que justifica otimizações específicas. Atualizações constantes, muitas junções e leitura integral descrevem outros cenários.'),
        mcq('q2', 'Por que guardar carimbos de tempo em UTC e converter para o fuso local apenas na exibição?', 'b', [
          'Porque o UTC ocupa menos bytes do que qualquer horário local nos formatos',
          'Evita ambiguidades como horas duplicadas ou ausentes na mudança de horário e mistura de fusos',
          'Porque assim os eventos chegam em ordem, mesmo que os sensores enviem com atraso',
          'Porque o UTC dispensa a validação dos carimbos e de relógios desajustados nos sensores ou nos servidores de ingestão'
        ], 'UTC é um referencial único e sem horário de verão, o que evita erros de conversão. Não reduz bytes, não ordena eventos atrasados e não elimina a necessidade de validar relógios.'),
        mcq('q3', 'Um sensor envia uma leitura por segundo. Ao fazer downsampling para uma por minuto, por que guardar também o mínimo e o máximo, e não só a média?', 'b', [
          'Porque o mínimo e o máximo ocupam menos espaço que a média na compressão',
          'Porque a média esconde picos e quedas curtas que podem ser importantes',
          'Porque sem eles o banco de séries recusa a gravação do ponto agregado',
          'Porque a média só pode ser calculada em janelas de uma hora ou mais'
        ], 'Um pico de 1 segundo desaparece numa média de 1 minuto; min e max preservam esses extremos. Não há exigência técnica de espaço ou de banco nem restrição de janela mínima para a média.'),
        fill('q4', 'Complete com o nome da técnica que guarda a primeira medida inteira e depois apenas as diferenças em relação à anterior.', `# compressao de series regulares
tecnica = 'compressao por ___'   # guarda so as diferencas entre valores vizinhos`, ['delta'], 'Delta guarda as diferenças entre pontos vizinhos; como são pequenas e repetitivas, comprimem melhor que os valores absolutos.'),
        mcq('q5', 'No exemplo, por que o delta de delta dos carimbos comprime tão bem?', 'd', [
          'Porque o zlib não consegue comprimir números grandes, só números pequenos',
          'Porque o delta de delta remove os carimbos duplicados da série automaticamente',
          'Porque a série tem mil pontos, e acima desse volume a compressão por zlib melhora bastante',
          'Porque o intervalo é constante, então as diferenças de diferenças são quase todas zero'
        ], 'Com um ponto a cada 60 segundos, os deltas são todos 60 e a diferença entre deltas é 0; sequências repetitivas de zeros são muito comprimíveis. As demais explicações não correspondem ao que acontece.'),
        mcq('q6', 'Qual política de retenção reduz custo e risco de privacidade em medidores de energia residenciais?', 'a', [
          'Dados brutos por pouco tempo e agregados por hora ou dia por mais tempo',
          'Guardar os dados brutos por tempo indeterminado, já que armazenamento é barato',
          'Guardar os dados brutos e apagar os agregados para economizar espaço',
          'Publicar as séries brutas dos medidores para facilitar pesquisas externas'
        ], 'Detalhe fino de consumo revela hábitos pessoais; reter o bruto só pelo necessário e manter agregados atende ao uso analítico com menos risco e custo. Guardar sempre ou publicar o bruto amplia o risco.'),
        mcq('q7', 'Uma equipe usa o id da requisição como tag em um banco de séries temporais. Qual problema é provável?', 'd', [
          'Perda do carimbo de tempo dos pontos, porque o id substitui o campo de tempo',
          'Impossibilidade de fazer downsampling, pois tags únicas impedem qualquer agregação',
          'Compressão por delta mais eficiente, pois o id aumenta a regularidade dos dados',
          'Explosão de cardinalidade, com milhões de séries de poucos pontos e queda de desempenho'
        ], 'Cada combinação de tags é uma série; ids únicos criam uma série por requisição, estourando índices e memória. Não afeta o campo de tempo, e a compressão não melhora.'),
        fill('q8', 'Complete com o nome do processo de reduzir a resolução de uma série agregando pontos por janela (termo em inglês, com hífen opcional: down...).', `# 1 ponto por segundo -> 1 ponto por minuto
serie_menor = ___(serie, janela='1m', funcoes=['avg', 'min', 'max'])   # downsample`, ['downsample', 'downsampling'], 'Downsampling agrega muitos pontos em poucos por janela de tempo, reduzindo volume e custo ao longo da retenção.')
      ]
    },
    {
      id: 'bdi-48-busca-e-indice-invertido',
      title: 'Busca e índice invertido',
      goal: 'Entender tokenização, índice invertido e relevância por TF-IDF implementando uma busca simples em Python, e reconhecer o papel de mecanismos como o Elasticsearch.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que busca de texto precisa de índice',
            'Procurar "reembolso" em milhões de documentos lendo todos eles a cada consulta seria lento. A solução clássica é o ÍNDICE INVERTIDO: em vez de guardar "documento -> palavras", guarda-se "palavra -> lista de documentos onde aparece", como o índice remissivo no fim de um livro. Para responder uma consulta, olha-se diretamente a entrada de cada palavra, sem varrer os documentos. Essa estrutura é a base de mecanismos de busca de texto (Elasticsearch, por exemplo, e bibliotecas como Lucene) e de logs pesquisáveis. Além de achar documentos, a busca precisa ORDENAR por relevância: qual dos documentos que contêm a palavra responde melhor?'
          ),
          sl(
            'Tokenização e normalização',
            'Antes de indexar, o texto passa por uma esteira, chamada de análise. TOKENIZAÇÃO divide o texto em unidades (tokens), normalmente palavras. NORMALIZAÇÃO deixa os tokens comparáveis: minúsculas, remoção de acentos (para "relatório" casar com "relatorio"), remoção de pontuação. STOPWORDS são palavras muito frequentes e pouco informativas ("de", "o", "por"), muitas vezes descartadas. O STEMMING reduz palavras à raiz ("vendas", "vendedor", "vender" para algo próximo de "vend"), e é dependente do idioma. A MESMA análise precisa ser aplicada ao texto indexado e à consulta; se divergirem, a busca não encontra o que existe. Erro comum: esquecer que a normalização de acentos e a de idioma mudam os resultados.'
          ),
          sl(
            'Relevância com TF-IDF',
            'TF (frequência do termo) conta quantas vezes a palavra aparece no documento: mais ocorrências sugerem mais relevância. IDF (frequência inversa de documentos) mede a raridade da palavra no conjunto: IDF = log(N / df), em que N é o total de documentos e df o número de documentos que contêm a palavra. Palavras que aparecem em quase todos os documentos têm IDF perto de zero (informam pouco); palavras raras têm IDF alto. A pontuação simples de um documento para uma consulta é a soma de TF x IDF de cada termo da consulta. Mecanismos reais usam variações mais refinadas desse princípio (como o BM25, que também considera o tamanho do documento); o conceito é o mesmo.'
          ),
          sl(
            'Implementação em Python',
            'O código tokeniza (minúsculas, sem acentos, sem stopwords), constrói o índice invertido com TF por documento e responde consultas ordenadas por TF-IDF. Os documentos são frases fictícias curtas. Execução real, biblioteca padrão.',
            `import math, re, unicodedata
from collections import defaultdict, Counter

docs = {
    1: 'Pedido de reembolso do cliente aprovado',
    2: 'Cliente solicitou segunda via do boleto',
    3: 'Reembolso do pedido atrasado por falta de documento',
    4: 'Relatório mensal de vendas e reembolso',
    5: 'Atualização do cadastro do cliente concluída',
}
STOP = {'de', 'do', 'da', 'por', 'e', 'o', 'a'}

def tokens(texto):
    t = unicodedata.normalize('NFD', texto.lower())
    t = ''.join(c for c in t if not unicodedata.combining(c))
    return [w for w in re.findall(r'[a-z0-9]+', t) if w not in STOP]

indice = defaultdict(dict)                # termo -> {doc: tf}
for d, texto in docs.items():
    for termo, tf in Counter(tokens(texto)).items():
        indice[termo][d] = tf

N = len(docs)
def busca(consulta):
    pontos = defaultdict(float)
    for termo in tokens(consulta):
        postagens = indice.get(termo, {})
        if not postagens:
            continue
        idf = math.log(N / len(postagens))
        for d, tf in postagens.items():
            pontos[d] += tf * idf
    return sorted(pontos.items(), key=lambda x: (-x[1], x[0]))

print('indice[reembolso] =', indice['reembolso'])
print('indice[cliente]   =', indice['cliente'])
for consulta in ('reembolso pedido', 'relatorio'):
    print(consulta, '->', [(d, round(p, 3)) for d, p in busca(consulta)])

# Saída real (executado):
# indice[reembolso] = {1: 1, 3: 1, 4: 1}
# indice[cliente]   = {1: 1, 2: 1, 5: 1}
# reembolso pedido -> [(1, 1.427), (3, 1.427), (4, 0.511)]
# relatorio -> [(4, 1.609)]`
          ),
          sl(
            'Elasticsearch (ilustrativo, não executado aqui)',
            'Elasticsearch é um mecanismo de busca e análise distribuído que guarda documentos JSON e mantém índices invertidos divididos em partes (shards) espalhadas por máquinas, com réplicas. Você define um mapeamento (quais campos são texto analisado e quais são palavras-chave exatas) e consulta por uma API JSON. O exemplo abaixo é ilustrativo e não foi executado aqui: a API e a pontuação padrão mudam entre versões, então consulte a documentação do produto na versão em uso.',
            `POST /pedidos/_search
{
  "query": {
    "bool": {
      "must":   [ { "match": { "descricao": "reembolso pedido" } } ],
      "filter": [ { "term":  { "status": "aprovado" } } ]
    }
  },
  "size": 10
}`
          ),
          sl(
            'Cuidados: privacidade, consistência e custo',
            'Um índice de busca é uma CÓPIA do conteúdo, e portanto também contém dados pessoais: ao eliminar um dado na fonte, é preciso eliminá-lo do índice e das réplicas, e indexar só os campos necessários. Controle o acesso à busca no nível de índice e de documento, pois uma busca ampla pode expor registros que o usuário não deveria ver. O índice costuma ser eventualmente consistente com a fonte (há um atraso entre gravar e poder buscar), então não o use como fonte de verdade: ele é derivado e pode ser reconstruído a partir da fonte, via pipelines de ingestão. Cuidado com campos de texto livre com e-mails e documentos, que viram tokens pesquisáveis. O custo cresce com o volume de campos indexados; indexe o que será de fato consultado.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que um índice invertido guarda?', 'c', [
          'Para cada documento, o texto completo comprimido em formato binário',
          'Para cada consulta anterior, o resultado calculado e armazenado em cache',
          'Para cada termo, a lista de documentos em que ele aparece',
          'Para cada usuário, os documentos que ele já abriu e pode ler novamente'
        ], 'O índice inverte a relação documento-palavras para palavra-documentos, o que permite achar documentos sem varrer todos. Texto comprimido, cache de consultas e histórico de usuários são outras estruturas.'),
        mcq('q2', 'Os documentos foram indexados sem remover acentos, mas a consulta é normalizada sem acentos. O que acontece ao buscar "relatorio"?', 'd', [
          'O mecanismo corrige automaticamente a divergência e retorna os documentos com "relatório"',
          'Os documentos são retornados, já que a consulta não tem termos em comum com o índice',
          'A busca retorna erro de sintaxe porque a palavra não possui acento algum',
          'Documentos com "relatório" não são encontrados, porque a análise do índice e da consulta divergiu'
        ], 'A mesma análise deve valer na indexação e na consulta; se divergem, os tokens não coincidem e o documento existente não é encontrado. Não há correção automática, retorno de tudo nem erro de sintaxe.'),
        mcq('q3', 'Em um conjunto de 5 documentos, o termo "cliente" aparece em 3 e o termo "boleto" em 1. Qual tem IDF maior e por quê?', 'a', [
          '"boleto", porque é mais raro e por isso mais discriminante entre os documentos',
          '"cliente", porque aparece em mais documentos e por isso é mais importante',
          'Os dois têm o mesmo IDF, pois o IDF depende só do total de documentos',
          '"cliente", porque palavras mais longas têm pontuação maior que as curtas'
        ], 'IDF = log(N/df): quanto menor o df, maior o IDF; termos raros distinguem melhor os documentos. O IDF depende do df, e o tamanho da palavra não entra na conta.'),
        fill('q4', 'Complete com a sigla da medida de relevância que multiplica a frequência do termo no documento pela raridade do termo no conjunto.', `# pontuacao simples de relevancia
pontuacao = soma(tf * idf for termo in consulta)    # chama-se ___ (tf x idf)`, ['tf-idf', 'tfidf', 'tf idf'], 'TF-IDF combina a frequência do termo no documento (TF) com a raridade dele no conjunto (IDF).'),
        mcq('q5', 'Na saída do código, a busca por "relatorio" devolve apenas o documento 4. Qual a explicação?', 'b', [
          'O documento 4 foi o último a ser indexado e por isso tem prioridade na busca',
          'Só o documento 4 contém o termo após a normalização',
          'A busca ignora termos com menos de dez letras e usa o último documento',
          'O IDF do termo é zero e por isso apenas o primeiro resultado é exibido'
        ], 'O índice invertido aponta o termo normalizado "relatorio" para o único documento onde aparece. Ordem de indexação, limite de letras e IDF zero não explicam o resultado (com df = 1, o IDF é positivo).'),
        mcq('q6', 'Uma stopword como "de" costuma ser descartada. Qual é o motivo?', 'c', [
          'É palavra proibida por razões de privacidade e não pode ser indexada',
          'Ocupa muito mais bytes que as demais palavras do texto e deixa o índice lento em qualquer consulta',
          'Aparece em quase todos os documentos e quase não ajuda a distinguir os mais relevantes',
          'Só aparece em textos em inglês e atrapalha a análise de textos em português'
        ], 'Palavras muito frequentes têm IDF perto de zero e pouco informam. Não há proibição de privacidade, "de" não ocupa mais bytes e é comum em português.'),
        mcq('q7', 'Um titular pede a eliminação do seu cadastro. O dado foi removido do banco de origem, mas o índice de busca ainda mostra o nome do titular. O que está faltando?', 'b', [
          'Nada: o índice é só uma lista de números e não contém texto original',
          'Eliminar também o documento no índice de busca e nas suas réplicas',
          'Aguardar, pois o índice descarta sozinho dados que não existem mais na fonte',
          'Reindexar o documento com um novo identificador mantendo o conteúdo antigo'
        ], 'O índice é uma cópia que também guarda dados pessoais e precisa receber a eliminação. Ele contém tokens do texto, não descarta nada sozinho e reindexar o conteúdo antigo não elimina nada.'),
        fill('q8', 'Complete com o nome do passo que divide o texto em unidades menores, normalmente palavras, antes de indexar (uma palavra).', `# esteira de analise do texto
passo_1 = '___'   # divide "pedido de reembolso" em ["pedido", "de", "reembolso"]`, ['tokenizacao', 'tokenização', 'tokenization'], 'Tokenização divide o texto em tokens; depois vêm normalização, remoção de stopwords e, às vezes, stemming.')
      ]
    },
    {
      id: 'bdi-49-ml-pipeline-e-vazamento-de-dados',
      title: 'Pipelines de ML e vazamento de dados',
      goal: 'Entender features, divisão treino/validação/teste, vazamento de dados, viés e feature store, e ver o vazamento inflar uma métrica em uma demonstração executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Do dado ao modelo: onde engenharia de dados entra',
            'Um modelo de aprendizado de máquina (ML) aprende padrões em dados históricos para fazer previsões sobre casos novos. Engenharia de dados entrega a matéria-prima: coleta, limpeza, junção e agregação, produzindo FEATURES (variáveis de entrada, como "gasto médio nos últimos 30 dias") e o RÓTULO ou alvo (o que se quer prever, como "cancelou em 60 dias"). O fluxo típico é: dados brutos, construção de features, divisão em conjuntos, treino, avaliação, publicação e monitoramento. A maior parte dos problemas reais não está no algoritmo, e sim em dados: erros de feature, dados inconsistentes entre treino e produção e vazamento. Este curso não ensina algoritmos; ensina o pipeline de dados que os cerca.'
          ),
          sl(
            'Treino, validação e teste',
            'Para saber se o modelo funciona em casos novos, não se avalia nos mesmos dados em que ele aprendeu. Divide-se o conjunto em TREINO (o modelo aprende), VALIDAÇÃO (compara-se variações e ajustam-se parâmetros) e TESTE (medida final, olhada poucas vezes, simula o mundo real). Em dados que evoluem no tempo (vendas, cancelamentos), a divisão correta é TEMPORAL: treina com o passado e testa com o futuro, como será em produção; embaralhar mistura futuro no treino e infla a métrica. Outro cuidado: se o mesmo cliente aparece em treino e teste, o modelo pode apenas memorizá-lo; divida por entidade quando houver múltiplas linhas por pessoa.'
          ),
          sl(
            'Vazamento de dados (data leakage)',
            'Vazamento é quando informação que NÃO estaria disponível no momento da previsão entra no treino, fazendo o modelo parecer excelente nos testes e fracassar em produção. Formas comuns: FEATURE DO FUTURO OU DO RÓTULO (usar "ligou para cancelar" para prever cancelamento, quando essa ligação acontece depois ou por causa do desfecho); NORMALIZAÇÃO COM O CONJUNTO INTEIRO (calcular média e desvio incluindo o teste); DUPLICATAS entre treino e teste; e DIVISÃO NÃO TEMPORAL em séries. Sintoma típico: métrica boa demais para ser verdade. Defesa: para cada feature, perguntar "eu teria esse valor na hora de decidir?", montar os conjuntos antes de qualquer cálculo estatístico e revisar as features mais importantes do modelo (se uma domina, desconfie).'
          ),
          sl(
            'Demonstração com Python puro',
            'Um modelo mínimo (um limiar numa única feature) é treinado de duas formas sobre 2000 clientes fictícios: com uma feature legítima (uso mensal) e com uma feature vazada ("ligou para cancelar", registrada quase sempre depois do desfecho). Compare a acurácia no teste. Observe também a linha de base de "prever sempre não cancela". Os dados são sintéticos, gerados com semente fixa. Execução real.',
            `import random
rng = random.Random(42)

dados = []
for _ in range(2000):
    uso = rng.gauss(50, 15)                                 # feature legitima
    churn = 1 if rng.random() < (0.5 if uso < 40 else 0.25) else 0
    ligou = 1 if (churn and rng.random() < 0.95) or (not churn and rng.random() < 0.03) else 0
    dados.append((uso, ligou, churn))                      # ligou = feature vazada
rng.shuffle(dados)
treino, teste = dados[:1400], dados[1400:]

def acuracia(conj, col, limiar, sinal):
    ok = sum(1 for x in conj if (1 if sinal * (x[col] - limiar) >= 0 else 0) == x[2])
    return ok / len(conj)

def treinar(col):
    valores = sorted(set(round(x[col], 1) for x in treino))
    passo = max(1, len(valores) // 60)
    melhor = (0, None, None)
    for lim in valores[::passo]:
        for sinal in (1, -1):
            a = acuracia(treino, col, lim, sinal)
            if a > melhor[0]:
                melhor = (a, lim, sinal)
    return melhor

base = sum(1 for x in teste if x[2] == 0) / len(teste)
print('linha de base (sempre prever "nao cancela"):', round(base, 3))
for nome, col in (('uso mensal (legitima)', 0), ('ligou para cancelar (vazada)', 1)):
    a_treino, lim, sinal = treinar(col)
    print(f'{nome:30} acuracia no teste = {acuracia(teste, col, lim, sinal):.3f}')

# Saída real (executado):
# linha de base (sempre prever "nao cancela"): 0.668
# uso mensal (legitima)          acuracia no teste = 0.678
# ligou para cancelar (vazada)   acuracia no teste = 0.983`
          ),
          sl(
            'Viés e feature store',
            'VIÉS nos dados leva a modelos injustos ou imprecisos. Viés de AMOSTRAGEM: o treino não representa quem será atendido (só clientes antigos, só uma região). Viés HISTÓRICO: os dados refletem decisões humanas discriminatórias do passado, que o modelo aprende a repetir. Features que sejam proxies de atributos sensíveis (CEP como proxy de raça ou renda) merecem revisão, e dados pessoais sensíveis exigem atenção redobrada e base legal avaliada pelo jurídico (a LGPD trata de decisões automatizadas e dados sensíveis; só visão geral aqui). Uma FEATURE STORE é um repositório central de features, com definição única, calculadas de forma igual para treino (histórico, ponto no tempo) e para produção (valores recentes, baixa latência), evitando o descompasso treino-produção e permitindo reuso. Ela precisa de linhagem, donos, controles de acesso e retenção como qualquer dado, pois features de pessoas são dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe prevê cancelamentos usando a feature "número de ligações para o cancelamento nos últimos 7 dias" medida após o pedido de cancelar. O que há de errado?', 'a', [
          'Vazamento: a feature só existe depois do desfecho e não estaria disponível na hora da previsão',
          'Subajuste: a feature tem poucos valores distintos e o modelo não consegue aprender com ela, mesmo com muitos dados',
          'Falta de normalização: a feature precisa ficar entre zero e um para ser utilizada',
          'Excesso de dados: ligações geram muito volume e prejudicam a divisão de treino e teste'
        ], 'A feature registra algo que acontece por causa do desfecho: na produção não estaria disponível, e a métrica de teste fica artificialmente alta. As outras opções descrevem problemas de outra natureza.'),
        mcq('q2', 'Para prever vendas futuras com dados dos últimos três anos, qual divisão é mais adequada?', 'c', [
          'Embaralhar as linhas e separar 70% para treino e 30% para teste',
          'Usar o último ano para treino e os dois primeiros para teste',
          'Treinar com os dois primeiros anos e testar com o último',
          'Treinar e testar com o conjunto inteiro, para aproveitar os dados disponíveis'
        ], 'Em produção o modelo prevê o futuro com base no passado; a divisão temporal reproduz isso. Embaralhar mistura futuro no treino, inverter a ordem não imita o uso real e avaliar nos mesmos dados esconde o erro.'),
        mcq('q3', 'Na demonstração, a feature "ligou para cancelar" atinge acurácia muito maior que a de uso mensal. Como interpretar?', 'c', [
          'Prova de que o modelo com ligações é melhor e deve ser publicado imediatamente',
          'Consequência de a base de teste ser pequena demais para conclusão alguma',
          'Sinal de alerta: o desempenho alto vem da informação vazada e não vale para produção',
          'Resultado esperado, pois toda feature binária supera uma feature contínua'
        ], 'A feature registra o próprio desfecho e dá acurácia inflada; em produção ela não existiria quando fosse preciso prever. O tamanho do teste e o tipo da feature não explicam a diferença.'),
        fill('q4', 'Complete com o nome do problema em que informação indisponível na hora da previsão entra no treino (termo em inglês: data ___).', `# problema classico em ML
problema = 'data ___'   # informacao do futuro ou do rotulo entra no treino`, ['leakage'], 'Data leakage é o vazamento de informação do futuro ou do alvo para o treino, que infla as métricas e fracassa em produção.'),
        mcq('q5', 'Antes de dividir os dados, uma pessoa calcula a média e o desvio padrão de uma feature usando todas as linhas e normaliza tudo. Qual o problema?', 'b', [
          'Nada de errado: normalizar com os dados deixa a escala igual nos dois conjuntos e é a prática recomendada',
          'Informação do conjunto de teste vaza para o treino pelas estatísticas',
          'A normalização remove os rótulos e impede o cálculo da acurácia',
          'O desvio padrão não pode ser calculado em colunas com valores decimais'
        ], 'As estatísticas do teste influenciam o treino, um vazamento sutil; calcule no treino e aplique ao teste. A normalização não remove rótulos nem tem restrição a decimais.'),
        mcq('q6', 'Qual cenário é um viés de amostragem?', 'c', [
          'Usar uma semente fixa para que o embaralhamento seja reproduzível',
          'Dividir os dados em treino, validação e teste com proporções diferentes entre si, como 60%, 20% e 20%',
          'Treinar um modelo de crédito apenas com clientes de uma região e aplicá-lo ao país inteiro',
          'Armazenar as features em formato colunar para consultas mais rápidas'
        ], 'Quando o treino não representa a população atendida, há viés de amostragem. Semente, proporção dos conjuntos e formato de armazenamento não alteram a representatividade.'),
        mcq('q7', 'Qual é o principal benefício de uma feature store?', 'b', [
          'Substituir o treino do modelo, pois as features já trazem as previsões prontas',
          'Definição única e cálculo consistente das features para treino e produção',
          'Dispensar a governança, porque features não contêm dados pessoais nem sensíveis',
          'Eliminar a necessidade de separar treino e teste, já que as features são versionadas'
        ], 'A feature store evita o descompasso treino-produção e retrabalho. Ela não faz previsões, features de pessoas podem ser dados pessoais e a divisão dos conjuntos continua necessária.'),
        fill('q8', 'Complete com o nome do conjunto usado uma única vez, no fim, para estimar o desempenho em casos novos.', `conjuntos = ['treino', 'validacao', '___']
# o ultimo conjunto simula o mundo real e e consultado so no final`, ['teste', 'test'], 'O conjunto de teste é a medida final de desempenho, usado poucas vezes para não virar parte do ajuste do modelo.')
      ]
    },
    {
      id: 'bdi-50-analise-exploratoria-em-escala',
      title: 'Análise exploratória em escala',
      goal: 'Resumir, amostrar e interpretar dados grandes sem cair em armadilhas de viés de seleção e de correlação confundida com causalidade, com demonstração executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Explorar antes de concluir',
            'Análise exploratória de dados (EDA) é olhar os dados para entendê-los antes de modelar ou decidir: quantas linhas, quais colunas, que valores aparecem, o que falta, o que parece estranho. Em dados grandes, isso se faz com resumos calculados pelo motor distribuído (contagens, mínimos, máximos, percentuais de nulos, quantis) e, quando for preciso olhar linhas ou fazer gráficos, com AMOSTRAS. O objetivo é descobrir problemas cedo (nulos demais, unidades misturadas, duplicatas, valores impossíveis) e formular perguntas melhores. Importante: explorar dados pessoais também é tratamento; use só as colunas necessárias, dados mascarados ou pseudonimizados e acesso controlado, mesmo em análises "só para olhar".'
          ),
          sl(
            'Resumos que enganam e resumos que informam',
            'A MÉDIA é sensível a valores extremos: se uma loja vende 99 pedidos de 10 e um de 10.000, a média é 109,9, mas quase todo pedido vale 10. A MEDIANA (valor do meio) resiste a extremos. QUANTIS (percentis) mostram a forma da distribuição: o percentil 90 diz abaixo de que valor ficam 90% dos casos. O DESVIO PADRÃO mede a dispersão. Dados de valores monetários e tempos de resposta costumam ser assimétricos (cauda longa à direita), e para eles mediana e percentis dizem mais que a média. Erro comum: reportar só a média e ignorar a distribuição. Outro: ignorar nulos e zeros (um zero que significa "não medido" distorce médias).'
          ),
          sl(
            'Amostragem',
            'Amostrar é analisar um subconjunto para estimar propriedades do todo. AMOSTRA ALEATÓRIA SIMPLES: cada linha tem a mesma chance de ser escolhida; com tamanho razoável, a média da amostra fica próxima da média do todo, e quanto maior a amostra, menor o erro. AMOSTRA ESTRATIFICADA: divide-se a população em grupos (estratos, como região ou segmento) e amostra-se dentro de cada um, garantindo que grupos pequenos apareçam. Para ser REPRODUTÍVEL, fixe a semente do sorteio e registre o método. Cuidado: pegar "as primeiras 1000 linhas" não é amostra aleatória, pois linhas em arquivos costumam estar em ordem de tempo ou de fonte. Amostras de dados pessoais continuam sendo dados pessoais.'
          ),
          sl(
            'Viés de seleção e correlação x causalidade',
            'VIÉS DE SELEÇÃO ocorre quando os dados observados não representam a população de interesse, porque o processo que os trouxe até você é seletivo: pesquisas de satisfação respondidas só por quem está muito satisfeito ou muito irritado; análise só de clientes que ficaram (o viés de sobrevivência ignora quem saiu). CORRELAÇÃO mede se duas variáveis variam juntas (valor entre -1 e 1); CAUSALIDADE diz que uma provoca a outra. Podem existir correlações fortes sem causa: um fator CONFUNDIDOR move as duas (calor aumenta as vendas de sorvete e também os afogamentos; sorvete não causa afogamento). Para suspeitar de um confundidor, compare dentro de faixas do fator (calor parecido) e veja se a correlação some. Estabelecer causalidade exige experimento controlado (teste A/B) ou métodos causais cuidadosos, não apenas observação.'
          ),
          sl(
            'Demonstração: amostra, viés e confundidor',
            'O código gera, com semente fixa, uma população fictícia de 100 mil valores de pedido (assimétrica). Compara média e mediana do todo, de uma amostra aleatória e de uma amostra com viés (pedidos grandes têm mais chance de responder). Depois cria o caso do sorvete e dos afogamentos para mostrar uma correlação forte que quase some dentro de uma faixa estreita de temperatura. Todos os dados são sintéticos. Execução real.',
            `import random, statistics as st
rng = random.Random(5)

pop = [round(rng.lognormvariate(4, 0.9), 2) for _ in range(100000)]
print('populacao : media', round(st.mean(pop), 2), '| mediana', round(st.median(pop), 2))

amostra = rng.sample(pop, 1000)
print('amostra   : media', round(st.mean(amostra), 2), '| mediana', round(st.median(amostra), 2))

# vies de selecao: pedidos maiores tem mais chance de entrar (ex.: respondem a pesquisa)
com_vies = [x for x in pop if rng.random() < min(1.0, x / 500)]
print('com vies  : media', round(st.mean(com_vies), 2), '| n =', len(com_vies))

# confundidor: a temperatura move as duas variaveis
temp = [rng.uniform(15, 35) for _ in range(5000)]
sorvete = [2 * t + rng.gauss(0, 5) for t in temp]
afog = [0.3 * t + rng.gauss(0, 2) for t in temp]
print('correlacao sorvete x afogamentos (todos):', round(st.correlation(sorvete, afog), 2))
idx = [i for i, t in enumerate(temp) if 24 <= t <= 26]
print('correlacao dentro de 24-26 graus       :',
      round(st.correlation([sorvete[i] for i in idx], [afog[i] for i in idx]), 2))

# Saída real (executado):
# populacao : media 81.56 | mediana 54.36
# amostra   : media 84.31 | mediana 55.46
# com vies  : media 169.28 | n = 16079
# correlacao sorvete x afogamentos (todos): 0.6
# correlacao dentro de 24-26 graus       : -0.03`
          ),
          sl(
            'Boas práticas de EDA em escala',
            'Calcule resumos no motor distribuído e traga para a máquina local só agregados ou amostras pequenas; evite baixar tabelas inteiras para notebooks (custo, tempo e risco de vazamento de dados pessoais). Registre o que foi feito (código, semente, filtros) para que outra pessoa reproduza. Documente achados de qualidade e envie-os de volta às regras de testes de dados. Desconfie de resultados bonitos demais, verifique o tamanho da amostra por grupo e relate a incerteza (uma diferença de 2% numa amostra pequena pode ser acaso). Antes de agir com base numa correlação, pergunte: pode haver um confundidor? Os dados estão selecionados? Dá para testar com um experimento?'
          )
        ]
      },
      questions: [
        mcq('q1', 'Numa loja, 99 pedidos valem 10 e um pedido vale 10.000. Qual medida descreve melhor o valor típico de um pedido?', 'b', [
          'A média, que fica perto de 110',
          'A mediana, que continua perto de 10',
          'O valor máximo, que mostra o pior caso para o caixa',
          'O desvio padrão, que representa o pedido típico por definição'
        ], 'A mediana não é puxada pelo valor extremo, e descreve o pedido típico. A média (109,9) é distorcida pelo outlier; o máximo e o desvio padrão descrevem extremos e dispersão, não o valor típico.'),
        mcq('q2', 'Um analista pega as primeiras 1000 linhas de um arquivo ordenado por data e as usa como amostra do ano inteiro. Qual o problema?', 'a', [
          'Não é amostra aleatória: representa só o início do período',
          'Nada de errado, pois as primeiras linhas são representativas do restante do arquivo',
          'O problema é que 1000 linhas é um número ímpar demais para estimar médias',
          'Só é um problema se o arquivo tiver mais de um milhão de linhas e for colunar'
        ], 'A amostra aleatória dá a mesma chance a todas as linhas; as primeiras de um arquivo ordenado refletem um trecho do tempo. O tamanho e o formato do arquivo não são a causa do viés.'),
        mcq('q3', 'Uma pesquisa de satisfação é respondida principalmente por clientes muito irritados e muito satisfeitos. O que isso pode causar?', 'a', [
          'Viés de seleção: os respondentes não representam a base inteira de clientes',
          'Viés de frescor: as respostas chegam atrasadas ao banco de dados',
          'Falta de unicidade: o mesmo cliente aparece com várias linhas',
          'Vazamento de dados: as notas são calculadas com informações do futuro'
        ], 'Quando só quem tem opinião forte responde, a amostra é seletiva e as conclusões não valem para todos. As demais opções descrevem problemas de outra natureza.'),
        fill('q4', 'Complete com o nome do fator que move duas variáveis ao mesmo tempo e cria correlação sem causa entre elas (como o calor, no caso do sorvete e dos afogamentos).', `# explicacao alternativa para uma correlacao
fator = '___'   # variavel oculta que influencia as duas series (em ingles: confounder)`, ['confundidor', 'confounder', 'fator confundidor'], 'O confundidor influencia as duas variáveis e produz uma correlação que não indica causa entre elas.'),
        mcq('q5', 'Na demonstração, a correlação entre sorvete e afogamentos cai muito dentro de 24 a 26 graus. O que isso sugere?', 'd', [
          'Que o sorvete causa afogamentos, mas só quando a temperatura está alta, e a correlação baixa na faixa é só ruído',
          'Que a faixa de 24 a 26 graus tem poucos dados e por isso a conta é inválida',
          'Que a correlação do conjunto todo foi calculada de forma errada pelo Python',
          'Que a temperatura é um confundidor que explica a correlação observada no conjunto todo'
        ], 'Ao comparar dias com temperatura parecida, a associação some: a temperatura move as duas variáveis. Essa faixa ainda tem centenas de pontos, e o cálculo geral está correto, apenas não indica causa.'),
        mcq('q6', 'Por que fixar a semente (seed) ao sortear uma amostra?', 'b', [
          'Para que a amostra contenha somente registros de valores mais altos',
          'Para que outra pessoa reproduza exatamente a mesma amostra e os mesmos resultados',
          'Para garantir que a amostra tenha o mesmo tamanho que a população',
          'Para que o sorteio deixe de ser aleatório e escolha os primeiros registros'
        ], 'A semente torna o sorteio pseudoaleatório reproduzível sem deixar de ser aleatório. Não ordena por valor, não muda o tamanho e não escolhe os primeiros registros.'),
        mcq('q7', 'Uma equipe precisa explorar uma tabela de clientes com 800 milhões de linhas. Qual abordagem é mais adequada?', 'd', [
          'Baixar a tabela inteira para o notebook de cada analista e explorar localmente',
          'Exportar a tabela completa para uma planilha compartilhada por e-mail',
          'Evitar qualquer exploração, pois dados grandes não podem ser analisados',
          'Calcular resumos no motor distribuído e trazer só agregados ou uma amostra mascarada'
        ], 'O motor distribuído resume sem mover tudo; agregados e amostras mascaradas reduzem custo e risco de privacidade. Baixar, enviar por e-mail ou abrir mão de explorar são más práticas.'),
        fill('q8', 'Complete com o nome do viés que ignora quem saiu da base e analisa só quem permaneceu (viés de ___).', `# analise so de clientes que ficaram
vies = 'sobre___'   # nao enxerga quem abandonou a base`, ['vivencia', 'vivência'], 'Viés de sobrevivência ocorre quando só se analisa quem permaneceu, deixando de fora os casos que saíram do conjunto.')
      ]
    },
    {
      id: 'bdi-51-bi-e-camada-semantica',
      title: 'BI e camada semântica',
      goal: 'Garantir métricas consistentes com definições únicas, entender camada semântica, self-service e governança de métricas, com uma demonstração em SQL.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema dos dois números',
            'BI (Business Intelligence) é o uso de dados para painéis, relatórios e análises que apoiam decisões. O problema clássico: duas pessoas perguntam "qual foi a receita de janeiro?" e recebem respostas diferentes, porque cada painel calculou de um jeito (uma incluiu pedidos cancelados, outra descontou os descontos, uma usou data do pedido e outra a data do pagamento). Quando os números não batem, as pessoas deixam de confiar nos dados e passam a discutir qual número está certo, em vez de decidir. A raiz não é técnica: é a falta de uma DEFINIÇÃO ÚNICA e compartilhada de cada métrica.'
          ),
          sl(
            'Métrica, dimensão e camada semântica',
            'Uma MÉTRICA é uma medida de negócio calculada (receita líquida, clientes ativos, taxa de cancelamento). Uma DIMENSÃO é um eixo para cortá-la (tempo, região, produto, segmento). A CAMADA SEMÂNTICA é uma camada entre os dados e as ferramentas de consumo que define, num só lugar, as métricas, dimensões, regras de cálculo, relacionamentos entre tabelas e permissões. Em vez de cada painel escrever o seu SQL, todos pedem "receita líquida por mês e região" à camada semântica, que gera a consulta correta. Ela pode ser implementada em ferramentas de BI, em ferramentas de modelagem como dbt (que permite definir métricas em código versionado) ou em serviços dedicados.'
          ),
          sl(
            'Demonstração: definição única em SQL',
            'Simulação com SQLite em memória, dados fictícios. Três formas de calcular "receita" dão números diferentes. Depois uma VIEW (visão) guarda a definição oficial uma vez e dois consumidores diferentes a usam, obtendo o mesmo número. A view é a versão mais simples de camada semântica: o conceito de definir uma vez e reutilizar. Execução real.',
            `import sqlite3
con = sqlite3.connect(':memory:')
con.executescript("""
CREATE TABLE pedidos(id INTEGER, valor_bruto REAL, desconto REAL, status TEXT, dia TEXT);
INSERT INTO pedidos VALUES
 (1, 100, 10, 'pago',      '2025-01-05'),
 (2, 200,  0, 'pago',      '2025-01-12'),
 (3,  50,  5, 'cancelado', '2025-01-15'),
 (4, 300, 30, 'pago',      '2025-02-02');
""")

q = lambda sql: con.execute(sql).fetchone()[0]
print('painel A (soma bruta de tudo)        :', q("SELECT SUM(valor_bruto) FROM pedidos WHERE dia LIKE '2025-01%'"))
print('painel B (bruta so de pagos)         :', q("SELECT SUM(valor_bruto) FROM pedidos WHERE status='pago' AND dia LIKE '2025-01%'"))
print('painel C (liquida de pagos)          :', q("SELECT SUM(valor_bruto-desconto) FROM pedidos WHERE status='pago' AND dia LIKE '2025-01%'"))

con.execute("""CREATE VIEW metrica_receita_liquida AS
  SELECT substr(dia, 1, 7) AS mes, SUM(valor_bruto - desconto) AS receita_liquida
  FROM pedidos WHERE status = 'pago' GROUP BY substr(dia, 1, 7)""")
print('painel executivo (usa a view)        :', q("SELECT receita_liquida FROM metrica_receita_liquida WHERE mes='2025-01'"))
print('relatorio financeiro (usa a view)    :', q("SELECT receita_liquida FROM metrica_receita_liquida WHERE mes='2025-01'"))

# Saída real (executado):
# painel A (soma bruta de tudo)        : 350.0
# painel B (bruta so de pagos)         : 300.0
# painel C (liquida de pagos)          : 290.0
# painel executivo (usa a view)        : 290.0
# relatorio financeiro (usa a view)    : 290.0`
          ),
          sl(
            'Self-service sem caos',
            'SELF-SERVICE é permitir que pessoas de negócio explorem dados e criem os próprios painéis sem depender sempre da equipe de dados. Dá agilidade, mas sem controle gera painéis duplicados, métricas inconsistentes e acesso indevido. A camada semântica é o que torna o self-service seguro: a pessoa monta análises a partir de métricas e dimensões já definidas e certificadas, com permissões aplicadas pela camada (por exemplo, o gerente de uma região só vê a sua região, e colunas pessoais ficam mascaradas). Sinalize no catálogo o que é certificado e o que é experimental, e tenha um caminho simples para promover uma análise útil a métrica oficial.'
          ),
          sl(
            'Governança de métricas',
            'Uma métrica oficial precisa de: NOME e DEFINIÇÃO em linguagem de negócio ("receita líquida = valor bruto menos descontos, só pedidos pagos, por data do pagamento"), FÓRMULA em código, DONO responsável, GRANULARIDADE e ATUALIZAÇÃO conhecidas, e VERSÃO (mudar a definição é mudar o histórico: comunique, documente e, se possível, guarde as duas por um período). Mude métricas via revisão, como código, com testes (o total confere com a fonte?). Deixe visível a linhagem da métrica até as tabelas. Acesso: quanto mais agregada a métrica, mais ampla pode ser a audiência; métricas que expõem pessoas (um painel por cliente) exigem permissões e minimização, e agregados com grupos muito pequenos podem identificar indivíduos, então defina um tamanho mínimo de grupo para exibir.'
          ),
          sl(
            'Sinais de que falta camada semântica',
            'Sinais: o mesmo indicador com nomes ou valores diferentes em painéis distintos; reuniões gastas conciliando números; consultas SQL longas copiadas e coladas entre painéis, cada uma com pequenas variações; analistas que dizem "depende de quem calculou"; mudança de regra que obriga a editar dezenas de painéis. Caminho de adoção: comece pelas poucas métricas que mais geram divergência (receita, cliente ativo), defina-as com a área de negócio, implemente em código versionado, faça os painéis principais consumirem a definição e só depois expanda. Perfeição inicial não é necessária; consistência nas métricas críticas é.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Dois painéis mostram receitas diferentes para janeiro: um inclui pedidos cancelados e o outro não. Qual é a causa raiz?', 'a', [
          'Falta de uma definição única e compartilhada da métrica receita',
          'Falha no armazenamento colunar, que estaria corrompendo os valores lidos',
          'Excesso de usuários consultando o mesmo painel ao mesmo tempo',
          'Falta de criptografia em repouso nas tabelas de pedidos'
        ], 'Cada painel aplicou uma regra diferente porque não existe definição oficial única. Armazenamento corrompido, concorrência e criptografia não geram regras de cálculo diferentes.'),
        mcq('q2', 'Qual é o papel de uma camada semântica?', 'a', [
          'Definir métricas, dimensões e regras em um só lugar para que todas as ferramentas as reutilizem',
          'Armazenar fisicamente cópias das tabelas, uma para cada painel em uso',
          'Criptografar os dados em repouso, no lugar do armazenamento',
          'Substituir as tabelas da camada ouro por planilhas atualizadas manualmente a cada fechamento do mês'
        ], 'A camada semântica centraliza o significado dos números, entre os dados e o consumo. Não armazena cópias por painel, não é o mecanismo de criptografia e não substitui tabelas por planilhas.'),
        mcq('q3', 'No código do slide, o que garante que o painel executivo e o relatório financeiro mostrem o mesmo valor?', 'a', [
          'Ambos consultam a mesma view, que contém a definição oficial da métrica',
          'Ambos usam o mesmo horário de execução, o que força valores iguais',
          'A view copia os dados para cada consumidor, que fica com sua própria cópia',
          'O SQLite ordena os resultados de forma a devolver o menor valor possível'
        ], 'A definição está na view e todos os consumidores a reutilizam; mudar a regra em um lugar muda para todos. Horário, cópias por consumidor e ordenação não garantem consistência.'),
        fill('q4', 'Complete com o nome do objeto SQL que guarda uma consulta com nome, usado no exemplo como versão simples de camada semântica.', `CREATE ___ metrica_receita_liquida AS
  SELECT mes, SUM(valor_bruto - desconto) FROM pedidos WHERE status = 'pago' GROUP BY mes;`, ['view', 'visao', 'visão'], 'A view (visão) guarda uma consulta com nome e permite reutilizar uma definição única em vários consumidores.'),
        mcq('q5', 'Mudar a definição de "cliente ativo" de 30 para 60 dias sem avisar traz qual risco?', 'b', [
          'Risco baixo, pois a métrica passa a ser mais precisa para todo o período',
          'O histórico muda e quem comparava períodos conclui coisas erradas sem perceber',
          'O risco é de desempenho, pois a consulta fica mais lenta com 60 dias',
          'O risco é a camada semântica deixar de aceitar novas dimensões'
        ], 'Alterar a regra muda valores históricos e quebra comparações; é preciso comunicar, versionar e documentar. Não há ganho automático de precisão, e o impacto principal não é desempenho nem restrição de dimensões.'),
        mcq('q6', 'Qual é uma vantagem do self-service apoiado em camada semântica?', 'd', [
          'Cada pessoa passa a escrever o próprio SQL sobre as tabelas brutas, sem regras compartilhadas',
          'Os painéis passam a ser dispensados e todos recebem apenas planilhas por e-mail',
          'A equipe de dados deixa de ser responsável por qualquer definição de negócio',
          'Pessoas de negócio criam análises a partir de métricas certificadas'
        ], 'A camada oferece métricas prontas e controles de acesso, equilibrando autonomia e consistência. SQL livre sobre tabelas brutas e planilhas por e-mail trazem o caos que a camada evita; a equipe de dados segue envolvida.'),
        mcq('q7', 'Um painel mostra a taxa de cancelamento por cliente individual para todos os analistas da empresa. Qual cuidado de governança está faltando?', 'a', [
          'Controle de acesso e minimização: expor pessoas individualmente exige permissão e finalidade',
          'Aumentar a quantidade de cores do gráfico para facilitar a leitura de cada cliente e reduzir o tamanho da fonte dos rótulos',
          'Reduzir o tempo de atualização do painel para uma vez por mês',
          'Trocar o formato de armazenamento das tabelas de origem para colunar'
        ], 'Dados por pessoa são dados pessoais: o acesso deve ser restrito e justificado, com métricas agregadas sempre que possível. Cores, frequência de atualização e formato de armazenamento não resolvem o risco de privacidade.'),
        fill('q8', 'Complete com o termo que designa o eixo pelo qual uma métrica é cortada, como tempo, região ou produto.', `-- receita (metrica) por mes (___)
SELECT mes, SUM(receita) FROM metricas GROUP BY mes;`, ['dimensao', 'dimensão'], 'A dimensão é o eixo de análise (tempo, região, produto) pelo qual a métrica é fatiada.')
      ]
    },
    {
      id: 'bdi-60-camada-de-servico-de-dados-apis-e-reverse-etl',
      title: 'Camada de serviço de dados: APIs e reverse ETL',
      goal: 'Servir dados a aplicações com APIs de dados, tabelas de serviço pré-computadas, cache e reverse ETL, equilibrando latência e frescor, com controle de acesso e limites de taxa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Do analítico ao serviço',
            'Os dados analisados no lago ou no warehouse também precisam chegar a aplicações: o aplicativo que mostra \'seu total de compras\', o site que recomenda produtos, o CRM que precisa do segmento de cada cliente. A camada de serviço de dados é a parte da arquitetura que entrega dados a esses consumidores com a latência e a segurança que eles exigem. Ligar a aplicação direto ao warehouse costuma ser má ideia: as consultas são lentas e caras, a concorrência de milhares de usuários não é o uso previsto e o acesso exposto é largo demais. Em vez disso, usa-se um conjunto de peças: tabelas de serviço pré-computadas, cache, uma API de dados na frente e, no sentido contrário, o reverse ETL. A tensão central é latência (quão rápido a resposta chega) versus frescor (quão atual é o dado): quanto mais pré-computado e em cache, mais rápido e mais defasado.'
          ),
          sl(
            'Tabela de serviço pré-computada',
            'Em vez de somar milhões de pedidos a cada pedido de API, um job em lote calcula o resultado por chave (por cliente) e grava numa tabela de serviço, indexada pela chave, onde a leitura é uma busca direta. É um mart (lição de transformações como código) otimizado para leitura pontual. Simulação em Python/SQLite com 100 mil pedidos fictícios de 50 clientes fictícios: os dois caminhos devolvem o mesmo resultado, mas o custo de leitura é muito diferente (tempos variam por máquina; compare só a ordem de grandeza):',
            `# Tabela de servico pre-computada (recalculada por um job em lote)
def recalcular_servico():
    con.execute('DROP TABLE IF EXISTS servico_cliente')
    con.execute('CREATE TABLE servico_cliente AS SELECT cliente, COUNT(*) AS n, SUM(valor) AS total FROM pedidos GROUP BY cliente')
    con.execute('CREATE UNIQUE INDEX ix_sc ON servico_cliente(cliente)')

def consulta_pesada(cliente):   # direto na tabela grande
    return con.execute('SELECT COUNT(*), SUM(valor) FROM pedidos WHERE cliente=?', (cliente,)).fetchone()
def consulta_servico(cliente):  # na tabela pre-computada
    return con.execute('SELECT n, total FROM servico_cliente WHERE cliente=?', (cliente,)).fetchone()

print('mesmo resultado:', consulta_pesada('c7') == consulta_servico('c7'), consulta_servico('c7'))
t = time.perf_counter()
for _ in range(200): consulta_pesada('c7')
a = time.perf_counter() - t
t = time.perf_counter()
for _ in range(200): consulta_servico('c7')
b = time.perf_counter() - t
print('200 consultas: tabela grande %.3fs | tabela de servico %.3fs (varia por maquina)' % (a, b))

# saída real:
# mesmo resultado: True (1946, 198666.0)
# 200 consultas: tabela grande 0.560s | tabela de servico 0.000s (varia por maquina)`
          ),
          sl(
            'Frescor: o preço da pré-computação',
            'A tabela de serviço só muda quando o job roda. Se um pedido novo chega agora, a tabela continua mostrando o valor antigo até a próxima execução: esse atraso é o frescor da camada. Decida com a necessidade do negócio: \'total de compras do mês\' tolera atraso de horas; \'saldo da conta\' não tolera. Quanto menor a defasagem aceita, mais cara a solução: jobs mais frequentes, atualização incremental ou streaming (lições de streaming do módulo). Documente o frescor da tabela como parte do contrato com quem consome, e exponha na resposta da API o horário da última atualização, para o consumidor saber o quão atual é o dado.',
            `# Frescor: novos pedidos chegam, a tabela de servico fica atrasada ate o proximo job
con.execute("INSERT INTO pedidos VALUES ('c7', 1000)")
print('apos novo pedido -> servico:', consulta_servico('c7'), '| real:', consulta_pesada('c7'))
recalcular_servico()
print('apos o job       -> servico:', consulta_servico('c7'))

# saída real:
# apos novo pedido -> servico: (1946, 198666.0) | real: (1947, 199666.0)
# apos o job       -> servico: (1947, 199666.0)`
          ),
          sl(
            'Cache com TTL',
            'Cache é uma cópia temporária do resultado de uma consulta guardada num lugar rápido (em geral a memória); se a mesma chave é pedida de novo, devolve-se a cópia, sem tocar na fonte. TTL (time to live) é o tempo de validade: passado esse tempo, a cópia expira e a próxima leitura recalcula. Acerto (hit) é uma leitura atendida pelo cache; falha (miss) é a que precisou ir à fonte. TTL maior reduz a carga na fonte, mas aumenta a defasagem; TTL menor faz o contrário. Produtos como o Redis são usados como cache compartilhado entre várias instâncias da aplicação (comandos ilustrativos abaixo, não executados). Erro comum: cachear respostas que contêm dado pessoal sem separar por pessoa, de modo que uma chave mal construída entregue o dado de um usuário a outro.\n\nA simulação abaixo usa tempos simulados (0, 1, 2, 11, 12 segundos) e TTL de 10:',
            `# ILUSTRATIVO, NÃO EXECUTADO AQUI (Redis; confira a documentação do produto)
#   SET cliente:c7:resumo '<json>' EX 10     # grava com TTL de 10 s
#   GET cliente:c7:resumo                    # devolve o valor, ou vazio se expirou

# EXECUTADO (simulação em Python puro):
class Cache:
    def __init__(self, ttl): self.ttl, self.d, self.hits, self.miss = ttl, {}, 0, 0
    def get(self, chave, calcular, agora):
        v = self.d.get(chave)
        if v and agora - v[1] < self.ttl:
            self.hits += 1; return v[0]
        self.miss += 1
        val = calcular(); self.d[chave] = (val, agora); return val

# Cache com TTL de 10 "segundos" simulados
cache = Cache(ttl=10)
for agora in [0, 1, 2, 11, 12]:
    cache.get('c7', lambda: consulta_servico('c7'), agora)
print('cache: acertos =', cache.hits, '| falhas =', cache.miss)

# saída real:
# cache: acertos = 3 | falhas = 2`
          ),
          sl(
            'Reverse ETL: de volta aos sistemas operacionais',
            'O ETL leva dados dos sistemas operacionais para o warehouse. O reverse ETL faz o caminho inverso: pega resultados calculados no warehouse (o segmento do cliente, a pontuação de risco, o total gasto) e os grava nas ferramentas em que as pessoas trabalham (CRM, ferramenta de e-mail, suporte), para que a análise vire ação sem exportar planilhas. Em geral é um job agendado que lê uma tabela de serviço e chama a API ou o banco do sistema de destino em lotes, enviando só o que mudou desde a última vez (incremental) e de forma idempotente (relembre a lição de semânticas de entrega).\n\nRiscos: cada sistema de destino passa a guardar uma cópia do dado, e a cópia pode divergir; o dado pessoal se espalha para mais lugares, então valem finalidade e minimização (envie só os campos necessários, e só para quem tem base para usá-los); pedidos de eliminação precisam ser propagados para todos os destinos; e os limites de taxa do sistema de destino (veja o próximo slide) podem barrar a carga.'
          ),
          sl(
            'Limites de taxa, controle de acesso e privacidade',
            'Uma API de dados deve proteger a fonte e as pessoas. Limite de taxa (rate limit): cada chave de API pode fazer um número máximo de chamadas por janela de tempo; acima disso as chamadas são recusadas. Isso protege o backend de sobrecarga e dificulta extração em massa de dados. Controle de acesso: autentique quem chama (chave ou token, sempre sobre conexão criptografada) e AUTORIZE em cada requisição: quem chama só pode ler os dados a que tem direito (uma pessoa não deve conseguir ler o total de outra apenas trocando o identificador na URL). Consultas parametrizadas: o identificador recebido deve ir como parâmetro (?), nunca concatenado ao SQL. Minimização na resposta: devolva só os campos necessários. Logs sem dado pessoal (registre ids e códigos de resposta, não conteúdo). Eliminação: quando uma pessoa pede exclusão, apague também do cache, da tabela de serviço e dos destinos do reverse ETL. Visão geral que não substitui orientação jurídica.\n\nSimulação da janela de 10 s com no máximo 3 chamadas por chave:',
            `class LimiteTaxa:
    def __init__(self, maximo, janela): self.max, self.janela, self.reg = maximo, janela, {}
    def permite(self, quem, agora):
        usos = [t for t in self.reg.get(quem, []) if agora - t < self.janela]
        if len(usos) >= self.max:
            self.reg[quem] = usos; return False
        usos.append(agora); self.reg[quem] = usos; return True

# Limite de taxa: 3 chamadas por janela de 10 s por chave de API
lim = LimiteTaxa(3, 10)
print('chamadas de api-a nos instantes 0,1,2,3,12:', [lim.permite('api-a', t) for t in [0, 1, 2, 3, 12]])

# saída real:
# chamadas de api-a nos instantes 0,1,2,3,12: [True, True, True, False, True]`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um aplicativo precisa mostrar o total de compras de cada cliente a milhares de usuários simultâneos, com resposta rápida. Qual é a arquitetura mais adequada?', 'd', [
          'Conectar o aplicativo direto ao warehouse para somar os pedidos a cada requisição recebida',
          'Enviar a cada usuário um arquivo com os pedidos de várias pessoas para que filtre localmente',
          'Recalcular o total no aparelho de cada usuário a partir do log bruto de eventos da empresa',
          'Tabela de serviço pré-computada por cliente, atrás de uma API, com cache quando couber'
        ], 'Pré-computar por chave e servir por API dá leitura rápida e acesso controlado. Consultar o warehouse direto é lento, caro e não foi pensado para essa concorrência. Enviar arquivos com pedidos de várias pessoas a cada usuário viola a minimização e a privacidade. Recalcular a partir do log bruto no aparelho expõe dados e custa muito.'),
        mcq('q2', 'Na simulação, depois de inserir um novo pedido, a tabela de serviço ainda mostrou o total antigo até o job rodar de novo. O que isso ilustra?', 'c', [
          'Um erro de gravação no banco, que perdeu o pedido novo ao inserir a linha na tabela',
          'Que o cache se atualiza sozinho assim que um novo pedido é inserido na tabela de origem',
          'A troca entre latência e frescor: o dado pré-computado é rápido, mas fica defasado',
          'Que tabelas de serviço devem ser abandonadas, pois mostram valores diferentes dos reais'
        ], 'A tabela só reflete o novo pedido quando o job a recalcula; esse atraso é o preço da pré-computação. O pedido não foi perdido: a tabela de origem tem o dado. Cache não se atualiza sozinho (expira pelo TTL). A defasagem é aceitável em muitos casos de uso, então não há proibição geral.'),
        mcq('q3', 'Com TTL de 10 segundos, uma chave é lida nos instantes 0, 1, 2, 11 e 12. Quantos acertos e falhas de cache ocorrem?', 'a', [
          '3 acertos e 2 falhas: as leituras em 0 e em 11 vão à fonte',
          '5 acertos e nenhuma falha, pois a cópia gravada no instante 0 não expira nunca',
          '2 acertos e 3 falhas, porque cada leitura posterior a 0 recalcula',
          'Zero acertos, pois o cache só passa a funcionar com TTL maior que 100 segundos'
        ], 'A leitura no instante 0 é falha (a cópia ainda não existe) e preenche o cache; 1 e 2 são acertos; em 11 a cópia já passou do TTL de 10 e há nova falha; em 12 a cópia recém-gravada atende. O resultado é 3 acertos e 2 falhas. A cópia expira pelo TTL, e um TTL de 10 já é suficiente para gerar acertos.'),
        fill('q4', 'Complete o teste de validade do item do cache (comparando a idade da cópia com o tempo de validade):', `if v and agora - v[1] < self.___:
    self.hits += 1
    return v[0]`, ['ttl'], 'A cópia é válida enquanto sua idade (agora - momento da gravação) for menor que o TTL, o tempo de validade do cache.'),
        mcq('q5', 'O time de marketing quer que o segmento de cada cliente, calculado no warehouse, apareça dentro do CRM. Qual prática descreve isso e qual cuidado de privacidade é essencial?', 'c', [
          'ETL tradicional; copiar a tabela inteira de clientes para o CRM sem filtrar campos',
          'Federação de consultas, mantendo o CRM sem cópia dos dados vindos do warehouse',
          'Reverse ETL, enviando só os campos necessários ao CRM e propagando eliminações e correções',
          'Particionamento, dividindo o CRM em arquivos separados por mês de atualização'
        ], 'Levar resultados do warehouse de volta a sistemas operacionais é reverse ETL, e como cria cópias do dado pessoal, exige minimização e propagação de eliminações. ETL tradicional vai no sentido inverso, e copiar tudo viola a minimização. Federação consulta sem copiar, mas não coloca o segmento dentro do CRM. Particionamento é outra técnica.'),
        mcq('q6', 'Uma chave de API tem limite de 3 chamadas a cada 10 segundos. Ela chama nos instantes 0, 1, 2, 3 e 12. Qual é o resultado esperado do controle de taxa?', 'c', [
          'Passam as cinco chamadas, pois o limite só vale a partir de dez chamadas dentro da janela',
          'As chamadas em 3 e em 12 são recusadas, pois a chave já excedeu o limite uma vez',
          'Passam 0, 1 e 2; a de 3 é recusada; a de 12 passa, pois as chamadas antigas já saíram da janela de 10 s',
          'Só a primeira chamada passa e as demais são recusadas até o fim da execução'
        ], 'Dentro da janela de 10 s só cabem 3 chamadas: a quarta (instante 3) é recusada; no instante 12 as chamadas de 0, 1 e 2 já têm idade igual ou maior que 10 e saíram da janela, abrindo espaço. O limite é de 3 por janela, não 10. A recusa não é permanente.'),
        mcq('q7', 'O endpoint de uma API de dados recebe o id do cliente na URL e devolve o total de compras. Qual conjunto de práticas é mais adequado?', 'a', [
          'Autenticar, autorizar acesso àquele cliente, parametrizar a consulta e devolver só o necessário',
          'Confiar no id da URL, já que quem conhece o número presumivelmente tem direito de acesso ao cliente consultado',
          'Montar o SQL concatenando o id recebido na consulta, para ganhar flexibilidade nas buscas',
          'Devolver as colunas do cliente na resposta para evitar que a aplicação faça novas chamadas'
        ], 'Autenticação identifica quem chama, a autorização verifica o direito sobre aquele cliente, o parâmetro (?) evita injeção de SQL e a minimização reduz a exposição. Confiar no id permite acessar dados de outras pessoas trocando o número. Concatenar o id abre espaço para injeção de SQL. Devolver tudo viola a minimização.'),
        fill('q8', 'Complete o marcador de parâmetro da consulta parametrizada (SQLite):', `con.execute('SELECT n, total FROM servico_cliente WHERE cliente=___', (cliente,))`, ['?'], 'O ? é o marcador de parâmetro: o valor é enviado separado do texto do SQL, o que impede que o conteúdo do identificador seja interpretado como comando.')
      ]
    },
    {
      id: 'bdi-52-custos-e-finops-de-dados',
      title: 'Custos e FinOps de dados',
      goal: 'Entender as três fontes de custo de dados (armazenamento, computação e movimentação) e como formatos, partições e hábitos de consulta reduzem a conta, com contas feitas em Python.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Três fontes de custo e o que é FinOps',
            'Plataformas de dados em nuvem cobram por uso, e a conta tem três grandes componentes. ARMAZENAMENTO: quanto dado se guarda e por quanto tempo (inclui cópias, versões antigas e backups). COMPUTAÇÃO: tempo de processamento ou volume de dados lidos para transformar e consultar. MOVIMENTAÇÃO: dados que atravessam fronteiras, como saída para a internet, entre regiões ou entre provedores, além do shuffle interno dos motores, que vimos em Spark. FinOps é a prática de gerenciar custos de nuvem com responsabilidade compartilhada entre engenharia, finanças e negócio: dar visibilidade (quem gasta quanto e com quê), otimizar continuamente e decidir com a relação custo-benefício à mostra. Não usaremos preços reais, pois mudam; as contas abaixo usam unidades fictícias e a lógica vale em qualquer provedor.'
          ),
          sl(
            'Armazenamento: guardar menos e melhor',
            'Alavancas: FORMATO e COMPRESSÃO (formatos colunares comprimidos, como Parquet e ORC, costumam ocupar uma fração do espaço de CSV ou JSON, pois valores parecidos de uma coluna comprimem bem juntos); CAMADAS de armazenamento (dados quentes em armazenamento mais caro e rápido; dados raramente acessados em camadas frias e baratas; dados de arquivo morto em camadas ainda mais baratas, porém com recuperação lenta); RETENÇÃO (apagar o que venceu, inclusive versões antigas de tabelas ACID e partições velhas); eliminar CÓPIAS e tabelas órfãs sem dono; e compactar arquivos pequenos. Trade-off: retenção também é obrigação legal em certos casos e dados pessoais não devem ser guardados além do necessário; otimizar custo nunca justifica apagar o que a lei manda reter nem guardar o que deveria ser eliminado.'
          ),
          sl(
            'Computação: ler menos, calcular uma vez',
            'O custo da consulta acompanha o que ela precisa ler e processar. Reduza: LEIA SÓ AS COLUNAS necessárias (nada de SELECT *); FILTRE por colunas de partição para que o motor pule partições inteiras (partition pruning); use tabelas agregadas ou visões materializadas para consultas repetidas; processe de forma INCREMENTAL (só o dado novo) em vez de refazer tudo; faça cache; dimensione clusters ao necessário e desligue o ocioso; escolha tipos de máquina interrompíveis e mais baratas para trabalhos tolerantes a falha, como lotes que podem recomeçar. Evite explosões de dados por joins mal escritos e shuffles desnecessários. Meça antes de otimizar: encontre as 10 consultas mais caras, pois poucas costumam responder por boa parte da conta.'
          ),
          sl(
            'Movimentação: manter computação perto do dado',
            'Mover dados custa tempo e dinheiro. Pontos de atenção: consultas que puxam dados entre regiões ou provedores; exportações grandes para fora da plataforma; cópias de tabelas inteiras para outro ambiente quando bastaria compartilhar o acesso; replicação entre regiões além do exigido por continuidade ou lei; e shuffle excessivo dentro do motor. Regra prática: leve a computação até o dado, não o contrário; mantenha armazenamento e processamento na mesma região; compartilhe sem copiar quando a plataforma permitir; e agregue antes de exportar. Atenção: mudar dados pessoais de região pode ter implicações legais de transferência internacional; decida com o jurídico, não só pelo custo.'
          ),
          sl(
            'Conta feita em Python',
            'O código gera 20 mil linhas fictícias, mede o tamanho real em CSV, em CSV comprimido e em um layout por colunas comprimido (uma aproximação didática de um formato colunar, com zlib) e depois calcula o custo mensal de uma tabela hipotética de 1000 GB em CSV, com PREÇOS FICTÍCIOS em unidades abstratas (1 unidade por GB-mês de armazenamento, 5 unidades por TB lido). Uma consulta diária lê duas colunas de um dia entre 28. Os tamanhos podem variar com os dados gerados; a lógica da conta é o que importa. Execução real.',
            `import csv, io, random, zlib
rng = random.Random(3)
cidades, status = ['SP', 'RJ', 'BH', 'CWB'], ['novo', 'pago', 'cancelado']
linhas = [(i, f'2025-01-{1 + i % 28:02d}', rng.choice(cidades), round(rng.uniform(10, 500), 2), rng.choice(status))
          for i in range(20000)]

buf = io.StringIO()
csv.writer(buf).writerows(linhas)
csv_b = buf.getvalue().encode()
csv_z = len(zlib.compress(csv_b))
col_z = [len(zlib.compress('\\n'.join(map(str, c)).encode())) for c in zip(*linhas)]
print('CSV bruto              :', len(csv_b), 'bytes')
print('CSV comprimido         :', csv_z, 'bytes (', round(csv_z / len(csv_b), 2), 'do bruto )')
print('por colunas comprimido :', sum(col_z), 'bytes (', round(sum(col_z) / len(csv_b), 2), 'do bruto )')

GB = 1000                                   # tabela hipotetica em CSV
r_col = sum(col_z) / len(csv_b)
arm_csv, arm_col = GB * 1.0, GB * r_col * 1.0       # 1 unidade por GB-mes
# consulta diaria: le 2 colunas (dia, valor) de um dia entre 28
leitura_csv = GB                                    # CSV: le tudo
leitura_col = GB * ((col_z[1] + col_z[3]) / len(csv_b)) / 28
consultas_mes = 30
custo_csv = arm_csv + consultas_mes * leitura_csv / 1000 * 5     # 5 unidades por TB
custo_col = arm_col + consultas_mes * leitura_col / 1000 * 5
print('armazenamento mensal  CSV:', round(arm_csv), '| colunar:', round(arm_col))
print('leitura por consulta  CSV:', round(leitura_csv), 'GB | colunar:', round(leitura_col, 2), 'GB')
print('custo mensal total    CSV:', round(custo_csv, 1), '| colunar:', round(custo_col, 1), 'unidades fictícias')

# Saída real (executado):
# CSV bruto              : 681635 bytes
# CSV comprimido         : 156402 bytes ( 0.23 do bruto )
# por colunas comprimido : 115675 bytes ( 0.17 do bruto )
# armazenamento mensal  CSV: 1000 | colunar: 170
# leitura por consulta  CSV: 1000 GB | colunar: 2.92 GB
# custo mensal total    CSV: 1150.0 | colunar: 170.1 unidades fictícias`
          ),
          sl(
            'FinOps na prática: visibilidade e hábito',
            'Sem visibilidade, ninguém se sente dono da conta. Prática: marque (TAGS de custo) cada recurso e cada pipeline com equipe, projeto e ambiente, para saber quem gasta quanto (showback: mostrar o custo a cada área; chargeback: cobrá-lo de fato); defina orçamentos e alertas; acompanhe MÉTRICAS UNITÁRIAS (custo por mil pedidos processados, por consulta, por painel), mais úteis que o total absoluto, porque a conta pode crescer simplesmente porque o negócio cresceu; revise mensalmente as consultas e tabelas mais caras e os recursos sem uso. Equilíbrio: a opção mais barata nem sempre é a melhor; pese custo, desempenho, segurança, conformidade e risco. Um pipeline barato que expõe dados pessoais ou perde dados custa muito mais no fim.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Quais são as três grandes fontes de custo em plataformas de dados em nuvem?', 'b', [
          'Criptografia, linhagem e catálogo de dados',
          'Armazenamento, computação e movimentação de dados',
          'Qualidade, governança, observabilidade e linhagem dos dados',
          'Ingestão, transformação e publicação dos dados'
        ], 'A conta se divide em guardar (armazenamento), processar (computação) e mover (transferência e shuffle). As outras listas são capacidades ou etapas do pipeline, não componentes de cobrança.'),
        mcq('q2', 'Por que a mesma tabela costuma custar menos em formato colunar comprimido do que em CSV?', 'b', [
          'Porque o formato colunar descarta as linhas duplicadas e a maioria dos valores nulos antes de gravar',
          'Valores parecidos de uma mesma coluna comprimem bem, e consultas leem só as colunas necessárias',
          'Porque o CSV só pode ser lido por um único processador, o que o torna caro',
          'Porque o formato colunar dispensa o uso de partições e de camadas de armazenamento'
        ], 'A compressão por coluna é mais eficiente e a leitura seletiva reduz dados lidos. O formato colunar não descarta linhas nem dispensa partições ou camadas; o CSV pode ser lido em paralelo se dividido em arquivos.'),
        mcq('q3', 'Uma consulta lê 3 de 50 colunas e filtra por partição de data. Qual alternativa reduz mais a leitura?', 'c', [
          'Trocar SELECT * por SELECT * com um LIMIT 100 ao final da consulta',
          'Executar a mesma consulta em um cluster maior para ela ler mais rápido',
          'Manter o filtro de partição e listar só as colunas necessárias em vez de SELECT *',
          'Executar a consulta duas vezes e usar o menor dos tempos medidos'
        ], 'Menos colunas e menos partições significam menos dados lidos. LIMIT não reduz a leitura em muitos motores; cluster maior acelera, mas lê o mesmo; repetir não reduz leitura.'),
        fill('q4', 'Complete com o nome da técnica em que o motor pula partições inteiras que não atendem ao filtro (partition ___).', `-- filtro na coluna de particao
SELECT SUM(valor) FROM vendas WHERE dia = '2025-01-10';   -- partition ___`, ['pruning'], 'Partition pruning evita ler partições que o filtro já descarta, reduzindo dados lidos e custo.'),
        mcq('q5', 'Um cluster que custa 4 unidades por hora fica ligado 10 horas por dia, durante 30 dias. Qual é o custo mensal, em unidades?', 'd', [
          '120',
          '2880',
          '300',
          '1200'
        ], 'Custo = 4 unidades x 10 horas x 30 dias = 1200. 120 ignora as 10 horas por dia; 2880 supõe 24 horas por dia; 300 ignora o preço por hora (10 x 30).'),
        mcq('q6', 'Uma equipe quer cortar custo apagando dados antigos de pedidos que uma norma interna manda reter por mais tempo. Qual é a postura correta?', 'c', [
          'Apagar mesmo assim, porque a economia de armazenamento tem prioridade sobre qualquer regra',
          'Mover os dados para outra região mais barata sem consultar a área jurídica',
          'Respeitar a retenção exigida e buscar economia em formato, camada fria e cópias desnecessárias',
          'Duplicar os dados em outra nuvem para reduzir o custo do armazenamento principal'
        ], 'Retenção obrigatória limita o que se pode apagar, mas há outras alavancas (compressão, camada fria). Priorizar economia sobre regra, mudar região sem avaliação e duplicar dados contrariam compliance ou aumentam custo.'),
        mcq('q7', 'Por que acompanhar custo por mil pedidos processados, e não só o custo total?', 'c', [
          'Porque o custo total não pode ser medido em plataformas de nuvem',
          'Porque a métrica unitária dispensa o uso de tags de custo por equipe',
          'Porque mostra se a eficiência melhora ou piora quando o volume de negócio muda',
          'Porque o custo por mil pedidos é menor do que o custo total e, por isso, impressiona mais'
        ], 'Métricas unitárias separam crescimento do negócio de desperdício. O custo total é mensurável, as tags continuam necessárias para atribuir responsáveis e a razão entre as métricas não é argumento técnico.'),
        fill('q8', 'Complete com o nome do recurso usado para marcar pipelines e recursos com equipe e projeto, a fim de atribuir custos (tags de ___).', `# atribuicao de custos
recurso.marcar(equipe='vendas', projeto='painel', ambiente='prod')   # tags de ___`, ['custo', 'custos'], 'Tags de custo permitem atribuir gasto a equipes e projetos, base para showback, chargeback e orçamentos.')
      ]
    },
  ]
};

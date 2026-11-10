// Módulo "IaC Intermediário" do curso de Infraestrutura como Código — nível intermediário, parte A (lições 1 a 17).
// Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes). Ver ../../index.js para o formato.
// Terraform/OpenTofu aparecem só como HCL ILUSTRATIVO, não executado (sintaxe muda entre versões: conferir a
// documentação da ferramenta na versão em uso); os conceitos são simulados em Python puro (biblioteca padrão),
// com saídas reais coladas. Nenhum dado pessoal real (tudo fictício, example.com, IPs de documentação), segredos
// sempre <placeholder>, nenhuma versão, preço ou estatística é afirmada. LGPD e normas só em visão geral.
// Helpers: mcq/fill/sl seguem o formato do boot. mc() recebe a alternativa correta PRIMEIRA e a posiciona na
// letra definida por LETRAS (sequência equilibrada), de modo que texto e gabarito nunca se separam.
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

const LETRAS = 'dbacbcdabadcdcabcabdcdabbdcadacbbcadbdcadabcdbcadcabbdacbdcaabcdadbcdabcdacbdbcaacbdbadcdbcacadbcabddbcaabdc';
let letraIdx = 0;
const mc = (id, prompt, texts, explanation) => {
  const letter = LETRAS[letraIdx++ % LETRAS.length];
  const pos = 'abcd'.indexOf(letter);
  const resto = texts.slice(1);
  const ordenadas = [];
  for (let i = 0, r = 0; i < 4; i += 1) ordenadas.push(i === pos ? texts[0] : resto[r++]);
  return mcq(id, prompt, letter, ordenadas, explanation);
};

module.exports = {
  id: 'intermediario-iac',
  levelKey: 'intermediate',
  order: 2,
  title: 'IaC Intermediário',
  subtitle: 'Projetos reais em HCL, tipos e expressões, módulos versionados, estado remoto protegido, ambientes, repositórios, importação, refatoração e leitura profunda de planos',
  accent: '#e11d48',
  lessons: [
    {
      id: 'ici-01-anatomia-de-um-projeto-terraform',
      title: 'Anatomia de um projeto Terraform',
      goal: 'Reconhecer os arquivos e blocos de um projeto de IaC declarativo (provedor, variáveis, recursos, saídas) e como organizá-los.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Um projeto é uma pasta de arquivos de texto',
            'No nível iniciante você viu o que é infraestrutura como código. Agora vamos abrir um projeto de verdade por dentro. Em ferramentas como Terraform e OpenTofu, um projeto é uma PASTA com arquivos de texto escritos em uma linguagem declarativa chamada HCL: você descreve o estado desejado (o que deve existir) e a ferramenta calcula o que fazer. Todos os arquivos terminados em .tf da pasta são lidos juntos, como se fossem um só; os nomes dos arquivos são só convenção para humanos. Esse conjunto de arquivos de uma pasta é chamado de módulo raiz (ou diretório raiz). Importante: todo HCL deste curso é ILUSTRATIVO, NÃO EXECUTADO aqui, e a sintaxe muda entre versões: confira a documentação da ferramenta na versão em uso.'
          ),
          sl(
            'Os blocos principais',
            'O HCL é feito de BLOCOS, cada um com um tipo e rótulos entre aspas. Os mais comuns: terraform (configurações da própria ferramenta, como a versão exigida), provider (qual plugin conversa com qual plataforma e com quais ajustes, como a região), variable (uma ENTRADA do projeto, que muda de um ambiente para outro), resource (algo a CRIAR e gerenciar: rede, servidor, banco), data (algo que já existe e só será LIDO, sem ser gerenciado), output (uma SAÍDA: valor publicado ao final, como o endereço do servidor) e module (reuso de um conjunto de recursos; veremos adiante). Um resource tem dois rótulos: o tipo (exemplo_servidor) e o nome local (web); juntos formam o endereço exemplo_servidor.web, que outros blocos usam para referenciar esse recurso.',
            `terraform {
  required_version = ">= 1.5"      # ilustrativo, nao executado aqui
}

provider "exemplo" {
  regiao = var.regiao
}

variable "regiao" {
  type = string
}

resource "exemplo_servidor" "web" {
  nome = "web-1"
}

output "ip_web" {
  value = exemplo_servidor.web.ip
}`
          ),
          sl(
            'Organização convencional de arquivos',
            'Como a ferramenta lê todos os .tf juntos, a divisão é uma questão de legibilidade. A convenção mais comum: versions.tf (versão da ferramenta e dos provedores), variables.tf (todas as entradas), main.tf (os recursos principais), outputs.tf (as saídas) e, quando cresce, arquivos por assunto (rede.tf, banco.tf). Quem abre o projeto pela primeira vez sabe onde procurar cada coisa. Erro comum: um único arquivo gigante com tudo misturado, ou nomes que não dizem nada (teste2.tf). Outro erro comum: guardar na mesma pasta arquivos que NÃO devem ir para o Git, como o arquivo de estado e arquivos com valores secretos. O .gitignore do projeto precisa excluí-los desde o primeiro commit.'
          ),
          sl(
            'Valores de entrada: variáveis e arquivos de valores',
            'A variable declara QUE entradas existem (nome, tipo, padrão). Os VALORES vêm de fora: de um arquivo de valores (por exemplo, um por ambiente: dev e prod), de variáveis de ambiente ou da linha de comando. Assim o mesmo código serve a vários ambientes. Regra de segurança: valores secretos (senhas, chaves, tokens) NÃO entram no código, nem em arquivos de valores versionados. Eles vêm de um cofre de segredos ou do ambiente do pipeline em tempo de execução, e a variável é marcada como sensível. Nos exemplos usamos sempre placeholders como <SEGREDO> e domínios fictícios como example.com.'
          ),
          sl(
            'Lendo um projeto: simulação em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O programa abaixo guarda quatro arquivos .tf como texto (dicionário projeto) e usa uma expressão regular para achar o início de cada bloco: ^ marca começo de linha, o grupo de nomes lista os tipos de bloco conhecidos e os grupos seguintes capturam os rótulos entre aspas. Depois conta quantos blocos de cada tipo existem. Ler o projeto assim, como inventário, é o primeiro passo antes de qualquer mudança: o que existe, onde e quantos.',
            `import re

projeto = {
    "versions.tf": 'terraform {\\n  required_version = ">= 1.5"\\n}\\nprovider "exemplo" {\\n  regiao = var.regiao\\n}',
    "variables.tf": 'variable "regiao" {\\n  type = string\\n}\\nvariable "ambiente" {\\n  type    = string\\n  default = "dev"\\n}',
    "main.tf": 'resource "exemplo_rede" "principal" {\\n  nome = "rede-app"\\n}\\nresource "exemplo_servidor" "web" {\\n  rede = exemplo_rede.principal.id\\n}',
    "outputs.tf": 'output "ip_web" {\\n  value = exemplo_servidor.web.ip\\n}',
}

padrao = re.compile(r'^(terraform|provider|variable|output|resource|data|module)\\b(?:\\s+"([^"]+)")?(?:\\s+"([^"]+)")?', re.M)

for arquivo, texto in projeto.items():
    blocos = [m.group(0).strip() for m in padrao.finditer(texto)]
    print(arquivo, "->", len(blocos), "bloco(s):", blocos)

todos = "\\n".join(projeto.values())
contagem = {}
for m in padrao.finditer(todos):
    contagem[m.group(1)] = contagem.get(m.group(1), 0) + 1
print("resumo:", contagem)

# Saida real desta execucao (Python 3, biblioteca padrao):
# versions.tf -> 2 bloco(s): ['terraform', 'provider "exemplo"']
# variables.tf -> 2 bloco(s): ['variable "regiao"', 'variable "ambiente"']
# main.tf -> 2 bloco(s): ['resource "exemplo_rede" "principal"', 'resource "exemplo_servidor" "web"']
# outputs.tf -> 1 bloco(s): ['output "ip_web"']
# resumo: {'terraform': 1, 'provider': 1, 'variable': 2, 'resource': 2, 'output': 1}`
          ),
          sl(
            'Boas práticas e erros comuns',
            'Boas práticas: um projeto por responsabilidade clara (não um para a empresa inteira); versões da ferramenta e dos provedores declaradas; variáveis com descrição; saídas só do que outros realmente precisam (e marcadas como sensíveis quando necessário); nomes consistentes; revisão por outra pessoa antes de aplicar. Erros comuns: segredo escrito direto em um resource ou em um arquivo de valores versionado (a correção é ler de um cofre e marcar como sensível); subir o arquivo de estado para o Git; copiar e colar blocos em vez de usar variáveis. Dica de LGPD em visão geral: o código também documenta onde os dados ficam (região, criptografia, retenção), o que ajuda a auditoria; isso não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mc('q1', 'Um colega diz que main.tf é lido primeiro e que variables.tf só vale se for chamado por ele. Como a ferramenta realmente trata os arquivos .tf de uma pasta?', [
          'Lê todos os .tf da pasta como um conjunto, e os nomes são só convenção para facilitar a leitura humana',
          'Lê main.tf como principal e só carrega os demais quando ele os importa por nome',
          'Lê os arquivos em ordem alfabética e ignora blocos repetidos nos arquivos seguintes',
          'Lê os arquivos cujo nome combina com o tipo de bloco que contêm e ignora os demais'
        ], 'Todos os .tf do diretório formam uma única configuração; main.tf, variables.tf etc. são só convenção de organização. Não há um arquivo principal que importe os outros por nome, a ordem alfabética não define precedência e o nome não restringe o conteúdo.'),
        mc('q2', 'Qual bloco você usaria para consultar uma rede que outro time já criou, sem que o seu projeto passe a gerenciá-la?', [
          'data',
          'resource, porque ele apenas lê o que já existe e não altera nada',
          'output, que declara o recurso existente e o importa para o projeto',
          'provider, que registra recursos já existentes no estado'
        ], 'O bloco data lê algo existente sem gerenciá-lo. Um resource cria e passa a gerenciar (e poderia alterar ou destruir a rede de outro time). Um output apenas publica um valor e o provider só define o plugin e seus ajustes.'),
        mc('q3', 'Você precisa que o mesmo código crie 2 servidores em dev e 6 em prod. Qual é a abordagem correta?', [
          'Declarar uma variável de quantidade e dar um valor por ambiente em arquivos separados',
          'Copiar a pasta do projeto e editar o número de servidores diretamente no resource de cada cópia',
          'Escrever o número 6 no código e pedir que o time de dev ignore os servidores a mais',
          'Criar dois blocos provider, um por ambiente, cada um com a quantidade escrita dentro'
        ], 'Variáveis separam código de valores: o mesmo código atende vários ambientes com arquivos de valores diferentes. Copiar a pasta duplica manutenção, fixar 6 gera custo e risco em dev, e o provider não define quantidade de recursos.'),
        fill('q4', 'Complete com o tipo de bloco que publica ao final um valor, como o endereço de um servidor.', `___ "ip_web" {
  value = exemplo_servidor.web.ip
}`, ['output', 'outputs'], 'O bloco output declara uma saída do projeto: um valor que fica visível ao final ou que outros projetos podem consultar.'),
        mc('q5', 'O arquivo de valores prod.tfvars (fictício) contém a linha senha_banco = "<SEGREDO>" e está versionado no repositório. O que fazer?', [
          'Tirar o segredo do repositório, trocar a senha e ler o valor de um cofre, com variável sensível',
          'Manter como está, pois o repositório é privado e o time inteiro tem acesso por confiança e por contrato',
          'Renomear o arquivo para .txt, já que a ferramenta lê arquivos com extensão .tfvars',
          'Trocar o valor por uma senha mais curta para reduzir o dano de um eventual vazamento'
        ], 'Segredo em repositório fica no histórico e em cópias; o correto é tirá-lo, rotacionar a credencial e injetá-la em tempo de execução a partir de um cofre. Repositório privado não elimina o risco, renomear não apaga o histórico e senha curta é mais fraca.'),
        mc('q6', 'Um endereço como exemplo_servidor.web serve para quê dentro do projeto?', [
          'Identifica o recurso para que outros blocos o referenciem, por exemplo para ler seu ip ou seu id',
          'Indica o nome que o servidor terá no provedor de nuvem, que não pode ser alterado depois',
          'Define o arquivo .tf em que o recurso deve ficar, no formato tipo.nome',
          'Aponta para a pasta onde o arquivo de estado do servidor é gravado no disco'
        ], 'O endereço (tipo + nome local) é como o código se refere ao recurso, inclusive para ler atributos. O nome real no provedor é definido por um atributo à parte, o arquivo onde o bloco mora é livre e o local do estado é outro assunto.'),
        mc('q7', 'Ao herdar um projeto, qual é o primeiro passo mais seguro antes de mudar qualquer coisa?', [
          'Inventariar o que existe (blocos, variáveis, saídas, provedores) e ler o que o código declara',
          'Rodar a aplicação direto em produção para ver o que acontece e depois ajustar o código conforme o resultado',
          'Apagar o arquivo de estado para que a ferramenta reconstrua tudo do zero na próxima vez',
          'Reescrever tudo em um único arquivo main.tf para facilitar a leitura posterior'
        ], 'Entender o que o projeto declara vem antes de qualquer alteração. Aplicar sem entender pode afetar produção, apagar o estado faz a ferramenta perder o vínculo com os recursos reais e juntar tudo em um arquivo piora a organização.'),
        fill('q8', 'Complete: o bloco que declara uma ENTRADA do projeto, cujo valor muda entre ambientes, chama-se ___.', 'bloco = ___  # ex.: variable "regiao" { type = string }', ['variable'], 'variable declara uma entrada: nome, tipo e, se quiser, valor padrão. O valor vem de fora (arquivo de valores, ambiente ou linha de comando).')
      ]
    },
    {
      id: 'ici-02-providers-e-versionamento-de-dependencias',
      title: 'Providers e versionamento de dependências',
      goal: 'Entender provedores como plugins, restrições de versão, arquivo de bloqueio e por que atualizar de forma controlada protege a cadeia de suprimentos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um provider',
            'A ferramenta de IaC em si não sabe falar com nenhuma nuvem, banco de dados ou serviço. Quem sabe é o PROVIDER (provedor): um plugin, desenvolvido por alguém (a própria plataforma, a comunidade ou a sua empresa), que traduz os blocos resource e data em chamadas reais à API daquela plataforma. Quando você declara um resource do tipo exemplo_servidor, é o provider chamado exemplo que cria o servidor. Os providers são baixados de um repositório de plugins na hora de preparar o projeto (comando de inicialização, conforme a documentação da ferramenta). Isso significa que seu projeto depende de CÓDIGO DE TERCEIROS que roda na sua máquina ou no seu pipeline, com as credenciais que você fornecer: por isso versão e origem importam para a segurança.'
          ),
          sl(
            'Restrições de versão',
            'Cada provider publica versões numeradas no formato maior.menor.correção (versionamento semântico: a convenção diz que mudar o número MAIOR pode quebrar compatibilidade, o MENOR adiciona recursos compatíveis e a CORREÇÃO conserta defeitos). No projeto você declara uma RESTRIÇÃO: quais versões aceita. Exemplos de operadores: = exige exatamente uma versão; >= e < definem faixa; ~> (pessimista) aceita atualizações apenas no último dígito indicado, como ~> 1.3 aceitando 1.3 e superiores mas abaixo de 2.0. Sem restrição, qualquer versão serve e um dia o código pode passar a usar uma versão diferente e quebrar. Erro comum: deixar a restrição aberta demais (por exemplo, sem teto). A sintaxe exata varia: conforme a documentação da ferramenta na versão em uso.',
            `terraform {                          # ilustrativo, nao executado aqui
  required_providers {
    exemplo = {
      source  = "registro.example.com/time/exemplo"
      version = "~> 1.3"
    }
  }
}`
          ),
          sl(
            'O arquivo de bloqueio (lock file)',
            'A restrição diz o que é ACEITÁVEL; o arquivo de bloqueio registra o que foi ESCOLHIDO de fato: a versão exata de cada provider e hashes (impressões digitais criptográficas) dos pacotes baixados. Ele é gerado na inicialização e deve ser VERSIONADO no Git (é seguro: não contém segredos). Efeito: todas as pessoas e o pipeline usam exatamente as mesmas versões, e se o pacote baixado tiver conteúdo diferente do registrado (corrompido ou adulterado), o hash não confere e a ferramenta recusa. Erro comum: colocar o arquivo de bloqueio no .gitignore, o que faz cada máquina resolver uma versão possivelmente diferente e remove a verificação de integridade.'
          ),
          sl(
            'Simulando a resolução de versões',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O programa transforma "1.4.2" em tupla de números (v) para comparar versões corretamente (como texto, "1.10" ficaria menor que "1.9"). A função atende testa cada parte da restrição. Depois, para cada restrição, filtra as versões publicadas e escolhe a maior que atende. No final simula o arquivo de bloqueio: guarda o hash SHA-256 do pacote esperado e compara com o hash do pacote baixado; qualquer mudança de conteúdo altera o hash.',
            `import hashlib

def v(texto):
    return tuple(int(p) for p in texto.split("."))

def atende(versao, restricao):
    for parte in restricao.split(","):
        parte = parte.strip()
        if parte.startswith("~>"):
            base = v(parte[2:].strip())
            teto = (base[0] + 1,) if len(base) == 2 else (base[0], base[1] + 1)
            if not (v(versao) >= base and v(versao)[:len(teto)] < teto):
                return False
        elif parte.startswith(">="):
            if not v(versao) >= v(parte[2:].strip()):
                return False
        elif parte.startswith("<"):
            if not v(versao) < v(parte[1:].strip()):
                return False
        elif parte.startswith("="):
            if v(versao) != v(parte[1:].strip()):
                return False
    return True

publicadas = ["1.2.0", "1.3.5", "1.4.0", "1.4.2", "2.0.0"]
for restricao in [">= 1.3.0, < 2.0.0", "~> 1.3", "~> 1.4.0", "= 1.2.0"]:
    ok = [x for x in publicadas if atende(x, restricao)]
    print(f"{restricao:18} -> escolhe {max(ok, key=v)}  (candidatas: {ok})")

# arquivo de bloqueio: guarda versao escolhida e hash do pacote
pacote = b"conteudo-do-plugin-1.4.2"
bloqueio = {"exemplo": {"versao": "1.4.2", "hash": hashlib.sha256(pacote).hexdigest()}}
baixado = b"conteudo-do-plugin-1.4.2-adulterado"
print("pacote integro?", hashlib.sha256(pacote).hexdigest() == bloqueio["exemplo"]["hash"])
print("pacote baixado confere?", hashlib.sha256(baixado).hexdigest() == bloqueio["exemplo"]["hash"])

# Saida real desta execucao (Python 3, biblioteca padrao):
# >= 1.3.0, < 2.0.0  -> escolhe 1.4.2  (candidatas: ['1.3.5', '1.4.0', '1.4.2'])
# ~> 1.3             -> escolhe 1.4.2  (candidatas: ['1.3.5', '1.4.0', '1.4.2'])
# ~> 1.4.0           -> escolhe 1.4.2  (candidatas: ['1.4.0', '1.4.2'])
# = 1.2.0            -> escolhe 1.2.0  (candidatas: ['1.2.0'])
# pacote integro? True
# pacote baixado confere? False`
          ),
          sl(
            'Atualização controlada e cadeia de suprimentos',
            'Atualizar providers não deve ser acidental. Boas práticas: atualizar de propósito, em um commit próprio (o arquivo de bloqueio muda e a diferença aparece na revisão); ler as notas de versão antes; testar primeiro em um ambiente de desenvolvimento e ler o plano completo antes de aplicar em produção; usar origem confiável (o registro oficial ou o repositório interno da empresa) e conferir quem publica o plugin. Esse cuidado é segurança da CADEIA DE SUPRIMENTOS: um plugin malicioso ou adulterado rodaria com as credenciais do seu pipeline, que costumam ter muito poder. Mitigações: versões fixadas, hashes verificados, credenciais com privilégio mínimo e temporárias e revisão obrigatória por outra pessoa de qualquer mudança no arquivo de bloqueio.'
          ),
          sl(
            'Resumo prático',
            'Checklist: declare a origem e a restrição de cada provider; mantenha um teto para a versão maior; versione o arquivo de bloqueio; atualize em commits separados e revisados; use um ambiente de teste antes de produção; confira a origem do plugin. Quando algo muda sozinho no plano sem você ter mudado o código, suspeite de versão de provider diferente entre máquinas: o arquivo de bloqueio resolve isso. Conforme a documentação da ferramenta na versão em uso, existem comandos para atualizar versões e para registrar hashes de mais de uma plataforma.'
          )
        ]
      },
      questions: [
        mc('q1', 'Qual é o papel de um provider em um projeto de IaC?', [
          'Plugin que traduz recursos declarados em chamadas à API de uma plataforma',
          'Arquivo onde ficam armazenadas as senhas usadas para acessar a nuvem durante a aplicação',
          'Módulo que agrupa recursos prontos para serem copiados entre projetos diferentes da empresa',
          'Serviço de nuvem que guarda o histórico de todas as versões do código do projeto'
        ], 'O provider é o plugin que sabe conversar com a API de uma plataforma. Senhas não pertencem a ele, módulos são outro mecanismo de reuso e o histórico do código fica no Git.'),
        mc('q2', 'Dadas as versões publicadas 1.2.0, 1.3.5, 1.4.2 e 2.0.0, qual versão escolhe a restrição >= 1.3.0, < 2.0.0?', [
          'A 1.4.2, a maior que atende às duas condições',
          'A 1.3.5, a menor que atende ao piso e fica abaixo do teto',
          'A 2.0.0, a mais recente de todas as versões já publicadas',
          'A 1.2.0, a mais antiga e portanto a mais estável de todas'
        ], 'Entre as versões que respeitam o piso 1.3.0 e o teto abaixo de 2.0.0 (1.3.5 e 1.4.2), é escolhida a maior, 1.4.2. A 2.0.0 passa do teto e a 1.2.0 fica abaixo do piso.'),
        mc('q3', 'Um pipeline passou a mostrar mudanças no plano sem nenhuma alteração no código, e o arquivo de bloqueio está no .gitignore. Qual é a explicação mais provável e a correção?', [
          'Cada máquina resolveu uma versão diferente do provider; versionar o arquivo de bloqueio fixa as versões e os hashes',
          'O repositório de código perdeu commits; é preciso restaurar o histórico a partir de um backup',
          'O provedor de nuvem alterou os recursos sozinho; basta aplicar de novo para que voltem ao normal',
          'A restrição de versão foi removida do código; é preciso apagar o arquivo de estado'
        ], 'Sem o arquivo de bloqueio versionado, cada ambiente escolhe a maior versão que atende à restrição, e isso pode mudar entre execuções. Versioná-lo fixa as versões e os hashes. As outras causas não explicam a diferença nem a correção proposta.'),
        fill('q4', 'Complete com o nome do arquivo (ou conceito) que registra a versão exata escolhida e os hashes de cada provider.', `restricao = "~> 1.3"        # o que e aceitavel
arquivo de ___ = "1.4.2 + hashes"   # o que foi escolhido de fato`, ['bloqueio', 'lock'], 'O arquivo de bloqueio (lock file) guarda a escolha concreta de versão e os hashes de integridade; a restrição só define a faixa aceitável.'),
        mc('q5', 'Por que um provider malicioso ou adulterado é um risco sério em um pipeline?', [
          'Roda com as credenciais do pipeline e poderia usá-las além do que o projeto declara',
          'Deixa o código HCL ilegível para as pessoas que fazem a revisão e atrapalha o trabalho do time',
          'Faz o arquivo de bloqueio crescer até ocupar todo o espaço do repositório',
          'Impede que o plano seja gerado, o que apenas atrasa as entregas do time'
        ], 'Plugins executam código com o acesso que o pipeline tem; por isso origem confiável, versão fixa e hash verificado importam. As alternativas citam efeitos que não são o risco real.'),
        mc('q6', 'Qual operador de restrição aceita 1.3 e versões posteriores dentro da série 1.x, mas recusa 2.0?', [
          '~> 1.3',
          '>= 1.3 sem nenhum teto declarado',
          '= 1.3',
          '< 1.3, que cobre as versões antes da série'
        ], 'O operador pessimista ~> 1.3 aceita 1.3 e superiores abaixo de 2.0. O >= sem teto aceitaria 2.0, = exige exatamente 1.3 e < 1.3 exclui o próprio 1.3.'),
        mc('q7', 'Qual prática torna a atualização de um provider mais segura?', [
          'Atualizar em commit próprio, revisar o arquivo de bloqueio e testar em dev antes de produção',
          'Deixar a restrição aberta para que o pipeline pegue a versão mais nova automaticamente a cada execução',
          'Atualizar direto em produção fora do horário comercial, para afetar menos usuários',
          'Apagar o arquivo de bloqueio e gerar outro a cada execução do pipeline'
        ], 'Mudança isolada, revisada e testada em ambiente seguro reduz surpresas. Versão automática e livre, produção como teste e regenerar o bloqueio a cada execução anulam o controle e a verificação de integridade.'),
        fill('q8', 'Complete: a convenção de versionamento semântico diz que mudar o número ___ (o primeiro) pode quebrar a compatibilidade.', 'versao = MAIOR . MENOR . CORRECAO   # 2 . 0 . 0  ->  mudar o ___ pode quebrar', ['maior', 'major'], 'O primeiro número (maior, ou major) sinaliza mudanças potencialmente incompatíveis; por isso a restrição costuma ter um teto antes da próxima versão maior.')
      ]
    },
    {
      id: 'ici-03-tipos-expressoes-e-funcoes',
      title: 'Tipos, expressões e funções',
      goal: 'Dominar os tipos de valores (texto, número, booleano, lista, mapa, objeto), montar expressões e usar funções embutidas para calcular valores.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Valores têm tipo',
            'Toda configuração de IaC manipula VALORES, e cada valor tem um TIPO que define o que se pode fazer com ele. Tipos primitivos: string (texto, entre aspas), number (número) e bool (verdadeiro ou falso). Tipos complexos agrupam valores: LISTA é uma sequência ordenada acessada por posição, começando em zero ([80, 443]); MAPA é um conjunto de pares chave-valor em que todos os valores têm o mesmo tipo ({time = "plataforma"}); OBJETO também tem chaves, mas cada atributo pode ter um tipo diferente (um nome texto, uma porta número). Erro comum: confundir o número 80 com o texto "80": para a ferramenta são tipos diferentes e podem gerar erro ou conversão inesperada. A sintaxe exata é HCL ilustrativo, não executado aqui: conforme a documentação da ferramenta na versão em uso.',
            `variable "portas" {          # ilustrativo, nao executado aqui
  type    = list(number)
  default = [80, 443]
}
variable "tags" {
  type    = map(string)
  default = { time = "plataforma" }
}
variable "servidor" {
  type = object({ nome = string, porta = number })
}`
          ),
          sl(
            'Expressões e referências',
            'Uma EXPRESSÃO é qualquer trecho que produz um valor: um literal ("loja"), uma referência (var.nome lê a variável nome; var.portas[1] lê o segundo item da lista; var.tags["time"] lê uma chave do mapa), uma operação (aritmética, comparação, e/ou), um condicional (condicao ? valor_a : valor_b) ou uma chamada de função. A INTERPOLAÇÃO mistura texto e valores: dentro de uma string, a sequência $ seguida de chaves, como "app-${var.ambiente}", insere o valor da variável no meio do texto. Assim o nome de um recurso pode ser montado a partir das entradas em vez de escrito à mão em vários lugares.'
          ),
          sl(
            'Funções embutidas',
            'FUNÇÕES são pequenas ferramentas prontas para transformar valores. Exemplos de categorias: texto (upper coloca em maiúsculas, join junta itens de uma lista com um separador), coleções (length conta itens, concat junta listas, lookup busca uma chave em um mapa com um valor padrão se não existir), numéricas (max, min) e de codificação. Funções não têm efeitos colaterais: só calculam um valor a partir de outros. Elas não criam recursos nem acessam a nuvem. O conjunto exato de funções disponíveis depende da ferramenta e da versão: conforme a documentação.'
          ),
          sl(
            'Um avaliador simples em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O código usa o módulo ast para interpretar expressões escritas como texto (ast.parse). O dicionário VARS faz o papel das variáveis do projeto e FUNCOES define cinco funções. A função avaliar percorre a árvore: constante devolve o próprio valor; lista avalia cada elemento; var.nome busca em VARS; colchetes pegam item de lista ou chave de mapa; chamada executa a função com os argumentos já avaliados. Em seguida ele imprime cada expressão, o resultado e o tipo.',
            `import ast

VARS = {"nome": "loja", "ambiente": "prod", "portas": [80, 443], "tags": {"time": "plataforma"}}
FUNCOES = {
    "upper": lambda s: s.upper(),
    "join": lambda sep, itens: sep.join(itens),
    "length": lambda x: len(x),
    "lookup": lambda m, k, padrao: m.get(k, padrao),
    "concat": lambda *listas: [i for l in listas for i in l],
}

def avaliar(no):
    if isinstance(no, ast.Constant):
        return no.value
    if isinstance(no, ast.List):
        return [avaliar(e) for e in no.elts]
    if isinstance(no, ast.Attribute) and no.value.id == "var":
        return VARS[no.attr]
    if isinstance(no, ast.Subscript):
        return avaliar(no.value)[avaliar(no.slice)]
    if isinstance(no, ast.Call):
        return FUNCOES[no.func.id](*[avaliar(a) for a in no.args])
    raise ValueError("expressao nao suportada")

def calcular(texto):
    return avaliar(ast.parse(texto, mode="eval").body)

for expr in ['join("-", [var.nome, var.ambiente])',
             'upper(var.nome)',
             'length(var.portas)',
             'var.portas[1]',
             'lookup(var.tags, "dono", "sem-dono")',
             'concat(var.portas, [8080])']:
    r = calcular(expr)
    print(f"{expr:42} => {r!r}  ({type(r).__name__})")

# Saida real desta execucao (Python 3, biblioteca padrao):
# join("-", [var.nome, var.ambiente])        => 'loja-prod'  (str)
# upper(var.nome)                            => 'LOJA'  (str)
# length(var.portas)                         => 2  (int)
# var.portas[1]                              => 443  (int)
# lookup(var.tags, "dono", "sem-dono")       => 'sem-dono'  (str)
# concat(var.portas, [8080])                 => [80, 443, 8080]  (list)`
          ),
          sl(
            'Conversões e erros comuns',
            'Em geral a ferramenta converte tipos de forma automática quando faz sentido (o número 8080 vira "8080" ao ser colocado dentro de um texto), mas não quando é ambíguo. Erros frequentes: indexar uma lista com um índice que não existe (var.portas[5] em uma lista de 2 itens) causa erro no plano; ler uma chave que não está no mapa sem usar lookup com valor padrão; esquecer que listas começam em zero; comparar texto com número. Boa prática: declarar o type das variáveis (veremos na próxima lição) para que o erro apareça cedo, no plano, e não depois de criar metade da infraestrutura.'
          ),
          sl(
            'Legibilidade acima de esperteza',
            'Expressões encadeadas e funções aninhadas podem virar enigmas. Regra prática: se a expressão precisa de um comentário para ser entendida, extraia partes para valores nomeados (os locals, assunto de uma lição futura) e dê nomes claros. Lembre também de segurança: nunca monte a expressão com um valor secreto dentro de um texto que será impresso em saídas ou registros; o segredo deve vir de variável sensível e não ser exibido. E dados de exemplo são sempre fictícios (loja, plataforma, example.com).'
          )
        ]
      },
      questions: [
        mc('q1', 'Qual é a diferença entre um mapa e um objeto?', [
          'No mapa os valores têm o mesmo tipo; no objeto cada atributo nomeado pode ter um tipo diferente do outro',
          'O mapa guarda itens por posição, como em uma lista, e o objeto guarda itens por chave com nomes',
          'O mapa só aceita números como valores e o objeto só aceita textos como valores',
          'Não há diferença: são dois nomes para a mesma estrutura nas duas linguagens'
        ], 'Mapa: chaves com valores de um único tipo. Objeto: atributos nomeados com tipos livres. Posição é característica da lista, e as demais afirmações são falsas.'),
        mc('q2', 'Dada var.portas = [80, 443], qual é o valor de var.portas[1]?', [
          '443',
          '80, porque a contagem em listas começa em um',
          '2, que é o tamanho da lista inteira',
          'Erro, pois só mapas permitem acesso por índice'
        ], 'Listas começam em zero: o índice 0 é 80 e o índice 1 é 443. Contar a partir de um, confundir com length e achar que índice só vale em mapa são os erros típicos.'),
        mc('q3', 'Com var.nome = "loja" e var.ambiente = "prod", o que a expressão join("-", [var.nome, var.ambiente]) produz?', [
          'O texto "loja-prod"',
          'A lista ["loja", "prod"] sem nenhum separador entre os itens',
          'O texto "loja prod" com um espaço no lugar do hífen',
          'Um mapa com as chaves nome e ambiente'
        ], 'join junta os itens de uma lista em um único texto usando o separador informado, aqui o hífen. Não devolve lista, usa o separador pedido e não cria mapa.'),
        fill('q4', 'Complete com a função que conta quantos itens há em uma lista.', 'portas = [80, 443, 8080]\nquantidade = ___(portas)   # resultado: 3', ['length', 'len'], 'length devolve o número de itens de uma lista, mapa ou texto; em Python o equivalente é len.'),
        mc('q5', 'Você escreveu var.tags["dono"], mas o mapa tags não tem a chave dono, e o plano falhou. Qual correção deixa o código robusto?', [
          'Usar lookup(var.tags, "dono", "sem-dono") para ter um valor padrão',
          'Trocar o mapa por uma lista e acessar o item pelo índice zero, como em outras linguagens',
          'Colocar o valor dono entre aspas duplas e simples ao mesmo tempo',
          'Apagar a chave do código para que a ferramenta deixe de avaliá-la'
        ], 'lookup com valor padrão evita o erro quando a chave pode faltar. Trocar o tipo muda o significado, aspas extras não criam a chave e apagar a referência não resolve a necessidade de ler o valor.'),
        mc('q6', 'O que é interpolação em uma configuração de IaC?', [
          'Inserir o valor de uma expressão no meio de um texto',
          'Converter automaticamente uma lista em um mapa quando os tamanhos coincidem',
          'Executar uma função na nuvem durante o plano para consultar o valor real',
          'Comparar o estado desejado com o estado atual para descobrir diferenças'
        ], 'Interpolação mistura texto fixo e valores calculados. As outras alternativas descrevem conversão de tipo, execução remota e o plano, conceitos diferentes.'),
        mc('q7', 'Uma expressão ficou com cinco funções aninhadas e ninguém entende. Qual é o melhor caminho?', [
          'Dividir em valores nomeados menores, com nomes claros',
          'Acrescentar mais uma função no fim para validar o resultado final',
          'Deixar como está e documentar só no chat, pois funciona',
          'Copiar a expressão para cada recurso que a usa, para ficar visível'
        ], 'Quebrar em partes nomeadas torna a leitura e a revisão possíveis. Mais uma função aumenta a complexidade, conhecimento só no chat se perde e copiar multiplica a manutenção.'),
        fill('q8', 'Complete com o tipo de valor que representa verdadeiro ou falso.', 'ativo = true        # tipo: ___', ['bool', 'booleano', 'boolean'], 'bool (booleano) é o tipo primitivo verdadeiro ou falso, usado em condições e interruptores de recursos opcionais.')
      ]
    },
    {
      id: 'ici-04-variaveis-validacao-e-tipos',
      title: 'Variáveis: validação e tipos',
      goal: 'Declarar entradas tipadas com valores padrão e regras de validação, e tratar variáveis sensíveis sem expor segredos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que tipar e validar entradas',
            'Uma variável é a porta de entrada do seu código: o que entra ali decide o que será criado. Se alguém passar "dois" onde era esperado o número 2, ou 500 servidores onde o limite seguro é 10, o erro só aparece (se aparecer) depois de gastar dinheiro ou abrir uma brecha. Por isso toda variável deve declarar seu TIPO (string, number, bool, list, map, object), uma DESCRIÇÃO para quem vai usá-la e, quando fizer sentido, regras de VALIDAÇÃO. Assim a ferramenta recusa entradas ruins logo no começo, na fase de plano, antes de tocar na infraestrutura real. Esse princípio vale em qualquer ferramenta (falhar cedo e de forma clara).'
          ),
          sl(
            'Valor padrão: obrigatória ou opcional',
            'Uma variável SEM valor padrão é obrigatória: quem usa o projeto precisa informá-la, e a ferramenta reclama se ela faltar. Uma variável COM valor padrão (default) é opcional: se ninguém informar, vale o padrão. Regra de segurança: o padrão deve ser a opção SEGURA e barata (por exemplo, acesso público desligado, criptografia ligada, poucos servidores), porque o padrão é o que acontece quando ninguém pensa no assunto. Variáveis sem padrão sensato (como a região dos dados ou o nome do ambiente) devem ser obrigatórias para forçar uma decisão consciente. HCL ilustrativo, não executado aqui; conforme a documentação da ferramenta na versão em uso.',
            `variable "ambiente" {                 # ilustrativo, nao executado aqui
  type        = string
  description = "Nome do ambiente"
  default     = "dev"

  validation {
    condition     = contains(["dev", "homolog", "prod"], var.ambiente)
    error_message = "Use dev, homolog ou prod."
  }
}`
          ),
          sl(
            'Regras de validação',
            'Uma validação tem uma CONDIÇÃO (expressão que deve dar verdadeiro) e uma MENSAGEM de erro clara. Exemplos úteis: valor dentro de uma lista permitida (ambiente), número dentro de um intervalo (entre 1 e 10 instâncias), texto com formato esperado (nome em minúsculas, faixa de rede válida) e tamanho mínimo (senha com 12 ou mais caracteres, sem nunca repetir o valor na mensagem). A mensagem deve dizer o que corrigir, não revelar segredos. Validação protege contra erro humano, mas NÃO substitui políticas de segurança no pipeline nem permissões mínimas: é uma primeira barreira, não a única.'
          ),
          sl(
            'Variáveis sensíveis',
            'Marcar uma variável como sensível (sensitive) faz a ferramenta esconder o valor nas saídas do plano e do terminal. Isso ajuda, mas tem limites: o valor continua sendo gravado no arquivo de estado (que por isso deve ser cifrado e ter acesso restrito, tema de lição futura) e pode vazar se você o escrever em uma saída sem marcá-la também. Regras: o valor de segredos NUNCA vai no código nem em arquivos de valores versionados; ele chega por variável de ambiente do pipeline ou por consulta a um cofre de segredos, com credenciais temporárias. Para LGPD, em visão geral: dados pessoais não devem aparecer em registros e saídas; isso não substitui orientação jurídica.'
          ),
          sl(
            'Um validador em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O dicionário VARIAVEIS declara três entradas: tipo esperado, padrão (quando existe), função de validação e mensagem. resolver percorre cada variável: usa o valor informado, senão o padrão, senão registra erro de obrigatória; confere o tipo com isinstance e então a regra. mostrar imprime os valores finais, ocultando os marcados como sensíveis. Rode três cenários: entradas boas, entradas inválidas e entradas com tipo errado e senha faltando. Os valores secretos são placeholders fictícios.',
            `VARIAVEIS = {
    "ambiente":  {"tipo": str, "padrao": "dev", "valida": lambda x: x in ("dev", "homolog", "prod"), "msg": "use dev, homolog ou prod"},
    "instancias": {"tipo": int, "padrao": 1, "valida": lambda x: 1 <= x <= 10, "msg": "entre 1 e 10"},
    "senha_banco": {"tipo": str, "sensivel": True, "valida": lambda x: len(x) >= 12, "msg": "minimo de 12 caracteres"},
}

def resolver(entradas):
    final, erros = {}, []
    for nome, regra in VARIAVEIS.items():
        if nome in entradas:
            valor = entradas[nome]
        elif "padrao" in regra:
            valor = regra["padrao"]
        else:
            erros.append(f"{nome}: obrigatoria e nao informada")
            continue
        if not isinstance(valor, regra["tipo"]):
            erros.append(f"{nome}: tipo esperado {regra['tipo'].__name__}")
        elif not regra["valida"](valor):
            erros.append(f"{nome}: {regra['msg']}")
        final[nome] = valor
    return final, erros

def mostrar(final):
    for nome, valor in final.items():
        oculto = VARIAVEIS[nome].get("sensivel")
        print(" ", nome, "=", "(sensivel)" if oculto else valor)

for entradas in [{"senha_banco": "<SEGREDO-FICTICIO-1>"},
                 {"ambiente": "producao", "instancias": 50, "senha_banco": "curta"},
                 {"instancias": "dois"}]:
    final, erros = resolver(entradas)
    print("entradas:", sorted(entradas))
    if erros:
        print("  ERROS:", erros)
    else:
        mostrar(final)

# Saida real desta execucao (Python 3, biblioteca padrao):
# entradas: ['senha_banco']
#   ambiente = dev
#   instancias = 1
#   senha_banco = (sensivel)
# entradas: ['ambiente', 'instancias', 'senha_banco']
#   ERROS: ['ambiente: use dev, homolog ou prod', 'instancias: entre 1 e 10', 'senha_banco: minimo de 12 caracteres']
# entradas: ['instancias']
#   ERROS: ['instancias: tipo esperado int', 'senha_banco: obrigatoria e nao informada']`
          ),
          sl(
            'Erros comuns',
            'Erros que aparecem na vida real: variável sem tipo (qualquer coisa passa); valor padrão perigoso, como um acesso público ou uma lista de origens 0.0.0.0/0 (aberto ao mundo) como padrão; senha com padrão escrito no código; mensagem de validação que imprime o valor secreto; confiar só na validação sem revisão do plano. Correção geral: tipo e descrição em toda variável, padrão seguro, validação para limites e formatos, sensível nos segredos e plano revisado por outra pessoa. Quando uma variável cresce demais, agrupe valores relacionados em um objeto tipado.'
          )
        ]
      },
      questions: [
        mc('q1', 'Uma variável foi declarada sem valor padrão. O que acontece se ninguém informar o valor?', [
          'A ferramenta reclama, pois a variável é obrigatória',
          'Vale o valor zero ou texto vazio, conforme o tipo declarado',
          'A variável é ignorada e o recurso que a usa é criado com atributos em branco',
          'O valor é copiado de outro ambiente que já tenha sido aplicado'
        ], 'Sem default, a variável é obrigatória e a ferramenta exige o valor. Não há valor implícito, ignorar a variável ou copiar de outro ambiente.'),
        mc('q2', 'Qual deve ser o valor padrão de uma variável que liga ou desliga o acesso público de um armazenamento?', [
          'Falso (desligado), a opção segura',
          'Verdadeiro (ligado), para facilitar os testes de quem usa o módulo',
          'Nenhum padrão, porque booleanos não aceitam valores padrão em variáveis',
          'Verdadeiro em dev e falso em prod, definido diretamente no código do recurso'
        ], 'O padrão é o que ocorre quando ninguém decide; deve ser a opção segura (público desligado). Booleanos aceitam default, e a diferença entre ambientes é fornecida por valores, não escrita dentro do recurso.'),
        mc('q3', 'Qual validação é mais adequada para a variável instancias, cujo limite seguro é 10?', [
          'Condição que exige valor entre 1 e 10, com mensagem clara dizendo o intervalo',
          'Condição que aceita qualquer número positivo, pois o limite é problema da nuvem',
          'Nenhuma validação, porque quem aplica o código já sabe o limite do projeto de cor',
          'Condição que testa se o valor é texto, já que a ferramenta converte para número depois'
        ], 'Validar o intervalo impede custos e riscos antes do plano. Deixar qualquer positivo ou nada transfere o erro para depois, e exigir texto contradiz a variável numérica.'),
        fill('q4', 'Complete com o atributo que impede o valor de aparecer nas saídas e no terminal.', 'variable "senha_banco" {\n  type      = string\n  ___ = true   # esconde o valor nas saidas\n}', ['sensitive', 'sensivel'], 'sensitive marca o valor como sensível, escondendo-o nas saídas. Ele ainda vai para o arquivo de estado, que precisa de proteção própria.'),
        mc('q5', 'Uma variável está marcada como sensível. Isso garante que o segredo não está em lugar nenhum fora do cofre?', [
          'Não: o valor continua guardado no estado, que precisa de criptografia e de acesso restrito a poucas pessoas',
          'Sim, pois a marcação criptografa o valor nos arquivos gerados pela ferramenta',
          'Sim, desde que a saída também seja marcada, porque o estado guarda só nomes de recursos',
          'Não, mas o problema só existe quando o código é executado em um computador pessoal'
        ], 'A marcação só oculta a exibição; o estado ainda contém o valor, por isso cifragem e acesso mínimo ao estado são necessários. Não há criptografia automática, o estado guarda valores e o risco existe em qualquer lugar de execução.'),
        mc('q6', 'Qual mensagem de erro de validação é a mais adequada para uma senha curta?', [
          'A senha deve ter no mínimo 12 caracteres',
          'A senha informada, <SEGREDO>, é curta demais; use mais caracteres',
          'Senha inválida',
          'Falhou: confira o arquivo de valores do ambiente de produção inteiro'
        ], 'A boa mensagem diz o que corrigir sem repetir o valor. Repetir o segredo vaza informação, e mensagens vagas ou genéricas não orientam a correção.'),
        mc('q7', 'Um time deixou como padrão da variável origens_permitidas a faixa 0.0.0.0/0 (aberta ao mundo). Como corrigir?', [
          'Trocar o padrão por uma faixa interna conhecida ou exigir a variável sem padrão',
          'Manter o padrão e confiar que o firewall da nuvem bloqueia o excesso de qualquer forma',
          'Colocar a faixa em maiúsculas para que a ferramenta ignore o valor padrão',
          'Marcar a variável como sensível para que ninguém veja que está aberta'
        ], 'O padrão deve ser restritivo ou a variável deve ser obrigatória para forçar uma escolha consciente. Confiar em outra camada, mudar a caixa do texto ou ocultar o valor não corrige o problema.'),
        fill('q8', 'Complete com o nome do atributo da variável que define o tipo de valor aceito (string, number, bool...).', 'variable "regiao" {\n  ___ = string\n}', ['type', 'tipo'], 'type declara o tipo esperado e faz a ferramenta recusar valores incompatíveis já no plano.')
      ]
    },
    {
      id: 'ici-05-locals-outputs-e-data-sources',
      title: 'Locals, outputs e data sources',
      goal: 'Usar valores locais para evitar repetição, publicar saídas com cuidado e consultar recursos existentes sem passar a gerenciá-los.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Locals: nomes para valores calculados',
            'Um LOCAL (bloco locals) dá um nome a um valor calculado dentro do projeto, para usá-lo em vários lugares sem repetir a expressão. Diferença para uma variável: a variable é uma ENTRADA (vem de fora e pode ser trocada por quem usa); o local é um VALOR INTERNO, não pode ser alterado de fora. Exemplo típico: um prefixo de nomes composto de projeto e ambiente, e um conjunto padrão de etiquetas (tags) como time e ambiente, aplicado a todos os recursos para facilitar custo e auditoria. Erro comum: criar locals para tudo, deixando o código difícil de seguir; use quando um valor se repete ou quando dar nome explica a intenção. HCL ilustrativo, não executado aqui; conforme a documentação da ferramenta na versão em uso.',
            `locals {                              # ilustrativo, nao executado aqui
  prefixo = "app-prod"
  tags    = { time = "plataforma", ambiente = "prod" }
}

resource "exemplo_servidor" "web" {
  nome = "web"
  tags = local.tags
}`
          ),
          sl(
            'Outputs: o que o projeto publica',
            'Um OUTPUT expõe um valor ao final da aplicação: aparece no terminal e pode ser lido por outros projetos ou módulos. Use para o que outras partes realmente precisam: o identificador de uma rede que outra equipe vai usar, o endereço de um serviço. Cuidados: (1) saída não é depósito de dados: quanto menos, melhor; (2) se o valor é sensível (senha, token), marque o output como sensível, mas lembre que ele continua no estado; (3) não publique dados pessoais. Cada output deve ter uma descrição. Em módulos, o output é a única forma de o chamador ver algo de dentro do módulo, o que veremos na lição de módulos.'
          ),
          sl(
            'Data sources: consultar sem gerenciar',
            'Um DATA SOURCE (bloco data) LÊ informação de algo que já existe e que este projeto não criou: uma rede compartilhada criada por outro time, a lista de zonas disponíveis, uma imagem base. A diferença central em relação ao resource: o resource cria e passa a GERENCIAR (pode alterar e destruir); o data apenas consulta, e destruir o seu projeto NÃO apaga o que ele leu. Dois usos clássicos: evitar escrever identificadores fixos no código (que mudam entre ambientes) e ligar o seu projeto a recursos de outro time sem assumir a responsabilidade por eles. Risco: se o recurso consultado sumir ou mudar, o plano pode falhar ou mudar; combine acordos entre equipes.',
            `data "exemplo_rede" "compartilhada" {   # ilustrativo, nao executado aqui
  nome = "rede-compartilhada"
}

resource "exemplo_servidor" "web" {
  rede_id = data.exemplo_rede.compartilhada.id
}`
          ),
          sl(
            'Simulando resource, data, locals e output',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O dicionário nuvem representa o que existe de verdade; estado representa o que este projeto gerencia. data_rede apenas copia os dados da rede (leitura). recurso_servidor cria o servidor e o registra no estado (gerenciamento). locals guarda o prefixo usado no nome. Ao final, simulamos a destruição: apagamos só o que está no estado, e a rede compartilhada continua existindo, exatamente porque foi apenas lida.',
            `# "nuvem" ficticia: a rede foi criada por outro time e NAO e gerenciada por este projeto
nuvem = {"rede-compartilhada": {"id": "net-001", "cidr": "10.0.0.0/16"}}
estado = {}

def data_rede(nome):                      # data source: so LE
    return dict(nuvem[nome])

def recurso_servidor(nome, rede_id):      # resource: cria e passa a gerenciar
    nuvem[nome] = {"id": "srv-" + nome, "rede": rede_id}
    estado[nome] = nuvem[nome]

rede = data_rede("rede-compartilhada")
locais = {"prefixo": "app-prod", "tags": {"time": "plataforma", "ambiente": "prod"}}
recurso_servidor(locais["prefixo"] + "-web", rede["id"])

print("estado (gerenciado):", list(estado))
print("nuvem (existe):     ", list(nuvem))
saidas = {"servidor_id": estado["app-prod-web"]["id"], "rede_cidr": rede["cidr"]}
print("saidas:", saidas)
for n in list(estado):                      # destruir tudo o que o projeto gerencia
    del nuvem[n]
estado.clear()
print("apos destruir, a rede continua:", "rede-compartilhada" in nuvem)

# Saida real desta execucao (Python 3, biblioteca padrao):
# estado (gerenciado): ['app-prod-web']
# nuvem (existe):      ['rede-compartilhada', 'app-prod-web']
# saidas: {'servidor_id': 'srv-app-prod-web', 'rede_cidr': '10.0.0.0/16'}
# apos destruir, a rede continua: True`
          ),
          sl(
            'Segurança e boas práticas',
            'Data sources executam leituras com as credenciais do pipeline: dê permissão de LEITURA apenas ao necessário (privilégio mínimo). Evite que um data source leia segredos para colocá-los em outputs; segredos vêm de cofre e têm acesso controlado. Padronize etiquetas em locals (inclusive dono do recurso e ambiente): isso apoia a auditoria e o controle de custos. Para LGPD em visão geral: etiquetas podem indicar classificação dos dados (por exemplo, contém dados pessoais) e região, ajudando a rastrear onde estão, sem substituir orientação jurídica. Não coloque dados pessoais nas etiquetas.'
          ),
          sl(
            'Resumo comparativo',
            'variable: entrada vinda de fora. local: valor interno calculado, com nome. resource: cria e gerencia. data: lê o que já existe, sem gerenciar. output: publica um valor ao final ou para outros projetos. Pergunta de ouro antes de escolher: este projeto é DONO do recurso? Se sim, resource; se não, data. Usar resource para algo que outra equipe gerencia gera disputa e pode destruir o que não era seu; usar data para algo que o projeto deveria controlar deixa o recurso fora do código e sujeito a deriva.'
          )
        ]
      },
      questions: [
        mc('q1', 'Qual é a diferença entre um local e uma variável?', [
          'O local é um valor interno calculado no projeto; a variável é uma entrada que vem de fora',
          'O local pode ser trocado por quem usa o projeto; a variável é fixa e interna',
          'O local só aceita números; a variável aceita qualquer tipo de valor',
          'O local é gravado no arquivo de estado; a variável nunca aparece nele'
        ], 'Local é um nome para um valor calculado dentro do projeto; variável é a entrada externa. Quem troca valores de fora é a variável, o tipo não distingue os dois e nenhum deles é definido por aparecer ou não no estado.'),
        mc('q2', 'Uma equipe de redes criou a rede compartilhada. Seu projeto só precisa do identificador dela. Qual bloco usar?', [
          'data, para ler a rede sem assumir a gerência dela',
          'resource, copiando as configurações da rede para recriá-la no seu projeto',
          'output, declarando o identificador da rede para o projeto de redes',
          'locals, com o identificador digitado à mão e anotado em comentário'
        ], 'data consulta o que já existe sem gerenciar. Um resource criaria ou disputaria algo que não é seu, output não lê recursos e identificador digitado à mão fica desatualizado entre ambientes.'),
        mc('q3', 'O que acontece com a rede lida por um data source quando você destrói o seu projeto?', [
          'Nada: ela continua existindo, pois o projeto apenas a consultou',
          'Ela é destruída também, pois o projeto a usava como dependência de outros recursos',
          'Ela é movida para uma cópia de segurança antes da exclusão',
          'Ela é destruída se estiver sem outros recursos ligados a ela'
        ], 'Data source não gerencia o que lê; destruir o projeto só remove o que está no estado como resource. Dependência de leitura não cria posse.'),
        fill('q4', 'Complete com o bloco que dá nome a valores calculados internos e evita repetir a mesma expressão.', '___ {\n  prefixo = "app-prod"\n}', ['locals', 'local'], 'locals define valores internos nomeados, que o código usa como local.prefixo.'),
        mc('q5', 'Um output "senha_banco" foi marcado como sensível. Quem tem acesso de leitura ao arquivo de estado ainda consegue ver o valor?', [
          'Sim, porque o estado guarda o valor e por isso precisa ser protegido',
          'Não, pois a marcação sensível apaga o valor dos arquivos da ferramenta',
          'Não, pois valores de output não são gravados no estado em nenhuma situação',
          'Sim, mas depende de o arquivo de estado estar dentro do repositório Git do projeto'
        ], 'Sensível oculta a exibição no terminal, mas o estado contém o valor; por isso o estado deve ser cifrado e restrito. O local do arquivo agrava o risco, não define se ele existe.'),
        mc('q6', 'Qual destes valores é um bom candidato a output?', [
          'O identificador da rede criada, que outro projeto precisa consultar para se conectar a ela',
          'Uma senha de administrador para facilitar a consulta por toda a equipe',
          'O nome completo e o e-mail das pessoas que operam o sistema',
          'O conteúdo inteiro do arquivo de estado, para auditoria rápida'
        ], 'Saídas devem expor o mínimo que outras partes precisam, como identificadores. Senhas, dados pessoais e o estado inteiro não devem ser publicados como saída.'),
        mc('q7', 'O que o conjunto local.tags (time, ambiente) aplicado a todos os recursos ajuda a fazer?', [
          'Rastrear dono, ambiente e custo dos recursos, o que apoia a auditoria e o controle de gastos',
          'Criptografar os recursos automaticamente no provedor de nuvem',
          'Impedir que alguém destrua os recursos sem aprovação do time dono',
          'Acelerar o plano porque o provedor ignora etiquetas repetidas'
        ], 'Etiquetas padronizadas facilitam encontrar donos e custos e auditar. Elas não criptografam, não protegem contra exclusão (isso é outro recurso) nem aceleram o plano.'),
        fill('q8', 'Complete com o bloco que apenas LÊ um recurso existente, sem gerenciá-lo.', '___ "exemplo_rede" "compartilhada" {\n  nome = "rede-compartilhada"\n}', ['data'], 'data é o bloco de consulta: lê o que existe sem criar, alterar ou destruir.')
      ]
    },
    {
      id: 'ici-06-count-for-each-e-iteracao',
      title: 'count, for_each e iteração',
      goal: 'Criar vários recursos a partir de uma lista ou mapa e entender por que chaves estáveis são mais seguras que índices.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Criar vários recursos de uma vez',
            'Muitas vezes você precisa de VÁRIOS recursos parecidos: três servidores, um armazenamento por equipe, uma regra por porta. Copiar e colar o bloco várias vezes é frágil. As ferramentas de IaC oferecem iteração dentro do próprio bloco resource. Dois mecanismos clássicos (nomes do Terraform/OpenTofu; outras ferramentas têm equivalentes): count, que repete o bloco N vezes e identifica cada cópia por um ÍNDICE numérico (0, 1, 2); e for_each, que cria uma cópia para cada item de um mapa ou conjunto e identifica cada cópia por uma CHAVE (um nome). No estado, cada cópia é um recurso separado, com endereço como exemplo_servidor.web[1] (índice) ou exemplo_servidor.web["api"] (chave).',
            `resource "exemplo_servidor" "web" {      # ilustrativo, nao executado aqui
  count = 3
  nome  = "web-1"        # indice: count.index
}

resource "exemplo_servidor" "app" {
  for_each = toset(["api", "web", "worker"])
  nome     = each.key    # chave estavel
}`
          ),
          sl(
            'O problema dos índices',
            'Com count, a identidade de cada recurso é a POSIÇÃO. Suponha uma lista ["api", "web", "worker"] criando servidor[0]=api, servidor[1]=web, servidor[2]=worker. Se você remover "web" da lista, os itens seguintes mudam de posição: worker passa a ser o índice 1. Para a ferramenta, servidor[1] (que era web) agora deve se chamar worker: ela planeja ALTERAR servidor[1] e DESTRUIR servidor[2]. O recurso que você queria apagar sobrevive, e o que você queria manter é destruído ou substituído. Em produção isso significa derrubar o servidor errado. Regra: count serve para repetir coisas idênticas ou ligar/desligar um recurso (0 ou 1); para itens com identidade própria, prefira chaves.'
          ),
          sl(
            'Chaves estáveis com for_each',
            'Com for_each, a identidade é a CHAVE (o nome). Remover "web" do conjunto remove só servidor["web"]; api e worker mantêm seus endereços e o plano não toca neles. É por isso que, para coleções de recursos com identidade (equipes, ambientes, serviços), a recomendação é for_each com chaves significativas e estáveis. Cuidados: as chaves precisam ser conhecidas já no plano (não podem depender de valores só conhecidos após aplicar); renomear uma chave equivale a destruir e criar, a menos que você mapeie o endereço antigo para o novo (assunto de uma lição de refatoração). Conforme a documentação da ferramenta na versão em uso.'
          ),
          sl(
            'Simulando o efeito de remover um item',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. plano compara dois dicionários (atual e desejado) e lista o que criar, alterar e destruir. com_count monta endereços por posição (servidor[0], servidor[1]...) e com_for_each por nome. A lista tinha api, web, worker; removemos web. Compare os dois planos: com count o plano altera servidor[1] e destrói servidor[2]; com for_each só destrói servidor["web"].',
            `def plano(atual, desejado):
    c = [k for k in desejado if k not in atual]
    d = [k for k in atual if k not in desejado]
    u = [k for k in desejado if k in atual and atual[k] != desejado[k]]
    return {"criar": c, "alterar": u, "destruir": d}

def com_count(nomes):
    return {f"servidor[{i}]": n for i, n in enumerate(nomes)}

def com_for_each(nomes):
    return {f'servidor["{n}"]': n for n in nomes}

antes = ["api", "web", "worker"]
depois = ["api", "worker"]        # removemos "web" da lista

for rotulo, f in [("count", com_count), ("for_each", com_for_each)]:
    print(rotulo, "->", plano(f(antes), f(depois)))

# Saida real desta execucao (Python 3, biblioteca padrao):
# count -> {'criar': [], 'alterar': ['servidor[1]'], 'destruir': ['servidor[2]']}
# for_each -> {'criar': [], 'alterar': [], 'destruir': ['servidor["web"]']}`
          ),
          sl(
            'Como ler o resultado',
            'Na saída: com count, o plano diz que servidor[1] muda (de "web" para "worker") e servidor[2] é destruído, ou seja, o servidor worker original some e o web é reaproveitado como worker. Com for_each, o único item destruído é "web", exatamente o que foi removido da lista. Em infraestrutura real, "alterar" pode significar recriar (por exemplo, trocar o nome de um servidor em algumas plataformas), com possível perda de dados. Por isso, SEMPRE leia o plano antes de aplicar e desconfie quando ele mexer em recursos que você não tocou no código.'
          ),
          sl(
            'Escolhendo e boas práticas',
            'Escolha: um recurso opcional (existe ou não): count com 0 ou 1. Várias cópias idênticas e intercambiáveis: count. Itens com nome, dono ou configuração própria: for_each com mapa ou conjunto de chaves estáveis. Evite derivar chaves de valores aleatórios ou de posições. Segurança: ao iterar sobre contas, equipes ou ambientes, cada item deve receber permissões mínimas e proteção contra exclusão nos recursos críticos; revise o plano para confirmar que nenhum recurso crítico aparece como destruído sem intenção. Dados de exemplo são fictícios (api, web, worker).'
          )
        ]
      },
      questions: [
        mc('q1', 'Como count identifica cada cópia de um recurso?', [
          'Por um índice numérico, a posição na lista',
          'Por uma chave com o nome do item, como servidor["api"]',
          'Por um identificador aleatório gerado a cada plano',
          'Pelo nome do arquivo em que o bloco foi declarado'
        ], 'count usa índices (0, 1, 2...). Chave nomeada é de for_each; não há identificador aleatório por plano nem relação com nome de arquivo.'),
        mc('q2', 'Uma lista ["api", "web", "worker"] cria servidores com count. Você remove "web" da lista. O que o plano tende a fazer?', [
          'Alterar o item de índice 1 e destruir o de índice 2, porque os itens seguintes mudam de posição na lista',
          'Destruir só o item "web" e manter api e worker exatamente como estavam, sem tocar neles',
          'Recriar os três servidores do zero, porque a lista mudou de tamanho',
          'Nada, pois remover da lista não altera os recursos que já existem'
        ], 'Com count a identidade é a posição: worker sobe para o índice 1 e o índice 2 deixa de existir. Isolar só web é o comportamento de for_each; recriar tudo e não fazer nada não descrevem o que acontece.'),
        mc('q3', 'Qual caso favorece for_each em vez de count?', [
          'Um servidor por equipe, cada uma com nome e configuração próprios',
          'Cinco servidores totalmente idênticos e intercambiáveis entre si, sem nome próprio',
          'Um recurso de logs que existe em prod e não existe em dev',
          'Um único recurso que não será repetido nem removido ao longo do projeto'
        ], 'Itens com identidade própria pedem chaves estáveis. Cópias idênticas ou recurso opcional se resolvem bem com count, e um recurso único não precisa de iteração.'),
        fill('q4', 'Complete com o mecanismo que cria uma cópia por item de um mapa, identificando cada cópia por uma chave.', 'resource "exemplo_servidor" "app" {\n  ___ = toset(["api", "web"])\n}', ['for_each'], 'for_each itera sobre um mapa ou conjunto e usa a chave como identidade de cada cópia.'),
        mc('q5', 'Por que é arriscado ler o plano de forma superficial quando há count e a lista mudou?', [
          'O plano pode alterar ou destruir recursos que você não tocou, por causa do deslocamento de índices',
          'O plano deixa de mostrar os recursos criados e mostra só os destruídos, o que atrapalha a conferência dos números',
          'A ferramenta oculta os índices e só exibe os totais de recursos por tipo',
          'O plano é refeito automaticamente na aplicação, ignorando o que você leu'
        ], 'O deslocamento de índices pode gerar alterações e destruições em itens que você não mexeu; a leitura atenta do plano é a defesa. As demais alternativas descrevem comportamentos que não existem.'),
        mc('q6', 'Qual é a forma típica de criar um recurso opcional, que existe em prod e não em dev?', [
          'count com valor 1 ou 0 conforme uma variável booleana',
          'for_each com chaves aleatórias geradas a cada execução',
          'Dois projetos copiados, cada um com o recurso escrito à mão',
          'Apagar o recurso do código em dev e restaurá-lo no commit seguinte'
        ], 'count de 0 ou 1 liga e desliga o recurso a partir de uma variável. Chaves aleatórias, projetos duplicados e editar o código a cada vez não são práticas confiáveis.'),
        mc('q7', 'Você renomeia a chave "web" para "site" em um for_each, sem nenhum mapeamento. O que o plano mostra?', [
          'Destruir servidor["web"] e criar servidor["site"], pois a identidade mudou',
          'Uma alteração de rótulo no estado, sem tocar no servidor existente nem recriá-lo',
          'Nenhuma mudança, pois chaves não participam do plano',
          'Erro de sintaxe, porque as chaves não podem ser renomeadas'
        ], 'A chave é a identidade: mudá-la parece remoção e criação. Existe mapeamento para renomear sem destruir (assunto de lição futura). Não é erro nem mudança invisível.'),
        fill('q8', 'Complete: ao usar count, o índice do primeiro item é ___.', 'servidor[___]   # primeiro item criado por count', ['0', 'zero'], 'A contagem de índices começa em zero: servidor[0], servidor[1] e assim por diante.')
      ]
    },
    {
      id: 'ici-07-condicionais-e-blocos-dinamicos',
      title: 'Condicionais e blocos dinâmicos',
      goal: 'Criar recursos opcionais com condições, gerar blocos repetidos a partir de listas e saber quando simplificar em vez de ser esperto.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Recurso opcional com condicional',
            'Às vezes um recurso só deve existir em certos casos: o armazenamento de registros de acesso só em produção, um balanceador só se a variável pedir. A forma mais comum é combinar uma expressão condicional com count. A expressão condicional tem a forma condicao ? valor_se_verdadeiro : valor_se_falso. Com count = var.logs_ligados ? 1 : 0, o recurso é criado uma vez quando a variável é verdadeira e nenhuma vez quando é falsa. Referenciar um recurso que pode não existir exige cuidado: o código precisa lidar com a lista vazia (conforme a documentação da ferramenta na versão em uso). HCL ilustrativo, não executado aqui.',
            `variable "logs_ligados" {                 # ilustrativo, nao executado aqui
  type    = bool
  default = true      # seguro por padrao: registros ligados
}

resource "exemplo_armazenamento" "logs" {
  count = var.logs_ligados ? 1 : 0
  nome  = "loja-logs"
}`
          ),
          sl(
            'Blocos dinâmicos',
            'Alguns recursos têm BLOCOS ANINHADOS repetidos: um firewall com várias regras de entrada (cada uma com porta e origem), um servidor com vários discos. Escrever cada bloco à mão funciona para dois ou três; para uma quantidade variável usa-se um BLOCO DINÂMICO (dynamic em HCL): ele gera um bloco interno para cada item de uma lista ou mapa. O efeito é o mesmo de um laço for que monta uma regra por item. Vantagem: a lista de regras vira dado (uma variável), revisável em um lugar. Desvantagem: o código fica mais abstrato e difícil de ler. Regra prática: use bloco dinâmico quando a quantidade realmente varia; para itens fixos e poucos, escreva os blocos explícitos.',
            `resource "exemplo_firewall" "web" {       # ilustrativo, nao executado aqui
  dynamic "entrada" {
    for_each = var.entradas
    content {
      porta  = entrada.value.porta
      origem = entrada.value.origem
    }
  }
}`
          ),
          sl(
            'Simulação em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. A função montar recebe a configuração de um ambiente e devolve os recursos. O bucket sempre existe e é criptografado (segurança por padrão). O bucket_logs só entra se logs_ligados for verdadeiro (condicional). As regras de firewall são geradas por uma compreensão de lista: uma regra por item de entradas (bloco dinâmico). Os endereços 198.51.100.0/24 e 10.x são faixas de documentação e de rede privada usadas só como exemplo.',
            `def montar(config):
    recursos = {}
    recursos["bucket"] = {"nome": config["nome"], "criptografado": True}
    # condicional: recurso opcional (count = 1 ou 0)
    if config.get("logs_ligados"):
        recursos["bucket_logs"] = {"nome": config["nome"] + "-logs"}
    # bloco dinamico: uma regra por item da lista
    regras = [{"porta": p, "origem": o} for p, o in config.get("entradas", [])]
    recursos["firewall"] = {"regras": regras}
    return recursos

dev = {"nome": "loja-dev", "logs_ligados": False, "entradas": [(443, "10.0.0.0/8")]}
prod = {"nome": "loja-prod", "logs_ligados": True, "entradas": [(443, "198.51.100.0/24"), (22, "10.1.0.0/16")]}

for nome, cfg in [("dev", dev), ("prod", prod)]:
    r = montar(cfg)
    print(nome, "->", sorted(r), "| regras:", len(r["firewall"]["regras"]))
print(montar(prod)["firewall"])

# Saida real desta execucao (Python 3, biblioteca padrao):
# dev -> ['bucket', 'firewall'] | regras: 1
# prod -> ['bucket', 'bucket_logs', 'firewall'] | regras: 2
# {'regras': [{'porta': 443, 'origem': '198.51.100.0/24'}, {'porta': 22, 'origem': '10.1.0.0/16'}]}`
          ),
          sl(
            'Quando simplificar',
            'Condicionais e blocos dinâmicos são poderosos e fáceis de abusar. Sinais de que o código ficou esperto demais: condições aninhadas, recursos que existem por regras difíceis de explicar, muitos "se" que escondem diferenças reais entre ambientes. Alternativas mais simples: separar o recurso em outro módulo ou projeto, usar variáveis explícitas (um booleano por funcionalidade), ou aceitar alguma repetição visível em vez de abstração obscura. Lembre: quem revisa o plano precisa entender por que cada recurso existe. Código legível é também mais seguro, porque erros se escondem na complexidade.'
          ),
          sl(
            'Segurança: padrões e exceções explícitas',
            'Condicionais ligadas à segurança merecem atenção redobrada. Um interruptor que desliga a criptografia, os registros ou a proteção contra exclusão em certos ambientes é um risco: o padrão deve manter tudo ligado e qualquer exceção deve ser explícita, justificada e revisada por outra pessoa. Evite regras de firewall abertas ao mundo geradas a partir de listas sem validação: valide a lista (por exemplo, rejeitar 0.0.0.0/0 para portas administrativas, como 22) na variável. Exemplo inseguro: aceitar qualquer origem na lista. Correção: validar o formato e restringir a faixas conhecidas.'
          ),
          sl(
            'Resumo',
            'Recurso opcional: count com condicional (1 ou 0), com variável booleana de padrão seguro. Blocos repetidos de tamanho variável: bloco dinâmico sobre uma lista ou mapa tipado. Teste mental: se alguém novo no time não consegue explicar por que o recurso existe lendo 30 segundos de código, simplifique. E sempre leia o plano: em dev o recurso opcional deve aparecer como ausente e em prod como criado, exatamente como planejado.'
          )
        ]
      },
      questions: [
        mc('q1', 'Qual expressão cria um recurso uma vez quando var.ativo é verdadeira e nenhuma vez quando é falsa?', [
          'count = var.ativo ? 1 : 0',
          'for_each = var.ativo, porque o conjunto vazio cria um item por padrão',
          'count = var.ativo + var.ativo, que dobra a contagem quando verdadeira',
          'dynamic = var.ativo, o que liga o bloco aninhado nos dois casos'
        ], 'O condicional com count entrega 1 ou 0. As demais não representam o padrão: for_each com valor booleano não é o uso correto, somar um booleano não é aritmética aceita e dynamic é para blocos internos.'),
        mc('q2', 'Para que serve um bloco dinâmico?', [
          'Gerar blocos aninhados repetidos a partir de uma lista ou mapa',
          'Alterar o provider usado por um recurso enquanto o plano é executado',
          'Criar várias cópias de um recurso inteiro, cada uma com seu endereço',
          'Esconder valores sensíveis das saídas do terminal'
        ], 'O dynamic repete blocos DENTRO de um recurso (como regras de firewall). Criar cópias de recursos é count ou for_each, e esconder valores é sensitive.'),
        mc('q3', 'Um time quer um firewall com 3 regras fixas que nunca mudam. Qual abordagem é adequada?', [
          'Escrever as três regras explicitamente, mais legível que um bloco dinâmico',
          'Usar bloco dinâmico com laço duplo para cobrir também regras futuras que ainda não existem',
          'Criar um projeto separado para cada regra e depois unir os estados',
          'Gerar as regras com sorteio para que cada ambiente tenha um conjunto diferente'
        ], 'Para poucos itens fixos, blocos explícitos são mais claros. Abstração para necessidades futuras, projetos por regra e sorteio só aumentam complexidade ou risco.'),
        fill('q4', 'Complete com o nome do bloco que gera blocos internos repetidos em HCL.', '___ "entrada" {\n  for_each = var.entradas\n}', ['dynamic', 'dinamico'], 'dynamic gera um bloco aninhado para cada item da coleção informada em for_each.'),
        mc('q5', 'Uma variável opcional desliga a criptografia de um armazenamento em dev para economizar. Qual é a melhor postura?', [
          'Criptografia ligada por padrão, com exceção explícita, justificada e revisada por outra pessoa',
          'Aceitar o interruptor, pois dev não tem dados reais e ninguém verá a diferença',
          'Desligar a criptografia nos ambientes de teste para manter o código igual',
          'Ligar a criptografia só em prod, sem nenhuma revisão do plano dos demais ambientes'
        ], 'Segurança por padrão: tudo ligado, exceções conscientes e revisadas. Desligar sem controle abre caminho para o mesmo código chegar a produção; manter ambientes iguais não exige desligar a proteção.'),
        mc('q6', 'O que fazer quando as condições ficam aninhadas e ninguém consegue explicar por que um recurso existe?', [
          'Simplificar: usar variáveis explícitas, separar em módulos ou aceitar alguma repetição visível',
          'Adicionar mais condições aninhadas para cobrir os casos imaginados pelo time',
          'Deixar um comentário no trecho pedindo que ninguém mexa até que alguém entenda',
          'Mover a lógica para um script manual fora do repositório'
        ], 'Complexidade escondida gera erros; simplificar torna a revisão possível. Mais condições, aviso de não mexer e script fora do repositório pioram rastreabilidade.'),
        mc('q7', 'Uma lista de origens permitidas alimenta as regras do firewall. O que a variável deve validar?', [
          'Formato das faixas e recusa de aberturas amplas, como 0.0.0.0/0, em portas administrativas',
          'Que a lista não esteja vazia, pois o conteúdo de cada faixa é responsabilidade do pipeline',
          'Que os itens tenham o mesmo tamanho, como texto, para facilitar a leitura',
          'Nada, pois o firewall da nuvem já recusa valores perigosos por conta própria'
        ], 'Validar o conteúdo impede abrir portas ao mundo por engano. Checar só vazio ou tamanho não protege, e não se deve presumir que a plataforma corrija entradas inseguras.'),
        fill('q8', 'Complete: a expressão condicional tem a forma condicao ___ valor_a : valor_b.', 'count = var.ativo ___ 1 : 0', ['?'], 'O operador ? separa a condição do valor usado quando ela é verdadeira; os dois-pontos separam o valor usado quando é falsa.')
      ]
    },
    {
      id: 'ici-08-modulos-reutilizaveis',
      title: 'Módulos reutilizáveis',
      goal: 'Entender um módulo como uma função de infraestrutura: entradas, saídas, interface mínima e valores padrão seguros.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um módulo',
            'Um MÓDULO é um conjunto de recursos empacotado para ser reutilizado, com entradas (variáveis) e saídas (outputs) bem definidas. Pense em uma FUNÇÃO de programação: você a chama com argumentos e recebe um resultado, sem precisar saber como ela é feita por dentro. Exemplo: um módulo "rede" que, dado um nome e uma faixa de endereços, cria a rede, as sub-redes e o firewall básico, e devolve o identificador da rede. Em vez de copiar 80 linhas para cada projeto, cada projeto chama o módulo. Ganhos: menos repetição, padrões de segurança aplicados de forma uniforme e correção em um só lugar. Todo projeto já é um módulo (o módulo raiz); um módulo filho é chamado por outro com o bloco module. HCL ilustrativo, não executado aqui; conforme a documentação da ferramenta na versão em uso.',
            `module "rede_app" {                       # ilustrativo, nao executado aqui
  source = "./modulos/rede"
  nome   = "app"
  cidr   = "10.1.0.0/16"
  # publica fica no valor padrao (false)
}

output "rede_id" {
  value = module.rede_app.rede_id
}`
          ),
          sl(
            'A interface do módulo',
            'A INTERFACE de um módulo é tudo o que quem o usa enxerga: suas variáveis de entrada e seus outputs. O que está dentro (os recursos) é detalhe interno; quem chama só lê o que o módulo decide publicar como saída. Boa interface é MÍNIMA: poucas entradas, nomes claros, tipos declarados, validação e descrição. Entradas demais viram um configurador de tudo (difícil de usar e de manter); de menos, o módulo não serve a casos reais. Saídas: só o que outros precisam (identificadores, endereços). Princípio útil: se uma entrada nunca varia entre os usos, deixe de ser entrada e vire um valor interno fixo.'
          ),
          sl(
            'Padrões seguros dentro do módulo',
            'O módulo é o melhor lugar para impor segurança por padrão, de modo que quem o usa herde as boas práticas sem pensar: criptografia ligada, acesso público desligado, registros ligados, etiquetas obrigatórias (dono e ambiente), proteção contra exclusão em recursos críticos. A entrada que enfraquece uma proteção (por exemplo, publica = true) deve ter padrão seguro (falso), validação e ser fácil de achar em uma revisão. Erro comum: expor entradas para desligar tudo, o que deixa o módulo sem valor como barreira de segurança. Exemplo inseguro: um módulo cujo padrão abre a rede ao mundo; correção: padrão restrito e abertura apenas por escolha explícita e revisada.'
          ),
          sl(
            'Um módulo como função em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. modulo_rede é uma função: recebe nome, faixa de rede (cidr), publica (padrão falso) e tags opcionais, e devolve uma tupla com os recursos criados e as saídas. Ela valida a entrada (aceita só faixas privadas 10.x, como exemplo) e aplica padrões seguros (criptografia ligada, entrada interna). Depois a chamamos duas vezes: uma usando os padrões e outra pedindo publicação explícita com tags, e por fim com uma faixa inválida para ver a recusa.',
            `def modulo_rede(nome, cidr, publica=False, tags=None):
    """Modulo = funcao: entradas -> recursos + saidas."""
    if not cidr.startswith("10."):
        raise ValueError("cidr deve estar em faixa privada 10.x (exemplo)")
    recursos = {f"{nome}-rede": {"cidr": cidr, "tags": {"gerenciado": "iac", **(tags or {})}}}
    recursos[f"{nome}-firewall"] = {
        "entrada": "aberta-ao-mundo" if publica else "somente-interna",
        "criptografia_em_transito": True,
    }
    saidas = {"rede_id": f"{nome}-rede", "cidr": cidr}
    return recursos, saidas

r1, s1 = modulo_rede("app", "10.1.0.0/16")                         # usa os padroes seguros
r2, s2 = modulo_rede("vitrine", "10.2.0.0/16", publica=True, tags={"time": "web"})
print(s1)
print(r1["app-firewall"])
print(r2["vitrine-firewall"], r2["vitrine-rede"]["tags"])
try:
    modulo_rede("x", "172.16.0.0/12")
except ValueError as e:
    print("recusado:", e)

# Saida real desta execucao (Python 3, biblioteca padrao):
# {'rede_id': 'app-rede', 'cidr': '10.1.0.0/16'}
# {'entrada': 'somente-interna', 'criptografia_em_transito': True}
# {'entrada': 'aberta-ao-mundo', 'criptografia_em_transito': True} {'gerenciado': 'iac', 'time': 'web'}
# recusado: cidr deve estar em faixa privada 10.x (exemplo)`
          ),
          sl(
            'Lendo a saída',
            'O primeiro uso (app) não informou publica, então o firewall ficou "somente-interna": o padrão seguro valeu. O segundo (vitrine) pediu publica=True e ganhou "aberta-ao-mundo", uma escolha consciente visível na chamada; mesmo assim a criptografia em trânsito permaneceu ligada porque não é uma entrada. As tags do módulo (gerenciado=iac) foram mescladas com as informadas (time=web). A faixa 172.16.0.0/12 foi recusada pela validação com mensagem clara. As saídas (rede_id, cidr) são a única coisa que quem chama usa para conectar outros recursos.'
          ),
          sl(
            'Boas práticas e armadilhas',
            'Um módulo deve fazer UMA coisa bem; módulos gigantes que criam a empresa inteira são difíceis de testar. Documente entradas e saídas. Evite escrever segredos ou identificadores de contas dentro do módulo. Não leia recursos de outros projetos sem declarar na interface. Lembre que uma mudança no módulo afeta todos que o usam: por isso ele precisa de versão, revisão e testes (próxima lição). Referências a recursos do próprio módulo ficam dentro; recursos de outros módulos entram só por entrada. Dados de exemplo sempre fictícios (rede app, vitrine, 10.x, 198.51.100.x).'
          )
        ]
      },
      questions: [
        mc('q1', 'Qual analogia descreve melhor um módulo de IaC?', [
          'Uma função: recebe entradas e devolve saídas, escondendo os detalhes internos',
          'Um arquivo de estado: guarda o que foi criado e o compara com o desejado',
          'Um provider: plugin que se comunica com a API de uma plataforma de nuvem ou de serviços',
          'Um pipeline: sequência de etapas que roda a cada alteração no repositório'
        ], 'O módulo empacota recursos com interface de entrada e saída, como uma função. Estado, provider e pipeline são conceitos distintos.'),
        mc('q2', 'O que compõe a interface de um módulo?', [
          'Suas variáveis de entrada e seus outputs',
          'Os recursos escritos dentro dele, visíveis para quem o chama',
          'O arquivo de estado e o arquivo de bloqueio dos providers',
          'Os nomes dos arquivos .tf da pasta e a ordem em que são lidos'
        ], 'Quem usa o módulo só enxerga entradas e saídas; recursos internos, estado e nomes de arquivos são detalhes. '),
        mc('q3', 'Um módulo expõe 40 variáveis, uma para cada atributo de cada recurso interno. Qual é o problema principal?', [
          'A interface ficou grande e difícil de usar e manter',
          'O módulo fica mais seguro porque cada pessoa decide os detalhes da própria chamada',
          'O módulo deixa de poder ser chamado por mais de um projeto ao mesmo tempo',
          'A ferramenta recusa módulos com mais de dez variáveis de entrada'
        ], 'Interface mínima é boa prática: com entradas demais o módulo vira um configurador de tudo. Não há limite técnico de dez, nem exclusividade de chamada, e liberdade total reduz a segurança uniforme.'),
        fill('q4', 'Complete com o bloco usado para chamar um módulo em outro projeto.', '___ "rede_app" {\n  source = "./modulos/rede"\n  nome   = "app"\n}', ['module', 'modulo'], 'O bloco module chama um módulo, informando de onde vem (source) e os valores das entradas.'),
        mc('q5', 'Em um módulo de armazenamento, qual padrão para a entrada que controla o acesso público é o mais adequado?', [
          'Desligado por padrão, com validação e escolha explícita para ligar',
          'Ligado por padrão para facilitar o compartilhamento entre os times',
          'Sem padrão e sem validação, deixando a decisão para quem aplicar o módulo em cada projeto',
          'Ligado em dev e desligado em prod, decidido dentro do recurso'
        ], 'Padrão seguro com exceção explícita e revisável. Ligado por padrão expõe dados por engano, sem validação perde a barreira e decidir dentro do recurso esconde a escolha de quem lê a chamada.'),
        mc('q6', 'Um módulo precisa devolver o identificador de uma rede para o projeto que o chamou. O que ele deve usar?', [
          'Um output declarado no módulo',
          'Uma variável de ambiente gravada pelo módulo no computador de quem aplica',
          'Um arquivo de texto escrito na pasta do módulo durante a aplicação',
          'Uma cópia do bloco do recurso, colada no projeto que chama'
        ], 'O output é o canal oficial de saída de um módulo. Variável de ambiente, arquivo solto e cópia de bloco quebram o encapsulamento e não são rastreáveis.'),
        mc('q7', 'Uma correção de segurança foi feita no módulo de rede. Qual o efeito para os projetos que o usam?', [
          'Quem adotar a versão nova herda a correção; por isso precisa de revisão',
          'Os projetos não são afetados, porque cada um guarda uma cópia independente do módulo',
          'Os projetos são atualizados no mesmo instante, sem plano nem revisão',
          'Só o projeto que fez a alteração enxerga a mudança no módulo'
        ], 'Módulos centralizam a correção, e por isso mudanças devem ser versionadas e revisadas. Cópias independentes e atualização instantânea sem plano descrevem situações diferentes.'),
        fill('q8', 'Complete: o valor que o módulo publica para quem o chamou é uma ___ (output).', 'output "rede_id" { ... }   # a ___ do modulo', ['saida', 'output', 'saída'], 'A saída (output) é o que o módulo expõe; tudo o que não é saída fica escondido dentro dele.')
      ]
    },
    {
      id: 'ici-09-composicao-e-versionamento-de-modulos',
      title: 'Composição e versionamento de módulos',
      goal: 'Compor módulos que usam outros módulos, fixar origem e versão e reconhecer mudanças que quebram a compatibilidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Módulos que usam módulos',
            'Módulos podem chamar outros módulos: um módulo "ambiente-completo" chama o módulo de rede, o de banco e o de servidor, ligando as saídas de um às entradas do outro. Isso se chama COMPOSIÇÃO: peças pequenas e especializadas montadas em peças maiores. Vantagem: cada peça é simples e testável. Cuidado: cadeias muito profundas escondem o que realmente será criado. Regra prática: poucos níveis; quem chama passa dados por entradas explícitas e lê saídas, sem depender de detalhes internos. Quando um módulo precisa de uma informação de outro, ela viaja por uma saída e uma entrada, nunca por uma referência direta ao interior. HCL ilustrativo, não executado aqui; conforme a documentação da ferramenta na versão em uso.',
            `module "rede" {                            # ilustrativo, nao executado aqui
  source  = "registro.example.com/time/rede/exemplo"
  version = "1.4.0"
  nome    = "app"
}

module "banco" {
  source   = "./modulos/banco"
  rede_id  = module.rede.rede_id     # saida de um vira entrada do outro
}`
          ),
          sl(
            'Origem e versão do módulo',
            'O campo source diz de onde o módulo vem: uma pasta local, um repositório Git (com uma etiqueta, tag, ou o hash de um commit) ou um repositório de módulos (um registro público ou o interno da empresa). Origem local é boa para módulos do mesmo repositório; origens remotas exigem FIXAR A VERSÃO. Sem versão fixada, o módulo pode mudar a qualquer momento e o plano de amanhã será diferente do de hoje sem que ninguém tenha mexido no seu código. Pratique: versão exata ou faixa estreita com teto, origem confiável e, para Git, referenciar uma tag imutável ou um commit específico. É a mesma lógica da cadeia de suprimentos dos providers: módulo de terceiros é código de terceiros que seu pipeline vai executar.'
          ),
          sl(
            'Versionamento semântico e quebras',
            'Quem publica o módulo usa versionamento semântico: maior.menor.correção. Uma mudança COMPATÍVEL (nova saída, nova entrada opcional com padrão) sobe o número menor; uma correção sobe o último; uma mudança que QUEBRA a compatibilidade sobe o número MAIOR. São quebras: remover ou renomear uma saída que os chamadores usam, tornar obrigatória uma entrada nova (quem chamava sem ela passa a falhar), mudar o padrão de um comportamento (por exemplo, mudar de privado para público) e mudar atributos que forçam substituição de recursos existentes. Fazer a subida de versão em um commit próprio, ler o plano e testar em dev antes de produção evita surpresas.'
          ),
          sl(
            'Detectando quebras na interface (simulação)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O dicionário interfaces descreve três versões do módulo de rede: as entradas obrigatórias e as saídas de cada uma. A função compativel compara duas versões: acusa uma NOVA ENTRADA OBRIGATÓRIA (conjunto novo menos conjunto antigo) e uma SAÍDA REMOVIDA (conjunto antigo menos conjunto novo). Ao subir de 1.4.0 para 1.5.0 só se acrescenta uma saída; para 2.0.0 aparecem as duas quebras e o número maior mudou, o que sinaliza o risco.',
            `def v(t):
    return tuple(int(p) for p in t.split("."))

interfaces = {
    "1.4.0": {"entradas_obrigatorias": {"nome", "cidr"}, "saidas": {"rede_id", "cidr"}},
    "1.5.0": {"entradas_obrigatorias": {"nome", "cidr"}, "saidas": {"rede_id", "cidr", "nome"}},
    "2.0.0": {"entradas_obrigatorias": {"nome", "cidr", "regiao"}, "saidas": {"id_da_rede", "cidr"}},
}

def compativel(velha, nova):
    a, b = interfaces[velha], interfaces[nova]
    problemas = []
    novas = b["entradas_obrigatorias"] - a["entradas_obrigatorias"]
    sumidas = a["saidas"] - b["saidas"]
    if novas:
        problemas.append(f"nova entrada obrigatoria {sorted(novas)}")
    if sumidas:
        problemas.append(f"saida removida {sorted(sumidas)}")
    return problemas

usada = "1.4.0"
for nova in ["1.5.0", "2.0.0"]:
    p = compativel(usada, nova)
    mudou_maior = v(nova)[0] != v(usada)[0]
    print(f"{usada} -> {nova}: major mudou={mudou_maior} problemas={p or 'nenhum'}")

# Saida real desta execucao (Python 3, biblioteca padrao):
# 1.4.0 -> 1.5.0: major mudou=False problemas=nenhum
# 1.4.0 -> 2.0.0: major mudou=True problemas=["nova entrada obrigatoria ['regiao']", "saida removida ['rede_id']"]`
          ),
          sl(
            'Repositório de módulos e governança',
            'Em empresas maiores, módulos compartilhados ficam em um repositório de módulos interno, com dono definido, documentação, testes e revisão obrigatória de mudanças. Vantagens: um catálogo aprovado (rede segura, banco criptografado) e menos improviso. Governança básica: quem pode publicar versões (privilégio mínimo); mudanças revisadas por outra pessoa; política de suporte a versões antigas; registro de quais projetos usam qual versão para planejar migrações; varredura automática de segurança no módulo antes da publicação. Isso apoia auditoria e conformidade em visão geral (por exemplo, evidenciar que redes seguem um padrão), sem afirmar que o uso de módulos torna algo conforme a alguma norma.'
          ),
          sl(
            'Erros comuns',
            'Referenciar o módulo pelo ramo principal do repositório (muda a cada commit), usar uma faixa de versão sem teto, atualizar a versão de um módulo junto com outras mudanças no mesmo commit (impossível isolar a causa de um problema), dar ao módulo mais permissão que o necessário e copiar o código do módulo para dentro do projeto (perde as atualizações e as correções de segurança). Correção: fixar versão exata, atualizar em commit próprio e revisado, plano lido antes de aplicar e permissões mínimas para o pipeline que aplica.'
          )
        ]
      },
      questions: [
        mc('q1', 'Qual é a vantagem de fixar a versão de um módulo remoto?', [
          'O plano não muda por alteração do módulo se o seu código não mudou',
          'O módulo passa a ser executado mais rápido a cada aplicação, pois fica em cache',
          'O arquivo de estado deixa de armazenar valores sensíveis dos recursos do módulo',
          'O módulo deixa de precisar de entradas obrigatórias'
        ], 'Versão fixada dá reprodutibilidade e controle sobre quando atualizar. Não altera velocidade, conteúdo do estado nem a interface.'),
        mc('q2', 'Uma nova versão do módulo remove a saída rede_id, que vários projetos usam. Como ela deve ser numerada?', [
          'Com o número maior incrementado, pois quebra a compatibilidade',
          'Com o número menor incrementado, pois apenas a interface mudou levemente',
          'Com o último número incrementado, como uma pequena correção',
          'Sem mudança de número, pois só quem usa a saída será afetado'
        ], 'Remover saída em uso é mudança incompatível e pede o número maior. Menor e correção são para mudanças compatíveis; manter o número esconde o risco.'),
        mc('q3', 'Qual destas mudanças em um módulo NÃO quebra quem o usa?', [
          'Acrescentar uma saída nova',
          'Tornar obrigatória uma variável nova sem valor padrão',
          'Renomear uma saída usada pelos projetos',
          'Trocar o padrão de acesso interno para público'
        ], 'Uma saída nova é aditiva e compatível. Entrada obrigatória nova, renomear saída em uso e mudar padrão de comportamento exigem alterações nos chamadores ou mudam o resultado.'),
        fill('q4', 'Complete com o nome do campo que indica a origem (pasta, Git ou registro) de um módulo.', 'module "rede" {\n  ___  = "registro.example.com/time/rede/exemplo"\n  version = "1.4.0"\n}', ['source', 'origem'], 'source informa de onde o módulo vem; junto de version, define exatamente qual código será executado.'),
        mc('q5', 'Um projeto referencia um módulo de outro time pelo ramo principal do repositório. Qual é o risco?', [
          'O módulo pode mudar a cada commit e alterar o plano sem que o seu código mude',
          'O ramo principal não pode ser lido por pipelines, o que impede a aplicação',
          'O módulo é copiado para o arquivo de estado e ocupa muito espaço',
          'A ferramenta recusa módulos vindos de ramos e aceita só pastas locais, o que bloqueia a aplicação'
        ], 'Sem versão ou tag imutável, qualquer commit no ramo muda o que você executa. As demais alternativas inventam restrições técnicas.'),
        mc('q6', 'Dois módulos precisam trocar uma informação: o banco precisa do identificador da rede. Qual é o caminho correto?', [
          'A rede publica uma saída e o banco recebe esse valor por uma entrada, sem acessar o interior da rede',
          'O banco lê diretamente os recursos internos da rede pelo nome deles',
          'Os dois módulos gravam o valor em um arquivo compartilhado no disco',
          'O identificador é escrito à mão no módulo do banco, com um comentário'
        ], 'Saída e entrada mantêm o encapsulamento e a rastreabilidade. Acesso direto ao interior, arquivo compartilhado e valor digitado à mão geram acoplamento ou desatualização.'),
        mc('q7', 'Por que atualizar a versão de um módulo em um commit separado ajuda?', [
          'Facilita revisar a mudança e isolar a causa se o plano mudar ou algo falhar',
          'Faz a ferramenta ignorar o arquivo de bloqueio dos providers',
          'Dispensa a leitura do plano, já que o módulo é de um time confiável',
          'Evita que outras pessoas do time precisem aprovar a mudança'
        ], 'Mudanças isoladas permitem relacionar efeito e causa. Plano e revisão continuam necessários, e nada disso afeta o arquivo de bloqueio.'),
        fill('q8', 'Complete: em versionamento semântico, uma mudança que quebra a compatibilidade sobe o número ___.', 'versao 1.4.0 -> 2.0.0   # subiu o numero ___', ['maior', 'major'], 'O número maior sinaliza incompatibilidade; menor e correção são para mudanças compatíveis.')
      ]
    },
    {
      id: 'ici-10-estado-remoto-e-bloqueio',
      title: 'Estado remoto e bloqueio',
      goal: 'Compartilhar o estado com segurança em um armazenamento remoto, com bloqueio contra aplicações simultâneas e versões do estado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que o estado local não serve para times',
            'O arquivo de estado é o registro do que a ferramenta criou e gerencia (vimos no nível iniciante). Por padrão ele fica em um arquivo no computador de quem aplicou. Isso funciona sozinho, mas em equipe causa problemas: outra pessoa não tem o arquivo e, ao aplicar, a ferramenta acha que nada existe e tenta criar tudo de novo; o arquivo pode ser perdido junto com o notebook; e ele contém dados sensíveis que não devem ir para o Git. A solução é o ESTADO REMOTO: armazenar o arquivo em um serviço compartilhado e protegido (por exemplo, um armazenamento de objetos da nuvem), configurado em um bloco chamado backend. Todos e o pipeline leem e escrevem o mesmo estado. HCL ilustrativo, não executado aqui; conforme a documentação da ferramenta na versão em uso.',
            `terraform {                               # ilustrativo, nao executado aqui
  backend "remoto" {
    bucket     = "estado-da-empresa"   # armazenamento cifrado, acesso restrito
    chave      = "loja/prod/estado"
    bloqueio   = true                  # evita duas aplicacoes ao mesmo tempo
    versionado = true                  # guarda versoes anteriores do estado
  }
}`
          ),
          sl(
            'Bloqueio (locking)',
            'Se duas pessoas (ou dois pipelines) aplicam ao mesmo tempo, as duas leem o mesmo estado, calculam mudanças a partir dele e escrevem de volta: a última a gravar sobrescreve a primeira, e o estado deixa de refletir a realidade (recursos criados que ele desconhece). O BLOQUEIO resolve: antes de aplicar, a ferramenta adquire uma trava no armazenamento; quem tentar aplicar durante a trava recebe um erro dizendo quem a detém. Ao terminar, a trava é liberada. Se um processo morrer no meio, a trava pode ficar presa e exige liberação forçada, que só deve ser feita depois de confirmar que ninguém está aplicando. Nem todo armazenamento suporta bloqueio: confira na documentação da ferramenta.'
          ),
          sl(
            'Versionamento e número de série',
            'O estado remoto deve ser VERSIONADO: cada gravação cria uma versão, e é possível recuperar a anterior se algo corromper o estado. Além disso, o estado carrega um número de série que cresce a cada gravação; quem tenta gravar baseado em uma leitura antiga (série desatualizada) deve ser recusado: é um segundo nível de proteção, útil quando o bloqueio falha. Versões do estado também ajudam na auditoria (quem mudou o quê e quando) quando combinadas com registros de acesso ao armazenamento. Lembre: versões antigas do estado também contêm dados sensíveis e precisam do mesmo cuidado de acesso e criptografia.'
          ),
          sl(
            'Simulando concorrência e bloqueio',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. A classe Armazenamento guarda o estado, o número de série e quem detém a trava. Primeiro cenário, SEM controle: A e B leem o mesmo estado (1 servidor), A quer 2 e B quer 3, e cada um grava o seu; como não há trava, o último a gravar vence e a mudança de A some. Segundo cenário, COM trava e série: A trava, B tenta travar e é recusado; A grava (série vai a 2) e libera; uma gravação de B baseada na leitura antiga (série 1) é recusada. O cenário é determinístico: simulamos a ordem dos eventos, sem threads.',
            `class Armazenamento:
    def __init__(self):
        self.estado, self.serie, self.trava = {"servidores": 1}, 1, None

    def ler(self):
        return dict(self.estado), self.serie

    def travar(self, quem):
        if self.trava:
            raise RuntimeError(f"estado travado por {self.trava}")
        self.trava = quem

    def liberar(self):
        self.trava = None

    def gravar(self, novo, serie_lida):
        if serie_lida != self.serie:
            raise RuntimeError(f"serie antiga ({serie_lida} != {self.serie}): releia o estado")
        self.estado, self.serie = novo, self.serie + 1

print("--- SEM trava: duas pessoas aplicam ao mesmo tempo")
s = Armazenamento()
ea, _ = s.ler()
eb, _ = s.ler()
ea["servidores"] += 1                      # A quer 2 servidores
eb["servidores"] += 2                      # B quer 3 servidores
s.estado = ea                              # sem controle, o ultimo a gravar vence
s.estado = eb
print("estado final:", s.estado, "(a mudanca de A sumiu)")

print("--- COM trava e numero de serie")
s = Armazenamento()
s.travar("pipeline-A")
try:
    s.travar("pessoa-B")
except RuntimeError as e:
    print("B tentou aplicar:", e)
estado, serie = s.ler()
estado["servidores"] += 1
s.gravar(estado, serie)
s.liberar()
print("estado final:", s.estado, "serie:", s.serie)
try:
    s.gravar({"servidores": 9}, 1)         # leitura antiga de B
except RuntimeError as e:
    print("gravacao de B:", e)

# Saida real desta execucao (Python 3, biblioteca padrao):
# --- SEM trava: duas pessoas aplicam ao mesmo tempo
# estado final: {'servidores': 3} (a mudanca de A sumiu)
# --- COM trava e numero de serie
# B tentou aplicar: estado travado por pipeline-A
# estado final: {'servidores': 2} serie: 2
# gravacao de B: serie antiga (1 != 2): releia o estado`
          ),
          sl(
            'Segurança do backend',
            'O armazenamento remoto passa a ser um ativo crítico: exija criptografia em repouso e em trânsito; acesso mínimo (poucas pessoas e o pipeline de cada projeto só ao estado do próprio projeto, com credenciais temporárias); registros de acesso ligados; versionamento ligado; proteção contra exclusão acidental do armazenamento; separe o estado por ambiente (um para prod, outro para dev) para que um erro em dev não toque produção. Evite colocar credenciais do backend no código: use identidades temporárias do pipeline. O armazenamento do estado deve ficar em uma conta ou projeto de gerenciamento separado, quando possível.'
          ),
          sl(
            'Erros comuns',
            'Manter o estado local em equipe; usar estado remoto sem bloqueio; liberar a trava à força sem conferir quem aplica; compartilhar um único estado entre ambientes diferentes; deixar o armazenamento do estado público ou com permissões amplas demais; não versionar o estado; apagar o estado achando que "a ferramenta reconstrói": sem estado ela não sabe o que gerencia e planejará criar tudo de novo ou perderá o controle dos recursos existentes. Correção: backend remoto cifrado, com bloqueio, versionado, com acesso mínimo e um estado por ambiente.'
          )
        ]
      },
      questions: [
        mc('q1', 'Por que um time deve usar estado remoto em vez de estado local?', [
          'Para que todos e o pipeline compartilhem o mesmo estado em local protegido',
          'Para que o estado deixe de conter dados sensíveis, pois a nuvem os criptografa',
          'Para que a ferramenta passe a dispensar o arquivo de bloqueio de providers',
          'Para que cada pessoa mantenha o seu próprio estado independente e evite conflitos'
        ], 'O remoto centraliza o estado em lugar protegido. Ele continua contendo dados sensíveis (deve ser cifrado), não substitui o bloqueio de providers e estados independentes causam divergência.'),
        mc('q2', 'Duas pessoas aplicam ao mesmo tempo sem bloqueio, ambas partindo do mesmo estado. O que tende a acontecer?', [
          'A última a gravar sobrescreve a primeira e o estado perde parte do que foi criado',
          'A ferramenta mescla as duas mudanças automaticamente e preserva as duas, sem intervenção de quem aplicou',
          'As duas aplicações falham, e nada é criado na infraestrutura',
          'A primeira aplicação é desfeita para que a segunda seja concluída corretamente'
        ], 'Sem controle, o último a gravar vence e a primeira mudança some do registro, embora os recursos possam existir. Não há mescla automática, falha obrigatória nem desfazer.'),
        mc('q3', 'Para que serve o bloqueio do estado?', [
          'Impedir que duas aplicações escrevam no estado simultaneamente',
          'Cifrar o conteúdo do estado enquanto ele está armazenado',
          'Impedir que alguém leia o estado sem uma senha de administrador',
          'Apagar versões antigas do estado depois de uma aplicação concluída'
        ], 'O bloqueio é uma trava de escrita concorrente. Criptografia, controle de leitura e retenção de versões são outras medidas.'),
        fill('q4', 'Complete com o bloco de configuração que define onde o estado é armazenado.', 'terraform {\n  ___ "remoto" {\n    bloqueio = true\n  }\n}', ['backend'], 'O backend define o local e o modo de armazenamento do estado; é nele que se liga o bloqueio e a configuração de acesso.'),
        mc('q5', 'Uma aplicação travou no meio e a trava ficou presa. Qual é a conduta mais adequada?', [
          'Confirmar que ninguém está aplicando e só então liberar a trava à força',
          'Liberar a trava imediatamente, porque travas presas são sempre defeitos da ferramenta',
          'Apagar o arquivo de estado para recriar tudo do zero',
          'Desligar o bloqueio dos projetos para que ninguém mais fique preso'
        ], 'Liberar à força é aceitável depois de confirmar que o processo morreu. Soltar sem checar, apagar o estado ou desligar o bloqueio geral criam riscos maiores.'),
        mc('q6', 'Qual conjunto de práticas protege melhor o armazenamento do estado remoto?', [
          'Criptografia, acesso mínimo, versionamento e um estado por ambiente',
          'Armazenamento público de leitura, para facilitar a auditoria por qualquer pessoa',
          'Um estado compartilhado entre os ambientes, com acesso de escrita para o time inteiro',
          'Estado dentro do repositório Git, para ter histórico de versões e revisão'
        ], 'O estado contém dados sensíveis: precisa de cifragem, acesso restrito, versões e trilha de auditoria. Público, compartilhado entre ambientes ou dentro do Git expõem o conteúdo ou ampliam o impacto de erros.'),
        mc('q7', 'Um número de série no estado serve para quê?', [
          'Recusar gravações baseadas em leitura antiga, evitando sobrescrever o que é mais novo',
          'Identificar qual pessoa criou cada recurso listado no estado e quando isso ocorreu',
          'Numerar os recursos na ordem em que o plano os cria, para definir a sequência',
          'Definir o prazo de validade do estado antes de ele ser apagado do armazenamento'
        ], 'A série cresce a cada gravação; uma gravação com série antiga é recusada. Ela não identifica pessoas, ordem de criação nem validade.'),
        fill('q8', 'Complete: cada gravação do estado gera uma versão anterior recuperável quando o armazenamento está ___.', 'estado remoto: ___ = true   # guarda as versoes anteriores', ['versionado', 'versionamento', 'versioning'], 'Com versionamento ligado, é possível recuperar uma versão anterior do estado em caso de corrupção ou erro; versões antigas também exigem proteção.')
      ]
    },
    {
      id: 'ici-11-protecao-do-arquivo-de-estado',
      title: 'Proteção do arquivo de estado',
      goal: 'Entender por que o estado contém dados sensíveis e como protegê-lo: criptografia, acesso mínimo, fora do Git e saídas mascaradas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O estado guarda mais do que você imagina',
            'O arquivo de estado registra, para cada recurso gerenciado, TODOS os atributos devolvidos pela plataforma. Isso inclui coisas que você marcou como sensíveis e até valores gerados na criação: a senha inicial de um banco de dados, uma chave de acesso, um token, o endereço interno de um serviço. Marcar uma variável como sensível esconde o valor no terminal, mas o estado ainda contém o texto puro. Portanto, quem consegue LER o arquivo de estado consegue ler esses segredos, e quem consegue ESCREVER nele pode induzir a ferramenta a fazer mudanças indevidas. Tratamos o estado como um segredo de alto valor. Em todos os exemplos usamos apenas dados fictícios e placeholders como <SEGREDO>.'
          ),
          sl(
            'Quatro proteções essenciais',
            '1) Nunca no Git: o histórico guarda para sempre e as cópias se espalham; coloque os padrões de arquivo de estado (como *.tfstate) e de valores com segredos no .gitignore desde o primeiro commit. 2) Criptografia: o armazenamento remoto deve cifrar o estado em repouso e exigir conexão cifrada em trânsito. 3) Acesso mínimo: só o pipeline do projeto e poucas pessoas autorizadas leem ou escrevem; credenciais temporárias; separação por ambiente. 4) Rastreabilidade: versionamento e registros de acesso ligados, para saber quem leu ou alterou. Some a isso a proteção contra exclusão e o bloqueio da lição anterior.'
          ),
          sl(
            'Reduzir o que entra no estado',
            'A melhor proteção é guardar menos segredo no estado. Estratégias: gerar senhas e chaves em um cofre de segredos fora da ferramenta e fazer o recurso apenas REFERENCIAR o identificador do segredo; preferir autenticação por identidade (papéis e credenciais temporárias) em vez de senhas de longa duração; não publicar segredos em saídas; rotacionar as credenciais que já passaram pelo estado, quando houver dúvida de exposição. Em visão geral de LGPD: limitar o que se armazena e quem acessa ajuda o princípio de minimizar dados, e logs de acesso sustentam auditoria. Isso não substitui orientação jurídica. Exemplo inseguro: senha de banco escrita no código e no estado; correção: o segredo vem do cofre, o estado guarda só a referência quando a ferramenta permitir.'
          ),
          sl(
            'Verificações simples (simulação)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O programa tem três verificações. (1) campos_sensiveis percorre o estado (dicionários e listas aninhadas) procurando chaves com pistas como senha, token e key, mostrando o caminho de cada achado. (2) ignorado usa fnmatch para conferir se um nome de arquivo casa com algum padrão do .gitignore, como os arquivos de estado. (3) mascarar troca por "(sensivel)" os valores de saídas marcadas como sensíveis. Esse tipo de checagem automática costuma rodar no pipeline antes do commit ou da aplicação. Valores são placeholders fictícios.',
            `import fnmatch

estado = {"version": 4, "resources": [
    {"tipo": "exemplo_banco", "nome": "principal",
     "atributos": {"host": "db.example.com", "usuario": "app", "senha": "<SEGREDO-FICTICIO>"}},
    {"tipo": "exemplo_servidor", "nome": "web", "atributos": {"ip": "192.0.2.10"}},
]}

PISTAS = ("senha", "password", "secret", "token", "chave", "key")

def campos_sensiveis(obj, caminho=""):
    achados = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            achados += campos_sensiveis(v, f"{caminho}/{k}")
            if any(p in k.lower() for p in PISTAS):
                achados.append(f"{caminho}/{k}")
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            achados += campos_sensiveis(v, f"{caminho}[{i}]")
    return achados

print("campos sensiveis no estado:", campos_sensiveis(estado))

def ignorado(arquivo, padroes):
    return any(fnmatch.fnmatch(arquivo, p) for p in padroes)

gitignore = ["*.tfstate", "*.tfstate.*", "*.tfvars"]
for arq in ["terraform.tfstate", "terraform.tfstate.backup", "main.tf", "prod.tfvars"]:
    print(f"{arq:26} protegido pelo .gitignore? {ignorado(arq, gitignore)}")

def mascarar(saidas, sensiveis):
    return {k: ("(sensivel)" if k in sensiveis else v) for k, v in saidas.items()}

print(mascarar({"ip_web": "192.0.2.10", "senha_banco": "<SEGREDO-FICTICIO>"}, {"senha_banco"}))

# Saida real desta execucao (Python 3, biblioteca padrao):
# campos sensiveis no estado: ['/resources[0]/atributos/senha']
# terraform.tfstate          protegido pelo .gitignore? True
# terraform.tfstate.backup   protegido pelo .gitignore? True
# main.tf                    protegido pelo .gitignore? False
# prod.tfvars                protegido pelo .gitignore? True
# {'ip_web': '192.0.2.10', 'senha_banco': '(sensivel)'}`
          ),
          sl(
            'Lendo o resultado',
            'A verificação encontrou o campo senha dentro do recurso do banco: mostra que o estado tem segredo em texto puro, ou seja, ele precisa ser tratado como sensível. Os arquivos terraform.tfstate e terraform.tfstate.backup (nome ilustrativo de um estado local e de sua cópia) e prod.tfvars (valores com possíveis segredos) estão cobertos pelo padrão do .gitignore; main.tf, que é código, não está e deve ser versionado normalmente. A função de mascaramento mostra como uma saída marcada como sensível aparece oculta para quem lê o terminal ou o log do pipeline, embora o valor ainda exista no estado.'
          ),
          sl(
            'Checklist e erros comuns',
            'Checklist: estado fora do Git; backend remoto cifrado; acesso mínimo e temporário; registro de acessos; versionamento; um estado por ambiente; sem segredos nas saídas; segredos vindos de cofre; rotação se houver exposição suspeita; revisão de quem tem acesso periodicamente. Erros: commitar o estado "só para facilitar"; deixar o armazenamento público; compartilhar o estado por e-mail ou chat; imprimir o estado inteiro em logs do pipeline; conceder a todo o time acesso de escrita; esquecer as cópias de segurança e as versões antigas, que também guardam segredos.'
          )
        ]
      },
      questions: [
        mc('q1', 'Por que o arquivo de estado precisa de proteção especial?', [
          'Ele registra os atributos dos recursos, inclusive valores sensíveis, em texto',
          'Ele contém o código-fonte do projeto, que deve permanecer em segredo da concorrência',
          'Ele guarda os nomes dos recursos, mas é grande e lento de transferir',
          'Ele é gerado pelo provedor de nuvem e por isso já vem cifrado de fábrica'
        ], 'O estado traz atributos devolvidos pela plataforma, inclusive senhas e chaves geradas. Não contém o código-fonte, não guarda apenas nomes e não é cifrado automaticamente.'),
        mc('q2', 'Uma variável foi marcada como sensível. Quem tem acesso de leitura ao arquivo de estado pode ver o valor?', [
          'Pode: a marcação oculta o valor no terminal, mas o estado ainda o guarda em texto puro',
          'Não: a marcação sensível remove o valor dos arquivos gerados',
          'Não: o estado só guarda valores de variáveis que não são sensíveis',
          'Só pode se o arquivo estiver dentro de uma pasta pública do computador'
        ], 'Sensível não é criptografia: o estado mantém o valor. Por isso o estado é protegido com cifragem e controle de acesso.'),
        mc('q3', 'Um desenvolvedor commitou o arquivo de estado em um repositório privado e depois o apagou no commit seguinte. O que fazer?', [
          'Tratar os segredos como expostos: rotacioná-los e tratar o histórico conforme a política da empresa',
          'Nada, pois o commit seguinte removeu o arquivo e o histórico não guarda arquivos apagados',
          'Avisar o time para não clonar o repositório até a próxima semana',
          'Trocar o nome do repositório para que ninguém encontre o arquivo antigo'
        ], 'O histórico preserva o arquivo mesmo após a exclusão. O correto é considerar os segredos comprometidos, rotacioná-los e tratar o histórico. Ignorar, esperar ou renomear não resolve.'),
        fill('q4', 'Complete com o nome do arquivo de configuração do Git que lista padrões de arquivos a não versionar.', 'arquivo: .___\nconteudo: *.tfstate', ['gitignore'], 'O .gitignore faz o Git ignorar os padrões listados, mantendo estado e valores secretos fora do repositório.'),
        mc('q5', 'Qual conjunto reduz mais o risco de um vazamento do estado remoto?', [
          'Criptografia, acesso mínimo, registros de acesso e estado separado por ambiente',
          'Acesso de escrita para todo o time e backups em um armazenamento público',
          'Compactar o arquivo com senha e deixá-lo em uma pasta de rede aberta',
          'Estado compartilhado entre os ambientes, com acesso de escrita para o time inteiro'
        ], 'As medidas combinadas limitam quem acessa e permitem auditar. Público, compactar e deixar aberta ou misturar ambientes aumentam a exposição ou o impacto.'),
        mc('q6', 'Qual estratégia reduz a quantidade de segredos guardados no estado?', [
          'Gerar o segredo em um cofre e fazer o recurso apenas referenciá-lo, em vez de carregar o valor',
          'Escrever o segredo no código e marcar a variável como sensível',
          'Guardar o segredo em um arquivo de valores versionado no repositório',
          'Copiar o segredo em uma saída para que a equipe o consulte'
        ], 'O cofre centraliza e controla o acesso e o estado guarda só a referência quando possível. As outras três deixam o segredo em código, histórico ou saídas.'),
        mc('q7', 'Qual é o papel do mascaramento de saídas sensíveis?', [
          'Evitar que o valor apareça no terminal e nos registros do pipeline de quem acompanha a execução',
          'Remover o valor do estado depois de cada aplicação bem-sucedida',
          'Cifrar o valor dentro do estado com uma chave guardada no repositório',
          'Impedir que o valor seja usado por outros recursos do mesmo projeto'
        ], 'O mascaramento controla a exibição em terminais e logs. Não remove do estado, não cifra nem limita o uso interno.'),
        fill('q8', 'Complete: a menor quantidade de pessoas e sistemas com acesso ao estado segue o princípio do privilégio ___.', 'principio do privilegio ___   # so o necessario para a tarefa', ['minimo', 'mínimo'], 'Privilégio mínimo: conceder apenas as permissões necessárias à tarefa, por tempo e escopo limitados.')
      ]
    },
    {
      id: 'ici-12-workspaces-e-separacao-de-ambientes',
      title: 'Workspaces e separação de ambientes',
      goal: 'Comparar workspaces, diretórios e contas separadas para isolar ambientes, reconhecer os riscos de misturar e escolher por contexto.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Mesmo código, ambientes diferentes',
            'Você já viu que dev, homologação e produção devem ser separados. Agora a pergunta prática: como separar? Três abordagens comuns. WORKSPACES: o mesmo código e o mesmo backend, com vários estados nomeados (um por workspace); trocar de workspace troca de estado. DIRETÓRIOS: uma pasta por ambiente (ambientes/dev, ambientes/prod), cada uma chamando os mesmos módulos com valores próprios e tendo seu próprio estado. CONTAS (ou projetos) SEPARADAS na nuvem: cada ambiente vive em uma conta distinta, com credenciais e permissões próprias; combinável com qualquer das duas formas anteriores. Termos: um workspace é um "espaço de trabalho nomeado" de estado, conforme a documentação da ferramenta na versão em uso.',
            `# ilustrativo, nao executado aqui
# workspaces: mesmo codigo, estados nomeados
#   <ferramenta> workspace select prod
# diretorios: um por ambiente
#   ambientes/dev/main.tf    -> chama modulos com valores de dev
#   ambientes/prod/main.tf   -> chama modulos com valores de prod`
          ),
          sl(
            'Prós e contras de cada abordagem',
            'Workspaces: simples, pouco código duplicado, mas o isolamento é FRACO: as credenciais costumam ser as mesmas, o estado fica no mesmo backend e o ambiente ativo é invisível no código (basta esquecer qual workspace está selecionado para aplicar na hora errada). Diretórios: ambiente explícito no caminho do arquivo, diferenças de valores visíveis em revisão, estados e permissões podem ser separados por pasta; custo é alguma repetição. Contas separadas: isolamento FORTE (credenciais, permissões, cotas e faturamento próprios; um erro ou uma credencial vazada em dev não alcança produção). Para produção, o padrão recomendado em segurança é conta separada com credenciais distintas e permissões mínimas.'
          ),
          sl(
            'Riscos de misturar ambientes',
            'Riscos reais: aplicar em produção achando que estava em dev (workspace errado, variável errada); compartilhar o mesmo estado entre ambientes, de modo que um erro em dev altera produção; usar as MESMAS credenciais (com permissão de produção) para testar em dev; reaproveitar redes ou bancos entre ambientes; copiar dados reais de produção para dev (risco de LGPD: dados pessoais fora do ambiente controlado; use dados fictícios ou anonimizados). Defesas: nomes e etiquetas que identificam o ambiente; contas separadas; credenciais por ambiente; aprovação manual obrigatória para aplicar em produção; verificações que recusam a execução quando ambiente e conta não combinam.'
          ),
          sl(
            'Simulação: ambiente e conta combinando',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. A função aplicar recebe um Contexto (workspace e conta) e uma lista de recursos. Ela guarda o estado por (backend, workspace), como os workspaces fazem, e opcionalmente verifica se o workspace combina com a conta esperada. Primeiro aplica em dev e prod corretamente; depois simula o erro de aplicar com o workspace dev usando a conta de produção, primeiro SEM proteção e depois COM proteção. Por fim imprime uma tabela simples de quais abordagens têm credenciais separadas.',
            `class Contexto:
    def __init__(self, workspace, conta):
        self.workspace, self.conta = workspace, conta

ESTADOS = {}   # (backend, workspace) -> recursos

def aplicar(ctx, codigo_recursos, protecao_conta=True):
    esperado = {"dev": "conta-dev", "prod": "conta-prod"}.get(ctx.workspace)
    if protecao_conta and esperado != ctx.conta:
        return f"RECUSADO: workspace {ctx.workspace} nao combina com {ctx.conta}"
    ESTADOS[("backend-unico", ctx.workspace)] = list(codigo_recursos)
    return f"ok: {len(codigo_recursos)} recurso(s) em {ctx.conta}/{ctx.workspace}"

codigo = ["rede", "servidor", "banco"]
print(aplicar(Contexto("dev", "conta-dev"), codigo))
print(aplicar(Contexto("prod", "conta-prod"), codigo))
print("mesmo codigo, estados separados:", sorted(w for _, w in ESTADOS))
print("workspace trocado sem querer, SEM protecao ->",
      aplicar(Contexto("dev", "conta-prod"), codigo, protecao_conta=False))
print("workspace trocado sem querer, COM protecao ->",
      aplicar(Contexto("dev", "conta-prod"), codigo))

# propriedades de isolamento
abordagens = {
    "workspaces": {"credenciais_separadas": False},
    "diretorios": {"credenciais_separadas": True},
    "contas":     {"credenciais_separadas": True},
}
for nome, p in abordagens.items():
    print(f"{nome:11} credenciais separadas? {p['credenciais_separadas']}")

# Saida real desta execucao (Python 3, biblioteca padrao):
# ok: 3 recurso(s) em conta-dev/dev
# ok: 3 recurso(s) em conta-prod/prod
# mesmo codigo, estados separados: ['dev', 'prod']
# workspace trocado sem querer, SEM protecao -> ok: 3 recurso(s) em conta-prod/dev
# workspace trocado sem querer, COM protecao -> RECUSADO: workspace dev nao combina com conta-prod
# workspaces  credenciais separadas? False
# diretorios  credenciais separadas? True
# contas      credenciais separadas? True`
          ),
          sl(
            'Lendo a saída',
            'Mesmo código nos dois ambientes, e os estados ficaram separados (dev e prod). Sem a proteção, o erro de contexto (workspace dev com a conta de produção) foi aceito: o código de dev foi aplicado na conta de produção, exatamente o acidente que a mistura de ambientes provoca. Com a proteção, a execução foi recusada com uma mensagem clara. Workspaces sozinhos não têm credenciais separadas; diretórios e contas, sim. É por isso que a combinação recomendada para ambientes críticos é: contas separadas, estados separados e uma verificação automática de que o contexto está correto.'
          ),
          sl(
            'Como escolher',
            'Pergunte: qual o impacto de um erro? Experimentos pessoais e ambientes temporários de teste podem usar workspaces. Ambientes de longa duração com diferenças reais entre si pedem diretórios com módulos compartilhados. Produção e dados sensíveis pedem contas separadas, credenciais distintas e aprovações. Combine: diretório por ambiente + conta por ambiente + estado por diretório. Evite decidir só pelo conforto de digitar menos. Quem opera deve ver, no terminal e no pipeline, o nome do ambiente e da conta antes de aplicar. E mantenha os valores de cada ambiente em arquivos próprios, sem segredos, com revisão obrigatória por outra pessoa.'
          )
        ]
      },
      questions: [
        mc('q1', 'O que é um workspace nesta abordagem de separação de ambientes?', [
          'Um estado nomeado dentro do mesmo código e backend',
          'Uma conta de nuvem exclusiva para cada ambiente, com credenciais próprias',
          'Uma pasta no repositório com uma cópia completa do código de cada ambiente',
          'Uma cópia do provider ajustada para a região de cada ambiente'
        ], 'Workspace = estado nomeado para o mesmo código. Conta separada e pasta por ambiente são as outras abordagens, e provider é plugin.'),
        mc('q2', 'Qual abordagem oferece o isolamento mais forte entre dev e prod?', [
          'Contas separadas, com credenciais e permissões distintas',
          'Workspaces diferentes no mesmo backend e com as mesmas credenciais',
          'Nomes diferentes para os recursos dentro da mesma conta',
          'Um arquivo de variáveis por ambiente no mesmo diretório'
        ], 'Conta separada isola credenciais, permissões e impacto. As outras mantêm o mesmo acesso de fundo, então um erro ou vazamento alcança os dois.'),
        mc('q3', 'Uma pessoa estava no workspace dev, mas as credenciais carregadas eram da conta de produção, e aplicou o plano. Qual defesa evitaria o acidente?', [
          'Uma verificação que recusa a execução se ambiente e conta não combinam',
          'Aumentar o tamanho da mensagem do terminal ao trocar de workspace',
          'Compartilhar as credenciais de produção com o time, para que ninguém se confunda',
          'Usar um único estado para os ambientes, assim o estado seria o mesmo em qualquer lugar'
        ], 'Uma checagem automática de contexto e credenciais por ambiente evitam o erro humano. As outras alternativas não impedem aplicar na conta errada ou agravam o risco.'),
        fill('q4', 'Complete com o termo que designa um estado nomeado dentro do mesmo código e backend.', '<ferramenta> ___ select prod   # troca o estado ativo', ['workspace', 'workspaces'], 'O workspace é o espaço de trabalho nomeado de estado; trocar de workspace troca o estado usado pelas operações.'),
        mc('q5', 'Para copiar dados de produção para teste, qual prática é a mais adequada do ponto de vista de privacidade (LGPD em visão geral)?', [
          'Usar dados fictícios ou anonimizados no ambiente de teste',
          'Copiar os dados reais para dev, pois ele é interno e menos exposto',
          'Copiar os dados reais e apagar o histórico depois de uns dias',
          'Copiar os dados dos clientes mais antigos, que já não são usados'
        ], 'Dados pessoais reais fora do ambiente controlado ampliam risco; use fictícios ou anonimizados. A conveniência de dev interno ou o apagamento posterior não eliminam a exposição. Isso não substitui orientação jurídica.'),
        mc('q6', 'Qual abordagem deixa a diferença entre dev e prod visível no código revisado e no caminho dos arquivos?', [
          'Diretórios por ambiente chamando os mesmos módulos',
          'Workspaces, porque o nome do ambiente aparece sempre no código',
          'Um arquivo com condicionais para cada ambiente, no mesmo diretório',
          'Alterações manuais no console de cada ambiente, anotadas em um documento'
        ], 'Pastas por ambiente tornam as diferenças explícitas no repositório. O workspace ativo não aparece no código, condicionais gigantes escondem diferenças e mudanças manuais fogem do versionamento.'),
        mc('q7', 'Qual combinação é a mais recomendada para um ambiente de produção que trata dados de clientes?', [
          'Conta separada, credenciais próprias, estado próprio e aprovação para aplicar',
          'Mesma conta de dev, workspace prod e credenciais pessoais de quem desenvolve o código',
          'Mesmo estado de dev, com um prefixo prod nos nomes dos recursos',
          'Qualquer uma, desde que o código seja idêntico entre os ambientes'
        ], 'Produção pede isolamento forte e controle de aprovação. Compartilhar conta, estado ou credenciais mantém o risco, e código idêntico não substitui isolamento.'),
        fill('q8', 'Complete: um ambiente de teste não deve usar dados pessoais ___ de clientes.', 'ambiente de teste: usar dados ficticios, nunca dados ___ de clientes', ['reais', 'real'], 'Dados reais de pessoas não devem ir para ambientes de teste; use dados fictícios ou anonimizados.')
      ]
    },
    {
      id: 'ici-13-estrutura-de-repositorios',
      title: 'Estrutura de repositórios',
      goal: 'Organizar o código de infraestrutura em repositórios e pilhas, definir donos e medir o raio de impacto de uma mudança.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Pilhas: dividir a infraestrutura em partes',
            'Uma PILHA (stack) é um conjunto de recursos que se aplica e tem seu próprio estado, como um projeto de IaC independente: por exemplo a pilha de rede, a de banco, a da aplicação e a de monitoramento. Uma única pilha gigante tem problemas: o plano demora, qualquer mudança toca tudo, o estado vira um ponto único de falha e todos precisam de permissão para tudo. Dividir em pilhas por componente, com ciclos de vida parecidos (a rede muda pouco; a aplicação muda toda semana), limita o impacto e permite permissões mínimas por pilha. As pilhas se ligam por saídas e entradas ou por consulta (data sources): a pilha da aplicação lê o identificador da rede publicado pela pilha de rede.'
          ),
          sl(
            'Monorepo ou vários repositórios',
            'MONOREPO: um repositório com todas as pilhas e módulos. Prós: visão única, mudanças que atravessam várias pilhas em um só pedido de revisão, padrões e ferramentas comuns, fácil de buscar. Contras: crescimento, necessidade de regras de dono por pasta, pipelines que precisam rodar só o que mudou, e permissão de leitura ampla. VÁRIOS REPOSITÓRIOS (um por pilha ou por equipe): prós: permissões por repositório, ciclos de vida independentes, responsabilidade clara; contras: mudanças que atravessam vários repositórios exigem coordenação, risco de padrões divergentes. Não há resposta única: depende do tamanho do time, de como as equipes se dividem e da necessidade de isolamento. Em ambos os casos: um dono claro por pilha e módulo.'
          ),
          sl(
            'Donos e revisão',
            'Cada pilha e módulo precisa de um DONO: quem decide mudanças, responde por incidentes e revisa pedidos de alteração. Ferramentas de hospedagem de código permitem arquivos de donos (CODEOWNERS) que exigem a aprovação do dono para mudar uma pasta. Combine com ramo principal protegido (ninguém publica direto), revisão obrigatória por outra pessoa, verificações automáticas (formatação, validação, varredura de segredos, plano) antes do merge e aplicação por um pipeline com credenciais mínimas, não por notebooks pessoais. Isso materializa o princípio de que quem altera o código altera a produção: a mudança precisa de quatro olhos e de rastro de auditoria.'
          ),
          sl(
            'Raio de impacto (simulação)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O dicionário depende_de descreve cinco pilhas e de quem cada uma depende. A função afetadas calcula o RAIO DE IMPACTO: dado que uma pilha mudou, quais pilhas dependem dela direta ou indiretamente (repete até não crescer mais). O programa testa três mudanças e depois usa graphlib.TopologicalSorter para dar uma ordem segura de aplicação (dependências primeiro). Quanto mais "no fundo" a pilha está (como a rede), maior o raio.',
            `from graphlib import TopologicalSorter

# cada pilha (stack) -> pilhas das quais ela depende
depende_de = {
    "rede": [],
    "seguranca": ["rede"],
    "banco": ["rede", "seguranca"],
    "app": ["banco", "rede"],
    "monitoramento": ["app"],
}

def afetadas(mudou):
    quem = {mudou}
    cresceu = True
    while cresceu:
        cresceu = False
        for pilha, deps in depende_de.items():
            if pilha not in quem and quem & set(deps):
                quem.add(pilha)
                cresceu = True
    return quem

for pilha in ["monitoramento", "banco", "rede"]:
    a = afetadas(pilha)
    print(f"mudou {pilha:14} -> impacto em {len(a)} de {len(depende_de)}: {sorted(a)}")

print("ordem segura de aplicacao:", list(TopologicalSorter(depende_de).static_order()))

# Saida real desta execucao (Python 3, biblioteca padrao):
# mudou monitoramento  -> impacto em 1 de 5: ['monitoramento']
# mudou banco          -> impacto em 3 de 5: ['app', 'banco', 'monitoramento']
# mudou rede           -> impacto em 5 de 5: ['app', 'banco', 'monitoramento', 'rede', 'seguranca']
# ordem segura de aplicacao: ['rede', 'seguranca', 'banco', 'app', 'monitoramento']`
          ),
          sl(
            'Lendo a saída',
            'Mudar a pilha de monitoramento afeta só ela (1 de 5). Mudar o banco afeta banco, app e monitoramento (3 de 5). Mudar a rede afeta as 5. Conclusão prática: pilhas de base (rede, identidade, segurança) têm raio grande e exigem mais cuidado: revisão por mais pessoas, janelas de mudança e planos lidos com atenção; pilhas de ponta (aplicação, monitoramento) têm raio pequeno e podem mudar com mais frequência. A ordem de aplicação mostrada respeita as dependências: rede, segurança, banco, app, monitoramento. Destruir segue a ordem inversa.'
          ),
          sl(
            'Estrutura típica e erros comuns',
            'Estrutura típica de pastas: modulos/ (peças reutilizáveis), pilhas/ ou ambientes/ (o que se aplica, por ambiente), docs/ e testes/. Erros comuns: uma pilha para tudo; dividir demais (dezenas de pilhas minúsculas com dependências circulares); estado compartilhado entre pilhas; sem dono; pipeline que aplica tudo a cada mudança (em vez de só o que mudou); permissões amplas para todo o time; segredos em qualquer pasta. Correção: pilhas por ciclo de vida e responsabilidade, estado separado por pilha e ambiente, donos definidos, aplicação por pipeline com credenciais mínimas e plano revisado.'
          )
        ]
      },
      questions: [
        mc('q1', 'O que é uma pilha (stack) de infraestrutura?', [
          'Um conjunto de recursos aplicado em conjunto, com seu próprio estado',
          'Uma lista ordenada de commits aguardando revisão no repositório antes do merge',
          'Um tipo de recurso que armazena as saídas de todos os módulos',
          'Uma cópia do arquivo de bloqueio de providers por ambiente'
        ], 'A pilha é a unidade de aplicação e de estado, como um projeto independente. Fila de commits, tipo de recurso de saídas e cópias do bloqueio são outros assuntos.'),
        mc('q2', 'Por que dividir a infraestrutura em várias pilhas em vez de uma só?', [
          'Limita o impacto das mudanças e permite permissões mínimas por pilha',
          'Elimina a necessidade de arquivos de estado, que passam a ficar no provedor',
          'Torna dispensável a revisão de código, pois cada pilha é pequena',
          'Obriga cada pilha a usar uma ferramenta de IaC diferente'
        ], 'Pilhas menores reduzem raio de impacto, tempo e privilégios necessários. O estado continua existindo, a revisão continua necessária e a ferramenta pode ser a mesma.'),
        mc('q3', 'Um time precisa mudar três pilhas em uma única alteração coordenada e quer revisá-la em um só lugar. Qual organização facilita?', [
          'Monorepo, que permite um único pedido de revisão atravessando as pilhas',
          'Um repositório por pilha, que dá permissões separadas mas exige vários pedidos coordenados',
          'Nenhuma: mudanças em mais de uma pilha são proibidas pelas ferramentas',
          'Repositórios sem dono, para que qualquer pessoa possa aprovar rapidamente'
        ], 'Um monorepo permite alteração atômica entre pilhas. Vários repositórios exigem coordenação e não há proibição técnica nem benefício em não ter dono.'),
        fill('q4', 'Complete com o termo que designa o conjunto de componentes afetados por uma mudança em uma pilha.', 'mudou "rede" -> raio de ___ = 5 de 5 pilhas', ['impacto'], 'Raio de impacto é o alcance da mudança: quais pilhas e serviços dependem, direta ou indiretamente, do que foi alterado.'),
        mc('q5', 'A pilha de rede tem raio de impacto de 5 de 5, e a de monitoramento de 1 de 5. Qual é a conduta adequada?', [
          'Mais cuidado na rede: revisão ampliada e planos lidos com atenção',
          'Tratar as duas igualmente, pois o raio de impacto não deve influenciar o processo',
          'Aplicar a mudança na rede sem revisão, pois pilhas de base mudam pouco',
          'Aplicar mudanças no monitoramento com mais burocracia, por ter menos impacto'
        ], 'Quanto maior o raio, maior o risco e mais forte o controle. Tratar tudo igual ou relaxar justamente a pilha de maior risco inverte a prioridade.'),
        mc('q6', 'Qual é a função do arquivo de donos (como CODEOWNERS) em um repositório de IaC?', [
          'Exigir a aprovação das pessoas donas de uma pasta para que ela possa ser alterada',
          'Definir quais pessoas podem ler o arquivo de estado remoto',
          'Listar os providers que a pilha pode usar',
          'Guardar os nomes e e-mails dos clientes que usam a infraestrutura'
        ], 'O arquivo de donos amarra pastas a responsáveis pela revisão. Acesso ao estado, lista de providers e dados de clientes são assuntos distintos, e dados pessoais não pertencem ali.'),
        mc('q7', 'Qual prática de pipeline reduz o risco de aplicar mudanças em pilhas não relacionadas?', [
          'Rodar plano e aplicação só nas pilhas que mudaram e nas dependentes necessárias',
          'Aplicar todas as pilhas a cada commit, para manter tudo sincronizado',
          'Permitir que cada pessoa aplique pelo próprio notebook, para agilizar as entregas do time',
          'Usar um único estado para todas as pilhas e ignorar o que mudou'
        ], 'Escopo por mudança, com credenciais mínimas, limita o impacto. Aplicar tudo, aplicar do notebook e juntar estados ampliam risco e perdem rastreabilidade.'),
        fill('q8', 'Complete: ao destruir pilhas dependentes, a ordem é a ___ da ordem de criação.', 'criar: rede -> banco -> app   |   destruir: app -> banco -> rede (ordem ___)', ['inversa', 'reversa', 'oposta'], 'Quem depende de outra é removido primeiro; a ordem de destruição é a inversa da de criação.')
      ]
    },
    {
      id: 'ici-14-importar-infraestrutura-existente',
      title: 'Importar infraestrutura existente',
      goal: 'Trazer recursos criados à mão para o código e o estado, entendendo o risco de mudança acidental e a leitura do plano após importar.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: recursos que já existem',
            'Muita infraestrutura nasce à mão, pelo console da nuvem, antes de alguém adotar IaC. Para passar a gerenciá-la por código, não basta escrever um bloco resource igual ao que existe: sem vínculo, a ferramenta não sabe que aquele servidor existente é o que o bloco descreve, planeja CRIAR um novo e deixa o antigo órfão (duplicado, com custo e sem dono). A solução é IMPORTAR: informar à ferramenta "o recurso real com este identificador corresponde a este endereço do código". A importação grava a associação no ESTADO; ela não cria nem altera o recurso real e também não escreve o código por você (conforme a documentação da ferramenta na versão em uso; algumas permitem gerar um rascunho do código, que precisa de revisão).'
          ),
          sl(
            'O passo a passo seguro',
            '1) Faça um inventário do recurso real: identificador e atributos relevantes. 2) Escreva um bloco resource que descreva o recurso, com um endereço claro. 3) Execute a importação, ligando o endereço ao identificador (ilustrativo abaixo, não executado aqui). 4) Rode o plano e LEIA: qualquer diferença entre o código e o recurso real aparecerá como alteração. 5) Ajuste o código até o plano mostrar ZERO mudanças (ou só as intencionais). 6) Só então aplique mudanças, em passos pequenos e revisados. 7) Ative proteções: proteção contra exclusão para recursos críticos e etiquetas de dono. Importar não deve vir junto de mudanças de comportamento no mesmo passo.',
            `# ilustrativo, nao executado aqui (sintaxe varia: confira a documentacao)
resource "exemplo_servidor" "app" {
  tamanho = "medio"
  porta   = 8080
  backup  = false
}

# importar: liga o endereco ao identificador real
#   <ferramenta> import exemplo_servidor.app srv-77
# depois: ler o plano ate nao haver mudancas nao intencionais`
          ),
          sl(
            'O risco: mudança acidental',
            'O maior perigo é importar e já aplicar. Se o seu bloco difere do recurso real (um atributo esquecido, um valor diferente), o plano mostrará uma ALTERAÇÃO, e aplicá-la mudaria o recurso em produção, às vezes substituindo-o (recriar, com perda de dados). Casos típicos: o código diz tamanho pequeno e o real é médio; um atributo que o código não declara volta ao padrão; etiquetas e configurações de segurança que o console tinha e o código omitiu. Por isso a regra de ouro: depois de importar, o primeiro plano deve ser lido com ceticismo, e o código deve ser ajustado para espelhar o real ANTES de qualquer aplicação. Se o recurso for crítico, faça cópia de segurança antes.'
          ),
          sl(
            'Simulando a importação',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O dicionário real representa o que existe de verdade (servidor srv-77: médio, porta 8080, sem backup). estado começa vazio. A função plano compara o código com o real através do estado: se o endereço não está no estado, planeja criar; senão compara atributo por atributo. Três momentos: (1) sem importar, (2) depois de importar, com um código que diverge do real (tamanho pequeno), e (3) depois de ajustar o código ao real. Importar é só escrever a associação endereço -> id no estado.',
            `# o que existe de verdade (criado a mao)
real = {"srv-77": {"tipo": "servidor", "tamanho": "medio", "porta": 8080, "backup": False}}
estado = {}

def plano(codigo, estado, real):
    linhas = []
    for endereco, cfg in codigo.items():
        if endereco not in estado:
            linhas.append(f"+ criar {endereco}")
            continue
        atual = real[estado[endereco]]
        for k, v in cfg.items():
            if atual.get(k) != v:
                linhas.append(f"~ {endereco}.{k}: {atual.get(k)!r} -> {v!r}")
    return linhas or ["sem mudancas"]

codigo = {"servidor.app": {"tamanho": "pequeno", "porta": 8080}}
print("1) sem importar:", plano(codigo, estado, real))
estado["servidor.app"] = "srv-77"                      # importar: liga endereco -> id
print("2) importado, codigo divergente:", plano(codigo, estado, real))
codigo["servidor.app"] = {"tamanho": "medio", "porta": 8080, "backup": False}   # ajusta ao real
print("3) codigo alinhado:", plano(codigo, estado, real))

# Saida real desta execucao (Python 3, biblioteca padrao):
# 1) sem importar: ['+ criar servidor.app']
# 2) importado, codigo divergente: ["~ servidor.app.tamanho: 'medio' -> 'pequeno'"]
# 3) codigo alinhado: ['sem mudancas']`
          ),
          sl(
            'Lendo a saída',
            'Passo 1: sem importar, o plano quer CRIAR servidor.app, e o servidor real continuaria existindo sozinho (duplicação). Passo 2: depois de importar, o plano não cria nada, mas mostra uma alteração no tamanho (de médio para pequeno): um aviso de que o código está errado, não uma ordem. Aplicar mudaria o servidor real. Passo 3: o código foi ajustado para descrever o real (médio, porta 8080, sem backup) e o plano mostra ZERO mudanças: o código agora é uma descrição fiel. Só a partir daí mudanças intencionais (por exemplo, ligar o backup) são feitas, em um commit próprio e revisado.'
          ),
          sl(
            'Boas práticas, segurança e erros comuns',
            'Importe em etapas pequenas, recurso a recurso ou por componente. Revise o código gerado automaticamente, se houver: ele pode incluir valores sensíveis lidos da plataforma, que NÃO devem ser commitados em texto puro. Depois de importar, aproveite para aplicar o padrão de segurança (criptografia, acesso mínimo, etiquetas) por mudanças separadas e revisadas. Faça a importação em ambiente de teste primeiro quando possível. Erros comuns: importar sem ler o plano; importar o mesmo recurso em dois estados ou dois endereços (dois projetos disputando o recurso); aplicar correções de segurança misturadas com a importação; esquecer proteção contra exclusão em recursos críticos e dados de clientes.'
          )
        ]
      },
      questions: [
        mc('q1', 'O que a importação faz?', [
          'Grava no estado a ligação entre um endereço do código e um recurso real que já existe',
          'Cria um novo recurso idêntico ao existente e apaga o antigo na sequência',
          'Escreve o código completo e seguro do recurso, sem necessidade de revisão',
          'Altera o recurso real para que ele corresponda ao código imediatamente'
        ], 'A importação apenas liga endereço e identificador no estado, sem criar nem alterar o recurso real, e o código ainda precisa ser escrito e conferido.'),
        mc('q2', 'Você escreveu o bloco resource de um servidor existente, mas não importou. O que o plano tende a mostrar?', [
          'A criação de um novo servidor, deixando o existente fora do controle',
          'Nenhuma mudança, pois a ferramenta descobre sozinha os recursos existentes',
          'A destruição do servidor existente, por ele não estar no estado',
          'Um erro obrigatório que impede qualquer plano até a importação ser feita'
        ], 'Sem vínculo no estado, o bloco é tratado como recurso novo. A ferramenta não descobre sozinha o que existe, não destrói o que não conhece e não bloqueia o plano.'),
        mc('q3', 'Depois de importar, o plano mostra uma alteração no tamanho do servidor, de médio para pequeno. Qual é a conclusão correta?', [
          'O código diverge do real: ajustar o código antes de aplicar qualquer coisa',
          'O plano está errado e deve ser ignorado, pois a importação já validou o recurso',
          'É preciso aplicar de imediato para sincronizar o estado com o real',
          'O servidor real está com defeito e o código está certo, então basta recriá-lo'
        ], 'A diferença indica que o código não descreve o real; aplicar mudaria produção por acidente. Ignorar, aplicar de imediato ou assumir que o real está errado são condutas arriscadas.'),
        fill('q4', 'Complete com o objetivo do primeiro plano após importar: zero ___ não intencionais.', 'objetivo: depois de importar, o plano deve mostrar zero ___ nao intencionais', ['mudancas', 'mudanças', 'alteracoes', 'alterações'], 'O código deve espelhar o real até o plano não mostrar mudanças que ninguém pretendia.'),
        mc('q5', 'Qual é o risco de importar e já corrigir configurações de segurança no mesmo passo?', [
          'Fica difícil separar o efeito da importação do das mudanças, o que aumenta o risco',
          'A ferramenta recusa mudanças de segurança logo após uma importação, por precaução',
          'O recurso importado perde seu identificador original e ganha outro gerado pela ferramenta',
          'As mudanças só valem se o estado for apagado antes'
        ], 'Passos pequenos permitem revisar e reverter cada efeito. Não há bloqueio automático, perda de identificador nem exigência de apagar o estado.'),
        mc('q6', 'Uma ferramenta gerou automaticamente um rascunho de código a partir do recurso existente. O que fazer antes de commitar?', [
          'Revisar o código, externalizando valores sensíveis, e conferir o plano',
          'Commitar direto, pois o código gerado reflete exatamente o que existe na plataforma',
          'Apagar o arquivo de estado para impedir que o rascunho vaze valores',
          'Aplicar em produção primeiro e revisar depois do resultado'
        ], 'Código gerado pode conter valores sensíveis ou escolhas inadequadas e precisa de revisão e de plano limpo. Commitar às cegas, apagar o estado ou aplicar antes de revisar são riscos.'),
        mc('q7', 'Dois projetos importaram o mesmo servidor, cada um em seu estado. Qual é o problema?', [
          'Os dois disputam o recurso e podem desfazer as mudanças um do outro',
          'O servidor é duplicado automaticamente pela plataforma para atender aos dois estados',
          'O segundo estado é invalidado automaticamente pela ferramenta',
          'Não há problema, pois estados diferentes não se influenciam entre si'
        ], 'Um recurso deve ter um único dono de estado; dois donos geram conflito e mudanças contraditórias. A plataforma não duplica e a ferramenta não invalida estados.'),
        fill('q8', 'Complete: ao importar, o endereço do código é associado ao ___ do recurso real.', 'importar exemplo_servidor.app srv-77   # srv-77 e o ___ do recurso', ['identificador', 'id'], 'A importação liga o endereço ao identificador (id) do recurso existente na plataforma.')
      ]
    },
    {
      id: 'ici-15-refatoracao-segura-de-codigo-e-estado',
      title: 'Refatoração segura de código e estado',
      goal: 'Renomear e mover recursos sem destruí-los, usando mapeamento no estado e revisando o plano até zero mudanças.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Refatorar é mudar o código sem mudar a infraestrutura',
            'REFATORAR é reorganizar o código (renomear, mover para um módulo, dividir arquivos) sem alterar o que existe de fato. Em programação comum isso é seguro porque o compilador reclama de nomes quebrados. Em IaC há uma armadilha: a ligação entre o código e o recurso real passa pelo ENDEREÇO registrado no estado (como servidor.web). Se você renomeia o bloco para servidor.app, o estado ainda tem servidor.web e o código agora fala de servidor.app. Para a ferramenta isso parece: um recurso (web) que não está mais no código, a ser DESTRUÍDO, e um recurso novo (app), a ser CRIADO. O servidor real seria apagado e recriado, com possível perda de dados e indisponibilidade, só por causa de um nome.'
          ),
          sl(
            'Mapear o endereço antigo para o novo',
            'A solução é dizer à ferramenta que o recurso antigo e o novo endereço são a MESMA coisa. Há duas formas gerais. (1) Declarativa, no próprio código: um bloco de movimentação (moved, no Terraform/OpenTofu) que registra "de servidor.web para servidor.app"; fica no repositório, é revisável e vale para todos os ambientes que aplicarem depois. (2) Imperativa, no estado: um comando que move o endereço no arquivo de estado (conforme a documentação da ferramenta na versão em uso); é pontual, precisa ser repetido em cada estado e é mais fácil de errar. Prefira a forma declarativa quando disponível. Qualquer que seja a forma, faça cópia de segurança do estado antes e rode o plano para conferir.',
            `# ilustrativo, nao executado aqui
moved {
  from = exemplo_servidor.web
  to   = exemplo_servidor.app
}

resource "exemplo_servidor" "app" {   # renomeado no codigo
  nome = "web-1"
}`
          ),
          sl(
            'Outros movimentos comuns',
            'Além de renomear: mover um recurso para dentro de um módulo (o endereço passa a ter o prefixo do módulo), tirar um recurso de dentro de um módulo, trocar count por for_each (os endereços de índice viram endereços de chave) e dividir uma pilha em duas (o recurso sai de um estado e entra em outro: operação mais delicada, com cópia dos estados e bloqueio nos dois). Todos têm o mesmo princípio: a identidade do recurso real fica em um endereço no estado, e é preciso atualizar essa identidade para acompanhar o código. Atenção a mudanças que também alteram atributos: isso é refatoração MAIS alteração; separe em passos.'
          ),
          sl(
            'Simulando a refatoração',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. plano compara os endereços do estado com os do código: o que só está no código é criado (+), o que só está no estado é destruído (-). O estado tem servidor.web e banco.principal; o código renomeado tem servidor.app e banco.principal. Primeiro rodamos o plano sem mapeamento: aparece uma criação e uma destruição. Depois aplicamos o mapeamento movidos (de servidor.web para servidor.app) às chaves do estado, e o plano fica vazio, com o identificador real srv-1 preservado.',
            `def plano(estado, codigo):
    criar = sorted(set(codigo) - set(estado))
    destruir = sorted(set(estado) - set(codigo))
    return [f"+ {c}" for c in criar] + [f"- {d}" for d in destruir] or ["sem mudancas"]

estado = {"servidor.web": "srv-1", "banco.principal": "db-1"}
codigo_renomeado = {"servidor.app": 1, "banco.principal": 1}   # renomeamos web -> app

print("renomeou so no codigo:", plano(estado, codigo_renomeado))

movidos = {"servidor.web": "servidor.app"}                     # mapeamento (moved)
def aplicar_movimentos(estado, movidos):
    return {movidos.get(k, k): v for k, v in estado.items()}

estado2 = aplicar_movimentos(estado, movidos)
print("com mapeamento:     ", plano(estado2, codigo_renomeado))
print("id preservado:", estado2["servidor.app"])

# Saida real desta execucao (Python 3, biblioteca padrao):
# renomeou so no codigo: ['+ servidor.app', '- servidor.web']
# com mapeamento:      ['sem mudancas']
# id preservado: srv-1`
          ),
          sl(
            'Lendo a saída',
            'Sem mapeamento, o plano propõe "+ servidor.app" e "- servidor.web": para a ferramenta, apagar o servidor atual e criar um novo. Com o mapeamento, o estado passa a usar o endereço novo servidor.app apontando para o MESMO identificador real (srv-1), e o plano mostra "sem mudancas": a refatoração foi segura. O critério de sucesso de qualquer refatoração em IaC é sempre este: o plano seguinte deve mostrar ZERO mudanças. Se aparecer qualquer criação ou destruição inesperada, pare e investigue antes de aplicar.'
          ),
          sl(
            'Rede de segurança',
            'Antes de refatorar: estado com versionamento e cópia recente; mudança em ramo próprio com revisão por outra pessoa; recursos críticos (bancos, armazenamentos de dados) com proteção contra exclusão ligada, que faz o plano FALHAR em vez de apagar; execução do plano em ambiente de teste primeiro. Durante: um movimento por vez, ou poucos relacionados. Depois: plano com zero mudanças, e só então remover os blocos de mapeamento quando todos os estados já aplicaram (conforme a política do time). Erros comuns: renomear no código e aplicar direto; esquecer de mapear em um dos ambientes; misturar refatoração com mudança de comportamento; aplicar com o plano mostrando "destruir" sem ler.'
          )
        ]
      },
      questions: [
        mc('q1', 'Você renomeou um bloco resource de servidor.web para servidor.app, sem mais nada. O que o plano tende a propor?', [
          'Destruir servidor.web e criar servidor.app, pois o endereço registrado no estado deixou de existir',
          'Nenhuma mudança, pois a ferramenta reconhece o recurso pelas características',
          'Apenas renomear o servidor na plataforma, mantendo o mesmo identificador',
          'Um erro de sintaxe, porque nomes de blocos não podem ser alterados'
        ], 'A identidade no estado é o endereço; mudá-lo no código parece remoção e criação. Não há reconhecimento por características e renomear não é erro de sintaxe.'),
        mc('q2', 'Qual é o critério de sucesso de uma refatoração segura de código de IaC?', [
          'O plano seguinte mostra zero mudanças',
          'O plano mostra a criação dos recursos renomeados e a remoção dos antigos',
          'O estado foi apagado e recriado a partir do código novo',
          'O código ficou mais curto do que a versão anterior'
        ], 'Refatorar não deve alterar a infraestrutura: plano sem mudanças. Recriar, apagar estado e encurtar o código não medem isso.'),
        mc('q3', 'Qual das opções descreve o mapeamento declarativo de endereços?', [
          'Um bloco no código que liga o endereço antigo ao novo do recurso movido',
          'Um comando que edita o arquivo de estado uma única vez, no computador de quem o executou',
          'Uma variável de ambiente que faz a ferramenta ignorar os nomes dos blocos',
          'Um arquivo de bloqueio que associa os providers aos recursos movidos'
        ], 'A forma declarativa fica no repositório, revisável e reaplicável a vários estados. O comando pontual é a forma imperativa, e variável de ambiente e arquivo de bloqueio não servem a isso.'),
        fill('q4', 'Complete com o bloco que registra a movimentação de um endereço para outro, sem destruir o recurso.', '___ {\n  from = exemplo_servidor.web\n  to   = exemplo_servidor.app\n}', ['moved'], 'moved é o bloco declarativo de movimentação; o recurso real é preservado e só o endereço no estado muda.'),
        mc('q5', 'Por que a proteção contra exclusão em bancos de dados ajuda durante refatorações?', [
          'Faz o plano falhar se algo tentar apagar o recurso',
          'Cria automaticamente uma cópia idêntica do banco antes de cada plano',
          'Impede qualquer alteração no banco, inclusive as intencionais e revisadas',
          'Remove a necessidade de ler o plano antes de aplicar'
        ], 'A proteção barra a exclusão acidental e dá uma segunda chance. Não cria cópias sozinha, não impede alterações permitidas e não dispensa a leitura do plano.'),
        mc('q6', 'Trocar count por for_each em um recurso existente exige qual cuidado?', [
          'Mapear os endereços de índice para os de chave, para não destruir e recriar',
          'Apagar o estado, porque os endereços de índice deixam de existir',
          'Nenhum cuidado extra, pois a ferramenta converte os endereços sozinha, qualquer que seja o recurso',
          'Trocar o provider usado, pois for_each só funciona em outro plugin'
        ], 'Os endereços mudam de forma (índice para chave) e é preciso mapeá-los; caso contrário o plano propõe destruir e criar. Não se apaga o estado nem se troca o provider.'),
        mc('q7', 'Qual é o procedimento mais seguro ao refatorar um recurso em produção?', [
          'Copiar o estado, mudar em ramo revisado, testar em dev e aplicar só com plano sem mudanças',
          'Refatorar direto em produção fora do horário comercial e conferir o resultado depois da aplicação',
          'Misturar a refatoração com um ajuste de configuração para economizar tempo',
          'Aplicar o plano mesmo com destruições, confiando que a ferramenta recria igual'
        ], 'Cada etapa reduz o risco: cópia, revisão, teste, plano limpo. As outras abordagens expõem produção ou misturam causas.'),
        fill('q8', 'Complete: ao refatorar, o plano ideal indica zero ___.', 'resultado esperado da refatoracao: plano com zero ___', ['mudancas', 'mudanças', 'alteracoes', 'alterações'], 'Sem alterações, criações ou destruições: o código mudou, mas a infraestrutura permaneceu igual.')
      ]
    },
    {
      id: 'ici-16-lendo-um-plano-em-profundidade',
      title: 'Lendo um plano em profundidade',
      goal: 'Interpretar um plano (criar, alterar, substituir, destruir), saber o que causa substituição e ler valores desconhecidos com ceticismo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O plano é a sua última barreira',
            'No nível iniciante você viu que o PLANO mostra o que a ferramenta fará antes de fazê-lo. Aqui aprendemos a lê-lo com profundidade, porque ele é o ponto de revisão mais importante: quem aprova um plano sem ler aprova qualquer coisa. Cada recurso no plano tem uma AÇÃO: CRIAR (não existe e passa a existir), ALTERAR no lugar (existe e um atributo muda sem recriar), SUBSTITUIR (destruir e criar de novo, porque o atributo alterado não pode mudar em um recurso existente) e DESTRUIR (existe e sai do código ou do estado). Em saídas de ferramentas costuma haver símbolos: + criar, ~ alterar, - destruir e uma indicação de substituição (conforme a documentação da ferramenta na versão em uso). Ao final há um resumo com as contagens.'
          ),
          sl(
            'O que causa substituição',
            'Alguns atributos só podem ser definidos na criação: mudar a zona de disponibilidade de um servidor, o nome de um banco, a rede de um recurso. Para a plataforma, a única forma de "mudar" é apagar e criar outro. O plano marca esses atributos como "forçam a substituição". Consequências: o recurso antigo é destruído (dados do disco podem ser perdidos), o identificador muda (quem dependia do identificador antigo pode precisar ser atualizado ou também substituído, em cascata), e pode haver indisponibilidade entre a destruição e a criação. Por isso, substituição de recursos com dados (banco, disco, armazenamento) é um sinal vermelho: pare, entenda e planeje (cópia de segurança, proteção contra exclusão, janela de mudança).'
          ),
          sl(
            'Valores conhecidos só após aplicar',
            'Alguns valores só existem depois que o recurso é criado: o identificador, o endereço IP atribuído, a data de criação. No plano eles aparecem como "(conhecido após aplicar)" (ou expressão equivalente). Isso é normal para recursos NOVOS. Mas fique atento: se um atributo desconhecido alimenta o argumento de outro recurso, o plano não consegue dizer exatamente o que acontecerá com este, e a ferramenta pode planejar substituí-lo. Chaves de for_each e a quantidade de count precisam ser conhecidas já no plano. Leia "desconhecido" como "não sei dizer ainda": não é erro, mas exige atenção ao que depende dele.'
          ),
          sl(
            'Um plano simulado e um diff',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. A função acao decide a ação para cada recurso: sem desejado é destruir; sem atual é criar; se nenhum atributo mudou é sem mudança; se mudou algum atributo da lista FORCA_SUBSTITUICAO (aqui, zona) é substituir; senão é alterar. Em seguida usamos difflib.unified_diff, comparando as duas versões em JSON formatado: linhas com + são acréscimos e com - são removidas. A zona mudou de a para b (força substituição), o tamanho mudou, uma etiqueta nova entrou e o id aparece como desconhecido.',
            `import json, difflib

atual = {"nome": "web-1", "tamanho": "pequeno", "zona": "a", "tags": {"time": "plataforma"}}
desejado = {"nome": "web-1", "tamanho": "medio", "zona": "b", "tags": {"time": "plataforma", "custo": "app"}}
FORCA_SUBSTITUICAO = {"zona"}          # mudar estes atributos exige recriar o recurso
DESCONHECIDO = "(conhecido apos aplicar)"

def acao(atual, desejado):
    if desejado is None:
        return "destruir"
    if atual is None:
        return "criar"
    mudou = {k for k in desejado if atual.get(k) != desejado[k]}
    if not mudou:
        return "sem mudanca"
    return "substituir" if mudou & FORCA_SUBSTITUICAO else "alterar"

for rotulo, a, d in [("servidor.web", atual, desejado), ("servidor.novo", None, desejado),
                     ("servidor.velho", atual, None), ("servidor.igual", atual, atual)]:
    print(f"{rotulo:15} -> {acao(a, d)}")

desejado["id"] = DESCONHECIDO
antes = json.dumps(atual, indent=2, sort_keys=True).splitlines()
depois = json.dumps(desejado, indent=2, sort_keys=True).splitlines()
print("\\n".join(difflib.unified_diff(antes, depois, "atual", "desejado", lineterm="", n=0)))

# Saida real desta execucao (Python 3, biblioteca padrao):
# servidor.web    -> substituir
# servidor.novo   -> criar
# servidor.velho  -> destruir
# servidor.igual  -> sem mudanca
# --- atual
# +++ desejado
# @@ -1,0 +2 @@
# +  "id": "(conhecido apos aplicar)",
# @@ -3,0 +5 @@
# +    "custo": "app",
# @@ -6,2 +8,2 @@
# -  "tamanho": "pequeno",
# -  "zona": "a"
# +  "tamanho": "medio",
# +  "zona": "b"`
          ),
          sl(
            'Lendo a saída',
            'O servidor.web muda de tamanho (pequeno para médio) e de zona (a para b); como a zona está na lista que força substituição, a ação é SUBSTITUIR, não alterar: o tamanho sozinho seria uma alteração, mas a zona decide. servidor.novo seria criado, servidor.velho destruído e servidor.igual não muda. O diff mostra exatamente o que difere, linha a linha, incluindo a etiqueta "custo" acrescentada e o id marcado como desconhecido. Ler assim, linha a linha, revela o que o resumo esconde: uma contagem "1 a substituir" pode ser o banco de produção.'
          ),
          sl(
            'Ler com ceticismo: lista de verificação',
            '1) O resumo bate com o que eu pretendia mudar? 2) Há recursos sendo destruídos ou substituídos que eu não toquei no código? Se sim, investigue (provider atualizado? deriva? endereço renomeado? count com lista alterada?). 3) Algum recurso com dados está sendo substituído? 4) Algum atributo de segurança está ficando mais frouxo (acesso público, criptografia desligada, regra aberta ao mundo)? 5) Há valores sensíveis impressos? 6) Quem revisa é outra pessoa, que lê o plano e não só o código? Guardar o plano revisado e aplicar exatamente aquele plano (e não recalcular) evita que o estado real mude entre a revisão e a aplicação. Dados de exemplo: fictícios.'
          )
        ]
      },
      questions: [
        mc('q1', 'Qual é a diferença entre alterar e substituir um recurso?', [
          'Alterar muda no lugar; substituir destrói e cria de novo o recurso',
          'Alterar destrói e cria de novo; substituir só muda um atributo no lugar e mantém o identificador',
          'Alterar vale para recursos pagos e substituir para os gratuitos',
          'Não há diferença: são nomes diferentes para a mesma ação do plano'
        ], 'Alterar mantém o recurso e seu identificador; substituir recria. As demais alternativas invertem ou inventam as definições.'),
        mc('q2', 'Um plano indica que um banco de dados de produção será substituído por causa da mudança de nome. Qual é a conduta mais adequada?', [
          'Parar, entender o impacto e planejar cópia de segurança antes de aplicar',
          'Aplicar, pois a ferramenta recria o banco com os mesmos dados automaticamente',
          'Aplicar fora do horário comercial para reduzir o número de usuários afetados',
          'Remover o resumo do plano para que ele não alarme o time'
        ], 'Substituir recursos com dados é sinal vermelho: dados podem ser perdidos. A ferramenta não preserva dados por conta própria, horário não resolve o risco e esconder o resumo piora.'),
        mc('q3', 'O que significa um atributo marcado como conhecido apenas após aplicar?', [
          'O valor só existirá depois que o recurso for criado, como um identificador',
          'O valor está sendo ocultado do plano por ser sensível, e aparecerá só na aplicação',
          'O valor é inválido e a aplicação vai falhar assim que o plano for aprovado',
          'O valor foi calculado pelo plano anterior e precisa ser recalculado antes de revisar o plano'
        ], 'Valores gerados pela plataforma na criação só existem depois da aplicação. Não é ocultação de segredos, nem erro.'),
        fill('q4', 'Complete com o símbolo de um recurso que será criado em um plano.', '___ servidor.novo   # recurso a criar (um sinal no inicio da linha)', ['+', 'mais'], 'O sinal + indica criação; ~ indica alteração no lugar e - indica destruição.'),
        mc('q5', 'O plano mostra um servidor sendo destruído e recriado, mas você só mudou um comentário no código. Qual é a hipótese mais útil para investigar?', [
          'Deslocamento de índices, renomeação de endereço, provider atualizado ou deriva',
          'A ferramenta está com defeito, e o plano deve ser ignorado até que ela seja atualizada',
          'O comentário alterou a configuração do servidor na plataforma',
          'A recriação é sempre normal quando o código é salvo de novo'
        ], 'Mudanças inesperadas têm causas investigáveis: índices, endereços, versão de provider, alteração fora do código. Ignorar ou presumir normalidade é arriscado, e comentários não alteram infraestrutura.'),
        mc('q6', 'Por que é recomendável aplicar exatamente o plano que foi revisado?', [
          'Garante que nada mudou entre a revisão e a aplicação',
          'Evita que o plano precise ser gerado de novo para qualquer ambiente',
          'Dispensa o bloqueio do estado durante a aplicação',
          'Impede que recursos sejam substituídos'
        ], 'O plano salvo é o artefato aprovado; recalcular pode incluir mudanças novas. Não dispensa bloqueio e não impede substituições.'),
        mc('q7', 'Qual é a verificação prioritária ao revisar um plano antes de aprovar?', [
          'Se há destruições ou substituições que não estavam previstas na mudança',
          'Se o plano tem poucas linhas, o que indica uma mudança de baixo risco',
          'Se os recursos aparecem em ordem alfabética, o que facilita a leitura',
          'Se o plano foi gerado em um computador com a mesma versão do editor de texto'
        ], 'Destruições e substituições inesperadas são o principal sinal de risco. O tamanho do plano não mede o risco, a ordem alfabética é cosmética e o editor de texto é irrelevante.'),
        fill('q8', 'Complete com a ação do plano em que o recurso é destruído e criado de novo.', 'zona: a -> b   # forca a ___ do recurso (destruir e criar)', ['substituicao', 'substituição', 'substituir'], 'Substituição: destruir e criar de novo, quando um atributo não pode ser alterado em um recurso existente.')
      ]
    },
    {
      id: 'ici-59-depurando-iac-erros-e-bloqueios-travados',
      title: 'Depurando IaC: erros e bloqueios travados',
      goal: 'Ler mensagens de erro de IaC, classificar a causa (autenticação, permissão, limite de API, ciclo, bloqueio) e agir com segurança.',
      xp: 20,
      intro: {
        slides: [
          sl('Ler o erro antes de agir', 'Depurar é descobrir por que a ferramenta recusou ou falhou. A mensagem de erro costuma dizer três coisas: O QUÊ falhou (qual recurso ou etapa), ONDE (arquivo, linha, endereço do recurso) e POR QUÊ (um código ou uma frase da API do provedor). Erros em cascata são comuns: um problema raiz gera vários erros depois dele, então leia o PRIMEIRO erro, não o último. Um erro comum de iniciante é rodar de novo, sem ler, torcendo para passar, ou "resolver" dando poder demais à conta. Neste curso você já viu o plano em detalhe em «Lendo um plano em profundidade»: o plano aponta o que vai mudar; o erro aponta por que a mudança não pôde acontecer.'),
          sl('Autenticação, permissão e limite de API', 'AUTENTICAÇÃO responde "quem é você?": falha quando a credencial falta, está errada ou expirou (código 401 é típico). A correção é renovar a credencial temporária, nunca colar uma chave permanente no código. PERMISSÃO (autorização) responde "o que você pode fazer?": a identidade é conhecida, mas não tem direito àquela ação (código 403 é típico). A correção é conceder SÓ a ação que faltou, seguindo o privilégio mínimo, e não um papel de administrador. LIMITE DE API (taxa) acontece quando a ferramenta faz chamadas demais em pouco tempo (código 429 é típico): a correção é reduzir o paralelismo e tentar de novo com espera crescente. Cada provedor muda códigos e textos: confira a documentação do provedor.'),
          sl('Dependência circular', 'Dependência circular acontece quando A precisa de B e B precisa de A: a ferramenta não encontra uma ordem de criação possível, e a mensagem cita a palavra "cycle" ou "circular" com os endereços envolvidos (mais adiante no curso você verá as dependências implícitas e explícitas em detalhe). Exemplo típico: dois grupos de regras de rede que citam o outro. Correção: quebrar o ciclo, separando a parte mútua em um terceiro recurso (as regras de cada lado viram recursos próprios que dependem dos dois grupos) ou repensando qual lado precisa conhecer o outro. Adicionar mais dependências explícitas não resolve: só aumenta o nó.'),
          sl('Estado bloqueado ou travado', 'Em «Estado remoto e bloqueio» você viu que a ferramenta trava o estado enquanto alguém aplica. Se a execução morre no meio (pipeline cancelado, rede caiu), o bloqueio pode ficar preso e a próxima execução diz que o bloqueio está em uso, com um identificador. O caminho seguro: 1) CONFIRMAR que ninguém está aplicando de verdade (olhar o pipeline e perguntar à equipe); 2) só então usar o comando de liberação forçada, conforme a documentação da ferramenta, informando o identificador daquele bloqueio; 3) rodar o plano de novo para ver o que ficou pela metade. Liberar às cegas pode deixar duas execuções alterando o mesmo estado e corrompê-lo. Apagar o arquivo de estado para "destravar" é o pior atalho: a ferramenta passa a ignorar o que já existe.', `# ilustrativo, nao executado aqui (conferir a documentacao da ferramenta)
# 1. confirme: nenhum pipeline/colega aplicando
# 2. libere SO aquele bloqueio, pelo identificador:
#    ferramenta force-unlock <ID-DO-BLOQUEIO>
# 3. rode o plano de novo e leia o resultado`),
          sl('Registros de depuração e ambiente isolado', 'Quando a mensagem não basta, ligue registros detalhados (nível de depuração, geralmente por uma variável de ambiente; veja a documentação da ferramenta). Cuidado: esses registros podem conter cabeçalhos com tokens, respostas da API, nomes e e-mails. Use no seu ambiente de teste, mascare ou revise o texto antes de anexar em chamado ou chat, nunca deixe ligado em pipeline com registros públicos e desligue depois. Se o registro puder conter dado pessoal, a LGPD (Lei 13.709/2018, em visão geral; não substitui orientação jurídica) pede cuidado com quem o vê e por quanto tempo fica guardado. Para REPRODUZIR o problema: reduza o código ao menor trecho que ainda falha e rode em um ambiente isolado (conta de teste, dados fictícios, credencial descartável), nunca em produção nem com cópia de dados reais.'),
          sl('Simulação: diagnóstico por mensagem', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. A lista REGRAS liga um padrão de texto (expressão regular) a uma categoria e a uma ação. diagnosticar() testa as regras na ordem e devolve a primeira que casar; sem casamento, devolve um diagnóstico genérico. mascarar() troca o valor de token=, senha= ou secret= por *** antes de a linha ir para um chamado. A saída foi obtida de verdade; os valores são fictícios.', `import re

REGRAS = [
    (r"401|expired token|invalid credentials", "autenticacao",
     "A ferramenta nao sabe quem voce e: credencial ausente, errada ou expirada. Renove a credencial temporaria."),
    (r"403|access denied|not authorized", "permissao",
     "Sabe quem voce e, mas a identidade nao pode essa acao. Conceda SO a acao faltante, nao um papel de administrador."),
    (r"429|rate limit|throttl", "limite de API",
     "Muitas chamadas em pouco tempo. Reduza o paralelismo e tente de novo com espera crescente."),
    (r"cycle|circular", "dependencia circular",
     "A depende de B e B depende de A. Quebre o ciclo: separe o recurso ou use um terceiro recurso."),
    (r"state lock|lock held|lock id", "estado bloqueado",
     "Alguem (ou um pipeline) segura o bloqueio. Confirme que ninguem esta aplicando ANTES de liberar."),
]

def diagnosticar(mensagem):
    texto = mensagem.lower()
    for padrao, categoria, acao in REGRAS:
        if re.search(padrao, texto):
            return categoria, acao
    return "desconhecido", "Leia a primeira mensagem de erro, reduza o caso e reproduza em ambiente isolado."

def mascarar(linha):
    return re.sub(r"(token|senha|secret)=\\S+", r"\\1=***", linha, flags=re.IGNORECASE)

mensagens = [
    "Error: 401 Unauthorized: expired token",
    "Error: 403 Access Denied: user app-ci cannot create bucket",
    "Error: 429 Too Many Requests: rate limit exceeded",
    "Error: Cycle: servidor.a, servidor.b",
    "Error: Error acquiring the state lock. Lock ID: 1234 (ficticio)",
    "Error: disco cheio no host de teste",
]
for m in mensagens:
    cat, acao = diagnosticar(m)
    print(f"[{cat}] {m}")
    print("   ->", acao)

print()
print(mascarar("DEBUG request header token=<TOKEN-FICTICIO> regiao=example"))

# --- saida real (executado) ---
# [autenticacao] Error: 401 Unauthorized: expired token
#    -> A ferramenta nao sabe quem voce e: credencial ausente, errada ou expirada. Renove a credencial temporaria.
# [permissao] Error: 403 Access Denied: user app-ci cannot create bucket
#    -> Sabe quem voce e, mas a identidade nao pode essa acao. Conceda SO a acao faltante, nao um papel de administrador.
# [limite de API] Error: 429 Too Many Requests: rate limit exceeded
#    -> Muitas chamadas em pouco tempo. Reduza o paralelismo e tente de novo com espera crescente.
# [dependencia circular] Error: Cycle: servidor.a, servidor.b
#    -> A depende de B e B depende de A. Quebre o ciclo: separe o recurso ou use um terceiro recurso.
# [estado bloqueado] Error: Error acquiring the state lock. Lock ID: 1234 (ficticio)
#    -> Alguem (ou um pipeline) segura o bloqueio. Confirme que ninguem esta aplicando ANTES de liberar.
# [desconhecido] Error: disco cheio no host de teste
#    -> Leia a primeira mensagem de erro, reduza o caso e reproduza em ambiente isolado.
# 
# DEBUG request header token=*** regiao=example`)
        ]
      },
      questions: [
        mc('q1', 'O pipeline falhou com a mensagem "403 Access Denied: user app-ci cannot create bucket". Qual é o diagnóstico?', [
          'Permissão: app-ci é reconhecida, mas não pode criar o recurso; conceder só essa ação resolve.',
          'Autenticação: a credencial de app-ci venceu e precisa ser renovada; as permissões não têm relação com a mensagem.',
          'Limite de API: foram feitas chamadas demais.',
          'Dependência circular: dois recursos dependem um do outro e o bucket fica sem ordem.'
        ], 'O texto diz que o usuário é conhecido (app-ci) e que a ação foi negada: é autorização, o 403. Credencial expirada seria 401; limite de taxa seria 429; ciclo cita "cycle". A correção é dar só a ação faltante, sem papel de administrador.'),
        mc('q2', 'Ao aplicar 200 recursos com alto paralelismo, vários falham com "429 rate limit exceeded". Qual é a melhor ação?', [
          'Reduzir o paralelismo e tentar de novo com espera crescente.',
          'Dar à conta um papel de administrador, para que o provedor aceite um número maior de chamadas por minuto.',
          'Apagar o arquivo de estado e recriar tudo do zero, já que o estado antigo é a causa do excesso.',
          'Liberar o bloqueio do estado de forma forçada e rodar de novo, para zerar a contagem de chamadas.'
        ], 'O 429 indica excesso de chamadas por tempo; a saída é diminuir o ritmo. Permissão maior não aumenta o limite de taxa, apagar o estado perde o controle do que existe, e o bloqueio do estado não tem relação com limite da API.'),
        mc('q3', 'Um pipeline foi cancelado no meio de um apply e a execução seguinte diz que o bloqueio do estado está em uso. Qual é o procedimento seguro?', [
          'Confirmar que ninguém está aplicando, liberar só aquele bloqueio pelo identificador e então rodar o plano de novo.',
          'Liberar o bloqueio na hora, sem olhar nada, para não atrasar a entrega.',
          'Apagar o arquivo de estado remoto, pois isso destrava a próxima execução.',
          'Iniciar uma segunda aplicação em paralelo, para que uma delas assuma o bloqueio.'
        ], 'Antes de forçar a liberação é preciso ter certeza de que nenhuma execução real está em andamento; depois se libera aquele identificador e se confere o plano. Liberar às cegas ou aplicar em paralelo arrisca corromper o estado, e apagá-lo faz a ferramenta esquecer o que já existe.'),
        fill('q4', 'Complete: se A depende de B e B depende de A, a ferramenta relata uma dependência ___.', `# Error: Cycle: servidor.a, servidor.b
# o grafo nao tem ordem de criacao possivel
# tipo de dependencia: ___`, ['circular', 'cíclica', 'ciclica'], 'Quando A e B dependem um do outro, forma-se um ciclo (dependência circular) e não existe ordem de criação válida.'),
        mc('q5', 'Para investigar um erro, uma pessoa ligou os registros de depuração no pipeline e quer anexar o texto inteiro a um chamado aberto para um fornecedor. O que deve fazer antes?', [
          'Revisar e mascarar tokens, e-mails e outros dados sensíveis, e desligar a depuração depois.',
          'Anexar o texto como está, pois registros de depuração mostram só o fluxo do código, sem dados reais.',
          'Aumentar o nível de detalhe para o fornecedor ver tudo.',
          'Publicar o texto em um repositório aberto para o fornecedor encontrar.'
        ], 'Registros detalhados podem trazer cabeçalhos com tokens, respostas e dados pessoais, então precisam de revisão e mascaramento antes de sair da equipe. Anexar sem revisar, aumentar o detalhe ou publicar o texto só amplia o vazamento.'),
        mc('q6', 'Dois grupos de regras de rede, "web" e "app", citam o identificador um do outro e a ferramenta acusa ciclo. Qual correção é adequada?', [
          'Mover as regras que se citam para recursos próprios, criados depois dos grupos.',
          'Marcar cada grupo com uma dependência explícita do outro, para a ferramenta decidir a ordem sozinha.',
          'Aumentar o número de execuções paralelas até que um dos grupos termine antes do outro.',
          'Repetir o apply várias vezes, esperando que em alguma tentativa a ordem seja diferente.'
        ], 'Separar a referência mútua em um terceiro recurso quebra o ciclo: os grupos existem primeiro e as regras vêm depois. Mais dependências explícitas, paralelismo ou repetição não criam uma ordem que não existe.'),
        mc('q7', 'Uma pessoa quer reproduzir um erro estranho de um módulo. Qual abordagem é melhor?', [
          'Reduzir o código ao menor trecho que falha e rodá-lo em uma conta de teste com dados fictícios e credencial descartável.',
          'Rodar o código completo em produção fora do horário comercial, para ter o comportamento real.',
          'Copiar o arquivo de estado de produção para a estação local e testar com ele.',
          'Pedir uma credencial de administrador permanente para a conta de teste, para evitar novos erros de permissão.'
        ], 'Um caso mínimo em ambiente isolado é rápido, barato e seguro. Produção e cópia do estado expõem dados e recursos reais (o estado é sensível), e uma credencial de administrador permanente quebra o privilégio mínimo.'),
        fill('q8', 'Complete: o código 401 indica falha de ___ (quem é você?), enquanto o 403 indica falta de permissão.', `# 401 = ___ (quem e voce?)
# 403 = permissao (o que voce pode fazer?)`, ['autenticação', 'autenticacao'], 'Autenticação confirma a identidade; autorização (permissão) define o que essa identidade pode fazer. São falhas diferentes e têm correções diferentes.')
      ]
    },
    {
      id: 'ici-17-dependencias-implicitas-e-explicitas',
      title: 'Dependências implícitas e explícitas',
      goal: 'Entender como referências criam dependências, quando declarar dependências explícitas, o que são ciclos e como o paralelismo nasce do grafo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dependências: o que precisa existir antes',
            'Um recurso DEPENDE de outro quando só pode ser criado depois dele: um servidor precisa de uma sub-rede, que precisa de uma rede. Já vimos que a ferramenta monta um GRAFO de dependências (nós são recursos e setas indicam quem depende de quem) e o usa para decidir a ordem de criação e de destruição (a destruição segue a ordem inversa). Descobrir essas dependências corretamente é essencial: criar o servidor antes da rede falha; destruir a rede antes do servidor também.'
          ),
          sl(
            'Dependência implícita: criada por referência',
            'Quando um recurso usa um atributo de outro (rede_id = exemplo_rede.principal.id), a ferramenta percebe a referência e cria a dependência automaticamente. É a forma preferida: a dependência fica registrada exatamente onde o valor é usado, não pode ficar desatualizada em relação ao código e é fácil de ler. Regra de ouro: se um recurso precisa de um dado de outro, referencie o dado; a ordem correta vem de graça. Erro comum: escrever o identificador à mão (um texto fixo) em vez de referenciar: some a dependência, a ordem deixa de ser garantida e o valor pode ficar desatualizado. HCL ilustrativo, não executado aqui; conforme a documentação da ferramenta na versão em uso.',
            `resource "exemplo_servidor" "web" {          # ilustrativo, nao executado aqui
  rede_id = exemplo_rede.principal.id   # dependencia IMPLICITA (referencia)
}`
          ),
          sl(
            'Dependência explícita',
            'Às vezes a dependência existe, mas nenhum atributo é referenciado: por exemplo, uma aplicação só funciona se a política de acesso já estiver criada, mas o código da aplicação não usa nenhum valor da política. Nesse caso declara-se uma dependência EXPLÍCITA com o argumento depends_on, listando os recursos dos quais depende. Use com parcimônia: depends_on é mais pesado (a ferramenta passa a tratar o recurso inteiro como dependente, o que pode adiar o cálculo de valores e gerar mais alterações no plano) e esconde o motivo. Sempre que possível, prefira a referência; quando usar depends_on, deixe um comentário dizendo por quê.',
            `resource "exemplo_app" "principal" {        # ilustrativo, nao executado aqui
  servidor = exemplo_servidor.web.id
  # nenhum atributo da politica e usado, mas ela precisa existir antes
  depends_on = [exemplo_politica.acesso_leitura]
}`
          ),
          sl(
            'Ciclos e paralelismo',
            'Um CICLO acontece quando A depende de B e B depende de A (direta ou por um caminho mais longo): não existe ordem possível, e a ferramenta recusa o plano. Costuma nascer de dois recursos que se referenciam mutuamente (como duas regras de firewall que citam uma à outra); a correção é quebrar a referência circular, por exemplo criando um terceiro recurso que contém a ligação entre eles. O mesmo grafo dá o PARALELISMO: recursos sem dependência entre si podem ser criados ao mesmo tempo, o que acelera a aplicação. Se você adicionar dependências desnecessárias (depends_on em excesso), serializa o que poderia ser paralelo.'
          ),
          sl(
            'Grafo e rodadas em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O dicionário recursos descreve cinco recursos; valores que começam com "ref:" são referências (dependências implícitas) e depends_on lista dependências explícitas. A função dependencias junta as duas formas. O módulo graphlib.TopologicalSorter calcula, em rodadas, quais recursos estão prontos ao mesmo tempo (get_ready) e os marca como concluídos (done). No final, criamos um grafo com ciclo (a depende de b, b depende de a) e o módulo levanta CycleError, mostrando o ciclo encontrado.',
            `import re
from graphlib import TopologicalSorter, CycleError

recursos = {
    "rede": {"cidr": "10.0.0.0/16"},
    "sub": {"rede": "ref:rede"},
    "servidor": {"sub": "ref:sub"},
    "politica": {"nome": "acesso-leitura"},
    "app": {"servidor": "ref:servidor", "depends_on": ["politica"]},
}

def dependencias(nome, cfg):
    deps = set()
    for k, v in cfg.items():
        if k == "depends_on":
            deps |= set(v)                           # explicita
        elif isinstance(v, str) and (m := re.match(r"ref:(\\w+)", v)):
            deps.add(m.group(1))                     # implicita (referencia)
    return deps

grafo = {n: dependencias(n, c) for n, c in recursos.items()}
print(grafo)

ts = TopologicalSorter(grafo)
ts.prepare()
rodada = 0
while ts.is_active():
    prontos = sorted(ts.get_ready())
    rodada += 1
    print(f"rodada {rodada} (em paralelo): {prontos}")
    ts.done(*prontos)

try:
    TopologicalSorter({"a": {"b"}, "b": {"a"}}).prepare()
except CycleError as e:
    print("ciclo detectado:", e.args[1])

# Saida real desta execucao (Python 3, biblioteca padrao):
# {'rede': set(), 'sub': {'rede'}, 'servidor': {'sub'}, 'politica': set(), 'app': {'politica', 'servidor'}}
# rodada 1 (em paralelo): ['politica', 'rede']
# rodada 2 (em paralelo): ['sub']
# rodada 3 (em paralelo): ['servidor']
# rodada 4 (em paralelo): ['app']
# ciclo detectado: ['a', 'b', 'a']`
          ),
          sl(
            'Lendo a saída',
            'O grafo mostra: sub depende de rede; servidor de sub; app de servidor (por referência) e de politica (explícita). Rodada 1: rede e politica não dependem de ninguém e são criadas em paralelo. Depois a cadeia sub, servidor e app segue em sequência, pois cada um precisa do anterior. A ordem de destruição seria a inversa: app primeiro, rede por último. O ciclo a, b, a foi detectado antes de qualquer criação, com o caminho do ciclo indicado. Na prática: referencie valores sempre que puder, use depends_on só quando a relação for real e invisível, e leia o plano para conferir a ordem e os recursos afetados.'
          )
        ]
      },
      questions: [
        mc('q1', 'Como nasce uma dependência implícita?', [
          'Quando um recurso usa um atributo de outro por referência, e a ferramenta percebe isso sozinha',
          'Quando os dois recursos estão no mesmo arquivo .tf',
          'Quando os dois recursos têm nomes parecidos entre si',
          'Quando o argumento depends_on é omitido do primeiro recurso'
        ], 'A referência a um atributo de outro recurso cria a dependência automaticamente. Arquivo, nome e omissão de depends_on não definem dependência.'),
        mc('q2', 'Quando faz sentido usar depends_on?', [
          'Quando um recurso exige que outro exista antes, sem referenciar nenhum atributo dele',
          'Quando se quer que os recursos sejam criados na mesma rodada, em paralelo, sem esperar',
          'Quando um valor precisa ser lido de outro recurso, para poupar uma referência',
          'Quando o recurso depende de uma variável obrigatória que ainda está sem valor'
        ], 'depends_on é para relações reais sem referência de atributo. Valores devem ser referenciados, e depends_on reduz paralelismo em vez de aumentar; variáveis não são recursos.'),
        mc('q3', 'Um identificador de rede foi escrito à mão como texto fixo no servidor. Qual é o problema?', [
          'A dependência some do grafo, e o valor pode ficar desatualizado se a rede mudar',
          'A ferramenta recusa textos fixos em qualquer argumento de recurso',
          'O servidor é criado duas vezes, uma para cada leitura do texto',
          'O plano passa a ocultar o recurso, por segurança'
        ], 'Sem referência, a ferramenta não sabe da dependência, e o valor não acompanha a rede. Textos fixos são aceitos, mas frágeis; não há duplicação nem ocultação.'),
        fill('q4', 'Complete com o argumento que declara uma dependência explícita.', 'resource "exemplo_app" "principal" {\n  ___ = [exemplo_politica.acesso_leitura]\n}', ['depends_on'], 'depends_on lista os recursos dos quais este depende explicitamente, mesmo sem referência de atributo.'),
        mc('q5', 'A depende de B e B depende de A. O que acontece?', [
          'A ferramenta detecta um ciclo e recusa o plano',
          'A ferramenta cria os dois ao mesmo tempo, em paralelo',
          'A ferramenta cria A primeiro e ignora a dependência de B',
          'A ferramenta destrói A e B para recomeçar o grafo'
        ], 'Ciclo significa nenhuma ordem válida; o plano é recusado antes de qualquer mudança. Criar em paralelo ou ignorar uma dependência não resolve a contradição.'),
        mc('q6', 'Por que recursos sem dependência entre si podem ser criados mais depressa?', [
          'Porque o grafo permite criá-los em paralelo',
          'Porque a ferramenta pula a validação deles',
          'Porque eles não aparecem no estado e não precisam ser registrados',
          'Porque a plataforma cria recursos independentes sem custo'
        ], 'Sem seta entre eles, o grafo permite paralelismo. Validação, estado e custo não mudam por isso.'),
        mc('q7', 'Duas regras de firewall se referenciam e formam um ciclo. Qual correção costuma resolver?', [
          'Quebrar a referência circular, com um recurso separado que guarde a ligação',
          'Adicionar depends_on nos dois sentidos para reforçar a relação entre as regras',
          'Repetir as duas regras com outros nomes para duplicar a proteção',
          'Apagar o arquivo de estado para recomeçar do zero o grafo'
        ], 'É preciso reorganizar para que o grafo seja acíclico. Adicionar depends_on nos dois sentidos reforça o ciclo, duplicar não ajuda e apagar o estado não muda o código.'),
        fill('q8', 'Complete com o módulo da biblioteca padrão do Python usado na simulação para ordenar dependências.', 'from ___ import TopologicalSorter   # ordena o grafo', ['graphlib'], 'O módulo graphlib (biblioteca padrão) oferece TopologicalSorter para ordenar um grafo de dependências e detectar ciclos.')
      ]
    },
    {
      id: 'ici-18-provisioners-e-por-que-evitar',
      title: 'Provisioners e por que evitá-los',
      goal: 'Entender o que é um provisioner (script executado durante a criação de um recurso), por que ele é frágil e quais alternativas usar.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é um provisioner', 'Servidor, aqui, é um computador (físico ou virtual) que roda programas para outras pessoas. Algumas ferramentas de IaC permitem anexar a um recurso um provisioner: um script que a ferramenta executa logo DEPOIS de criar o recurso (por exemplo, entrar na máquina recém-criada por SSH e rodar comandos para instalar um programa). A ideia é tentadora: criar e configurar num passo só. Ao longo desta lição você vê por que isso costuma dar problema.'),
          sl('Como aparece no código (ilustrativo, não executado aqui)', 'O trecho abaixo mostra o desenho típico: o recurso declara o que quer, e o provisioner roda comandos em seguida. A sintaxe exata muda entre ferramentas e versões: confira a documentação da ferramenta na versão em uso. Note que a parte declarativa ("quero um servidor chamado web-1") convive com uma parte imperativa ("rode estes comandos nesta ordem").', `# ilustrativo, nao executado aqui
recurso "servidor_exemplo" "web" {
  nome = "web-1"

  provisioner "execucao-remota" {
    comandos = [
      "instalar-pacote servidor-web",
      "iniciar-servico servidor-web",
    ]
  }
}`),
          sl('Por que é frágil (1): fora do plano e do estado', 'O plano mostra o que a ferramenta vai fazer com o RECURSO, mas não sabe o que o script fará dentro da máquina: o efeito do script é invisível na revisão. E o estado (o registro do que existe) guarda o recurso, não o resultado dos comandos. Além disso, por padrão o provisioner roda na criação: se você editar o script depois, os servidores que já existem não rodam a versão nova, e a máquina nova passa a ser diferente das antigas (deriva de configuração).'),
          sl('Por que é frágil (2): falhas e idempotência', 'Idempotente é a operação que, repetida, deixa o sistema no mesmo resultado (rodar duas vezes não estraga nada). Um script solto raramente é idempotente: instalar de novo, anexar linha duplicada, reiniciar à toa. Se o script falha no meio (rede caiu, SSH recusou, pacote indisponível), o recurso JÁ existe, mas fica marcado com defeito e meio configurado; a ferramenta precisa destruir e recriar ou você corrige à mão. O provisioner também exige acesso de rede e uma credencial (chave SSH) funcionando no momento exato da criação.'),
          sl('Segurança: segredos em comandos', 'Erro comum: escrever a senha do banco dentro do comando do provisioner. O comando passa a existir no código, no histórico do Git, no registro de execução e possivelmente no arquivo de estado, que é sensível. Correção: nenhum segredo em comando ou código; a máquina busca o segredo em um cofre usando a própria identidade (credencial temporária e de privilégio mínimo), e o acesso fica auditado. Dados reais de pessoas também não pertencem a scripts de bootstrap.'),
          sl('Alternativas melhores', '1) Imagem pré-construída: a máquina nasce já com o programa instalado e endurecido; o recurso só aponta para a imagem. 2) cloud-init (ou user-data): configuração inicial declarada, lida pela própria máquina no primeiro boot. 3) Gerenciamento de configuração (como Ansible): ferramenta separada, que descreve o estado desejado da máquina e pode ser reexecutada com segurança. O provisioner fica como último recurso: tarefa pequena, sem alternativa, sem segredos e com tratamento de falha. Mais adiante no curso cada alternativa é detalhada.')
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe revisa o plano de um recurso que tem um provisioner com 12 comandos. O que a pessoa revisora consegue ver no plano sobre esses comandos?', 'c', [
          'Cada comando é listado com o resultado esperado, de modo que a revisão cobre o efeito completo do script, incluindo a ordem em que cada passo será executado.',
          'Só os comandos de instalação aparecem; os de reiniciar serviços ficam ocultos pela ferramenta.',
          'Nada do que eles farão: o plano descreve o recurso, e o efeito do script dentro da máquina não é modelado nem previsto.',
          'O plano marca como "alterar" tudo o que o script tocar, porque a ferramenta rastreia os arquivos da máquina.'
        ], 'O plano trabalha com recursos e atributos. O script roda como caixa-preta dentro da máquina, então a revisão não enxerga seus efeitos. As demais opções atribuem à ferramenta uma visão do interior da máquina que ela não tem.'),
        mcq('q2', 'O provisioner falhou no comando 3 de 5 depois que a máquina foi criada. Qual é a situação?', 'b', [
          'A ferramenta desfaz sozinha a criação da máquina e o ambiente volta ao estado anterior, pronto para nova tentativa.',
          'A máquina existe e fica marcada com defeito, parcialmente configurada, e será preciso recriá-la ou corrigi-la manualmente.',
          'Os comandos 4 e 5 continuam em segundo plano até concluir, e a máquina fica completa assim que terminarem.',
          'Nada foi criado, pois a criação e o script formam uma única operação atômica, que só vale se tudo funcionar.'
        ], 'O recurso já foi criado antes de o script rodar; a falha deixa algo existente e meio configurado. Não existe reversão automática nem operação atômica entre criar e configurar, e os comandos restantes não rodam sozinhos.'),
        mcq('q3', 'Toda semana a equipe precisa instalar a mesma versão do servidor web em dezenas de máquinas novas e manter todas iguais. Qual abordagem é a mais adequada?', 'd', [
          'Anexar um provisioner a cada máquina para instalar o programa por SSH na criação.',
          'Instalar à mão em cada máquina e anotar numa planilha o que foi feito, para auditoria posterior.',
          'Copiar para cada máquina um script de instalação único e rodá-lo de novo sempre que houver dúvida.',
          'Usar uma imagem com o servidor web já instalado e uma ferramenta de configuração reexecutável.'
        ], 'Imagem pronta mais configuração idempotente dá máquinas iguais e reproduzíveis. Provisioner e script solto repetem o problema da fragilidade; instalação manual não é código nem é reproduzível.'),
        fill('q4', 'Complete: um script que, ao ser repetido, estraga o resultado (duplica linhas, reinicia sem necessidade) não é ___.', `# propriedade desejada em qualquer passo de configuracao:
# rodar uma, duas ou dez vezes deve dar o mesmo resultado
# ou seja, o passo precisa ser ___`, ['idempotente', 'idempotent'], 'Idempotente é a propriedade de repetir a operação sem alterar o resultado além da primeira vez; ela é o que torna a configuração segura de reaplicar.'),
        mcq('q5', 'Uma pessoa propõe escrever a senha do banco dentro do comando do provisioner "só para funcionar". Qual é a resposta correta?', 'c', [
          'Aceitar, desde que o repositório seja privado, pois repositório privado já protege o segredo.',
          'Escrever a senha no comando, mas trocá-la todo mês, o que anula o risco de ela ter ficado exposta.',
          'Recusar: o valor ficaria no código e no estado; a máquina deve pegar o segredo de um cofre.',
          'Cifrar o comando em base64 e escrever a senha nele, para que ninguém a leia ao revisar o código.'
        ], 'Repositório privado não impede cópia, histórico e logs; trocar a senha reduz janela, mas não evita o vazamento; base64 é só codificação, não protege. O correto é nunca versionar o segredo e buscá-lo em tempo de execução.'),
        mcq('q6', 'Em que situação ainda é razoável usar um provisioner?', 'd', [
          'Para configurar por completo cada servidor, já que o provisioner substitui bem uma ferramenta de configuração.',
          'Para instalar aplicações grandes que mudam toda semana, porque ele reaplica as mudanças nas máquinas já existentes.',
          'Para guardar credenciais de acesso ao banco, porque o comando roda uma só vez e depois deixa de existir.',
          'Como último recurso, em tarefa pequena e sem segredos no comando.'
        ], 'O provisioner serve a casos pontuais. Não reaplica em máquinas existentes, não substitui gerenciamento de configuração e não é lugar de credenciais, que acabam no código e no estado.'),
        mcq('q7', 'Depois que 20 servidores já existem, alguém edita o script dentro do provisioner para instalar uma nova biblioteca. O que acontece com esses 20 servidores?', 'c', [
          'Recebem a biblioteca na próxima aplicação, porque a ferramenta detecta a mudança de texto do script.',
          'São recriados automaticamente para refletir o script novo, com perda controlada de dados e aviso prévio à equipe de operação.',
          'Continuam como estavam, pois o provisioner roda na criação; só as máquinas novas recebem a biblioteca.',
          'Recebem a biblioteca só se estiverem desligados no momento, pois o script exige a máquina parada.'
        ], 'Por padrão o provisioner roda uma vez, na criação. Mudar o script não reconfigura o que já existe e cria diferença entre máquinas antigas e novas. As outras opções inventam reaplicação ou recriação automática.'),
        fill('q8', 'Complete: para não instalar nada por script na criação, o recurso aponta para uma ___ pré-construída que já traz o programa.', `recurso "servidor_exemplo" "web" {
  nome   = "web-1"
  ___    = "web-padrao-v1"   # ilustrativo
}`, ['imagem', 'image'], 'Imagem é o modelo pré-construído do disco da máquina; criar a partir dela evita configurar na hora e dá máquinas iguais.')
      ]
    },
    {
      id: 'ici-19-ansible-inventarios-e-variaveis',
      title: 'Ansible: inventários e variáveis',
      goal: 'Entender o que é um inventário (estático e dinâmico), como grupos e variáveis se combinam por precedência e onde ficam os segredos.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é gerenciamento de configuração e o papel do Ansible', 'Depois que a máquina existe, é preciso configurá-la: pacotes, arquivos, serviços, usuários. Gerenciamento de configuração é a prática de descrever esse estado desejado da máquina em arquivos versionados e deixar uma ferramenta levá-la até lá. Ansible é um exemplo: ele conecta às máquinas (normalmente por SSH, sem instalar agente) e executa o que foi descrito. Nesta lição o foco é a pergunta anterior: QUAIS máquinas e com QUAIS valores.'),
          sl('Inventário: a lista de máquinas', 'O inventário é o arquivo (ou fonte) que lista as máquinas gerenciadas, chamadas hosts, e as organiza em grupos (web, db, ...). Um playbook (mais adiante no curso, com detalhe) diz "aplique isto ao grupo web" e o inventário resolve quais hosts são. Um grupo pode conter outros grupos (producao contém web e db). O exemplo abaixo é ilustrativo, não executado aqui; formato conforme a documentação da ferramenta na versão em uso. Os nomes e domínios são fictícios.', `# ilustrativo, nao executado aqui (inventario estatico, formato INI)
[web]
web1.example.com
web2.example.com

[db]
db1.example.com

[producao:children]
web
db`),
          sl('Estático x dinâmico', 'Inventário estático é um arquivo escrito e versionado por pessoas: simples, revisável, bom para poucas máquinas estáveis. Inventário dinâmico é gerado na hora de rodar, consultando uma fonte da verdade (o provedor de nuvem, um cadastro de ativos): ideal quando as máquinas nascem e morrem (escalonamento automático), pois a lista nunca fica desatualizada. Cuidado comum: um arquivo estático esquecido com máquinas que não existem mais, ou que ainda falta incluir as novas.'),
          sl('Variáveis e precedência', 'Variáveis são valores que parametrizam as tarefas (porta, ambiente, usuário). Podem vir de vários níveis: padrões da role, do grupo, do host e da linha de comando. A regra de conceito: quanto mais específico ou mais explícito o nível, maior a precedência, ou seja, ele vence em caso de conflito. A ordem completa e exata está na documentação da ferramenta na versão em uso. Erro comum: definir a mesma variável em três lugares e não saber qual está valendo. Boa prática: definir em UM nível e sobrescrever só quando necessário.'),
          sl('Simulação executada: resolvendo variáveis', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O dicionário inventario liga grupos a hosts; resolver() começa dos padrões, aplica as variáveis do grupo ao qual o host pertence, depois as do host, e por fim as extras (linha de comando); cada update() sobrescreve o anterior, então a última camada vence. A função procurar_segredos varre os NOMES das variáveis em busca de palavras suspeitas. A saída abaixo é real.', `inventario = {
    "web": ["web1.example.com", "web2.example.com"],
    "db": ["db1.example.com"],
}
padroes = {"porta": 80, "ambiente": "dev", "usuario_app": "app"}
vars_grupo = {"web": {"porta": 8080}, "db": {"porta": 5432, "ambiente": "prod"}}
vars_host = {"web2.example.com": {"porta": 9090}}

def resolver(host, extra=None):
    v = dict(padroes)                      # 1) menor precedência
    for grupo, hosts in inventario.items():
        if host in hosts:
            v.update(vars_grupo.get(grupo, {}))   # 2) grupo
    v.update(vars_host.get(host, {}))      # 3) host
    v.update(extra or {})                  # 4) linha de comando: maior
    return v

todos = [h for hs in inventario.values() for h in hs]
for h in todos:
    print(h, resolver(h))
print("com extra:", resolver("web1.example.com", {"ambiente": "teste"}))

def procurar_segredos(camadas):
    suspeitos = ("senha", "password", "token", "chave")
    return [k for c in camadas for k in c if any(s in k for s in suspeitos)]

print("segredos no inventario:", procurar_segredos([padroes, *vars_grupo.values(), *vars_host.values()]))

# ---- saída real ----
web1.example.com {'porta': 8080, 'ambiente': 'dev', 'usuario_app': 'app'}
web2.example.com {'porta': 9090, 'ambiente': 'dev', 'usuario_app': 'app'}
db1.example.com {'porta': 5432, 'ambiente': 'prod', 'usuario_app': 'app'}
com extra: {'porta': 8080, 'ambiente': 'teste', 'usuario_app': 'app'}
segredos no inventario: []`),
          sl('Segredos fora do inventário', 'Inventário e variáveis de grupo vão para o Git e são lidos por muita gente. Senhas, tokens e chaves NUNCA entram neles em texto puro: guarde-os cifrados (cofres de segredos são tratados mais adiante no curso) ou busque-os de um gerenciador de segredos em tempo de execução, e deixe no inventário apenas uma referência. Também não coloque dados pessoais reais de pessoas (e-mails, CPFs) em variáveis. Verificações automáticas como a procurar_segredos da simulação ajudam a barrar o erro antes da revisão.')
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa usa escalonamento automático: máquinas web são criadas e destruídas várias vezes ao dia. Qual tipo de inventário se adequa melhor?', 'a', [
          'Dinâmico, consultando o provedor na hora de executar, para que a lista de hosts reflita as máquinas que existem naquele momento.',
          'Estático, atualizado por uma pessoa a cada alteração, pois um arquivo escrito à mão é mais confiável que uma consulta automática.',
          'Estático, mas com os endereços possíveis pré-listados, e o Ansible ignora os que não responderem.',
          'Dispensa inventário: o Ansible descobre sozinho as máquinas da rede.'
        ], 'A lista muda constantemente; um arquivo manual fica desatualizado. Pré-listar endereços possíveis é frágil e confunde falha com máquina ausente; a ferramenta precisa de um inventário, mesmo que gerado dinamicamente.'),
        mcq('q2', 'O grupo web define porta = 8080 e o host web2 define porta = 9090. Sem variáveis extras, qual valor vale para web2?', 'b', [
          '8080, porque o grupo foi declarado primeiro e o primeiro valor não pode ser sobrescrito.',
          '9090: a variável do host é mais específica que a do grupo e prevalece.',
          '8080, pois a variável de grupo vale para os membros e o host só a complementa.',
          'Dá erro de conflito, e a execução precisa ser interrompida até alguém apagar uma das definições.'
        ], 'A regra de conceito é que o nível mais específico vence; não há erro de conflito nem proteção do primeiro valor. Em simulação, o host web2 recebeu 9090, como mostrou o exemplo.'),
        mcq('q3', 'A variável ambiente vale prod no grupo db. Numa execução pontual, alguém passa ambiente = teste pela linha de comando (variável extra). Qual valor é usado?', 'd', [
          'prod, pois o valor do grupo está versionado e valores versionados prevalecem sobre os temporários.',
          'prod, porque a linha de comando só vale para variáveis que ainda não foram definidas em nenhum nível.',
          'Os dois valores são combinados em uma lista, e as tarefas usam o primeiro elemento.',
          'teste: a variável extra, passada na execução, tem a maior precedência.'
        ], 'Na simulação, a camada extra é aplicada por último e vence. Versionar não dá precedência, a linha de comando pode sobrescrever variáveis já definidas e valores não são mesclados em lista por padrão.'),
        fill('q4', 'Complete: variáveis que valem para todas as máquinas de um mesmo conjunto (como web) ficam no nível de ___.', `# niveis do menos ao mais especifico (conceito):
# padroes da role -> ___ -> host -> linha de comando`, ['grupo', 'group'], 'O nível intermediário entre o padrão geral e o host é o grupo: o valor vale para todos os membros e pode ser sobrescrito pelo host.'),
        mcq('q5', 'Onde deve ficar a senha de administração do banco usada pelas tarefas?', 'c', [
          'Em uma variável do grupo db, desde que o nome da variável comece com "senha" para chamar atenção.',
          'No arquivo de inventário estático, pois assim as máquinas do grupo a encontram sem configuração extra.',
          'Cifrada ou buscada de um cofre na execução, com só uma referência no repositório.',
          'Em um comentário do inventário, que o Ansible ignora e que serve de lembrete para quem faz a manutenção.'
        ], 'Inventário e variáveis vão para o Git; o nome da variável não protege o valor, e comentário também fica no histórico. Segredos exigem cifra ou cofre, com acesso controlado.'),
        mcq('q6', 'Qual é a principal vantagem de manter inventário e variáveis no repositório (em vez de só na cabeça de quem opera)?', 'b', [
          'O repositório executa os playbooks sozinho a cada alteração e dispensa qualquer ferramenta de aplicação.',
          'Mudanças viram código revisável, com histórico e possibilidade de reverter.',
          'Os dados ficam invisíveis para quem não opera o ambiente, o que dispensa controle de acesso.',
          'A precedência de variáveis deixa de existir, pois o repositório mantém uma única cópia de cada valor.'
        ], 'A vantagem é revisão e histórico. O repositório não executa nada por si, precisa de controle de acesso e a precedência continua existindo.'),
        mcq('q7', 'Um inventário estático lista db2.example.com, que foi desligado há meses. Qual risco isso traz?', 'c', [
          'A máquina desligada continua sendo configurada normalmente, pois o Ansible a liga antes de agir.',
          'O inventário inteiro é rejeitado e o playbook não configura host algum até que a linha seja removida.',
          'Execuções falham ao conectar em máquina inexistente, e o arquivo deixa de refletir a realidade.',
          'O Ansible apaga o servidor da nuvem para se alinhar ao inventário, causando perda de dados.'
        ], 'O resultado típico é erro de conexão naquele host e dados desatualizados. A ferramenta não liga máquinas, não rejeita o arquivo todo por isso e não apaga recursos da nuvem.'),
        fill('q8', 'Complete: na simulação, a camada aplicada por último, a das variáveis extras, tem a ___ precedência.', `v.update(vars_host.get(host, {}))
v.update(extra or {})   # camada de ___ precedencia: sobrescreve as anteriores`, ['maior', 'mais alta'], 'Como cada update() sobrescreve os valores anteriores, a última camada aplicada é a de maior precedência.')
      ]
    },
    {
      id: 'ici-20-ansible-playbooks-tasks-e-handlers',
      title: 'Ansible: playbooks, tarefas e handlers',
      goal: 'Entender plays, tarefas e módulos, a ordem de execução e por que handlers só rodam quando algo de fato mudou.',
      xp: 20,
      intro: {
        slides: [
          sl('Playbook, play e tarefa', 'Um playbook é um arquivo que descreve o que aplicar e onde. Ele contém um ou mais plays; cada play associa um grupo de hosts do inventário a uma lista ordenada de tarefas. Uma tarefa (task) é um passo único que chama um módulo, uma peça pronta que sabe fazer uma coisa (garantir um pacote instalado, copiar um arquivo, manter um serviço rodando) recebendo parâmetros. Pense: play = "em quem", tarefas = "o quê, em ordem".'),
          sl('Módulos descrevem estado, não comandos', 'O jeito idiomático é usar módulos que declaram o estado desejado ("o pacote X deve estar presente"), em vez de comandos soltos ("instale X"). O módulo verifica antes de agir e devolve um resultado: ok (já estava como desejado, nada mudou), changed (precisou alterar) ou failed (deu erro). Isso é a idempotência na prática, tema aprofundado mais adiante no curso. O exemplo abaixo é ilustrativo, não executado aqui; sintaxe conforme a documentação da ferramenta na versão em uso.', `# ilustrativo, nao executado aqui
- nome: Configurar servidores web
  hosts: web
  tarefas:
    - nome: Instalar pacote do servidor web
      modulo-pacote: { nome: servidor-web, estado: presente }

    - nome: Copiar configuracao
      modulo-copia: { origem: web.conf, destino: /etc/web.conf }
      notifica: reiniciar servico

  handlers:
    - nome: reiniciar servico
      modulo-servico: { nome: servidor-web, estado: reiniciado }`),
          sl('Ordem de execução', 'As tarefas rodam de cima para baixo, uma de cada vez, em cada host; a ordem escrita importa (instalar antes de configurar, configurar antes de iniciar). Se uma tarefa falha em um host, por padrão esse host sai do play, enquanto os demais continuam (comportamento ajustável conforme a documentação). Os handlers rodam ao final do play, depois de todas as tarefas.'),
          sl('Handlers: ações disparadas por mudança', 'Um handler é uma tarefa especial que só roda se alguma tarefa a notificar E essa tarefa tiver resultado changed. Caso típico: reiniciar o serviço apenas quando o arquivo de configuração mudou. Se várias tarefas notificam o mesmo handler, ele roda uma única vez, no fim. Sem handler, o erro comum é reiniciar o serviço em toda execução, causando interrupções sem necessidade.'),
          sl('Simulação executada: tarefas e handlers', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Cada tarefa compara o estado atual com o desejado e devolve "ok" ou "changed". Em executar(), uma tarefa que devolve "changed" e tem notificação coloca o handler numa lista; no final, os handlers listados rodam uma vez. Observe as três execuções: na primeira tudo muda; na segunda nada muda e nenhum handler roda; na terceira só a configuração mudou e só ela dispara o reinício.', `estado = {"pacote": False, "conf": "", "servico": "parado"}
desejado = {"conf": "porta=8080"}

def instalar_pacote():
    if estado["pacote"]:
        return "ok"
    estado["pacote"] = True
    return "changed"

def copiar_conf():
    if estado["conf"] == desejado["conf"]:
        return "ok"
    estado["conf"] = desejado["conf"]
    return "changed"

def reiniciar_servico():
    estado["servico"] = "reiniciado"

handlers = {"reiniciar servico": reiniciar_servico}
play = [
    ("instalar pacote", instalar_pacote, None),
    ("copiar configuracao", copiar_conf, "reiniciar servico"),
]

def executar(rotulo):
    print("==", rotulo)
    notificados = []
    for nome, tarefa, notifica in play:
        r = tarefa()
        print("  tarefa", nome, "->", r)
        if r == "changed" and notifica and notifica not in notificados:
            notificados.append(notifica)
    for nome in notificados:
        print("  handler", nome)
        handlers[nome]()

executar("1a execucao")
executar("2a execucao")
desejado["conf"] = "porta=9090"
executar("3a execucao (conf mudou)")

# ---- saída real ----
== 1a execucao
  tarefa instalar pacote -> changed
  tarefa copiar configuracao -> changed
  handler reiniciar servico
== 2a execucao
  tarefa instalar pacote -> ok
  tarefa copiar configuracao -> ok
== 3a execucao (conf mudou)
  tarefa instalar pacote -> ok
  tarefa copiar configuracao -> changed
  handler reiniciar servico`),
          sl('Cuidados', 'Dê nomes claros às tarefas (aparecem nos relatórios e na auditoria), não ponha segredos em parâmetros visíveis nos registros (use mecanismos para ocultar a saída conforme a documentação), e rode primeiro em ambiente de teste. Use privilégio elevado (administrador) só nas tarefas que realmente precisam, seguindo o princípio do menor privilégio. Antes de aplicar em produção, use o modo de simulação da ferramenta, quando disponível, para ver o que mudaria.')
        ]
      },
      questions: [
        mcq('q1', 'Em que condição um handler é executado?', 'c', [
          'Assim que qualquer tarefa do play termina, tenha ela alterado algo ou não, para garantir consistência.',
          'A cada vez que o playbook é iniciado, antes das tarefas, para preparar a máquina.',
          'Quando ao menos uma tarefa que o notifica terminou com changed; ele roda uma vez, ao final do play.',
          'Quando uma tarefa falha, pois handlers existem para tratar erros e desfazer o que foi feito.'
        ], 'O handler depende de mudança real e roda no fim. Rodar a qualquer término anularia o propósito; rodar no início inverte a ordem; falhas não acionam handlers por padrão.'),
        mcq('q2', 'Na segunda execução de um playbook idempotente, sem nenhuma mudança no código ou na máquina, o que se espera?', 'b', [
          'As tarefas retornam changed de novo, porque o Ansible regrava os arquivos para garantir o estado.',
          'Todas as tarefas retornam ok e nenhum handler é executado.',
          'Apenas as tarefas de cópia de arquivo retornam changed, enquanto as de pacote retornam ok.',
          'O playbook se recusa a rodar uma segunda vez sem que uma flag de repetição seja informada.'
        ], 'Idempotência significa que, sem diferença entre estado desejado e atual, nada muda. Os handlers, ligados a changed, não rodam. Reexecutar é permitido e esperado.'),
        mcq('q3', 'Duas tarefas diferentes terminam com changed e ambas notificam o handler "reiniciar servico". Quantas vezes ele roda?', 'a', [
          'Uma vez, no fim do play: as notificações repetidas são agrupadas.',
          'Duas vezes, uma para cada notificação recebida, imediatamente após cada tarefa.',
          'Zero vezes, pois um handler só roda se for notificado por uma única tarefa.',
          'Uma vez por host e por tarefa, de forma que o serviço é reiniciado antes e depois de cada mudança.'
        ], 'O handler é agrupado e executado uma única vez por host ao final. Reiniciar a cada tarefa causaria interrupções desnecessárias.'),
        fill('q4', 'Complete: um módulo que precisou alterar algo na máquina reporta o resultado ___.', `# resultados possiveis de uma tarefa: ok, ___, failed
# (handlers so rodam quando a tarefa notificante reporta este resultado)`, ['changed'], 'changed indica que houve alteração; é esse resultado que aciona as notificações a handlers.'),
        mcq('q5', 'Um play instala o serviço, depois gera o arquivo de configuração e por último inicia o serviço. Alguém troca a ordem, iniciando o serviço antes de gerar a configuração. Qual é o risco?', 'a', [
          'O serviço pode iniciar com configuração ausente ou antiga, pois as tarefas rodam na ordem escrita.',
          'Não há risco, porque o Ansible reorganiza as tarefas automaticamente pelas dependências entre módulos.',
          'O play é abortado antes de rodar, pois a ferramenta detecta ordem inválida na leitura do arquivo.',
          'O serviço inicia normalmente e depois lê o arquivo novo sozinho, sem precisar de reinício, pois os serviços acompanham o disco em tempo real.'
        ], 'As tarefas executam na ordem em que estão escritas, sem reordenação automática; um serviço não relê configuração por mágica. A ferramenta não valida a lógica da ordem.'),
        mcq('q6', 'Por que usar um handler de reinício em vez de uma tarefa de reinício comum ao final?', 'd', [
          'Porque handlers executam mais rápido que tarefas comuns, já que rodam em paralelo com elas em outro processo.',
          'Porque tarefas comuns não conseguem chamar módulos de serviço, só handlers podem fazer isso.',
          'Porque handlers dispensam a verificação de estado e por isso reiniciam sem precisar de permissões.',
          'Para reiniciar só quando algo mudou, evitando interrupções do serviço em execuções sem alteração.'
        ], 'A razão é evitar reinícios desnecessários. Não há ganho de velocidade garantido, tarefas comuns usam o módulo de serviço normalmente e handlers não dispensam permissões.'),
        mcq('q7', 'Um playbook precisa configurar o grupo db com uma configuração e o grupo web com outra. Como se estrutura?', 'd', [
          'Com um único play e uma condição dentro de cada tarefa para descobrir o grupo da máquina.',
          'Com um playbook por máquina, repetindo as tarefas comuns nos arquivos.',
          'Com um único play cujos hosts são o inventário todo, deixando o módulo escolher o que aplicar conforme o grupo de cada máquina.',
          'Com dois plays no mesmo playbook, um com hosts db e outro com hosts web, cada um com suas tarefas.'
        ], 'Cada play liga um grupo a suas tarefas; vários plays cabem num playbook. As outras opções complicam sem necessidade, duplicam código ou transferem à tarefa uma decisão que é do play.'),
        fill('q8', 'Complete: na terceira execução da simulação, após a configuração mudar, o resultado da tarefa de instalar o pacote é ___.', `== 3a execucao (conf mudou)
  tarefa instalar pacote -> ___
  tarefa copiar configuracao -> changed`, ['ok'], 'O pacote já estava instalado, então a tarefa reporta ok; só a configuração mudou e só ela notifica o handler.')
      ]
    },
    {
      id: 'ici-21-ansible-roles-e-reuso',
      title: 'Ansible: roles e reuso',
      goal: 'Entender a estrutura de uma role, a diferença entre padrões e variáveis fixas, como reaproveitar a mesma role com parâmetros e como testá-la.',
      xp: 20,
      intro: {
        slides: [
          sl('O problema: playbooks que crescem e se repetem', 'Quando vários playbooks precisam instalar e configurar o mesmo servidor web, copiar e colar tarefas gera divergência: corrige-se um e esquece-se o outro. Uma role é uma unidade reutilizável de configuração que empacota tarefas, handlers, modelos de arquivo e valores padrão para uma função (servidor web, banco, agente de monitoramento). O playbook passa a ser curto: "aplique a role web ao grupo web".'),
          sl('Estrutura de uma role (ilustrativo, não executado aqui)', 'Há uma convenção de diretórios, e a ferramenta sabe onde procurar cada coisa. Conforme a documentação da ferramenta na versão em uso, os nomes e o conteúdo podem variar; o desenho geral é este.', `# ilustrativo, nao executado aqui
roles/
  web/
    tasks/main        # passos da role, em ordem
    handlers/main     # ex.: reiniciar servico
    templates/        # modelos de arquivos de configuracao
    files/            # arquivos copiados como estao
    defaults/main     # valores padrao, faceis de sobrescrever
    vars/main         # valores internos, de alta precedencia`),
          sl('defaults x vars: o que pode ser sobrescrito', 'defaults guarda os valores padrão da role com a MENOR precedência: quem usa a role sobrescreve no inventário, no grupo ou no host. Use defaults para tudo que é parâmetro (porta, número de processos). vars guarda valores internos de precedência alta, pensados para NÃO serem mudados por quem usa. Erro comum: pôr parâmetros em vars e depois não conseguir sobrescrevê-los. Segurança por padrão: os defaults devem ser SEGUROS (sem senha padrão, sem acesso aberto ao mundo, criptografia ligada), pois muita gente nunca os troca.'),
          sl('Reuso com parâmetros', 'A mesma role serve vários ambientes mudando apenas as variáveis: web1 com 2 processos, web2 com 8. A role fica em um repositório próprio ou pasta compartilhada, com versão; quem a consome fixa a versão. Roles de terceiros (de um repositório público) são código que roda com privilégio sobre seus servidores: leia antes, fixe a versão e verifique a origem, como faria com um módulo ou provider.'),
          sl('Simulação executada: a mesma role, dois hosts', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. roles guarda defaults e tarefas; aplicar_role mescla os defaults com as sobrescritas do chamador (o dicionário da direita vence) e lista as tarefas. A role é escrita uma vez e usada duas, com um valor diferente.', `roles = {
    "web": {"defaults": {"porta": 80, "workers": 2},
            "tarefas": ["instalar pacote", "gerar configuracao", "iniciar servico"]},
}

def aplicar_role(nome, host, sobrescritas=None):
    role = roles[nome]
    v = {**role["defaults"], **(sobrescritas or {})}
    print("host", host, "| role", nome, "| variaveis", v)
    for t in role["tarefas"]:
        print("   ", t)

aplicar_role("web", "web1.example.com")
aplicar_role("web", "web2.example.com", {"workers": 8})

# ---- saída real ----
host web1.example.com | role web | variaveis {'porta': 80, 'workers': 2}
    instalar pacote
    gerar configuracao
    iniciar servico
host web2.example.com | role web | variaveis {'porta': 80, 'workers': 8}
    instalar pacote
    gerar configuracao
    iniciar servico`),
          sl('Como testar uma role', 'Teste em ambiente descartável (máquina ou contêiner de teste, veja o curso de Containers): 1) aplique a role; 2) aplique de novo e confirme que nada reporta changed (idempotência); 3) verifique o resultado (serviço de pé, porta certa, arquivo com permissão restrita); 4) rode um lint (verificação de estilo e más práticas) antes de enviar. Mantenha cada role com UMA responsabilidade: a role "faz tudo" vira um monolito difícil de testar e de reaproveitar.')
        ]
      },
      questions: [
        mcq('q1', 'Para que serve a pasta defaults de uma role?', 'c', [
          'Guardar as senhas e os tokens usados pela role, porque a pasta fica fora do alcance do inventário.',
          'Guardar valores internos que ninguém pode alterar depois, por terem a maior precedência de todas.',
          'Guardar valores padrão de menor precedência, que quem usa a role pode sobrescrever.',
          'Guardar a lista de hosts em que a role deve ser aplicada, em substituição ao inventário.'
        ], 'defaults são parâmetros de baixa precedência, feitos para serem trocados. Segredos não pertencem a ela; valores de alta precedência ficam em vars; a lista de hosts vem do inventário e do play.'),
        mcq('q2', 'A role web tem workers = 2 nos defaults. O host web2 precisa de 8. Qual é a forma correta?', 'b', [
          'Copiar a role inteira para um diretório novo e editar o número de processos nessa cópia.',
          'Definir workers = 8 nas variáveis do host web2 e manter a role como está.',
          'Editar o default da role para 8, assim os hosts passam a usar o valor maior.',
          'Criar uma segunda role chamada web2, idêntica à primeira, mudando só o parâmetro.'
        ], 'A razão de existir de defaults é permitir a sobrescrita por host. As outras opções duplicam a role ou alteram o padrão de todos, quebrando o reuso.'),
        mcq('q3', 'Uma pessoa quer usar uma role publicada por terceiros em um repositório público. Qual cuidado é adequado?', 'b', [
          'Usar a versão mais recente sem fixar, pois assim recebe correções de segurança automaticamente.',
          'Ler o conteúdo, verificar a origem e fixar a versão antes de usá-la, porque ela executará com privilégio nos servidores.',
          'Confiar se a role tiver muitas estrelas ou downloads, pois a popularidade garante ausência de problemas.',
          'Executar direto em produção para ver o que ela faz, já que o Ansible reverte alterações indesejadas.'
        ], 'Roles são código com privilégio: leitura, origem e versão fixa. Atualização automática sem revisão traz mudanças não verificadas; popularidade não é garantia; o Ansible não reverte sozinho.'),
        fill('q4', 'Complete: os valores padrão de uma role, de menor precedência, ficam na pasta ___.', `roles/web/
  tasks/
  templates/
  ___/     # valores padrao, faceis de sobrescrever
  vars/`, ['defaults'], 'defaults é a pasta convencional dos valores padrão sobrescrevíveis; vars guarda valores internos de precedência alta.'),
        mcq('q5', 'Onde ficam, por convenção, os modelos de arquivos de configuração com variáveis dentro de uma role?', 'c', [
          'Na pasta files, pois os modelos são copiados sem substituição de variáveis.',
          'Na pasta handlers, que concentra tudo que gera arquivos quando algo muda.',
          'Na pasta templates, de onde as tarefas os renderizam com as variáveis do host.',
          'Dentro do inventário, junto de cada host, para que cada máquina tenha seu arquivo pronto.'
        ], 'templates guarda modelos com variáveis; files guarda arquivos copiados sem alteração; handlers guarda ações reativas; o inventário não guarda modelos.'),
        mcq('q6', 'Uma role foi aplicada duas vezes seguidas em uma máquina de teste e a segunda execução reportou 3 tarefas como changed. O que isso indica?', 'b', [
          'É normal e esperado, pois toda aplicação de role regrava arquivos e reinicia serviços.',
          'Que há tarefas não idempotentes, e a role precisa verificar o estado antes de agir.',
          'A máquina de teste está com defeito, e a role só deve ser avaliada numa máquina nova.',
          'Os handlers rodaram com sucesso, o que prova que a role está correta e completa.'
        ], 'Reaplicação sem diferença deveria reportar tudo ok. changed repetido revela falta de idempotência, e não defeito da máquina nem sucesso dos handlers.'),
        mcq('q7', 'Qual desenho de role favorece o reuso e o teste?', 'b', [
          'Uma única role "infraestrutura" que instala e configura as funções dos servidores.',
          'Uma role por função (servidor web, banco, monitoramento), com parâmetros em defaults e responsabilidade única.',
          'Uma role por servidor físico, com os valores de cada máquina escritos diretamente nas tarefas.',
          'Uma role sem defaults, para obrigar cada playbook a informar os valores sem exceção.'
        ], 'Responsabilidade única e parâmetros nos defaults permitem reaproveitar e testar. A role monolítica e a role por servidor reduzem o reuso; omitir defaults aumenta a repetição.'),
        fill('q8', 'Complete: na simulação, os defaults são mesclados com as ___ passadas pelo chamador, e as do chamador vencem.', `def aplicar_role(nome, host, sobrescritas=None):
    role = roles[nome]
    v = {**role["defaults"], **(sobrescritas or {})}   # as ___ vencem`, ['sobrescritas'], 'O dicionário da direita vence na mescla: as sobrescritas do chamador substituem os defaults da role.')
      ]
    },
    {
      id: 'ici-22-templates-e-arquivos-de-configuracao',
      title: 'Modelos e arquivos de configuração',
      goal: 'Entender modelos com variáveis, como gerar arquivos de configuração de forma previsível, validar o resultado e manter segredos fora do modelo.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é um modelo (template)', 'Um modelo é um texto com lacunas nomeadas, que uma ferramenta preenche com valores para gerar um arquivo final. Em vez de manter um arquivo de configuração por servidor (cada um quase igual), você mantém UM modelo e os valores de cada ambiente. Ansible usa modelos com sintaxe própria; Python tem string.Template, usada aqui: o marcador é $nome. Mudou o valor, o arquivo é regenerado; o modelo continua o mesmo.'),
          sl('Gerando e validando (simulação executada)', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Template(...).substitute(valores) troca cada $nome pelo valor. A função validar() confere o resultado: sobrou algum $ (variável não substituída)? A porta é um número entre 1 e 65535? Em seguida, substitute() sem a variável porta falha com KeyError (bom: falha cedo), enquanto safe_substitute() deixa o marcador no texto, e a validação o acusa. A saída abaixo é real.', `import re
from string import Template

modelo = Template("server_name $dominio;\\nlisten $porta;\\nworkers $workers;\\nsenha_arquivo $caminho_senha;\\n")
valores = {"dominio": "app.example.com", "porta": 8080, "workers": 4,
           "caminho_senha": "/run/segredos/db"}   # so o CAMINHO, nunca o valor
texto = modelo.substitute(valores)
print(texto)

def validar(conf):
    erros = []
    if "$" in conf:
        erros.append("variavel nao substituida")
    m = re.search(r"listen (\\d+);", conf)
    if not m or not (1 <= int(m.group(1)) <= 65535):
        erros.append("porta invalida")
    return erros

print("erros:", validar(texto))
try:
    modelo.substitute({"dominio": "app.example.com"})
except KeyError as e:
    print("faltou a variavel:", e)
print("erros com safe_substitute:", validar(modelo.safe_substitute({"dominio": "x.example.com"})))

# ---- saída real ----
server_name app.example.com;
listen 8080;
workers 4;
senha_arquivo /run/segredos/db;

erros: []
faltou a variavel: 'porta'
erros com safe_substitute: ['variavel nao substituida', 'porta invalida']`),
          sl('Falhar cedo, validar sempre', 'Prefira o comportamento estrito: variável faltando deve ser erro, não texto vazio ou marcador esquecido no arquivo de produção. Depois de gerar, valide em duas camadas: (1) os VALORES (tipos, faixas, formatos), como a porta acima; (2) a SINTAXE do arquivo pelo verificador da própria ferramenta de destino, quando existir (muitos serviços têm um modo "testar configuração", conforme a documentação). Só então substitua o arquivo vivo. Erro comum: gerar e aplicar sem ler o resultado.'),
          sl('Segredos nunca no modelo', 'O modelo vai para o Git e o arquivo gerado fica no servidor. Por isso o modelo não contém senha, token ou chave: contém apenas uma REFERÊNCIA, como o caminho de um arquivo de segredo (senha_arquivo /run/segredos/db na simulação) ou o nome de uma variável de ambiente, e o valor é entregue no momento da execução por um cofre. Se um arquivo gerado PRECISAR conter o segredo, restrinja as permissões (leitura só do serviço), não o registre em logs e não o inclua em imagens nem em backups abertos.'),
          sl('Arquivos previsíveis e idempotentes', 'Se os valores não mudaram, o arquivo gerado deve ser idêntico byte a byte; assim a ferramenta compara e reporta "ok" em vez de "changed", e o serviço não é reiniciado sem motivo. Evite colocar no modelo coisas que mudam a cada execução (data e hora atuais, números aleatórios), pois quebram essa comparação. Inclua no topo um comentário "arquivo gerado, não edite à mão" para que ninguém conserte direto no servidor e perca a mudança na próxima aplicação.'),
          sl('Boas práticas e dados pessoais', 'Mantenha os valores por ambiente em arquivos separados (dev, homologação, produção), nomes de domínio de exemplo em testes (app.example.com) e nenhum dado pessoal real em modelos ou valores de teste. Configurações seguras por padrão (criptografia ligada, escuta só onde necessário, registros de acesso ligados) devem estar no modelo, não ser opcionais. Revise mudanças no modelo como qualquer código: quem altera o modelo altera todos os servidores que o usam.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é a vantagem de usar um modelo com variáveis em vez de um arquivo de configuração completo por servidor?', 'c', [
          'Os servidores passam a ler o modelo diretamente, e o arquivo de configuração deixa de ser necessário.',
          'O modelo valida sozinho os valores, tornando desnecessária qualquer verificação posterior.',
          'Uma única estrutura é mantida e cada ambiente fornece só os valores, o que reduz divergências entre arquivos.',
          'O modelo garante que o serviço não falhe, pois ele inclui correção automática de erros.'
        ], 'O ganho é manter um só lugar de verdade com valores por ambiente. Serviços leem o arquivo gerado, não o modelo; validação é outra etapa; nenhum modelo evita falhas por si.'),
        mcq('q2', 'Por que substitute() (estrito) costuma ser mais seguro que safe_substitute() ao gerar configuração?', 'd', [
          'Porque substitute() criptografa os valores durante a substituição, protegendo senhas no arquivo.',
          'Porque safe_substitute() é mais lento e, por isso, aumenta o tempo em que a produção fica exposta.',
          'Porque substitute() ignora variáveis desconhecidas, evitando que o arquivo gerado fique cheio de erros.',
          'Porque falta de variável vira erro imediato, em vez de um marcador esquecido que só aparece quando o serviço falhar.'
        ], 'O modo estrito faz a falha aparecer cedo. Nenhum dos dois criptografa; velocidade não é o critério; e é safe_substitute() que tolera variáveis ausentes, deixando o marcador no texto.'),
        mcq('q3', 'Alguém coloca a senha do banco diretamente no modelo, pois "o modelo é privado". Qual é a correção adequada?', 'b', [
          'Manter a senha no modelo e proteger o repositório com permissões, já que o acesso é limitado à equipe.',
          'Pôr no modelo só a referência ao segredo e entregar o valor, na execução, por um cofre.',
          'Trocar a senha por uma mais longa e deixá-la no modelo, pois o tamanho dificulta o uso indevido.',
          'Dividir a senha em duas metades em arquivos diferentes do mesmo repositório, para ocultá-la melhor.'
        ], 'Segredo versionado vaza pelo histórico e por cópias, mesmo em repositório restrito; tamanho ou divisão não resolvem. A referência com entrega em execução é a prática correta.'),
        fill('q4', 'Complete: o método de string.Template que lança erro quando falta alguma variável é o ___.', `from string import Template
m = Template("listen $porta;")
texto = m.___({"porta": 8080})   # falha se faltar variavel`, ['substitute'], 'substitute() é o modo estrito: variável ausente gera KeyError. safe_substitute() deixa o marcador no texto.'),
        mcq('q5', 'O arquivo gerado tem listen 70000; e o modelo foi preenchido sem erros. O que faltou?', 'b', [
          'Nada: se o modelo foi preenchido sem erro, o arquivo está correto e pode ser aplicado.',
          'Validar valores e sintaxe do resultado antes de aplicá-lo.',
          'Trocar a biblioteca de modelos, pois bibliotecas mais novas rejeitam números inválidos.',
          'Aplicar o arquivo e esperar o serviço recusar, o que garante que o valor será corrigido depois.'
        ], 'A substituição não conhece regras de domínio; é preciso validar faixa e sintaxe. Esperar o serviço recusar em produção causa indisponibilidade.'),
        mcq('q6', 'Os valores não mudaram desde a última aplicação. O que se espera do arquivo gerado e da tarefa que o grava?', 'a', [
          'Arquivo idêntico ao atual e tarefa em ok, sem reinício do serviço.',
          'Arquivo diferente, por causa da data de geração, e tarefa em changed com reinício do serviço.',
          'Arquivo idêntico, mas tarefa em changed, pois gravar o arquivo conta como mudança.',
          'Arquivo vazio, pois o modelo só produz conteúdo quando alguma variável muda.'
        ], 'Geração determinística permite comparar e reportar ok. Datas no modelo quebram isso; gravar conteúdo igual não precisa contar como mudança; o modelo sempre gera o texto completo.'),
        mcq('q7', 'Um arquivo gerado precisa mesmo conter uma credencial. Qual medida é obrigatória?', 'd', [
          'Deixar o arquivo legível pelos usuários da máquina, para evitar falhas de leitura.',
          'Registrar o conteúdo nos logs de aplicação, para facilitar a auditoria de qual valor foi usado.',
          'Incluir o arquivo na imagem base das máquinas, assim ele já nasce no lugar certo.',
          'Restringir as permissões do arquivo ao serviço que o usa e evitar que o conteúdo apareça em logs, imagens e backups abertos.'
        ], 'Permissão restrita e ausência de cópias abertas reduzem a exposição. Leitura ampla, registro em logs e inclusão em imagem espalham o segredo.'),
        fill('q8', 'Complete: no modelo vai apenas o ___ do arquivo que contém o segredo, nunca o valor.', `senha_arquivo ___;     # ex.: /run/segredos/db (referencia, nao o valor)`, ['caminho', 'path'], 'O modelo guarda a referência (o caminho do arquivo); o valor do segredo é entregue em tempo de execução por um cofre.')
      ]
    },
    {
      id: 'ici-23-ansible-vault-e-segredos',
      title: 'Cofres de segredos e cifra em repositório',
      goal: 'Entender como segredos podem ser cifrados dentro de um repositório, onde fica a chave de decifragem e quando preferir um cofre de segredos.',
      xp: 20,
      intro: {
        slides: [
          sl('O problema: segredos precisam chegar às máquinas', 'A automação precisa de senhas, tokens e chaves (do banco, de APIs). A regra da trilha continua: segredo em texto puro NUNCA entra em código, repositório, imagem nem arquivo de variáveis. Mas a automação precisa de algum jeito de acessá-los. Há dois caminhos principais: cifrar o segredo e guardar o resultado cifrado no repositório, ou guardar o segredo em um cofre (gerenciador de segredos) e buscá-lo na hora de usar.'),
          sl('Cifrar dentro do repositório (conceito)', 'Algumas ferramentas, como o Ansible Vault, cifram um arquivo de variáveis com uma senha ou chave. O repositório guarda só o texto cifrado (ilegível sem a chave); na execução, a ferramenta decifra em memória e usa o valor. Vantagem: o segredo viaja com o código e as mudanças são versionadas e revisáveis (você vê que o arquivo mudou, não o conteúdo). Os comandos e o formato exato dependem da ferramenta: conforme a documentação da versão em uso. Não são executados aqui.', `# ilustrativo, nao executado aqui
segredos.cifrado        -> vai para o repositorio (ilegivel sem a chave)
senha-de-decifragem     -> NUNCA vai para o repositorio

# .gitignore (do repositorio)
senha-de-decifragem`),
          sl('A chave fica fora do repositório', 'A segurança de tudo isso depende de a chave de decifragem estar FORA do repositório: em um cofre, em uma variável protegida do pipeline, em um arquivo local com permissão restrita e listado no .gitignore. Se a chave vaza, qualquer pessoa com o texto cifrado (inclusive o histórico antigo do Git) o decifra. Por isso, ao suspeitar de vazamento da chave, é preciso TROCAR os segredos em si (rotacionar), e não só a chave; e cifrados antigos continuam no histórico. Chave fraca ou compartilhada por muita gente reduz a proteção.'),
          sl('Não invente criptografia', 'Escrever a própria cifra (um XOR, um embaralhamento, base64) é um erro clássico: base64 é só uma codificação, qualquer pessoa reverte; cifras caseiras têm falhas que especialistas levam anos para evitar. Use sempre a ferramenta mantida e revisada pela comunidade, com algoritmos padrão, e atualize-a. A mesma lógica vale para gerar números aleatórios de segredos: use o gerador da biblioteca de segurança.'),
          sl('Cofres de segredos: o próximo passo', 'Um cofre (gerenciador de segredos) guarda segredos fora do repositório, entrega-os a quem prova sua identidade (máquina, pipeline, pessoa) com permissões mínimas, registra cada acesso (auditoria) e permite rotação (trocar o valor periodicamente sem editar código) e credenciais temporárias que expiram sozinhas. O repositório guarda só o nome do segredo. É a evolução natural quando o volume e o risco crescem. Em relação a normas e à LGPD, a trilha de acessos e o controle de quem lê dados pessoais ajudam, mas isso não substitui orientação jurídica.'),
          sl('Cuidados na execução', 'Mesmo bem guardado, o segredo pode vazar no uso: tarefas que imprimem a variável nos registros (use a opção de ocultar saída conforme a documentação), arquivos gerados com permissão aberta, comandos com a senha na linha de comando (visíveis na lista de processos) e variáveis de depuração esquecidas. Revise o que a execução escreve em logs e use credenciais de curta duração sempre que o cofre permitir.')
        ]
      },
      questions: [
        mcq('q1', 'Em um repositório que usa cifra de arquivo de variáveis, o que é versionado?', 'a', [
          'O arquivo cifrado; a chave de decifragem fica fora do repositório.',
          'A chave de decifragem junto com o arquivo, em pastas separadas, para o pipeline achar as duas.',
          'O arquivo em texto puro, protegido por permissões do repositório e por revisão obrigatória.',
          'Só o hash do segredo, e o valor original é recuperado a partir desse hash na execução.'
        ], 'O arquivo cifrado pode ser versionado; a chave deve ficar separada. Chave junto do arquivo anula a cifra; texto puro vaza pelo histórico; hash não permite recuperar o valor.'),
        mcq('q2', 'Qual é o local adequado para a senha que decifra o arquivo de segredos?', 'c', [
          'Um arquivo chamado LEIA-ME na raiz do repositório, para que toda a equipe a encontre.',
          'Um comentário no próprio arquivo cifrado, já que o texto cifrado é ilegível para estranhos.',
          'Um cofre ou variável protegida do pipeline, ou arquivo local restrito e ignorado pelo Git, nunca o repositório.',
          'O título do primeiro commit, pois o histórico fica protegido pelas permissões do repositório e só quem tem acesso a ele vê as mensagens.'
        ], 'A chave precisa de acesso restrito e fora do código versionado. README, comentário e mensagem de commit são lidos por qualquer pessoa com acesso ao repositório e ficam no histórico.'),
        mcq('q3', 'Uma pessoa propõe criar uma cifra própria (trocar letras por uma tabela secreta) em vez de usar a ferramenta da equipe. Qual é a resposta?', 'c', [
          'Aceitar, pois uma cifra secreta é mais difícil de atacar por ninguém conhecer o método.',
          'Usar a cifra própria e aplicá-la duas vezes, o que dobra a proteção.',
          'Rejeitar, pois cifras caseiras costumam ser quebráveis; use ferramenta mantida com algoritmos padrão.',
          'Guardar o código da cifra em repositório privado, já que o segredo do método fica protegido, e ninguém de fora o conheceria.'
        ], 'A segurança de uma cifra não deve depender do sigilo do método, e cifras caseiras têm falhas conhecidas. Repetir a mesma cifra fraca não resolve; repositório privado não torna o método robusto.'),
        fill('q4', 'Complete: a chave de decifragem deve ficar ___ do repositório.', `# regra de ouro: o segredo cifrado vai para o repositorio,
# a chave que o decifra fica ___ dele`, ['fora'], 'Quem tem o texto cifrado e a chave decifra tudo; separando os dois locais, o vazamento de um deles não basta para expor os segredos.'),
        mcq('q5', 'A chave de decifragem vazou. A equipe pretende apenas gerar uma chave nova e recifrar o arquivo. O que falta?', 'a', [
          'Trocar os próprios segredos (senhas e tokens), pois quem tem a chave antiga pode decifrar versões já existentes no histórico.',
          'Nada, pois recifrar com chave nova invalida automaticamente qualquer cópia antiga do arquivo.',
          'Apagar o arquivo cifrado antigo do repositório, o que remove o risco de qualquer cópia do histórico.',
          'Mudar o nome do arquivo cifrado, para que a chave antiga deixe de ser aplicada a ele.'
        ], 'Cópias antigas ainda decifram com a chave vazada, então os segredos em si precisam ser rotacionados. Apagar do repositório atual não limpa o histórico nem cópias; renomear não altera nada.'),
        mcq('q6', 'Qual vantagem um cofre de segredos tem sobre um arquivo cifrado no repositório?', 'a', [
          'Acesso por identidade com permissões mínimas, auditoria de cada leitura, rotação e credenciais temporárias.',
          'O cofre dispensa autenticação, pois fica numa rede interna considerada confiável.',
          'O cofre guarda segredos em texto puro, o que facilita a leitura por qualquer pipeline.',
          'O cofre elimina a necessidade de revisar mudanças de código, pois valida tudo sozinho.'
        ], 'Identidade, auditoria e rotação são os ganhos do cofre. Dispensar autenticação ou guardar em texto puro seriam falhas, e revisão de código continua necessária.'),
        mcq('q7', 'Uma tarefa de automação usa a senha do banco e imprime a variável no relatório de execução. Qual é o problema e a correção?', 'b', [
          'Não há problema, pois o relatório de execução só é lido por quem opera a automação.',
          'O segredo vaza nos registros; é preciso ocultar a saída dessa tarefa.',
          'O problema é só estético, e basta formatar a saída em outra cor para destacar o valor.',
          'O problema é o tamanho do relatório; basta comprimi-lo antes de armazenar o arquivo.'
        ], 'Registros costumam ser copiados, retidos e lidos por muita gente; ocultar a saída evita o vazamento. Quem opera não é o único leitor, e formatação ou compressão não protegem.'),
        fill('q8', 'Complete: o arquivo com a senha de decifragem deve ser listado no ___ para não ser versionado por engano.', `echo "senha-de-decifragem" >> ___`, ['.gitignore', 'gitignore'], 'O arquivo .gitignore lista caminhos que o Git deve ignorar, evitando que a chave entre num commit por acidente.')
      ]
    },
    {
      id: 'ici-24-idempotencia-na-pratica',
      title: 'Idempotência na prática',
      goal: 'Aprender a escrever tarefas que verificam antes de agir, ler os resultados ok e changed, reconhecer o risco dos comandos de shell e testar a segunda execução.',
      xp: 20,
      intro: {
        slides: [
          sl('Por que a idempotência importa', 'Idempotente é a operação que, repetida, deixa o sistema no mesmo resultado. Em IaC isso é o que permite reaplicar a configuração a qualquer momento: para corrigir uma máquina que se desviou do desejado (deriva), para retomar uma execução que falhou no meio, ou simplesmente para ter certeza. Sem idempotência, cada execução é uma aposta: duplica linhas, reinicia serviços, recria coisas. Com ela, a execução converge: se já está certo, não faz nada.'),
          sl('Verificar antes de agir', 'O padrão central é verificar o estado atual, comparar com o desejado e agir somente se houver diferença. Módulos declarativos já fazem isso ("o pacote deve estar presente", "a linha deve existir no arquivo"). O resultado é informado: ok (já estava certo), changed (precisou alterar), failed (erro). Em um relatório saudável, a primeira execução tem vários changed e as seguintes têm só ok. Um changed que aparece sempre é sinal de problema, não de eficiência.'),
          sl('Comandos de shell: o risco', 'Módulos que executam um comando livre (shell, command) não sabem o que o comando faz: a ferramenta só vê que ele rodou. Por isso costumam reportar changed em toda execução, ou nunca, e o comando em si pode não ser idempotente (um "echo ... >>" anexa a linha de novo a cada vez). Comandos de shell também aumentam o risco de injeção quando recebem variáveis sem cuidado. Regra: procure primeiro um módulo declarativo; se for inevitável usar comando, declare uma condição de verificação (só rodar se um arquivo ainda não existe) e diga à ferramenta quando o resultado conta como mudança, conforme a documentação.'),
          sl('Simulação executada: verificar x anexar', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. garantir_linha() só acrescenta se a linha ainda não estiver no arquivo e devolve "ok" ou "changed"; anexar_sempre() imita um "echo >>" sem verificar. A função teste_segunda_execucao() roda a tarefa duas vezes e confere se a segunda devolve "ok". A saída é real.', `arquivo = ["linha_a"]

def garantir_linha(linha):          # verifica antes de agir
    if linha in arquivo:
        return "ok"
    arquivo.append(linha)
    return "changed"

def anexar_sempre(linha):           # estilo "echo >>": sem verificacao
    arquivo.append(linha)
    return "changed"

print("garantir 1a:", garantir_linha("porta=8080"))
print("garantir 2a:", garantir_linha("porta=8080"))
print("arquivo:", arquivo)

arquivo = ["linha_a"]
anexar_sempre("porta=8080")
anexar_sempre("porta=8080")
print("anexar 2x:", arquivo)

def teste_segunda_execucao(tarefa, *args):
    tarefa(*args)                   # 1a vez pode mudar
    return tarefa(*args) == "ok"    # 2a vez deve ser ok

arquivo = []
print("garantir_linha idempotente?", teste_segunda_execucao(garantir_linha, "x=1"))
print("anexar_sempre idempotente?", teste_segunda_execucao(anexar_sempre, "x=1"))

# ---- saída real ----
garantir 1a: changed
garantir 2a: ok
arquivo: ['linha_a', 'porta=8080']
anexar 2x: ['linha_a', 'porta=8080', 'porta=8080']
garantir_linha idempotente? True
anexar_sempre idempotente? False`),
          sl('Teste da segunda execução', 'Faça da idempotência um teste automático: aplique a configuração em um ambiente descartável, aplique DE NOVO e exija zero changed (ou rode no modo de simulação da ferramenta, que mostra o que mudaria sem mudar, conforme a documentação). Se algo mudou na segunda vez, a tarefa é suspeita. Esse teste pode rodar no pipeline a cada pedido de mudança e pega o erro antes de chegar à produção.'),
          sl('Armadilhas que geram changed sem motivo', '1) Valores que mudam a cada execução (data e hora, números aleatórios) dentro de arquivos. 2) Baixar "a versão mais recente" de um programa: muda sem aviso e ainda é risco de segurança; fixe a versão e confira a integridade (checksum). 3) Reiniciar serviço em toda execução em vez de usar um handler. 4) Listas sem ordem definida, que parecem diferentes a cada geração. 5) Escrever arquivos com permissão diferente da que está lá, a cada vez. Corrija a causa para o relatório ficar limpo.')
        ]
      },
      questions: [
        mcq('q1', 'Uma configuração foi aplicada duas vezes seguidas sem mudança alguma no código. O que o relatório da segunda execução deve mostrar?', 'a', [
          'Todas as tarefas em ok, e nenhuma em changed.',
          'As tarefas de arquivo em changed, pois o arquivo é regravado, e as demais em ok.',
          'Todas as tarefas em changed, pois a ferramenta reaplica tudo para garantir o estado.',
          'Nenhuma tarefa listada, pois a ferramenta pula a execução quando já rodou uma vez.'
        ], 'Se não há diferença entre desejado e atual, tudo é ok. Regravar sem necessidade seria falta de idempotência, e a ferramenta ainda lista as tarefas e confere o estado.'),
        mcq('q2', 'Uma tarefa que usa o módulo de comando livre aparece como changed em todas as execuções. Qual é a explicação mais provável?', 'b', [
          'O servidor está com defeito de hardware, e por isso toda alteração precisa ser refeita.',
          'A ferramenta não sabe se o comando alterou algo; falta uma condição de verificação.',
          'O módulo de comando livre é mais seguro, e por isso reporta cada execução como uma mudança.',
          'A ferramenta está desatualizada, e basta atualizá-la para o relatório passar a mostrar ok.'
        ], 'Comando livre é caixa-preta para a ferramenta: sem verificação declarada, o resultado é sempre changed (ou nunca). Não é defeito de hardware, nem questão de segurança, nem de atualização.'),
        mcq('q3', 'A equipe precisa garantir que a linha porta=8080 exista em um arquivo de configuração. Qual abordagem é mais adequada?', 'c', [
          'Rodar um comando que acrescenta a linha ao fim do arquivo a cada execução.',
          'Apagar o arquivo e recriá-lo do zero com a linha a cada execução, sem verificar nada.',
          'Usar um módulo declarativo que garante a presença da linha, acrescentando-a só se ela ainda não existir.',
          'Pedir que alguém confira o arquivo toda manhã e acrescente a linha se estiver faltando.'
        ], 'Verificar antes de agir é o padrão idempotente. Acrescentar sempre duplica linhas; recriar sempre gera changed e pode apagar ajustes; conferência manual não é código.'),
        fill('q4', 'Complete: quando a tarefa precisou alterar algo, o resultado é ___; quando já estava correto, é ok.', `# resultados: ok (ja estava certo), ___ (alterou algo), failed (erro)`, ['changed'], 'changed é o resultado de uma tarefa que alterou o estado; ok indica que nada precisou mudar.'),
        mcq('q5', 'Qual teste detecta de forma simples uma tarefa não idempotente?', 'a', [
          'Aplicar duas vezes e exigir que a segunda não reporte mudança.',
          'Aplicar a configuração uma única vez e conferir se terminou sem erro no relatório.',
          'Ler o código da tarefa e checar se ele tem comentários explicando o que faz.',
          'Medir quanto tempo a tarefa leva, pois tarefas idempotentes terminam em menos de um segundo.'
        ], 'A segunda execução é que revela se há mudança repetida. Uma execução sem erro não mostra idempotência, comentário não é teste e duração não é critério.'),
        mcq('q6', 'Uma tarefa baixa "a versão mais recente" de um programa a cada execução. Qual problema isso traz?', 'a', [
          'Muda sem aviso entre execuções, gera changed sem motivo e traz risco por código não verificado.',
          'Não há problema, pois a versão mais recente é a mais segura e deve ser preferida.',
          'Só lentidão, já que o download repetido consome banda, sem efeito no resultado.',
          'O problema se limita à primeira execução; depois a ferramenta guarda a versão e não baixa mais.'
        ], 'Versões flutuantes quebram a reprodutibilidade e podem trazer mudanças não revisadas. É melhor fixar versão e verificar integridade. Não é só lentidão nem há cache garantido.'),
        mcq('q7', 'Por que reiniciar o serviço em toda execução, mesmo sem mudanças, é um problema?', 'b', [
          'Não é problema algum, pois reiniciar garante que o serviço leia a configuração mais recente.',
          'Causa interrupções desnecessárias e esconde o fato de nada ter mudado; um handler deve reiniciar só quando algo muda.',
          'Faz o relatório mostrar ok nas tarefas, o que impede a auditoria de saber o que mudou.',
          'Impede o serviço de ser iniciado depois, pois a ferramenta bloqueia reinícios consecutivos.'
        ], 'Reiniciar à toa gera indisponibilidade e changed falso. O handler condicionado a mudança resolve; a ferramenta não bloqueia reinícios e o relatório mostraria changed, não ok.'),
        fill('q8', 'Complete: na simulação, a função garantir_linha() verifica se a linha ___ no arquivo antes de acrescentar.', `def garantir_linha(linha):
    if linha in arquivo:    # a linha ja ___? entao nao faz nada
        return "ok"`, ['existe', 'esta', 'consta'], 'A verificação "já existe?" antes de agir é o que torna a tarefa idempotente: se existe, devolve ok e não altera nada.')
      ]
    },
    {
      id: 'ici-25-packer-e-imagens-padrao',
      title: 'Packer e imagens padrão',
      goal: 'Entender como construir imagens de máquina reprodutíveis e endurecidas, versioná-las, mantê-las atualizadas e impedir que segredos entrem nelas.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é uma imagem padrão', 'Imagem é o modelo de uma máquina (disco com sistema e programas) a partir do qual novas máquinas são criadas, como uma forma de bolo. Uma imagem padrão (às vezes chamada imagem dourada) já traz o sistema atualizado, os programas comuns e as configurações de segurança da organização. Packer é um exemplo de ferramenta que automatiza a construção de imagens a partir de um arquivo de código. O ganho: máquinas nascem prontas e iguais, sem esperar scripts de configuração.'),
          sl('Como a construção funciona (ilustrativo, não executado aqui)', 'O fluxo geral: 1) a ferramenta cria uma máquina temporária a partir de uma imagem base; 2) aplica a configuração (script ou ferramenta de configuração); 3) congela o resultado numa nova imagem com nome e versão; 4) destrói a máquina temporária. O arquivo é código versionado, revisado e executado no pipeline, e não por uma pessoa no seu computador. A sintaxe exata muda entre versões: confira a documentação da ferramenta na versão em uso.', `# ilustrativo, nao executado aqui
fonte "imagem-base" "web" {
  base_id  = "<ID-DA-IMAGEM-BASE-FIXADA>"
  nome     = "web-padrao-1.4.0"
}
construir {
  fontes = ["fonte.imagem-base.web"]
  passo "configuracao" { aplicar = "aplicar-hardening-e-pacotes" }
  passo "limpeza"      { aplicar = "remover-segredos-e-historicos" }
}`),
          sl('Reprodutível e endurecida', 'Reprodutível: a mesma entrada produz a mesma imagem. Para isso, fixe a imagem base por identificador, fixe as versões dos pacotes e construa em pipeline, nunca "à mão" com ajustes não registrados. Endurecida (hardening): reduzir a superfície de ataque, removendo programas e serviços desnecessários, desativando contas e portas padrão, ligando criptografia de disco, aplicando configurações de segurança de uma referência reconhecida e mantendo registros ligados. Princípio: a imagem já nasce segura, e quem precisar relaxar algo precisa justificar.'),
          sl('Atualização e versionamento', 'Imagens envelhecem: novas falhas de segurança são descobertas e a imagem antiga continua com elas. Reconstrua periodicamente e a cada correção importante, e TROQUE as máquinas por outras criadas da imagem nova (prática chamada infraestrutura imutável: não se conserta máquina em produção, substitui-se). Dê versão a cada imagem (web-padrao-1.4.0), registre o que há dentro (lista de pacotes) e guarde a anterior por um tempo para poder voltar atrás em caso de problema. Verifique a integridade e a origem da imagem base antes de confiar nela.'),
          sl('Segredos fora da imagem', 'Uma imagem é copiada, compartilhada entre contas e guardada por muito tempo: qualquer segredo dentro dela vaza junto. Antes de congelar, remova chaves SSH, tokens, arquivos de ambiente, históricos de comandos e registros que mencionem senhas. A máquina deve obter o segredo AO NASCER, de um cofre, com a própria identidade (credencial temporária e de privilégio mínimo). Erro comum: "deixar a chave na imagem só para testar" e esquecê-la lá; a correção é um passo de limpeza obrigatório e uma varredura automática que reprove imagens com segredos.'),
          sl('Quando usar imagem e quando outra coisa', 'Imagem serve para o que muda pouco e é caro de configurar na hora (sistema, agentes, programas base). O que muda a cada ambiente (endereços, nomes, parâmetros) fica fora da imagem e chega no primeiro boot (tema tratado mais adiante no curso) ou por configuração. Imagens demais (uma por pequena variação) viram um problema de manutenção; prefira poucas imagens base e configuração por cima.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem de criar máquinas a partir de uma imagem padrão?', 'b', [
          'A imagem dispensa atualizações de segurança, pois fica protegida contra qualquer falha nova.',
          'As máquinas nascem prontas e iguais, sem depender de scripts de configuração demorados no momento da criação.',
          'A imagem garante que dado pessoal algum seja tratado, porque o sistema já vem anonimizado.',
          'A imagem faz cada máquina se reconfigurar sozinha, o que dispensa qualquer ferramenta de código.'
        ], 'O benefício é rapidez e uniformidade. Imagens envelhecem e precisam de reconstrução; não anonimizam dados; e a construção da imagem em si continua sendo feita por código.'),
        mcq('q2', 'O que torna uma construção de imagem reprodutível?', 'd', [
          'Construir a imagem no mesmo computador pessoal, pelo mesmo técnico, para manter o jeito de fazer.',
          'Usar as versões mais recentes de tudo, para que a imagem seja única a cada construção.',
          'Fazer ajustes manuais depois de pronta a imagem, registrados num caderno de anotações.',
          'Fixar a imagem base e os pacotes e construir em pipeline, a partir de código versionado.'
        ], 'Reprodutibilidade exige entradas fixas e processo automatizado. Computador pessoal e ajustes manuais não são rastreáveis; versões flutuantes mudam o resultado.'),
        mcq('q3', 'Uma imagem de 8 meses atrás está em uso e novas falhas de segurança foram divulgadas. Qual é a ação adequada?', 'a', [
          'Reconstruir com as correções e substituir as máquinas por outras criadas da nova versão.',
          'Manter a imagem como está, pois uma imagem já validada não deve ser alterada.',
          'Entrar em cada máquina, uma a uma, e aplicar as correções à mão para não gerar nova imagem.',
          'Apagar a imagem antiga sem substituta, pois o risco desaparece sem a imagem.'
        ], 'O ciclo saudável é reconstruir e substituir. Manter parada deixa a falha; ajuste manual gera deriva; apagar sem substituir derruba a capacidade de criar máquinas.'),
        fill('q4', 'Complete: antes de congelar a imagem, deve-se remover chaves, tokens e históricos para que nenhum ___ fique dentro dela.', `# passo de limpeza obrigatorio antes de congelar a imagem:
# remover chaves, tokens e historicos -> nenhum ___ na imagem`, ['segredo', 'segredos'], 'Imagens são copiadas e compartilhadas; qualquer segredo dentro delas vaza junto, então a limpeza e a varredura são etapas obrigatórias.'),
        mcq('q5', 'Uma pessoa deixou uma chave de acesso dentro da imagem "só para facilitar os testes". Qual é o problema?', 'c', [
          'Não há problema, desde que a imagem seja marcada como de teste no nome da versão.',
          'Só custo extra de armazenamento, já que a chave ocupa espaço no disco da imagem.',
          'A chave se espalha por máquinas e cópias; deve sair da imagem e ser buscada em cofre.',
          'O problema só existe se a chave for muito longa, pois chaves curtas não são aproveitáveis.'
        ], 'Segredo em imagem é distribuído com ela, independentemente do rótulo. Não é questão de espaço nem de tamanho da chave. A máquina deve buscar o segredo ao nascer.'),
        mcq('q6', 'O que significa endurecer (hardening) uma imagem?', 'a', [
          'Reduzir a superfície de ataque: remover o desnecessário, desativar contas e portas padrão e aplicar configurações de segurança.',
          'Aumentar a quantidade de programas instalados para que a máquina atenda a qualquer necessidade futura.',
          'Compactar o disco da imagem para reduzir o tamanho e o tempo de transferência entre contas.',
          'Impedir que a imagem seja versionada, para que ninguém consiga alterar versões antigas.'
        ], 'Endurecer é diminuir o que pode ser atacado e ligar proteções. Mais programas ampliam a superfície; compactar é otimização sem relação; versionar é desejável.'),
        mcq('q7', 'Como versionar e manter imagens para permitir voltar atrás em caso de problema?', 'c', [
          'Sobrescrevendo a mesma imagem pelo mesmo nome, para que as máquinas usem a atual.',
          'Mantendo só a imagem mais antiga, que é a mais testada pelo uso em produção.',
          'Dando versão a cada imagem, registrando seu conteúdo e guardando as anteriores por um tempo.',
          'Guardando a imagem só no computador de quem a construiu, para evitar cópias não autorizadas.'
        ], 'Versão e histórico permitem rollback. Sobrescrever apaga o passado; manter a mais antiga carrega falhas; armazenar num computador pessoal perde controle e continuidade.'),
        fill('q8', 'Complete: em vez de consertar máquinas em produção, a prática chamada infraestrutura ___ as substitui por outras criadas da imagem nova.', `# infraestrutura ___: nao se conserta a maquina, substitui-se
# por uma nova criada da imagem atualizada`, ['imutável', 'imutavel'], 'Na infraestrutura imutável a máquina não é alterada depois de criada; mudanças viram nova imagem e substituição.')
      ]
    },
    {
      id: 'ici-26-cloud-init-e-bootstrap',
      title: 'cloud-init e configuração inicial',
      goal: 'Entender o que é a configuração do primeiro boot, o que cabe nela, seus limites e como manter segredos fora dos dados de usuário.',
      xp: 20,
      intro: {
        slides: [
          sl('Bootstrap: a configuração do primeiro boot', 'Bootstrap é a configuração mínima feita quando a máquina liga pela primeira vez: definir o nome, criar usuários, instalar alguns pacotes, gravar um arquivo de configuração, juntar-se a um grupo. cloud-init é um exemplo de ferramenta que lê instruções entregues pelo provedor (os dados de usuário, ou user-data) e as executa nesse primeiro boot, dentro da própria máquina. O código de criação da máquina só passa o texto; quem o executa é a máquina ao nascer.'),
          sl('Exemplo de arquivo (ilustrativo, não executado aqui)', 'O arquivo é declarativo, em texto (YAML). Os nomes das seções devem ser conferidos na documentação da ferramenta na versão em uso. Note que o exemplo usa apenas dados fictícios e nenhum segredo: ele diz ONDE a máquina busca o segredo, não qual é.', `# ilustrativo, nao executado aqui
#cloud-config
hostname: web-1
packages:
  - servidor-web
write_files:
  - path: /etc/app/app.conf
    permissions: "0640"
    content: |
      origem_segredos=cofre.example.com
      nome_do_segredo=banco-app
runcmd:
  - [ iniciar-servico, servidor-web ]`),
          sl('Limites do primeiro boot', '1) Roda uma vez por máquina (nos casos padrão): mudar o arquivo depois não reconfigura máquinas existentes. Para mudanças contínuas, use gerenciamento de configuração. 2) Tem limite de tamanho dos dados de usuário (varia por provedor): scripts enormes não cabem. 3) Depurar é mais difícil: a falha aparece nos registros do boot e a criação da máquina "deu certo" mesmo se a configuração falhou. 4) Não aparece no plano como efeito: o plano mostra o texto, não o resultado. Valide o texto com o verificador de esquema da ferramenta (conforme a documentação) e teste em máquina descartável.'),
          sl('Segredos fora dos dados de usuário', 'Os dados de usuário não são cofre: ficam guardados no provedor, aparecem em consoles e em planos e estados, e normalmente podem ser lidos de dentro da máquina por qualquer processo através do serviço de metadados. Colocar ali senha, token ou chave é o erro clássico. Correção: o arquivo só leva a configuração não sensível e o endereço do cofre; a máquina, com identidade própria de privilégio mínimo, busca o segredo no cofre ao subir, de preferência como credencial temporária. Também restrinja o acesso ao serviço de metadados (use as opções de proteção do provedor).'),
          sl('Dividindo responsabilidades', 'Uma boa divisão: a IMAGEM traz o que é pesado e estável (sistema, programas, endurecimento); o bootstrap traz o que é específico da instância (nome, ambiente, endereço do cofre, junção ao grupo); o gerenciamento de configuração cuida das mudanças ao longo da vida da máquina. Evite o contrário: bootstrap gigante que instala tudo na hora. Fica lento, falha com mais frequência (rede indisponível, repositório fora do ar) e não é reproduzível. Veja o curso de Linux para o que acontece no boot do sistema.')
        ]
      },
      questions: [
        mcq('q1', 'O que é executado pelo cloud-init e quando?', 'b', [
          'Atualizações contínuas, aplicadas toda vez que o arquivo de configuração muda, nas máquinas existentes.',
          'Instruções de configuração inicial, lidas dos dados de usuário e aplicadas pela própria máquina no primeiro boot.',
          'Instruções do pipeline, executadas pela estação de quem pediu a criação, antes de a máquina existir.',
          'Rotinas de cobrança do provedor, executadas ao desligar a máquina no fim do mês.'
        ], 'A configuração roda dentro da máquina, no primeiro boot. Não reaplica sozinha em máquinas existentes, não roda na estação da pessoa e não trata de cobrança.'),
        mcq('q2', 'Uma equipe edita o arquivo de bootstrap depois de 30 máquinas já terem sido criadas. O que acontece com essas máquinas?', 'd', [
          'Todas se reconfiguram sozinhas na próxima vez que reiniciarem, sem qualquer ação da equipe, porque o provedor reenvia os dados de usuário a cada reinício.',
          'São destruídas e recriadas automaticamente pelo provedor para refletir o arquivo novo.',
          'Passam a ignorar completamente o arquivo e não podem mais ser reconfiguradas por nenhum meio.',
          'Continuam como estavam; só as máquinas novas recebem a configuração nova, então é preciso gerenciamento de configuração para as antigas.'
        ], 'O bootstrap tem uso único por instância no comportamento padrão. As antigas ficam como estão; manutenção contínua requer outra ferramenta. Não há recriação automática nem bloqueio definitivo.'),
        mcq('q3', 'Um desenvolvedor quer colocar a senha do banco nos dados de usuário, pois são "privados". Qual é a resposta adequada?', 'a', [
          'Não colocar: dados de usuário são visíveis a processos e consoles; a máquina deve buscar o segredo no cofre.',
          'Pode colocar, desde que o texto esteja em maiúsculas, o que dificulta a leitura por terceiros.',
          'Colocar a senha se a máquina for desligada logo após o primeiro boot concluir, momento em que o conteúdo some da memória.',
          'Colocar a senha em um arquivo com menos de 100 linhas, pois só arquivos grandes são lidos.'
        ], 'Os dados de usuário não são um cofre; caixa alta, desligamento e tamanho do arquivo não protegem nada. A saída é buscar o segredo em tempo de execução.'),
        fill('q4', 'Complete: a configuração inicial da máquina lida pelo cloud-init chega pelos dados de ___.', `# dados entregues pela criacao da maquina e lidos no primeiro boot:
# dados de ___ (user-data)`, ['usuário', 'usuario', 'user'], 'user-data (dados de usuário) é o texto entregue pelo provedor e lido pela própria máquina ao subir.'),
        mcq('q5', 'Uma máquina foi criada com sucesso, mas o servidor web não subiu. Nos registros do primeiro boot aparece erro de rede ao baixar um pacote. O que isso mostra?', 'c', [
          'Que o provedor cobrou a máquina por engano, e que ela não deveria ter sido criada.',
          'Que o arquivo de bootstrap não foi lido, pois qualquer erro de rede impede a leitura de dados de usuário.',
          'Que criar a máquina e configurá-la são etapas separadas: uma pode funcionar e a outra falhar.',
          'Que o plano da ferramenta de IaC estava incorreto e deveria ter impedido a criação.'
        ], 'O plano não enxerga o que acontece dentro da máquina no boot. Depender de rede e repositórios externos no bootstrap é uma fragilidade; por isso se prefere trazer o pesado na imagem.'),
        mcq('q6', 'Qual divisão de responsabilidades é mais saudável?', 'a', [
          'Imagem com o pesado e estável, bootstrap com o específico da instância e gerenciamento de configuração para mudanças ao longo do tempo.',
          'Imagem vazia, bootstrap com a instalação de tudo e sem ferramenta de configuração depois.',
          'Imagem com tudo, inclusive segredos e endereços por ambiente, e bootstrap desnecessário.',
          'Sem imagem e sem bootstrap, e as pessoas instalam o que precisam depois de acessar a máquina, registrando o que fizeram em uma planilha.'
        ], 'A divisão por frequência de mudança e especificidade reduz falhas e dá reprodutibilidade. Bootstrap gigante é lento e frágil; segredos em imagem vazam; instalação manual não é código.'),
        mcq('q7', 'Como reduzir o risco de leitura indevida dos dados de usuário de dentro da máquina?', 'a', [
          'Manter ali só configuração não sensível e restringir o acesso ao serviço de metadados com as opções de proteção do provedor.',
          'Gravar ali a senha cifrada em base64, já que base64 impede que processos leiam o conteúdo.',
          'Manter a máquina sem rede por algumas horas depois do boot, para que ninguém a acesse.',
          'Colocar o conteúdo em um arquivo com extensão desconhecida, que os processos não abrem.'
        ], 'Menos sensível e menos acesso ao serviço de metadados é a combinação correta. Base64 é reversível, isolamento temporário não resolve e extensão de arquivo não é controle de acesso.'),
        fill('q8', 'Complete: a máquina busca o segredo no ___ usando sua própria identidade, em vez de recebê-lo nos dados de usuário.', `# dados de usuario: so o ENDERECO do ___ de segredos, nunca o segredo
origem_segredos=cofre.example.com`, ['cofre', 'vault'], 'O cofre de segredos guarda e entrega o valor a quem prova identidade; os dados de usuário carregam apenas a referência.')
      ]
    },
    {
      id: 'ici-53-dockerfile-e-imagens-seguras-como-codigo',
      title: 'Dockerfile e imagens seguras como código',
      goal: 'Escrever e revisar um Dockerfile como código: camadas, base mínima e fixada, usuário sem privilégio, sem segredos e com varredura.',
      xp: 20,
      intro: {
        slides: [
          sl('O Dockerfile é código de infraestrutura', 'Um Dockerfile é um arquivo de texto com as instruções para construir uma IMAGEM de contêiner: o pacote com o sistema mínimo e o programa que será executado. Como é texto, entra no Git, passa por revisão e gera sempre a mesma receita, o mesmo princípio que você viu em «Packer e imagens padrão» para imagens de máquina. Instruções comuns: FROM (imagem base de partida), COPY (copia arquivos para dentro), RUN (executa um comando durante a construção), ENV (define uma variável), USER (define quem executa o processo) e CMD (comando ao iniciar). Todo Dockerfile deste curso é ILUSTRATIVO, NÃO EXECUTADO aqui, e a sintaxe deve ser conferida na documentação da ferramenta na versão em uso. Para o funcionamento dos contêineres, veja o curso de Containers.'),
          sl('Camadas e ordem das instruções', 'Cada instrução (RUN, COPY...) gera uma CAMADA da imagem, e as camadas são guardadas em cache: se nada mudou até certa instrução, a construção reaproveita o resultado. Por isso a ordem importa. Coloque primeiro o que muda pouco (copiar a lista de dependências e instalá-las) e por último o que muda sempre (copiar o código-fonte); assim a instalação pesada não se repete a cada alteração de código. Outra consequência: o que entra em uma camada FICA no histórico da imagem. Se você copiar um arquivo sensível e apagá-lo em uma instrução seguinte, ele continua presente na camada anterior.', `# ilustrativo, nao executado aqui
FROM linguagem:1.2-slim
COPY requisitos.txt /app/
RUN instalar-dependencias
COPY src/ /app/src/
CMD ["app"]`),
          sl('Base mínima e fixada', 'A imagem base define quase tudo o que existe na sua imagem, inclusive as vulnerabilidades herdadas. Prefira uma base MÍNIMA (menos programas = menos coisas para atacar e para atualizar). E FIXE a versão: a tag latest aponta para algo que muda sem aviso, então a mesma receita gera imagens diferentes em dias diferentes. Uma tag de versão ajuda, mas o autor ainda pode reenviar a mesma tag com outro conteúdo; o DIGEST (um hash do conteúdo, na forma @sha256:...) identifica exatamente uma imagem. Fixar por digest e atualizar de propósito, por pull request revisado, dá reprodutibilidade, como as versões fixadas em «Providers e versionamento de dependências».'),
          sl('Usuário sem privilégio e nada de segredos', 'Por padrão, o processo dentro do contêiner pode rodar como administrador (root). Se o programa for comprometido, o invasor herda esse poder. Crie um usuário comum e use USER antes do comando final. Quanto a segredos: ENV e ARG ficam gravados nas camadas e no histórico da imagem, e quem baixar a imagem pode lê-los; o mesmo vale para um arquivo copiado por COPY . (que copia tudo, até arquivos de credenciais esquecidos). Correção: copie só o necessário (e use um arquivo de exclusão, como .dockerignore) e entregue o segredo em tempo de execução, vindo do cofre da plataforma (veja os mecanismos de segredos da ferramenta de contêineres, conforme a documentação, e o curso de Containers).', `# INSEGURO (ilustrativo): segredo e root
ENV API_TOKEN=<TOKEN-FICTICIO>
COPY . /app

# CORRECAO (ilustrativo): usuario comum, copia seletiva,
# segredo entregue na execucao, nao na imagem
RUN useradd --system appuser
COPY src/ /app/src/
USER appuser`),
          sl('Varredura, reprodutibilidade e revisão', 'Varredura de vulnerabilidades: um scanner de imagens compara os pacotes da imagem com listas públicas de falhas conhecidas e emite um relatório. Rode no pipeline, a cada construção, e falhe a etapa acima de uma gravidade combinada pela equipe; novas falhas surgem depois, então reescaneie imagens antigas também. Reprodutibilidade: base por digest, dependências com versões fixadas, sem baixar "o mais recente" durante a construção. Assine ou registre a origem da imagem se a ferramenta permitir (conforme a documentação). Como o Dockerfile é código, passe-o por pull request, como qualquer arquivo de IaC.'),
          sl('Simulação: verificador de boas práticas', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa (existem linters de Dockerfile de verdade). verificar() lê o TEXTO de um Dockerfile fictício, não o constrói nem o executa: procura FROM sem versão fixa ou sem digest, ausência de USER, ENV/ARG com nome de segredo e COPY . amplo. O digest do exemplo é de enchimento (zeros). A saída foi obtida de verdade.', `import re

DOCKERFILE_RUIM = """FROM linguagem:latest
ENV API_TOKEN=<TOKEN-FICTICIO>
COPY . /app
RUN instalar-dependencias
CMD ["app"]
"""

DOCKERFILE_BOM = """FROM linguagem:1.2-slim@sha256:0000000000000000000000000000000000000000000000000000000000000000
RUN useradd --system appuser
COPY requisitos.txt /app/
RUN instalar-dependencias
COPY src/ /app/src/
USER appuser
CMD ["app"]
"""

def verificar(texto):
    linhas = [l.strip() for l in texto.splitlines() if l.strip()]
    problemas = []
    base = next((l for l in linhas if l.upper().startswith("FROM ")), "")
    if ":latest" in base or ":" not in base:
        problemas.append("imagem base sem versao fixa (use tag de versao)")
    elif "@sha256:" not in base:
        problemas.append("tag sem digest (a tag pode mudar)")
    if not any(l.upper().startswith("USER ") for l in linhas):
        problemas.append("nenhum USER: o processo roda como administrador")
    for l in linhas:
        if re.match(r"(ENV|ARG)\\s+\\w*(TOKEN|SENHA|SECRET|KEY)\\w*", l, re.IGNORECASE):
            problemas.append("possivel segredo na imagem: " + l.split("=")[0])
    if "COPY . " in texto:
        problemas.append("COPY . copia tudo (inclusive arquivos sensiveis); copie so o necessario")
    return problemas

for nome, texto in [("ruim", DOCKERFILE_RUIM), ("bom", DOCKERFILE_BOM)]:
    achados = verificar(texto)
    print(f"Dockerfile {nome}: {len(achados)} problema(s)")
    for a in achados:
        print("  -", a)

# --- saida real (executado) ---
# Dockerfile ruim: 4 problema(s)
#   - imagem base sem versao fixa (use tag de versao)
#   - nenhum USER: o processo roda como administrador
#   - possivel segredo na imagem: ENV API_TOKEN
#   - COPY . copia tudo (inclusive arquivos sensiveis); copie so o necessario
# Dockerfile bom: 0 problema(s)`)
        ]
      },
      questions: [
        mc('q1', 'Um Dockerfile começa com FROM linguagem:latest. Qual é o principal problema?', [
          'A tag latest muda sem aviso, então a mesma receita gera imagens diferentes.',
          'A palavra latest faz a imagem ser construída sem camadas, o que impede o uso do cache de construção.',
          'A tag latest impede o uso de USER mais adiante no arquivo e obriga o processo a rodar como administrador.',
          'A tag latest faz o scanner de vulnerabilidades ignorar a imagem e não gerar relatório.'
        ], 'Sem versão fixa não há reprodutibilidade: a base muda sem passar por revisão. A tag não afeta as camadas, o USER nem o scanner.'),
        mc('q2', 'Para aproveitar o cache de camadas, qual ordem de instruções é mais eficiente em uma imagem de aplicação?', [
          'Copiar a lista de dependências e instalá-las primeiro; copiar o código-fonte por último.',
          'Copiar o código-fonte primeiro e instalar as dependências depois, em um único passo no fim do arquivo.',
          'Colocar o CMD no começo do arquivo.',
          'Repetir o FROM antes de cada instrução para recomeçar o cache.'
        ], 'O código muda a cada commit; as dependências mudam pouco. Instalar dependências antes de copiar o código mantém a camada pesada em cache. O CMD e FROMs repetidos não ajudam o cache.'),
        mc('q3', 'Uma equipe escreveu ENV SENHA_BANCO=<SEGREDO> no Dockerfile e depois apagou o arquivo local. Por que a imagem continua insegura?', [
          'O valor de ENV fica gravado na imagem e em seu histórico; quem baixar a imagem pode lê-lo.',
          'O ENV vale só durante a construção e não chega à imagem final, então o problema é outro.',
          'O ENV é apagado pelo FROM seguinte, o que faz o programa falhar em produção.',
          'A senha só vaza se o contêiner for executado como administrador.'
        ], 'ENV e ARG ficam nas camadas e no histórico, independentemente do que se faça com o arquivo local. O segredo deve ser entregue em execução, pelo cofre. Rodar como usuário comum reduz danos, mas não esconde o valor.'),
        fill('q4', 'Complete a instrução que define o usuário sem privilégio que executará o processo.', `RUN useradd --system appuser
___ appuser
CMD ["app"]`, ['USER'], 'A instrução USER define quem executa o processo; sem ela, ele roda como administrador por padrão.'),
        mc('q5', 'Qual diferença existe entre fixar a base por tag de versão e por digest?', [
          'O digest identifica o conteúdo exato da imagem; a tag pode ser reenviada com outro conteúdo.',
          'A tag é um hash do conteúdo; o digest é só um apelido legível.',
          'Não há diferença: ambos são nomes que o autor pode trocar quando quiser.',
          'O digest só funciona em imagens sem camadas, enquanto a tag vale para qualquer imagem.'
        ], 'O digest é um hash do conteúdo: mudou o conteúdo, mudou o digest. A tag é um rótulo que aponta para algo e pode ser movido. As outras opções invertem ou negam essa diferença.'),
        mc('q6', 'Um scanner reportou 3 vulnerabilidades críticas na base da imagem de produção, mas o código da aplicação não mudou. Qual é a resposta adequada?', [
          'Atualizar a base por pull request revisado, reconstruir, reescanear e promover a nova imagem.',
          'Ignorar, porque o código da aplicação é o que importa para a segurança da imagem em produção, e a base pouco muda.',
          'Desligar o scanner, pois ele acusa falhas que não são da aplicação.',
          'Editar a imagem direto no contêiner em execução.'
        ], 'Vulnerabilidades da base são parte da imagem. O caminho é código: atualizar, revisar, reconstruir e reescanear. Editar um contêiner em execução é mudança manual sem rastro e se perde ao recriá-lo.'),
        mc('q7', 'A linha COPY . /app copia o diretório inteiro do projeto. Qual risco isso traz e qual é a correção?', [
          'Pode levar arquivos sensíveis à imagem; a correção é copiar só o necessário.',
          'Impede o uso do cache de camadas por completo, e a correção é remover todas as instruções RUN do arquivo.',
          'Faz o contêiner rodar como administrador, e a correção é trocar o COPY pela instrução CMD no arquivo.',
          'Deixa a imagem sem sistema operacional, e a correção é fixar a imagem base com a tag mais recente.'
        ], 'Copiar tudo arrasta arquivos que nunca deveriam estar na imagem, e eles ficam no histórico. A correção é a cópia seletiva mais um arquivo de exclusão. O USER controla o administrador; COPY não remove sistema.'),
        fill('q8', 'Complete: o verificador procura segredos porque ENV e ___ gravam valores nas camadas da imagem.', `# instrucoes cujos valores ficam no historico da imagem:
# ENV e ___`, ['ARG'], 'ARG, assim como ENV, deixa o valor registrado nas camadas e no histórico; por isso nenhum dos dois serve para segredos.')
      ]
    },
    {
      id: 'ici-27-helm-e-kustomize-visao',
      title: 'Helm e Kustomize: visão geral',
      goal: 'Entender como empacotar e parametrizar manifestos Kubernetes e como manter sobreposições por ambiente de forma segura e revisável.',
      xp: 20,
      intro: {
        slides: [
          sl('Manifestos: o ponto de partida', 'No Kubernetes, você declara o que quer em arquivos de texto chamados manifestos (YAML): por exemplo, "quero 3 cópias da aplicação X, usando a imagem Y". Kubernetes é um orquestrador: um sistema que roda e mantém contêineres em um conjunto de máquinas (veja o curso de Containers). O problema: dev, homologação e produção são quase iguais, mudando réplicas, imagem, domínio e recursos. Copiar o manifesto por ambiente gera divergência.'),
          sl('Duas abordagens: pacote com modelos e sobreposições', 'Helm é um exemplo da primeira: um pacote (chart) com modelos de manifesto e um arquivo de valores que os preenche; você instala o pacote com valores por ambiente. Kustomize é um exemplo da segunda: uma base (manifestos comuns, sem lacunas) e overlays (sobreposições por ambiente) que alteram só o que difere. A primeira lembra modelos de arquivo (veja a lição sobre modelos); a segunda dispensa linguagem de modelo. As duas existem para evitar copiar e colar.'),
          sl('Exemplo (ilustrativo, não executado aqui)', 'Organização típica com sobreposições, e um trecho de valores. A sintaxe e os comandos mudam entre versões: conforme a documentação da ferramenta na versão em uso. Os nomes e endereços são fictícios, e nenhum segredo aparece.', `# ilustrativo, nao executado aqui
app/
  base/                 # manifestos comuns
    deployment, servico
  overlays/
    dev/    -> replicas: 1, imagem: app:<TAG-DEV>
    prod/   -> replicas: 3, imagem: app@<DIGEST-FIXADO>

# valores (estilo pacote)
replicas: 3
dominio: app.example.com
segredo_externo: banco-app   # NOME do segredo, nao o valor`),
          sl('Boas práticas de segurança', '1) Fixe versões: do chart ou da base e da imagem (de preferência por identificador imutável, o digest), nunca "latest". 2) Verifique a origem e a integridade de pacotes de terceiros, como faria com módulos e providers. 3) Nenhum segredo em valores ou manifestos: referencie segredos gerenciados por um cofre ou recurso externo. 4) Segurança por padrão nos manifestos: contêiner sem privilégio de administrador, limites de recursos, sem acesso público desnecessário. 5) Overlays de produção exigem revisão obrigatória.'),
          sl('Renderizar e revisar antes de aplicar', 'Tanto pacotes quanto sobreposições geram, no final, manifestos completos. O erro comum é revisar só o arquivo de valores e esquecer o resultado final. Gere (renderize) os manifestos finais e revise a DIFERENÇA em relação ao que está em produção, como no plano das lições anteriores. Faça isso no pipeline a cada pedido de mudança, para que quem aprova veja o efeito real, e não só a intenção.'),
          sl('Quando escolher qual', 'Sobreposições são simples quando as diferenças entre ambientes são pequenas e previsíveis. Pacotes com modelos servem quando a aplicação é distribuída para muita gente ou precisa de muita lógica condicional, ao custo de maior complexidade. Há equipes que combinam as duas. Em qualquer caso, a regra é a do curso: tudo versionado, parametrizado, revisado e testado.')
        ]
      },
      questions: [
        mcq('q1', 'Qual problema Helm e Kustomize ajudam a resolver?', 'd', [
          'Impedir que a aplicação falhe, pois ambos garantem que réplica alguma pare de funcionar.',
          'Substituir o Kubernetes, executando os contêineres diretamente nas máquinas sem orquestrador.',
          'Cifrar automaticamente os segredos da aplicação, o que dispensa um cofre externo.',
          'Evitar copiar e colar manifestos quase idênticos por ambiente, parametrizando ou sobrepondo só as diferenças.'
        ], 'Ambos tratam de parametrização e reuso de manifestos. Não garantem disponibilidade, não substituem o orquestrador e não resolvem a guarda de segredos.'),
        mcq('q2', 'Qual é a diferença principal entre as duas abordagens?', 'd', [
          'O pacote só funciona em produção, enquanto a sobreposição só funciona em ambientes de teste.',
          'O pacote guarda manifestos em texto puro, e a sobreposição os guarda cifrados no próprio repositório.',
          'Não há diferença: ambos exigem manter um manifesto completo separado por ambiente.',
          'O pacote preenche modelos com valores; a sobreposição altera só o que difere de uma base comum.'
        ], 'Modelos com valores versus base com sobreposições é a distinção conceitual. Nenhum dos dois é restrito a um ambiente, e nenhum dispensa a base comum de parametrização.'),
        mcq('q3', 'Um arquivo de valores de produção contém a senha do banco em texto puro. Qual é a correção?', 'c', [
          'Manter, mas renomear o arquivo para um nome pouco óbvio, o que dificulta encontrar a senha.',
          'Manter, mas reduzir o repositório a poucos leitores, e o risco deixa de existir, pois o histórico passa a ser lido por menos gente.',
          'Remover o valor, rotacionar a senha por ter sido exposta e referenciar um segredo gerenciado por um cofre ou recurso externo.',
          'Manter, mas trocar a senha a cada ano, porque a troca periódica elimina a exposição prévia.'
        ], 'Senha versionada já está exposta no histórico: precisa sair do código e ser trocada. Nome de arquivo, menos leitores e troca esporádica não resolvem a causa.'),
        fill('q4', 'Complete: na abordagem de sobreposições, a parte comum a todos os ambientes chama-se ___ e as diferenças ficam nos overlays.', `app/
  ___/       # manifestos comuns a todos os ambientes
  overlays/  # diferencas por ambiente (dev, prod)`, ['base'], 'A base reúne o que é comum; cada overlay altera apenas o que difere no seu ambiente.'),
        mcq('q5', 'Por que fixar a imagem por identificador imutável (digest) em vez de usar uma etiqueta como "latest"?', 'c', [
          'Porque o identificador deixa a imagem menor e mais rápida de baixar, já que o cliente baixa só as camadas que mudaram.',
          'Porque etiquetas são proibidas pelo Kubernetes e causam erro de leitura do manifesto.',
          'Porque a etiqueta pode apontar para imagens diferentes com o tempo, e o identificador não muda.',
          'Porque o identificador criptografa a imagem, impedindo que outras pessoas a utilizem.'
        ], 'Reprodutibilidade e verificação de integridade vêm do identificador. Ele não altera tamanho, etiquetas são permitidas e o digest não cifra nada.'),
        mcq('q6', 'Uma equipe só revisa o arquivo de valores, e a aplicação em produção foi parar com o dobro das réplicas previstas. Qual prática teria evitado isso?', 'b', [
          'Aprovar o pedido mais rápido, pois revisões demoradas causam esquecimento de detalhes, já que a ferramenta cobre o resto.',
          'Renderizar os manifestos finais e revisar a diferença contra o que está em produção, no pedido de mudança.',
          'Aplicar direto em produção e conferir depois, já que reverter é fácil.',
          'Dispensar a revisão, pois os valores são só números e não afetam a infraestrutura.'
        ], 'O efeito real está no manifesto renderizado; revisar apenas os valores perde a combinação com o modelo ou a base. Aplicar sem revisar e dispensá-la aumentam o risco.'),
        mcq('q7', 'Qual medida de segurança por padrão se aplica aos manifestos de uma aplicação?', 'd', [
          'Executar o contêiner como administrador para garantir que ele consiga gravar onde precisar.',
          'Deixar a aplicação exposta publicamente por padrão e fechar o acesso só se houver incidente.',
          'Deixar sem limites de recursos, para que a aplicação não seja interrompida por falta de memória, já que a memória do cluster é abundante.',
          'Executar o contêiner sem privilégios de administrador e definir limites de recursos, evitando exposição pública desnecessária.'
        ], 'Privilégio mínimo, limites e exposição mínima são o padrão seguro. Administrador, exposição pública e ausência de limites ampliam a superfície e o risco de impacto sobre outros serviços.'),
        fill('q8', 'Complete: no exemplo, o arquivo de valores guarda apenas o ___ do segredo externo, nunca o valor dele.', `segredo_externo: banco-app   # o ___ do segredo, nao o valor`, ['nome'], 'Valores referenciam o segredo pelo nome; o conteúdo fica em um cofre ou recurso externo gerenciado com acesso controlado.')
      ]
    },
    {
      id: 'ici-60-serverless-e-eventos-como-codigo',
      title: 'Serverless e eventos como código',
      goal: 'Declarar funções, gatilhos, permissões e limites em código, com privilégio mínimo por função, segredos fora do código e implantação gradual.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é serverless e o que vira código', 'Em um modelo serverless (sem servidor para você administrar), você entrega uma FUNÇÃO: um pedaço pequeno de código que o provedor executa só quando algo acontece, e cobra pelo uso. Ainda existem servidores, mas quem os mantém é o provedor (veja o curso de Modelos de Nuvem sobre responsabilidade compartilhada). O que você precisa declarar, e por isso vai para o código de infraestrutura: a função em si (qual pacote de código), o GATILHO (o evento que a dispara: um arquivo novo, uma mensagem em fila, uma chamada HTTP, um horário), as PERMISSÕES da função, as variáveis de ambiente e os LIMITES (memória, tempo máximo). Tudo isso em texto versionado, revisado e aplicado por pipeline.'),
          sl('Exemplo de manifesto (ilustrativo, não executado aqui)', 'Cada ferramenta tem seu formato, e a sintaxe muda entre versões: confira a documentação da ferramenta na versão em uso. Este manifesto é inventado, só para mostrar as peças. Repare que a função tem UM gatilho, UMA lista curta de permissões e um tempo máximo, e que o segredo aparece apenas como referência ao cofre, jamais como valor.', `# ilustrativo, nao executado aqui (formato inventado)
funcao: gera-miniatura
pacote: artefatos/gera-miniatura-1.4.0.zip
gatilho:
  tipo: arquivo-criado
  origem: imagens
permissoes:
  - ler:imagens
  - gravar:miniaturas
ambiente:
  PASTA_SAIDA: miniaturas
  CHAVE_API: segredo://cofre/chave-api   # referencia, nao o valor
limites:
  memoria_mb: 256
  tempo_max_s: 10`),
          sl('Privilégio mínimo por função', 'Cada função deve ter a SUA identidade, com só as permissões que usa. Erro comum: uma identidade única e ampla (por exemplo, acesso a tudo) compartilhada por todas as funções. Então uma falha em qualquer função, ou uma dependência comprometida, abre tudo. Correção: uma identidade por função, permissões por ação e por recurso (ler a pasta imagens, gravar na pasta miniaturas), sem curingas. Revise as permissões no pull request como revisaria qualquer política, conforme visto em «Identidade e permissões como código» no nível iniciante. Funções que recebem eventos de fora (HTTP) também exigem validar a entrada, porque o gatilho é a porta de entrada.'),
          sl('Variáveis, segredos, limites e tempo máximo', 'Variáveis de ambiente servem para configuração não sensível (nome de pasta, modo). Segredos NÃO entram no manifesto, no pacote nem em variável escrita em texto: a função lê o valor do cofre na execução, usando sua identidade. Limites protegem você: o TEMPO MÁXIMO interrompe uma função presa (e evita uma cobrança descontrolada), a memória limita o consumo, e um limite de concorrência impede que uma enxurrada de eventos esgote o sistema que a função chama (como um banco). Defina também o que acontece quando a função falha: tentar de novo quantas vezes e para onde vai o evento que nunca deu certo (uma fila de mensagens com falha), para ninguém perder o evento sem perceber.'),
          sl('Versionamento e implantação gradual', 'O pacote da função deve ter versão fixa (artefatos/gera-miniatura-1.4.0.zip), construído uma vez e promovido entre ambientes, não reconstruído em produção. A implantação gradual (canário) manda uma pequena fração do tráfego para a versão nova, observa erros e latência (mais adiante no curso há uma lição sobre observabilidade) e só então amplia; se as métricas piorarem, volta-se à versão anterior, que continua disponível. Nada disso substitui testes em ambiente efêmero. Para reduzir riscos de dados pessoais, a função processa o mínimo necessário e não registra o conteúdo do evento nos logs.'),
          sl('Simulação: gatilho e permissão', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. FUNCOES é um dicionário com gatilho, permissões e tempo máximo de cada função. disparar() acha a função inscrita naquele evento e decide: NEGADO se a ação não está nas permissões, INTERROMPIDO se passou do tempo máximo, ok caso contrário; sem função inscrita, nada roda. A saída foi obtida de verdade; os nomes são fictícios.', `FUNCOES = {
    "gera-miniatura": {
        "gatilho": "arquivo-criado:imagens",
        "permissoes": {"ler:imagens", "gravar:miniaturas"},
        "tempo_max_s": 10,
    },
    "envia-aviso": {
        "gatilho": "fila:avisos",
        "permissoes": {"ler:avisos"},
        "tempo_max_s": 5,
    },
}

def disparar(evento, acao, duracao_s):
    for nome, f in FUNCOES.items():
        if f["gatilho"] != evento:
            continue
        if acao not in f["permissoes"]:
            print(f"{nome}: NEGADO ({acao} nao esta nas permissoes)")
        elif duracao_s > f["tempo_max_s"]:
            print(f"{nome}: INTERROMPIDO (levou {duracao_s}s, limite {f['tempo_max_s']}s)")
        else:
            print(f"{nome}: ok ({acao} em {duracao_s}s)")
        return
    print(f"evento {evento}: nenhuma funcao inscrita")

disparar("arquivo-criado:imagens", "gravar:miniaturas", 3)
disparar("arquivo-criado:imagens", "apagar:imagens", 3)
disparar("fila:avisos", "ler:avisos", 8)
disparar("fila:relatorios", "ler:avisos", 1)

# --- saida real (executado) ---
# gera-miniatura: ok (gravar:miniaturas em 3s)
# gera-miniatura: NEGADO (apagar:imagens nao esta nas permissoes)
# envia-aviso: INTERROMPIDO (levou 8s, limite 5s)
# evento fila:relatorios: nenhuma funcao inscrita`)
        ]
      },
      questions: [
        mc('q1', 'O que é o gatilho de uma função serverless?', [
          'O evento que dispara a função, como um arquivo novo, uma mensagem em fila ou um horário.',
          'O servidor reservado onde a função fica ligada, à espera de chamadas, mesmo quando nada acontece.',
          'A senha que a função usa para entrar no cofre.',
          'O arquivo de estado que lista as funções.'
        ], 'O gatilho define quando a função roda, e é declarado em código. A função não fica em servidor dedicado ligado, a senha é um segredo à parte e o estado é outra coisa.'),
        mc('q2', 'Duas funções, uma que lê imagens e outra que envia avisos, usam a mesma identidade com acesso total aos recursos da conta. Qual é o problema?', [
          'Uma falha em qualquer função expõe tudo que a identidade alcança; o correto é uma identidade por função com permissões mínimas.',
          'A identidade compartilhada deixa as funções mais lentas porque o provedor limita as chamadas.',
          'A identidade ampla impede que o gatilho dispare, pois exige permissões específicas.',
          'Não há problema, desde que o manifesto esteja em um repositório privado.'
        ], 'Privilégio mínimo por função limita o estrago de um erro ou comprometimento. Repositório privado não corrige permissão ampla, e a identidade compartilhada não torna nada mais lento nem impede o gatilho.'),
        mc('q3', 'Uma equipe precisa dar à função uma chave de API. Qual é o jeito certo?', [
          'Manter só uma referência ao cofre e deixar a função ler o valor na execução.',
          'Escrever a chave em uma variável de ambiente do manifesto, já que o repositório é privado e restrito.',
          'Colocar a chave dentro do pacote zip da função, que ninguém lê depois de enviado ao provedor.',
          'Gravar a chave em um arquivo do repositório e cifrá-lo em base64 para dificultar a leitura.'
        ], 'Segredos ficam no cofre e são lidos em tempo de execução com a identidade da função. Manifesto, pacote e base64 expõem ou só disfarçam o valor, e o repositório privado não é cofre.'),
        fill('q4', 'Complete: o ___ máximo interrompe uma função presa e evita cobrança descontrolada.', `limites:
  memoria_mb: 256
  ___max_s: 10`, ['tempo'], 'O tempo máximo (timeout) encerra a execução que passou do limite, protegendo contra funções presas e custo inesperado.'),
        mc('q5', 'Uma função recebe 100 eventos por segundo e chama um banco que suporta 20 conexões. Qual medida de código ajuda a proteger o banco?', [
          'Declarar limite de concorrência abaixo da capacidade do banco.',
          'Remover o tempo máximo, para a função terminar sem pressa, mesmo que demore muito.',
          'Aumentar a memória da função até o máximo que o provedor permitir nessa conta.',
          'Dar à função permissão de administrador do banco para evitar recusas.'
        ], 'O limite de concorrência impede mais execuções simultâneas do que o banco aguenta. Mais memória ou mais permissões não controlam o número de chamadas, e sem tempo máximo as execuções presas ocupam conexões por mais tempo.'),
        mc('q6', 'Como funciona uma implantação gradual (canário) de uma função nova?', [
          'Envia-se uma pequena fração do tráfego à versão nova, observam-se os erros e só então se amplia.',
          'Troca-se a versão em todos os ambientes ao mesmo tempo, e quem notar um erro avisa depois, com tudo já publicado.',
          'Reconstrói-se o pacote em produção a cada chamada.',
          'Mantém-se a versão antiga desligada, para ninguém a usar por engano.'
        ], 'O canário limita o alcance de um defeito e permite voltar atrás. Trocar tudo de uma vez não limita, reconstruir em produção quebra a reprodutibilidade, e desligar a antiga elimina o plano de volta.'),
        mc('q7', 'Um evento chega com dados de um cliente fictício (nome e e-mail). Qual prática de registro é mais adequada?', [
          'Registrar apenas um identificador do evento e o resultado, sem copiar o conteúdo com dados pessoais.',
          'Registrar o evento completo, pois ajuda a depurar qualquer erro futuro.',
          'Registrar o evento completo, mas só em letras maiúsculas.',
          'Desligar os registros de falha para não guardar nada.'
        ], 'Minimizar dados nos logs reduz o risco e a obrigação de proteção (LGPD, em visão geral). Maiúsculas não anonimizam, e desligar os registros de falha tira a capacidade de diagnosticar.'),
        fill('q8', 'Complete: no manifesto, o segredo aparece só como ___ ao cofre, não como valor.', `ambiente:
  CHAVE_API: segredo://cofre/chave-api   # ___ ao cofre`, ['referência', 'referencia'], 'Uma referência diz onde buscar o segredo; o valor continua no cofre e é lido na execução.')
      ]
    },
    {
      id: 'ici-28-kubernetes-declarativo-e-reconciliacao',
      title: 'Kubernetes declarativo e reconciliação',
      goal: 'Entender o laço observar-comparar-agir, como ele produz autocura e quais são seus limites e cuidados.',
      xp: 20,
      intro: {
        slides: [
          sl('Declarativo: dizer o resultado, não os passos', 'Em um modelo imperativo você diz o que fazer ("inicie mais uma cópia"). Em um modelo declarativo você descreve o resultado desejado ("quero 3 cópias") e o sistema descobre como chegar lá. Kubernetes é construído assim: você grava no sistema o estado desejado, e componentes chamados controladores trabalham para fazer o estado real igualar o desejado. Estado desejado é o que você pediu; estado real (atual) é o que de fato existe agora.'),
          sl('O laço de controle', 'Cada controlador repete, sem parar, três passos: 1) OBSERVAR o estado real (quantas cópias estão rodando?); 2) COMPARAR com o desejado (esperado 3, existem 2: diferença de 1); 3) AGIR para reduzir a diferença (criar 1 cópia). Depois recomeça. Esse laço de reconciliação não depende de lembrar o que aconteceu: ele olha o estado atual e corrige, por isso se recupera mesmo se perdeu um aviso ou se algo mudou fora do esperado.'),
          sl('Autocura (simulação executada)', 'Autocura é a capacidade de voltar ao estado desejado depois de uma falha, sem intervenção humana. Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. No ciclo 2 a cópia pod-2 some (falha simulada): o laço observa 2, compara com 3 e cria pod-4. No ciclo 4 o desejado cai para 2: o laço observa 3 e remove uma. A saída abaixo é real.', `desejado = 3
pods = {"pod-1", "pod-2", "pod-3"}
proximo = 4

def ciclo(n):
    global proximo
    if n == 2:
        pods.discard("pod-2")          # falha simulada
    atual = len(pods)                  # 1) observar
    print("ciclo", n, "| desejado", desejado, "| atual", atual)
    if atual < desejado:               # 2) comparar
        for _ in range(desejado - atual):   # 3) agir
            pods.add("pod-%d" % proximo)
            print("   criou pod-%d" % proximo)
            proximo += 1
    elif atual > desejado:
        for _ in range(atual - desejado):
            sobra = sorted(pods)[-1]
            print("   removeu", sobra)
            pods.discard(sobra)

for n in range(1, 5):
    ciclo(n)
    if n == 3:
        desejado = 2
print(sorted(pods))

# ---- saída real ----
ciclo 1 | desejado 3 | atual 3
ciclo 2 | desejado 3 | atual 2
   criou pod-4
ciclo 3 | desejado 3 | atual 3
ciclo 4 | desejado 2 | atual 3
   removeu pod-4
['pod-1', 'pod-3']`),
          sl('Por que o laço é robusto', 'Como o controlador sempre compara o estado atual com o desejado, ele é idempotente: quando já estão iguais, não faz nada. Também tolera falhas parciais: se uma ação não funcionou, o próximo ciclo tenta de novo. Isso explica por que a mesma ideia aparece além do Kubernetes: ferramentas de IaC reconciliam recursos de nuvem, e GitOps (visto mais adiante no curso) reconcilia o cluster com o repositório. Para a infraestrutura de contêineres em si, veja o curso de Containers.'),
          sl('Limites e cuidados', '1) Reconciliar não é mágica: se a causa da falha persiste (imagem com defeito), o laço cria cópias que caem de novo (laço de reinício); os sistemas usam esperas crescentes para não sobrecarregar. 2) Mudança manual no estado real é desfeita pelo laço, o que é desejado para derivas, mas confunde quem editou à mão: o certo é alterar o estado desejado, no código. 3) O laço só corrige o que foi declarado: dados e configurações fora do modelo escapam. 4) Quem pode gravar o estado desejado manda no cluster: aplique privilégio mínimo, ambientes separados e revisão obrigatória das mudanças.'),
          sl('Aplicação em IaC', 'O ciclo mental serve para tudo: declare o desejado em código, deixe um processo comparar e agir, e trate qualquer diferença como deriva a ser corrigida (ou o código ajustado, se a mudança foi correta). Monitore também a reconciliação: um laço que não consegue convergir deve gerar alerta, e não repetir em silêncio.')
        ]
      },
      questions: [
        mcq('q1', 'O que diferencia o modelo declarativo do imperativo?', 'c', [
          'No declarativo a pessoa digita cada comando manualmente, e no imperativo a ferramenta decide tudo.',
          'No declarativo o sistema só funciona em um servidor, e no imperativo funciona em vários.',
          'No declarativo descreve-se o resultado desejado e o sistema descobre como chegar a ele; no imperativo listam-se os passos a executar.',
          'No declarativo não há estado atual, e no imperativo o estado atual é obrigatório.'
        ], 'Declarativo é descrever o "o quê", imperativo é descrever o "como". Os demais enunciados trocam os papéis ou inventam restrições inexistentes; ambos lidam com o estado atual.'),
        mcq('q2', 'Quais são, em ordem, os três passos do laço de controle?', 'd', [
          'Agir, observar e só depois comparar, para confirmar o efeito da ação inicial.',
          'Comparar, desligar o sistema e agir, para evitar conflitos durante a correção.',
          'Esperar um comando humano, observar o resultado e arquivar o relatório do ciclo.',
          'Observar o estado real, comparar com o desejado e agir para reduzir a diferença.'
        ], 'O laço é observar, comparar, agir, repetidamente. Agir antes de comparar não tem base; desligar o sistema não faz parte; esperar comando humano contraria a autocura.'),
        mcq('q3', 'O desejado é 3 cópias e o laço observa 2 em execução. O que ele faz?', 'b', [
          'Apaga as 2 existentes e recria 3 do zero, pois é a forma mais segura de igualar.',
          'Cria uma cópia para eliminar a diferença e reobserva no próximo ciclo.',
          'Não faz nada e espera uma pessoa decidir, já que diferenças precisam de aprovação.',
          'Reduz o desejado para 2, para que ele combine com a realidade atual.'
        ], 'O controlador age sobre a diferença (3 menos 2 igual a 1). Não recria tudo, não espera aprovação e não altera o desejado, que é a fonte da verdade.'),
        fill('q4', 'Complete: a capacidade de voltar ao estado desejado depois de uma falha, sem intervenção humana, chama-se auto___.', `# desejado=3, atual=2 -> o laco cria 1 copia
# esse comportamento e a auto___`, ['cura'], 'Autocura é o retorno automático ao estado desejado, resultado direto do laço observar-comparar-agir.'),
        mcq('q5', 'Alguém altera à mão o número de cópias de 3 para 5 diretamente no cluster, mas o estado desejado no código continua 3. O que o laço faz?', 'c', [
          'Mantém 5, pois a alteração manual é mais recente e tem prioridade.',
          'Pára de funcionar e exibe um erro até que alguém apague a alteração manual.',
          'Volta o estado real para 3, pois o desejado é a referência; para mudar de fato, é preciso alterar o código.',
          'Passa o desejado para 5 sozinho e grava a mudança no repositório.'
        ], 'O laço compara com o desejado declarado, e por isso desfaz o desvio manual. Recência não dá prioridade, o laço não pára e não reescreve o código.'),
        mcq('q6', 'Uma imagem com defeito faz cada cópia cair 5 segundos após iniciar. O que acontece com a reconciliação?', 'a', [
          'O laço segue criando cópias que caem; é preciso corrigir a imagem, e o sistema espera mais a cada tentativa.',
          'O laço resolve o defeito da imagem sozinho, reescrevendo-a.',
          'O laço desiste definitivamente após a primeira queda e remove o desejado.',
          'O laço cria cópias sem nenhum limite de frequência até esgotar os recursos do cluster, derrubando os outros serviços.'
        ], 'O laço corrige diferenças de quantidade, não defeitos de conteúdo. Tentativas repetidas ocorrem com espera crescente. Ele não reescreve imagens nem desiste.'),
        mcq('q7', 'Quem pode gravar o estado desejado de um cluster deve ter qual nível de acesso?', 'b', [
          'Acesso total a qualquer pessoa da equipe, pois a reconciliação desfaz erros de qualquer modo.',
          'Privilégio mínimo, com ambientes separados e revisão obrigatória das mudanças, pois quem altera o desejado controla o cluster.',
          'Acesso anônimo, para que a automação consiga ler o desejado sem autenticação.',
          'Acesso só por uma conta compartilhada, para simplificar o registro de quem alterou, o que torna o rastreio de mudanças mais simples.'
        ], 'O estado desejado é o ponto de controle: precisa de privilégio mínimo e revisão. A reconciliação não desfaz mudanças desejadas por quem tem acesso; conta compartilhada e acesso anônimo destroem a auditoria.'),
        fill('q8', 'Complete: na simulação, o laço compara o número de cópias ___ com o desejado para decidir se cria ou remove.', `atual = len(pods)       # 1) observar
if atual < desejado:    # 2) comparar o ___ com o desejado`, ['atual', 'real'], 'O laço compara o estado real (atual) com o desejado; a diferença define a ação: criar se faltam, remover se sobram.')
      ]
    },
    {
      id: 'ici-29-gitops-visao',
      title: 'GitOps: visão geral',
      goal: 'Entender o modelo em que o Git é a fonte da verdade e um agente aplica o que está no repositório, com suas vantagens e cuidados de segurança.',
      xp: 20,
      intro: {
        slides: [
          sl('A ideia', 'GitOps é a prática de usar o repositório Git como fonte da verdade do estado desejado da infraestrutura, e de deixar um agente aplicar e manter esse estado. Ele junta o que você já viu: infraestrutura declarada em código, versionada e revisada (pedidos de mudança), mais um laço de reconciliação (lição anterior) que compara o ambiente real com o repositório. Argo CD e Flux são exemplos de agentes; veja também o curso de Modelos de Nuvem para o panorama.'),
          sl('Como funciona', '1) Alguém propõe uma mudança no repositório (pedido de mudança). 2) Outra pessoa revisa e aprova. 3) Ao entrar na ramificação principal, o repositório contém o novo desejado. 4) O agente, que roda junto do ambiente, percebe a diferença e aplica. 5) Continua comparando: qualquer mudança manual é detectada e desfeita ou sinalizada. Note o modelo de puxar (pull): o agente de dentro busca o repositório, em vez de um sistema externo empurrar mudanças com credenciais poderosas.'),
          sl('Simulação executada', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. repo é o histórico de commits (cada item é um desejado); agente() compara o cluster com o último commit e aplica se diferir. Veja: a sincronização inicial aplica; a segunda não faz nada; uma alteração manual (web=9) é revertida; e voltar atrás é um NOVO commit que restaura o estado anterior (reverter), preservando o histórico. A saída é real.', `repo = [{"web": 2}, {"web": 3}, {"web": 5}]     # historico de commits (estado desejado)
cluster = {"web": 0}

def agente(rotulo):
    desejado = repo[-1]
    if cluster != desejado:
        print(rotulo, "-> aplicando", desejado, "(cluster estava", cluster, ")")
        cluster.clear()
        cluster.update(desejado)
    else:
        print(rotulo, "-> em sincronia")

agente("sync 1")
agente("sync 2")
cluster["web"] = 9                   # alteracao manual (deriva)
agente("sync 3 (apos mudanca manual)")
repo.append(dict(repo[-2]))          # reverter: novo commit com o estado anterior
agente("sync 4 (apos reverter commit)")
print("commits:", len(repo))

# ---- saída real ----
sync 1 -> aplicando {'web': 5} (cluster estava {'web': 0} )
sync 2 -> em sincronia
sync 3 (apos mudanca manual) -> aplicando {'web': 5} (cluster estava {'web': 9} )
sync 4 (apos reverter commit) -> aplicando {'web': 3} (cluster estava {'web': 5} )
commits: 4`),
          sl('Vantagens', 'Auditoria: o histórico do Git diz quem mudou o quê, quando e quem aprovou. Reversão: voltar um commit volta o desejado. Revisão: toda mudança passa por pedido de mudança. Consistência: derivas são corrigidas ou apontadas. Menos credenciais espalhadas: o agente dentro do ambiente puxa, então o sistema de integração não precisa de credencial poderosa de produção. Recuperação: um ambiente novo se reconstrói apontando o agente para o repositório.'),
          sl('Cuidados', '1) O acesso ao repositório É acesso à produção: proteja a ramificação principal (revisão obrigatória, sem envio direto), exija autenticação forte e restrinja quem aprova. 2) Segredos: nunca em texto puro no Git; use segredos cifrados ou referências a um cofre externo. 3) O agente tem privilégio alto: limite o escopo (por ambiente e área), com privilégio mínimo. 4) Reverter um commit não desfaz efeitos em dados (um banco apagado não volta): proteja recursos críticos e mantenha cópias de segurança. 5) Alerte quando a sincronização falha: laço que não converge precisa de atenção humana.'),
          sl('Organização', 'Separe, quando fizer sentido, o repositório do código da aplicação do repositório de configuração do ambiente (o que é implantado onde). Use ramificações ou diretórios por ambiente, com regras mais rígidas para produção. Registre a versão exata (imagem fixada por identificador) no repositório de configuração: assim o Git descreve com precisão o que está em execução. Para o fluxo de plano e aplicação em ferramentas de nuvem, veja mais adiante no curso.')
        ]
      },
      questions: [
        mcq('q1', 'O que significa "Git como fonte da verdade" em GitOps?', 'c', [
          'O Git guarda cópia de segurança dos dados dos usuários da aplicação, como um banco de dados.',
          'O ambiente real é a fonte da verdade, e o repositório só documenta o que existe.',
          'O estado desejado é o que está no repositório, e o ambiente real deve igualar-se a ele.',
          'O Git executa diretamente as aplicações, no lugar de um servidor ou orquestrador.'
        ], 'A fonte da verdade é o desejado versionado. Git não é banco de dados de usuários, o ambiente real não define o desejado e o Git não executa aplicações.'),
        mcq('q2', 'Qual é o papel do agente em GitOps?', 'b', [
          'Escrever as mudanças no repositório, decidindo sozinho o que deve ser alterado.',
          'Comparar continuamente o ambiente com o repositório e aplicar ou sinalizar diferenças.',
          'Substituir a revisão humana, aprovando automaticamente os pedidos de mudança, para acelerar as entregas.',
          'Fazer cópias de segurança diárias dos bancos de dados do ambiente.'
        ], 'O agente reconcilia (observa, compara, aplica). Quem propõe e aprova mudanças são pessoas; backup é outra função.'),
        mcq('q3', 'No ciclo da simulação, alguém altera o cluster manualmente (web=9) enquanto o repositório diz web=5. O que acontece no próximo ciclo?', 'd', [
          'O agente atualiza o repositório para 9, pois a alteração é mais recente.',
          'O agente não percebe, pois só verifica o ambiente quando o repositório muda.',
          'O agente interrompe a aplicação até alguém aprovar a mudança manual.',
          'O agente detecta a diferença e aplica o desejado, voltando para 5.'
        ], 'O agente compara continuamente e o repositório manda. Não escreve de volta no Git, não depende só de eventos do repositório e não exige aprovação para desfazer o desvio.'),
        fill('q4', 'Complete: em GitOps, voltar atrás é feito com um commit que ___ a mudança anterior, mantendo o histórico.', `# reverter: novo commit com o estado anterior
repo.append(dict(repo[-2]))   # voltar atras = commit que ___ a mudanca`, ['reverte', 'desfaz', 'reverter', 'reverta'], 'Reverter cria um novo commit que restaura o estado anterior, e o histórico continua íntegro e auditável.'),
        mcq('q5', 'Qual é uma vantagem do modelo de puxar (pull) em relação ao de empurrar (push) de um sistema externo?', 'a', [
          'O sistema externo não precisa guardar credenciais poderosas do ambiente, pois o agente interno busca o repositório.',
          'O ambiente passa a aceitar mudanças de qualquer pessoa na internet, sem autenticação.',
          'O agente passa a funcionar sem o repositório, mantendo cópia local permanente do desejado.',
          'O modelo dispensa o pedido de mudança, pois o agente aplica qualquer alteração imediatamente, o que acelera a entrega de novas versões.'
        ], 'Menos credenciais de produção espalhadas é o ganho do pull. Não há aceitação anônima, o agente depende do repositório e a revisão continua necessária.'),
        mcq('q6', 'A equipe colocou a senha do banco em texto puro no repositório de configuração, porque "o repositório é privado". Qual é o problema?', 'a', [
          'O segredo fica no histórico e nas cópias; é preciso removê-lo, trocá-lo e usar cifra ou cofre externo.',
          'Não há problema, pois repositório privado é suficiente para qualquer segredo de produção, e basta restringir quem faz commits.',
          'Só a pessoa que fez o commit tem acesso ao conteúdo, então o risco é pequeno.',
          'O problema é só o tamanho do arquivo, que prejudica a velocidade de sincronização.'
        ], 'Acesso ao repositório é amplo e o histórico preserva valores. Privacidade do repositório não substitui proteção de segredos. Tamanho do arquivo é irrelevante aqui.'),
        mcq('q7', 'Um banco de dados foi apagado por engano num commit e o commit foi revertido. O que se pode esperar?', 'd', [
          'Os dados voltam automaticamente, pois o Git guarda o conteúdo do banco.',
          'Nada muda, pois o agente ignora commits que removem recursos críticos.',
          'Os dados voltam em poucos segundos, pois o agente restaura o último estado conhecido.',
          'O recurso volta a ser declarado, mas os dados apagados não voltam sozinhos; por isso são necessárias proteções e cópias de segurança.'
        ], 'Reverter restaura a declaração, não o conteúdo. A proteção contra exclusão e as cópias de segurança são necessárias. O Git não guarda os dados e o agente não os restaura.'),
        fill('q8', 'Complete: o acesso à ramificação ___ do repositório equivale a acesso à produção, e deve ter revisão obrigatória.', `# protecao: sem envio direto, revisao obrigatoria
# na ramificacao ___ (a que reflete a producao)`, ['principal', 'main'], 'A ramificação principal reflete o ambiente real; quem consegue alterá-la sem revisão altera a produção.')
      ]
    },
    {
      id: 'ici-30-pipeline-de-plan-e-apply',
      title: 'Pipeline de plano e aplicação',
      goal: 'Entender o fluxo automatizado de plano em pedido de mudança, aprovação e aplicação só na ramificação principal, com artefato de plano, concorrência e credenciais seguras.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é um pipeline', 'Pipeline é uma sequência automatizada de etapas disparada por um evento (por exemplo, abrir um pedido de mudança ou integrar na ramificação principal). Cada etapa roda em uma máquina limpa e temporária, chamada executor (runner), seguindo um arquivo versionado. Para IaC o pipeline é o jeito de tirar a aplicação do computador de uma pessoa e colocá-la em um processo repetível, auditável e com credenciais controladas.'),
          sl('O fluxo recomendado', '1) Pedido de mudança aberto: o pipeline roda verificações (formatação, validação, lint) e gera o PLANO, publicando-o para quem revisa. 2) Revisão: outra pessoa lê o código e o plano e aprova. 3) Integração na ramificação principal: o pipeline aplica, e só ali. 4) A aplicação usa o plano revisado. Regra: aplicar a partir de ramos de pedido de mudança é proibido, senão qualquer proposta ainda não aprovada altera a produção.', `# ilustrativo, nao executado aqui (sintaxe de pipeline varia por ferramenta)
quando: pedido-de-mudanca
  passos: [formatar, validar, planejar, publicar-plano]

quando: integracao-na-principal
  passos: [aplicar-plano-aprovado]
  exige: [aprovacao-de-outra-pessoa, ambiente-protegido]`),
          sl('Artefato do plano e plano obsoleto', 'Artefato é um arquivo produzido por uma etapa e entregue às seguintes. Guardar o plano como artefato e aplicar EXATAMENTE ele evita que a aplicação calcule algo diferente do que foi revisado. Mas o mundo muda: se outra aplicação alterou o estado depois do plano, ele fica obsoleto e deve ser recusado, gerando um plano novo. Como o plano pode conter valores sensíveis, trate-o como sigiloso: acesso restrito e retenção curta.'),
          sl('Concorrência: uma aplicação por vez', 'Duas aplicações simultâneas sobre o mesmo estado podem corromper o registro ou criar recursos duplicados. O estado remoto com bloqueio (visto antes no curso) impede isso; o pipeline também deve enfileirar as execuções (uma por vez por ambiente). Se uma execução é cancelada no meio, o bloqueio pode ficar preso: o procedimento de liberar o bloqueio à força deve ser raro, registrado e feito por quem sabe o que está fazendo.'),
          sl('Simulação executada', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. planejar() compara o desejado com o estado, devolve as ações e um hash do plano; aplicar() recusa se o ramo não for a principal, se não houver aprovação, se houver bloqueio ou se o plano estiver obsoleto (a série do estado mudou). Depois de aplicar, o mesmo plano é recusado: o estado avançou. A saída é real.', `import hashlib, json

estado = {"serie": 1, "recursos": {"rede": "10.0.0.0/16"}}
bloqueio = {"em_uso": False}

def planejar(desejado):
    acoes = [("criar" if k not in estado["recursos"] else "alterar", k)
             for k, v in desejado.items() if estado["recursos"].get(k) != v]
    plano = {"serie_base": estado["serie"], "acoes": acoes, "desejado": desejado}
    plano["hash"] = hashlib.sha256(json.dumps(plano, sort_keys=True).encode()).hexdigest()[:8]
    return plano

def aplicar(plano, ramo, aprovado):
    if ramo != "main":
        return "recusado: so a principal aplica"
    if not aprovado:
        return "recusado: sem aprovacao"
    if bloqueio["em_uso"]:
        return "recusado: outra execucao em andamento"
    if plano["serie_base"] != estado["serie"]:
        return "recusado: plano obsoleto, gere de novo"
    bloqueio["em_uso"] = True
    try:
        estado["recursos"].update(plano["desejado"])
        estado["serie"] += 1
    finally:
        bloqueio["em_uso"] = False
    return "aplicado"

p = planejar({"rede": "10.0.0.0/16", "banco": "pequeno"})
print("plano", p["hash"], p["acoes"])
print("em ramo de PR :", aplicar(p, "feature-x", True))
print("sem aprovacao :", aplicar(p, "main", False))
bloqueio["em_uso"] = True
print("com bloqueio  :", aplicar(p, "main", True))
bloqueio["em_uso"] = False
print("na principal  :", aplicar(p, "main", True))
print("reuso do plano:", aplicar(p, "main", True))

# ---- saída real ----
plano db3c7a80 [('criar', 'banco')]
em ramo de PR : recusado: so a principal aplica
sem aprovacao : recusado: sem aprovacao
com bloqueio  : recusado: outra execucao em andamento
na principal  : aplicado
reuso do plano: recusado: plano obsoleto, gere de novo`),
          sl('Credenciais e segurança do pipeline', 'O pipeline é um alvo valioso: quem o controla controla a infraestrutura. Use credenciais temporárias obtidas por federação de identidade (em vez de chaves de longa duração guardadas como variáveis), com privilégio mínimo; separe a identidade do PLANO (só leitura) da do APLICAR (escrita). Pedidos de mudança vindos de cópias externas do repositório não devem receber segredos. Proteja o próprio arquivo do pipeline com revisão obrigatória, registre cada execução (auditoria) e não imprima segredos nos logs.')
        ]
      },
      questions: [
        mcq('q1', 'Em qual momento o pipeline deve aplicar as mudanças na infraestrutura?', 'a', [
          'Depois da aprovação, quando a mudança é integrada na ramificação principal.',
          'Assim que o pedido de mudança é aberto, para mostrar o efeito real a quem revisa.',
          'A cada commit em qualquer ramo, para que o ambiente reflita o último trabalho.',
          'Quando a pessoa autora decide, rodando a aplicação do próprio computador, após o merge.'
        ], 'Aplicar só na principal e após aprovação evita que propostas não aprovadas alterem a produção. O pedido de mudança recebe o plano, não a aplicação; aplicar do computador pessoal perde auditoria e controle.'),
        mcq('q2', 'Por que aplicar exatamente o plano que foi revisado, guardado como artefato?', 'd', [
          'Para que a aplicação seja mais rápida, o que dispensa a leitura do estado atual.',
          'Para dispensar a revisão, pois o artefato do plano já foi validado pela ferramenta.',
          'Para esconder do repositório os recursos criados, deixando-os visíveis só no artefato.',
          'Para que o aprovado seja o executado, sem recalcular nada na aplicação.'
        ], 'O objetivo é consistência entre revisão e execução. Velocidade não é a razão; revisão continua necessária; e ocultar recursos do repositório contraria a transparência.'),
        mcq('q3', 'O plano foi gerado com o estado na série 4, mas outra aplicação avançou o estado para a série 5 antes da sua. O que o pipeline deve fazer?', 'd', [
          'Aplicar assim mesmo, pois a ferramenta ajusta o plano sozinha ao estado novo.',
          'Aplicar parcialmente só as ações que não dependem do estado que mudou.',
          'Apagar o estado atual e recomeçar do zero, para que ele coincida com o plano.',
          'Recusar o plano por obsoleto e gerar um novo, que será revisado de novo.'
        ], 'Plano obsoleto foi calculado sobre um estado que não existe mais: aplicá-lo pode criar o que não foi revisado. Parcial ou apagar o estado é perigoso.'),
        fill('q4', 'Complete: um arquivo gerado por uma etapa do pipeline e entregue às seguintes, como o plano, chama-se ___.', `# etapa 1 (planejar) produz o plano
# etapa 2 (aplicar) consome o mesmo ___ que foi revisado`, ['artefato', 'artifact'], 'Artefato é a saída de uma etapa guardada para uso das seguintes; guardar o plano como artefato mantém revisão e aplicação alinhadas.'),
        mcq('q5', 'Duas execuções de aplicação começam ao mesmo tempo no mesmo ambiente. O que deve impedir problemas?', 'a', [
          'O bloqueio do estado e a fila de execuções, para que só uma aplicação rode por vez.',
          'Nada; as duas rodam melhor em paralelo, pois dividem o trabalho entre si.',
          'A pessoa mais antiga da equipe deve cancelar manualmente a execução mais recente assim que perceber o conflito.',
          'A criação de uma cópia do estado para cada execução, mesclando as duas no fim.'
        ], 'Bloqueio e fila serializam as execuções. Paralelo pode corromper o estado; cancelamento manual depende de acaso; mesclar cópias de estado não é um mecanismo confiável.'),
        mcq('q6', 'Qual é a melhor forma de dar acesso à nuvem ao pipeline?', 'b', [
          'Uma chave de administrador de longa duração guardada como variável do pipeline, por simplicidade.',
          'Credenciais temporárias por federação de identidade, com privilégio mínimo e identidades separadas para plano e aplicação.',
          'A credencial pessoal de quem criou o pipeline, copiada para o executor.',
          'Credenciais gravadas no arquivo do pipeline em texto puro, versionadas junto do código.'
        ], 'Credencial temporária e mínima limita o dano se vazar. Chave de longa duração com poder total, credencial pessoal e segredo no arquivo do pipeline ampliam o risco e a perda de rastreabilidade.'),
        mcq('q7', 'Um pedido de mudança vem de uma cópia externa do repositório (de alguém de fora da organização). Como o pipeline deve tratá-lo?', 'd', [
          'Dando acesso total aos segredos, pois o pipeline precisa deles para validar o código, já que o código já passou pela revisão.',
          'Aplicando automaticamente, já que o pedido pode ser aprovado depois do fato.',
          'Ignorando o pedido para sempre, pois contribuições externas nunca podem ser revisadas.',
          'Sem expor segredos nem credenciais de aplicação a ele, limitando-se a verificações que não precisam delas.'
        ], 'Código não confiável pode tentar ler segredos. Dê-lhes só o necessário para verificações. Aplicar sem aprovação é grave, e rejeitar toda contribuição externa é desnecessário.'),
        fill('q8', 'Complete: pela regra do pipeline, só a ramificação ___ pode aplicar mudanças.', `if ramo != "main":
    return "recusado: so a ___ aplica"`, ['principal', 'main'], 'A ramificação principal é a única que representa o que foi revisado e integrado; aplicar de outros ramos contornaria a revisão.')
      ]
    },
    {
      id: 'ici-31-aprovacoes-e-protecao-de-ambientes',
      title: 'Aprovações e proteção de ambientes',
      goal: 'Entender revisão obrigatória, ambientes protegidos, separação de funções, janelas de mudança e como registrar tudo para auditoria.',
      xp: 20,
      intro: {
        slides: [
          sl('Por que aprovar', 'Quem altera o código de infraestrutura altera a produção. Por isso toda mudança precisa de revisão obrigatória por outra pessoa: um segundo par de olhos pega erros, ataques internos e mudanças arriscadas. O repositório pode impor isso: proteção de ramificação (sem envio direto), número mínimo de aprovações e donos de código (áreas que só certas pessoas ou times aprovam). A regra deve valer também para administradores, senão ela vira enfeite.'),
          sl('Ambientes protegidos', 'Ambiente é um conjunto separado de recursos (desenvolvimento, homologação, produção). Ambiente protegido é aquele com regras mais rígidas de aplicação: mais aprovações, aprovadores de um grupo específico, aplicação só pela principal, credenciais separadas por ambiente. Desenvolvimento pode ser livre; produção exige proteção. Credenciais de produção nunca devem estar disponíveis a etapas de teste.'),
          sl('Separação de funções', 'Princípio: a mesma pessoa não deve escrever, aprovar e aplicar uma mudança crítica. Quem escreve não aprova a si mesma; quem aprova não precisa ter a credencial de produção; a credencial fica com o pipeline, e não com pessoas. Isso reduz o dano de erro ou má-fé de uma só pessoa e atende a boas práticas de segurança e de auditoria (visão geral, sem substituir orientação jurídica nem afirmar conformidade com norma alguma).'),
          sl('Janelas de mudança e emergências', 'Janela de mudança é o horário em que mudanças em produção são permitidas (por exemplo, horário comercial, quando a equipe está disponível para reagir). Períodos de congelamento (como datas de pico de uso) bloqueiam mudanças não urgentes. Para emergências existe o procedimento "quebra-vidro": acesso excepcional, com justificativa, registro de quem fez o quê e revisão posterior obrigatória. O caminho de exceção deve existir, ser raro e ser auditado.'),
          sl('Simulação executada', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. pode_aplicar() devolve a lista de motivos para bloquear: aprovações insuficientes (aprovações do próprio autor não contam), falta de aprovador do grupo exigido e horário fora da janela. Dev passa livre; produção exige pessoa diferente do autor, do grupo certo, dentro da janela. A saída é real.', `def pode_aplicar(mudanca, regras):
    motivos = []
    r = regras[mudanca["ambiente"]]
    aprovadores = {a for a in mudanca["aprovacoes"] if a != mudanca["autor"]}
    if len(aprovadores) < r["aprovacoes_minimas"]:
        motivos.append("faltam aprovacoes de pessoas diferentes do autor")
    if r["grupo"] and not (aprovadores & r["grupo"]):
        motivos.append("falta aprovador do grupo exigido")
    if r["janela"] and mudanca["hora"] not in r["janela"]:
        motivos.append("fora da janela de mudanca")
    return motivos

regras = {
    "dev":  {"aprovacoes_minimas": 0, "grupo": None, "janela": None},
    "prod": {"aprovacoes_minimas": 1, "grupo": {"ana", "bia"}, "janela": range(9, 17)},
}
casos = [
    {"ambiente": "dev",  "autor": "caio", "aprovacoes": [], "hora": 22},
    {"ambiente": "prod", "autor": "ana",  "aprovacoes": ["ana"], "hora": 10},
    {"ambiente": "prod", "autor": "caio", "aprovacoes": ["dani"], "hora": 10},
    {"ambiente": "prod", "autor": "caio", "aprovacoes": ["bia"], "hora": 23},
    {"ambiente": "prod", "autor": "caio", "aprovacoes": ["bia"], "hora": 11},
]
for c in casos:
    m = pode_aplicar(c, regras)
    print(c["ambiente"], c["autor"], c["aprovacoes"], c["hora"], "->", "PERMITIDO" if not m else m)

# ---- saída real ----
dev caio [] 22 -> PERMITIDO
prod ana ['ana'] 10 -> ['faltam aprovacoes de pessoas diferentes do autor', 'falta aprovador do grupo exigido']
prod caio ['dani'] 10 -> ['falta aprovador do grupo exigido']
prod caio ['bia'] 23 -> ['fora da janela de mudanca']
prod caio ['bia'] 11 -> PERMITIDO`),
          sl('Cuidados e auditoria', 'Aprovar por carimbo, sem ler, anula o controle: mantenha mudanças pequenas e peça o plano junto. Evite que a mesma pessoa tenha todos os papéis mesmo em equipes pequenas (use outro time ou aprovação cruzada). Registre quem aprovou, o que, quando e qual plano; guarde esses registros pelo prazo definido pela organização. Revise periodicamente quem tem permissão de aprovar e de administrar o repositório, removendo acessos que não são mais necessários.')
        ]
      },
      questions: [
        mcq('q1', 'Por que a revisão obrigatória por outra pessoa é importante em IaC?', 'a', [
          'Porque quem altera o código altera a produção, e um segundo par de olhos reduz erros e abusos.',
          'Porque o código de infraestrutura é mais complexo que o código de aplicação, e só especialistas conseguem lê-lo.',
          'Porque a ferramenta de IaC não funciona sem aprovação humana registrada.',
          'Porque assim a equipe pode dividir a culpa quando algo der errado em produção.'
        ], 'A revisão é um controle de segurança e qualidade. Não é questão de complexidade absoluta nem de limitação da ferramenta, e o objetivo não é dividir culpa.'),
        mcq('q2', 'Na simulação, a pessoa "ana" é autora de uma mudança para produção e a única a aprovar, e ela também integra o grupo aprovador. O que acontece?', 'b', [
          'A mudança passa, pois ana está no grupo aprovador e tem autoridade para aprovar.',
          'A mudança é bloqueada, pois a aprovação do próprio autor não conta.',
          'A mudança passa se o horário estiver dentro da janela, que anula a regra de autoria.',
          'A mudança passa, pois a regra só vale para ambientes de desenvolvimento.'
        ], 'A regra de separação de funções ignora a aprovação do próprio autor. O grupo e a janela são condições adicionais, e a regra mais forte vale em produção, não em desenvolvimento.'),
        mcq('q3', 'Qual configuração descreve melhor um ambiente protegido?', 'd', [
          'Mesmas credenciais para os ambientes, guardadas em um arquivo compartilhado pela equipe, que só a gerência pode editar.',
          'Aplicação liberada a qualquer pessoa, com a condição de avisar a equipe depois no canal.',
          'Sem regra técnica, só com um aviso no topo do repositório pedindo cuidado ao alterar.',
          'Aprovação de grupo específico, aplicação só pela principal e credenciais próprias do ambiente, usadas pelo pipeline.'
        ], 'Ambiente protegido combina controles técnicos de aprovação, ramificação e credencial. Credenciais comuns, aviso informal e liberação geral não impõem nada.'),
        fill('q4', 'Complete: o princípio em que a mesma pessoa não escreve, aprova e aplica uma mudança crítica é a separação de ___.', `# escreve != aprova != aplica
# principio: separacao de ___`, ['funções', 'funcoes', 'função', 'funcao'], 'Separação de funções distribui responsabilidades para que erro ou má-fé de uma só pessoa não passe despercebido.'),
        mcq('q5', 'Uma mudança em produção foi aprovada às 23h, fora da janela permitida (9h às 17h). O que a regra de janela de mudança determina?', 'a', [
          'Bloquear até a janela, salvo emergência justificada e registrada.',
          'Liberar, pois a aprovação já foi dada e a janela é só uma recomendação.',
          'Liberar, mas apagar o registro da execução para não gerar alertas no horário.',
          'Cancelar a mudança definitivamente, sem possibilidade de reenviar o pedido depois.'
        ], 'A janela condiciona a aplicação, e a exceção de emergência existe com controle. Ignorar a janela, apagar registros e cancelar sem retorno não são condutas adequadas.'),
        mcq('q6', 'Um incidente grave exige corrigir produção fora da janela e sem a aprovação usual. Qual é o procedimento correto?', 'c', [
          'Fazer a mudança sem registro, para ganhar tempo, e comunicar só se alguém perguntar.',
          'Compartilhar a credencial de administrador por mensagem, para que mais pessoas ajudem rapidamente.',
          'Usar o acesso excepcional de emergência, com justificativa, registro de tudo o que foi feito e revisão posterior obrigatória.',
          'Esperar a próxima janela em silêncio, pois não deve existir caminho de exceção.'
        ], 'Emergências precisam de um caminho excepcional auditado. Sem registro ou com credencial compartilhada, perde-se rastreabilidade e segurança; proibir toda exceção prolonga incidentes.'),
        mcq('q7', 'As aprovações estão acontecendo em segundos, sem comentários, e mudanças grandes passam sem discussão. Qual é a ação mais adequada?', 'd', [
          'Aumentar o número de aprovações para dez, pois mais carimbos significam mais segurança.',
          'Remover a exigência de revisão, já que ela não está funcionando na prática.',
          'Premiar quem aprova mais rápido, para incentivar o fluxo de trabalho.',
          'Reduzir o tamanho das mudanças e exigir o plano junto, para a revisão ser real.'
        ], 'Revisão eficaz depende de mudanças pequenas e de informação suficiente. Mais carimbos ou nenhuma revisão não resolvem, e premiar velocidade piora o problema.'),
        fill('q8', 'Complete: na simulação, a aprovação do próprio ___ da mudança não conta como aprovação.', `aprovadores = {a for a in mudanca["aprovacoes"] if a != mudanca["___"]}`, ['autor'], 'O conjunto de aprovadores exclui a pessoa que escreveu a mudança; assim, ninguém aprova o próprio trabalho.')
      ]
    },
    {
      id: 'ici-32-validacao-estatica-e-lint',
      title: 'Validação estática e lint',
      goal: 'Entender as camadas de verificação sem aplicar nada (formatação, validação, lint, segurança), como montar um verificador simples e usar ganchos antes do commit.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é verificação estática', 'Estática significa que o código é analisado SEM ser aplicado: sem criar recursos, sem credenciais, sem custo. É a primeira barreira, rápida e barata, que pega muita coisa antes de chegar à revisão. Quanto antes um erro é encontrado, mais barato é corrigir; e como roda sem credenciais, é seguro executar até em pedidos de mudança de fontes menos confiáveis.'),
          sl('As camadas', '1) Formatação: padroniza o estilo (indentação, espaços) para que as diferenças no Git mostrem só mudanças reais. 2) Validação: confere sintaxe e coerência interna (referências a recursos que existem, tipos corretos), em geral com a própria ferramenta de IaC. 3) Lint: aplica convenções e más práticas (nomes em padrão, variáveis sem descrição, versão não fixada). 4) Segurança estática: procura riscos conhecidos (acesso aberto para o mundo, armazenamento sem criptografia, segredos literais). Os comandos são da ferramenta escolhida: conforme a documentação na versão em uso.'),
          sl('Um verificador simples (simulação executada)', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. verificar() percorre as linhas de um arquivo de exemplo e aplica quatro regras com expressões regulares: espaço no fim da linha, nome de variável fora do padrão, acesso aberto para qualquer origem (0.0.0.0/0) e segredo literal. Cada achado traz o número da linha e a explicação. A saída abaixo é real.', `import re

arquivo = [
    'variavel "Porta"',
    'regra_entrada = "0.0.0.0/0"',
    'senha_admin = "valor-no-codigo"',
    'nome   = "web"   ',
    'bucket_publico = false',
]

def verificar(linhas):
    achados = []
    for n, linha in enumerate(linhas, 1):
        if linha != linha.rstrip():
            achados.append((n, "formatacao: espaco no fim da linha"))
        if re.match(r'variavel "(?![a-z0-9_]+")', linha):
            achados.append((n, "convencao: nome deve ser minusculo_com_underscore"))
        if "0.0.0.0/0" in linha:
            achados.append((n, "seguranca: acesso aberto para qualquer origem"))
        if re.search(r'(senha|token|chave)\\w*\\s*=\\s*"(?!<)[^"]+"', linha):
            achados.append((n, "segredo literal no codigo"))
    return achados

for n, msg in verificar(arquivo):
    print("linha", n, "-", msg)
print("total:", len(verificar(arquivo)))

# ---- saída real ----
linha 1 - convencao: nome deve ser minusculo_com_underscore
linha 2 - seguranca: acesso aberto para qualquer origem
linha 3 - segredo literal no codigo
linha 4 - formatacao: espaco no fim da linha
total: 4`),
          sl('Ganchos antes do commit (Git real, executado)', 'Gancho (hook) é um script que o Git executa em momentos do fluxo. O pre-commit roda antes de gravar o commit: se sair com código diferente de zero, o commit é recusado. O script abaixo, escrito em um repositório temporário com identidade de teste, recusa uma linha de segredo literal e aceita o placeholder <SEGREDO>. Os hashes foram trocados por <hash>. O gancho dá retorno rápido, antes de o erro subir para o repositório.', `d=$(mktemp -d)
cd "$d"
git init -q .
git config user.email "teste@example.com"
git config user.name "Teste"
git config core.autocrlf false
cat > .git/hooks/pre-commit <<'HOOK'
#!/bin/sh
if git diff --cached | grep -E '^\\+.*(senha|token)[a-z_]* *= *"[^<]' >/dev/null; then
  echo "BLOQUEADO: possivel segredo literal no commit"
  exit 1
fi
HOOK
chmod +x .git/hooks/pre-commit
echo 'senha_admin = "valor-no-codigo"' > config.txt
git add config.txt
git commit -q -m "tenta commitar segredo"
echo "codigo de saida: $?"
echo 'senha_admin = "<SEGREDO>"' > config.txt
git add config.txt
git commit -q -m "usa placeholder"
echo "codigo de saida: $?"
git log --oneline | sed 's/^[0-9a-f]* /<hash> /'

# ---- saída real ----
codigo de saida: 1
codigo de saida: 0
<hash> usa placeholder`),
          sl('Limites dos ganchos locais', 'Ganchos vivem no computador de cada pessoa e podem ser pulados (existe opção de ignorá-los) ou nem estarem instalados. Por isso as MESMAS verificações devem rodar também no pipeline, como etapa obrigatória do pedido de mudança: o gancho é conveniência, o pipeline é a barreira. Além disso, se um segredo chegou a ser commitado, apagar a linha depois não resolve: ele continua no histórico e deve ser trocado.'),
          sl('Boas práticas', 'Mensagens claras (o que está errado, onde e como corrigir), execução rápida, mesma versão das ferramentas para todos (versão fixada), e uma forma documentada de aceitar exceções (com justificativa e revisão), para evitar que as pessoas desativem o verificador por causa de falsos positivos (alertas indevidos). Ajuste as regras com o tempo e trate os achados de segurança como bloqueios, não como sugestões.')
        ]
      },
      questions: [
        mcq('q1', 'Por que a verificação estática é uma boa primeira barreira?', 'd', [
          'Porque ela substitui os testes e a revisão, encontrando os erros possíveis do código.',
          'Porque ela aplica a mudança em um ambiente real e confirma se tudo funcionou depois.',
          'Porque ela só precisa ser executada uma vez por ano, quando a ferramenta for atualizada.',
          'Porque roda sem aplicar nada nem usar credenciais, achando problemas cedo.'
        ], 'Estática é rápida, segura e barata. Não substitui revisão nem testes, não aplica nada e deve rodar a cada mudança.'),
        mcq('q2', 'Qual é a diferença entre validação e lint?', 'c', [
          'Validação aplica a mudança em teste; lint só formata espaços e quebras de linha, e ambos exigem credenciais de administrador.',
          'Validação procura segredos; lint só conta o número de linhas de cada arquivo.',
          'Validação confere sintaxe e coerência; lint aplica convenções e boas práticas, como nomes e versões fixadas.',
          'Não há diferença: ambos fazem exatamente as mesmas verificações com nomes diferentes.'
        ], 'Validação trata de correção estrutural; lint trata de estilo e boas práticas. As demais alternativas atribuem funções que não são delas.'),
        mcq('q3', 'Uma linha do arquivo contém regra_entrada = "0.0.0.0/0". O que o verificador de segurança deve fazer?', 'a', [
          'Sinalizar o acesso aberto e exigir que a faixa seja restrita ao necessário.',
          'Ignorar, pois o endereço 0.0.0.0/0 representa a rede interna da organização.',
          'Apagar a linha automaticamente e aplicar a mudança sem avisar quem a escreveu.',
          'Cifrar a linha com uma chave padrão antes de guardar o arquivo no repositório.'
        ], '0.0.0.0/0 significa qualquer origem, o que expõe o recurso. A correção é restringir a faixa. Apagar sem aviso e cifrar a linha não resolvem a exposição.'),
        fill('q4', 'Complete: o script do Git que roda antes de gravar o commit, e pode recusá-lo, chama-se pre-___.', `# .git/hooks/pre-___
# sai com codigo diferente de zero -> commit recusado`, ['commit'], 'O gancho pre-commit é executado antes do commit; se falhar, o Git não grava o commit.'),
        mcq('q5', 'Um gancho local bloqueou um commit com segredo, e a pessoa o contornou com a opção de ignorar ganchos. Como a organização se protege?', 'b', [
          'Confiando que ninguém usará a opção de ignorar, pois ela é difícil de lembrar.',
          'Repetindo as verificações no pipeline como etapa obrigatória, independentemente do computador de cada pessoa.',
          'Proibindo o uso de ganchos, pois eles criam falsa sensação de segurança, já que costumam ser contornados.',
          'Apagando o commit local, o que remove o segredo das cópias do repositório.'
        ], 'O pipeline é a barreira obrigatória; o gancho é conveniência. Confiar em memória não é controle, proibir ganchos perde o retorno rápido e apagar um commit local não limpa cópias nem histórico remoto.'),
        mcq('q6', 'Um segredo foi enviado ao repositório e depois a linha foi apagada em um commit novo. O que falta fazer?', 'd', [
          'Nada: apagar a linha remove o segredo de todo o histórico automaticamente.',
          'Só avisar a equipe por mensagem para não usar mais aquele valor.',
          'Renomear o arquivo para que ferramentas de busca deixem de encontrar o valor.',
          'Trocar (rotacionar) o segredo, pois ele continua no histórico e em cópias.'
        ], 'O histórico preserva o valor; a única resposta segura é invalidar o segredo e trocar por outro. Avisar e renomear não protegem.'),
        mcq('q7', 'O verificador acusa muitos falsos positivos, e a equipe pensa em desativá-lo. Qual é a atitude mais adequada?', 'c', [
          'Desativar o verificador por completo, pois alertas incorretos atrapalham o trabalho.',
          'Pedir que cada pessoa ignore os alertas de que não gostar, sem registro algum.',
          'Ajustar as regras e documentar as exceções, mantendo o verificador ativo.',
          'Mudar o verificador para só rodar aos domingos, quando há menos trabalho acontecendo.'
        ], 'Refinar regras e documentar exceções mantém o controle e a confiança. Desativar, ignorar sem registro ou espaçar demais enfraquecem a barreira.'),
        fill('q8', 'Complete: um alerta indevido, que acusa problema onde não existe, chama-se falso ___.', `# alerta indevido de um verificador = falso ___
# (ajuste a regra e documente a excecao)`, ['positivo'], 'Falso positivo é um alerta em algo correto; reduzi-los mantém o verificador útil e evita que as pessoas o desliguem.')
      ]
    },
    {
      id: 'ici-33-testes-de-modulos',
      title: 'Testes de módulos',
      goal: 'Entender o que testar em um módulo (entradas, saídas, casos extremos e rejeições) e escrever testes unitários simulados com unittest.',
      xp: 20,
      intro: {
        slides: [
          sl('Por que testar módulos', 'Módulo é um conjunto de código de infraestrutura reutilizável, com entradas (variáveis) e saídas. Como muitos ambientes usam o mesmo módulo, um erro nele se espalha. Um teste é um programa que chama o módulo com entradas conhecidas e confere se o resultado é o esperado. Testar protege contra regressões (quebrar o que funcionava ao mudar algo) e documenta o comportamento esperado.'),
          sl('O que testar', '1) Caso normal: entradas típicas dão a saída esperada. 2) Normalização: maiúsculas, espaços e símbolos tratados como prometido. 3) Casos extremos: limites (tamanho máximo, mínimo), valores vazios, números zero ou negativos. 4) Rejeição: entradas inválidas geram erro claro, em vez de criar algo errado. 5) Padrões seguros: sem ajuste, o resultado deve ser o seguro (criptografia ligada, sem acesso público). Cada bug encontrado vira um teste novo, para não voltar.'),
          sl('Testes unitários simulados (executado)', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. A função nome_bucket() imita a lógica de um módulo que gera o nome de um recurso (valida, normaliza e limita o tamanho). A classe de testes usa unittest da biblioteca padrão: assertEqual confere o valor e assertRaises confere que um erro ocorre. Cada método test_ roda sozinho. A saída é real (a linha de tempo foi removida porque varia por máquina).', `import unittest

def nome_bucket(projeto, ambiente):
    if not projeto or not ambiente:
        raise ValueError("projeto e ambiente sao obrigatorios")
    nome = (projeto + "-" + ambiente).lower().replace("_", "-")
    if len(nome) > 30:
        raise ValueError("nome longo demais")
    return nome

class TestNomeBucket(unittest.TestCase):
    def test_caso_normal(self):
        self.assertEqual(nome_bucket("loja", "dev"), "loja-dev")
    def test_normaliza_maiusculas_e_underscore(self):
        self.assertEqual(nome_bucket("Loja_Web", "PROD"), "loja-web-prod")
    def test_entrada_vazia(self):
        with self.assertRaises(ValueError):
            nome_bucket("", "dev")
    def test_limite_de_tamanho(self):
        self.assertEqual(len(nome_bucket("a" * 26, "dev")), 30)
        with self.assertRaises(ValueError):
            nome_bucket("a" * 27, "dev")

if __name__ == "__main__":
    unittest.main(verbosity=2)

# ---- saída real ----
`),
          sl('Nível unitário x integração', 'Teste unitário não cria nada na nuvem: avalia a lógica (nomes, valores, plano gerado), roda em segundos e pode rodar a cada commit. Teste de integração cria recursos reais num ambiente isolado e verifica o resultado (tema tratado mais adiante no curso). Use muitos unitários, para a lógica, e poucos de integração, para confirmar a conexão com a realidade. Ferramentas reais têm seus próprios jeitos de testar módulos: conforme a documentação na versão em uso.'),
          sl('Casos extremos em detalhe', 'Na simulação, o limite é 30 caracteres: "a" repetido 26 vezes mais "-dev" tem exatamente 30 e deve passar; 27 repetições ultrapassam e devem gerar erro. Testar PERTO do limite (um abaixo, no limite, um acima) é a técnica que mais encontra falhas. Também teste entradas vazias e valores incomuns, e verifique que as mensagens de erro não revelem dados sensíveis.'),
          sl('Boas práticas', 'Mantenha os testes rápidos, independentes (um não depende de outro) e determinísticos (sem aleatoriedade nem relógio). Use dados fictícios, como usuario@example.com e nomes genéricos, nunca dados reais de pessoas. Rode os testes no pipeline a cada pedido de mudança e bloqueie a integração se algum falhar. Um teste que falha por acaso ("flaky") perde a confiança da equipe: corrija ou remova.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é o objetivo de um teste de módulo?', 'd', [
          'Aplicar o módulo em produção para ver se há falhas durante o uso real pelos clientes.',
          'Substituir a revisão de código, pois o teste encontra os problemas de design.',
          'Medir o custo mensal do módulo, com números exatos para o orçamento da empresa.',
          'Chamar o módulo com entradas conhecidas e conferir se o resultado é o esperado, protegendo contra regressões.'
        ], 'Teste confere comportamento esperado. Não é aplicação em produção, não substitui revisão e não mede custo.'),
        mcq('q2', 'O limite do nome é de 30 caracteres. Qual conjunto de entradas testa melhor o limite?', 'd', [
          'Só uma entrada de 5 caracteres, que representa o uso típico.',
          'Só uma entrada de 300 caracteres, que prova que entradas grandes são rejeitadas.',
          'Qualquer entrada escolhida ao acaso a cada execução, para variar os cenários.',
          'Entradas de 29, 30 e 31 caracteres, conferindo o que passa e o que gera erro.'
        ], 'Testar perto do limite é a técnica mais produtiva. Uma entrada típica não exercita o limite, uma muito grande não mostra o ponto exato e o aleatório torna o teste imprevisível.'),
        mcq('q3', 'Um módulo recebeu projeto vazio e, em vez de erro, criou um recurso com nome estranho. O que o teste deveria ter garantido?', 'b', [
          'Que o módulo continue criando o recurso com nome estranho, para evitar que o pipeline pare.',
          'Que entradas inválidas, como vazio, geram erro claro e não criam nada.',
          'Que o módulo ignore a entrada vazia e escolha um nome aleatório no lugar.',
          'Que o erro apareça só em produção, onde os dados são reais e confiáveis.'
        ], 'Rejeitar entradas inválidas evita criar recursos incorretos. Aceitar, escolher nome aleatório ou adiar o erro para produção tornam o comportamento imprevisível.'),
        fill('q4', 'Complete: no unittest, o método que confere que uma entrada inválida provoca um erro é o assert___.', `with self.assert___(ValueError):
    nome_bucket("", "dev")`, ['raises'], 'assertRaises confere que o código dentro do bloco lança a exceção esperada; assertEqual confere igualdade de valores.'),
        mcq('q5', 'Um teste usa o relógio atual e a hora aleatória, e falha uma vez a cada dez execuções sem que o código mude. Qual é o problema?', 'c', [
          'O teste está correto, pois falhas ocasionais mostram que ele é rigoroso, e por isso deve permanecer como está.',
          'O problema é o computador, que deve ser trocado por um mais rápido.',
          'O teste é instável (flaky) por depender de algo que varia; deve ser tornado determinístico ou removido.',
          'O problema é que testes unitários não podem usar números, só texto.'
        ], 'Teste instável perde a confiança, e a causa é a variabilidade. Rigor não se mede por falhas aleatórias; velocidade da máquina e tipo de dado não explicam.'),
        mcq('q6', 'Qual é a principal diferença entre teste unitário e teste de integração?', 'c', [
          'O unitário cria recursos na produção, e o de integração cria só em ambiente de teste.',
          'O unitário é feito por pessoas à mão, e o de integração é automático.',
          'O unitário avalia a lógica sem criar recursos reais, em segundos; o de integração cria recursos reais em ambiente isolado.',
          'Não há diferença: ambos criam os mesmos recursos pelo mesmo tempo de execução.'
        ], 'O nível unitário é rápido e sem custo de recursos; o de integração confirma o comportamento real. Nenhum deve criar recursos em produção.'),
        mcq('q7', 'Um bug no módulo foi corrigido. O que fazer para evitar que ele volte?', 'a', [
          'Escrever um teste que reproduz o bug e fazê-lo passar com a correção, mantendo-o na suíte.',
          'Anotar o bug em um documento e confiar que a equipe lembrará dele nas próximas mudanças e revisar o documento a cada mês.',
          'Apagar o teste que falhou, pois a correção já resolveu o problema.',
          'Executar o teste só uma vez, manualmente, e depois descartá-lo.'
        ], 'O teste de regressão guarda a correção. Anotações não executam, apagar o teste remove a proteção e uma execução manual única não protege o futuro.'),
        fill('q8', 'Complete: um teste que quebra o que antes funcionava, depois de uma mudança, detecta uma ___.', `# o teste protege contra ___: quebrar o que ja funcionava`, ['regressão', 'regressao'], 'Regressão é o retorno de um defeito (ou a quebra de algo que funcionava) após uma mudança; a suíte de testes serve para pegá-la.')
      ]
    },
    {
      id: 'ici-34-testes-de-integracao-e-ambientes-efemeros',
      title: 'Testes de integração e ambientes efêmeros',
      goal: 'Entender como testar com recursos reais em ambientes temporários, controlando custo, limpeza, isolamento e dados fictícios.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é teste de integração', 'Teste de integração cria os recursos reais (rede, máquina, banco) e verifica se o conjunto funciona: a máquina responde, a porta certa está aberta, o acesso indevido é negado. Ele pega problemas que a análise estática e os testes unitários não pegam, como permissões que faltam ou serviços que não conversam. A contrapartida é ser mais lento e gerar custo, e por isso é usado em menor quantidade.'),
          sl('Ambientes efêmeros', 'Efêmero é o que existe por pouco tempo. Um ambiente efêmero nasce para um teste ou pedido de mudança e é destruído ao final: nada de ambiente de teste compartilhado que acumula lixo e sobras de execuções anteriores. Ele é criado do mesmo código que a produção (provando que o código funciona do zero) e tem nome único (por exemplo, com o número do pedido), para não colidir com outros.'),
          sl('Destruir sempre, custo e limpeza (simulação executada)', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. teste() cria o ambiente e usa try/finally: mesmo que o teste falhe, a destruição roda. Cada criação soma custo em unidades fictícias. Depois, um laço de limpeza remove ambientes esquecidos acima de um limite de idade (TTL, tempo de vida). A saída é real.', `ambientes = {}
custo = {"total": 0}

def criar(nome):
    ambientes[nome] = {"recursos": ["rede", "vm", "banco"]}
    custo["total"] += 3               # unidades ficticias
    print("criado", nome)

def destruir(nome):
    ambientes.pop(nome, None)
    print("destruido", nome)

def teste(nome, falhar):
    criar(nome)
    try:
        dados = {"usuario": "usuario@example.com"}   # dado ficticio
        assert not falhar, "teste falhou"
        print("teste ok com", dados["usuario"])
    finally:
        destruir(nome)                # roda mesmo com falha

teste("efemero-pr-101", falhar=False)
try:
    teste("efemero-pr-102", falhar=True)
except AssertionError as e:
    print("falha registrada:", e)
print("sobraram:", list(ambientes), "| custo:", custo["total"], "unidades ficticias")

ambientes["efemero-pr-090"] = {"idade_horas": 30}   # esquecido
limite = 24
for nome, a in list(ambientes.items()):
    if a.get("idade_horas", 0) > limite:
        print("limpeza: removendo", nome)
        destruir(nome)

# ---- saída real ----
criado efemero-pr-101
teste ok com usuario@example.com
destruido efemero-pr-101
criado efemero-pr-102
destruido efemero-pr-102
falha registrada: teste falhou
sobraram: [] | custo: 6 unidades ficticias
limpeza: removendo efemero-pr-090
destruido efemero-pr-090`),
          sl('Custo e vazamentos de recursos', 'Recursos esquecidos geram custo e ampliam a superfície de ataque. Contramedidas: 1) destruir sempre, também em caso de falha e de cancelamento; 2) etiquetas obrigatórias (dono, pedido, data de expiração) em todo recurso de teste; 3) uma rotina de limpeza periódica que remove o que passou do prazo; 4) orçamento e alertas de gasto (custos em unidades fictícias nos exemplos; valores reais variam por provedor); 5) limites de quantidade e tamanho dos recursos de teste.'),
          sl('Isolamento', 'Teste não toca produção. Use conta, projeto ou assinatura separados do ambiente real; rede isolada; credenciais próprias do ambiente de teste, de privilégio mínimo e curta duração, sem acesso a recursos de produção. Nomes únicos evitam conflitos entre testes simultâneos. Cuidado também com o risco de apagar por engano o que não é seu: a limpeza deve filtrar por etiqueta de dono e de teste, nunca apagar "tudo o que encontrar".'),
          sl('Dados fictícios e LGPD', 'Nunca copie dados reais de produção para ambientes de teste: seriam dados pessoais fora do controle da produção (visão geral da LGPD: reduza o uso de dados pessoais ao necessário e proteja-os; isso não substitui orientação jurídica). Use dados fictícios gerados para o teste (usuario@example.com, nomes genéricos) ou dados realmente anonimizados. Segredos de teste também são placeholders e não os mesmos de produção.')
        ]
      },
      questions: [
        mcq('q1', 'O que um teste de integração consegue verificar que um teste unitário não consegue?', 'c', [
          'Se o código está formatado de acordo com o padrão da equipe.',
          'Se os nomes de variáveis seguem uma convenção definida nas regras de lint.',
          'Se os recursos reais funcionam juntos, com permissões e conectividade.',
          'Se a sintaxe do arquivo está correta, sem nenhuma criação de recursos.'
        ], 'Integração confirma o comportamento real em conjunto. Formatação, convenções e sintaxe são verificações estáticas.'),
        mcq('q2', 'Qual é uma vantagem do ambiente efêmero?', 'a', [
          'Ele nasce do código, é isolado e destruído ao final, sem acumular sobras.',
          'Ele permanece ligado por meses, o que garante que está disponível para a equipe.',
          'Ele compartilha os mesmos recursos com a produção, o que economiza custo de rede.',
          'Ele dispensa o código, pois é criado clicando em um painel do provedor.'
        ], 'Efêmero é descartável e reprodutível. Compartilhar com produção viola isolamento, e criar à mão não é infraestrutura como código.'),
        mcq('q3', 'Um teste falhou e a etapa seguinte não rodou. O ambiente de teste ficou ligado por dias. O que deveria ter acontecido?', 'b', [
          'A destruição só roda quando o teste passa, pois não deve apagar o que pode ser investigado.',
          'A destruição deve rodar mesmo em caso de falha, por uma etapa final que executa independentemente do resultado.',
          'A destruição deve ficar a cargo de quem se lembrar de apagar manualmente na semana seguinte.',
          'A destruição é desnecessária, pois ambientes de teste se desligam sozinhos após uma falha.'
        ], 'Falhas são exatamente quando sobras surgem. A destruição deve ser garantida (como finally); investigar se faz com logs. Depender de memória ou de desligamento automático é inseguro.'),
        fill('q4', 'Complete: na simulação, o bloco ___ garante que a destruição do ambiente rode mesmo quando o teste falha.', `try:
    executar_teste()
___:
    destruir(nome)   # roda sempre`, ['finally'], 'O bloco finally executa independentemente de erro; é o padrão para garantir a limpeza.'),
        mcq('q5', 'Um ambiente esquecido tem 30 horas e o limite de vida (TTL) é de 24 horas. Qual ação a rotina de limpeza executa?', 'd', [
          'Mantém o ambiente, pois a idade só é verificada quando alguém pede a limpeza.',
          'Remove os ambientes da conta, incluindo os de produção, para garantir que nada fique.',
          'Dobra o limite automaticamente para 48 horas e continua gerando custo.',
          'Remove o ambiente vencido, identificado pelas etiquetas de dono e expiração.'
        ], 'A limpeza por TTL e etiqueta evita custo e exposição. Apagar tudo seria perigoso e prorrogar prazo anula a regra.'),
        mcq('q6', 'Qual medida ajuda a impedir que um teste afete a produção?', 'b', [
          'Usar a mesma credencial da produção, mas só em horário noturno.',
          'Usar conta e credenciais próprias do teste, de privilégio mínimo.',
          'Usar a credencial de administrador pessoal de quem escreveu o teste.',
          'Usar a rede de produção, mas com nomes de recursos que comecem com "teste".'
        ], 'Isolamento real vem de contas e credenciais distintas. Horário, nome e credencial pessoal não impedem o acesso a produção.'),
        mcq('q7', 'A equipe quer testar com dados parecidos com os reais e pensa em copiar uma parte do banco de produção. Qual é a recomendação?', 'b', [
          'Copiar, pois o ambiente de teste é interno e os dados lá são menos relevantes, e o acesso é restrito a poucas pessoas.',
          'Usar dados fictícios ou anonimizados de verdade, pois dados pessoais reais em teste ampliam o risco.',
          'Copiar e manter por tempo indeterminado, para reutilizar nos próximos testes.',
          'Copiar, mas renomear só o nome do banco, o que protege as pessoas titulares.'
        ], 'Dados pessoais reais em ambientes de teste aumentam a exposição. Renomear o banco não anonimiza nada, e manter indefinidamente agrava o risco.'),
        fill('q8', 'Complete: o tempo máximo de vida de um ambiente de teste, depois do qual ele é removido, chama-se ___ (sigla em inglês de tempo de vida).', `limite = 24
# TTL: time to ___ -> tempo de vida do ambiente`, ['live'], 'TTL significa time to live, tempo de vida: depois dele, a rotina de limpeza remove o ambiente.')
      ]
    },
    {
      id: 'ici-35-politica-como-codigo-conceitos',
      title: 'Política como código: conceitos',
      goal: 'Entender como regras de segurança e conformidade podem ser escritas como código e avaliadas contra o plano, com níveis de bloqueio e exceções controladas.',
      xp: 20,
      intro: {
        slides: [
          sl('O problema das regras só em documento', 'Muitas organizações têm normas escritas ("todo armazenamento deve ser criptografado") que dependem de alguém lembrar e conferir. Política como código é escrever essas regras em uma linguagem executável, versionada e testável, para que uma máquina as verifique a cada mudança. Em vez de descobrir a violação depois, ela é barrada antes de entrar em produção. OPA e Sentinel são exemplos de ferramentas dessa categoria; a sintaxe delas é ilustrativa aqui e muda entre versões (conforme a documentação).'),
          sl('Avaliar o plano contra políticas', 'O plano (lições anteriores) descreve o que será criado ou alterado. Um avaliador de políticas lê o plano em formato estruturado e confere cada recurso contra as regras: criptografia ligada, sem acesso público, etiquetas de responsável presentes, região permitida para os dados, versões fixadas. Isso dá a base para demonstrar controle: a regra está escrita, é testada e sua execução fica registrada (visão geral; não substitui orientação jurídica nem afirma conformidade com a LGPD ou com normas como ISO/IEC 27001, SOC 2 e PCI DSS).'),
          sl('Simulação executada', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O plano é uma lista de recursos; politicas() é um gerador que, para cada recurso, produz achados no formato (nível, regra, mensagem). avaliar() imprime os achados e reprova se houver algum de nível "bloquear". A exceção para o bucket "site" é uma entrada com validade, que silencia só aquela regra para aquele recurso. A saída é real.', `plano = [
    {"tipo": "bucket", "nome": "logs", "criptografado": True,  "publico": False},
    {"tipo": "bucket", "nome": "site", "criptografado": False, "publico": True},
    {"tipo": "vm", "nome": "teste1", "tags": {}},
]
excecoes = {("bucket", "site", "sem-publico"): "2099-12-31"}   # id da excecao: validade

def politicas(r):
    if r["tipo"] == "bucket":
        if not r["criptografado"]:
            yield ("bloquear", "sem-cripto", "armazenamento sem criptografia")
        if r["publico"]:
            yield ("bloquear", "sem-publico", "acesso publico")
    if r["tipo"] == "vm" and not r.get("tags"):
        yield ("avisar", "tags", "recurso sem etiquetas de responsavel")

def avaliar(plano):
    bloqueado = False
    for r in plano:
        for nivel, regra, msg in politicas(r):
            if (r["tipo"], r["nome"], regra) in excecoes:
                print("EXCECAO ", r["nome"], regra)
                continue
            print(nivel.upper().ljust(8), r["nome"], "-", msg)
            bloqueado = bloqueado or nivel == "bloquear"
    return "REPROVADO" if bloqueado else "APROVADO"

print(avaliar(plano))

# ---- saída real ----
BLOQUEAR site - armazenamento sem criptografia
EXCECAO  site sem-publico
AVISAR   teste1 - recurso sem etiquetas de responsavel
REPROVADO`),
          sl('Bloquear ou avisar', 'Nem toda regra deve parar o fluxo. Bloquear: riscos sérios (armazenamento sem criptografia, acesso público, segredo no código). Avisar: boas práticas e recomendações (etiqueta faltando). Comece avisando para ajustar a regra e só depois passe a bloquear; assim evita-se um tsunami de falhas e a tentação de desligar tudo. Cada mensagem deve dizer o que corrigir e como.'),
          sl('Exceções controladas', 'Haverá casos legítimos (um site público de propósito). Em vez de desligar a regra, registre uma exceção: qual regra, em qual recurso, justificativa, responsável, aprovação e data de validade. Exceções vencem sozinhas e são revisadas; as que não têm validade viram dívida invisível. Na simulação, a exceção vale para o recurso e a regra específicos: a outra falha do mesmo bucket (sem criptografia) continua bloqueando.'),
          sl('Governança das próprias políticas', 'Políticas são código: ficam no repositório, com revisão obrigatória, testes (casos que devem passar e casos que devem falhar), versões e mudança controlada. Quem altera uma política altera o que todos podem fazer: restrinja esse acesso. Evite excesso de regras e regras contraditórias; cada uma deve ter dono e motivo. E lembre: política automatizada complementa, mas não substitui, a revisão humana e o bom design.')
        ]
      },
      questions: [
        mcq('q1', 'O que é política como código?', 'b', [
          'Imprimir as normas da empresa e afixá-las no local de trabalho de cada pessoa da equipe.',
          'Escrever as regras em código executável, versionado e testável, avaliado automaticamente.',
          'Guardar as normas em um PDF no repositório, para que as pessoas consultem quando tiverem dúvida.',
          'Dar às pessoas permissão para ignorar regras que acharem que elas atrapalham.'
        ], 'A característica central é a execução automática de regras versionadas. Documento impresso ou PDF dependem de lembrança, e ignorar regras contraria o propósito.'),
        mcq('q2', 'Em que momento a avaliação de políticas é mais útil no fluxo?', 'd', [
          'Depois da aplicação, quando o recurso já está em uso pelos clientes, altura em que o dano já ocorreu e custa mais.',
          'Só uma vez por ano, durante uma auditoria geral dos ambientes.',
          'Apenas quando alguém reclamar de um problema detectado em produção.',
          'Antes da aplicação, sobre o plano, para barrar violações antes de chegarem ao ambiente.'
        ], 'Quanto antes a violação é barrada, menor o dano. Avaliar depois, só em auditoria ou por reclamação, deixa a falha existir por muito tempo.'),
        mcq('q3', 'Na simulação, o bucket "site" tem uma exceção para a regra sem-publico, mas está sem criptografia. Qual é o resultado?', 'a', [
          'A regra de acesso público é dispensada, mas a falta de criptografia continua sendo bloqueada, e o plano é reprovado.',
          'O bucket inteiro é dispensado das regras, e o plano é aprovado.',
          'A exceção apaga o bucket do plano, e a avaliação segue sem ele.',
          'A exceção é ignorada e a regra de acesso público volta a bloquear.'
        ], 'A exceção vale só para a regra e o recurso indicados. Outras regras continuam. Não remove o recurso nem é ignorada enquanto estiver dentro da validade.'),
        fill('q4', 'Complete com o texto que avaliar() devolve quando existe algum achado de nível "bloquear".', `bloqueado = bloqueado or nivel == "bloquear"
return "___" if bloqueado else "APROVADO"`, ['reprovado'], 'Qualquer achado de nível bloquear faz a avaliação reprovar o plano, o que impede a aplicação; avisos não reprovam.'),
        mcq('q5', 'Uma regra nova foi criada e reprova 40% dos recursos existentes. Qual estratégia reduz o atrito sem abandonar a regra?', 'd', [
          'Desligar a regra definitivamente, pois ela reprova muitos recursos.',
          'Bloquear imediatamente, sem avisar ninguém, para forçar a correção rápida.',
          'Aplicar a regra só aos recursos novos, e esquecer os existentes sem registro.',
          'Começar como aviso, corrigir os recursos e depois promover a regra a bloqueio.'
        ], 'Introdução gradual dá tempo de corrigir e mantém o objetivo. Desligar perde o controle, bloquear de surpresa gera reação negativa e esquecer os antigos deixa o risco sem registro.'),
        mcq('q6', 'Qual característica uma exceção bem controlada deve ter?', 'a', [
          'Justificativa, dono, aprovação e validade, para vencer sozinha.',
          'Ficar válida por tempo indeterminado, para não precisar de renovação.',
          'Ser concedida por conversa informal, sem registro, para agilizar o trabalho.',
          'Valer para os recursos do mesmo tipo, para simplificar o cadastro.'
        ], 'Exceção com validade e dono não vira dívida invisível. Sem prazo, sem registro ou com escopo amplo, ela enfraquece a política.'),
        mcq('q7', 'Quem deve poder alterar o código das políticas?', 'c', [
          'Qualquer pessoa da equipe, diretamente na ramificação principal, sem revisão.',
          'Apenas a ferramenta, pois ela atualiza as políticas sozinha de acordo com o uso.',
          'Um grupo restrito, por meio de pedido de mudança com revisão obrigatória e testes, pois alterar a política muda o que todos podem fazer.',
          'Ninguém, pois políticas nunca devem mudar depois de criadas.'
        ], 'Políticas são código com alto impacto e merecem controle. Alteração livre é arriscada, a ferramenta não decide regras da organização e políticas precisam evoluir.'),
        fill('q8', 'Complete: a política que impede a criação de armazenamento ___ exige que o dado seja protegido (cifrado) em repouso.', `# regra de seguranca por padrao:
# armazenamento sem ___ -> nivel: bloquear`, ['criptografia', 'cifra', 'criptografado'], 'Criptografia ligada por padrão é uma das regras mais comuns de política como código, e sua violação costuma bloquear o plano.')
      ]
    },
    {
      id: 'ici-36-escaneamento-de-seguranca-estatico',
      title: 'Escaneamento de segurança estático',
      goal: 'Analisar o código de infraestrutura antes de aplicar, achar acesso público, criptografia ausente, portas abertas e permissões amplas, e tratar falsos positivos com exceções justificadas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Analisar antes de aplicar',
            'Escaneamento de segurança estático é ler o código (ou o plano) de infraestrutura e procurar configurações de risco SEM criar nada. "Estático" quer dizer que nada é executado contra a nuvem: o programa só examina o que foi declarado. Isso importa porque, depois do apply, o risco já existe: um armazenamento aberto ao mundo fica exposto desde o primeiro minuto. Rodando a análise no pull request, o erro é achado quando custa uma linha de correção. Ferramentas reais de varredura de IaC e de política existem (ilustrativo, consulte a documentação da ferramenta em uso); aqui você vai entender o conceito simulando um auditor em Python.'
          ),
          sl(
            'O que o auditor procura',
            'Quatro famílias de problema aparecem o tempo todo. Acesso público: armazenamento ou serviço que qualquer pessoa na internet consegue ler. Criptografia ausente: disco, banco ou bucket declarado sem cifra. Porta aberta ao mundo: regra de rede com origem 0.0.0.0/0 (qualquer endereço) em porta administrativa, como 22 (acesso remoto). Já a porta 443 aberta a todos é normal para um site público. Permissão ampla: política que libera ações "*" (todas) sobre recursos "*" (todos), violando o privilégio mínimo. Cada regra do auditor é uma condição sobre um atributo declarado e produz um achado com um identificador.'
          ),
          sl(
            'Falsos positivos e exceções justificadas',
            'Falso positivo é um achado que parece risco mas é intencional: um site estático público de propósito tem acesso público, e isso está certo. A reação errada é desligar a regra para todo mundo ou ignorar o relatório inteiro. A reação certa é registrar uma EXCEÇÃO: ligada a um recurso e a uma regra específicos, com justificativa, responsável e validade (data para rever), versionada no repositório e aprovada por outra pessoa na revisão. Assim a decisão fica visível e rastreável. Lembre também do falso negativo: o scanner só acha o que suas regras conhecem, então ele complementa a revisão humana, não a substitui.'
          ),
          sl(
            'Um auditor em Python (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Os recursos são dicionários fictícios. A função auditar devolve a lista de regras violadas por um recurso. EXCECOES mapeia (nome, regra) para uma justificativa. O laço imprime FALHA para achados sem exceção e EXCECAO para os justificados; no fim o programa sai com código 1 se houver falha, o que faz a etapa do pipeline falhar e bloquear o merge.',
            `recursos = [
    {"tipo": "bucket", "nome": "docs-exemplo", "publico": True, "criptografado": False},
    {"tipo": "bucket", "nome": "site-exemplo", "publico": True, "criptografado": True},
    {"tipo": "regra_rede", "nome": "ssh-aberto", "porta": 22, "origem": "0.0.0.0/0"},
    {"tipo": "regra_rede", "nome": "web", "porta": 443, "origem": "0.0.0.0/0"},
    {"tipo": "politica", "nome": "admin-geral", "acoes": ["*"], "recursos": ["*"]},
]
EXCECOES = {("site-exemplo", "ACESSO_PUBLICO"): "site estatico publico de proposito"}

def auditar(rec):
    achados = []
    if rec["tipo"] == "bucket":
        if rec["publico"]:
            achados.append("ACESSO_PUBLICO")
        if not rec["criptografado"]:
            achados.append("SEM_CRIPTOGRAFIA")
    if rec["tipo"] == "regra_rede":
        if rec["origem"] == "0.0.0.0/0" and rec["porta"] not in (80, 443):
            achados.append("PORTA_ABERTA_AO_MUNDO")
    if rec["tipo"] == "politica" and "*" in rec["acoes"]:
        achados.append("PERMISSAO_AMPLA")
    return achados

falhas = 0
for rec in recursos:
    for regra in auditar(rec):
        motivo = EXCECOES.get((rec["nome"], regra))
        if motivo:
            print(f"EXCECAO {rec['nome']:<13} {regra:<22} ({motivo})")
        else:
            falhas += 1
            print(f"FALHA   {rec['nome']:<13} {regra}")
print("falhas sem excecao:", falhas)
raise SystemExit(1 if falhas else 0)

# Saída (executada de verdade; código de saída 1):
# FALHA   docs-exemplo  ACESSO_PUBLICO
# FALHA   docs-exemplo  SEM_CRIPTOGRAFIA
# EXCECAO site-exemplo  ACESSO_PUBLICO         (site estatico publico de proposito)
# FALHA   ssh-aberto    PORTA_ABERTA_AO_MUNDO
# FALHA   admin-geral   PERMISSAO_AMPLA
# falhas sem excecao: 4`
          ),
          sl(
            'Lendo o resultado',
            'Repare no que o auditor decidiu: o bucket docs-exemplo tem duas falhas (público e sem cifra); site-exemplo é público, mas existe uma exceção específica, então vira EXCECAO e não bloqueia; a porta 22 aberta ao mundo falha; a 443 passa; e a política admin-geral falha por permissão ampla. Note que a exceção cobre uma regra de um recurso, e não o recurso inteiro: se amanhã o site-exemplo também ficar sem criptografia, o auditor acusa. O código de saída 1 é o gancho com o pipeline: qualquer etapa que termina com código diferente de zero é considerada falha.'
          ),
          sl(
            'Boas práticas e limites',
            'Comece bloqueando só os achados graves e amplie aos poucos, para o time não aprender a ignorar o relatório. Prefira corrigir a excetuar. Dê validade às exceções e revise-as: exceção sem data vira dívida esquecida. Nunca imprima valores de segredo nos achados; cite apenas o nome do recurso e da regra. E lembre que um relatório limpo significa apenas que as regras conhecidas não acharam nada: continuam necessárias a revisão por outra pessoa, os testes e as políticas aplicadas em outras etapas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que o escaneamento estático de IaC é executado antes do apply?', 'd', [
          'Porque precisa observar o tráfego real dos recursos já criados para saber se há exposição.',
          'Porque, depois de aprovado pelo scanner, o código dispensa a revisão por outra pessoa.',
          'Porque a ferramenta só gera o plano depois que o scanner cria recursos de teste.',
          'Porque ele só lê o que foi declarado, sem criar nada, e assim encontra o risco antes de ele existir em produção, quando a correção ainda é uma linha de código.'
        ], 'A análise estática examina apenas o código ou o plano, por isso roda cedo e barato. Observar tráfego exige recursos já existentes (tarde demais), o scanner não substitui a revisão humana e ele não cria recursos para o plano.'),
        mcq('q2', 'Um auditor estático só trata origem 0.0.0.0/0 como falha em portas administrativas, como a 22 (acesso remoto). Um arquivo declara duas regras de rede, ambas com origem 0.0.0.0/0: uma para a porta 22 e outra para a porta 443 de um site público. O que esse auditor faz?', 'a', [
          'Marca só a da porta 22, porque a 443 aberta a todos é o uso esperado de um site público.',
          'Marca as duas, pois a origem 0.0.0.0/0 é considerada risco independentemente da porta usada.',
          'Marca só a da 443, porque portas de sites públicos são o principal alvo de varreduras.',
          'Ignora as duas, já que regras de rede ficam fora do escopo do auditor estático.'
        ], 'O auditor trata a origem aberta como falha só em portas administrativas; 443 pública é o uso normal. Marcar as duas geraria ruído, inverter ou ignorar as regras de rede contraria o que a lição mostrou.'),
        mcq('q3', 'Um site estático público de propósito foi marcado com ACESSO_PUBLICO. Qual é o tratamento adequado?', 'c', [
          'Desligar a regra de acesso público em todo o repositório para o alerta parar de aparecer e o pipeline voltar a ficar verde.',
          'Comentar no código que o time deve ignorar o relatório dessa etapa do pipeline.',
          'Registrar uma exceção específica para aquele recurso e regra, com justificativa, responsável e validade.',
          'Fazer a etapa terminar com código 0 mesmo com achados, mantendo o relatório só como informação.'
        ], 'Exceção específica e justificada mantém a decisão visível e rastreável. Desligar a regra para todos, ignorar por comentário ou forçar sucesso escondem os riscos reais e os futuros achados.'),
        fill('q4', 'Na regra de permissão ampla, qual símbolo representa "todas as ações" liberadas?', `if rec["tipo"] == "politica" and "___" in rec["acoes"]:
    achados.append("PERMISSAO_AMPLA")`, ['*'], 'O asterisco significa "todas as ações"; combinado com recursos "*" viola o privilégio mínimo.'),
        mcq('q5', 'O auditor termina com código de saída 1 quando há falhas sem exceção. Qual o efeito no pipeline?', 'b', [
          'O pipeline ignora o código de saída e arquiva o relatório em um arquivo de texto.',
          'A etapa falha, e o merge ou o apply fica bloqueado até corrigir ou aprovar uma exceção.',
          'Os recursos que causaram os achados são apagados automaticamente da nuvem.',
          'O código 1 sinaliza que tudo passou, enquanto o zero é reservado para os problemas.'
        ], 'Código diferente de zero é o sinal padrão de falha para pipelines, o que bloqueia a promoção. Ignorar o código anula o objetivo, o auditor não apaga nada e a convenção é código zero para sucesso.'),
        mcq('q6', 'Uma declaração de armazenamento traz publico = True e criptografado = True. Qual achado o auditor gera?', 'd', [
          'SEM_CRIPTOGRAFIA, porque todo armazenamento público precisa de uma segunda camada de cifra.',
          'PERMISSAO_AMPLA, porque público equivale a liberar ações "*" sobre qualquer recurso.',
          'Sem achados, pois a criptografia presente compensa o fato de o acesso ser público.',
          'ACESSO_PUBLICO: cifrar não fecha o acesso.'
        ], 'As regras são independentes: a cifra está presente, mas o acesso continua aberto. As outras alternativas confundem regras distintas ou assumem uma compensação que a regra não faz.'),
        mcq('q7', 'O relatório do scanner saiu sem nenhum achado. Qual conclusão é correta?', 'b', [
          'A infraestrutura está segura e pode ir à produção sem revisão adicional.',
          'As regras conhecidas não acharam nada; a revisão por outra pessoa e as demais camadas de proteção continuam necessárias.',
          'As exceções cadastradas podem ser apagadas, pois já cumpriram a função.',
          'O scanner garante que nenhum problema escapou, pois não existe falso negativo.'
        ], 'Um scanner só vê o que suas regras cobrem (falso negativo é possível), por isso não substitui revisão e outras camadas. Declarar a infra segura, apagar exceções ou prometer zero falsos negativos extrapola o que ele mostra.'),
        fill('q8', 'Qual campo de uma exceção impede que ela dure para sempre e obriga a revisitar a decisão?', `EXCECOES = {("site-exemplo", "ACESSO_PUBLICO"): {
    "motivo": "site estatico publico de proposito",
    "responsavel": "equipe-web",
    "___": "2027-01-31",
}}`, ['validade', 'expiracao', 'expira', 'valido_ate'], 'A validade é a data a partir da qual a exceção precisa ser revisada; sem ela, a exceção vira dívida esquecida.')
      ]
    },
    {
      id: 'ici-37-deteccao-de-deriva-na-pratica',
      title: 'Detecção de deriva na prática',
      goal: 'Comparar o declarado com o real, usar o plano sem mudanças como teste, definir a frequência da checagem e alertar quando houver deriva.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Deriva: declarado diferente do real',
            'Deriva (drift) é a diferença entre o que o código declara e o que existe de fato na nuvem. Ela nasce quando alguém altera algo manualmente no painel, quando um processo externo muda um recurso ou quando um recurso é criado fora do código. O perigo é duplo: a próxima aplicação pode desfazer uma mudança que alguém fez por motivo importante, e o código deixa de ser fonte confiável da verdade, porque descreve uma infraestrutura que já não existe. Detectar deriva cedo significa descobrir a diferença quando ela ainda é pequena e a pessoa que mexeu ainda lembra o porquê.'
          ),
          sl(
            'O plano sem mudanças como teste',
            'Você já conhece o plano: a comparação entre estado desejado (código) e estado real. A ideia da detecção é simples: rodar o plano periodicamente SEM aplicar. Se o plano disser "sem mudanças", não há deriva. Se listar alterações que ninguém propôs em nenhum pull request, há deriva. Nas ferramentas reais, isso costuma ser um comando de plano com modo que sinaliza diferenças pelo código de saída (conforme a documentação da ferramenta na versão em uso). Três tipos de diferença aparecem: recurso declarado que sumiu (criar), recurso com atributo diferente (alterar) e recurso existente que não está no código (fora do código).'
          ),
          sl(
            'Frequência e alertas',
            'Quão seguido checar? Depende do risco. A deriva pode ficar sem ser vista por até um intervalo inteiro: checar a cada 24 horas significa que uma mudança manual pode passar quase um dia despercebida; checar a cada hora reduz a janela, mas custa mais execuções e acessos à nuvem. Ambientes críticos pedem checagem mais frequente. O resultado precisa virar ALERTA para uma pessoa ou um canal responsável, com o recurso, o campo diferente e, se houver, quem alterou (veja o registro de auditoria). Um relatório que ninguém lê não detecta nada: defina de quem é a responsabilidade de responder ao alerta.'
          ),
          sl(
            'Detecção simulada (executada)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. declarado e real são dicionários fictícios; plano compara os dois e devolve uma lista de mudanças dos três tipos descritos. Sem mudanças, imprime que não há deriva. O laço final mostra a janela máxima de deriva sem detecção para três frequências de checagem.',
            `declarado = {
    "web-1": {"tamanho": "pequeno", "porta": 443},
    "web-2": {"tamanho": "pequeno", "porta": 443},
    "banco": {"tamanho": "medio", "porta": 5432},
}
real = {
    "web-1": {"tamanho": "pequeno", "porta": 443},
    "web-2": {"tamanho": "grande", "porta": 443},
    "banco": {"tamanho": "medio", "porta": 5432},
    "teste-manual": {"tamanho": "pequeno", "porta": 8080},
}

def plano(declarado, real):
    mudancas = []
    for nome, desejado in declarado.items():
        if nome not in real:
            mudancas.append(("criar", nome, desejado))
            continue
        for campo, valor in desejado.items():
            if real[nome].get(campo) != valor:
                mudancas.append(("alterar", nome, f"{campo}: {real[nome].get(campo)} -> {valor}"))
    for nome in real:
        if nome not in declarado:
            mudancas.append(("fora-do-codigo", nome, real[nome]))
    return mudancas

mudancas = plano(declarado, real)
if not mudancas:
    print("plano sem mudancas: sem deriva")
else:
    print(f"DERIVA: {len(mudancas)} diferenca(s)")
    for tipo, nome, detalhe in mudancas:
        print(" -", tipo, nome, detalhe)

for horas in (1, 24, 168):
    print(f"checagem a cada {horas}h -> deriva pode passar ate {horas}h sem ser vista")

# Saída (executada de verdade):
# DERIVA: 2 diferenca(s)
#  - alterar web-2 tamanho: grande -> pequeno
#  - fora-do-codigo teste-manual {'tamanho': 'pequeno', 'porta': 8080}
# checagem a cada 1h -> deriva pode passar ate 1h sem ser vista
# checagem a cada 24h -> deriva pode passar ate 24h sem ser vista
# checagem a cada 168h -> deriva pode passar ate 168h sem ser vista`
          ),
          sl(
            'Lendo o resultado',
            'O plano achou duas diferenças: web-2 está "grande" no real, mas o código declara "pequeno" (alterar), e existe um recurso teste-manual que nenhum código declara (fora do código). Os outros recursos batem. Note que "fora do código" não vira "remover" automaticamente na detecção: detectar não é corrigir. Quem decide o que fazer é o processo de remediação, que aparece mais adiante no curso, junto com a pergunta de quem mudou e por quê. Por isso a detecção só LÊ: ela roda com credenciais de leitura, o que também reduz o risco de um pipeline de checagem causar estrago.'
          ),
          sl(
            'Boas práticas',
            'Rode a detecção com permissão somente de leitura. Agende por ambiente e por criticidade. Envie o alerta para um canal com dono e trate cada deriva como um chamado com resolução registrada. Cuidado com falsos alarmes: campos que a nuvem preenche sozinha (como datas ou identificadores gerados) devem ser ignorados na comparação conforme a documentação da ferramenta, senão o alerta vira ruído e as pessoas deixam de olhar. E nunca coloque valores sensíveis no texto do alerta: cite o nome do recurso e do campo, não segredos.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a melhor definição de deriva de infraestrutura?', 'd', [
          'Um erro de sintaxe no código que impede o plano de ser gerado e bloqueia o pipeline.',
          'O atraso entre o merge de um pull request e o fim do apply no pipeline de entrega.',
          'O aumento gradual do custo mensal de um ambiente com o passar do tempo de uso.',
          'A diferença entre o que o código declara e o que existe de fato na nuvem, por exemplo após uma mudança manual no painel.'
        ], 'Deriva é divergência entre declarado e real. Erro de sintaxe, atraso do pipeline e custo crescente são problemas diferentes e não comparam código com a realidade.'),
        mcq('q2', 'Como o plano pode funcionar como teste de deriva?', 'a', [
          'Rodá-lo periodicamente sem aplicar; qualquer mudança que ninguém propôs indica deriva.',
          'Aplicá-lo com frequência, para que qualquer divergência seja sobrescrita antes de ser vista.',
          'Comparar o número de recursos do código com o número de usuários do projeto.',
          'Executá-lo uma única vez, na criação do ambiente, e guardar o resultado.'
        ], 'O plano compara desejado e real; sem mudanças significa sem deriva. Aplicar apaga a evidência sem investigar, contar usuários não compara nada útil e uma checagem única não acompanha o tempo.'),
        mcq('q3', 'Uma equipe checa deriva a cada 24 horas. Qual é o pior atraso para descobrir uma alteração manual?', 'a', [
          'Cerca de 24 horas, quando a alteração acontece logo depois de uma checagem e só é vista na seguinte.',
          'Cerca de 1 hora, porque o alerta dispara assim que a nuvem muda.',
          'Atraso desprezível, porque o plano roda em tempo real.',
          'Cerca de 7 dias, porque a deriva só é vista quando o time faz a revisão semanal dos ambientes de produção e de teste.'
        ], 'Quem checa a cada intervalo deixa uma janela de até um intervalo inteiro. A checagem agendada não é em tempo real e o intervalo definido é de 24 horas, não de 1 hora nem de uma semana.'),
        fill('q4', 'Um recurso que existe na nuvem mas não está no código é classificado, na simulação, como "___-do-codigo".', `mudancas.append(("___-do-codigo", nome, real[nome]))`, ['fora'], 'O tipo se chama fora-do-codigo: recurso real sem declaração, diferente de criar (declarado que sumiu) e de alterar (atributo diferente).'),
        mcq('q5', 'Um plano de detecção mostra: web-2 declara tamanho pequeno e o real está grande. Que tipo de diferença é essa?', 'c', [
          'Criar: o recurso declarado no código não existe na nuvem.',
          'Fora do código: o recurso existe na nuvem, sem declaração.',
          'Alterar: o recurso existe nos dois lados, mas um atributo é diferente.',
          'Não é diferença: só o tamanho mudou, e uma mudança de atributo feita fora do fluxo do código não configura deriva.'
        ], 'Recurso presente nos dois lados com atributo diferente é alterar. Criar seria recurso ausente no real, fora do código seria ausente no código, e mudança de atributo fora do fluxo é, sim, deriva.'),
        mcq('q6', 'Por que a detecção de deriva deve rodar com permissão somente de leitura?', 'b', [
          'Credenciais de escrita deixam a execução do plano visivelmente mais lenta.',
          'Detectar só exige comparar; credenciais menores limitam o estrago se a checagem for comprometida ou errar.',
          'O plano só funciona quando o usuário não tem permissão para alterar nada.',
          'A nuvem cobra mais caro por leituras feitas com credenciais de escrita do que por leituras feitas com credenciais próprias de leitura.'
        ], 'Privilégio mínimo: detectar não exige alterar. Lentidão, funcionamento condicionado e cobrança diferente não são razões verdadeiras.'),
        mcq('q7', 'Os alertas de deriva ficaram frequentes por causa de um campo que a nuvem preenche sozinha (data de criação). O que fazer?', 'b', [
          'Desativar a detecção de deriva do ambiente inteiro até a ferramenta ser atualizada.',
          'Ignorar esse campo na comparação.',
          'Aplicar o código mais vezes até o campo parar de mudar sozinho.',
          'Escrever a data manualmente no código a cada execução do pipeline.'
        ], 'Campos gerados pela nuvem devem ser excluídos da comparação, conforme a ferramenta. Desligar a detecção, reaplicar ou preencher à mão não resolve o ruído e ainda criam riscos.'),
        fill('q8', 'Se o plano devolve uma lista vazia, a simulação imprime que não há ___.', `if not mudancas:
    print("plano sem mudancas: sem ___")`, ['deriva'], 'Plano sem mudanças significa que o declarado e o real coincidem, ou seja, sem deriva.')
      ]
    },
    {
      id: 'ici-38-remediacao-de-deriva',
      title: 'Remediação de deriva',
      goal: 'Decidir entre reaplicar, absorver a mudança no código ou bloquear a causa, e registrar quem mudou e por quê.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Detectou: e agora?',
            'Achar a deriva é a metade do trabalho. A outra metade é a remediação: decidir o que fazer com a diferença e registrar a decisão. Antes de qualquer ação, responda duas perguntas: QUEM mudou e POR QUÊ. Uma alteração manual pode ser um erro, um atalho preguiçoso ou uma correção de emergência legítima (um pico de acesso que exigiu aumentar o tamanho de um servidor). Reaplicar o código às cegas pode desfazer uma correção importante e reabrir o incidente; ignorar deixa o código mentindo. O registro de auditoria da nuvem e o histórico do time ajudam a responder, e a resposta orienta a escolha.'
          ),
          sl(
            'Três caminhos',
            'Reaplicar: o código está certo e a mudança manual foi indevida, então o apply devolve o real ao declarado. É o caminho do erro ou do atalho. Absorver: a mudança manual foi correta (por exemplo, o tamanho maior era necessário), então você ATUALIZA O CÓDIGO para declarar o novo estado, por pull request revisado por outra pessoa, e a deriva some porque declarado e real passam a coincidir. Bloquear a causa: nos dois casos, pergunte por que foi possível mexer fora do código; restrinja permissões de alteração manual para que a deriva não volte. Os caminhos se combinam: absorve-se a correção e bloqueia-se o painel.'
          ),
          sl(
            'Cuidados ao remediar',
            'Absorver é uma mudança de infraestrutura como qualquer outra: precisa de revisão. Se qualquer pessoa pudesse "absorver" em segredo, a deriva viraria porta de entrada para alterações sem aprovação. Reaplicar também pede cuidado: se a mudança manual tinha motivo, avise antes de desfazer. Em recursos que guardam dados, uma reaplicação pode recriar o recurso e perder conteúdo, então leia o plano antes. Por fim, registre a decisão (quem mudou, por quê, o que foi feito, quem aprovou) para que o histórico explique a infraestrutura daqui a seis meses.'
          ),
          sl(
            'Três remediações simuladas (executadas)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. reaplicar copia o declarado sobre o real. absorver copia o real sobre o declarado, mas só se alguém aprovar. bloquear retira uma permissão de um usuário fictício. O histórico guarda quem, quando e por quê. As chamadas no fim contam uma história: absorver sem aprovação é recusado, com aprovação funciona, uma nova mudança manual é desfeita com reaplicar e a permissão é retirada.',
            `declarado = {"web-2": {"tamanho": "pequeno"}}
real = {"web-2": {"tamanho": "grande"}}
historico = [{"quem": "usuario-a", "quando": "dia 3",
              "motivo": "pico de acesso"}]
permissoes = {"usuario-a": {"alterar-console"}}

def reaplicar(nome):
    real[nome] = dict(declarado[nome])
    return f"reaplicado: {nome} voltou ao declarado"

def absorver(nome, aprovado_por):
    if not aprovado_por:
        return "recusado: absorver exige revisao de outra pessoa"
    declarado[nome] = dict(real[nome])
    return f"absorvido: codigo de {nome} agora declara o real (aprovado por {aprovado_por})"

def bloquear(usuario, permissao):
    permissoes[usuario].discard(permissao)
    return f"bloqueado: {usuario} perdeu {permissao}"

print("causa:", historico[0]["quem"], "-", historico[0]["motivo"])
print(absorver("web-2", None))
print(absorver("web-2", "usuario-b"))
print("declarado == real?", declarado == real)
real["web-2"]["tamanho"] = "medio"
print("nova deriva?", declarado != real)
print(reaplicar("web-2"))
print("declarado == real?", declarado == real)
print(bloquear("usuario-a", "alterar-console"))
print("permissoes de usuario-a:", sorted(permissoes["usuario-a"]))

# Saída (executada de verdade):
# causa: usuario-a - pico de acesso
# recusado: absorver exige revisao de outra pessoa
# absorvido: codigo de web-2 agora declara o real (aprovado por usuario-b)
# declarado == real? True
# nova deriva? True
# reaplicado: web-2 voltou ao declarado
# declarado == real? True
# bloqueado: usuario-a perdeu alterar-console
# permissoes de usuario-a: []`
          ),
          sl(
            'Lendo o resultado',
            'A história seguiu a ordem recomendada. Primeiro a causa foi identificada (pico de acesso, uma razão legítima). A tentativa de absorver sem aprovação foi recusada, e a aprovada por outra pessoa atualizou o código. Depois uma nova alteração manual (tamanho medio, sem justificativa) foi tratada pelo outro caminho: reaplicar. Por fim a permissão de alteração pelo console foi retirada, bloqueando a causa. Observe que o mesmo recurso recebeu duas respostas diferentes porque os motivos eram diferentes: a decisão depende da causa, não de um botão único.'
          ),
          sl(
            'Resumo e prevenção',
            'Remediar = entender, decidir, executar e registrar. Reaplicar quando o código está certo; absorver (com revisão) quando a mudança era necessária; bloquear a causa para a deriva não voltar. Prevenir é melhor: dê ao time acesso de leitura ao painel e faça as alterações pelo pipeline; reserve permissão de emergência (com prazo e registro) para incidentes reais, e depois traga a mudança para o código. Assim a deriva vira exceção rara, e não rotina.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Antes de decidir como corrigir uma deriva, quais perguntas orientam a decisão?', 'a', [
          'Quem mudou e por quê.',
          'Qual ferramenta de IaC criou o recurso, pois só ela pode corrigi-lo.',
          'Quantos recursos existem no ambiente, pois a quantidade define a ação.',
          'Quanto tempo o apply leva, pois isso define a frequência da correção.'
        ], 'O motivo da mudança separa erro de correção legítima. A ferramenta, a quantidade de recursos e o tempo do apply não indicam se a mudança manual deve ser desfeita ou aceita.'),
        mcq('q2', 'Alguém aumentou manualmente o tamanho de um servidor para atender um pico real de acesso, e o aumento deve ser mantido. Qual caminho de remediação é adequado?', 'c', [
          'Reaplicar o código antigo imediatamente, para voltar ao tamanho declarado.',
          'Apagar o servidor para que o código o recrie do zero com o tamanho declarado.',
          'Absorver: atualizar o código, por pull request revisado, para declarar o novo tamanho.',
          'Ignorar a diferença e manter o alerta de deriva ativo indefinidamente.'
        ], 'Se a mudança era correta, o código deve passar a declará-la, com revisão. Reaplicar desfaria a correção, apagar causa interrupção e conviver com alerta permanente cria ruído.'),
        mcq('q3', 'Uma pessoa criou um recurso de teste no painel por atalho, sem motivo de negócio. Qual é a resposta mais coerente com a lição?', 'b', [
          'Absorver o recurso no código sem passar por revisão de outra pessoa, para o alerta de deriva sumir mais rápido e o time voltar às tarefas do dia.',
          'Reaplicar o declarado e bloquear a causa, restringindo a alteração manual para que a situação não se repita.',
          'Registrar só um comentário no repositório e esperar a próxima deriva.',
          'Renomear o recurso para que o plano não o enxergue mais.'
        ], 'Sem motivo legítimo, volta-se ao declarado e atua-se na causa. Absorver sem revisão abre porta a mudanças sem aprovação; comentar não corrige; renomear só esconde a diferença.'),
        fill('q4', 'Qual verbo da simulação copia o estado declarado sobre o real, desfazendo a mudança manual?', `def ___(nome):
    real[nome] = dict(declarado[nome])`, ['reaplicar'], 'Reaplicar leva o real de volta ao declarado, que é o caminho para mudanças indevidas.'),
        mcq('q5', 'Por que a função absorver da simulação recusa quando ninguém aprovou?', 'a', [
          'Porque absorver altera o código e exige revisão de outra pessoa; sem ela, a deriva viraria atalho para mudanças sem aprovação.',
          'Porque absorver só funciona em recursos que ainda não sofreram deriva, já que a cópia do real para o declarado falha quando os dois já divergiram.',
          'Porque o campo de aprovação é exigido pela linguagem Python.',
          'Porque a aprovação reduz o custo do recurso absorvido.'
        ], 'A revisão é o controle que mantém o código como fonte da verdade. A restrição não vem da linguagem, não depende de o recurso nunca ter derivado e não tem relação com custo.'),
        mcq('q6', 'Qual medida ataca a CAUSA recorrente de deriva por alterações manuais?', 'd', [
          'Aumentar a frequência dos alertas até que as pessoas deixem de mexer.',
          'Dar permissão de administrador ao time inteiro para que qualquer pessoa possa ajustar o ambiente e tudo continue sendo rastreado pelos registros.',
          'Reaplicar o código a cada minuto, sem olhar o plano.',
          'Retirar a alteração pelo painel e usar o pipeline, com permissão de emergência que tenha prazo e registro.'
        ], 'Bloquear a causa significa limitar a forma de alterar. Mais alertas não impedem, permissão ampla piora, e reaplicar às cegas pode destruir correções e dados.'),
        mcq('q7', 'Ao reaplicar o código sobre um recurso que guarda dados, qual cuidado é essencial?', 'd', [
          'Nenhum cuidado extra, pois reaplicar é uma operação sem efeitos colaterais.',
          'Desligar o registro de auditoria durante a operação para ganhar velocidade.',
          'Executar em horário de pico para testar a resistência do serviço.',
          'Ler o plano antes, pois o recurso pode ser recriado e perder dados.'
        ], 'O plano mostra se haverá substituição do recurso e, portanto, risco para os dados. Reaplicar não é isento de efeito, desligar auditoria piora a rastreabilidade e o horário de pico aumenta o risco.'),
        fill('q8', 'Além de quem mudou e por quê, o registro da decisão deve dizer quem ___ a mudança.', `registro = {"quem": "usuario-a", "motivo": "pico de acesso",
            "acao": "absorver", "___": "usuario-b"}`, ['aprovou', 'aprovador', 'aprovado_por'], 'O registro completo inclui quem aprovou, pois a revisão por outra pessoa é parte da decisão.')
      ]
    },
    {
      id: 'ici-39-observabilidade-da-infraestrutura',
      title: 'Observabilidade da infraestrutura',
      goal: 'Registrar auditoria das mudanças, acompanhar métricas do pipeline, definir alertas e rastrear quem aplicou o quê sem expor dados pessoais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Observar a infraestrutura e quem a muda',
            'Observabilidade é a capacidade de entender, a partir dos registros que o sistema emite, o que aconteceu e por quê. Em IaC há duas camadas. A primeira é o registro de auditoria: um evento para cada mudança (quem, o quê, quando, em qual ambiente, com qual resultado). A segunda são as métricas do pipeline: quantos applies, quantos falharam, quanto tempo levam. Sem isso, uma pergunta simples ("quem mudou a regra de rede ontem?") vira investigação às cegas. Com eventos bem estruturados, vira uma consulta de segundos e uma resposta com evidência.'
          ),
          sl(
            'O que registrar em cada evento',
            'Um bom evento de auditoria tem: identificador, quem agiu (uma identidade, como pipeline-prod ou um identificador pseudônimo de pessoa), qual ação (apply, destruição, alteração manual), em qual ambiente, qual o resultado e referência à mudança (hash do commit, número do pull request). Rastrear quem aplicou o quê significa ligar o evento ao commit e à aprovação. Registre por meio de identidades e nunca grave valores de segredo, senhas ou conteúdos de dados no registro. Registros são retidos por muito tempo e muita gente os lê: tudo que entra neles precisa ser seguro para isso.'
          ),
          sl(
            'Dados pessoais fora dos registros',
            'Registros costumam ser a fonte de vazamentos silenciosos: um e-mail em uma mensagem de erro, um endereço IP de pessoa, um nome. Princípio de minimização da LGPD: colete e guarde só o necessário. Use identificadores como usuario-a ou nomes de papel em vez de nome completo e e-mail, e passe as mensagens por uma etapa de sanitização que mascara padrões comuns (e-mails, IPs) antes de gravar. Defina também por quanto tempo os registros ficam retidos e quem pode lê-los. Isto é visão geral: regras específicas devem ser confirmadas com a área jurídica da organização.'
          ),
          sl(
            'Métricas e alertas simulados (executados)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. eventos é uma lista de dicionários fictícios. sanitizar usa expressões regulares para trocar e-mails e IPs por marcadores. O código calcula a taxa de falha e a duração média dos applies, dispara um ALERTA quando há duas falhas seguidas em prod e lista as mudanças feitas fora do pipeline. O contador seguidas soma 1 a cada falha e volta a 0 em um sucesso.',
            `import re

eventos = [
    {"id": 1, "quem": "pipeline-dev", "acao": "apply", "ambiente": "dev", "resultado": "ok", "segundos": 42},
    {"id": 2, "quem": "pipeline-prod", "acao": "apply", "ambiente": "prod", "resultado": "falha", "segundos": 65},
    {"id": 3, "quem": "pipeline-prod", "acao": "apply", "ambiente": "prod", "resultado": "falha", "segundos": 70},
    {"id": 4, "quem": "usuario-a", "acao": "alteracao-manual", "ambiente": "prod", "resultado": "ok", "segundos": 0},
    {"id": 5, "quem": "pipeline-prod", "acao": "apply", "ambiente": "prod", "resultado": "ok", "segundos": 58},
]

def sanitizar(texto):
    texto = re.sub(r"[\\w.+-]+@[\\w-]+\\.[\\w.]+", "<EMAIL>", texto)
    texto = re.sub(r"\\b\\d{1,3}(\\.\\d{1,3}){3}\\b", "<IP>", texto)
    return texto

print(sanitizar("falha de usuario@example.com vindo de 203.0.113.7"))

applies = [e for e in eventos if e["acao"] == "apply"]
falhas = [e for e in applies if e["resultado"] == "falha"]
print(f"applies: {len(applies)}, falhas: {len(falhas)}, taxa de falha: {len(falhas) / len(applies):.0%}")
media = sum(e["segundos"] for e in applies) / len(applies)
print(f"duracao media: {media:.2f}s")

seguidas = 0
for e in eventos:
    if e["ambiente"] == "prod" and e["acao"] == "apply":
        seguidas = seguidas + 1 if e["resultado"] == "falha" else 0
        if seguidas >= 2:
            print(f"ALERTA: {seguidas} falhas seguidas em prod (evento {e['id']})")

fora = [(e["id"], e["quem"]) for e in eventos if not e["quem"].startswith("pipeline")]
print("fora do pipeline:", fora)

# Saída (executada de verdade):
# falha de <EMAIL> vindo de <IP>
# applies: 4, falhas: 2, taxa de falha: 50%
# duracao media: 58.75s
# ALERTA: 2 falhas seguidas em prod (evento 3)
# fora do pipeline: [(4, 'usuario-a')]`
          ),
          sl(
            'Lendo o resultado',
            'A sanitização trocou o e-mail e o IP fictícios por marcadores. Dos 4 applies, 2 falharam: taxa de falha de 50%, e a média de duração soma 235 segundos dividida por 4. O alerta disparou no evento 3 porque houve duas falhas seguidas em prod, e não no evento 2, quando ainda era uma falha isolada. A última linha mostra uma alteração manual em prod por usuario-a, evento que merece verificação: é possivelmente a origem de deriva. Cruzar métricas (o que está degradando) com a auditoria (quem fez o quê) é a base de uma investigação ágil.'
          ),
          sl(
            'Alertas úteis e boas práticas',
            'Alerte sobre o que exige ação: falhas repetidas em produção, alteração fora do pipeline, aplicação em horário atípico, permissões ampliadas. Evite alertas demais, pois quem recebe vinte alertas por dia aprende a ignorar todos. Guarde os registros em local imutável ou com escrita restrita, para que quem alterou a infraestrutura não consiga apagar o próprio rastro. Controle quem lê. E teste: de tempos em tempos, escolha uma mudança e verifique se consegue reconstruir quem, o quê, quando e por quê só com os registros.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa rastrear "quem aplicou o quê" na infraestrutura?', 'b', [
          'Guardar o nome completo e o e-mail de cada pessoa em todas as mensagens.',
          'Ligar cada evento de apply a uma identidade, ao commit e à aprovação que o originaram, em vez de guardar dados pessoais.',
          'Contar quantos recursos existem em cada ambiente.',
          'Medir a duração do apply mais lento do mês.'
        ], 'Rastreabilidade liga identidade, mudança e aprovação. Guardar dados pessoais completos fere a minimização, e contar recursos ou medir duração são métricas, não rastreio de autoria.'),
        mcq('q2', 'Uma mensagem de erro traz "falha de usuario@example.com vindo de 203.0.113.7". O que a lição recomenda antes de gravá-la no registro?', 'a', [
          'Sanitizar a mensagem, mascarando e-mail e IP, e preferir identificadores como usuario-a.',
          'Gravá-la como está, pois o registro precisa ser fiel ao texto original do erro.',
          'Cifrar só o IP e manter o e-mail em texto simples para facilitar as buscas feitas pelo time durante as investigações.',
          'Enviá-la a um canal público para que mais gente ajude a investigar a falha.'
        ], 'Minimização: registro retido e lido por muitos não deve carregar dados pessoais. Gravar como está, proteger só metade ou publicar a mensagem aumentam a exposição.'),
        mcq('q3', 'Uma equipe registra 10 applies em um período, e 3 falharam. Qual é a taxa de falha?', 'a', [
          '30%, ou seja, 3 dividido por 10.',
          '70%, calculado como 7 sucessos divididos por 10 applies.',
          '13%, calculado como 3 dividido por 10 mais 3.',
          '3%, calculado como 3 dividido por 100 tentativas.'
        ], 'Taxa de falha = falhas / total de applies = 3/10 = 30%. As outras contas usam o numerador errado ou outro denominador.'),
        fill('q4', 'Na contagem de falhas seguidas, o que o contador recebe quando um apply termina com sucesso?', `seguidas = seguidas + 1 if e["resultado"] == "falha" else ___`, ['0'], 'Um sucesso interrompe a sequência, então o contador volta a zero e só alerta de novo após novas falhas consecutivas.'),
        mcq('q5', 'Em prod houve falha no apply, depois sucesso, depois duas falhas seguidas. Em que momento o alerta de "duas falhas seguidas" dispara?', 'c', [
          'Na primeira falha da lista, porque qualquer falha em produção deve alertar a pessoa de plantão imediatamente.',
          'No sucesso intermediário, porque ele quebra o padrão esperado.',
          'Na segunda falha da sequência final, quando a contagem consecutiva chega a dois.',
          'Não dispara, porque o sucesso zera as contagens futuras.'
        ], 'O contador de falhas seguidas zera no sucesso e recomeça; o alerta ocorre ao atingir dois. Alertar em toda falha geraria ruído, e o sucesso zera só a contagem anterior.'),
        mcq('q6', 'Por que alertar sobre alterações manuais em produção feitas fora do pipeline?', 'c', [
          'A linguagem do código de infraestrutura proíbe qualquer alteração manual.',
          'Só pipelines conseguem gerar eventos de auditoria, então elas passam sem registro.',
          'Elas costumam indicar deriva e ações sem revisão, e merecem verificação rápida.',
          'Alterações manuais melhoram o desempenho do apply e precisam ser monitoradas por isso.'
        ], 'Alteração fora do pipeline escapa de revisão e pode derivar o código. Não há proibição da linguagem, pessoas também geram eventos, e alterações manuais não têm relação com desempenho.'),
        mcq('q7', 'Qual cuidado protege o rastro de auditoria contra quem alterou a infraestrutura?', 'a', [
          'Guardar os registros em local de escrita restrita ou imutável, separado das permissões de quem altera a infraestrutura.',
          'Deixá-los no mesmo servidor que foi alterado, para facilitar o acesso.',
          'Permitir que cada pessoa edite os próprios eventos para corrigir erros.',
          'Mantê-los só em memória, para não ocuparem espaço em disco.'
        ], 'Separação de permissões impede que o autor apague o próprio rastro. Os outros caminhos facilitam adulteração ou perdem os registros.'),
        fill('q8', 'Para ligar o evento ao commit que o originou, o registro deve guardar o identificador único do commit, chamado ___.', `evento = {"id": 7, "quem": "pipeline-prod", "acao": "apply",
          "commit": "<___-DO-COMMIT>"}`, ['hash'], 'O hash identifica o commit de forma única e permite rastrear qual código foi aplicado.')
      ]
    },
    {
      id: 'ici-56-observabilidade-como-codigo',
      title: 'Observabilidade como código',
      goal: 'Definir métricas, alertas e painéis em código versionado e revisado, com dono, documentação, pouco ruído e logs sem dados pessoais.',
      xp: 20,
      intro: {
        slides: [
          sl('Por que declarar a observabilidade em código', 'Em «Observabilidade da infraestrutura» você viu métricas, logs e alertas. O problema de criá-los clicando em consoles é o mesmo da infraestrutura manual: ninguém sabe quem mudou um limite, painéis somem, o ambiente de testes não tem os mesmos alertas da produção. Observabilidade como código significa escrever em arquivos de texto os PAINÉIS (telas de gráficos), as REGRAS DE ALERTA (condição que avisa uma pessoa) e as métricas e coletas, guardá-los no Git, revisá-los por pull request e aplicá-los por pipeline. Ganhos: histórico de quem mudou o quê e por quê, ambientes iguais, e recuperação rápida se a ferramenta de monitoramento for recriada. O formato depende da ferramenta e muda entre versões: conferir a documentação.'),
          sl('Alerta com dono e documentação', 'Um alerta sem dono vira ruído que todos ignoram. Toda regra deve declarar: um NOME claro, a CONDIÇÃO (qual métrica, qual limite, por quanto tempo), a GRAVIDADE (quem acordar de madrugada e quem só olha no dia seguinte), um DONO (time responsável) e um link para o RUNBOOK (guia curto: o que isso significa, como confirmar, o que fazer primeiro). Você pode transformar isso em regra do pipeline: uma validação que falha se a regra não tiver dono ou runbook. Assim ninguém cria alerta órfão por esquecimento.', `# ilustrativo, nao executado aqui (formato inventado)
alerta: taxa-de-erro-alta
condicao: taxa_de_erro > 5   # por 3 minutos seguidos
gravidade: pagina
dono: time-plataforma
runbook: docs/runbooks/erro-alto.md`),
          sl('Evitar ruído: duração e limites', 'Ruído é alerta que dispara sem exigir ação: as pessoas se acostumam e deixam passar o alerta que importa (fadiga de alertas). Táticas: 1) exigir que a condição dure um tempo (3 minutos seguidos acima do limite) em vez de reagir a um único ponto; 2) alertar sobre SINTOMAS que afetam usuários (taxa de erro, lentidão) mais do que sobre causas possíveis (CPU alta, que pode ser normal); 3) revisar periodicamente os alertas mais disparados e remover ou ajustar os que ninguém usa; 4) agrupar avisos repetidos. Como tudo está em código, ajustar o limite é um pull request, com o motivo no texto do commit.'),
          sl('Painéis, métricas e versionamento', 'Painéis também são código (geralmente JSON ou um formato da ferramenta): versione-os, dê nomes padronizados e mantenha o mínimo útil, por exemplo os quatro ou cinco gráficos que mostram se o serviço está saudável. Defina as métricas que a aplicação expõe e como são coletadas; evite métricas de cardinalidade explosiva (como um rótulo com o identificador de cada usuário), que encarecem e lentificam o sistema de monitoramento. Mudanças em alertas devem ser testadas: avalie a regra com séries de dados de exemplo e confirme que dispara quando deve e fica em silêncio quando não deve, como na simulação abaixo.'),
          sl('Logs sem dados pessoais e com acesso controlado', 'Logs são fonte comum de vazamento: e-mails, documentos, endereços IP e tokens aparecem em mensagens de erro. Regras: registrar o mínimo necessário, mascarar dados pessoais antes de gravar (filtro na aplicação ou no coletor, definido em código), nunca registrar segredos, definir retenção (por quanto tempo guardar) e controlar quem acessa. A LGPD (Lei 13.709/2018), em visão geral, trata de minimização e de proteção dos dados pessoais, o que inclui os logs; isso não substitui orientação jurídica. Dados fictícios nos exemplos e nos ambientes de teste.'),
          sl('Simulação: regra de alerta sobre dados fictícios', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. validar() verifica se a regra tem dono e runbook. avaliar() percorre a série minuto a minuto, conta quantos minutos seguidos passaram do limite e dispara só quando atinge o mínimo exigido. Compare um pico isolado com um problema persistente. limpar() troca e-mails e endereços IP por marcadores antes de gravar o log. A saída foi obtida de verdade.', `import re

AMOSTRAS = {  # taxa de erro (%) a cada minuto, dados ficticios
    "pico-isolado": [1, 1, 9, 1, 1, 1, 1, 1],
    "problema-real": [1, 2, 8, 9, 10, 9, 8, 9],
}

REGRA = {"nome": "taxa-de-erro-alta", "limite": 5, "por_minutos": 3,
         "dono": "time-plataforma", "runbook": "docs/runbooks/erro-alto.md"}

def validar(regra):
    faltando = [c for c in ("dono", "runbook") if not regra.get(c)]
    return faltando

def avaliar(valores, regra):
    seguidos = 0
    for minuto, v in enumerate(valores):
        seguidos = seguidos + 1 if v > regra["limite"] else 0
        if seguidos >= regra["por_minutos"]:
            return f"DISPARA no minuto {minuto} (>{regra['limite']}% por {regra['por_minutos']} min)"
    return "silencio"

print("regra sem campos obrigatorios:", validar(REGRA) or "nenhum")
print("regra sem dono:", validar({"nome": "x", "limite": 1, "por_minutos": 1}))
for nome, serie in AMOSTRAS.items():
    print(f"{nome}: {avaliar(serie, REGRA)}")

def limpar(log):
    log = re.sub(r"[\\w.+-]+@[\\w-]+\\.[\\w.]+", "<EMAIL>", log)
    return re.sub(r"\\d{1,3}(\\.\\d{1,3}){3}", "<IP>", log)

print(limpar("login falhou para usuario@example.com origem=198.51.100.7"))

# --- saida real (executado) ---
# regra sem campos obrigatorios: nenhum
# regra sem dono: ['dono', 'runbook']
# pico-isolado: silencio
# problema-real: DISPARA no minuto 4 (>5% por 3 min)
# login falhou para <EMAIL> origem=<IP>`)
        ]
      },
      questions: [
        mc('q1', 'Qual vantagem principal tem definir alertas e painéis em código em vez de criá-los só pelo console?', [
          'Histórico de mudanças, revisão por outra pessoa e ambientes iguais.',
          'O console passa a funcionar mais rápido quando há arquivos no Git, pois lê a configuração de lá.',
          'Os alertas deixam de precisar de limite, pois o código decide sozinho quando avisar.',
          'O repositório substitui o sistema de monitoramento, que pode ser desligado.'
        ], 'Código dá rastreabilidade, revisão e repetibilidade. Não acelera o console, não elimina a necessidade de definir limites e ainda é preciso o sistema que coleta e mostra os dados.'),
        mc('q2', 'Um alerta dispara à noite, mas ninguém sabe se é grave, quem cuida dele ou o que fazer. Qual campo de regra evitaria isso?', [
          'Dono e link para o runbook, em campos obrigatórios que o pipeline valida.',
          'Um nome mais curto para o alerta.',
          'Um limite menor, para disparar mais vezes e chamar atenção.',
          'Uma cor diferente no painel, para o alerta chamar atenção de quem estiver olhando a tela.'
        ], 'Dono e runbook dizem quem responde e como agir; validá-los no pipeline impede alertas órfãos. Nome curto, mais disparos e cor não resolvem a falta de responsável e de instrução.'),
        mc('q3', 'A taxa de erro fica acima do limite por um único minuto e volta ao normal. O alerta tem condição "acima de 5 por 3 minutos seguidos". O que deve acontecer?', [
          'Nada: a condição exige três minutos seguidos, então o pico isolado não dispara o alerta.',
          'Disparar na hora, pois um minuto acima do limite já é uma emergência.',
          'Disparar três vezes, uma para cada minuto da janela.',
          'Disparar só depois de apagar a regra e criá-la de novo.'
        ], 'A duração mínima filtra picos curtos e reduz ruído. Disparar a cada ponto geraria fadiga de alertas, e recriar a regra não tem relação com a condição.'),
        fill('q4', 'Complete: um alerta que dispara sem exigir ação e é ignorado pela equipe é chamado de ___.', `# alerta sem acao necessaria, ignorado pela equipe:
# ___ (gera fadiga de alertas)`, ['ruído', 'ruido'], 'Ruído é o alerta que não leva a nenhuma ação; ele ensina a equipe a ignorar avisos, inclusive os importantes.'),
        mc('q5', 'Entre os dois alertas abaixo, qual é preferível para acordar alguém de madrugada?', [
          'Taxa de erro acima de 5% por 3 minutos, sintoma visível a quem usa o serviço.',
          'Uso de CPU acima de 70% por um minuto, que pode ser um processamento normal e esperado.',
          'Linha de log com a palavra "warning", independentemente da quantidade.',
          'O espaço de um disco de teste ficar com 50% de uso.'
        ], 'Sintomas que afetam usuários merecem chamar uma pessoa; causas possíveis e limites baixos geram ruído. Um aviso de log isolado e meio disco de teste não exigem ação urgente.'),
        mc('q6', 'Um erro de login grava a linha "falha para usuario@example.com origem 198.51.100.7". O que fazer, pensando em dados pessoais?', [
          'Mascarar e-mail e IP antes de gravar, por filtro definido em código, e definir retenção e acesso aos logs.',
          'Manter a linha completa e guardá-la por tempo indeterminado, porque pode ser útil.',
          'Gravar a linha completa, mas só em ambiente de produção.',
          'Remover o log de erros de login para não depender de registros.'
        ], 'Mascarar na origem reduz o risco; retenção e acesso controlam o resto. Guardar para sempre e restringir a produção só aumentam a exposição, e remover o log de falhas de login elimina rastro de segurança.'),
        mc('q7', 'Uma equipe quer saber se sua regra de alerta funciona antes de implantá-la. Qual teste é adequado?', [
          'Avaliar a regra com séries de exemplo: deve disparar no problema, não no pico.',
          'Implantar direto em produção e esperar um incidente real para ver se o alerta avisa a equipe.',
          'Ler a regra em voz alta na reunião e votar se ela parece correta para o grupo.',
          'Aumentar o limite até a regra nunca disparar, para não incomodar a equipe de plantão.'
        ], 'Testar com dados de exemplo é rápido e seguro. Esperar um incidente real é arriscado; só ler não prova nada; e uma regra que nunca dispara é inútil.'),
        fill('q8', 'Complete: o link do ___ explica o que o alerta significa e o que fazer primeiro.', `alerta: taxa-de-erro-alta
dono: time-plataforma
___: docs/runbooks/erro-alto.md`, ['runbook'], 'O runbook é o guia curto de resposta ao alerta; todo alerta deve ter um, junto de um dono.')
      ]
    },
    {
      id: 'ici-40-segredos-e-cofres',
      title: 'Segredos e cofres',
      goal: 'Usar cofre de segredos, ler valores em tempo de execução, rotacionar, trabalhar com referências em vez de valores e reconhecer o segredo no estado como risco.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um segredo e onde ele mora',
            'Segredo é qualquer valor que dá acesso a algo: senha de banco, chave de acesso, token. Em IaC a tentação é escrever o valor no código ou no arquivo de variáveis "só para funcionar". O resultado: o segredo vai para o repositório, fica no histórico para sempre e é lido por todo mundo que clona o projeto. A regra: segredo NUNCA no código, no repositório, no arquivo de variáveis, na imagem nem no arquivo de estado. O lugar certo é um cofre de segredos (secret manager): um serviço que guarda valores cifrados, controla quem lê e registra cada acesso.'
          ),
          sl(
            'Referência em vez de valor, leitura em tempo de execução',
            'No código você escreve uma REFERÊNCIA, um nome que aponta para o segredo, como cofre://app/banco. O valor só é buscado no cofre em TEMPO DE EXECUÇÃO, isto é, no instante em que a aplicação ou o pipeline precisa dele, usando uma identidade com permissão de leitura apenas daquele segredo. Vantagens: o repositório não contém o valor; trocar o segredo não exige mudar o código; o cofre registra quem leu. A sintaxe de cada ferramenta real varia (conforme a documentação da ferramenta na versão em uso); o princípio é o mesmo.'
          ),
          sl(
            'Rotação e o risco do estado',
            'Rotacionar é trocar o segredo por um novo, de tempos em tempos e sempre que houver suspeita de exposição. Com referências, a rotação acontece no cofre e as aplicações passam a ler o valor novo sem alterar o código. Um risco sutil: quando uma ferramenta de IaC recebe um segredo e o usa para configurar um recurso, o valor pode acabar gravado no arquivo de estado em texto simples. Por isso o estado é sensível: deve ser cifrado, ter acesso restrito e bloqueio. Prefira recursos que gerem ou busquem o segredo no cofre sem expô-lo, e trate o estado como se contivesse segredos.'
          ),
          sl(
            'Cofre simulado (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. COFRE é um dicionário que representa o serviço, com valores PLACEHOLDER (nunca valores reais). ler busca o valor pela referência; rotacionar troca a versão. contem_valor detecta se um objeto guarda o valor do segredo. config_ruim tem o valor escrito; config_boa só a referência; resolver devolve o que a aplicação enxerga em tempo de execução.',
            `COFRE = {"app/banco": "<SEGREDO-V1>"}
VERSOES = {"app/banco": 1}

def ler(ref):
    return COFRE[ref]

def rotacionar(ref):
    VERSOES[ref] += 1
    COFRE[ref] = f"<SEGREDO-V{VERSOES[ref]}>"

def contem_valor(obj):
    texto = str(obj)
    return any(valor in texto for valor in COFRE.values())

def resolver(config):
    resolvido = {}
    for chave, valor in config.items():
        if str(valor).startswith("cofre://"):
            resolvido[chave] = ler(valor.removeprefix("cofre://"))
        else:
            resolvido[chave] = valor
    return resolvido

config_ruim = {"senha_banco": "<SEGREDO-V1>"}
config_boa = {"senha_banco": "cofre://app/banco"}

print("config ruim guarda o valor?", contem_valor(config_ruim))
print("config boa guarda o valor?", contem_valor(config_boa))
print("em execucao a aplicacao ve:", resolver(config_boa))
rotacionar("app/banco")
print("apos a rotacao ve:", resolver(config_boa))
print("config ruim ficou desatualizada?", config_ruim["senha_banco"] != ler("app/banco"))
estado = {"recurso": "banco", "atributos": resolver(config_boa)}
print("estado guarda o valor?", contem_valor(estado))

# Saída (executada de verdade):
# config ruim guarda o valor? True
# config boa guarda o valor? False
# em execucao a aplicacao ve: {'senha_banco': '<SEGREDO-V1>'}
# apos a rotacao ve: {'senha_banco': '<SEGREDO-V2>'}
# config ruim ficou desatualizada? True
# estado guarda o valor? True`
          ),
          sl(
            'Lendo o resultado',
            'A config ruim carrega o valor (e vazaria pelo repositório), a boa carrega só a referência. Em execução a aplicação vê o valor V1; depois da rotação vê o V2, sem nenhuma mudança no código, enquanto a config ruim ficou com o valor antigo, agora inválido, e ainda exposto no histórico. A última linha é o alerta da lição: quando o valor resolvido foi gravado em um "estado", ele passou a conter o segredo. Na prática, isso significa proteger o arquivo de estado (cifra, acesso restrito) e usar, quando a ferramenta permitir, mecanismos que evitem gravar o valor nele.'
          ),
          sl(
            'Checklist e se vazar',
            'Checklist: nenhum segredo no código, em variáveis versionadas, em imagens ou em logs; varredura automática de segredos no pull request; cofre com permissão mínima por segredo e registro de acesso; rotação periódica; estado cifrado e com acesso restrito. Se um segredo vazar: REVOGUE e rotacione imediatamente. Apagar o arquivo num commit seguinte não remove o valor do histórico, e limpar o histórico é um complemento, nunca o primeiro passo. Os exemplos desta lição usam placeholders como <SEGREDO-V1>: em material de estudo, não cole valores reais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a vantagem de guardar no código uma referência (como cofre://app/banco) em vez do valor da senha?', 'a', [
          'O valor nunca passa pelo repositório.',
          'A referência é cifrada automaticamente pela linguagem de programação em uso no projeto.',
          'A referência permite compartilhar a mesma senha entre os vários ambientes sem aumentar o risco.',
          'A referência dispensa a existência de um cofre, pois o valor fica guardado no arquivo de variáveis.'
        ], 'A referência é só um nome: o valor fica no cofre e é lido em tempo de execução. Nenhuma linguagem cifra a referência sozinha, compartilhar senha entre ambientes aumenta o risco e o cofre continua sendo necessário.'),
        mcq('q2', 'A senha do banco foi rotacionada no cofre e a aplicação lê a referência em tempo de execução. O que é preciso mudar no código?', 'd', [
          'Editar o código com a nova senha e fazer commit para refletir a rotação.',
          'Atualizar o arquivo de variáveis com o novo valor e reiniciar o pipeline.',
          'Apagar a referência e reescrevê-la em cada pull request seguinte.',
          'Nada: a referência continua a mesma e a leitura em tempo de execução já devolve o valor novo, sem novo commit com segredo.'
        ], 'A rotação acontece no cofre; a referência aponta sempre para o valor vigente. Gravar o novo valor no código ou em arquivo de variáveis reintroduz o risco que a referência evita.'),
        mcq('q3', 'Por que o arquivo de estado é considerado sensível?', 'c', [
          'Porque ele só lista nomes de recursos, e nomes de recursos são confidenciais por definição.',
          'Porque é o único arquivo que o pipeline lê e, por isso, todo o time precisa de acesso total a ele, inclusive para editá-lo à mão quando necessário.',
          'Pode guardar valores de atributos, inclusive segredos recebidos em execução, por isso precisa de cifra e acesso restrito.',
          'Porque é regenerado a cada commit, o que impede que seja armazenado com segurança.'
        ], 'O estado reflete atributos reais dos recursos, que podem incluir segredos em texto simples. As outras alternativas descrevem propriedades que não existem ou concluem o oposto da prática segura.'),
        fill('q4', 'Qual prefixo marca, na simulação, que o valor de uma configuração é uma referência ao cofre?', `config_boa = {"senha_banco": "___://app/banco"}`, ['cofre'], 'O prefixo cofre:// indica que o valor deve ser buscado no cofre em tempo de execução, em vez de estar escrito na configuração.'),
        mcq('q5', 'Alguém encontra uma senha de verdade em um commit antigo. Qual é a primeira ação?', 'a', [
          'Revogar e rotacionar a senha imediatamente.',
          'Apagar o arquivo em um novo commit, já que o histórico não é acessível a ninguém que importe.',
          'Trocar o nome do arquivo para que ferramentas de varredura deixem de encontrá-lo.',
          'Avisar o time e manter a senha, pois só quem tem acesso ao repositório consegue vê-la.'
        ], 'Quem teve acesso ao histórico pode ter copiado o valor: só a revogação elimina o risco. Remover o arquivo depois, renomeá-lo ou manter a senha deixam o valor válido e exposto.'),
        mcq('q6', 'Em que momento a credencial do banco deve ser lida do cofre?', 'a', [
          'Em tempo de execução, quando a aplicação ou o provisionamento precisa dela, sem gravá-la antes no código.',
          'No momento do commit, para que fique registrada junto com a versão do código.',
          'Na criação do repositório, copiando o valor para o arquivo de variáveis do projeto, para que todas as pessoas o encontrem com facilidade.',
          'Uma vez por ano, quando o time revisa as permissões de acesso à nuvem.'
        ], 'A leitura em tempo de execução evita que o valor exista em repositório ou arquivo. Gravar no commit ou no arquivo de variáveis espalha o segredo, e a leitura anual não atende quem precisa dele na hora de usar.'),
        mcq('q7', 'Qual é uma boa política de rotação de segredos?', 'd', [
          'Manter o mesmo segredo por anos, pois a troca causa interrupções desnecessárias.',
          'Trocar o segredo só depois que um incidente confirmar o vazamento.',
          'Gerar um segredo novo a cada deploy e gravá-lo no arquivo de variáveis do repositório.',
          'Trocar o segredo periodicamente e após qualquer suspeita de exposição, com as aplicações lendo o valor novo do cofre sem alterar o código.'
        ], 'A rotação regular reduz a janela de uso de um segredo vazado, e a referência evita mudança de código. Esperar o incidente, manter por anos ou gravar o novo valor em arquivo versionado mantêm ou criam risco.'),
        fill('q8', 'Nos exemplos de estudo, o segredo é sempre um placeholder, como <___-V1>, e nunca um valor real.', `COFRE = {"app/banco": "<___-V1>"}`, ['segredo'], 'O placeholder <SEGREDO-V1> deixa claro que o valor é fictício; em material de estudo não se colam valores reais.')
      ]
    },
    {
      id: 'ici-57-configuracao-de-aplicacoes-em-tempo-de-execucao',
      title: 'Configuração de aplicações em tempo de execução',
      goal: 'Separar infraestrutura de configuração da aplicação, usar variáveis de ambiente e sinalizadores, ler segredos na execução e validar ao iniciar.',
      xp: 20,
      intro: {
        slides: [
          sl('Infraestrutura e configuração são coisas diferentes', 'INFRAESTRUTURA é o que existe para a aplicação rodar: rede, máquinas, banco, funções. CONFIGURAÇÃO DA APLICAÇÃO são os valores que mudam o comportamento do programa sem mudar o código: a porta, o endereço do banco, o modo (desenvolvimento ou produção), o nível de registro. A IaC cria o banco; a aplicação precisa saber onde ele está. Boa prática (a ideia de separar configuração do código aparece em muitas metodologias de aplicações em nuvem): o MESMO artefato (a mesma imagem ou pacote) roda em todos os ambientes, e só a configuração muda. Se for preciso reconstruir o programa para trocar um endereço, a configuração está misturada ao código. Já vimos «Variáveis e parâmetros» na infraestrutura; aqui a ideia vale para a aplicação.'),
          sl('Variáveis de ambiente e arquivos de configuração', 'Variável de ambiente é um par nome=valor que o sistema entrega ao processo ao iniciar (a IaC ou o orquestrador as define no manifesto). São simples e funcionam em qualquer linguagem; vantagem: nada precisa estar no repositório da aplicação. Limite: só guardam texto (números e verdadeiro/falso precisam ser convertidos) e ficam visíveis para quem inspeciona o processo. Arquivos de configuração (JSON, YAML, TOML, como em «Arquivos de configuração: JSON, YAML e TOML» no nível iniciante) são melhores para estruturas maiores; podem ser montados no ambiente a partir de um modelo, sem segredos dentro. Combine: valores simples por variável, estruturas por arquivo, e defina uma ORDEM de precedência (por exemplo, variável de ambiente vence o arquivo, que vence o padrão).'),
          sl('Sinalizadores de funcionalidade', 'Sinalizador de funcionalidade (feature flag) é um valor de configuração que liga ou desliga uma funcionalidade sem nova implantação de código. Uso: lançar o código desligado e ligar aos poucos (para 5% dos usuários, depois mais), ou desligar rápido se der problema. Cuidados: toda flag nova tem DONO e DATA para ser removida, senão o código vira uma teia de caminhos antigos; a flag desligada deve ser o comportamento seguro; flags de segurança ou de cobrança precisam de controle de quem as altera, porque mudar uma flag em produção é mudar produção (use revisão e registro de auditoria, como no código).'),
          sl('Segredos lidos em execução', 'Segredo (senha do banco, chave de API) não é configuração comum: não pode estar no repositório, na imagem, no arquivo de variáveis nem em registros (veja «Segredos e cofres»). Padrão: a infraestrutura dá à aplicação uma identidade de privilégio mínimo; ao iniciar (ou periodicamente), a aplicação lê o segredo do cofre, ou o orquestrador o injeta como variável apenas naquele processo. Depois: nunca imprimir o valor, mascarar em logs, e suportar a troca (rotação) do segredo sem reconstruir nada. Entregar o segredo por variável de ambiente é aceitável quando vem do cofre da plataforma, mas lembre que ele fica visível a quem tem acesso ao processo.'),
          sl('Validar a configuração ao iniciar', 'Falhe cedo e com mensagem clara: ao iniciar, a aplicação confere se todas as variáveis obrigatórias existem, se os tipos estão certos (a porta é um número entre 1 e 65535) e se os valores são permitidos (o modo é um dos aceitos). Se algo estiver errado, ela NÃO sobe e diz qual variável falhou, sem imprimir segredos. Isso evita o pior cenário: a aplicação subir "meio configurada", usar um padrão perigoso ou falhar só horas depois, na primeira vez que usa o banco. Combine com a validação do pipeline: o mesmo esquema pode ser verificado antes da implantação.'),
          sl('Simulação: carregar e validar a configuração', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O programa define variáveis de ambiente fictícias (o valor do segredo é um marcador), carrega() converte tipos, valida e junta os erros; se houver erro, encerra com uma mensagem. mostrar() esconde a senha. Na segunda chamada a porta é inválida e a senha foi removida: o início falha. A saída foi obtida de verdade.', `import os

# Ambiente ficticio: em producao estes valores vem do orquestrador e do cofre
os.environ.update({
    "APP_PORTA": "8080",
    "APP_MODO": "producao",
    "APP_NOVO_CHECKOUT": "false",
    "APP_BANCO_SENHA": "<SEGREDO>",
})

def carregar():
    erros = []
    cfg = {}
    try:
        cfg["porta"] = int(os.environ["APP_PORTA"])
        if not 1 <= cfg["porta"] <= 65535:
            erros.append("APP_PORTA fora de 1-65535")
    except (KeyError, ValueError):
        erros.append("APP_PORTA ausente ou nao numerica")
    cfg["modo"] = os.environ.get("APP_MODO", "")
    if cfg["modo"] not in ("desenvolvimento", "producao"):
        erros.append("APP_MODO invalido")
    cfg["novo_checkout"] = os.environ.get("APP_NOVO_CHECKOUT", "false").lower() == "true"
    senha = os.environ.get("APP_BANCO_SENHA")
    if not senha:
        erros.append("APP_BANCO_SENHA ausente (deve vir do cofre)")
    cfg["banco_senha"] = senha
    if erros:
        raise SystemExit("configuracao invalida: " + "; ".join(erros))
    return cfg

def mostrar(cfg):
    return {k: ("***" if "senha" in k else v) for k, v in cfg.items()}

print("config valida:", mostrar(carregar()))
os.environ["APP_PORTA"] = "abc"
del os.environ["APP_BANCO_SENHA"]
try:
    carregar()
except SystemExit as e:
    print("FALHA AO INICIAR:", e)

# --- saida real (executado) ---
# config valida: {'porta': 8080, 'modo': 'producao', 'novo_checkout': False, 'banco_senha': '***'}
# FALHA AO INICIAR: configuracao invalida: APP_PORTA ausente ou nao numerica; APP_BANCO_SENHA ausente (deve vir do cofre)`)
        ]
      },
      questions: [
        mc('q1', 'Uma equipe precisa mudar o endereço do banco de dados entre homologação e produção. Qual desenho segue a separação entre código e configuração?', [
          'Usar o mesmo artefato nos dois ambientes, com o endereço vindo da configuração de cada um.',
          'Manter duas versões do código, cada uma com o endereço escrito no fonte, e publicar a adequada.',
          'Reconstruir a imagem em produção toda vez que o endereço mudar.',
          'Gravar o endereço em um comentário e trocá-lo à mão.'
        ], 'O mesmo artefato com configuração por ambiente garante que o que foi testado é o que vai para produção. Duplicar código, reconstruir ou editar à mão fogem disso.'),
        mc('q2', 'Qual limitação das variáveis de ambiente deve ser lembrada?', [
          'Guardam apenas texto: números e booleanos precisam ser convertidos e validados.',
          'Só funcionam em uma linguagem de programação específica, escolhida pela plataforma de execução.',
          'Não podem ser definidas pela infraestrutura: só a pessoa dona da aplicação consegue alterá-las.',
          'Não aceitam valores diferentes entre ambientes distintos, pois o nome da variável é global.'
        ], 'Toda variável de ambiente chega como texto, e a conversão e a validação ficam por conta da aplicação. Funcionam em qualquer linguagem e podem ser definidas pela IaC por ambiente.'),
        mc('q3', 'Uma flag "novo checkout" foi criada há um ano e continua no código, ligada para todos. Qual é o problema e a prática correta?', [
          'Flags esquecidas viram caminhos mortos e dificultam o código; toda flag deve ter dono e data para ser removida.',
          'Nenhum: quanto mais flags, mais seguro o sistema fica.',
          'A flag deveria ser mantida desligada, pois flags ligadas são perigosas.',
          'O problema é só o nome, que deveria ser mais longo.'
        ], 'Flags temporárias precisam ser removidas depois da liberação total, senão acumulam código antigo. Mais flags não dão segurança, e o nome não é a questão.'),
        fill('q4', 'Complete: quando a configuração é inválida, a aplicação deve ___ cedo, com mensagem clara, em vez de subir meio configurada.', `# validacao ao iniciar:
# configuracao invalida -> a aplicacao deve ___ cedo
# e dizer qual variavel esta errada`, ['falhar'], 'Falhar cedo evita erros tardios e comportamentos perigosos; a mensagem aponta a variável, sem mostrar segredos.'),
        mc('q5', 'Qual é o jeito mais seguro de a aplicação obter a senha do banco?', [
          'Ler do cofre na execução, com a identidade de privilégio mínimo da aplicação.',
          'Ler de um arquivo .env versionado junto do código-fonte, que a equipe já revisa no pull request.',
          'Ler de uma constante escrita no código.',
          'Ler de uma variável escrita em texto no manifesto.'
        ], 'O cofre com identidade própria evita que o segredo more no repositório. Arquivo .env versionado, constante no código e texto no manifesto deixam o valor em lugares copiados e lidos por muita gente.'),
        mc('q6', 'A aplicação lê APP_PORTA="abc". O que o carregador deve fazer?', [
          'Recusar iniciar e dizer que APP_PORTA não é numérica, sem imprimir segredos.',
          'Usar a porta 0 em silêncio e seguir adiante, deixando a escolha do número para o sistema.',
          'Iniciar mesmo assim e só falhar quando alguém tentar conectar pela primeira vez.',
          'Apagar a variável e tomar emprestado o valor de outro ambiente que esteja configurado.'
        ], 'Um valor impossível deve interromper a inicialização com mensagem objetiva. Usar padrão em silêncio ou tomar emprestado outro ambiente escondem o erro e podem causar acidentes.'),
        mc('q7', 'Um valor de configuração aparece em três lugares: padrão do código, arquivo de configuração e variável de ambiente, com valores diferentes. O que define qual será usado?', [
          'A ordem de precedência combinada pela equipe, como ambiente sobre arquivo.',
          'A ordem alfabética dos nomes dos lugares onde o valor aparece, do início ao fim da lista.',
          'O valor que foi escrito primeiro no repositório, pela data do commit.',
          'O valor mais longo, porque ele tem mais informação.'
        ], 'É preciso definir e documentar a precedência; assim todos sabem qual valor vale. Ordem alfabética, data ou tamanho do valor não são critérios.'),
        fill('q8', 'Complete: mudar um valor de configuração para ligar ou desligar uma funcionalidade sem nova implantação de código é usar um sinalizador de ___.', `# feature ___: liga ou desliga uma funcionalidade
APP_NOVO_CHECKOUT=false`, ['funcionalidade', 'feature'], 'Sinalizador de funcionalidade (feature flag) liga ou desliga um comportamento por configuração, sem mudar o código implantado.')
      ]
    },
    {
      id: 'ici-41-identidade-do-pipeline-e-credenciais-temporarias',
      title: 'Identidade do pipeline e credenciais temporárias',
      goal: 'Dar ao pipeline um papel próprio, usar credenciais de curta duração, aplicar privilégio mínimo por ambiente e abandonar chaves fixas no CI.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quem é o pipeline?',
            'O pipeline é o programa que roda plano e apply por você. Para agir na nuvem ele precisa de uma identidade, e a pior escolha é usar a conta de uma pessoa ou uma chave fixa de administrador copiada para o CI. Por quê? Se a chave vazar (num log, numa cópia do repositório), quem a pegar tem poder total e por tempo indefinido; e não dá para saber, nos registros, se foi o pipeline ou a pessoa. A solução é dar ao pipeline um PAPEL próprio: uma identidade de máquina, com nome claro (como pipeline-prod) e permissões listadas, que aparece nos registros de auditoria como tal.'
          ),
          sl(
            'Credenciais temporárias',
            'Em vez de uma chave que vale para sempre, o pipeline recebe, a cada execução, uma credencial temporária: um token emitido para o papel, com validade curta (minutos). Ao expirar, ela para de funcionar sozinha. Se for copiada de um log, o estrago é limitado pela duração e pelo papel. Nada de chave fixa no CI: o que se configura é a relação de confiança (este pipeline, deste repositório e desta ramificação pode assumir aquele papel), e a ferramenta de cada provedor trata a emissão (conforme a documentação do provedor em uso). Isso também elimina a rotina de trocar chaves à mão.'
          ),
          sl(
            'Privilégio mínimo por ambiente',
            'Cada papel recebe só as ações de que precisa e só no ambiente em que atua. O pipeline de dev aplica em dev e não enxerga prod. O de prod aplica em prod, e idealmente só depois da aprovação do plano. A detecção de deriva usa um terceiro papel só de leitura. Assim, um erro de configuração ou um token vazado de dev não derruba produção. O erro comum é um papel único "administrador" para tudo, por comodidade: se esse papel for comprometido, o ambiente inteiro cai. Papéis com ações "*" por simplicidade repetem o mesmo erro com outro nome.'
          ),
          sl(
            'Emissão e expiração simuladas (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. relogio é um tempo simulado em segundos. PAPEIS define o ambiente e as ações de cada papel. emitir cria um token PLACEHOLDER com validade (ttl). permitido confere, nesta ordem: credencial existe, não expirou, o papel é do ambiente certo e a ação está no privilégio mínimo.',
            `import itertools

relogio = [0]
contador = itertools.count(1)
PAPEIS = {
    "pipeline-dev": {"ambiente": "dev", "acoes": {"ler", "aplicar"}},
    "pipeline-prod": {"ambiente": "prod", "acoes": {"ler", "aplicar"}},
    "deteccao": {"ambiente": "prod", "acoes": {"ler"}},
}
credenciais = {}

def emitir(papel, ttl):
    token = f"<TOKEN-{next(contador)}>"
    credenciais[token] = {"papel": papel, "expira": relogio[0] + ttl}
    return token

def permitido(token, ambiente, acao):
    c = credenciais.get(token)
    if c is None:
        return "negado: credencial desconhecida"
    if relogio[0] >= c["expira"]:
        return "negado: credencial expirada"
    papel = PAPEIS[c["papel"]]
    if papel["ambiente"] != ambiente:
        return "negado: papel de outro ambiente"
    if acao not in papel["acoes"]:
        return "negado: acao fora do privilegio minimo"
    return "permitido"

dev = emitir("pipeline-dev", ttl=900)
det = emitir("deteccao", ttl=900)
print(dev, "dev/aplicar  ->", permitido(dev, "dev", "aplicar"))
print(dev, "prod/aplicar ->", permitido(dev, "prod", "aplicar"))
print(det, "prod/ler     ->", permitido(det, "prod", "ler"))
print(det, "prod/aplicar ->", permitido(det, "prod", "aplicar"))
relogio[0] += 901
print("apos 901s:", dev, "dev/aplicar ->", permitido(dev, "dev", "aplicar"))

# Saída (executada de verdade):
# <TOKEN-1> dev/aplicar  -> permitido
# <TOKEN-1> prod/aplicar -> negado: papel de outro ambiente
# <TOKEN-2> prod/ler     -> permitido
# <TOKEN-2> prod/aplicar -> negado: acao fora do privilegio minimo
# apos 901s: <TOKEN-1> dev/aplicar -> negado: credencial expirada`
          ),
          sl(
            'Lendo o resultado',
            'O token de dev aplica em dev, mas é negado em prod: o escopo por ambiente funcionou. O token da detecção lê em prod e é negado ao tentar aplicar: privilégio mínimo. Depois que o relógio simulado avança 901 segundos, o token emitido com validade de 900 segundos expira e a mesma operação, antes permitida, passa a ser negada. É exatamente isso que limita o dano de um vazamento: a credencial morre sozinha. Nenhum valor real aparece: os tokens são placeholders, e jamais se escrevem tokens reais em código, em documentação ou em chat.'
          ),
          sl(
            'Resumo',
            'Pipeline com papel próprio, nome claro e auditável; credenciais temporárias emitidas por execução em vez de chaves fixas no CI; privilégio mínimo por ambiente, com papel de leitura para detecção de deriva; relação de confiança restrita ao repositório e ramificação certos; aplicação em produção só após aprovação. Ao revisar um pipeline, pergunte: quem é este papel, o que ele pode fazer, onde, por quanto tempo e quem aprova?'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que o pipeline deve ter um papel próprio em vez de usar a conta de uma pessoa?', 'd', [
          'Para poder aplicar nos vários ambientes com uma única identidade compartilhada, sem precisar manter vários papéis diferentes.',
          'Para evitar a necessidade de revisão por outra pessoa nos pull requests.',
          'Porque contas de pessoas não podem ser usadas por programas, por restrição técnica.',
          'Para que o que ele faz seja rastreável e limitado ao que o pipeline precisa, sem herdar os poderes de uma pessoa.'
        ], 'Papel próprio separa responsabilidades, permite auditoria e aplica privilégio mínimo. Identidade única para tudo amplia o risco, a revisão continua necessária e o impedimento técnico citado não é a razão.'),
        mcq('q2', 'O que é uma credencial temporária?', 'b', [
          'Uma credencial guardada só na memória do navegador até que a pessoa feche a janela.',
          'Uma credencial que expira sozinha.',
          'Uma credencial que vale para sempre, mas só pode ser usada uma vez por mês.',
          'Uma credencial de leitura que o pipeline copia no repositório e apaga depois de uma semana.'
        ], 'Credencial temporária tem validade curta e deixa de funcionar ao expirar, sem precisar de ninguém para revogá-la. As outras alternativas descrevem práticas que não limitam a duração nem o alcance.'),
        mcq('q3', 'O token do pipeline de dev apareceu num log. Por que credenciais de curta duração e papel por ambiente reduzem o dano?', 'd', [
          'Tokens de curta duração são impossíveis de copiar de um log.',
          'A expiração apaga o log onde o token apareceu.',
          'Depois de expirar, o token passa a valer só para leitura.',
          'O token deixa de funcionar quando expira e o papel de dev não tem permissão em prod, então a janela de abuso e o alcance são pequenos.'
        ], 'Duração curta limita o tempo de uso e o papel por ambiente limita o alcance. Não há impossibilidade de cópia, a expiração não altera logs e um token expirado não ganha permissões novas.'),
        fill('q4', 'Qual campo da simulação guarda o instante em que a credencial deixa de valer?', `if relogio[0] >= c["___"]:
    return "negado: credencial expirada"`, ['expira', 'expiracao'], 'O campo expira guarda o instante limite; quando o relógio o alcança, o acesso é negado.'),
        mcq('q5', 'Na simulação, um token é emitido no instante 0 com ttl igual a 900 e usado no instante 901. Qual o resultado?', 'b', [
          'Permitido, porque a expiração só é verificada no momento em que o token é emitido.',
          'Negado por expiração: o relógio já passou do limite de validade da credencial.',
          'Permitido, porque o papel continua com o privilégio de aplicar no ambiente dele.',
          'Negado por ambiente, porque o papel muda de ambiente depois de 900 segundos.'
        ], 'A checagem de expiração vem antes das outras e compara o relógio ao limite (901 não é menor que 900). Verificar só na emissão ou manter o privilégio anulariam a vantagem de credenciais de curta duração.'),
        mcq('q6', 'Qual desenho respeita o privilégio mínimo por ambiente?', 'd', [
          'Um único papel de administrador compartilhado pelos pipelines e pelos ambientes, para simplificar a manutenção das permissões.',
          'Um papel por pessoa do time, com permissão para aplicar em qualquer ambiente.',
          'Papéis separados por ambiente, mas com ações "*" liberadas por simplicidade.',
          'Um papel para dev com permissão só em dev e outro para prod, com a detecção de deriva usando um terceiro papel de leitura.'
        ], 'Cada papel com só o necessário e no ambiente certo limita o dano. Papel único, papéis por pessoa com alcance total ou ações "*" repetem o excesso de poder.'),
        mcq('q7', 'Qual prática substitui a chave de acesso fixa guardada no CI?', 'd', [
          'Uma chave fixa mais longa, guardada nas variáveis protegidas do CI e trocada uma vez por ano.',
          'A mesma chave fixa, copiada para o arquivo de variáveis de um repositório privado.',
          'Uma chave fixa por ambiente, compartilhada por mensagem entre as pessoas que fazem deploy.',
          'Credencial temporária emitida para o papel do pipeline a cada execução de plano e de apply.'
        ], 'A emissão por execução remove o segredo de longa duração do CI. Chaves fixas, mesmo trocadas anualmente ou copiadas para repositórios privados, continuam sendo segredos duradouros e propensos a vazar.'),
        fill('q8', 'Qual ação o papel de detecção de deriva deve ter, para respeitar o privilégio mínimo?', `"deteccao": {"ambiente": "prod", "acoes": {"___"}}`, ['ler', 'leitura'], 'A detecção só compara o declarado com o real, por isso basta a ação de leitura.')
      ]
    },
    {
      id: 'ici-42-multi-conta-e-landing-zones',
      title: 'Multi-conta e landing zones',
      goal: 'Separar contas por ambiente e equipe, criar uma base padrão com políticas, rede e identidade, aplicar guardrails e verificar contas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que várias contas',
            'Uma conta de nuvem é uma fronteira de isolamento: recursos, permissões, custos e registros ficam nela. Colocar tudo numa conta só significa que um erro em dev, uma credencial vazada ou um script mal feito alcança produção e os dados de todas as equipes. Separar contas por ambiente (dev, prod) e por equipe limita o RAIO DE IMPACTO de qualquer problema, facilita atribuir custos e simplifica dar a cada pessoa só o acesso de que precisa. Conta é um conceito de provedor de nuvem (veja o curso de Modelos de Nuvem); aqui o foco é como o código de infraestrutura cria e padroniza essas contas.'
          ),
          sl(
            'Landing zone: a base padrão',
            'Landing zone é a base padrão onde novas contas e cargas de trabalho nascem já configuradas: identidade (quem entra e com qual papel), rede (faixas de endereços, conectividade controlada), registros de auditoria ligados, políticas de segurança e etiquetas obrigatórias. Em vez de cada equipe montar a sua do zero (e esquecer algo), a landing zone é um conjunto de módulos mantidos por um time de plataforma e aplicados a cada conta nova. Ela é código: versionada, revisada e testada como qualquer outro módulo.'
          ),
          sl(
            'Guardrails',
            'Guardrail (mureta de proteção) é uma regra da base que impede ou detecta desvios, sem depender de cada equipe lembrar: só usar regiões permitidas, manter registros ligados, não criar rede pública por padrão, exigir etiquetas. Há dois estilos: preventivo (impede a ação) e detectivo (acusa depois). Quem pode alterar os guardrails? Um grupo pequeno responsável pela plataforma, por pull request revisado: se cada equipe pudesse mudá-los nas próprias contas, eles deixariam de proteger. Equipes ganham autonomia DENTRO dos limites, não sobre eles.'
          ),
          sl(
            'Estrutura de exemplo (ilustrativo, não executado aqui)',
            'O desenho abaixo é uma ilustração de como um repositório poderia organizar a base e as contas; os nomes são fictícios e a sintaxe de cada ferramenta real muda entre versões (consulte a documentação). O ponto é a separação: a base define o padrão, e cada conta é uma instância dele com seu próprio estado e seu próprio papel de pipeline.',
            `organizacao/
  base-plataforma/            # identidade, rede, politicas, registros
  contas/
    prod-pagamentos/          # producao da equipe 1 (estado e papel proprios)
    dev-time-1/               # desenvolvimento da equipe 1
    sandbox-time-2/           # experimentos da equipe 2

# regras da base (exemplo conceitual, nao executavel):
#   regioes permitidas: regiao-a, regiao-b
#   registros de auditoria: obrigatorios
#   rede publica por padrao: proibida`
          ),
          sl(
            'Verificador de contas (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. GUARDRAILS descreve a base. verificar compara cada conta com a base e devolve as violações. As contas são dicionários fictícios, e o programa sai com código 1 se alguma violar, como um pipeline faria.',
            `GUARDRAILS = {
    "regioes_permitidas": {"regiao-a", "regiao-b"},
    "logs_obrigatorios": True,
    "rede_publica_padrao": False,
}
contas = [
    {"nome": "prod-pagamentos", "regiao": "regiao-a", "logs": True, "rede_publica_padrao": False},
    {"nome": "dev-time-1", "regiao": "regiao-c", "logs": True, "rede_publica_padrao": False},
    {"nome": "sandbox-time-2", "regiao": "regiao-b", "logs": False, "rede_publica_padrao": True},
]

def verificar(conta):
    violacoes = []
    if conta["regiao"] not in GUARDRAILS["regioes_permitidas"]:
        violacoes.append("regiao fora da lista permitida")
    if GUARDRAILS["logs_obrigatorios"] and not conta["logs"]:
        violacoes.append("registros de auditoria desligados")
    if conta["rede_publica_padrao"] and not GUARDRAILS["rede_publica_padrao"]:
        violacoes.append("rede publica por padrao")
    return violacoes

total = 0
for conta in contas:
    v = verificar(conta)
    total += len(v)
    print(f"{conta['nome']:<16}", "OK" if not v else "; ".join(v))
raise SystemExit(1 if total else 0)

# Saída (executada de verdade; código de saída 1):
# prod-pagamentos  OK
# dev-time-1       regiao fora da lista permitida
# sandbox-time-2   registros de auditoria desligados; rede publica por padrao`
          ),
          sl(
            'Lendo o resultado e limites',
            'prod-pagamentos cumpre tudo. dev-time-1 está numa região fora da lista, e sandbox-time-2 acumula duas violações (registros desligados e rede pública por padrão). Repare que ser "só dev" ou "só sandbox" não isenta a conta dos guardrails: eles definem o mínimo para qualquer conta. O verificador é uma simulação: ferramentas reais aplicam esse tipo de regra por políticas da própria nuvem e por política como código no pipeline. Bom desenho: guardrails preventivos para o que é inegociável, detectivos para o resto, e um caminho claro e rápido para pedir exceções justificadas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o principal motivo de separar contas por ambiente e por equipe?', 'b', [
          'Facilitar o uso de uma só credencial administrativa para todas as contas.',
          'Limitar o alcance de erros e de credenciais comprometidas: um problema em dev ou em uma equipe não atinge produção nem os dados de outras equipes.',
          'Reduzir o número de recursos que a nuvem precisa criar no total.',
          'Dispensar políticas de acesso, já que cada conta é isolada por natureza.'
        ], 'A conta é uma fronteira de isolamento, o que reduz o raio de impacto. Credencial única amplia o risco, a quantidade de recursos não é o objetivo e o isolamento não substitui políticas de acesso.'),
        mcq('q2', 'O que é uma landing zone?', 'b', [
          'Um tipo de recurso de computação usado para hospedar aplicações com alta disponibilidade em várias regiões ao mesmo tempo.',
          'Uma base padrão de contas com políticas, rede e identidade já configuradas, onde novas cargas de trabalho nascem.',
          'Um relatório que lista todas as contas e o custo mensal de cada uma delas.',
          'Um módulo que substitui o arquivo de estado remoto quando há muitas contas.'
        ], 'Landing zone é a base padronizada, mantida como código, que evita que cada equipe monte tudo do zero. As alternativas descrevem recurso de computação, relatório de custo ou estado, que são outros assuntos.'),
        mcq('q3', 'O que é um guardrail em uma landing zone?', 'a', [
          'Uma regra que impede ou acusa desvios.',
          'Uma credencial de administrador que cada equipe usa para criar contas sem precisar de autorização.',
          'Um ambiente de testes que replica a produção com os mesmos dados dos clientes.',
          'Uma etiqueta opcional que a equipe coloca nos recursos quando quer facilitar buscas.'
        ], 'Guardrail é regra de proteção da base, preventiva ou detectiva, independente da memória de cada equipe. As alternativas descrevem credencial ampla, cópia de dados reais ou etiqueta opcional, que não são guardrails.'),
        fill('q4', 'Qual valor liga, na simulação, o guardrail de registros de auditoria obrigatórios?', `GUARDRAILS = {"regioes_permitidas": {"regiao-a", "regiao-b"},
              "logs_obrigatorios": ___}`, ['True'], 'Com logs_obrigatorios igual a True, toda conta precisa ter os registros de auditoria ligados.'),
        mcq('q5', 'No verificador, a conta dev-time-1 está na regiao-c, e as regiões permitidas são regiao-a e regiao-b. O que acontece?', 'c', [
          'Nada, porque contas de dev ficam fora dos guardrails de região.',
          'A conta é aprovada, pois os registros ligados compensam a região fora da lista.',
          'O verificador acusa violação de região, e a conta só passa depois de ser corrigida ou de a política ser revisada por quem a define.',
          'O verificador apaga a conta para impedir que outros a usem.'
        ], 'Os guardrails valem para qualquer conta, e a violação de região é independente das outras regras. O verificador apenas reporta, e compensação entre regras ou exclusão automática não fazem parte do modelo.'),
        mcq('q6', 'Por que existe o guardrail de registros de auditoria obrigatórios?', 'b', [
          'Para reduzir o custo de armazenamento nas contas de produção.',
          'Para garantir trilha de auditoria.',
          'Para impedir que o pipeline aplique mudanças fora do horário comercial.',
          'Para evitar que pessoas precisem de permissão de leitura nas contas.'
        ], 'Sem registros não há como saber quem fez o quê, então a base obriga a mantê-los ligados. A regra não trata custo, horário ou permissões de leitura.'),
        mcq('q7', 'Quem deve poder alterar os guardrails da base padrão?', 'c', [
          'Qualquer pessoa de qualquer equipe, para que a base evolua rapidamente e as mudanças não fiquem esperando a aprovação do time de plataforma.',
          'Ninguém, porque a base é definida uma vez e permanece fixa para sempre.',
          'Um grupo pequeno responsável pela plataforma, por pull request revisado, e não cada equipe nas próprias contas.',
          'Cada equipe nas suas contas, para não depender do time de plataforma.'
        ], 'Alteração controlada e revisada mantém a proteção; se cada equipe pudesse mudá-los, deixariam de proteger. Base imutável também não atende, pois a plataforma precisa evoluir.'),
        fill('q8', 'Qual chave de GUARDRAILS lista as regiões onde as contas podem existir?', `if conta["regiao"] not in GUARDRAILS["___"]:
    violacoes.append("regiao fora da lista permitida")`, ['regioes_permitidas'], 'A chave regioes_permitidas guarda o conjunto de regiões aceitas pela base.')
      ]
    },
    {
      id: 'ici-43-modulos-de-rede-e-faixas-cidr',
      title: 'Módulos de rede e faixas CIDR',
      goal: 'Planejar faixas de endereços sem sobreposição, sub-redes por zona, públicas e privadas, e regras de rede mínimas, usando o módulo ipaddress.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Faixas de endereços e a notação CIDR',
            'Toda rede tem uma faixa de endereços IP. A notação CIDR escreve a faixa como endereço/prefixo: 10.20.0.0/16 significa que os primeiros 16 dos 32 bits são fixos e o resto varia. Quanto MAIOR o prefixo, MENOR a faixa: um /16 tem 65536 endereços, um /24 tem 256. Os endereços de faixas privadas (como 10.x.x.x) só valem dentro de redes internas e não são roteados na internet. Para detalhes de endereçamento, veja o curso de Redes; aqui o foco é planejar as faixas no código do módulo de rede. Alguns endereços de cada sub-rede podem ser reservados pelo provedor: confira a documentação.'
          ),
          sl(
            'Sem sobreposição, e por quê planejar antes',
            'Duas redes com faixas que se sobrepõem têm endereços iguais nos dois lados: se você tentar conectá-las, o tráfego não sabe para onde ir. Por exemplo, 10.20.0.0/16 e 10.20.128.0/17 se sobrepõem, porque a segunda está dentro da primeira. Como mudar a faixa de uma rede em uso costuma exigir recriar recursos, o plano de endereçamento precisa ser decidido ANTES, para todos os ambientes (dev, prod, outras contas), e registrado em um lugar central. O módulo de rede recebe a faixa como variável e valida que ela não conflita com as outras.'
          ),
          sl(
            'Sub-redes por zona, públicas e privadas',
            'Dentro da rede, você a fatia em sub-redes. Cada região da nuvem tem zonas de disponibilidade: locais independentes, de modo que a falha de uma não derruba as outras. Distribuir sub-redes em zonas diferentes mantém a aplicação no ar se uma zona cair. Também se separam sub-redes públicas (com rota para a internet, para balanceadores e porta de entrada) e privadas (sem acesso direto da internet, para aplicações e principalmente bancos de dados). Regra de ouro: só vai para a pública o que PRECISA ser acessível de fora.'
          ),
          sl(
            'Regras mínimas de rede',
            'Uma regra de rede diz quem (origem) pode falar com quem (destino) em qual porta. O banco só precisa receber conexões na sua porta, vindas das sub-redes da aplicação: nunca de 0.0.0.0/0 (qualquer endereço). Libere o mínimo necessário e use faixas específicas, não "tudo liberado dentro da empresa". Ao criar um módulo de rede, essas regras mínimas devem ser o padrão, e abrir mais deve exigir uma decisão explícita e revisada.'
          ),
          sl(
            'Planejando com ipaddress (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. O módulo ipaddress da biblioteca padrão faz as contas de CIDR. subnets fatia a faixa em /24. overlaps diz se duas faixas se sobrepõem; subnet_of confere se uma está dentro da outra; o operador in testa se um endereço pertence a uma faixa. Os endereços usados são exemplos: faixas privadas 10.x e o endereço de documentação 192.0.2.10.',
            `import ipaddress

vpc = ipaddress.ip_network("10.20.0.0/16")
zonas = ["zona-a", "zona-b", "zona-c"]
subredes = list(vpc.subnets(new_prefix=24))

plano = {}
for i, zona in enumerate(zonas):
    plano[("publica", zona)] = subredes[i]
    plano[("privada", zona)] = subredes[10 + i]

for (tipo, zona), rede in plano.items():
    print(f"{tipo:<8} {zona}  {rede}  enderecos: {rede.num_addresses}")

redes = list(plano.values())
sem_sobreposicao = all(not a.overlaps(b) for k, a in enumerate(redes) for b in redes[k + 1:])
print("sub-redes sem sobreposicao entre si?", sem_sobreposicao)
print("todas dentro da VPC?", all(r.subnet_of(vpc) for r in redes))

outra = ipaddress.ip_network("10.20.128.0/17")
dev = ipaddress.ip_network("10.30.0.0/16")
print("10.20.0.0/16 sobrepoe 10.20.128.0/17?", vpc.overlaps(outra))
print("10.20.0.0/16 sobrepoe 10.30.0.0/16?", vpc.overlaps(dev))

origem_liberada = plano[("privada", "zona-a")]
for ip in ("10.20.10.7", "192.0.2.10"):
    print(ip, "acessa o banco (porta 5432)?", ipaddress.ip_address(ip) in origem_liberada)

# Saída (executada de verdade):
# publica  zona-a  10.20.0.0/24  enderecos: 256
# privada  zona-a  10.20.10.0/24  enderecos: 256
# publica  zona-b  10.20.1.0/24  enderecos: 256
# privada  zona-b  10.20.11.0/24  enderecos: 256
# publica  zona-c  10.20.2.0/24  enderecos: 256
# privada  zona-c  10.20.12.0/24  enderecos: 256
# sub-redes sem sobreposicao entre si? True
# todas dentro da VPC? True
# 10.20.0.0/16 sobrepoe 10.20.128.0/17? True
# 10.20.0.0/16 sobrepoe 10.30.0.0/16? False
# 10.20.10.7 acessa o banco (porta 5432)? True
# 192.0.2.10 acessa o banco (porta 5432)? False`
          ),
          sl(
            'Lendo o resultado',
            'A /16 foi fatiada em /24 de 256 endereços; as públicas ficaram nas primeiras faixas e as privadas mais adiante, uma de cada tipo por zona, sem sobreposição e todas dentro da rede. Os dois testes de sobreposição mostram o problema (a /17 está dentro da /16) e o caso saudável (10.30.0.0/16 é outra faixa, adequada para outro ambiente). A regra do banco libera só a sub-rede privada da zona-a: 10.20.10.7 está dentro e passa; 192.0.2.10, de fora, não. É o princípio do menor acesso expresso em código.'
          ),
          sl(
            'Resumo',
            'Planeje faixas CIDR de todos os ambientes antes de criar redes e valide a ausência de sobreposição no código; distribua sub-redes por zona; mantenha o que não precisa de internet em sub-redes privadas; escreva regras de rede com origem e porta mínimas. Na prática com ferramentas reais, a sintaxe do módulo de rede varia (conforme a documentação da ferramenta na versão em uso), mas essas validações são as mesmas.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Dois ambientes usam as faixas 10.20.0.0/16 e 10.20.128.0/17. Por que isso é um problema para conectá-los?', 'a', [
          'As faixas se sobrepõem: o mesmo endereço existiria nos dois lados e o tráfego não saberia para onde ir.',
          'Faixas privadas não podem ser conectadas entre si, mesmo quando são diferentes entre elas, pois só endereços públicos permitem esse tipo de ligação.',
          'O prefixo /17 é pequeno demais para sustentar qualquer carga de trabalho em produção.',
          'Dois ambientes só podem se conectar quando usam exatamente a mesma faixa de endereços.'
        ], 'A segunda faixa está dentro da primeira, então há endereços duplicados. Faixas privadas diferentes podem se conectar, o tamanho da /17 não é o problema e usar a mesma faixa agravaria a sobreposição.'),
        mcq('q2', 'Por que distribuir as sub-redes por zonas de disponibilidade?', 'c', [
          'Para reduzir o número de endereços usados pela rede inteira.',
          'Para que todo o tráfego seja obrigado a passar por uma única zona.',
          'Para que a falha de uma zona não derrube todas as cargas, já que existem sub-redes equivalentes nas outras zonas.',
          'Porque a nuvem exige que cada sub-rede leve o nome da zona dentro do endereço IP, e isso só é possível com uma sub-rede por zona.'
        ], 'Zonas são locais independentes, então espalhar sub-redes mantém o serviço no ar se uma cair. As outras alternativas inventam economia de endereços, tráfego único ou exigências de nome que não existem.'),
        mcq('q3', 'Em qual tipo de sub-rede deve ficar o banco de dados?', 'c', [
          'Em uma pública, para que as pessoas de fora possam consultar os dados diretamente quando precisarem.',
          'Em qualquer uma, pois a regra de rede é a única proteção necessária para o banco.',
          'Em uma privada, sem acesso direto da internet.',
          'Na pública, mas com a porta aberta para qualquer endereço para facilitar os testes de conexão.'
        ], 'Dados ficam em sub-rede privada e só a aplicação os alcança. Pública, qualquer uma ou porta aberta a todos ampliam a exposição sem necessidade.'),
        fill('q4', 'Para fatiar a rede /16 em sub-redes de 256 endereços, qual prefixo se usa em new_prefix?', `subredes = list(vpc.subnets(new_prefix=___))`, ['24'], 'Um /24 deixa 8 bits livres, o que dá 256 endereços; é o tamanho de sub-rede usado na simulação.'),
        mcq('q5', 'Na simulação, o cliente 10.20.10.7 e o cliente 192.0.2.10 tentam acessar o banco, cuja regra libera só a sub-rede 10.20.10.0/24. Qual é o resultado?', 'd', [
          'Os dois são permitidos, porque a regra verifica só se a porta é a 5432.',
          'Os dois são negados, porque endereços de sub-rede privada não podem acessar bancos de dados, seja qual for o uso.',
          'O segundo é permitido, porque endereços de documentação têm prioridade nas regras de rede.',
          'O primeiro é permitido e o segundo não, porque só o primeiro está dentro da faixa liberada.'
        ], 'A regra liga origem e porta: só quem está na faixa liberada passa. Verificar apenas a porta, proibir endereços privados ou dar prioridade a endereços de documentação não correspondem ao que a regra faz.'),
        mcq('q6', 'Qual regra de rede segue o mínimo necessário para um banco na porta 5432?', 'd', [
          'Porta 5432 a partir de 0.0.0.0/0, para que qualquer ferramenta se conecte sem precisar de ajuste.',
          'Todas as portas liberadas dentro da rede, para evitar chamados ao time de infraestrutura.',
          'Porta 5432 liberada para toda a faixa 10.0.0.0/8, que cobre todas as redes internas da empresa.',
          'Porta 5432 só a partir das sub-redes da aplicação.'
        ], 'Origem restrita às sub-redes da aplicação e uma porta só é o menor acesso. Abrir para qualquer endereço, liberar todas as portas ou uma faixa enorme aumentam a superfície sem necessidade.'),
        mcq('q7', 'Por que planejar as faixas CIDR de todos os ambientes antes de criar as redes?', 'c', [
          'Porque as faixas definem o nome do ambiente que aparece nos registros de auditoria.',
          'Porque a ferramenta de IaC só permite escolher faixas uma vez por conta, em ordem alfabética.',
          'Porque trocar a faixa de uma rede em uso costuma exigir recriar recursos, e faixas sobrepostas impedem conectar os ambientes depois.',
          'Porque o módulo de rede se recusa a executar quando existe mais de uma faixa cadastrada.'
        ], 'Mudar a faixa depois é caro e conflitos impedem ligações entre ambientes. As outras alternativas atribuem às faixas funções ou restrições inexistentes.'),
        fill('q8', 'Qual método de ip_network informa se duas faixas se sobrepõem?', `if rede_a.___(rede_b):
    print("conflito de faixas")`, ['overlaps'], 'O método overlaps devolve verdadeiro quando as duas faixas compartilham ao menos um endereço.')
      ]
    },
    {
      id: 'ici-55-dns-certificados-e-tls-como-codigo',
      title: 'DNS, certificados e TLS como código',
      goal: 'Declarar DNS e TTL em código, automatizar emissão e renovação de certificados e evitar incidentes por expiração e vazamento de chaves.',
      xp: 20,
      intro: {
        slides: [
          sl('DNS como código', 'O DNS traduz nomes (www.example.com) em endereços (203.0.113.10). Um REGISTRO DNS tem nome, tipo (A aponta para um endereço IPv4, CNAME aponta para outro nome, TXT guarda texto), valor e TTL. O TTL (tempo de vida, em segundos) diz por quanto tempo os resolvedores guardam a resposta em cache. Escrever registros em código dá histórico, revisão e recuperação rápida; um erro em um registro derruba o acesso ao serviço inteiro. Antes de uma migração planejada, reduza o TTL com antecedência (por exemplo de um dia para cinco minutos) para a mudança se espalhar rápido, e aumente depois para reduzir consultas. Para o funcionamento do DNS, veja o curso de Redes. O HCL de exemplo é ILUSTRATIVO e a sintaxe deve ser conferida na documentação da ferramenta.', `# ilustrativo, nao executado aqui
recurso_dns "www" {
  nome  = "www.example.com"
  tipo  = "A"
  valor = "203.0.113.10"
  ttl   = 300
}`),
          sl('Certificados TLS', 'O TLS é o protocolo que cifra a conexão (o cadeado do navegador). Um CERTIFICADO prova que a chave pública pertence àquele nome de domínio, assinado por uma autoridade certificadora em que os clientes confiam, e tem data de VALIDADE. Existe a chave PRIVADA (secreta, fica só no servidor ou em um serviço de chaves) e a pública (vai no certificado). Quem tem a chave privada pode se passar pelo seu serviço: por isso ela nunca vai para o repositório, para a imagem ou para o chat, e, se vazou, o certificado precisa ser revogado e substituído. Como a IaC trata o certificado: declara que ele deve existir para tais nomes e onde é usado; a emissão e a chave ficam com um serviço ou cofre.'),
          sl('Emissão e renovação automáticas', 'Certificados expiram de propósito, para limitar os danos de um vazamento. Renovar à mão significa lembrar de uma data que ninguém anotou. Por isso se automatiza: um serviço ou ferramenta (conforme a documentação da sua plataforma) comprova o controle do domínio, emite o certificado e o renova antes de vencer, instalando-o sem intervenção. A IaC declara a política (nomes, onde instalar, antecedência da renovação); um pipeline ou serviço faz o resto. Automatize também a VERIFICAÇÃO: um monitor que confere a data de validade do que está de fato em uso e avisa com folga, porque a renovação automática também pode falhar (domínio mudou, permissão removida).'),
          sl('Expiração como causa de incidente', 'Um dos incidentes mais comuns e mais evitáveis: o certificado vence e navegadores e programas passam a recusar a conexão, derrubando o serviço, muitas vezes de madrugada. Causas típicas: renovação manual esquecida, certificado esquecido em um serviço pouco visto, renovação automática que parou de funcionar sem alerta, ou o certificado novo emitido mas não instalado. Defesas: inventário em código de todos os certificados, renovação automática, alertas em prazos escalonados (por exemplo, 30 e 14 dias antes), dono por certificado e um roteiro de renovação de emergência testado. Teste o que acontece com a data fictícia depois do vencimento, em ambiente de teste.'),
          sl('Chaves privadas: nunca no repositório', 'Chave privada no repositório é um segredo vazado, como qualquer senha: o histórico do Git guarda tudo, mesmo depois de apagar o arquivo (veja «Segredos e cofres»). Correções: gerar e guardar a chave em um serviço de chaves ou cofre, gerar a chave dentro de quem a usa, manter no .gitignore os arquivos de chave e rodar uma varredura de segredos no pipeline (conforme visto em «Escaneamento de segurança estático»). Controle quem pode ler a chave e registre o acesso. Se vazou: revogue, emita outra e troque a chave também onde foi usada.'),
          sl('Simulação: verificação de validade com datas fictícias', 'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. HOJE é uma data fixa e fictícia, para a saída ser repetível. Para cada certificado de um inventário fictício, calcula-se quantos dias faltam e se classifica: EXPIRADO (negativo), CRITICO (até 14 dias), RENOVAR (até 30 dias) ou ok. Depois, mostra-se quanto tempo um TTL grande demora para a mudança se espalhar. A saída foi obtida de verdade.', `from datetime import date

HOJE = date(2030, 1, 10)   # data ficticia
CERTIFICADOS = [
    ("www.example.com", date(2030, 4, 1)),
    ("api.example.com", date(2030, 1, 25)),
    ("antigo.example.com", date(2030, 1, 5)),
]
REGISTROS = [("www.example.com", "A", "203.0.113.10", 300), ("api.example.com", "A", "203.0.113.11", 86400)]

def estado(dias):
    if dias < 0:
        return "EXPIRADO"
    if dias <= 14:
        return "CRITICO"
    if dias <= 30:
        return "RENOVAR"
    return "ok"

for nome, validade in CERTIFICADOS:
    dias = (validade - HOJE).days
    print(f"{nome}: {dias:4d} dias -> {estado(dias)}")

print()
for nome, tipo, valor, ttl in REGISTROS:
    print(f"{nome} {tipo} {valor} TTL={ttl}s (~{ttl/3600:.1f} h para a mudanca se espalhar)")

# --- saida real (executado) ---
# www.example.com:   81 dias -> ok
# api.example.com:   15 dias -> RENOVAR
# antigo.example.com:   -5 dias -> EXPIRADO
# 
# www.example.com A 203.0.113.10 TTL=300s (~0.1 h para a mudanca se espalhar)
# api.example.com A 203.0.113.11 TTL=86400s (~24.0 h para a mudanca se espalhar)`)
        ]
      },
      questions: [
        mc('q1', 'O que é o TTL de um registro DNS?', [
          'O tempo, em segundos, durante o qual os resolvedores guardam a resposta em cache.',
          'A quantidade de servidores que respondem pelo nome, medida pela resolução dos registros.',
          'O prazo de validade do certificado do site.',
          'A velocidade da conexão entre cliente e servidor.'
        ], 'O TTL controla o cache da resposta DNS, o que afeta quão rápido uma mudança se espalha. Não conta servidores nem é a validade do certificado nem a velocidade da conexão.'),
        mc('q2', 'Uma equipe vai trocar o endereço de um serviço amanhã de manhã e o registro tem TTL de 86400 segundos (um dia). Qual preparação faz sentido?', [
          'Reduzir o TTL com antecedência e aumentá-lo de novo depois da troca.',
          'Aumentar o TTL para o máximo no momento da troca, para todos verem o endereço novo.',
          'Apagar o registro e esperar que os usuários digitem o IP.',
          'Trocar o endereço sem mudar nada e esperar a atualização dos caches em poucos minutos.'
        ], 'Com TTL grande, caches podem manter o endereço antigo por até um dia; reduzi-lo antes faz a mudança se espalhar rápido. TTL maior atrasa, apagar o registro derruba o acesso e o cache antigo não some em minutos.'),
        mc('q3', 'Por que o certificado TLS expira em uma data definida?', [
          'Para limitar o dano de uma chave vazada e forçar a renovação periódica.',
          'Porque o navegador precisa de tempo para baixar o certificado e verificar a assinatura.',
          'Porque a chave pública só dura alguns dias.',
          'Para o provedor cobrar uma nova taxa semanal.'
        ], 'A validade limitada reduz o tempo em que uma chave vazada serve para se passar pelo serviço. Os outros motivos são inventados ou falsos.'),
        fill('q4', 'Complete: a chave ___ do certificado é secreta e jamais deve ir para o repositório.', `# certificado = chave PUBLICA + identidade assinada
# chave ___ = secreta, so no servidor ou no cofre`, ['privada'], 'A chave privada permite se passar pelo serviço; fica em cofre ou serviço de chaves, nunca no Git.'),
        mc('q5', 'Um certificado de "www.example.com" foi renovado à mão todos os anos, mas a pessoa responsável saiu da empresa e ninguém renovou. O que acontece e o que evita isso?', [
          'O certificado expira e os clientes recusam a conexão; renovação automática, alertas e dono por certificado evitam o incidente.',
          'O site continua funcionando para sempre, pois o certificado só vale na emissão.',
          'Os navegadores renovam o certificado sozinhos, sem ação da equipe.',
          'O DNS passa a apontar para outro servidor, e o problema some.'
        ], 'Expirado, o certificado é rejeitado; automação e alertas com dono impedem que a renovação dependa de uma pessoa. Navegadores não renovam certificados de terceiros, e o DNS não se altera.'),
        mc('q6', 'Um monitor de validade usa estes avisos: 30 dias antes, "renovar"; 14 dias antes, "crítico". Um certificado vence em 20 dias. Qual é o estado?', [
          'Renovar: faltam menos de 30 dias e ainda mais de 14.',
          'Crítico, porque falta menos de um mês para o vencimento e já passou da hora de agir.',
          'Ok, porque ainda faltam mais de 10 dias antes do vencimento do certificado.',
          'Expirado, porque a data de validade já passou e os clientes recusam o certificado.'
        ], 'Faltando 20 dias o certificado está entre 30 e 14 dias: faixa "renovar". Crítico só ocorre com 14 dias ou menos, e expirado exige data passada.'),
        mc('q7', 'Alguém encontrou um arquivo de chave privada no histórico do repositório, apagado dois commits atrás. Qual é a resposta?', [
          'Tratar a chave como vazada: revogar o certificado, emitir um novo com chave nova e ajustar a varredura de segredos do pipeline.',
          'Nada, porque o arquivo já foi apagado do commit atual.',
          'Apagar o repositório local e continuar usando a mesma chave.',
          'Renomear o arquivo no próximo commit, para ficar menos visível.'
        ], 'O histórico do Git preserva o arquivo; a chave deve ser considerada exposta e substituída. Apagar do commit atual ou renomear não retira o conteúdo do histórico.'),
        fill('q8', 'Complete: com a data fictícia de hoje 2030-01-10 e um certificado válido até 2030-01-05, ele está ___.', `# hoje: 2030-01-10 | validade: 2030-01-05
# dias restantes: -5  ->  estado: ___`, ['expirado'], 'Com dias restantes negativos, a validade já passou: o certificado está expirado e os clientes recusarão a conexão.')
      ]
    },
    {
      id: 'ici-44-computacao-banco-e-armazenamento-seguros-por-padrao',
      title: 'Computação, banco e armazenamento seguros por padrão',
      goal: 'Criar módulos com padrões seguros (criptografia, backups, acesso privado, registros), ver um exemplo inseguro seguido da correção e auditá-los.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Seguro por padrão',
            'Um módulo é seguro por padrão quando quem o usa SEM informar nada já recebe a configuração protegida: criptografia ligada, acesso privado, backup ativo e registros ligados. Abrir mão de uma proteção exige uma escolha explícita (um parâmetro com nome claro), visível no pull request. Isso importa porque o caminho de menor esforço é o que a maioria dos usuários segue: se o padrão é inseguro, a infraestrutura nasce vulnerável; se o padrão é seguro, o erro precisa de esforço. É a ideia de privilégio mínimo e de defesa em profundidade aplicada ao desenho dos módulos.'
          ),
          sl(
            'Os quatro padrões',
            'Criptografia: discos, bancos e armazenamento cifrados em repouso (e dados em trânsito por conexões cifradas); as chaves ficam no serviço de chaves, nunca no código. Acesso privado: o recurso não é acessível diretamente da internet; só a aplicação o alcança, por sub-redes privadas e regras mínimas. Backups: cópias periódicas com retenção definida, para recuperar dados após falha ou exclusão (backup não substitui criptografia, e criptografia não substitui backup). Registros: logs de acesso e de auditoria ligados, para saber quem fez o quê.'
          ),
          sl(
            'Exemplo inseguro e a correção',
            'Primeiro o ERRO: um banco declarado com acesso público, sem criptografia, sem backup e sem registros. Parece funcionar e é o que resulta de copiar um exemplo "rápido" da internet. O perigo: qualquer pessoa na internet pode tentar alcançá-lo, os dados ficam legíveis em disco e, se algo for apagado, não há como recuperar. A CORREÇÃO é o módulo com padrões seguros: privado, cifrado, backup por sete dias e registros ligados. A equipe só precisa informar o que é específico (nome, tamanho); o resto vem seguro. Alterar um padrão (por exemplo, mais dias de backup) é permitido; reduzir a proteção deve acusar no auditor.'
          ),
          sl(
            'Módulo seguro e auditor (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. PADRAO_BANCO tem os padrões seguros; modulo_banco aplica o padrão e deixa a pessoa sobrescrever parâmetros. auditar lista os achados de uma configuração. Compare o dicionário inseguro, o módulo sem parâmetros, um ajuste inofensivo (mais dias de backup) e um ajuste perigoso (acesso público).',
            `PADRAO_BANCO = {"publico": False, "cifrado": True, "backup_dias": 7, "logs": True}

def modulo_banco(**opcoes):
    config = dict(PADRAO_BANCO)
    config.update(opcoes)
    return config

def auditar(config):
    achados = []
    if config["publico"]:
        achados.append("acesso publico")
    if not config["cifrado"]:
        achados.append("sem criptografia")
    if config["backup_dias"] < 1:
        achados.append("sem backup")
    if not config["logs"]:
        achados.append("registros desligados")
    return achados

inseguro = {"publico": True, "cifrado": False, "backup_dias": 0, "logs": False}
print("inseguro          :", auditar(inseguro))
print("modulo sem opcoes :", auditar(modulo_banco()), modulo_banco())
print("backup_dias=30    :", auditar(modulo_banco(backup_dias=30)))
print("publico=True      :", auditar(modulo_banco(publico=True)))

# Saída (executada de verdade):
# inseguro          : ['acesso publico', 'sem criptografia', 'sem backup', 'registros desligados']
# modulo sem opcoes : [] {'publico': False, 'cifrado': True, 'backup_dias': 7, 'logs': True}
# backup_dias=30    : []
# publico=True      : ['acesso publico']`
          ),
          sl(
            'Lendo o resultado',
            'O dicionário inseguro acumula quatro achados. O módulo sem opções não tem nenhum, e a configuração resultante mostra os padrões seguros. Aumentar o backup para 30 dias continua sem achados: o módulo permite personalização segura. Já publico=True faz o auditor acusar acesso público, mesmo vindo de um módulo "seguro": o padrão protege quem não mexe, e o auditor protege contra quem mexe. As duas camadas se complementam. Em módulos reais, parâmetros de risco costumam ter nome explícito e documentação do porquê (veja mais adiante no curso a lição sobre documentação de módulos).'
          ),
          sl(
            'Resumo e cuidados',
            'Padrões seguros no módulo, auditor no pipeline, exceções justificadas e revisadas. Proteja também os dados dos testes: nunca use dados pessoais reais em ambientes de desenvolvimento, e cifre os backups tanto quanto os dados originais. Ative proteção contra exclusão em recursos críticos (conforme a documentação da ferramenta). Lembre que os padrões descritos são conceitos: o nome dos parâmetros e o que o provedor oferece variam, e você deve conferir a documentação da ferramenta e do provedor.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa um módulo ser seguro por padrão?', 'c', [
          'Que o módulo bloqueia qualquer alteração de parâmetros feita pelas equipes que o usam.',
          'Que o módulo só funciona depois que o time ativa manualmente cada proteção antes do plano.',
          'Quem o usa sem mudar nada já recebe criptografia, backup, acesso privado e registros ligados; abrir mão disso exige uma escolha explícita e revisada.',
          'Que o módulo é testado uma única vez, no momento em que é publicado.'
        ], 'Padrão seguro significa que o caminho mais simples já é protegido, e reduzir proteção exige decisão visível. Bloquear parâmetros, exigir ativação manual ou testar uma vez não descrevem isso.'),
        mcq('q2', 'Qual deve ser o padrão de acesso a um banco criado pelo módulo?', 'd', [
          'Público, com senha forte, para facilitar a conexão de ferramentas externas vindas de qualquer rede.',
          'Público só em dev, para que o time se lembre de fechá-lo antes de ir para produção.',
          'Indefinido no módulo, deixando cada projeto escolher o valor ao criar o banco.',
          'Privado, sem exposição à internet.'
        ], 'O padrão deve proteger quem não pensa no assunto: privado. Senha forte não substitui isolamento, exposição em dev vira hábito e padrão indefinido devolve o risco a cada projeto.'),
        mcq('q3', 'Um módulo seguro foi chamado com publico=True. Qual é a reação adequada?', 'c', [
          'Aceitar o parâmetro, pois quem chama o módulo sabe o que faz e não precisa de revisão.',
          'Voltar o módulo para uma versão sem padrões seguros, para o parâmetro funcionar sem acusações.',
          'O auditor deve acusar, e a equipe corrige ou registra uma exceção justificada, aprovada por outra pessoa.',
          'Remover o parâmetro publico do módulo para que esse valor não possa ser alterado em situação alguma.'
        ], 'O auditor é a segunda camada: acusa o desvio e a exceção é revisada. Aceitar sem revisão, enfraquecer o módulo ou remover parâmetros de forma radical ignora casos legítimos e a rastreabilidade.'),
        fill('q4', 'Qual valor padrão do parâmetro cifrado torna o módulo seguro?', `PADRAO_BANCO = {"publico": False, "cifrado": ___, "backup_dias": 7, "logs": True}`, ['True'], 'Com cifrado igual a True, o banco nasce criptografado em repouso, que é o padrão seguro.'),
        mcq('q5', 'Qual é a função do backup ligado por padrão no banco?', 'd', [
          'Reduzir o tempo de aplicação do plano do módulo nas execuções seguintes do pipeline.',
          'Substituir a criptografia, já que a cópia protege contra qualquer acesso indevido aos dados.',
          'Impedir que o banco seja apagado por engano pelo pipeline em qualquer circunstância.',
          'Recuperar os dados do banco depois de uma falha, de um erro ou de uma exclusão acidental.'
        ], 'Backup permite restaurar dados perdidos. Ele não acelera o plano, não substitui criptografia (são proteções diferentes) e não impede exclusão: para isso existe proteção contra exclusão.'),
        mcq('q6', 'Na simulação, modulo_banco(backup_dias=30) é auditado. Qual o resultado?', 'a', [
          'Sem achados: o ajuste só amplia o backup e mantém os demais padrões seguros do módulo.',
          'Acusa falta de criptografia, porque qualquer parâmetro informado desliga a cifra do módulo.',
          'Acusa acesso público, porque informar backup também abre o banco para a internet.',
          'O auditor falha, porque o módulo não aceita parâmetros informados pela equipe.'
        ], 'update altera só a chave informada; os outros padrões ficam. As alternativas supõem efeitos colaterais que o código não tem.'),
        mcq('q7', 'Ao corrigir o exemplo inseguro (público, sem cifra, sem backup e sem registros), qual conjunto de mudanças fecha os quatro achados?', 'b', [
          'Manter o acesso público e acrescentar uma senha forte e um comentário no código.',
          'Acesso privado, criptografia ligada, backup com retenção maior que zero e registros ligados.',
          'Ligar só a criptografia e manter os demais valores, pois ela resolve os quatro achados.',
          'Ligar registros e backup e deixar o banco público, pois o auditor aceita público quando há backup ligado e registros ativos.'
        ], 'Cada achado tem sua correção: privado, cifrado, backup e registros. Senha e comentário não fecham os achados, a criptografia sozinha não cobre os demais e público continua sendo achado.'),
        fill('q8', 'Abaixo de quantos dias de retenção o auditor considera que o banco está sem backup?', `if config["backup_dias"] < ___:
    achados.append("sem backup")`, ['1'], 'Retenção menor que 1 dia equivale a zero, ou seja, nenhum backup mantido.')
      ]
    },
    {
      id: 'ici-54-migracoes-de-banco-de-dados-como-codigo',
      title: 'Migrações de banco de dados como código',
      goal: 'Versionar mudanças de esquema, aplicá-las em ordem, reverter com cuidado, manter compatibilidade e proteger dados pessoais.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é uma migração e por que virar código', 'O ESQUEMA de um banco relacional é a estrutura: tabelas, colunas, tipos e restrições. Uma MIGRAÇÃO é uma mudança de esquema escrita como arquivo, com um número de versão (001, 002...): "criar a tabela usuarios", "adicionar a coluna apelido". Rodá-las em ordem leva um banco vazio ao esquema atual, em qualquer ambiente. Sem isso, as mudanças são feitas à mão e cada ambiente fica diferente (a mesma deriva da infraestrutura manual). O banco em si (o servidor) é criado pela IaC, como em «Computação, banco e armazenamento seguros por padrão»; o esquema dentro dele é gerenciado por migrações, geralmente por uma ferramenta própria da linguagem da aplicação (conforme a documentação).'),
          sl('Versionadas, ordenadas e registradas', 'Regras de ouro: 1) cada migração é um arquivo no Git, revisado por pull request; 2) o número define a ORDEM, e uma migração já aplicada em algum ambiente nunca é editada (se errou, crie uma nova); 3) o banco guarda uma tabela de controle com as versões já aplicadas, para saber o que falta; 4) aplicar duas vezes não deve repetir nada (a ferramenta pula as já aplicadas, como a idempotência de «Idempotência na prática»). Cada migração deve ser pequena e fazer uma coisa só, para ser fácil de revisar e, se necessário, de reverter.'),
          sl('Aplicar para frente, reverter com cuidado', 'O fluxo normal é para frente (up): aplicar o que falta. Uma migração pode ter também a REVERSÃO (down), que desfaz a mudança. Mas reverter nem sempre é possível: se a migração apagou uma coluna ou uma tabela, os dados se foram, e o "desfazer" só recria a estrutura vazia. Por isso, em produção, a estratégia mais segura costuma ser corrigir para frente com uma nova migração, e deixar o down para ambientes de desenvolvimento. Migrações destrutivas (apagar, renomear, reduzir tipo) pedem revisão extra e backup antes (mais adiante no curso há uma lição sobre backup e recuperação).'),
          sl('Compatibilidade durante a implantação', 'Na implantação existe um período em que a versão antiga e a nova do aplicativo funcionam ao mesmo tempo, ou em que o banco já mudou e o código ainda não. Se a migração renomear uma coluna, a versão antiga quebra. Padrão expandir e contrair: 1) EXPANDIR: adicionar a coluna nova (opcional, aceitando vazio), sem tirar a antiga; 2) implantar código que escreve nas duas e lê da nova; 3) copiar os dados antigos; 4) em uma implantação posterior, CONTRAIR: remover a coluna antiga, quando nenhuma versão a usa. Mais etapas, porém sem indisponibilidade. Em tabelas grandes, verifique o impacto no bloqueio da tabela e execute fora do pico (conforme a documentação do banco).'),
          sl('Dados pessoais, ambientes de teste e backup', 'Ambientes de desenvolvimento e teste devem usar dados FICTÍCIOS, gerados por script, e não uma cópia da produção (que traria dados pessoais para lugares com menos proteção; a LGPD, Lei 13.709/2018, em visão geral, pede minimização e segurança; isso não substitui orientação jurídica). Se for inevitável copiar dados reais, anonimize antes e restrinja o acesso. Antes de migrar em produção: faça backup, teste a migração em uma cópia anonimizada ou em um banco de teste com volume parecido, tenha o plano de volta escrito e execute com uma conta de migração própria, de privilégio limitado, e não com o administrador do banco.'),
          sl('Simulação: migrações em um banco em memória', 'Simulação com a biblioteca sqlite3 do Python, usando um banco EM MEMÓRIA que desaparece ao fim do programa (nada é gravado). MIGRACOES lista versão, descrição, comando para frente e comando de reversão. migrar() aplica as que faltam e registra cada versão em schema_migracoes; reverter() desfaz uma e a tira do registro. O dado inserido é fictício. Note que aplicar de novo não faz nada. A saída foi obtida de verdade; o conceito é o mesmo das ferramentas reais, que são bem mais completas.', `import sqlite3

MIGRACOES = [
    ("001", "criar usuarios",
     "CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)",
     "DROP TABLE usuarios"),
    ("002", "adicionar apelido (opcional)",
     "ALTER TABLE usuarios ADD COLUMN apelido TEXT",
     "ALTER TABLE usuarios DROP COLUMN apelido"),
    ("003", "criar pedidos",
     "CREATE TABLE pedidos (id INTEGER PRIMARY KEY, usuario_id INTEGER, total REAL)",
     "DROP TABLE pedidos"),
]

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE schema_migracoes (versao TEXT PRIMARY KEY)")

def aplicadas():
    return {r[0] for r in db.execute("SELECT versao FROM schema_migracoes")}

def migrar(ate=None):
    for versao, descricao, subir, _ in MIGRACOES:
        if versao in aplicadas() or (ate and versao > ate):
            continue
        db.execute(subir)
        db.execute("INSERT INTO schema_migracoes VALUES (?)", (versao,))
        print("aplicada", versao, descricao)

def reverter(versao):
    _, descricao, _, descer = next(m for m in MIGRACOES if m[0] == versao)
    db.execute(descer)
    db.execute("DELETE FROM schema_migracoes WHERE versao = ?", (versao,))
    print("revertida", versao, descricao)

migrar(ate="002")
db.execute("INSERT INTO usuarios (nome) VALUES ('Pessoa Ficticia A')")
print("aplicando o restante:")
migrar()
print("de novo (nada a fazer):")
migrar()
reverter("003")
print("versoes:", sorted(aplicadas()))
print("linhas:", db.execute("SELECT id, nome, apelido FROM usuarios").fetchall())

# --- saida real (executado) ---
# aplicada 001 criar usuarios
# aplicada 002 adicionar apelido (opcional)
# aplicando o restante:
# aplicada 003 criar pedidos
# de novo (nada a fazer):
# revertida 003 criar pedidos
# versoes: ['001', '002']
# linhas: [(1, 'Pessoa Ficticia A', None)]`)
        ]
      },
      questions: [
        mc('q1', 'Qual é a função da tabela de controle de migrações (como a schema_migracoes)?', [
          'Registrar quais versões já foram aplicadas, para saber o que ainda falta.',
          'Guardar uma cópia dos dados das outras tabelas, para o caso de uma migração falhar no meio.',
          'Armazenar as senhas das contas que executam as migrações.',
          'Definir o tamanho máximo de cada tabela.'
        ], 'A tabela de controle lista as versões aplicadas, permitindo pular as já feitas e aplicar só as novas. Não é backup, nem cofre de senhas, nem limite de tamanho.'),
        mc('q2', 'A migração 002 foi aplicada em produção, mas continha um erro no tipo de uma coluna. O que fazer?', [
          'Criar uma nova migração (003) que corrija o tipo, sem editar a 002.',
          'Editar o arquivo da 002 e esperar que a ferramenta a reaplique na próxima execução.',
          'Apagar a linha da 002 da tabela de controle e editar o arquivo para aplicar de novo.',
          'Trocar o número da 002 por 001 para que ela seja executada antes das demais.'
        ], 'Migrações já aplicadas são históricas: corrigir é criar outra. Editar ou mexer no registro faz ambientes divergirem, e trocar o número quebra a ordem.'),
        mc('q3', 'Uma migração apagou a coluna "telefone" e depois alguém roda a reversão (down). O que acontece com os valores que existiam?', [
          'A reversão recria a coluna vazia: os valores apagados não voltam sem um backup.',
          'Os valores voltam automaticamente, pois o banco guarda uma cópia de tudo o que foi apagado em uma tabela oculta.',
          'A reversão restaura os valores a partir da tabela de controle.',
          'Os valores voltam, mas só se a reversão for executada duas vezes.'
        ], 'O down desfaz a estrutura, mas dados destruídos só voltam por backup. Por isso migrações destrutivas exigem cuidado e backup antes. A tabela de controle só tem versões.'),
        fill('q4', 'Complete: em vez de renomear a coluna de uma vez, o padrão expandir e ___ adiciona a nova, copia os dados e só depois remove a antiga.', `# 1. expandir:  adicionar a coluna nova
# 2. copiar os dados
# 3. ___:  remover a coluna antiga depois`, ['contrair'], 'Expandir e contrair mantém a compatibilidade com a versão antiga do aplicativo durante a implantação; a remoção da coluna antiga vem por último.'),
        mc('q5', 'Uma equipe quer popular o banco de testes e tem uma cópia da produção com dados de clientes. Qual é a prática adequada?', [
          'Usar dados fictícios gerados por script; se forem reais, anonimizar antes e restringir o acesso.',
          'Usar a cópia da produção direto, porque assim o teste fica mais próximo da realidade do uso.',
          'Copiar a produção para a estação de cada pessoa, para testar sem depender da rede ou de ambientes compartilhados.',
          'Manter a cópia em um repositório privado.'
        ], 'Dados fictícios evitam levar dados pessoais a ambientes menos protegidos. Cópias diretas para estações ou repositórios aumentam a exposição.'),
        mc('q6', 'A versão antiga do aplicativo ainda lê a coluna "nome_completo" durante a implantação. Qual migração é segura nesse momento?', [
          'Adicionar a coluna "nome" opcional, mantendo "nome_completo" até a versão antiga sair do ar.',
          'Renomear "nome_completo" para "nome" na primeira migração, já que o código novo usará o nome novo.',
          'Apagar "nome_completo" e criar "nome" na mesma migração.',
          'Mudar o tipo de "nome_completo" para número, para economizar espaço.'
        ], 'Adicionar sem remover mantém a versão antiga funcionando. Renomear, apagar ou mudar o tipo quebram a leitura da versão antiga enquanto ela ainda está em uso.'),
        mc('q7', 'Antes de uma migração destrutiva em produção, o que fazer?', [
          'Fazer backup, testar em cópia anonimizada ou ambiente equivalente e ter por escrito o plano de volta.',
          'Executar direto no horário de maior uso, para pegar o problema rápido.',
          'Dar ao aplicativo a conta de administrador do banco, para que nada seja bloqueado.',
          'Aplicar nos dois ambientes ao mesmo tempo, sem a revisão de outra pessoa.'
        ], 'Backup, teste e plano de volta reduzem o risco de perda de dados. Horário de pico, privilégio de administrador e pular a revisão aumentam os riscos.'),
        fill('q8', 'Complete: o sentido normal de uma migração, aplicar o que falta, é para ___ (up); a reversão (down) é a exceção.', `# aplicar o que falta = sentido para ___ (up)
# desfazer = reversao (down), usada com cuidado`, ['frente'], 'O sentido normal é para frente (up): aplicar o que falta; a reversão (down) é a exceção, usada com cuidado.')
      ]
    },
    {
      id: 'ici-58-backup-e-recuperacao-como-codigo',
      title: 'Backup e recuperação como código',
      goal: 'Declarar políticas de backup e retenção, manter cópias fora da origem e imutáveis, testar restaurações e medir RPO e RTO.',
      xp: 20,
      intro: {
        slides: [
          sl('Backup só vale se a restauração funciona', 'BACKUP é uma cópia dos dados guardada para poder recuperá-los depois de um erro, falha ou ataque. Em «Ciclo de vida: proteção contra exclusão e backups» (nível iniciante) você viu a ideia; aqui o assunto é torná-la código. Backups configurados à mão sofrem os problemas de sempre: ninguém sabe a política, alguns recursos ficam de fora e ninguém descobre que a restauração não funciona até o dia do desastre. Em código, a política (o que copiar, de quanto em quanto tempo, por quanto tempo guardar, para onde) fica no Git, com revisão, e é aplicada igual a todos os recursos do tipo.', `# ilustrativo, nao executado aqui (formato inventado)
politica_backup "banco-principal" {
  frequencia_horas = 12
  retencao_diaria  = 7
  retencao_semanal = 4
  destino          = "conta-de-backup"   # outra conta
  imutavel         = true
  criptografia     = "chave-de-backup"   # chave propria
}`),
          sl('Retenção: quanto tempo guardar', 'RETENÇÃO é por quanto tempo cada cópia é mantida. Guardar tudo para sempre custa caro e, com dados pessoais, vai contra a ideia de guardar só o necessário pelo tempo necessário (LGPD, em visão geral; os prazos corretos dependem do caso, consulte orientação jurídica). Guardar pouco demais impede recuperar um erro descoberto tarde. Um esquema comum: várias cópias recentes (diárias) e poucas mais antigas (semanais, mensais); as demais são descartadas automaticamente. A política declara os números, e a automação apaga o que passou do prazo. Defina quem pode alterar a retenção, pois reduzi-la apaga cópias.'),
          sl('Cópias fora da origem, imutáveis e com acesso separado', 'Regra 3-2-1 como ideia geral: várias cópias, em mais de um tipo de armazenamento e pelo menos uma fora do local original. Em nuvem, isso inclui guardar as cópias em OUTRA CONTA (e, para desastres amplos, outra região): se alguém comprometer a conta de produção, não consegue apagar os backups. IMUTABILIDADE significa que, durante um prazo, a cópia não pode ser alterada nem apagada, nem por administradores; protege de ransomware e de exclusões acidentais. CRIPTOGRAFIA: as cópias são cifradas, e a chave fica separada e com acesso mais restrito. Acesso separado: quem faz o backup não é quem o restaura nem quem o apaga; privilégio mínimo para cada papel, com registro de auditoria. Atenção: se a chave se perde, a cópia cifrada também.'),
          sl('Testar a restauração automaticamente', 'Um backup que nunca foi restaurado é uma hipótese. Automatize o TESTE DE RESTAURAÇÃO: em ambiente isolado, o pipeline restaura periodicamente a cópia mais recente em um banco descartável, confere que ela abre, compara contagens ou somas de verificação (checksums) e mede quanto tempo levou; se falhar, avisa a equipe. Registre o resultado como evidência. Use dados fictícios ou ambiente com a mesma proteção da produção, pois restaurar cópias de dados pessoais em um ambiente fraco só cria outro risco. Faça também ensaios de desastre maiores (restaurar um serviço inteiro), com um roteiro escrito.'),
          sl('RPO e RTO', 'Duas metas guiam a política. RPO (objetivo de ponto de recuperação) é a perda de dados máxima aceitável, medida em tempo: se o RPO é 12 horas, a última cópia não pode ter mais de 12 horas, então o backup precisa rodar no mínimo a cada 12 horas. RTO (objetivo de tempo de recuperação) é o tempo máximo aceitável para voltar a funcionar: se o RTO é 60 minutos, a restauração e a validação precisam caber em 60 minutos. As metas vêm do negócio, não da tecnologia, e custam: quanto menores, mais caras. O teste de restauração mede o RTO real; a frequência do backup determina o RPO real. Comparar o real com a meta mostra se a política atende.'),
          sl('Simulação: retenção e teste de restauração', 'Simulação didática com Python e sqlite3 (bancos em memória): o conceito é o mesmo, a ferramenta real é muito mais complexa. manter() escolhe, entre 40 cópias diárias de datas fictícias, as 7 mais recentes e os 4 últimos domingos. Depois, um banco de origem fictício é copiado com a API de backup do sqlite3 para outro banco e restaurado em um terceiro; impressao() compara quantidade de linhas e um hash. Por fim, RPO e RTO são comparados com valores fictícios. A saída foi obtida de verdade.', `import sqlite3, hashlib
from datetime import date, timedelta

# --- retencao: 7 diarias + 4 semanais (domingos); resto e descartado
HOJE = date(2030, 3, 31)
copias = [HOJE - timedelta(days=d) for d in range(0, 40)]

def manter(copias):
    ordenadas = sorted(copias, reverse=True)
    diarias = ordenadas[:7]
    semanais = [c for c in ordenadas if c.weekday() == 6][:4]
    return sorted(set(diarias) | set(semanais), reverse=True)

mantidas = manter(copias)
print("copias existentes:", len(copias), "| mantidas:", len(mantidas), "| descartadas:", len(copias) - len(mantidas))
print("mais antiga mantida:", mantidas[-1])

# --- teste de restauracao: copia, restaura em outro banco e confere
origem = sqlite3.connect(":memory:")
origem.execute("CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT)")
origem.executemany("INSERT INTO clientes (nome) VALUES (?)", [("Pessoa A",), ("Pessoa B",), ("Pessoa C",)])
origem.commit()

def impressao(con):
    linhas = con.execute("SELECT id, nome FROM clientes ORDER BY id").fetchall()
    return len(linhas), hashlib.sha256(repr(linhas).encode()).hexdigest()[:12]

backup = sqlite3.connect(":memory:")
origem.backup(backup)
restaurado = sqlite3.connect(":memory:")
backup.backup(restaurado)
print("origem:   ", impressao(origem))
print("restaurado:", impressao(restaurado))
print("teste de restauracao:", "OK" if impressao(origem) == impressao(restaurado) else "FALHOU")

# --- metas: RPO e RTO
backup_a_cada_h, restauracao_levou_min = 24, 45
RPO_h, RTO_min = 12, 60
print(f"RPO atende? {backup_a_cada_h <= RPO_h} (perda maxima {backup_a_cada_h} h, meta {RPO_h} h)")
print(f"RTO atende? {restauracao_levou_min <= RTO_min} (levou {restauracao_levou_min} min, meta {RTO_min} min)")

# --- saida real (executado) ---
# copias existentes: 40 | mantidas: 10 | descartadas: 30
# mais antiga mantida: 2030-03-10
# origem:    (3, '961b988f62dd')
# restaurado: (3, '961b988f62dd')
# teste de restauracao: OK
# RPO atende? False (perda maxima 24 h, meta 12 h)
# RTO atende? True (levou 45 min, meta 60 min)`)
        ]
      },
      questions: [
        mc('q1', 'Qual é o principal risco de nunca testar a restauração de um backup?', [
          'Descobrir só no desastre que a cópia está corrompida ou que ninguém sabe restaurá-la.',
          'O backup passa a ocupar mais espaço a cada semana, até esgotar o armazenamento da conta inteira.',
          'O provedor bloqueia a conta que cria cópias sem teste.',
          'A criptografia deixa de funcionar depois de seis meses.'
        ], 'Sem teste, a existência da cópia não prova que a recuperação funciona. As outras consequências são inventadas.'),
        mc('q2', 'Por que guardar os backups em outra conta?', [
          'Se a conta de produção for comprometida, quem a controla não consegue apagar os backups.',
          'Porque contas diferentes tornam a cópia mais rápida de restaurar em qualquer região do provedor.',
          'Porque o provedor cobra menos pelo armazenamento em outra conta.',
          'Porque a política de retenção só funciona em contas separadas.'
        ], 'Separar a conta isola as cópias de um ataque ou erro na origem. Velocidade, preço e retenção não são o motivo.'),
        mc('q3', 'O que é imutabilidade de um backup?', [
          'Durante um prazo, a cópia não pode ser alterada nem apagada, nem por administradores.',
          'A cópia é criada automaticamente toda vez que um dado muda, em tempo real, em outra região.',
          'A cópia é comprimida para ocupar menos espaço.',
          'Apenas uma pessoa tem a senha para restaurá-la.'
        ], 'A imutabilidade protege de ransomware e exclusão acidental. Compressão, cópia a cada mudança e senha única são outros assuntos.'),
        fill('q4', 'Complete: a perda de dados máxima aceitável, medida em tempo, é a meta de ___.', `# meta da perda de dados maxima aceitavel (em tempo):
# ___ (objetivo de ponto de recuperacao)`, ['RPO'], 'O RPO limita quanto tempo de dados pode ser perdido; a frequência do backup precisa ser menor ou igual a ele.'),
        mc('q5', 'A meta de RPO é 12 horas e o backup roda a cada 24 horas. O que isso significa?', [
          'A política não atende ao RPO: no pior caso, até 24 horas de dados podem ser perdidas.',
          'A política atende, porque o intervalo de 24 horas é maior que a meta de 12 horas fixada.',
          'O RPO só vale para o tempo de restauração.',
          'A meta está errada, pois um backup não consegue atender a 12 horas.'
        ], 'O RPO limita a idade da última cópia; com intervalo de 24 h a perda pode chegar a 24 h, acima da meta. É preciso backups ao menos a cada 12 h. O tempo de restauração é o RTO.'),
        mc('q6', 'Uma restauração de teste levou 75 minutos e a meta de RTO é 60 minutos. O que a equipe deve concluir?', [
          'O RTO real excede a meta; é preciso otimizar a restauração ou rever a meta.',
          'O RTO está atendido, pois 75 minutos é pouco acima de 60 e a diferença é aceitável.',
          'O teste prova que o RPO está atendido, porque a restauração terminou com sucesso.',
          'O resultado não importa, porque testes de restauração não medem tempo gasto.'
        ], 'O RTO mede quanto leva para voltar a operar; 75 > 60, logo a meta falhou. Ou se otimiza o processo ou se discute a meta. O teste mede tempo e não prova o RPO.'),
        mc('q7', 'Qual é a melhor separação de acessos em um sistema de backup?', [
          'Quem faz o backup, quem restaura e quem apaga têm permissões distintas e mínimas, com auditoria e chave de criptografia à parte.',
          'Uma única conta de administrador faz tudo, para simplificar.',
          'Todas as pessoas da equipe podem apagar os backups, para economizar espaço.',
          'A chave de criptografia fica no mesmo repositório da política, para não se perder.'
        ], 'Separar papéis limita o dano de erros e de credenciais roubadas, e a chave guardada à parte protege os dados cifrados. Uma conta só, apagar liberado ou chave no repositório destroem essa proteção.'),
        fill('q8', 'Complete: a política de ___ diz por quanto tempo cada cópia é mantida antes de ser descartada.', `retencao_diaria  = 7
retencao_semanal = 4
# politica de ___: por quanto tempo guardar`, ['retenção', 'retencao'], 'A retenção declara o prazo de cada cópia; a automação descarta as que passam dele, equilibrando custo, recuperação e minimização de dados.')
      ]
    },
    {
      id: 'ici-45-tags-governanca-e-custos',
      title: 'Tags, governança e custos',
      goal: 'Definir etiquetas obrigatórias (dono, centro de custo, ambiente), bloquear recurso sem etiqueta por política e gerar relatório de custo por etiqueta.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Etiquetas (tags)',
            'Etiqueta (tag) é um par chave-valor anexado a um recurso, como ambiente=prod. Sozinha não faz nada na infraestrutura, mas permite responder perguntas que dão dor de cabeça: de quem é este recurso? Quem paga por ele? É de teste ou de produção? Quando o ambiente cresce, sem etiquetas há recursos órfãos (ninguém sabe de quem são nem se podem ser apagados) e a fatura vira um número único sem responsáveis. Em IaC as etiquetas ficam no código, junto do recurso, versionadas e revisadas.'
          ),
          sl(
            'Etiquetas obrigatórias',
            'Defina um conjunto mínimo para toda a organização: dono (a equipe responsável, e não uma pessoa), centro_custo (a área que paga) e ambiente (dev, prod). Algumas organizações acrescentam outras. Evite dados pessoais nas etiquetas: elas aparecem em relatórios e faturas, vistos por muita gente. Use identificadores de equipe ou de papel, nunca nome completo ou e-mail de pessoa. Para reduzir repetição, módulos podem aplicar etiquetas padrão a todos os recursos que criam, e o código só informa o que varia.'
          ),
          sl(
            'Política que bloqueia recurso sem etiqueta',
            'Pedir educadamente que todos etiquetem não funciona. A solução é política como código: uma regra no pipeline que lê o plano e rejeita qualquer recurso sem as etiquetas obrigatórias, antes do apply. Assim o problema aparece no pull request, com a lista do que falta, e não meses depois na fatura. Como em outras regras, exceções são específicas, justificadas e revisadas. Ferramentas de política existem para isso (ilustrativo; conforme a documentação da ferramenta em uso): o conceito é o mesmo do auditor que você já viu.'
          ),
          sl(
            'Bloqueio e relatório de custo (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Os custos são em UNIDADES FICTÍCIAS. faltando devolve as etiquetas obrigatórias ausentes de um recurso. O primeiro laço bloqueia quem tem falta. O segundo soma o custo por centro_custo, com o rótulo SEM-TAG para quem não tem a etiqueta.',
            `from collections import defaultdict

OBRIGATORIAS = {"dono", "centro_custo", "ambiente"}
recursos = [
    {"nome": "web-1", "custo": 120, "tags": {"dono": "equipe-web", "centro_custo": "CC-100", "ambiente": "prod"}},
    {"nome": "banco-1", "custo": 300, "tags": {"dono": "equipe-dados", "centro_custo": "CC-200", "ambiente": "prod"}},
    {"nome": "teste-x", "custo": 40, "tags": {"dono": "equipe-web", "ambiente": "dev"}},
    {"nome": "orfao-1", "custo": 25, "tags": {}},
]

def faltando(recurso):
    return sorted(OBRIGATORIAS - set(recurso["tags"]))

for r in recursos:
    f = faltando(r)
    if f:
        print(f"BLOQUEADO {r['nome']}: faltam {', '.join(f)}")

por_cc = defaultdict(int)
for r in recursos:
    por_cc[r["tags"].get("centro_custo", "SEM-TAG")] += r["custo"]

print("custo por centro de custo (unidades ficticias):")
for cc, valor in sorted(por_cc.items()):
    print(f"  {cc:<8} {valor:>4}")
print("total:", sum(por_cc.values()))

# Saída (executada de verdade):
# BLOQUEADO teste-x: faltam centro_custo
# BLOQUEADO orfao-1: faltam ambiente, centro_custo, dono
# custo por centro de custo (unidades ficticias):
#   CC-100    120
#   CC-200    300
#   SEM-TAG    65
# total: 485`
          ),
          sl(
            'Lendo o resultado',
            'A política bloqueou dois recursos: teste-x (falta centro_custo) e orfao-1 (faltam as três). No relatório, os dois entram em SEM-TAG com 40 + 25 = 65 unidades fictícias: dinheiro sem responsável. Os centros de custo identificados mostram 120 (CC-100) e 300 (CC-200), para um total de 485. Se o bloqueio funciona, a linha SEM-TAG tende a zero; se ela cresce, a política tem furos (recursos criados fora do pipeline, por exemplo) ou exceções em excesso. O relatório é a evidência de que a governança está funcionando.'
          ),
          sl(
            'Resumo',
            'Etiquetas obrigatórias mínimas (dono, centro de custo, ambiente), aplicadas por padrão pelos módulos e verificadas por política no pipeline, dão rastreabilidade de responsabilidade e custo. Sem dados pessoais nas etiquetas. Revise recursos sem dono periodicamente e acompanhe o valor em SEM-TAG como indicador de governança. Etiquetar também ajuda na segurança: saber o dono de um recurso exposto acelera a correção.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Para que servem as etiquetas obrigatórias (dono, centro de custo e ambiente)?', 'd', [
          'Para aumentar a velocidade com que a ferramenta de IaC cria os recursos na nuvem.',
          'Para substituir o nome do recurso, que deixa de ser necessário nos registros.',
          'Para criptografar automaticamente os recursos que possuem as três etiquetas.',
          'Para saber de quem é cada recurso, quem paga por ele e em que ambiente ele atua.'
        ], 'Etiquetas dão contexto de responsabilidade e custo. Elas não alteram desempenho, não substituem nomes e não aplicam criptografia por si só.'),
        mcq('q2', 'Qual é a melhor forma de impedir a criação de recursos sem etiquetas obrigatórias?', 'd', [
          'Um aviso por e-mail ao time depois que o recurso já foi criado e está em uso na produção.',
          'Pedir, em uma reunião mensal, que todas as pessoas lembrem de etiquetar o que criarem.',
          'Esperar a fatura do mês e etiquetar à mão os recursos que parecerem sem dono.',
          'Política como código no pipeline.'
        ], 'Uma regra automática no pipeline impede o problema antes do apply. Avisos tardios, pedidos verbais e correção manual pela fatura chegam tarde e não escalam.'),
        mcq('q3', 'Na simulação, orfao-1 tem custo 25 sem nenhuma etiqueta e teste-x tem custo 40 sem centro_custo. Como entram no relatório por centro de custo?', 'c', [
          'Entram em CC-100, o primeiro centro de custo da lista de recursos.',
          'Ficam fora do relatório, pois recursos sem etiqueta não geram custo.',
          'Ambos caem em SEM-TAG, somando 65 unidades fictícias, o que mostra gasto sem responsável e justifica o bloqueio.',
          'São somados ao ambiente dev, mesmo sem a etiqueta de centro de custo.'
        ], 'A ausência da etiqueta faz o relatório usar o rótulo SEM-TAG, e 25 + 40 = 65. Não há atribuição automática a CC-100, recurso sem etiqueta continua custando e o relatório é por centro de custo, não por ambiente.'),
        fill('q4', 'Qual etiqueta obrigatória liga o gasto de um recurso à área que paga por ele?', `OBRIGATORIAS = {"dono", "___", "ambiente"}`, ['centro_custo'], 'centro_custo identifica a área responsável pelo pagamento, base do relatório de custo por etiqueta.'),
        mcq('q5', 'Um valor alto na linha SEM-TAG do relatório de custo indica o quê?', 'a', [
          'Gasto sem dono identificado, sinal de que a política de etiquetas precisa ser reforçada.',
          'Que esses recursos são gratuitos e podem ser ignorados no orçamento do período.',
          'Que a ferramenta de IaC está cobrando um valor maior pelos recursos sem etiqueta.',
          'Que os recursos foram criados em uma região mais cara que as demais do mesmo projeto, o que explica o valor alto concentrado nessa linha.'
        ], 'SEM-TAG é gasto sem responsável. Ele não indica gratuidade nem cobrança extra por falta de etiqueta, e a região não aparece nessa informação.'),
        mcq('q6', 'Posso colocar o nome completo e o e-mail da pessoa dona do recurso numa etiqueta?', 'c', [
          'Sim, o nome completo facilita contatar a pessoa dona do recurso em caso de problema, mesmo que apareça em faturas e relatórios.',
          'Sim, mas só o e-mail, que é considerado um dado público dentro das empresas.',
          'Não: use identificadores de equipe ou de papel, porque etiquetas aparecem em relatórios e faturas vistos por muita gente.',
          'Sim, desde que as etiquetas fiquem escondidas dos relatórios de custo.'
        ], 'Minimização de dados: etiqueta com equipe ou papel resolve o contato sem expor pessoas. Os outros caminhos espalham dados pessoais por relatórios e faturas.'),
        mcq('q7', 'Qual etiqueta liga o gasto de um recurso a uma área da empresa?', 'b', [
          'ambiente, que indica se o recurso é de dev ou de prod e serve para separar os custos entre eles.',
          'centro_custo, que liga o gasto à área.',
          'dono, que identifica a equipe responsável pela operação do recurso no dia a dia.',
          'versao, que registra a versão do módulo usada para criar cada recurso do projeto.'
        ], 'O centro de custo é a etiqueta de rateio financeiro. Ambiente, dono e versão respondem a outras perguntas (onde roda, quem opera, qual módulo).'),
        fill('q8', 'Qual rótulo recebe, no relatório, o custo de recursos sem a etiqueta de centro de custo?', `por_cc[r["tags"].get("centro_custo", "___")] += r["custo"]`, ['SEM-TAG'], 'O rótulo SEM-TAG junta o custo dos recursos sem etiqueta, tornando o gasto sem dono visível no relatório.')
      ]
    },
    {
      id: 'ici-46-estimativa-de-custo-antes-do-apply',
      title: 'Estimativa de custo antes do apply',
      goal: 'Estimar o custo a partir do plano, definir limites de orçamento e alertas e desligar ambientes ociosos, com contas em unidades fictícias.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Custo é uma propriedade do plano',
            'Cada recurso que o código cria tem preço, normalmente cobrado por hora ou por uso. Descobrir o custo só na fatura do mês seguinte é tarde: o dinheiro já foi gasto. Como o plano lista tudo que será criado, ele permite ESTIMAR o custo antes do apply: multiplicar o preço por hora de cada recurso pela quantidade e pelas horas ligado. É uma previsão, não o valor exato da cobrança, pois não conhece o consumo real (tráfego, armazenamento usado). Mesmo assim, avisa se a mudança de um pull request vai custar o dobro. Neste curso todos os valores são em UNIDADES FICTÍCIAS: preços reais variam por provedor e mudam (veja o curso de Modelos de Nuvem para FinOps).'
          ),
          sl(
            'Limites de orçamento e alertas',
            'Orçamento é o valor máximo que uma equipe ou ambiente pode gastar em um período. Em IaC ele vira regra no pipeline: se a estimativa do plano ultrapassa o limite, a etapa alerta ou bloqueia até que alguém revise e aprove (reduzindo o plano ou aumentando o limite por uma decisão registrada). Use dois níveis: um alerta antes (por exemplo, a 80% do orçamento), para dar tempo de agir, e o bloqueio ou aviso forte a 100%. Os limites também ficam em código ou em configuração versionada, e as aprovações aparecem no histórico, como qualquer outra mudança.'
          ),
          sl(
            'Desligar o que está ocioso',
            'A forma mais simples de reduzir custo é não pagar por recurso parado. Um ambiente de desenvolvimento precisa estar ligado em horário de trabalho, não 24 horas. Com IaC, desligar e religar é rotina: agendamento por pipeline, ou destruir e recriar ambientes efêmeros quando precisar. Cuidados: nunca desligue por agendamento um recurso que guarda dados sem backup; mantenha as etiquetas de dono e ambiente para que o agendamento saiba o que pode ser desligado; e lembre que alguns custos continuam mesmo com o recurso desligado (como armazenamento), conforme o provedor.'
          ),
          sl(
            'Estimativa e limite simulados (executados)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. PRECO_HORA tem preços FICTÍCIOS por hora. estimar soma preço, quantidade e horas de cada item do plano. O programa compara o resultado ao ORCAMENTO, calcula o percentual usado e mostra quanto um ambiente de dev economizaria se ligasse só 12 horas por dia útil (22 dias) em vez de 730 horas por mês.',
            `PRECO_HORA = {"servidor-pequeno": 2, "servidor-medio": 5, "banco-pequeno": 8}
HORAS_MES = 730
ORCAMENTO = 15000

def estimar(plano, horas=HORAS_MES):
    return sum(PRECO_HORA[tipo] * qtd * horas for _, tipo, qtd in plano)

plano = [("web", "servidor-pequeno", 3), ("api", "servidor-medio", 2), ("db", "banco-pequeno", 1)]
custo = estimar(plano)
uso = custo / ORCAMENTO
print("estimativa mensal:", custo, "| limite:", ORCAMENTO, f"| uso: {uso:.0%}")
if custo > ORCAMENTO:
    print("BLOQUEIO: acima do orcamento, exige revisao")
elif uso >= 0.8:
    print("ALERTA: acima de 80% do orcamento")
else:
    print("dentro do orcamento")

dev = [("dev-web", "servidor-pequeno", 3), ("dev-api", "servidor-medio", 1)]
sempre = estimar(dev)
horario = estimar(dev, horas=12 * 22)
print("dev ligado o mes todo:", sempre)
print("dev so em horario de trabalho:", horario)
print(f"economia: {sempre - horario} ({(sempre - horario) / sempre:.0%})")

# Saída (executada de verdade):
# estimativa mensal: 17520 | limite: 15000 | uso: 117%
# BLOQUEIO: acima do orcamento, exige revisao
# dev ligado o mes todo: 8030
# dev so em horario de trabalho: 2904
# economia: 5126 (64%)`
          ),
          sl(
            'Lendo o resultado',
            'A estimativa do plano foi 17520 unidades fictícias, contra um limite de 15000: 117% do orçamento, então o pipeline bloqueia até haver revisão. Cada parte: web 2 x 3 x 730 = 4380; api 5 x 2 x 730 = 7300; banco 8 x 730 = 5840. No ambiente de dev, ligar só 264 horas (12 x 22) em vez de 730 reduz o custo de 8030 para 2904, uma economia de 5126, cerca de 64%. Esses números são só da simulação, com preços inventados; a lógica é a mesma das ferramentas reais, que consultam tabelas de preço do provedor (conforme a documentação da ferramenta em uso).'
          ),
          sl(
            'Resumo',
            'Estime no plano, antes de aplicar; defina orçamento por equipe ou ambiente; alerte a 80% e bloqueie ou exija aprovação a 100%; desligue o que está ocioso e use ambientes efêmeros; trate a estimativa como previsão e confira a fatura real depois. Etiquetas de centro de custo (vistas na lição «Tags, governança e custos») permitem dizer de quem é cada gasto.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que estimar o custo no plano, antes do apply?', 'b', [
          'Para que o provedor de nuvem libere os recursos com desconto proporcional ao tamanho do plano.',
          'Para corrigir um custo inesperado antes de gastá-lo, e não só ao receber a fatura.',
          'Para dispensar o relatório de custo por etiqueta que a equipe emite todo mês.',
          'Para garantir que o apply seja executado mais rápido nos recursos de maior preço.'
        ], 'A estimativa antecipa o gasto, permitindo revisar antes de criar. Não gera desconto, não substitui o relatório por etiqueta e não acelera o apply.'),
        mcq('q2', 'Como a simulação calcula a estimativa mensal de cada recurso?', 'd', [
          'Preço por hora vezes a quantidade, sem considerar por quantas horas o recurso fica ligado.',
          'Preço por hora dividido pela quantidade, vezes os dias do mês.',
          'Quantidade de recursos somada ao preço da hora mais cara do plano inteiro.',
          'Preço por hora vezes a quantidade vezes as horas do mês, que são 730 na simulação.'
        ], 'O custo cresce com preço, quantidade e tempo ligado, por isso as três grandezas se multiplicam. As outras fórmulas ignoram o tempo, dividem sem sentido ou somam grandezas diferentes.'),
        mcq('q3', 'A estimativa do plano é 17520 e o limite do ambiente é 15000 (unidades fictícias). O que o pipeline deve fazer?', 'c', [
          'Aplicar normalmente, pois o orçamento é só uma meta e não um controle.',
          'Aplicar e apagar depois os recursos mais baratos assim que o limite estourar.',
          'Alertar ou bloquear até alguém revisar e aprovar o custo extra, reduzindo o plano ou aumentando o limite por uma decisão registrada.',
          'Reduzir sozinho o tamanho dos recursos, sem avisar ninguém, para caber no limite.'
        ], 'O limite só tem valor se gerar uma ação: revisão e decisão registrada. Ignorar, apagar depois ou alterar o plano em silêncio retiram o controle humano e a rastreabilidade.'),
        fill('q4', 'Qual variável completa a conta do custo mensal de um item (preço, quantidade e ...)?', `custo = preco_hora * quantidade * ___`, ['horas'], 'O tempo ligado, em horas, completa a conta: sem ele, não se sabe quanto o recurso custa no mês.'),
        mcq('q5', 'Qual é o benefício de desligar ambientes ociosos, como dev fora do horário de trabalho?', 'a', [
          'Reduz as horas cobradas: ligar 264 em vez de 730 horas por mês corta boa parte do custo.',
          'Aumenta a segurança do ambiente de produção, que passa a ser o único ligado e, por isso, fica menos exposto a erros do time.',
          'Elimina a necessidade de manter o código de infraestrutura versionado.',
          'Evita o uso de etiquetas, já que um recurso desligado não tem dono.'
        ], 'Menos horas ligadas significa menos custo por hora cobrada. A segurança de produção, o versionamento e as etiquetas não dependem de desligar o dev.'),
        mcq('q6', 'Por que alertar a 80% do orçamento, além de bloquear a 100%?', 'c', [
          'Porque 80% é o valor que o provedor de nuvem cobra como taxa fixa de manutenção.',
          'Porque o alerta de 80% já impede automaticamente qualquer novo recurso de ser criado.',
          'Para dar tempo de agir (reduzir, desligar ou pedir mais verba) antes de estourar, em vez de descobrir só quando o limite for ultrapassado.',
          'Porque o bloqueio a 100% só funciona se antes houver um alerta a 80%.'
        ], 'Dois níveis separam aviso de decisão: o primeiro dá margem de ação e o segundo é o limite firme. Os outros argumentos inventam taxa, bloqueio automático ou dependência técnica.'),
        mcq('q7', 'A estimativa do plano mostra o valor exato que será cobrado no fim do mês?', 'a', [
          'Não: é uma previsão baseada no plano.',
          'Sim, porque o plano conhece o consumo real de rede e de armazenamento do mês inteiro antes do apply.',
          'Sim, desde que o apply seja executado no primeiro dia do mês, quando os preços são fixados.',
          'Sim, pois os preços por hora são idênticos entre os provedores e para qualquer consumo.'
        ], 'O plano conhece o que será criado, mas não o uso real, então a estimativa é aproximada e deve ser comparada à fatura. As demais alternativas atribuem ao plano um conhecimento que ele não tem.'),
        fill('q8', 'Qual constante define o limite que dispara o alerta de custo na simulação?', `if custo > ___:
    print("BLOQUEIO: acima do orcamento, exige revisao")`, ['ORCAMENTO'], 'ORCAMENTO guarda o limite; quando a estimativa o ultrapassa, a etapa bloqueia e pede revisão.')
      ]
    },
    {
      id: 'ici-47-versionamento-semantico-e-publicacao-de-modulos',
      title: 'Versionamento semântico e publicação de módulos',
      goal: 'Entender versão maior, menor e correção, o que é mudança incompatível, escrever notas de versão e consumir módulos com versão fixada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Três números, três tipos de mudança',
            'Versionamento semântico usa três números separados por pontos: MAIOR.MENOR.CORREÇÃO, como 1.4.2. Correção (último número): conserta um erro sem alterar o uso do módulo. Menor (do meio): acrescenta algo novo de forma compatível, como uma saída nova ou uma entrada opcional. Maior (primeiro): traz uma mudança INCOMPATÍVEL, que pode quebrar quem já usa. Quem consome o módulo lê a versão e sabe o risco antes de atualizar. Zerar os números à direita quando um à esquerda sobe (1.4.2 para 1.5.0 e 2.0.0) é parte da convenção.'
          ),
          sl(
            'O que é mudança incompatível em um módulo',
            'A interface de um módulo é o conjunto de suas entradas (variáveis) e saídas. É incompatível (versão maior) remover ou renomear uma entrada, remover ou renomear uma saída, acrescentar uma entrada OBRIGATÓRIA (quem não a informa passa a falhar) ou mudar o comportamento de forma que recursos sejam recriados. É compatível (menor) acrescentar entrada opcional com padrão ou saída nova. É correção quando a interface e o resultado esperado ficam iguais. Erro comum: tratar a remoção de uma entrada como "só limpeza" e publicar como correção.'
          ),
          sl(
            'Notas de versão, publicação e versão fixada',
            'Cada publicação deve trazer notas de versão: o que mudou, o que quebra e como migrar. Quem consome o módulo deve FIXAR a versão (usar 1.4.0 ou uma faixa controlada, em vez de "a mais recente"), para que uma versão nova, possivelmente incompatível, não entre sem revisão e testes. A atualização vira um pull request deliberado, com plano e testes. Na publicação, use etiquetas de versão no repositório (ou um registro de módulos) e não reescreva versões já publicadas: quem fixou a 1.4.0 espera que ela nunca mude. A sintaxe de cada ferramenta varia (conforme a documentação da ferramenta na versão em uso).'
          ),
          sl(
            'Consumo com versão fixada (ilustrativo, não executado aqui)',
            'Exemplo conceitual, não executável: o código que consome o módulo declara de onde ele vem e qual versão usa. Os nomes e a sintaxe mudam entre ferramentas e versões, então confira a documentação. O ponto é que a versão está escrita e é revisada, e as notas de versão descrevem cada mudança.',
            `# consumo (ilustrativo, nao executado aqui)
modulo "rede" {
  origem = "<endereco-do-registro-ou-repositorio>/rede"
  versao = "1.4.0"      # fixada: atualizar so por pull request
}

# NOTAS DE VERSAO (exemplo ficticio)
## 2.0.0  (incompativel)
- removida a entrada "tamanho"; use "classe"
## 1.5.0
- nova entrada opcional "backup_dias" (padrao 7)
## 1.4.1
- corrige a saida "endereco_privado" quando ha duas zonas`
          ),
          sl(
            'Classificador e comparador (executados)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. parse transforma "1.4.2" em tupla de inteiros (comparar como número, não como texto). classificar compara duas interfaces e diz se a mudança é MAIOR, MENOR ou CORRECAO. compativel aceita uma candidata só se tiver a mesma versão maior e for igual ou mais nova que a fixada.',
            `def parse(versao):
    return tuple(int(parte) for parte in versao.split("."))

def classificar(antiga, nova):
    removidas = set(antiga["entradas"]) - set(nova["entradas"])
    saidas_removidas = antiga["saidas"] - nova["saidas"]
    if removidas or saidas_removidas:
        return "MAIOR"
    novas = set(nova["entradas"]) - set(antiga["entradas"])
    if any(nova["entradas"][e] == "obrigatoria" for e in novas):
        return "MAIOR"
    if novas or nova["saidas"] - antiga["saidas"]:
        return "MENOR"
    return "CORRECAO"

def compativel(fixada, candidata):
    f, c = parse(fixada), parse(candidata)
    return c[0] == f[0] and c >= f

v1 = {"entradas": {"nome": "obrigatoria", "tamanho": "opcional"}, "saidas": {"id"}}
v2 = {"entradas": {"nome": "obrigatoria", "tamanho": "opcional", "backup_dias": "opcional"}, "saidas": {"id", "endereco"}}
v3 = {"entradas": {"nome": "obrigatoria", "regiao": "obrigatoria"}, "saidas": {"id"}}
print("v1 -> v2:", classificar(v1, v2))
print("v1 -> v3:", classificar(v1, v3))
print("v1 -> v1:", classificar(v1, v1))

for candidata in ["1.4.2", "1.5.0", "2.0.0", "1.2.9"]:
    print("fixada 1.4.0, candidata", candidata, "->", "aceita" if compativel("1.4.0", candidata) else "recusada")

versoes = ["1.10.0", "1.2.0", "1.9.1"]
print("ordenadas como texto :", sorted(versoes))
print("ordenadas como numero:", sorted(versoes, key=parse))

# Saída (executada de verdade):
# v1 -> v2: MENOR
# v1 -> v3: MAIOR
# v1 -> v1: CORRECAO
# fixada 1.4.0, candidata 1.4.2 -> aceita
# fixada 1.4.0, candidata 1.5.0 -> aceita
# fixada 1.4.0, candidata 2.0.0 -> recusada
# fixada 1.4.0, candidata 1.2.9 -> recusada
# ordenadas como texto : ['1.10.0', '1.2.0', '1.9.1']
# ordenadas como numero: ['1.2.0', '1.9.1', '1.10.0']`
          ),
          sl(
            'Lendo o resultado',
            'v1 para v2 só acrescenta uma entrada opcional e uma saída: MENOR. v1 para v3 remove "tamanho" e acrescenta "regiao" obrigatória: MAIOR. Sem mudança de interface, CORRECAO. Com a versão fixada em 1.4.0, 1.4.2 e 1.5.0 são aceitas (mesma versão maior, não mais antigas); 2.0.0 é recusada por mudar a versão maior; 1.2.9 é recusada por ser anterior. Por fim, a ordenação como texto coloca 1.10.0 antes de 1.2.0 e de 1.9.1, o que está errado; como números, 1.10.0 é a mais nova. Comparar versões parte a parte, como número, é essencial. Pelo mesmo motivo, não confie em "a última da lista".'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um módulo tinha a entrada "tamanho" na versão 1.4.0, e a nova versão a removeu. Qual deve ser a mudança de versão?', 'b', [
          'Correção (1.4.0 para 1.4.1), pois remover uma entrada é só uma limpeza do código.',
          'Maior (por exemplo, 1.4.0 para 2.0.0), porque quem usava essa entrada terá o código quebrado ao atualizar.',
          'Menor (1.4.0 para 1.5.0), pois toda remoção é uma novidade que não afeta os usuários.',
          'Manter a versão atual, já que o número só importa na primeira publicação.'
        ], 'Remover entrada é mudança incompatível, e quem a usava passa a falhar, por isso a versão maior sobe. Correção e menor prometem compatibilidade, e manter o número impede quem consome de perceber o risco.'),
        mcq('q2', 'O que indica a versão menor subir, como de 1.4.0 para 1.5.0?', 'b', [
          'Correção de um erro, sem funcionalidade nova adicionada ao módulo existente.',
          'Novidade compatível com o que existia.',
          'Mudança incompatível que obriga as equipes a reescrever o uso do módulo antes de atualizar.',
          'Reescrita interna do módulo, sem alteração visível nas entradas e nas saídas.'
        ], 'O número do meio sobe quando algo novo é acrescentado sem quebrar o uso. Correção e reescrita interna são o último número e mudança incompatível é o primeiro.'),
        mcq('q3', 'Por que fixar a versão ao consumir um módulo?', 'b', [
          'Para impedir que o módulo receba correções de segurança em qualquer momento futuro, já que a versão fica congelada de forma definitiva.',
          'Para que uma versão nova, possivelmente incompatível, não entre sem revisão e sem testes.',
          'Para que o plano ignore o código do módulo e use só o que está no estado.',
          'Para dispensar as notas de versão, já que o número fixado explica o que mudou.'
        ], 'Fixar torna a atualização um ato deliberado, com plano e testes. Isso não bloqueia correções para sempre (a equipe atualiza por pull request) nem altera o plano, e as notas continuam úteis.'),
        fill('q4', 'Qual separador divide a versão "1.4.2" em partes para compará-las como números?', `partes = "1.4.2".split("___")`, ['.'], 'O ponto separa maior, menor e correção; cada parte vira um inteiro para a comparação numérica.'),
        mcq('q5', 'Com a versão fixada em 1.4.0, qual destas candidatas a simulação recusa por mudar a versão maior: 1.4.1, 1.4.2, 1.5.0 ou 2.0.0?', 'd', [
          '1.5.0, porque qualquer versão menor é considerada incompatível com a fixada.',
          '1.4.2, porque correções são tratadas como mudanças incompatíveis pelo comparador.',
          '1.4.1, porque é a versão mais próxima da fixada e por isso a mais arriscada.',
          '2.0.0, porque é a única candidata que muda a versão maior em relação à fixada.'
        ], 'compativel exige a mesma versão maior. 1.4.1, 1.4.2 e 1.5.0 a mantêm e são aceitas; só 2.0.0 muda o primeiro número.'),
        mcq('q6', 'Por que ordenar versões como texto é um erro (1.10.0 aparece antes de 1.9.1)?', 'a', [
          'Como texto, "1.10.0" é menor que "1.9.1", pois compara caractere a caractere; é preciso comparar cada parte como número.',
          'Porque versões não devem ser ordenadas por critério algum dentro do código.',
          'Porque o texto troca os pontos por vírgulas durante a ordenação.',
          'Porque os números de versão só crescem de um em um, e a ordenação por texto não respeita essa regra de crescimento sequencial.'
        ], 'A ordenação por texto compara "1" com "9" depois de "1.1", e erra. Comparar as partes como números resolve. As outras alternativas inventam proibições ou trocas que não ocorrem.'),
        mcq('q7', 'O que as notas de versão devem informar?', 'd', [
          'Só o número da versão e a data de publicação do módulo no repositório.',
          'Os dados de acesso do ambiente de testes, para que outras pessoas consigam reproduzir o problema.',
          'O nome e o e-mail de quem fez cada alteração, para contato direto em caso de dúvidas.',
          'O que mudou e, se houver, o que quebra.'
        ], 'Notas de versão dizem o que mudou, o que quebra e como migrar. Só número e data não ajudam, dados de acesso são segredos e e-mails de pessoas são dados pessoais desnecessários.'),
        fill('q8', 'Na simulação, remover uma entrada do módulo é classificado como mudança "___ (incompativel)".', `if removidas or saidas_removidas:
    return "___"`, ['MAIOR'], 'Remover entrada ou saída quebra quem usa, então é mudança de versão maior.')
      ]
    },
    {
      id: 'ici-48-atualizacao-de-dependencias-e-seguranca',
      title: 'Atualização de dependências e segurança',
      goal: 'Atualizar provedores e módulos com frequência e revisão, aplicar correções de segurança, conferir integridade e testar antes de promover.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dependências também envelhecem',
            'Seu código de infraestrutura depende de outros códigos: provedores (os plugins que falam com a nuvem), módulos e ferramentas. Cada um tem versões novas com correções de erros e de segurança. Ficar anos sem atualizar acumula risco: falhas conhecidas continuam no seu código e o salto até a versão atual vira grande, difícil de revisar. Atualizar com frequência, em passos pequenos, mantém cada mudança fácil de entender. Você já viu que as versões são fixadas e registradas em um arquivo de travamento; atualizar é mudar essas versões de propósito, por pull request.'
          ),
          sl(
            'Quanto risco tem cada atualização',
            'Pelo versionamento semântico: correção (1.2.0 para 1.2.3) é a de menor risco e costuma ser a mais urgente quando corrige falha de segurança; menor (2.0.1 para 2.1.0) traz novidade compatível; maior (3.4.0 para 4.0.0) pode quebrar e exige leitura das notas de versão e adaptação do código. Um aviso de segurança (do fornecedor, de uma base pública de vulnerabilidades ou da ferramenta de varredura) informa quais versões são afetadas e qual contém a correção. Priorize pela gravidade e pela exposição do que o módulo cria.'
          ),
          sl(
            'Testar, conferir integridade e promover',
            'Antes de promover uma atualização: rode o plano e os testes em ambiente de teste; veja se o plano muda recursos (substituições inesperadas!); só então abra o pull request para os ambientes seguintes, na ordem dev, homologação e produção. Verifique também a integridade: o arquivo de travamento guarda um hash (impressão digital) de cada pacote; ao baixar, a ferramenta recalcula e compara. Se o conteúdo foi adulterado, o hash não bate e a instalação deve falhar. Só use provedores e módulos de origens confiáveis e mantenha a verificação de integridade ligada.'
          ),
          sl(
            'Decisão de atualização e integridade (executadas)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Os nomes e versões são FICTÍCIOS. lock tem as versões atuais, disponiveis as novas e avisos um aviso de segurança. classificar usa a regra de semântica de versões. Para cada dependência o código decide: com testes falhando, não promover; versão maior, revisão detalhada; correção de segurança, prioridade; senão, ciclo normal. No fim, hashlib calcula o hash de um pacote simulado e compara.',
            `import hashlib

lock = {"modulo-rede": "1.2.0", "modulo-banco": "2.0.1", "provedor-nuvem": "3.4.0"}
disponiveis = {"modulo-rede": "1.2.3", "modulo-banco": "2.1.0", "provedor-nuvem": "4.0.0"}
avisos = {"modulo-rede": {"id": "AVISO-001", "corrigido_em": "1.2.3"}}
testes_passaram = {"modulo-rede": True, "modulo-banco": True, "provedor-nuvem": False}

def parse(v):
    return tuple(int(x) for x in v.split("."))

def classificar(atual, nova):
    a, n = parse(atual), parse(nova)
    if n[0] > a[0]:
        return "maior"
    if n[1] > a[1]:
        return "menor"
    return "correcao"

for nome, atual in lock.items():
    nova = disponiveis[nome]
    tipo = classificar(atual, nova)
    aviso = avisos.get(nome)
    urgente = aviso is not None and parse(atual) < parse(aviso["corrigido_em"])
    if not testes_passaram[nome]:
        decisao = "NAO promover: testes falharam, investigar"
    elif tipo == "maior":
        decisao = "revisao detalhada das notas de versao"
    elif urgente:
        decisao = f"promover com prioridade (corrige {aviso['id']})"
    else:
        decisao = "promover no ciclo normal"
    print(f"{nome:<15} {atual} -> {nova} ({tipo}): {decisao}")

artefato = b"conteudo-do-modulo-rede-1.2.3"
hash_registrado = hashlib.sha256(artefato).hexdigest()
adulterado = artefato + b"x"
print("integridade do pacote original ok?", hashlib.sha256(artefato).hexdigest() == hash_registrado)
print("integridade do pacote adulterado ok?", hashlib.sha256(adulterado).hexdigest() == hash_registrado)

# Saída (executada de verdade):
# modulo-rede     1.2.0 -> 1.2.3 (correcao): promover com prioridade (corrige AVISO-001)
# modulo-banco    2.0.1 -> 2.1.0 (menor): promover no ciclo normal
# provedor-nuvem  3.4.0 -> 4.0.0 (maior): NAO promover: testes falharam, investigar
# integridade do pacote original ok? True
# integridade do pacote adulterado ok? False`
          ),
          sl(
            'Lendo o resultado',
            'modulo-rede sobe de 1.2.0 para 1.2.3: é uma correção, os testes passaram e o aviso AVISO-001 diz que a 1.2.3 resolve a falha, então a promoção é prioritária. modulo-banco sobe de 2.0.1 para 2.1.0: menor, testes ok e sem aviso, vai no ciclo normal. provedor-nuvem tenta passar de 3.4.0 para 4.0.0: versão maior e os testes falharam, então NÃO é promovido; a equipe lê as notas, adapta o código e testa de novo. Por fim, o pacote original passa na conferência de integridade e o adulterado, com um byte a mais, é reprovado: o hash muda por completo.'
          ),
          sl(
            'Resumo e rotina',
            'Rotina saudável: atualizações pequenas e frequentes, por pull request; varredura de vulnerabilidades em dependências no pipeline; prioridade para correções de segurança; plano e testes em ambiente de teste antes da promoção; hash conferido; origens confiáveis. Se uma versão nova quebrar, a versão anterior fixada permite voltar rápido. Não afirme versões de ferramentas em documentação interna sem conferi-las: elas mudam, e a fonte de verdade é o arquivo de travamento do projeto.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que atualizar provedores e módulos com frequência, em vez de esperar anos?', 'c', [
          'Porque versões antigas deixam de ser executadas pela ferramenta depois de poucos meses de uso.',
          'Porque a atualização frequente dispensa os testes antes de promover as mudanças aos ambientes seguintes do pipeline de entrega.',
          'Para receber correções de segurança e manter os saltos de versão pequenos, fáceis de revisar e de testar.',
          'Porque cada atualização reduz automaticamente o custo mensal dos recursos criados pelo código.'
        ], 'Passos pequenos e frequentes mantêm o risco baixo e trazem correções. As outras alternativas inventam prazo de validade, dispensa de testes ou efeito sobre custo.'),
        mcq('q2', 'Um aviso de segurança diz que modulo-rede abaixo da 1.2.3 é afetado, e a equipe usa a 1.2.0. Qual é a conduta adequada?', 'd', [
          'Esperar o próximo ciclo trimestral de atualizações, já que correções não são urgentes.',
          'Atualizar diretamente em produção sem testes, para corrigir a falha o quanto antes.',
          'Remover o módulo do código e recriar a rede manualmente, sem versão nem registro.',
          'Atualizar para a 1.2.3 com prioridade, testando em ambiente de teste e promovendo com revisão, porque é só uma correção.'
        ], 'Correção de segurança tem prioridade, mas continua passando por testes e revisão. Esperar um trimestre mantém a falha, pular testes arrisca produção e recriar manualmente destrói a rastreabilidade.'),
        mcq('q3', 'Qual tipo de atualização exige a revisão mais cuidadosa?', 'a', [
          'Troca de versão maior, como de 3.4.0 para 4.0.0.',
          'Correção, como de 1.2.0 para 1.2.3, que só conserta erros sem mudar as entradas do módulo.',
          'Menor, como de 2.0.1 para 2.1.0, que acrescenta funcionalidade compatível com o uso atual.',
          'Não há diferença: todas as atualizações têm o mesmo risco e pedem o mesmo nível de revisão.'
        ], 'Versão maior pode quebrar compatibilidade, por isso exige ler as notas e adaptar o código. Correção e menor prometem compatibilidade, e tratar todas igual desperdiça atenção.'),
        fill('q4', 'Qual função de hashlib a simulação usa para calcular o hash do pacote?', `hash_registrado = hashlib.___(artefato).hexdigest()`, ['sha256'], 'sha256 calcula a impressão digital do conteúdo; se o pacote mudar, o hash muda e a conferência falha.'),
        mcq('q5', 'Por que testar a atualização em um ambiente de teste antes de promover?', 'b', [
          'Para reduzir o número de commits necessários no repositório principal do projeto e acelerar o fechamento dos pull requests.',
          'Para descobrir quebras e mudanças inesperadas no plano sem afetar a produção dos usuários.',
          'Para dispensar a revisão de outra pessoa sobre o pull request da atualização.',
          'Para que o provedor de nuvem registre o novo módulo como seguro e o recomende.'
        ], 'O ambiente de teste mostra o efeito da atualização sem risco para usuários. Ele não reduz commits, não substitui a revisão e não envolve certificação pelo provedor.'),
        mcq('q6', 'Para que serve conferir o hash de um módulo baixado?', 'c', [
          'Descobrir qual é a versão mais recente disponível para o módulo no registro de origem.',
          'Substituir a fixação de versão, já que o hash indica a versão a ser usada.',
          'Detectar se o conteúdo do pacote baixado foi alterado depois de ter sido publicado.',
          'Cifrar o módulo durante o download para que ninguém o leia pelo caminho.'
        ], 'O hash muda se qualquer byte mudar, o que permite detectar adulteração. Ele não informa versões novas, não substitui a fixação e não cifra o transporte.'),
        mcq('q7', 'Na simulação, provedor-nuvem sobe de 3.4.0 para 4.0.0 e os testes falham. Qual é a decisão?', 'b', [
          'Promover, pois os testes costumam falhar em versões novas e podem ser ignorados.',
          'Não promover e investigar: versão maior com testes falhando não vai adiante, e a equipe adapta o código ou aguarda uma correção.',
          'Promover só em produção, onde os testes não rodam, para ver se o problema aparece nos dados reais dos usuários finais.',
          'Reverter todo o repositório para o primeiro commit anterior à atualização.'
        ], 'Teste falhando bloqueia a promoção. Ignorar, testar em produção ou reverter tudo são decisões desproporcionais ou arriscadas.'),
        fill('q8', 'Qual campo do aviso indica a versão que contém a correção da falha?', `urgente = parse(atual) < parse(aviso["___"])`, ['corrigido_em'], 'corrigido_em guarda a versão corrigida; quem usa uma versão anterior está exposto e deve atualizar com prioridade.')
      ]
    },
    {
      id: 'ici-49-documentacao-e-padroes-de-codigo',
      title: 'Documentação e padrões de código',
      goal: 'Escrever README de módulo, documentar entradas e saídas, seguir convenções, incluir exemplos, registrar decisões de arquitetura e gerar tabelas de documentação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que documentar infraestrutura',
            'Um módulo sem documentação obriga cada pessoa a ler o código inteiro para descobrir o que informar, o que esperar e o que é perigoso mudar. Em infraestrutura, o custo é maior: um parâmetro mal entendido pode abrir um banco para a internet. A documentação mínima de um módulo vive no README, ao lado do código, e responde: para que serve, como usar (um exemplo que funciona), quais ENTRADAS aceita (nome, tipo, valor padrão, descrição, se é obrigatória), quais SAÍDAS devolve e quais cuidados de segurança existem. Documentação que mora longe do código envelhece depressa.'
          ),
          sl(
            'Entradas e saídas documentadas, e geradas',
            'Cada entrada (variável) deve ter tipo, padrão e uma descrição que diga o efeito e os riscos ("expor o recurso na internet; manter falso salvo exceção aprovada"). Cada saída deve ter descrição. O padrão determina se a entrada é obrigatória: sem valor padrão, quem usa precisa informá-la. Como manter isso atualizado à mão é frágil, muitas equipes GERAM a tabela a partir do código, e o pipeline falha se faltar descrição. As ferramentas reais têm geradores de documentação para isso (ilustrativo; conforme a documentação da ferramenta em uso). Exemplos de uso no README ajudam mais que parágrafos: copie, rode, entenda. Nunca coloque segredos nem dados pessoais reais nos exemplos.'
          ),
          sl(
            'Convenções de código',
            'Convenções são acordos sobre nomes, formatação e organização: nomes de recursos e variáveis em um padrão (por exemplo, minúsculas com hífen ou sublinhado), estrutura de pastas igual em todos os módulos, arquivos com papéis fixos (variáveis, saídas, principal), comentários que explicam o PORQUÊ e não o óbvio. Um formatador e um lint no pipeline aplicam isso automaticamente, sem discussão em cada revisão. O ganho é previsibilidade: quem abre qualquer módulo sabe onde procurar, e a revisão se concentra no que importa, como a segurança.'
          ),
          sl(
            'Registro de decisão de arquitetura (ADR)',
            'ADR é a sigla de Architecture Decision Record, um texto curto, versionado no repositório, que registra UMA decisão: contexto, a decisão tomada, as alternativas descartadas e as consequências. Exemplo: "usar sub-redes privadas por padrão: contexto, decisão, alternativas, consequências". Daqui a um ano, quando alguém perguntar por que o módulo não permite banco público, a resposta está no repositório, e não na memória de quem saiu do time. ADRs são numerados, nunca apagados (uma decisão revista ganha um novo ADR que substitui o anterior) e não contêm segredos.'
          ),
          sl(
            'Gerador de tabela de documentação (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. variaveis e saidas descrevem a interface de um módulo fictício. tabela_variaveis monta a tabela em Markdown; a coluna Obrigatória é "sim" quando não há valor padrão (None). O último trecho é uma verificação de pipeline: lista variáveis sem descrição.',
            `variaveis = [
    {"nome": "nome", "tipo": "texto", "padrao": None, "descricao": "Nome do recurso (sem dados pessoais)."},
    {"nome": "backup_dias", "tipo": "numero", "padrao": 7, "descricao": "Dias de retencao do backup."},
    {"nome": "publico", "tipo": "booleano", "padrao": False, "descricao": "Expoe o recurso na internet; manter False salvo excecao aprovada."},
    {"nome": "etiqueta_extra", "tipo": "texto", "padrao": "", "descricao": ""},
]
saidas = [
    {"nome": "id", "descricao": "Identificador do recurso criado."},
    {"nome": "endereco_privado", "descricao": "Endereco interno do recurso."},
]

def tabela_variaveis(vs):
    linhas = ["| Nome | Tipo | Padrao | Obrigatoria | Descricao |", "|---|---|---|---|---|"]
    for v in vs:
        obrigatoria = "sim" if v["padrao"] is None else "nao"
        padrao = "-" if v["padrao"] is None else str(v["padrao"])
        linhas.append(f"| {v['nome']} | {v['tipo']} | {padrao} | {obrigatoria} | {v['descricao']} |")
    return "\\n".join(linhas)

def tabela_saidas(ss):
    linhas = ["| Nome | Descricao |", "|---|---|"]
    linhas += [f"| {s['nome']} | {s['descricao']} |" for s in ss]
    return "\\n".join(linhas)

print("## Entradas")
print(tabela_variaveis(variaveis))
print()
print("## Saidas")
print(tabela_saidas(saidas))
print()
sem_descricao = [v["nome"] for v in variaveis if not v["descricao"]]
print("variaveis sem descricao:", sem_descricao)

# Saída (executada de verdade):
# ## Entradas
# | Nome | Tipo | Padrao | Obrigatoria | Descricao |
# |---|---|---|---|---|
# | nome | texto | - | sim | Nome do recurso (sem dados pessoais). |
# | backup_dias | numero | 7 | nao | Dias de retencao do backup. |
# | publico | booleano | False | nao | Expoe o recurso na internet; manter False salvo excecao aprovada. |
# | etiqueta_extra | texto |  | nao |  |
# 
# ## Saidas
# | Nome | Descricao |
# |---|---|
# | id | Identificador do recurso criado. |
# | endereco_privado | Endereco interno do recurso. |
# 
# variaveis sem descricao: ['etiqueta_extra']`
          ),
          sl(
            'Lendo o resultado',
            'A saída é uma tabela Markdown pronta para colar no README: nome e tipo de cada entrada, valor padrão, se é obrigatória (só "nome" é, porque não tem padrão) e a descrição; depois a tabela de saídas. A última linha detecta que etiqueta_extra não tem descrição: num pipeline real, isso faria a etapa falhar, forçando a documentar antes do merge. Documentação gerada a partir do código nunca fica fora de sincronia com as variáveis. A parte humana continua necessária: o PORQUÊ, os exemplos e os cuidados de segurança, e os ADRs registram as decisões que nenhuma ferramenta infere do código.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que deve constar no README de um módulo?', 'a', [
          'Uso, entradas, saídas e exemplo.',
          'Os valores dos segredos usados nos testes, para que qualquer pessoa consiga reproduzir o ambiente.',
          'O histórico completo das conversas do time durante o desenvolvimento do módulo.',
          'Só o nome do módulo e a data da última alteração feita no repositório principal.'
        ], 'O README responde para que serve, como usar, o que entra e o que sai. Segredos não pertencem à documentação, o histórico de conversas não é útil e só nome e data não ensinam a usar.'),
        mcq('q2', 'Por que documentar cada variável com tipo, padrão e descrição?', 'c', [
          'Para que o plano execute mais rápido, já que a ferramenta lê o README antes de aplicar.',
          'Para evitar que o módulo tenha valores padrão, porque a documentação os substitui por completo.',
          'Para que quem usa o módulo saiba o que informar e o que acontece quando não informar nada.',
          'Para dispensar os testes do módulo, já que a descrição comprova o funcionamento esperado.'
        ], 'A documentação orienta o uso e os riscos de cada parâmetro. Ela não acelera o plano, não substitui padrões e não comprova funcionamento: testes continuam necessários.'),
        mcq('q3', 'O que é um registro de decisão de arquitetura (ADR)?', 'c', [
          'Uma planilha de custos mensais mantida fora do repositório por pessoas da área financeira.',
          'Um arquivo de estado que guarda a arquitetura atual dos recursos criados na nuvem.',
          'Um texto curto, versionado com o código, que diz qual decisão foi tomada, por quê, e quais alternativas foram descartadas.',
          'Um comentário no código com o nome de quem tomou a decisão e a data da reunião.'
        ], 'ADR preserva o porquê das decisões, perto do código. Planilha de custos, estado e comentário solto com nome e data não registram contexto nem alternativas.'),
        fill('q4', 'Qual valor indica, na simulação, que uma variável não tem valor padrão (e portanto é obrigatória)?', `obrigatoria = "sim" if v["padrao"] is ___ else "nao"`, ['None'], 'None indica ausência de valor padrão; quem usa o módulo precisa informar a variável.'),
        mcq('q5', 'Como o gerador da simulação decide se uma variável é obrigatória?', 'b', [
          'Quando o tipo dela é texto, pois textos são obrigatórios em módulos de infraestrutura.',
          'Quando ela não tem valor padrão, e por isso a pessoa que usa o módulo precisa informá-la.',
          'Quando a descrição tem mais de dez palavras, o que indica que o parâmetro é importante.',
          'Quando o nome da variável começa com letra maiúscula, o que identifica as entradas principais.'
        ], 'Sem padrão, o módulo não tem valor para usar, então a entrada é obrigatória. Tipo, tamanho da descrição e letra inicial não determinam isso.'),
        mcq('q6', 'Qual é a vantagem de gerar a tabela de documentação a partir do código?', 'c', [
          'Ela dispensa a necessidade de escrever qualquer descrição em linguagem natural para as variáveis.',
          'Ela deixa o módulo mais rápido ao ser executado pelo pipeline de entrega.',
          'Ela não fica desatualizada em relação às variáveis.',
          'Ela garante que o módulo é seguro, pois foi produzida por uma ferramenta automática.'
        ], 'A tabela gerada acompanha o código. As descrições ainda precisam ser escritas, o desempenho do módulo não muda e documentação gerada não é prova de segurança.'),
        mcq('q7', 'Por que adotar convenções de código (nomes, formatação, estrutura de pastas)?', 'b', [
          'Porque as ferramentas de IaC se recusam a executar códigos que usem nomes diferentes entre arquivos do mesmo projeto, exibindo um erro de padronização.',
          'Elas tornam o código previsível e mais fácil de revisar, e um formatador ou lint no pipeline as aplica sem discussão a cada pull request.',
          'Porque padronizar nomes substitui a necessidade de revisão por outra pessoa.',
          'Porque elas reduzem o custo mensal dos recursos criados pelo módulo na nuvem.'
        ], 'Convenções reduzem esforço de leitura e deixam a revisão para o que importa. Não há recusa técnica por nomes, a revisão continua necessária e custo não depende de estilo.'),
        fill('q8', 'Na sigla ADR, a letra R vem de Architecture Decision ___.', `Architecture Decision ___ (ADR)`, ['Record', 'Registro'], 'ADR é Architecture Decision Record: um registro versionado de uma decisão, com contexto, alternativas e consequências.')
      ]
    },
    {
      id: 'ici-50-migrar-entre-ferramentas-e-lock-in',
      title: 'Migrar entre ferramentas e lock-in',
      goal: 'Entender migração entre ferramentas ou formatos, conversão e reimportação, dependência de ferramenta e de provedor, e o papel dos padrões abertos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é lock-in',
            'Lock-in (aprisionamento) é a dependência tão forte de uma ferramenta ou de um provedor que sair dela se torna caro ou difícil. Há dois tipos. De ferramenta: o código está escrito na linguagem de uma ferramenta de IaC, o estado está no formato dela, os módulos só rodam nela. De provedor: o código usa serviços exclusivos de um provedor de nuvem, sem equivalente em outro. Atenção: lock-in não é "bom" nem "ruim" por si só. Todo código depende de alguma ferramenta; o ponto é conhecer o custo de saída e decidir de olhos abertos. Esta lição não compara ferramentas nem recomenda nenhuma: ela ensina a pensar na migração.'
          ),
          sl(
            'Como migrar com segurança',
            'Três ideias. 1) Inventariar: liste o que existe, o que é portável (recursos genéricos como redes, armazenamento, regras) e o que é específico do provedor. 2) Converter o código, de forma manual ou com assistência de conversores quando existirem, e REIMPORTAR a infraestrutura existente para o novo estado: importar significa dizer à nova ferramenta "este recurso que já existe é este bloco de código", sem recriá-lo. Apagar e recriar causa interrupção e pode perder dados. 3) Validar: o plano da nova ferramenta sobre a infraestrutura existente deve mostrar "sem mudanças"; só então se desliga o fluxo antigo. Faça por partes e em ambiente de teste primeiro.'
          ),
          sl(
            'Padrões abertos e como reduzir o custo de saída',
            'Padrões abertos são formatos e interfaces documentados publicamente, que qualquer ferramenta pode ler: dados em JSON ou YAML, a API declarativa de um orquestrador de contêineres, imagens de contêiner em formato padronizado. Usá-los reduz o custo de trocar de ferramenta, mas NÃO elimina a dependência de serviços específicos de um provedor, e nem garante migração sem adaptação. Boas práticas: separar no código o que é portável do que é específico, mantendo o específico em módulos isolados; guardar um modelo neutro dos requisitos (por exemplo, "armazenamento cifrado e privado") independente da sintaxe; documentar decisões em ADRs; e testar a migração antes de precisar dela.'
          ),
          sl(
            'Conversão e ida-e-volta (executadas)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Um modelo neutro (dicionário) descreve recursos. para_formato_a converte para um estilo de blocos declarativos fictício; de_formato_a faz o caminho de volta (a reimportação conceitual); json.dumps gera o formato B (JSON). nao_portaveis lista atributos que só existem em um provedor. O teste final compara o modelo original com o que voltou: a conversão não pode perder informação.',
            `import json

neutro = {"recursos": [
    {"tipo": "armazenamento", "nome": "docs-exemplo", "cifrado": True, "publico": False},
    {"tipo": "rede", "nome": "rede-principal", "faixa": "10.20.0.0/16"},
    {"tipo": "fila", "nome": "eventos", "extensao_do_provedor": True},
]}
PORTAVEIS = {"tipo", "nome", "cifrado", "publico", "faixa"}

def para_formato_a(modelo):
    linhas = []
    for r in modelo["recursos"]:
        linhas.append('recurso "' + r["tipo"] + '" "' + r["nome"] + '" {')
        for chave, valor in r.items():
            if chave not in ("tipo", "nome"):
                linhas.append("  " + chave + " = " + json.dumps(valor))
        linhas.append("}")
    return "\\n".join(linhas)

def de_formato_a(texto):
    recursos, atual = [], None
    for linha in texto.splitlines():
        linha = linha.strip()
        if linha.startswith("recurso"):
            _, tipo, nome, _ = linha.split()
            atual = {"tipo": tipo.strip('"'), "nome": nome.strip('"')}
        elif linha == "}":
            recursos.append(atual)
        elif " = " in linha:
            chave, valor = linha.split(" = ", 1)
            atual[chave] = json.loads(valor)
    return {"recursos": recursos}

def nao_portaveis(modelo):
    return [(r["nome"], sorted(set(r) - PORTAVEIS)) for r in modelo["recursos"] if set(r) - PORTAVEIS]

texto = para_formato_a(neutro)
print(texto)
print("--- formato B (JSON) ---")
print(json.dumps(neutro["recursos"][0], indent=2))
print("ida e volta igual ao original?", de_formato_a(texto) == neutro)
print("nao portaveis:", nao_portaveis(neutro))

# Saída (executada de verdade):
# recurso "armazenamento" "docs-exemplo" {
#   cifrado = true
#   publico = false
# }
# recurso "rede" "rede-principal" {
#   faixa = "10.20.0.0/16"
# }
# recurso "fila" "eventos" {
#   extensao_do_provedor = true
# }
# --- formato B (JSON) ---
# {
#   "tipo": "armazenamento",
#   "nome": "docs-exemplo",
#   "cifrado": true,
#   "publico": false
# }
# ida e volta igual ao original? True
# nao portaveis: [('eventos', ['extensao_do_provedor'])]`
          ),
          sl(
            'Lendo o resultado',
            'O modelo neutro virou blocos no estilo A e JSON no estilo B: o mesmo conteúdo em duas sintaxes, mostrando que o importante é o modelo, e não a sintaxe. A conversão de ida e volta devolveu exatamente o modelo original, prova de que nada foi perdido; é o mesmo critério do "plano sem mudanças" depois de uma migração real. A última linha lista o recurso "eventos", cujo atributo extensao_do_provedor só existe em um provedor: é a parte do código que custaria reescrever numa troca, e por isso vale isolá-la e documentá-la.'
          ),
          sl(
            'Resumo',
            'Lock-in é custo de saída, a conhecer e decidir, não um defeito. Para migrar: inventariar, converter, reimportar sem recriar, validar com plano sem mudanças, por partes e em teste primeiro. Padrões abertos e código isolado por responsabilidade ajudam, mas não eliminam dependências de serviços específicos. Sintaxes e comandos de importação de cada ferramenta variam: consulte a documentação da ferramenta na versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é lock-in?', 'b', [
          'Um bloqueio do arquivo de estado enquanto um apply está em execução, para evitar duas aplicações simultâneas.',
          'Dependência tão forte de uma ferramenta ou provedor que sair dela fica caro ou difícil.',
          'Uma regra que impede o pipeline de aplicar mudanças fora do horário comercial.',
          'A prática de fixar a versão dos módulos no arquivo de travamento.'
        ], 'Lock-in é custo de saída. O bloqueio de estado, a regra de horário e a fixação de versões são conceitos diferentes que só lembram a palavra lock.'),
        mcq('q2', 'Ao migrar para outra ferramenta, como fazer com que recursos já existentes passem a ser gerenciados por ela sem recriá-los?', 'a', [
          'Reimportá-los para o novo estado.',
          'Apagá-los e recriá-los pela nova ferramenta, aceitando a interrupção do serviço e a perda de dados.',
          'Copiar o arquivo de estado da ferramenta antiga para a nova, sem conversão do formato.',
          'Esperar que a nova ferramenta descubra sozinha os recursos existentes na conta.'
        ], 'Importar associa um recurso existente a um bloco de código sem recriá-lo. Recriar causa interrupção, estados de ferramentas diferentes não são intercambiáveis, e a descoberta automática não acontece.'),
        mcq('q3', 'Qual é o melhor critério para concluir que uma migração terminou bem?', 'a', [
          'O plano da nova ferramenta, rodado sobre a infraestrutura existente, mostra "sem mudanças", ou seja, declarado e real coincidem.',
          'O código novo tem menos linhas que o antigo e é mais agradável de ler.',
          'O pipeline antigo foi desligado e ninguém abriu chamado nos primeiros dias.',
          'O número de recursos no estado novo é maior que o do estado antigo.'
        ], 'Plano sem mudanças mostra que o novo código descreve exatamente o que existe. Estética, ausência de chamados e quantidade de recursos não provam equivalência.'),
        fill('q4', 'Qual função do módulo json a simulação usa para converter o dicionário em texto JSON?', `print(json.___(neutro["recursos"][0], indent=2))`, ['dumps'], 'json.dumps converte um dicionário Python em uma string JSON (o formato B da simulação).'),
        mcq('q5', 'Por que separar no código o que é portável do que é específico do provedor?', 'd', [
          'Para impedir que a ferramenta use qualquer recurso específico de um provedor de nuvem.',
          'Porque recursos específicos do provedor não podem ser versionados no repositório.',
          'Porque o código portável dispensa o arquivo de estado em qualquer circunstância.',
          'Para saber o custo real de uma saída e isolar as partes que mudariam numa migração.'
        ], 'Isolar o específico torna o custo visível e delimitado. Não se proíbe seu uso, ele pode ser versionado normalmente e o estado continua necessário.'),
        mcq('q6', 'Qual afirmação sobre padrões abertos é adequada?', 'b', [
          'Usar padrões abertos garante que qualquer código migra sem adaptação.',
          'Formatos e interfaces abertos reduzem o custo de trocar de ferramenta, mas não eliminam a dependência de serviços específicos de um provedor.',
          'Padrões abertos tornam desnecessário testar a migração antes de aplicá-la.',
          'Padrões abertos só existem em ferramentas do mesmo fabricante.'
        ], 'Padrões abertos ajudam, mas não são mágica. Garantia total, dispensa de testes ou exclusividade de fabricante contradizem a ideia de aberto e de custo de saída.'),
        mcq('q7', 'Qual é o primeiro passo ao planejar uma migração?', 'd', [
          'Apagar o estado antigo para não haver conflito com o novo, antes de qualquer teste.',
          'Escolher a ferramenta nova pela fama, antes de levantar os requisitos da infraestrutura.',
          'Converter todo o código de uma só vez e aplicar direto em produção.',
          'Inventariar o que existe e o que é portável.'
        ], 'Sem inventário não se sabe o tamanho nem o risco. Apagar o estado, escolher antes dos requisitos e converter tudo de uma vez em produção são caminhos arriscados.'),
        fill('q8', 'Qual operador a simulação usa para checar se a conversão de ida e volta reproduziu o modelo original?', `print("ida e volta igual?", de_formato_a(texto) ___ neutro)`, ['=='], 'O operador == compara os dois dicionários; True significa que a conversão não perdeu informação.')
      ]
    },
    {
      id: 'ici-51-conformidade-e-lgpd-em-iac',
      title: 'Conformidade e LGPD em IaC',
      goal: 'Ver como a infraestrutura como código pode impor criptografia, região, retenção e acesso, manter trilha de auditoria e gerar evidências automáticas, com ressalva jurídica.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Visão geral e ressalva',
            'Conformidade é demonstrar que a organização segue regras (leis, normas, contratos, políticas internas). No Brasil, a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018) trata do uso de dados pessoais. IMPORTANTE: esta lição é uma visão geral técnica e NÃO substitui orientação jurídica. Quais obrigações se aplicam, como cumpri-las e o que comprova o cumprimento são questões para a área jurídica e de privacidade da organização. O que a engenharia de infraestrutura pode fazer é implementar CONTROLES TÉCNICOS de forma consistente e demonstrável. Normas e certificações (como a ISO/IEC 27001, o SOC 2 ou o PCI DSS) são citadas só como exemplos de referência: nada aqui afirma que algo "é conforme" a elas.'
          ),
          sl(
            'Controles que o código pode impor',
            'Quatro controles típicos. Criptografia: dados cifrados em repouso e em trânsito, com chaves bem guardadas. Região: dados armazenados só nas regiões permitidas pela organização (a localização dos dados pode ter implicação regulatória, a confirmar com o jurídico). Retenção: tempo mínimo e máximo de guarda de registros e backups, definido pela organização, sem guardar além do necessário. Controle de acesso: privilégio mínimo, acesso privado, revisão periódica. Cada um vira uma política como código: o pipeline lê o plano e rejeita o que viola, antes do apply, como você já viu no auditor e nos guardrails.'
          ),
          sl(
            'Trilha de auditoria e evidências automáticas',
            'Trilha de auditoria é o registro de quem fez o quê e quando (mudanças de infraestrutura e acessos), mantido com proteção contra alteração. Evidência é a prova de que um controle estava ativo: um resultado de verificação, com data, versão da política e conjunto verificado. Gerar evidências automaticamente a cada execução do pipeline substitui capturas de tela manuais e antigas. Ao guardar evidências, aplique minimização: use identificadores de recursos e papéis, não dados pessoais, e restrinja quem as lê. Um hash do conjunto de resultados ajuda a perceber alterações posteriores.'
          ),
          sl(
            'Verificador com evidência (executado)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. Os valores da política são FICTÍCIOS (cada organização define os seus). verificar compara cada recurso com a política (região, cifra, acesso público, retenção mínima e auditoria). O resultado é gravado como evidência em JSON, com um hash SHA-256 do conteúdo (aqui, os 12 primeiros caracteres) para detectar alterações. O programa sai com código 1 se houver violação.',
            `import hashlib
import json

POLITICA = {"versao": "1", "regioes": {"regiao-a"}, "retencao_minima_dias": 30}
recursos = [
    {"nome": "dados-app", "regiao": "regiao-a", "cifrado": True, "publico": False, "retencao_dias": 90, "auditoria": True},
    {"nome": "exportacao-x", "regiao": "regiao-c", "cifrado": True, "publico": False, "retencao_dias": 10, "auditoria": True},
    {"nome": "logs-app", "regiao": "regiao-a", "cifrado": False, "publico": False, "retencao_dias": 30, "auditoria": False},
]

def verificar(r):
    violacoes = []
    if r["regiao"] not in POLITICA["regioes"]:
        violacoes.append("regiao nao permitida")
    if not r["cifrado"]:
        violacoes.append("sem criptografia")
    if r["publico"]:
        violacoes.append("acesso publico")
    if r["retencao_dias"] < POLITICA["retencao_minima_dias"]:
        violacoes.append("retencao abaixo do minimo")
    if not r["auditoria"]:
        violacoes.append("auditoria desligada")
    return violacoes

resultados = {r["nome"]: verificar(r) for r in recursos}
evidencia = {"politica": POLITICA["versao"], "resultados": resultados}
texto = json.dumps(evidencia, sort_keys=True, ensure_ascii=False)
for nome, v in resultados.items():
    print(f"{nome:<13}", "OK" if not v else "; ".join(v))
print("hash da evidencia:", hashlib.sha256(texto.encode("utf-8")).hexdigest()[:12])
raise SystemExit(1 if any(resultados.values()) else 0)

# Saída (executada de verdade; código de saída 1):
# dados-app     OK
# exportacao-x  regiao nao permitida; retencao abaixo do minimo
# logs-app      sem criptografia; auditoria desligada
# hash da evidencia: 9f4b7d1012f9`
          ),
          sl(
            'Lendo o resultado e limites',
            'dados-app cumpre tudo. exportacao-x tem duas violações (região fora da lista e retenção de 10 dias, abaixo do mínimo de 30); logs-app tem duas (sem criptografia e auditoria desligada). A evidência registra a versão da política e o resultado, e o hash curto permite perceber se o arquivo for alterado depois. O que o verificador NÃO faz: não prova conformidade legal, não avalia base legal, finalidade, consentimento nem contratos; apenas confere controles técnicos escolhidos pela organização. Quem define a política (regiões, prazos) deve ser a área responsável, com apoio jurídico; os números aqui são ilustrativos.'
          ),
          sl(
            'Resumo',
            'Use IaC para tornar os controles técnicos repetíveis: criptografia, região, retenção e acesso como política no pipeline; trilha de auditoria protegida; evidências geradas a cada execução, sem dados pessoais desnecessários. Mantenha a ressalva: isso AJUDA a demonstrar controles, mas não equivale a estar em conformidade com uma lei ou norma. Consulte a área jurídica e de privacidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Como a infraestrutura como código pode ajudar nas obrigações de proteção de dados pessoais?', 'a', [
          'Impondo por política, no pipeline, criptografia, região permitida, retenção e controle de acesso, e gerando trilha de auditoria; isso não substitui a orientação jurídica.',
          'Garantindo, por si só, que a organização está em conformidade com a lei.',
          'Dispensando a necessidade de uma pessoa ou área responsável pelo tratamento de dados.',
          'Substituindo os contratos e as políticas de privacidade por arquivos de código.'
        ], 'IaC implementa controles técnicos de modo consistente e demonstrável, mas conformidade envolve processos, contratos e avaliação jurídica. As outras alternativas atribuem à ferramenta um poder que ela não tem.'),
        mcq('q2', 'Para que serve uma verificação automática de retenção mínima de 30 dias nos registros?', 'a', [
          'Para barrar recursos configurados com retenção menor do que a definida pela organização.',
          'Para apagar automaticamente qualquer dado com mais de 30 dias de idade na conta.',
          'Para aumentar o desempenho dos registros ao reduzir a quantidade de dados lidos pelas consultas do time de operação.',
          'Para comprovar que os dados pessoais foram anonimizados corretamente pela aplicação.'
        ], 'A política confere se a configuração respeita o mínimo definido pela organização. Ela não apaga dados, não otimiza desempenho e não avalia anonimização.'),
        mcq('q3', 'O que é uma evidência automática?', 'd', [
          'Uma captura de tela tirada à mão no painel pelo time antes de cada auditoria externa.',
          'Um e-mail em que o time afirma que tudo está de acordo com as regras estabelecidas.',
          'Uma senha compartilhada com a auditoria para que ela confira os recursos diretamente no painel.',
          'Resultado de verificações gerado pelo pipeline e guardado.'
        ], 'Evidência automática é o resultado de uma verificação gerado a cada execução, com data e versão da política. Capturas manuais, declarações e senhas compartilhadas não são automáticas nem seguras.'),
        fill('q4', 'Qual número da política da simulação define a retenção mínima, em dias?', `POLITICA = {"versao": "1", "regioes": {"regiao-a"}, "retencao_minima_dias": ___}`, ['30'], 'A política fictícia exige 30 dias de retenção; cada organização define o seu valor com apoio da área responsável.'),
        mcq('q5', 'Na simulação, exportacao-x está em regiao-c, a política só permite regiao-a, e a retenção é de 10 dias (mínimo 30). Qual o resultado?', 'b', [
          'Só retenção, porque a região é verificada só em recursos de produção.',
          'Duas violações, região e retenção, e o recurso é reprovado até ser corrigido pela equipe.',
          'Sem violação, pois dados já cifrados dispensam a verificação de região e de retenção.',
          'Só região, porque a retenção é verificada depois do apply e não no plano.'
        ], 'Cada regra é verificada de forma independente: região e retenção violam a política. Cifra não compensa as demais regras e a simulação verifica tudo antes do apply.'),
        mcq('q6', 'A trilha de auditoria precisa guardar o nome completo e o e-mail de quem agiu?', 'd', [
          'Sim, o nome completo e o e-mail de quem agiu devem aparecer em texto simples.',
          'Sim, desde que o registro fique em um arquivo local na máquina de quem aplicou.',
          'Depende só da ferramenta de IaC usada, e não da política de privacidade.',
          'Não: identificadores de papel ou pseudônimos já bastam para rastrear quem agiu.'
        ], 'Minimização: identificadores como usuario-a ou nomes de papel permitem rastrear sem expor pessoas. As demais opções espalham dados pessoais ou ignoram a política de privacidade.'),
        mcq('q7', 'Um colega diz: "passamos em todas as verificações automáticas, logo estamos em conformidade com a LGPD". Qual a resposta adequada?', 'a', [
          'As verificações cobrem controles técnicos que ajudam, mas conformidade também depende de processos, contratos e base legal, e deve ser avaliada com orientação jurídica.',
          'Correto: verificações automáticas bastam para estar em conformidade com a lei.',
          'Correto, desde que o relatório seja assinado digitalmente pelo próprio pipeline.',
          'Incorreto, porque a lei proíbe o uso de verificações automáticas em qualquer caso.'
        ], 'Controles técnicos são parte do quadro, não o todo. Afirmar conformidade só pelo pipeline, ou proibir verificações, extrapola o que a lei e a técnica permitem afirmar.'),
        fill('q8', 'Na simulação, qual chave de POLITICA lista as regiões permitidas para os recursos?', `if r["regiao"] not in POLITICA["___"]:
    violacoes.append("regiao nao permitida")`, ['regioes'], 'A chave regioes guarda o conjunto de regiões aceitas; recurso fora dele viola a política.')
      ]
    },
    {
      id: 'ici-52-antipadroes-e-quando-nao-usar-iac',
      title: 'Antipadrões e quando não usar IaC',
      goal: 'Reconhecer antipadrões (módulo faz-tudo, abstração prematura, estado gigante, aplicar na máquina pessoal, painel como atalho) e avaliar quando o custo de IaC não compensa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Antipadrão: módulo faz-tudo',
            'Antipadrão é uma solução que parece boa e causa problema recorrente. O módulo "faz-tudo" é um único módulo gigante, com dezenas de parâmetros, que cria rede, banco, aplicação e permissões juntos. Sintomas: ninguém entende todas as entradas, qualquer mudança arrisca quebrar partes sem relação, é impossível testar e reaproveitar só uma parte. ALTERNATIVA: módulos pequenos e coesos, cada um com uma responsabilidade (rede, banco, aplicação), compostos por quem os usa; entradas poucas, com padrões seguros e documentadas.'
          ),
          sl(
            'Abstração prematura e estado gigante',
            'Abstração prematura: criar uma camada genérica "que esconde a ferramenta" antes de existirem dois ou três casos reais. Ela generaliza no escuro, fica complicada e erra o formato dos casos que vêm depois. ALTERNATIVA: duplicar um pouco no início e extrair um módulo quando o padrão se repetir de verdade. Estado gigante: guardar tudo (todos os ambientes e componentes) em um só arquivo de estado. Consequências: bloqueio e plano lentos para todos, uma falha afeta recursos sem relação com a mudança e o acesso ao estado é amplo demais. ALTERNATIVA: dividir o estado por ambiente e por componente, com acesso restrito a cada um.'
          ),
          sl(
            'Máquina pessoal e painel como atalho',
            'Aplicar da máquina pessoal: rodar apply do próprio computador, com credenciais pessoais. Riscos: ninguém revisa, o ambiente local pode ter versões diferentes, credenciais poderosas ficam no equipamento da pessoa e não há trilha confiável. ALTERNATIVA: aplicar pelo pipeline, com papel próprio, credenciais temporárias e aprovação. Painel como atalho: mexer direto no painel da nuvem "só para resolver rápido". Resultado: deriva e mudanças sem revisão. ALTERNATIVA: mudar pelo código; em emergência real, usar acesso de emergência com prazo e registro e, logo depois, absorver a mudança no código ou reverter.'
          ),
          sl(
            'Quando o custo de IaC não compensa',
            'IaC tem custo: aprender, escrever, revisar, manter módulos, estado, pipeline. Compensa quando há repetição, vários ambientes, mais de uma pessoa, vida longa, exigência de auditoria ou recuperação rápida. Pode NÃO compensar em: experimento descartável de uma pessoa, evento de uso único, protótipo que será jogado fora, recurso criado uma vez e nunca mais tocado. Nesses casos, um comando simples ou o painel (com anotação do que foi feito) pode ser a escolha racional. Atenção: "descartável" some rápido; o que virar produção precisa ir para o código. E o painel nunca dispensa segurança: acesso mínimo, sem acesso público por padrão e registros.'
          ),
          sl(
            'Pontuação heurística (executada)',
            'Simulação didática em Python puro: o conceito é o mesmo, a ferramenta real é muito mais complexa. vale_a_pena soma um ponto por critério: repetido três vezes ou mais, dois ou mais ambientes, duas ou mais pessoas, vida útil de seis meses ou mais. É uma heurística de estudo, não uma regra oficial: serve para discutir o custo, não para decidir sozinha. Os casos são fictícios.',
            `def vale_a_pena(vezes_repetido, ambientes, pessoas, vida_util_meses):
    pontos = 0
    if vezes_repetido >= 3:
        pontos += 1
    if ambientes >= 2:
        pontos += 1
    if pessoas >= 2:
        pontos += 1
    if vida_util_meses >= 6:
        pontos += 1
    return pontos

casos = {
    "laboratorio descartavel de uma pessoa": (1, 1, 1, 1),
    "servidor de um evento unico": (1, 1, 2, 1),
    "aplicacao com dev e prod, 2 pessoas": (2, 2, 2, 12),
    "plataforma com varios ambientes e equipes": (5, 3, 6, 36),
}
for nome, criterios in casos.items():
    pontos = vale_a_pena(*criterios)
    if pontos >= 3:
        veredito = "IaC compensa"
    elif pontos == 2:
        veredito = "avaliar o custo com o time"
    else:
        veredito = "provavelmente nao compensa"
    print(f"{pontos} ponto(s) - {nome}: {veredito}")

# Saída (executada de verdade):
# 0 ponto(s) - laboratorio descartavel de uma pessoa: provavelmente nao compensa
# 1 ponto(s) - servidor de um evento unico: provavelmente nao compensa
# 3 ponto(s) - aplicacao com dev e prod, 2 pessoas: IaC compensa
# 4 ponto(s) - plataforma com varios ambientes e equipes: IaC compensa`
          ),
          sl(
            'Lendo o resultado e resumo',
            'O laboratório descartável soma 0 ponto e o evento único soma 1: provavelmente não compensa. A aplicação com dev e prod e duas pessoas soma 3 (dois ambientes, duas pessoas, vida longa): compensa. A plataforma grande soma 4. Um resultado de 2 pontos pediria conversa: avaliar o custo com o time. Não existe nota de corte oficial: o importante é perguntar sobre repetição, ambientes, pessoas, duração e auditoria. Resumo dos antipadrões e das saídas: faz-tudo, módulos pequenos; abstração prematura, extrair depois; estado gigante, dividir; máquina pessoal, pipeline; painel como atalho, mudar pelo código.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que caracteriza um módulo "faz-tudo"?', 'b', [
          'Um módulo que expõe poucas entradas e uma única saída, e cria um recurso da nuvem.',
          'Um único módulo com dezenas de parâmetros que cria rede, banco e aplicação juntos, difícil de testar e de reaproveitar.',
          'Um módulo que só é usado em dev e não é promovido para produção.',
          'Um módulo cujo README foi gerado automaticamente a partir das variáveis.'
        ], 'Faz-tudo é o módulo gigante e acoplado. Pouca responsabilidade, uso restrito a dev e README gerado não definem o antipadrão.'),
        mcq('q2', 'Uma equipe cria uma camada genérica que "esconde" a ferramenta antes de ter dois casos reais de uso. Qual é o antipadrão e qual a alternativa?', 'b', [
          'Estado gigante: a alternativa é guardar tudo em um único arquivo de estado com mais recursos.',
          'Abstração prematura: é melhor duplicar um pouco e extrair o módulo quando o padrão se repetir em casos reais.',
          'Painel como atalho: a alternativa é criar a camada genérica também no painel da nuvem, para que as mudanças sejam feitas nos dois lugares.',
          'Módulo faz-tudo: a alternativa é acrescentar mais parâmetros para cobrir os casos futuros.'
        ], 'Generalizar antes de haver casos reais é abstração prematura; a saída é esperar a repetição. As outras opções nomeiam outros antipadrões ou propõem agravar o problema.'),
        mcq('q3', 'Qual é a alternativa a aplicar o código a partir da máquina pessoal?', 'c', [
          'Usar uma máquina pessoal diferente, reservada aos deploys de produção.',
          'Compartilhar as credenciais pessoais com o time para que qualquer pessoa possa aplicar.',
          'Pipeline com papel próprio.',
          'Aplicar à noite, quando há menos pessoas usando o ambiente.'
        ], 'O pipeline dá revisão, auditoria e credenciais temporárias. Trocar de máquina, compartilhar credenciais ou mudar o horário mantêm ou ampliam o risco.'),
        fill('q4', 'Na simulação, a pontuação mínima para o veredito "IaC compensa" é de ___ pontos.', `if pontos >= ___:
    veredito = "IaC compensa"`, ['3'], 'Com 3 ou mais critérios atendidos a heurística indica que o custo de IaC tende a compensar.'),
        mcq('q5', 'Por que um estado gigante, com todos os ambientes e componentes em um só arquivo, é um problema?', 'a', [
          'Bloqueio e plano lentos para todos, e um erro afeta recursos sem relação com a mudança.',
          'Porque o arquivo de estado deixa de poder ser cifrado quando tem muitos recursos.',
          'Porque o estado grande impede o uso de módulos na mesma conta.',
          'Porque o estado grande é recriado do zero a cada commit no repositório, o que apaga o histórico de mudanças dos recursos.'
        ], 'O estado único acopla tudo: quem altera bloqueia os outros e o alcance de um erro cresce. As alternativas inventam limitações técnicas que não existem.'),
        mcq('q6', 'Alguém alterou um recurso direto no painel "só para resolver rápido". Qual é a alternativa recomendada ao atalho?', 'c', [
          'Proibir qualquer acesso ao painel, até para consulta, e aplicar as correções de emergência só no dia seguinte.',
          'Manter o painel como fonte da verdade e atualizar o código só quando sobrar tempo.',
          'Fazer a mudança pelo código e pelo pipeline; em emergência, mexer com registro e prazo e depois absorver no código ou reverter.',
          'Apagar o recurso e recriá-lo toda vez que alguém mexer no painel.'
        ], 'A saída é manter o código como fonte da verdade, com um caminho de emergência controlado e a reconciliação posterior. Proibir tudo, inverter a fonte da verdade ou recriar sempre são extremos que não resolvem.'),
        mcq('q7', 'Em qual situação o custo de IaC provavelmente não compensa?', 'c', [
          'Em ambientes com várias equipes que recriam a mesma infraestrutura toda semana, com muita repetição.',
          'Em plataformas com dev, homologação e produção que precisam ser parecidos entre si.',
          'Em um experimento descartável de uma pessoa só.',
          'Em infraestruturas que exigem trilha de auditoria para cada mudança feita.'
        ], 'Experimento descartável tem pouca repetição, vida curta e uma pessoa. As outras situações são justamente aquelas em que repetição, paridade e auditoria fazem IaC compensar.'),
        fill('q8', 'Complete o veredito da simulação para pontuação alta: IaC ___.', `if pontos >= 3:
    veredito = "IaC ___"`, ['compensa'], 'Pontuação alta indica que repetição, ambientes, pessoas e vida útil justificam o custo de IaC.')
      ]
    },
  ]
};

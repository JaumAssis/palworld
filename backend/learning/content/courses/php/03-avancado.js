// Módulo "Avançado" do curso de PHP — parte A (lições 1 a 21): internals, memória, OPcache/JIT, workers, Fibers, FFI,
// arquitetura (hexagonal, DDD, CQRS, monólito modular), padrões, metaprogramação, frameworks, APIs, mensageria,
// resiliência, bancos em escala e cache. Ver ../../index.js para o formato e a validação de boot.
// Código PHP puro foi executado de verdade (PHP 8.2, SQLite em memória); frameworks, Swoole, brokers e bancos
// externos são ilustrativos e marcados como tal. Dados fictícios, segredos como placeholders, sem versões nem
// estatísticas; LGPD apenas em visão geral, sem substituir orientação jurídica.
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
  id: 'avancado-php',
  levelKey: 'advanced',
  order: 3,
  title: 'Avançado',
  subtitle: 'Zend Engine, memória, OPcache e JIT, workers e Fibers, FFI, hexagonal/DDD/CQRS, metaprogramação, frameworks, APIs, mensageria, resiliência, bancos em escala e cache',
  accent: '#777bb4',
  lessons: [
    {
      id: 'pha-01-php-por-dentro-zend-engine-e-opcodes',
      title: 'PHP por dentro: Zend Engine e opcodes',
      goal: 'Entender como o PHP transforma código-fonte em opcodes executados pela Zend VM, o que é um zval com contagem de referência e por que o modelo "compartilha nada" molda a arquitetura.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Do arquivo .php ao resultado',
            'Quando você roda um script, o PHP não lê linha por linha executando texto. O motor (Zend Engine) passa por etapas: o analisador léxico quebra o texto em TOKENS; o parser monta uma AST (árvore sintática abstrata); o compilador converte a AST em OPCODES; e a Zend VM (máquina virtual) executa esses opcodes. Tudo isso acontece na memória, a cada execução, a não ser que o OPcache guarde o resultado compilado (próximas lições). Entender o pipeline explica erros de sintaxe, desempenho e ferramentas de análise.',
            `código-fonte -> tokens -> AST -> opcodes -> Zend VM -> saída`
          ),
          sl(
            'Tokens: a primeira etapa (executado)',
            'Um token é a menor unidade com significado: uma palavra reservada, uma variável, um número, um operador. A função token_get_all() (extensão tokenizer) expõe exatamente o que o analisador léxico enxerga. Cada item é um array [id, texto] ou um caractere solto. É assim que ferramentas simples de formatação e de busca de código funcionam. Saída real (PHP 8.2 usado neste curso; os nomes dos tokens podem variar entre versões):',
            `<?php
$codigo = '<?php $a = 1 + 2; echo $a;';
foreach (token_get_all($codigo) as $t) {
    echo is_array($t) ? token_name($t[0]) . ' ' . json_encode($t[1]) : 'CHAR ' . $t, "\\n";
}
// saída (trecho):
// T_OPEN_TAG "<?php "
// T_VARIABLE "$a"
// CHAR =
// T_LNUMBER "1"
// CHAR +
// T_LNUMBER "2"
// CHAR ;
// T_ECHO "echo"`
          ),
          sl(
            'AST: a estrutura do programa',
            'O parser usa os tokens para construir uma AST: uma árvore em que cada nó é uma construção da linguagem (atribuição, soma, chamada de função). A AST representa a ESTRUTURA, sem a formatação. Por isso PHPStan, Psalm, Rector e a biblioteca PHP-Parser (por nome) trabalham em cima da AST: conseguem entender o código sem executá-lo, o que permite análise estática e refatoração automática. Como o arquivo inteiro é analisado ANTES de executar, um erro de sintaxe no fim do arquivo impede que qualquer linha anterior rode: não sai nem o primeiro echo.'
          ),
          sl(
            'Opcodes e a Zend VM',
            'O compilador transforma a AST em uma lista de opcodes: instruções simples e de baixo nível, como somar, atribuir, chamar função, retornar. A Zend VM é o laço que lê cada opcode e executa a ação correspondente. Conhecer os opcodes ajuda a entender por que certas construções são mais baratas e a ler a saída de ferramentas de depuração (extensões como VLD, ou o OPcache com diretivas de debug, por nome). Neste ambiente o OPcache NÃO está carregado, então a listagem abaixo é ilustrativa, não executada aqui.',
            `// ILUSTRATIVO, não executado aqui (formato simplificado)
// $a = 1 + 2; echo $a;
//   ASSIGN  !0, 3      (a soma 1 + 2 foi dobrada em 3 na compilação)
//   ECHO    !0
//   RETURN  1
// "!0" = primeira variável compilada ($a)`
          ),
          sl(
            'zval e contagem de referência',
            'Cada valor PHP vive em uma estrutura chamada zval: guarda o TIPO (inteiro, string, array, objeto...) e o valor ou um ponteiro para ele. Valores maiores (strings, arrays, objetos) têm um contador de referências (refcount): quantas variáveis apontam para o mesmo dado. Atribuir $b = $a não copia a string: apenas aumenta o contador. Quando o contador chega a ZERO, a memória é liberada na hora. É por isso que PHP libera memória sem pausas longas de coletor na maioria dos casos. A próxima lição detalha ciclos e copy-on-write.'
          ),
          sl(
            'Por que PHP "compartilha nada"',
            'No modelo clássico (PHP-FPM) cada requisição começa com um estado vazio: variáveis, objetos, conexões e constantes de usuário nascem e morrem junto com a requisição. Vantagens: isolamento (um erro ou vazamento de memória não contamina a próxima requisição), simplicidade (sem threads compartilhando objetos) e escala horizontal fácil. Custos: bootstrap repetido (carregar framework, container, configuração a cada requisição) e nenhum dado em variáveis sobrevive entre requisições: o que precisa persistir vai para banco, cache, sessão ou fila. Essa característica explica a existência do OPcache e dos workers persistentes das lições seguintes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a ordem correta das etapas que o PHP percorre ao executar um script?', 'a', [
          'Tokens, AST, opcodes e execução pela Zend VM',
          'AST, tokens, execução direta e só depois a geração de opcodes',
          'Opcodes, tokens, AST e execução pelo sistema operacional',
          'Execução linha a linha do texto, com a AST montada só se houver erro'
        ], 'O texto vira tokens, o parser monta a AST, o compilador gera opcodes e a Zend VM os executa. As outras ordens invertem etapas, e o PHP não interpreta o texto diretamente nem entrega a execução ao sistema operacional.'),
        mcq('q2', 'Um arquivo tem um echo na linha 1 e um erro de sintaxe na linha 50. O que acontece ao executá-lo?', 'c', [
          'O echo da linha 1 é exibido e a execução para ao chegar na linha 50',
          'O echo é exibido e o erro só aparece se display_errors estiver ligado',
          'Nada é executado: o arquivo é compilado por inteiro e o erro de sintaxe barra a execução antes do echo',
          'O PHP ignora a linha com erro e continua executando as demais linhas'
        ], 'A compilação acontece sobre o arquivo todo antes da execução; erro de sintaxe é detectado nessa fase e nenhuma linha roda. Execução parcial só ocorreria em linguagens interpretadas linha a linha, e o PHP não pula linhas inválidas.'),
        mcq('q3', 'O que a função token_get_all() devolve?', 'a', [
          'A lista de tokens que o analisador léxico reconhece no texto',
          'A lista de opcodes que o compilador gerou para o código informado, pronta para a Zend VM',
          'O valor final calculado pelo código informado, depois de executado pela Zend VM',
          'A AST completa do código, em forma de objetos aninhados prontos para análise'
        ], 'Ela expõe a etapa léxica: tokens com id e texto. Não gera opcodes (etapa posterior), não executa o código e não monta AST; ferramentas como PHP-Parser constroem a AST em cima dos tokens.'),
        fill('q4', 'Complete com o nome das instruções de baixo nível que a Zend VM executa.', `código-fonte -> tokens -> AST -> ___ -> Zend VM`, ['opcodes', 'opcode'], 'O compilador converte a AST em opcodes, a lista de instruções que a Zend VM percorre.'),
        mcq('q5', 'Depois de $b = $a; sendo $a uma string muito grande, o que ocorre com a memória?', 'a', [
          'O PHP incrementa o refcount do mesmo dado; a cópia real só ocorre se uma das variáveis for modificada',
          'O PHP copia a string inteira imediatamente, dobrando o uso de memória',
          'O PHP move a string para $b e deixa $a vazia',
          'O PHP grava a string em disco e mantém só um ponteiro em cada variável'
        ], 'Contagem de referência faz as duas variáveis apontarem para o mesmo dado; a duplicação é adiada até a escrita (copy-on-write). Copiar na hora seria desperdício, mover quebraria $a, e disco não faz parte do modelo.'),
        mcq('q6', 'Uma equipe guarda o carrinho do usuário em uma variável global esperando que ele "sobreviva" até a próxima requisição sob PHP-FPM. O que vai acontecer?', 'a', [
          'O valor se perde, pois o estado nasce e morre com cada requisição; é preciso usar sessão, banco ou cache',
          'O valor persiste enquanto o servidor web estiver ligado',
          'O valor persiste, mas só para o mesmo navegador por causa dos cookies',
          'O valor persiste até o OPcache ser reiniciado'
        ], 'No modelo compartilha-nada, variáveis morrem ao fim da requisição; o que precisa durar vai para armazenamento externo. Cookies só identificam o cliente, e o OPcache guarda código compilado, não variáveis do usuário.'),
        mcq('q7', 'Qual é um benefício direto do modelo "compartilha nada" do PHP-FPM?', 'd', [
          'O bootstrap do framework é executado apenas uma vez para todas as requisições',
          'Objetos podem ser compartilhados com segurança entre requisições simultâneas',
          'Conexões de banco ficam abertas e reaproveitadas automaticamente por todos os processos',
          'Um vazamento de memória ou estado sujo numa requisição não contamina as seguintes'
        ], 'Cada requisição recomeça limpa, o que isola falhas. O bootstrap repetido é um CUSTO do modelo; compartilhar objetos e reaproveitar conexões automaticamente são características de workers persistentes, vistos adiante.'),
        fill('q8', 'Complete com a função que expõe os tokens do analisador léxico.', `$tokens = ___('<?php echo 1;');`, ['token_get_all'], 'token_get_all() pertence à extensão tokenizer e devolve os tokens do código informado.')
      ]
    },
    {
      id: 'pha-02-gerenciamento-de-memoria-e-gc',
      title: 'Gerenciamento de memória e coletor de lixo',
      goal: 'Dominar contagem de referências, ciclos, o coletor de ciclos, copy-on-write, memory_limit e técnicas (como generators) para processar grandes volumes sem estourar memória.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Contagem de referências',
            'Na lição anterior vimos que strings, arrays e objetos têm um refcount. A regra é simples: cada nova referência o incrementa, cada unset ou saída de escopo o decrementa, e ao chegar a zero a memória é liberada imediatamente. Na grande maioria dos programas isso basta, e é por isso que scripts de requisição curta quase não precisam pensar em memória. O problema aparece quando o contador NUNCA chega a zero.'
          ),
          sl(
            'Ciclos e o coletor de ciclos',
            'Se o objeto A guarda uma referência para B e B guarda uma referência para A, mesmo depois de remover todas as variáveis externas cada um ainda é apontado pelo outro: o refcount fica em 1 e a contagem sozinha não libera nada. Isso é um ciclo. O PHP tem um coletor de ciclos (GC) que, de tempos em tempos, procura grupos de objetos que só apontam entre si e os libera. Você também pode forçá-lo com gc_collect_cycles(). Em scripts curtos o ciclo é irrelevante; em workers e comandos de longa duração ele vira vazamento real.',
            `<?php
class No { public ?No $outro = null; public string $dados = ''; }
gc_disable();
$antes = memory_get_usage();
for ($i = 0; $i < 1000; $i++) {
    $a = new No(); $b = new No();
    $a->dados = str_repeat('x', 1000);
    $a->outro = $b; $b->outro = $a;   // ciclo
}
unset($a, $b);
$depois = memory_get_usage();
echo gc_collect_cycles() > 0 ? 'coletou ciclos' : 'nada', "\\n";
echo memory_get_usage() < $depois ? 'memória liberada' : 'sem efeito', "\\n";
// saída real:
// coletou ciclos
// memória liberada`
          ),
          sl(
            'memory_limit e como medir',
            'A diretiva memory_limit define o teto de memória por execução; passar dele causa erro fatal. Para medir use memory_get_usage() (uso atual) e memory_get_peak_usage() (maior valor já atingido): o pico é o número que importa para dimensionar o limite. Meça antes de aumentar o limite às cegas: subir memory_limit esconde o problema e multiplica o custo por processo (cada worker do FPM pode usar esse teto ao mesmo tempo). Erro comum: carregar um arquivo ou uma consulta inteira em um array "porque funciona com 100 linhas" e quebrar com 1 milhão.'
          ),
          sl(
            'Copy-on-write e arrays grandes',
            'Atribuir um array a outra variável não o copia: as duas apontam para o mesmo dado até que uma delas seja alterada; só então o PHP duplica (copy-on-write). Passar arrays grandes como argumento de função, portanto, é barato quando a função só lê, e caro se ela modifica. Mas um array de milhões de elementos ocupa muita memória por si só, por causa do custo por elemento. Medido aqui: após $y = $x o uso praticamente não muda; após $y[] = 1 ele cresce.',
            `$x = range(1, 100000); $base = memory_get_usage();
$y = $x;   // quase 0 bytes a mais
$y[] = 1;  // aqui ocorre a duplicação
// saída real da medição: apos atribuir: quase 0 / apos escrever: cresceu`
          ),
          sl(
            'Generators para economizar memória',
            'Um generator é uma função com yield: em vez de construir a lista inteira, devolve um valor por vez, sob demanda, mantendo só o estado atual. Ideal para ler arquivos grandes, percorrer resultados de banco e produzir sequências longas. O ganho é de memória (pico quase constante), não de velocidade. Medido aqui: somar 1 milhão de números com generator manteve o pico pequeno, enquanto range() de 1 milhão de elementos elevou o pico para dezenas de megabytes.',
            `function gerar(int $n) { for ($i = 0; $i < $n; $i++) yield $i; }
$s = 0;
foreach (gerar(1_000_000) as $v) { $s += $v; }
echo $s;   // 499999500000 (saída real; pico de memória pequeno)`
          ),
          sl(
            'Boas práticas em processos longos',
            'Em workers e comandos de longa duração: processar em lotes (chunks) e liberar o lote ao fim; evitar caches estáticos que só crescem; quebrar ciclos (referências fracas com WeakMap/WeakReference ou limpando as propriedades); reiniciar o worker após N tarefas ou ao passar de um limite de memória, deixando o supervisor subir outro. Monitore memory_get_peak_usage por tarefa e registre em log (sem dados pessoais). Reiniciar periodicamente é um cinto de segurança, não substitui achar o vazamento.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que dois objetos que se referenciam mutuamente não são liberados pela contagem de referências?', 'd', [
          'O PHP só libera objetos quando o script termina e o processo é encerrado pelo servidor',
          'Objetos com propriedades públicas não possuem refcount, portanto não são liberados sozinhos',
          'A contagem de referências só se aplica a strings e a arrays, mas não a instâncias de classes',
          'Cada um mantém o refcount do outro em pelo menos 1, então nenhum chega a zero'
        ], 'No ciclo cada objeto é apontado pelo outro, então o contador não zera e só o coletor de ciclos pode agir. A liberação acontece sim antes do fim do script em casos normais; objetos têm refcount; e a contagem vale para arrays e objetos também.'),
        mcq('q2', 'Um comando de fila roda por dias e a memória sobe devagar a cada tarefa. Qual é a primeira medida de diagnóstico mais adequada?', 'a', [
          'Registrar memory_get_peak_usage por tarefa e procurar ciclos ou estruturas que só crescem',
          'Aumentar o memory_limit até que o aviso de memória esgotada deixe de aparecer nos logs do worker',
          'Desligar o coletor de ciclos com gc_disable() para ganhar desempenho e reduzir o uso de memória',
          'Trocar todos os arrays do código por strings serializadas para que ocupem menos espaço por item'
        ], 'Medir revela onde a memória cresce. Aumentar o limite apenas adia o estouro e multiplica o consumo por worker; desligar o GC piora o vazamento por ciclos; trocar arrays por strings não ataca a causa.'),
        mcq('q3', 'Uma função recebe um array de 1 milhão de itens apenas para somar seus valores, sem alterá-lo. O que acontece com a memória na chamada?', 'c', [
          'O array é copiado por inteiro na chamada, dobrando o consumo de memória enquanto ela durar',
          'O array é movido para a função e deixa de existir na variável do chamador após a chamada',
          'Nada é duplicado: os dois lados compartilham o dado até alguma escrita',
          'O PHP grava o array em um arquivo temporário para que a função consiga ler os elementos'
        ], 'Copy-on-write adia a cópia até a primeira escrita; como a função só lê, o dado é compartilhado. Cópia imediata, mover e arquivo temporário não fazem parte do modelo de argumentos.'),
        fill('q4', 'Complete com a função que força a execução do coletor de ciclos.', `$liberados = ___();`, ['gc_collect_cycles'], 'gc_collect_cycles() executa o coletor de ciclos e devolve quantos ciclos foram liberados.'),
        mcq('q5', 'Você precisa processar um CSV de milhões de linhas, gravando cada linha transformada em outro destino. Qual abordagem mantém o pico de memória baixo?', 'b', [
          'Carregar o arquivo inteiro com file() e depois aplicar array_map sobre todas as linhas lidas',
          'Ler e processar linha a linha com um generator, sem montar o array completo',
          'Aumentar o memory_limit para o dobro do tamanho do arquivo e então carregá-lo de uma vez',
          'Usar range() para indexar as linhas antes da leitura e manter todas em um array único'
        ], 'O generator entrega um item por vez e descarta o anterior. file() e array_map exigem tudo em memória, aumentar o limite só empurra o problema, e range() cria outro array grande.'),
        mcq('q6', 'O que memory_get_peak_usage() informa?', 'b', [
          'A memória livre que ainda resta até alcançar o valor configurado em memory_limit no php.ini',
          'O maior consumo de memória atingido desde o início do script',
          'O consumo médio de memória do processo, calculado ao longo de toda a execução do script',
          'A memória total da máquina que está em uso por todos os processos do sistema operacional'
        ], 'Retorna o pico já alcançado, o valor útil para dimensionar o limite. A memória restante, a média e a memória da máquina inteira são outras informações, não fornecidas por essa função.'),
        mcq('q7', 'Um worker é reiniciado automaticamente depois de 500 tarefas. Qual é o papel correto dessa prática?', 'a', [
          'Limitar o dano de vazamentos remanescentes, enquanto se investiga e corrige a causa',
          'Substituir a necessidade de medir o consumo de memória, já que o reinício resolve qualquer vazamento',
          'Impedir que ciclos de referência existam no código, pois o processo recomeça sem objetos antigos',
          'Fazer o OPcache descartar o código compilado e recompilar os scripts com menos uso de memória'
        ], 'Reinício periódico é uma proteção operacional, não uma correção. Não elimina ciclos, não dispensa medição e não tem relação com o descarte do OPcache.'),
        fill('q8', 'Complete com a palavra-chave que transforma uma função em generator.', `function ids() { for ($i = 1; $i <= 3; $i++) { ___ $i; } }`, ['yield'], 'yield devolve um valor e suspende a função, que retoma do mesmo ponto na próxima iteração.')
      ]
    },
    {
      id: 'pha-03-opcache-e-jit-em-profundidade',
      title: 'OPcache e JIT em profundidade',
      goal: 'Entender o que o OPcache guarda, como ele valida arquivos, o que é preload e quando o JIT realmente ajuda, aprendendo a medir antes de otimizar.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que o OPcache resolve',
            'Sem OPcache, a cada requisição o PHP relê o arquivo, gera tokens, AST e opcodes de novo. O OPcache guarda os opcodes já compilados em memória compartilhada entre os processos do FPM: a segunda requisição em diante pula toda a compilação. Em aplicações com framework (centenas de arquivos) o ganho é grande e é a primeira otimização de produção. Importante: o OPcache guarda CÓDIGO compilado, não dados nem variáveis do usuário, então o modelo compartilha-nada continua valendo.'
          ),
          sl(
            'Validação de timestamps e deploy',
            'O OPcache precisa saber quando um arquivo mudou. Com opcache.validate_timestamps ligado, ele confere a data de modificação a cada intervalo (opcache.revalidate_freq): conveniente em desenvolvimento. Em produção, muitas equipes desligam a validação para evitar custo e fazem o deploy criando uma nova pasta de release e recarregando o FPM ou chamando opcache_reset(), garantindo que código antigo e novo não se misturem. Erro comum: desligar a validação e esquecer de reiniciar após o deploy, ficando com o código antigo em memória. Os nomes das diretivas existem na documentação da versão em uso: confira-a. Aqui o OPcache não está carregado, então o trecho é ilustrativo.',
            `; ILUSTRATIVO, não executado aqui (php.ini de produção)
opcache.enable=1
opcache.memory_consumption=<MB suficiente para todo o código>
opcache.validate_timestamps=0   ; deploy recarrega o FPM
opcache.max_accelerated_files=<maior que o nº de arquivos>`
          ),
          sl(
            'Preload',
            'O preload (opcache.preload) executa um script na subida do servidor que carrega classes escolhidas para a memória permanentemente, disponíveis a todas as requisições sem custo de carga. Benefício: menos trabalho por requisição para classes muito usadas do framework. Riscos: mudanças nessas classes exigem reiniciar o PHP; classes pré-carregadas ficam fixas; e o script de preload roda com os privilégios do processo, então só deve carregar código do próprio projeto. É uma otimização fina: meça antes de adotar e confira a documentação da sua versão, pois há restrições (por exemplo, dependências de classes carregadas em ordem).'
          ),
          sl(
            'JIT em conceito',
            'O JIT (compilação sob demanda) traduz trechos quentes de opcodes para código de máquina nativo, pulando a interpretação da Zend VM. Ele pode acelerar código CPU-bound: laços numéricos, processamento de imagem, simulações. Mas aplicações web típicas passam a maior parte do tempo esperando banco, rede e disco, e nesses casos o JIT ajuda pouco ou nada, além de aumentar a complexidade e o consumo de memória. O JIT depende do OPcache, e as opções variam conforme a versão: leia a documentação antes de ligar.'
          ),
          sl(
            'Medir em vez de supor (executado)',
            'Otimização sem medição é palpite. Use hrtime(true) (relógio monotônico, em nanossegundos) em um laço grande, repita a medição e compare médias; uma única rodada varia por carga da máquina. Meça também em condições parecidas com produção (OPcache ligado, dados realistas). O exemplo mostra o padrão; os valores mudam a cada execução e por máquina, então não os tome como referência.',
            `function medir(callable $f, int $n): float {
    $t = hrtime(true);
    for ($i = 0; $i < $n; $i++) $f($i);
    return (hrtime(true) - $t) / 1e6;   // milissegundos
}
$a = medir(fn($i) => $i % 7, 200000);
$b = medir(fn($i) => $i % 7, 200000);
// saída real: tipo float; as duas medições NÃO são iguais (varia por execução)
// ini_get('opcache.enable_cli') -> false neste ambiente`
          ),
          sl(
            'Roteiro prático de otimização',
            '1) Meça o gargalo (perfil, traces, métricas) antes de mexer. 2) Ligue o OPcache em produção com dimensionamento adequado: é o ganho mais barato. 3) Reduza trabalho por requisição: cache, menos consultas, menos autoload desnecessário. 4) Considere preload e workers persistentes se o bootstrap domina. 5) Só então avalie o JIT, e apenas para cargas CPU-bound, comparando antes e depois. Cuidado com microbenchmarks que não representam o uso real.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que o OPcache armazena na memória compartilhada?', 'b', [
          'As variáveis de cada usuário, para reaproveitar os valores entre uma requisição e a seguinte',
          'Os opcodes já compilados dos scripts, evitando recompilar a cada requisição',
          'As respostas HTTP completas das páginas mais acessadas, entregues sem executar o PHP novamente',
          'Os resultados das consultas SQL mais frequentes, evitando idas repetidas ao servidor de banco'
        ], 'O OPcache guarda código compilado. Variáveis, respostas HTTP e resultados de SQL são dados que exigem cache de aplicação, HTTP ou banco, não o OPcache.'),
        mcq('q2', 'Em produção, com opcache.validate_timestamps desligado, uma equipe publica um novo release mas continua vendo comportamento antigo. Qual é a causa mais provável?', 'd', [
          'O navegador está guardando o PHP em cache local',
          'O preload sempre sobrescreve o código novo com o antigo',
          'O JIT bloqueia a leitura de arquivos alterados',
          'O OPcache segue servindo o código compilado antigo porque ninguém recarregou o FPM nem resetou o cache'
        ], 'Sem validação, o OPcache não percebe mudanças; o deploy deve recarregar o FPM ou resetar o cache. Navegadores não guardam PHP, o preload não escolhe versões e o JIT não bloqueia leitura de arquivos.'),
        mcq('q3', 'Qual carga tende a se beneficiar mais do JIT?', 'b', [
          'Uma API que passa quase todo o tempo esperando o banco',
          'Um laço numérico pesado, limitado por CPU',
          'Um endpoint que só lê um arquivo estático do disco',
          'Uma rotina que aguarda resposta de um serviço externo'
        ], 'O JIT acelera a execução de código quente, ou seja, CPU-bound. Se o tempo é de espera de banco, disco ou rede, a velocidade do interpretador não é o gargalo.'),
        fill('q4', 'Complete com a função de relógio monotônico, em nanossegundos, usada para medições.', `$inicio = ___(true);`, ['hrtime'], 'hrtime(true) devolve o tempo monotônico em nanossegundos, adequado para medir durações sem sofrer ajustes do relógio do sistema.'),
        mcq('q5', 'Qual é um risco do preload?', 'c', [
          'Ele impede o OPcache de funcionar',
          'Ele compartilha variáveis de usuário entre requisições',
          'Alterar classes pré-carregadas exige reiniciar o PHP para valer, e erros no script de preload afetam a subida',
          'Ele desativa o autoload do Composer'
        ], 'Classes pré-carregadas ficam fixas até o reinício, e o script roda na subida. O preload complementa o OPcache, não carrega dados de usuário e não desativa o autoload.'),
        mcq('q6', 'Antes de ligar o JIT em um serviço web, o que é mais recomendável?', 'a', [
          'Medir o gargalo real e comparar o desempenho com e sem JIT em carga parecida com a de produção',
          'Ligar o JIT em todos os servidores de uma vez e observar se os usuários começam a reclamar',
          'Desligar o OPcache para que o JIT assuma sozinho toda a compilação e o cache de código',
          'Aumentar o memory_limit para o dobro, já que o JIT consome memória para guardar o código nativo'
        ], 'A decisão deve se basear em medição. Ligar às cegas é arriscado, o JIT depende do OPcache e o memory_limit não tem relação direta com o benefício.'),
        mcq('q7', 'Por que repetir a medição várias vezes ao comparar duas implementações?', 'a', [
          'O tempo varia entre execuções por causa de carga da máquina, cache de CPU e agendamento',
          'O PHP escolhe um algoritmo diferente de ordenação ou de laço a cada nova rodada de medição',
          'A função hrtime só devolve um valor confiável a partir da segunda chamada dentro do script',
          'O OPcache descarta o código compilado depois de cada medição e precisa recompilá-lo na seguinte'
        ], 'Ruído do ambiente faz uma rodada única enganar. O PHP não troca o algoritmo, hrtime funciona desde a primeira chamada e o OPcache não descarta o código após medir.'),
        fill('q8', 'Complete com o nome da diretiva que liga ou desliga a conferência da data de modificação dos arquivos no OPcache.', `opcache.___ = 0`, ['validate_timestamps'], 'opcache.validate_timestamps controla se o OPcache confere se os arquivos mudaram; em produção costuma ficar desligado com deploy que recarrega o FPM.')
      ]
    },
    {
      id: 'pha-04-ciclo-de-vida-fpm-x-processos-persistentes',
      title: 'Ciclo de vida: FPM x processos persistentes',
      goal: 'Distinguir o modelo uma-requisição-um-estado do FPM de workers persistentes, identificar o vazamento de dados entre usuários por estado compartilhado e aplicar a correção.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Dois modelos de execução',
            'No PHP-FPM, um processo atende uma requisição por vez e, ao fim dela, todo o estado de userland (variáveis, objetos, estáticos) é descartado. Em um worker persistente (um processo que sobe a aplicação uma vez e atende milhares de requisições em sequência) o framework é carregado uma única vez e reaproveitado: ganha-se muito desempenho, mas o estado passa a SOBREVIVER entre requisições. Quem escreveu código pensando em FPM pode ter, sem saber, escrito código que vaza dados quando roda em worker.'
          ),
          sl(
            'O perigo: estado compartilhado entre requisições',
            'Propriedades estáticas, singletons, variáveis globais e caches em memória de classe vivem tanto quanto o processo. Se uma requisição grava "usuário atual" em um estático e a próxima requisição, de outro usuário, não o sobrescreve (por exemplo, uma requisição anônima), ela lerá os dados do usuário anterior. Isso é vazamento de dados entre usuários: falha grave de confidencialidade e, com dados pessoais, de conformidade com a LGPD. A simulação abaixo roda em PHP puro e mostra o problema.',
            `final class UsuarioAtual { public static ?string $id = null; }
function tratar(array $req): string {
    if (isset($req['usuario'])) UsuarioAtual::$id = $req['usuario'];
    return 'ola ' . (UsuarioAtual::$id ?? 'anonimo');
}
echo tratar(['usuario' => 'ana']), "\\n";   // ola ana
echo tratar([]), "\\n";                      // requisição anônima
// saída real:
// ola ana
// ola ana    <- VAZOU: a segunda requisição enxergou a usuária anterior`
          ),
          sl(
            'A correção: estado por requisição',
            'A solução é manter o estado em um objeto de contexto criado a cada requisição e passado explicitamente (ou resolvido por um container que é reiniciado a cada requisição), em vez de em estáticos. O contexto é descartado ao fim da requisição, restaurando o isolamento do FPM. Marcar o contexto como imutável (readonly) ajuda a evitar que alguém o altere no meio do caminho.',
            `final class Contexto { public function __construct(public readonly ?string $id = null) {} }
function tratarSeguro(array $req): string {
    $c = new Contexto($req['usuario'] ?? null);
    return 'ola ' . ($c->id ?? 'anonimo');
}
echo tratarSeguro(['usuario' => 'ana']), "\\n";
echo tratarSeguro([]), "\\n";
// saída real:
// ola ana
// ola anonimo   <- cada requisição tem o seu estado`
          ),
          sl(
            'Singletons, containers e serviços com estado',
            'Um serviço singleton (uma instância única no container) é seguro quando é SEM estado de requisição: um cliente de e-mail configurado, um formatador. Fica perigoso quando guarda dados de quem está logado, do tenant atual, da requisição corrente ou acumula listas em memória. Regra prática: serviços compartilhados não guardam dados por requisição; o que varia por requisição entra como argumento ou em um objeto de contexto de vida curta. Caches em memória precisam de limite de tamanho e de expiração, ou crescem para sempre.'
          ),
          sl(
            'Conexões persistentes e recursos',
            'Em worker persistente, conexões de banco podem ficar abertas entre requisições, evitando o custo de reconectar: ótimo, mas exige tratar conexões que caem (reconectar quando o servidor fecha por inatividade), transações abertas esquecidas (uma requisição que falha no meio e deixa transação aberta contamina a seguinte) e configurações de sessão alteradas (como fuso horário ou o tenant). Boa prática: ao fim de cada requisição, desfazer transações pendentes, limpar o contexto e conferir a saúde da conexão. Também no FPM existem conexões persistentes (pconnect do PDO) com riscos semelhantes: só use com ciência desses efeitos.'
          ),
          sl(
            'Checklist para código "seguro para worker"',
            'Sem estáticos mutáveis com dados de requisição; sem superglobais lidas em construtores de serviços singleton; sem cache em memória ilimitado; sem recursos (arquivos, conexões, transações) abertos ao fim da requisição; logs sem dados pessoais; testes que enviam duas requisições em sequência com usuários diferentes e conferem que nada vaza. Esse último teste é barato e pega o erro mais caro desta lição.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que diferencia um worker persistente do modelo clássico do FPM?', 'a', [
          'O estado de userland sobrevive entre requisições, porque o processo não termina a cada uma',
          'O worker persistente executa cada requisição em uma máquina diferente, escolhida por um balanceador',
          'O FPM mantém as variáveis globais entre requisições, enquanto o worker persistente as zera sozinho',
          'O worker persistente dispensa o PHP e executa apenas código nativo compilado de outra linguagem'
        ], 'No worker o processo continua vivo e o estado permanece, o que é fonte de ganho e de risco. No FPM o estado é descartado por requisição, ao contrário do que a terceira opção afirma.'),
        mcq('q2', 'Uma API usa UsuarioAtual::$id estático e roda em worker persistente. Uma requisição sem login chega logo após a de uma usuária autenticada. Qual é o resultado provável?', 'd', [
          'A requisição anônima recebe erro 404 automaticamente, porque o estático ainda está preenchido',
          'O PHP zera o estático ao fim de cada requisição, então o resultado será sempre anônimo',
          'O OPcache isola as propriedades estáticas de cada requisição, impedindo qualquer vazamento',
          'A requisição anônima enxerga a identidade da usuária anterior, vazando dados'
        ], 'Estáticos duram o tempo do processo; sem sobrescrita, o valor antigo permanece. O PHP e o OPcache não reiniciam estáticos em workers persistentes, e 404 não tem relação com o problema.'),
        mcq('q3', 'Qual correção elimina o vazamento do exemplo estudado?', 'c', [
          'Trocar a propriedade estática por uma constante de classe que receba o id do usuário logado',
          'Colocar o estático dentro de um singleton do container para controlá-lo em um só lugar',
          'Criar um objeto de contexto por requisição e passá-lo explicitamente',
          'Chamar gc_collect_cycles() ao fim de cada requisição para limpar as propriedades estáticas'
        ], 'Estado por requisição restaura o isolamento. Constante não guarda valores variáveis, singleton mantém o mesmo problema e o GC só libera ciclos, não limpa estáticos.'),
        fill('q4', 'Complete com o modificador que impede a alteração de uma propriedade após a construção do contexto.', `public function __construct(public ___ ?string $id = null) {}`, ['readonly'], 'readonly permite atribuir a propriedade só uma vez, na construção, deixando o contexto imutável.'),
        mcq('q5', 'Qual serviço é seguro como singleton em um worker persistente?', 'c', [
          'Um carrinho de compras que acumula os itens do cliente em uma propriedade de instância',
          'Um serviço que guarda o tenant atual em uma propriedade para usar nas chamadas seguintes',
          'Um cliente HTTP configurado, sem guardar dados de usuário nem de requisição',
          'Um cache de resultados por usuário mantido em um array sem limite de tamanho nem expiração'
        ], 'Serviços sem estado de requisição podem ser compartilhados. Carrinho, tenant atual e cache por usuário sem limite carregam dados que variam por requisição ou crescem sem controle.'),
        mcq('q6', 'Uma requisição falha no meio e deixa uma transação de banco aberta na conexão persistente do worker. Qual é o risco?', 'c', [
          'O PHP faz rollback automático antes da próxima requisição, sem risco',
          'A conexão é fechada pelo OPcache',
          'A requisição seguinte usa a mesma conexão dentro da transação pendente, com efeitos inesperados',
          'Nenhum, pois cada requisição abre sua própria conexão por definição'
        ], 'Conexão reaproveitada leva consigo o estado da transação; é preciso desfazê-la ao fim da requisição. O OPcache não administra conexões e o reaproveitamento é justamente o ponto do worker.'),
        mcq('q7', 'Qual teste detecta de forma barata o vazamento de estado entre requisições?', 'd', [
          'Medir apenas o tempo médio de resposta',
          'Executar o PHPStan sem nenhuma regra personalizada',
          'Reiniciar o worker antes de cada deploy',
          'Enviar duas requisições em sequência com usuários diferentes e verificar que a segunda não vê dados da primeira'
        ], 'Reproduzir a sequência de requisições expõe diretamente o problema. Tempo de resposta, análise estática genérica e reinício em deploy não verificam isolamento de dados.'),
        fill('q8', 'Complete com a palavra-chave que declara uma propriedade pertencente à classe e compartilhada por todas as instâncias, fonte do vazamento estudado.', `public ___ ?string $id = null;`, ['static'], 'static faz a propriedade pertencer à classe; o valor dura o tempo do processo, e em worker persistente atravessa requisições.')
      ]
    },
    {
      id: 'pha-05-workers-persistentes-swoole-roadrunner-frankenphp',
      title: 'Workers persistentes: Swoole, RoadRunner, FrankenPHP',
      goal: 'Conhecer as opções de workers persistentes, seus benefícios e riscos, e como garantir reset de estado entre requisições.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que workers persistentes',
            'No FPM, o framework é inicializado (autoload, container, configuração, rotas) a cada requisição. Em um worker persistente essa inicialização ocorre uma vez e o processo atende muitas requisições em laço. O resultado típico é menos latência e mais requisições por segundo, sobretudo em frameworks pesados. O preço é gerenciar estado e memória, como vimos na lição anterior. As opções abaixo são citadas por nome; nenhuma delas está instalada neste ambiente, então esta lição é ilustrativa, não executada aqui.'
          ),
          sl(
            'As opções por nome',
            'RoadRunner: servidor de aplicação escrito em Go que gerencia pools de workers PHP e conversa com eles. Swoole (e o fork OpenSwoole): extensão de PHP que traz servidor assíncrono e corrotinas embutidos. FrankenPHP: servidor baseado em Caddy que embute o PHP e oferece modo worker. Laravel Octane: camada do Laravel que roda a aplicação sobre Swoole, RoadRunner ou FrankenPHP. Symfony tem integrações de runtime equivalentes. Cada uma tem requisitos, versões e limitações próprias: confira a documentação atual antes de escolher.'
          ),
          sl(
            'Reset de estado entre requisições',
            'A regra do worker é: tudo que for estado de requisição deve ser reiniciado ao fim (ou começo) de cada requisição. Frameworks fornecem ganchos para isso: limpar o container de serviços "por requisição", zerar o usuário autenticado, o tenant, os dados de sessão, os buffers de log e resetar conexões. O que você mesmo escreveu em estáticos e singletons é responsabilidade sua. Um bom projeto torna o reset explícito e testável, com um teste que roda requisições alternadas.',
            `// ILUSTRATIVO, não executado aqui
// ao fim de cada requisição o runtime chama algo como:
$contexto->limpar();        // usuário, tenant, locale
$pdo->rollbackSeNecessario(); // transação pendente
$buffer->descarregar();     // logs/eventos acumulados`
          ),
          sl(
            'Riscos e armadilhas',
            'Vazamento de memória: pequenos acúmulos por requisição viram problema depois de milhares; configure reinício do worker por número de requisições ou limite de memória. Estado vazado entre usuários (a falha mais séria, com impacto de privacidade). Código bloqueante: um worker travado em uma chamada lenta não atende outras; com corrotinas, funções bloqueantes anulam o benefício. Extensões e bibliotecas que assumem FPM (uso de exit(), superglobais, header() direto) podem se comportar mal. Depuração e observabilidade também mudam: logs devem incluir um identificador de requisição.'
          ),
          sl(
            'Corrotinas em conceito',
            'Corrotina é uma função que pode ser suspensa e retomada, deixando outra rodar enquanto espera I/O. No Swoole as corrotinas vêm integradas ao runtime e fazem I/O de rede sem bloquear o worker; em PHP puro o mecanismo equivalente são as Fibers, tema da lição 6. Corrotinas aumentam a concorrência sem threads, mas introduzem risco: duas corrotinas no mesmo worker compartilham o mesmo processo, então estáticos globais podem ser sobrescritos NO MEIO de uma requisição, e não só entre requisições. Por isso, estado por corrotina deve ser isolado de forma explícita.'
          ),
          sl(
            'Quando adotar',
            'Adote workers persistentes quando medições mostrarem que o bootstrap domina a latência, a equipe tiver maturidade em depuração e monitoramento de processos longos, e a base de código for auditada para estado compartilhado. Não adote só por moda: o FPM com OPcache é simples, robusto e, para muitos serviços, suficiente. Comece em um serviço isolado, com métricas de memória e testes de isolamento, e só então expanda.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o principal ganho de um worker persistente em relação ao FPM?', 'c', [
          'Eliminar a necessidade de qualquer banco de dados, já que o estado fica guardado na memória',
          'Garantir o isolamento automático de estado entre requisições, sem trabalho do desenvolvedor',
          'O bootstrap da aplicação ocorre uma vez, reduzindo o trabalho por requisição',
          'Dispensar o uso de OPcache e do autoload, pois o código já fica carregado em memória'
        ], 'O carregamento do framework é reaproveitado. O isolamento de estado, ao contrário, passa a ser responsabilidade do desenvolvedor, e banco e autoload continuam necessários.'),
        mcq('q2', 'Qual destas opções é um servidor de aplicação escrito em Go que gerencia pools de workers PHP?', 'b', [
          'Composer, gerenciador de dependências que baixa pacotes e gera o autoload do projeto',
          'RoadRunner, servidor de aplicação que mantém pools de workers PHP em execução',
          'PHPUnit, framework de testes que executa suítes de testes automatizados do código',
          'Twig, motor de templates que gera HTML a partir de modelos com variáveis e blocos'
        ], 'RoadRunner gerencia workers PHP a partir de um servidor em Go. Composer gerencia dependências, PHPUnit executa testes e Twig é um motor de templates.'),
        mcq('q3', 'Um worker é reaproveitado por 50 mil requisições e a memória cresce lentamente. Qual configuração reduz o dano?', 'a', [
          'Reiniciar o worker após um número de requisições ou ao atingir um limite de memória',
          'Desativar o reset de estado entre requisições, para que menos código seja executado no fim de cada uma',
          'Aumentar indefinidamente o memory_limit, de modo que o processo nunca chegue a ser interrompido',
          'Mover os serviços da aplicação para variáveis estáticas, que são liberadas com mais rapidez'
        ], 'Reinício controlado limita acúmulos. Desativar o reset piora vazamentos, aumentar o limite só adia a falha e estáticos agravam o problema.'),
        fill('q4', 'Complete com o nome do servidor baseado em Caddy que embute o PHP e oferece modo worker.', `// servidor com modo worker: ___`, ['frankenphp'], 'FrankenPHP é construído sobre o Caddy e embute o PHP, com um modo worker para manter a aplicação carregada.'),
        mcq('q5', 'Por que uma chamada bloqueante (por exemplo, uma consulta lenta com função síncrona) é mais problemática em um runtime com corrotinas?', 'a', [
          'Ela trava o worker inteiro e impede que outras corrotinas avancem durante a espera',
          'Ela cria um novo processo do sistema operacional para cada chamada feita pela aplicação',
          'Ela desliga o coletor de ciclos do PHP enquanto a chamada estiver em andamento no worker',
          'Ela é bloqueada pelo OPcache por razões de segurança e a requisição precisa ser refeita'
        ], 'Corrotinas dependem de I/O cooperativo; uma função bloqueante segura o processo todo. Não há criação de processo, nem relação com GC ou OPcache.'),
        mcq('q6', 'Duas corrotinas no mesmo worker usam a mesma propriedade estática para guardar o usuário atual. Qual risco existe?', 'd', [
          'Cada corrotina recebe automaticamente uma cópia isolada do estático',
          'O PHP lança erro ao detectar o segundo acesso',
          'O estático é limpo a cada suspensão',
          'Uma pode sobrescrever o valor enquanto a outra ainda está em andamento, misturando identidades'
        ], 'Estáticos são globais ao processo, então corrotinas intercaladas se atropelam. PHP não isola nem avisa, e a suspensão não limpa estáticos.'),
        mcq('q7', 'Qual critério justifica a adoção de um worker persistente?', 'c', [
          'Todos os frameworks modernos exigem esse modelo',
          'O FPM deixou de funcionar com OPcache ligado',
          'Medições indicam que o bootstrap domina a latência e a base de código foi revisada quanto a estado compartilhado',
          'Porque ele elimina a necessidade de testes de integração'
        ], 'A decisão deve se apoiar em medição e preparo da base de código. Nenhum framework exige workers, o FPM funciona com OPcache e testes continuam necessários.'),
        fill('q8', 'Complete com o nome da camada do Laravel que permite rodar a aplicação sobre Swoole, RoadRunner ou FrankenPHP.', `// Laravel ___ roda a aplicação em worker persistente`, ['octane', 'laravel octane'], 'Laravel Octane executa a aplicação sobre um servidor de workers persistentes como Swoole, RoadRunner ou FrankenPHP.')
      ]
    },
    {
      id: 'pha-06-fibers-e-concorrencia',
      title: 'Fibers e concorrência',
      goal: 'Usar Fibers para suspender e retomar execução, distinguir Fibers de generators e construir um escalonador cooperativo simples, entendendo o papel dos event loops.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Concorrência cooperativa',
            'Concorrência é lidar com várias tarefas que se intercalam, mesmo sem executar ao mesmo tempo. Em PHP, o modelo clássico é um processo por requisição; para fazer várias coisas em um processo (por exemplo, esperar várias respostas de rede), usa-se concorrência COOPERATIVA: cada tarefa decide quando ceder a vez. Não há paralelismo real nem threads: apenas um trecho de código roda de cada vez, e a troca só acontece em pontos explícitos. Isso evita condições de corrida clássicas, mas exige que nenhuma tarefa monopolize o processador.'
          ),
          sl(
            'Fibers: suspender e retomar',
            'Uma Fiber (disponível a partir do PHP 8.1) é uma função que pode ser suspensa no meio, de qualquer profundidade de chamada, e retomada depois. Métodos principais: new Fiber($callable), ->start(...$args) inicia e roda até o primeiro Fiber::suspend(), ->resume() continua do ponto da suspensão, ->isTerminated() informa se acabou e ->getReturn() devolve o valor de retorno. Fiber::suspend($valor) devolve $valor ao código que chamou start/resume. Erro comum: chamar resume() em uma fibra que não está suspensa, o que lança erro.'
          ),
          sl(
            'Fibers x generators',
            'Generators também suspendem execução (yield), mas só a PRÓPRIA função geradora pode ceder; chamadas aninhadas não conseguem, e é preciso propagar yield from a cada nível. A Fiber suspende de dentro de qualquer função chamada, mantendo a pilha de chamadas inteira, por isso funciona bem para bibliotecas assíncronas sem contaminar todas as assinaturas. Regra prática: generator para produzir sequências sob demanda; Fiber para suspender fluxos de controle arbitrários e construir escalonadores.'
          ),
          sl(
            'Um escalonador cooperativo (executado)',
            'O escalonador guarda as fibras, inicia todas e, em rodadas, retoma cada uma até terminar. Cada tarefa cede com Fiber::suspend() depois de cada passo, simulando espera de I/O. Saída real:',
            `final class Escalonador {
    private array $fila = [];
    public function agendar(string $nome, callable $f): void { $this->fila[$nome] = new Fiber($f); }
    public function rodar(): void {
        foreach ($this->fila as $n => $fb) { $fb->start($n); }
        while ($this->fila) {
            foreach ($this->fila as $n => $fb) {
                if ($fb->isTerminated()) { echo "$n terminou: ", $fb->getReturn(), "\\n"; unset($this->fila[$n]); continue; }
                $fb->resume();
            }
        }
    }
}
// tarefas: A (3 passos) e B (2 passos), cada uma cede com Fiber::suspend()
// saída real:
// A passo 1
// B passo 1
// A passo 2
// B passo 2
// A passo 3
// B terminou: 2 passos
// A terminou: 3 passos`
          ),
          sl(
            'Event loops e I/O concorrente',
            'Um event loop é o laço que aguarda eventos (socket pronto para ler, timer vencido) e acorda a tarefa certa. Em PHP, as bibliotecas ReactPHP e Amp (por nome) implementam event loops e, nas versões atuais, usam Fibers para que o código assíncrono pareça sequencial. Com I/O de verdade, o laço não fica girando: delega ao sistema operacional (select/epoll) e só retoma a fibra quando o dado chega. Assim, uma requisição pode esperar várias APIs ao mesmo tempo, em vez de uma após a outra. Esses exemplos de biblioteca são ilustrativos, não executados aqui.'
          ),
          sl(
            'Limites e cuidados',
            'Uma fibra que faz trabalho de CPU pesado ou chama função bloqueante (sleep, consulta síncrona) trava o laço inteiro: a cooperação depende de todos. Exceções dentro de uma fibra propagam para quem chamou start/resume, então trate erros por tarefa. Estado compartilhado ainda exige cuidado: como a troca só ocorre em suspend, você controla onde acontece, mas variáveis estáticas e conexões únicas podem ser usadas por duas fibras intercaladas. Para paralelismo real, use processos separados, filas e workers.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que caracteriza a concorrência cooperativa das Fibers?', 'd', [
          'Várias tarefas executam em núcleos diferentes ao mesmo tempo, sincronizadas por travas automáticas',
          'O PHP interrompe qualquer tarefa a qualquer instante para dar a vez a outra que esteja esperando',
          'Cada fibra cria um processo novo do sistema operacional, com memória própria e isolada das demais',
          'Só uma tarefa executa por vez e a troca ocorre apenas em pontos explícitos de suspensão'
        ], 'No modelo cooperativo cada tarefa cede a vez voluntariamente. Não há paralelismo, interrupção preemptiva nem processos novos por fibra.'),
        mcq('q2', 'O que acontece quando se chama $fiber->start() em uma fibra cujo callable chama Fiber::suspend() logo no início?', 'a', [
          'O start() retorna ao chamador e a fibra fica suspensa até um resume()',
          'A fibra é encerrada na hora e o método getReturn() passa a devolver o valor null para o chamador',
          'O PHP lança um erro, pois não se pode suspender dentro do callable passado ao construtor',
          'O start() bloqueia o chamador até que outra fibra do mesmo escalonador termine sua execução'
        ], 'Fiber::suspend() devolve o controle a quem chamou start/resume, deixando a fibra suspensa. Não encerra a fibra, não é erro e não bloqueia esperando outra.'),
        mcq('q3', 'Qual é a diferença principal entre Fiber e generator?', 'a', [
          'A Fiber pode ser suspensa de dentro de funções aninhadas, enquanto o yield só vale na própria função geradora',
          'O generator permite paralelismo e a Fiber não',
          'A Fiber só funciona com arrays e o generator com objetos',
          'O generator guarda a pilha inteira de chamadas e a Fiber não'
        ], 'Fibers preservam a pilha de chamadas e suspendem de qualquer profundidade. Nenhuma das duas faz paralelismo, e o tipo de dado não é critério.'),
        fill('q4', 'Complete com o método estático que suspende a fibra atual.', `Fiber::___();`, ['suspend'], 'Fiber::suspend() devolve o controle a quem iniciou ou retomou a fibra e a deixa pausada.'),
        mcq('q5', 'Uma fibra executa um laço de CPU de dez segundos sem nunca chamar suspend. Qual o efeito sobre as demais fibras do mesmo escalonador?', 'b', [
          'Continuam normalmente em outros núcleos do processador, já que cada fibra usa uma thread própria',
          'Ficam paradas durante os dez segundos, pois a cooperação depende de cada tarefa ceder a vez',
          'O PHP suspende a fibra automaticamente após alguns milissegundos para dar a vez às demais fibras',
          'O escalonador move a fibra pesada para outro processo, mantendo as demais tarefas em andamento'
        ], 'Sem preempção, quem não cede monopoliza o processo. Não há núcleos extras, suspensão automática nem migração de processo.'),
        mcq('q6', 'Qual é o papel de um event loop em bibliotecas como ReactPHP e Amp?', 'd', [
          'Compilar o código PHP para código de máquina, acelerando a execução dos trechos mais usados',
          'Distribuir as requisições HTTP recebidas entre servidores diferentes, como faz um balanceador',
          'Substituir o uso de banco de dados, guardando as informações da aplicação dentro do próprio laço',
          'Aguardar eventos de I/O e timers e acordar a tarefa correspondente quando o evento ocorre'
        ], 'O event loop observa eventos e retoma a tarefa certa. Compilar é papel do JIT, distribuir requisições é de um balanceador e banco é outra camada.'),
        mcq('q7', 'Duas fibras compartilham um estático onde guardam o cliente atual. Por que isso ainda é arriscado, mesmo sem paralelismo?', 'd', [
          'Fibras executam sempre em threads simultâneas',
          'O PHP bloqueia o acesso ao estático',
          'Estáticos são copiados para cada fibra',
          'Elas se intercalam em pontos de suspensão, então uma pode sobrescrever o valor enquanto a outra está pausada no meio'
        ], 'A intercalação em suspend permite que uma tarefa veja o valor da outra. Não há threads simultâneas, bloqueio automático nem cópia por fibra.'),
        fill('q8', 'Complete com o método que retoma uma fibra suspensa.', `$fibra->___();`, ['resume'], 'resume() continua a fibra do ponto em que ela foi suspensa; chamar em fibra que não está suspensa gera erro.')
      ]
    },
    {
      id: 'pha-07-ffi-extensoes-e-integracao-nativa',
      title: 'FFI, extensões e integração nativa',
      goal: 'Avaliar quando integrar código nativo vale a pena, conhecer FFI e extensões C, os riscos de segurança e estabilidade e as alternativas mais seguras.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Por que integrar código nativo',
            'Às vezes o PHP precisa de algo que ele não faz bem ou que já existe pronto em C, C++ ou Rust: processamento de imagem ou vídeo, criptografia especializada, bibliotecas científicas, drivers de hardware, desempenho extremo em um laço. Há três caminhos principais: uma extensão PHP escrita em C (ou Rust, via bindings), o FFI (Foreign Function Interface), que chama bibliotecas compartilhadas direto do PHP, e a integração por processo externo ou serviço (linha de comando, microsserviço, fila). Todos os exemplos desta lição são ilustrativos, não executados aqui.'
          ),
          sl(
            'Extensões C',
            'Uma extensão é um módulo compilado que se carrega pelo php.ini e registra funções e classes no motor. É a forma mais rápida e integrada (é assim que PDO, mbstring e curl existem), mas exige conhecimento da API interna do Zend, compilar para cada versão do PHP e plataforma, e um bug de memória derruba o processo inteiro. Vale a pena para bibliotecas que ficarão por anos e precisam de desempenho máximo, e quase nunca para uma necessidade pontual.'
          ),
          sl(
            'FFI',
            'A extensão FFI permite declarar assinaturas C em texto e chamar funções de uma biblioteca compartilhada (.so ou .dll) sem escrever uma extensão. É prático para prototipar e para chamadas pontuais. Riscos: um erro de tipo ou de ponteiro pode causar falha de segmentação e derrubar o processo; não há as proteções da linguagem; e uma biblioteca nativa carregada executa com todos os privilégios do processo. Em produção, a diretiva ffi.enable costuma ficar restrita (valor que só permite FFI em CLI ou em código pré-carregado) ou desligada: confira os valores aceitos na documentação da sua versão.',
            `// ILUSTRATIVO, não executado aqui
$ffi = FFI::cdef("int abs(int x);", "libc.so.6");
echo $ffi->abs(-5);   // 5
// exige a extensão FFI habilitada; a biblioteca carregada roda com os privilégios do PHP`
          ),
          sl(
            'Riscos de segurança e estabilidade',
            'Código nativo escapa das garantias de segurança de memória do PHP: estouros de buffer, uso após liberação e vazamentos viram vulnerabilidades reais e falhas que derrubam workers. Regras: nunca passe entrada do usuário sem validação a funções nativas; nunca permita que o usuário escolha qual biblioteca ou função carregar; use apenas bibliotecas de origem confiável e versões atualizadas; limite o FFI ao mínimo necessário; mantenha o processo com o menor privilégio possível. Um travamento (crash) em worker persistente afeta todas as requisições do processo naquele momento.'
          ),
          sl(
            'Alternativas mais seguras',
            'Antes de integrar código nativo no mesmo processo, considere: um microsserviço em outra linguagem (isolamento de falhas, escala independente, contrato de API); uma fila com workers dedicados para tarefas pesadas (conversão de vídeo, relatórios); chamar um binário por linha de comando com argumentos validados e sem passar pelo shell (nada de montar strings de comando com entrada do usuário); ou bibliotecas PHP puras que já cobrem o caso. O custo é latência e operação; o ganho é que uma falha não derruba a aplicação principal.'
          ),
          sl(
            'Quando compensa',
            'Compensa quando: há necessidade medida de desempenho que o PHP puro não atende; existe uma biblioteca madura que resolve o problema; a equipe domina o ciclo de build e a manutenção por versão; e o isolamento por processo não é viável. Documente a decisão, trave versões, escreva testes de integração (inclusive para entradas inválidas) e tenha um plano de contingência (uma implementação em PHP puro, mais lenta, como fallback).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o principal risco de usar FFI sem cuidado em produção?', 'd', [
          'O FFI impede o uso de Composer',
          'O FFI só funciona com bancos NoSQL',
          'O FFI desativa o OPcache permanentemente',
          'Erros de ponteiro ou de tipo podem derrubar o processo e bibliotecas nativas rodam com os privilégios do PHP'
        ], 'Código nativo escapa da proteção da linguagem e roda com os mesmos privilégios do processo. As demais opções não descrevem comportamentos reais do FFI.'),
        mcq('q2', 'Uma equipe precisa converter vídeos enviados por usuários, tarefa pesada e ocasional. Qual abordagem costuma ser mais segura?', 'a', [
          'Enfileirar a tarefa e processá-la em workers dedicados, isolados do processo web',
          'Carregar uma biblioteca de vídeo via FFI dentro de cada requisição web',
          'Escrever uma extensão C própria para a conversão',
          'Executar o comando de conversão montado com o nome do arquivo enviado pelo usuário, via shell'
        ], 'Fila com workers isola falhas e escala separadamente. FFI e extensão no processo web ampliam risco, e montar comando de shell com nome de arquivo do usuário abre brecha de injeção de comandos.'),
        mcq('q3', 'Qual destas é uma característica de uma extensão PHP escrita em C?', 'd', [
          'Funciona sem compilação, bastando copiar o arquivo .php',
          'É executada em uma sandbox que impede falhas',
          'Só pode ser carregada em tempo de requisição, a pedido do usuário',
          'É compilada para cada versão do PHP e plataforma, e um bug de memória pode derrubar o processo'
        ], 'Extensões exigem build por versão e plataforma e rodam no processo, sem sandbox. Não são arquivos .php nem carregadas por pedido de usuário.'),
        fill('q4', 'Complete com a classe da extensão que permite declarar assinaturas C e chamar bibliotecas compartilhadas.', `$ffi = ___::cdef("int abs(int x);", "libc.so.6");`, ['ffi'], 'A classe FFI oferece cdef() para declarar assinaturas C e carregar uma biblioteca compartilhada.'),
        mcq('q5', 'Ao chamar um binário externo por linha de comando, qual prática reduz o risco de injeção de comandos?', 'b', [
          'Concatenar a entrada e escapar apenas as aspas',
          'Usar uma lista de argumentos validados, sem passar pelo shell e sem concatenar entrada do usuário',
          'Executar com privilégios de administrador para evitar erros de permissão',
          'Aceitar qualquer caminho de executável informado pelo usuário'
        ], 'Argumentos validados e sem shell eliminam a interpretação de metacaracteres. Escapar só aspas é insuficiente, privilégios altos agravam o dano e aceitar executável arbitrário é o oposto da validação.'),
        mcq('q6', 'Qual é a melhor justificativa para adotar uma integração nativa?', 'c', [
          'Querer usar uma tecnologia diferente porque é mais interessante',
          'Evitar escrever testes automatizados',
          'Desempenho necessário medido que o PHP puro não atende, com biblioteca madura e equipe capaz de mantê-la',
          'Reduzir o número de dependências do projeto'
        ], 'A decisão deve se basear em necessidade medida e capacidade de manutenção. Curiosidade, evitar testes e menos dependências não justificam o custo e o risco.'),
        mcq('q7', 'Por que ter uma implementação em PHP puro como fallback é recomendável?', 'b', [
          'Porque o PHP puro é sempre mais rápido que o nativo',
          'Para manter o serviço funcionando, mais lento, caso a biblioteca nativa falhe ou não esteja disponível no ambiente',
          'Porque o FFI exige duas implementações para compilar',
          'Porque o fallback elimina a necessidade de monitoramento'
        ], 'Fallback dá continuidade e facilita testes. O código puro tende a ser mais lento, FFI não exige duplicidade e monitoramento continua necessário.'),
        fill('q8', 'Complete com a diretiva do php.ini que controla se o FFI pode ser usado, e que em produção deve ser restrita.', `ffi.___ = preload`, ['enable'], 'ffi.enable controla o uso do FFI; o valor restrito permite apenas código pré-carregado ou CLI, reduzindo a superfície de ataque.')
      ]
    },
    {
      id: 'pha-08-arquitetura-hexagonal-e-ddd',
      title: 'Arquitetura hexagonal e DDD',
      goal: 'Aplicar portas e adaptadores, manter o domínio puro, modelar agregados e repositórios, e reconhecer quando essa arquitetura é exagero.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O problema que a hexagonal resolve',
            'Em muitas aplicações a regra de negócio fica misturada com framework, banco e HTTP: para testar uma regra é preciso subir o banco; trocar o ORM exige reescrever regras. A arquitetura hexagonal (portas e adaptadores) separa o NÚCLEO (regras de negócio) das bordas (HTTP, banco, filas, e-mail). O núcleo define PORTAS, que são interfaces dos serviços de que precisa; as bordas fornecem ADAPTADORES que implementam essas portas. A dependência aponta sempre das bordas para o núcleo, nunca o contrário.'
          ),
          sl(
            'Domínio puro e agregados',
            'O domínio puro é código PHP que não conhece framework, banco nem HTTP: apenas objetos, regras e exceções do negócio. No DDD tático (Domain-Driven Design), um AGREGADO é um grupo de objetos tratado como unidade de consistência, com uma raiz (aggregate root) que é a única porta de entrada: invariantes (regras que sempre valem, como "pedido pago não aceita novos itens") são garantidas dentro dela. Objetos de valor (value objects) são imutáveis e comparados pelo conteúdo, como dinheiro ou e-mail. Entidades têm identidade (o id do pedido).'
          ),
          sl(
            'Repositório e serviço de aplicação (executado)',
            'O repositório é a porta que o domínio usa para guardar e buscar agregados, como se fosse uma coleção; a implementação (SQL, memória, API) é um adaptador. O serviço de aplicação (caso de uso) orquestra: busca o agregado, chama o comportamento, salva. Abaixo, um agregado Pedido, uma porta e um adaptador em memória, executados de verdade; guardar dinheiro em centavos inteiros evita erros de ponto flutuante.',
            `final class Pedido {
    private array $itens = []; private bool $pago = false;
    public function __construct(public readonly string $id) {}
    public function adicionar(string $sku, int $qtd, int $centavos): void {
        if ($this->pago) throw new DomainException('pedido ja pago');
        if ($qtd <= 0) throw new InvalidArgumentException('quantidade invalida');
        $this->itens[$sku] = ['q' => ($this->itens[$sku]['q'] ?? 0) + $qtd, 'p' => $centavos];
    }
    public function total(): int { return array_sum(array_map(fn($i) => $i['q'] * $i['p'], $this->itens)); }
    public function pagar(): void { if (!$this->itens) throw new DomainException('pedido vazio'); $this->pago = true; }
}
interface PedidoRepositorio { public function salvar(Pedido $p): void; public function buscar(string $id): ?Pedido; }
final class PagarPedido {
    public function __construct(private PedidoRepositorio $repo) {}
    public function __invoke(string $id): int {
        $p = $this->repo->buscar($id) ?? throw new RuntimeException('nao encontrado');
        $p->pagar(); $this->repo->salvar($p); return $p->total();
    }
}
// (PedidoEmMemoria implementa PedidoRepositorio com um array)
// saída real:
// total pago: 2690 centavos
// regra: pedido ja pago        (adicionar item a pedido pago)
// erro: nao encontrado          (id inexistente)`
          ),
          sl(
            'Testabilidade',
            'Como o domínio não depende de infraestrutura, o teste da regra "pedido pago não aceita item" é uma linha de PHP puro, sem banco e sem HTTP, e roda em milissegundos. O caso de uso é testado com o repositório em memória (um dublê honesto). Testes de integração separados verificam apenas que o adaptador SQL cumpre a mesma porta. Essa pirâmide (muitos testes rápidos de domínio, poucos de integração) é o principal ganho prático da arquitetura.'
          ),
          sl(
            'Camadas e fluxo',
            'Fluxo típico: controlador (adaptador de entrada) valida e traduz a requisição em um comando; o serviço de aplicação orquestra; o domínio decide; o repositório (adaptador de saída) persiste. O controlador NÃO contém regra de negócio e o domínio NÃO importa classes do framework. Erros do domínio (exceções) são traduzidos para respostas HTTP na borda, sem vazar detalhes internos ao cliente. Dados pessoais (como e-mail) devem entrar no domínio só se forem necessários à regra, o que também ajuda na minimização de dados.'
          ),
          sl(
            'Quando é exagero',
            'Hexagonal e DDD têm custo: mais arquivos, mais indireção, curva de aprendizado. Para um CRUD simples, sem regras ricas, um controlador e um modelo bastam. Sinais de que vale a pena: regras de negócio complexas e mutáveis, vida longa do sistema, várias formas de entrada (API, CLI, fila) ou necessidade de trocar infraestrutura. Adote por partes (comece pelo núcleo mais crítico), e evite o erro de criar interfaces "para tudo" sem uma segunda implementação ou necessidade de teste.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Na arquitetura hexagonal, em que direção apontam as dependências?', 'c', [
          'Do domínio para o banco de dados e para o framework, que fornecem as implementações concretas',
          'Do domínio para os controladores HTTP, que passam a ser chamados diretamente pelas regras de negócio',
          'Das bordas (adaptadores) para o núcleo do domínio',
          'Nos dois sentidos, livremente, pois as camadas podem se importar mutuamente quando for conveniente'
        ], 'O núcleo define portas e não conhece as bordas; os adaptadores dependem delas. Se o domínio importasse banco ou HTTP, perderia o isolamento que torna as regras testáveis.'),
        mcq('q2', 'O que é um agregado no DDD tático?', 'c', [
          'Uma tabela do banco de dados com chaves estrangeiras',
          'Um conjunto de rotas do framework',
          'Um grupo de objetos tratado como unidade de consistência, com uma raiz que protege as invariantes',
          'Uma classe utilitária com métodos estáticos'
        ], 'O agregado garante as regras de negócio por uma raiz única. Tabela, rotas e utilitários são conceitos de outras camadas.'),
        mcq('q3', 'O que é, no exemplo estudado, PedidoRepositorio?', 'b', [
          'Um adaptador que contém as consultas SQL e fala diretamente com o banco de dados relacional',
          'Uma porta do domínio que descreve como guardar e buscar pedidos, independente de tecnologia',
          'Uma entidade do domínio que representa o cliente e guarda os dados do pedido em suas propriedades',
          'Um controlador HTTP que recebe a requisição, valida os campos e devolve a resposta em JSON'
        ], 'A interface é a porta; as implementações (memória, SQL) são adaptadores. Não é entidade nem controlador.'),
        fill('q4', 'Complete com a palavra que declara um contrato implementado por adaptadores diferentes.', `___ PedidoRepositorio { public function salvar(Pedido $p): void; }`, ['interface'], 'interface define o contrato (a porta) que adaptadores como memória ou SQL implementam.'),
        mcq('q5', 'Por que guardar dinheiro como inteiro em centavos é uma boa prática no domínio?', 'a', [
          'Evita erros de arredondamento do ponto flutuante nas somas',
          'Porque números inteiros ocupam menos espaço do que qualquer outro tipo nos bancos de dados mais comuns',
          'Porque o PHP não aceita números decimais e obriga a representar valores monetários como inteiros',
          'Porque valores em centavos dispensam a validação da quantidade e do preço informados pelo cliente'
        ], 'Somas de float podem produzir erros de representação; inteiros são exatos. O PHP aceita decimais, o espaço não é o motivo e a validação continua necessária.'),
        mcq('q6', 'Uma regra do domínio ("pedido vazio não pode ser pago") foi colocada no controlador. Qual é o problema?', 'b', [
          'O PHP não permite regras em controladores',
          'A regra não será garantida quando o caso de uso for chamado por CLI ou fila, e fica difícil testá-la isoladamente',
          'O controlador não pode lançar exceções',
          'Isso torna o banco mais lento'
        ], 'Regra na borda só vale para aquela entrada e exige subir HTTP para testar. PHP permite regras ali, controladores podem lançar exceções e o desempenho do banco não é o ponto.'),
        mcq('q7', 'Em qual situação a arquitetura hexagonal com DDD costuma ser exagero?', 'c', [
          'Um sistema financeiro com regras complexas, auditoria e várias formas de entrada como API, CLI e fila',
          'Um sistema que precisará trocar de banco de dados no futuro e quer isolar a infraestrutura do domínio',
          'Um cadastro simples (CRUD) sem regras de negócio relevantes e de vida curta',
          'Um domínio com muitas invariantes que mudam com frequência e precisam ser testadas rapidamente'
        ], 'Sem regras ricas, as camadas só acrescentam indireção. Os outros cenários têm complexidade ou necessidades que justificam a separação.'),
        fill('q8', 'Complete com o tipo de objeto imutável, comparado pelo conteúdo, como Dinheiro ou Email, usado no DDD.', `// objeto de ___ (value object), comparado por conteúdo`, ['valor', 'value object'], 'Objetos de valor são imutáveis e sem identidade: dois objetos com o mesmo conteúdo são equivalentes.')
      ]
    },
    {
      id: 'pha-09-cqrs-e-event-sourcing',
      title: 'CQRS e Event Sourcing',
      goal: 'Separar comandos de consultas, entender event store, projeções, snapshots e consistência eventual, e saber quando evitar esses padrões.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'CQRS: comandos x consultas',
            'CQRS (Command Query Responsibility Segregation) separa duas responsabilidades: COMANDOS, que mudam o estado e não devolvem dados de leitura (RegistrarPagamento), e CONSULTAS, que leem sem modificar nada (ListarPedidosDoCliente). O modelo de escrita, cheio de regras, pode ser diferente do modelo de leitura, otimizado para telas e relatórios. Na versão simples, é só uma separação de classes no mesmo banco; na versão completa, há bancos ou tabelas distintos para leitura e escrita. A separação simples já traz clareza; a completa traz complexidade e consistência eventual.'
          ),
          sl(
            'Event Sourcing',
            'Em vez de guardar o ESTADO atual (saldo = 900), o Event Sourcing guarda a sequência de EVENTOS que aconteceram (Depositado 1000, Sacado 300, Depositado 200) em um event store que só recebe novos eventos (append-only). O estado atual é reconstruído aplicando os eventos em ordem. Benefícios: histórico completo e auditável, possibilidade de reconstruir o estado de qualquer momento, base natural para integrações por eventos. Custos: modelagem mais difícil, versionamento de eventos, e consultas diretas ficam caras sem projeções.'
          ),
          sl(
            'Event store e projeção (executado)',
            'Uma PROJEÇÃO é um modelo de leitura derivado dos eventos (por exemplo, depósitos por conta), atualizado ao processar cada evento. Abaixo, um event store em memória, a reconstrução de um agregado e uma projeção. Saída real:',
            `final class EventStore {
    private array $eventos = [];
    public function anexar(string $agregado, string $tipo, array $dados): void {
        $this->eventos[] = ['seq' => count($this->eventos) + 1, 'ag' => $agregado, 'tipo' => $tipo, 'dados' => $dados];
    }
    public function fluxo(string $agregado): array { /* eventos do agregado */ }
    public function todos(): array { return $this->eventos; }
}
// Conta::reconstruir($eventos) aplica Depositado (+) e Sacado (-) em ordem
// eventos: c1 Depositado 1000, c1 Sacado 300, c2 Depositado 50, c1 Depositado 200
// saída real:
// saldo c1 reconstruido: 900
// projecao (depositos por conta): {"c1":2,"c2":1}
// eventos totais: 4`
          ),
          sl(
            'Snapshots',
            'Reconstruir um agregado com milhares de eventos a cada comando fica lento. Um SNAPSHOT é uma foto do estado em certo ponto (por exemplo, a cada 100 eventos); para reconstruir, carrega-se o snapshot mais recente e aplica-se só os eventos posteriores. Snapshots são otimização: o event store continua sendo a fonte da verdade, e o snapshot pode ser descartado e recriado a qualquer momento.'
          ),
          sl(
            'Consistência eventual',
            'Quando a projeção é atualizada de forma assíncrona (um consumidor lê eventos e atualiza o modelo de leitura), há um intervalo em que a escrita já foi confirmada, mas a leitura ainda mostra o dado antigo: isso é consistência eventual. A interface precisa lidar com isso (mostrar "processando", ler do modelo de escrita logo após o comando, ou aguardar a projeção). Projeções devem ser idempotentes (processar o mesmo evento duas vezes dá o mesmo resultado), pois mensageria pode entregar duplicado. Eventos imutáveis e dados pessoais: um evento não pode ser simplesmente apagado, então evite colocar dados pessoais no evento (guarde uma referência) para poder atender a pedidos de eliminação da LGPD; isso não substitui orientação jurídica.'
          ),
          sl(
            'Custos e quando evitar',
            'Evite CQRS completo e Event Sourcing em CRUDs, em times pequenos sem experiência, ou quando auditoria simples (uma tabela de histórico) resolve. Eles pagam o custo quando há domínio rico em que o histórico é parte do negócio (finanças, logística), necessidades de leitura muito diferentes das de escrita ou integração intensa por eventos. Comece pela separação simples de comandos e consultas; avance só diante de uma dor medida. Frameworks e pacotes existem para ajudar (por exemplo, o Broadway e o Prooph, por nome), mas a decisão é de arquitetura, não de ferramenta.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre um comando e uma consulta no CQRS?', 'b', [
          'O comando lê dados do modelo de leitura e a consulta grava as mudanças no modelo de escrita',
          'O comando altera o estado do sistema, a consulta apenas lê sem modificá-lo',
          'Ambos alteram o estado do sistema, mas cada um grava em tabelas diferentes do mesmo banco',
          'O comando é executado de forma assíncrona e a consulta de forma síncrona, e só isso os distingue'
        ], 'A separação é entre mudar estado e ler. Inverter os papéis está errado, consultas não devem modificar nada, e síncrono ou assíncrono não define o conceito.'),
        mcq('q2', 'No Event Sourcing, como se obtém o saldo atual de uma conta?', 'd', [
          'Lendo uma coluna saldo atualizada diretamente a cada comando',
          'Pedindo ao cliente que informe o saldo',
          'Apagando os eventos antigos e guardando só o último',
          'Aplicando em ordem os eventos já registrados daquela conta'
        ], 'O estado é derivado do histórico de eventos. Colunas de saldo são o modelo tradicional, o cliente não é fonte da verdade e apagar eventos destrói o histórico.'),
        mcq('q3', 'O que é uma projeção?', 'b', [
          'Uma previsão estatística do saldo futuro de cada conta, calculada a partir do histórico de eventos',
          'Um modelo de leitura construído a partir dos eventos',
          'Uma cópia de backup do banco de dados inteiro, guardada para recuperação em caso de desastre',
          'Uma classe que valida as entradas do usuário antes de gravá-las no armazenamento de eventos'
        ], 'A projeção transforma eventos em visões prontas para consulta. Não é previsão, backup nem validador.'),
        fill('q4', 'Complete com o termo da foto do estado usada para evitar reconstruir milhares de eventos a cada comando.', `// carrega o ___ mais recente e aplica só os eventos posteriores`, ['snapshot'], 'O snapshot guarda o estado em certo ponto, reduzindo o número de eventos a reaplicar.'),
        mcq('q5', 'Depois de confirmar um comando, a tela de listagem ainda mostra o dado antigo por alguns segundos. Que característica explica isso?', 'b', [
          'Falha de integridade do event store, que perdeu parte dos eventos gravados pelo comando',
          'Consistência eventual entre o modelo de escrita e a projeção de leitura',
          'Erro de autenticação do usuário, que está consultando os dados com um token já expirado',
          'Perda de eventos pela rede entre o servidor e o navegador durante a atualização da tela'
        ], 'A projeção é atualizada de forma assíncrona e fica momentaneamente atrasada, comportamento esperado. Não indica corrupção, autenticação nem perda.'),
        mcq('q6', 'Por que as projeções devem ser idempotentes?', 'd', [
          'Porque eventos nunca são entregues em ordem',
          'Porque o PHP só aceita funções puras',
          'Porque projeções não podem ler eventos antigos',
          'Porque um evento pode ser entregue mais de uma vez e processá-lo de novo não deve alterar o resultado'
        ], 'Mensageria costuma entregar pelo menos uma vez, podendo duplicar. Idempotência protege o resultado. Os demais enunciados não descrevem a razão.'),
        mcq('q7', 'Em qual projeto o Event Sourcing tende a NÃO valer o custo?', 'a', [
          'Em um cadastro simples cujo único requisito de histórico é saber quem alterou o quê',
          'Em um sistema financeiro em que o histórico completo das transações faz parte do próprio negócio',
          'Em um sistema de logística que precisa reconstruir o estado de uma entrega em qualquer data passada',
          'Em um domínio com integração intensa por eventos entre vários contextos e consumidores diferentes'
        ], 'Se uma tabela de auditoria resolve, a complexidade do Event Sourcing não se paga. Os outros cenários têm o histórico como valor central.'),
        fill('q8', 'Complete com o tipo de armazenamento que só recebe novos registros e não altera nem apaga os antigos, usado no event store.', `// event store é ___-only: só acrescenta eventos`, ['append'], 'Append-only significa apenas acrescentar; eventos passados permanecem imutáveis.')
      ]
    },
    {
      id: 'pha-10-monolito-modular-e-limites',
      title: 'Monólito modular e limites',
      goal: 'Organizar um monólito em módulos por contexto com regras de dependência, APIs internas, anticorrupção e caminho de extração futura.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que é um monólito modular',
            'Um monólito modular é uma única aplicação (um deploy) organizada internamente em módulos independentes, cada um com sua responsabilidade de negócio (Pedidos, Faturamento, Catálogo, Identidade). Ele une a simplicidade operacional do monólito (um processo, uma transação, um deploy) à clareza de limites dos microsserviços. É a escolha sensata para a maioria dos times: dá pra começar rápido e manter a porta aberta para extrair módulos depois, se de fato for necessário.'
          ),
          sl(
            'Módulos por contexto, não por camada',
            'Organizar o código por camada técnica (todos os controllers juntos, todos os models juntos) espalha uma funcionalidade por pastas distantes e permite que qualquer parte use qualquer outra. Organizar por CONTEXTO de negócio agrupa tudo que muda junto: cada módulo tem suas próprias entidades, casos de uso, repositórios e interface pública. Os limites vêm do domínio (o que o negócio chama de Pedido pode ser diferente de um Pedido na logística): é o conceito de contexto delimitado do DDD.',
            `src/
  Pedidos/    (Dominio, Aplicacao, Infra, Api)
  Faturamento/
  Catalogo/
// cada módulo expõe apenas sua pasta Api (interface pública)`
          ),
          sl(
            'Regras de dependência e API interna',
            'Defina regras explícitas: um módulo só pode usar a API pública de outro (interfaces, DTOs, eventos), nunca suas classes internas nem suas tabelas. Não faça JOIN de banco entre tabelas de módulos diferentes: peça os dados pela API do módulo dono. Dependências devem ser acíclicas: se Pedidos depende de Faturamento e Faturamento de Pedidos, o limite está errado ou falta um evento. Comunicação entre módulos pode ser chamada direta de interface (simples) ou eventos internos (mais desacoplado).'
          ),
          sl(
            'Ferramentas que impõem a arquitetura',
            'Regras só duradouras se forem verificadas automaticamente. Ferramentas de análise estática como o Deptrac (por nome) leem uma configuração das camadas e módulos permitidos e falham o CI quando alguém cria uma dependência proibida (por exemplo, Pedidos importando uma classe interna de Faturamento). PHPStan com regras e testes de arquitetura (Pest Arch, PHPat, por nome) cumprem papel parecido. Sem isso, o monólito modular tende a virar a "grande bola de lama" em poucos meses. Exemplos aqui são ilustrativos, não executados.',
            `# ILUSTRATIVO, não executado aqui (formato conceitual de regras)
Pedidos     -> pode usar: Catalogo.Api, Identidade.Api
Faturamento -> pode usar: Pedidos.Api
Catalogo    -> não depende de ninguém`
          ),
          sl(
            'Camada anticorrupção',
            'Quando seu módulo precisa conversar com algo cujo modelo é diferente ou ruim (um sistema legado, uma API de terceiro, outro módulo), crie uma camada anticorrupção: um adaptador que traduz o modelo externo para o seu, impedindo que termos e esquisitices de fora contaminem o domínio. Em vez de espalhar chamadas ao SDK do gateway de pagamento pelo código, uma interface GatewayPagamento no seu domínio e um adaptador que traduz as respostas do provedor.'
          ),
          sl(
            'Caminho para extração futura',
            'Se os módulos só conversam por APIs públicas e cada um tem suas tabelas, extrair um deles para um serviço separado é mais fácil: troca-se a chamada direta por uma chamada de rede ou mensageria, mantendo o contrato. Extraia só com razão clara: escala muito diferente, equipe separada, requisito de isolamento ou tecnologia distinta. Extrair cedo demais troca problemas de código por problemas de rede, consistência e operação (veja a lição de microsserviços).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é uma vantagem do monólito modular sobre microsserviços para um time pequeno?', 'c', [
          'Elimina a necessidade de organização interna do código, pois tudo roda em um só processo',
          'Permite que cada módulo use um banco de dados e uma linguagem diferentes, sem custo operacional',
          'Mantém um único deploy e transações simples, preservando limites claros entre módulos',
          'Garante escala independente de cada módulo, já que cada um pode ser replicado separadamente'
        ], 'Ele combina simplicidade operacional e limites internos. Não dispensa organização, e escala e linguagens independentes são características (com custo) de serviços separados.'),
        mcq('q2', 'Qual é o critério mais saudável para dividir módulos?', 'c', [
          'Camadas técnicas: um módulo para controllers, outro para models',
          'Ordem alfabética dos arquivos',
          'Contextos de negócio, agrupando o que muda junto',
          'Número de linhas de cada classe'
        ], 'Limites por domínio mantêm a coesão. Dividir por camada espalha funcionalidades, e ordem alfabética ou tamanho não refletem o negócio.'),
        mcq('q3', 'O módulo de Faturamento precisa do nome do cliente de um pedido. Qual abordagem respeita os limites?', 'd', [
          'Fazer um JOIN direto na tabela de pedidos a partir do código do módulo de Faturamento',
          'Importar a entidade interna do módulo Pedidos e ler suas propriedades diretamente no Faturamento',
          'Copiar o arquivo SQL de criação das tabelas do módulo Pedidos para dentro do Faturamento',
          'Pedir o dado pela API pública do módulo Pedidos ou receber via evento'
        ], 'A API pública protege o encapsulamento. JOIN direto e uso de classes internas criam acoplamento oculto que impede evoluir ou extrair o módulo.'),
        fill('q4', 'Complete com o nome da ferramenta de análise estática (por nome) usada para impor regras de dependência entre camadas e módulos no PHP.', `// ___ falha o CI se um módulo violar as regras de dependência`, ['deptrac'], 'Deptrac lê regras de camadas e módulos e reporta dependências proibidas, podendo falhar o pipeline de CI.'),
        mcq('q5', 'Pedidos depende de Faturamento e Faturamento depende de Pedidos. O que isso indica?', 'c', [
          'Uma boa prática de acoplamento forte, que faz os módulos evoluírem de forma coordenada',
          'Um sinal de que os dois módulos podem ser unidos em um só, sem maiores consequências',
          'Uma dependência cíclica que sugere limites mal definidos ou falta de um evento',
          'Um indício de que a ferramenta de análise estática está desatualizada e gerando falsos alertas'
        ], 'Ciclos entre módulos indicam acoplamento excessivo e dificultam extração e testes. As demais opções não decorrem do fato.'),
        mcq('q6', 'Para que serve uma camada anticorrupção?', 'c', [
          'Criptografar dados no banco',
          'Bloquear ataques de injeção de SQL',
          'Traduzir o modelo de um sistema externo para o do seu domínio, impedindo que ele contamine as regras internas',
          'Corrigir bugs do PHP automaticamente'
        ], 'Ela isola o domínio de modelos externos. Criptografia e proteção contra injeção são outras preocupações, e não corrige bugs do PHP.'),
        mcq('q7', 'Quando faz sentido extrair um módulo para um serviço independente?', 'd', [
          'Sempre que o módulo ultrapassa mil linhas',
          'Para reduzir a latência entre módulos',
          'Porque serviços são sempre mais baratos de operar',
          'Quando há necessidade clara, como escala muito diferente, equipe separada ou isolamento exigido'
        ], 'A extração deve ter motivo real. Tamanho em linhas não basta, chamadas de rede aumentam a latência e serviços adicionam custo operacional.'),
        fill('q8', 'Complete com o conceito do DDD que delimita onde um modelo e sua linguagem são válidos.', `// contexto ___ (bounded context)`, ['delimitado'], 'Contexto delimitado marca a fronteira dentro da qual um modelo e seus termos têm um significado consistente.')
      ]
    },
    {
      id: 'pha-11-padroes-avancados-e-anti-padroes',
      title: 'Padrões avançados e anti-padrões',
      goal: 'Aplicar specification, strategy, decorator, pipeline e unit of work, reconhecer anti-padrões comuns e refatorar com segurança.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Strategy e Specification',
            'STRATEGY troca um algoritmo por outro atrás de uma interface comum: em vez de um if gigante para calcular frete, há uma interface CalculoFrete e uma classe por regra (Correios, Retirada, Transportadora), escolhida em tempo de execução. SPECIFICATION encapsula uma regra de negócio booleana em um objeto reutilizável e combinável: ClienteElegivelADesconto, PedidoAcimaDoMinimo, combináveis com and(), or(), not(). Ambos substituem condicionais espalhadas por objetos com nome de negócio, mais testáveis e fáceis de ler.'
          ),
          sl(
            'Decorator (executado)',
            'DECORATOR envolve um objeto de uma interface e adiciona comportamento sem alterar a classe original, implementando a mesma interface: logging, cache, métricas, retentativa. É como uma "casca" empilhável. O decorator recebe o objeto interno, faz algo antes ou depois e delega. Saída real:',
            `interface Notificador { public function enviar(string $m): string; }
final class Simples implements Notificador { public function enviar(string $m): string { return "enviado: $m"; } }
final class ComLog implements Notificador {
    public array $log = [];
    public function __construct(private Notificador $in) {}
    public function enviar(string $m): string {
        $this->log[] = 'tentando enviar'; $r = $this->in->enviar($m); $this->log[] = 'ok'; return $r;
    }
}
$n = new ComLog(new Simples());
// echo $n->enviar('oi'); echo implode(' > ', $n->log);
// saída real:
// enviado: oi
// tentando enviar > ok`
          ),
          sl(
            'Pipeline (executado)',
            'PIPELINE encadeia etapas, em que a saída de cada uma é a entrada da próxima. É a base de middlewares HTTP (PSR-15) e de limpeza de dados. Cada etapa é pequena, testável e reordenável. Abaixo, uma pipeline de higiene de texto com array_reduce, que termina escapando para HTML (htmlspecialchars), segura contra injeção de marcação:',
            `$etapas = [
    fn(string $s) => trim($s),
    fn(string $s) => strtolower($s),
    fn(string $s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8'),
];
$pipeline = fn(string $in) => array_reduce($etapas, fn($acc, $f) => $f($acc), $in);
echo $pipeline("  <B>Ola</B>  ");
// saída real: &lt;b&gt;ola&lt;/b&gt;`
          ),
          sl(
            'Unit of Work',
            'UNIT OF WORK acompanha tudo o que foi criado, alterado ou removido durante uma operação de negócio e grava tudo de uma só vez, em uma transação, ao final (commit). Garante atomicidade: ou tudo é salvo, ou nada é. O Doctrine ORM (por nome) implementa esse padrão no EntityManager: você modifica objetos e chama flush() uma vez. Cuidado: unit of work com escopo grande demais segura memória e travas; mantenha operações curtas.'
          ),
          sl(
            'Anti-padrões comuns',
            'GOD OBJECT: uma classe que sabe e faz tudo (UserManager com 3 mil linhas), impossível de testar. ACTIVE RECORD SEM LIMITE: modelos que misturam regra, consulta e persistência e são usados em qualquer camada, acoplando tudo ao banco. SERVICE LOCATOR: pedir dependências a um container global dentro das classes, escondendo-as e dificultando testes (prefira injeção por construtor). ESTADO GLOBAL: variáveis globais, estáticos mutáveis e singletons com dados, fontes de bugs e de vazamento entre requisições (lição 4). Além disso, evite herança profunda quando composição serve.'
          ),
          sl(
            'Refatoração segura',
            'Refatorar é mudar a estrutura sem mudar o comportamento. Passos: 1) cubra o trecho com testes de caracterização (que registram o que o código faz hoje); 2) faça mudanças pequenas e rode os testes a cada uma; 3) use ferramentas (PHPStan, Rector, o IDE) para mudanças mecânicas; 4) separe commits de refatoração de commits de funcionalidade; 5) em código crítico, use feature flags e implantação gradual. Substituir um if gigante por strategy, um serviço por decorators, e um service locator por injeção são refatorações clássicas desta lição.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual padrão troca um algoritmo por outro por trás de uma interface comum, evitando um if gigante?', 'd', [
          'Singleton',
          'Unit of Work',
          'God Object',
          'Strategy'
        ], 'Strategy encapsula variações de um algoritmo em classes intercambiáveis. Singleton limita instâncias, Unit of Work agrupa gravações e God Object é anti-padrão.'),
        mcq('q2', 'O que caracteriza um decorator?', 'c', [
          'Herda de uma classe abstrata e substitui todos os métodos sem chamar o original',
          'Cria objetos sem expor o construtor',
          'Implementa a mesma interface do objeto que envolve, adiciona comportamento e delega ao objeto interno',
          'Mantém uma única instância global'
        ], 'O decorator preserva a interface e acrescenta comportamento antes ou depois da delegação. As demais opções descrevem herança com substituição total, factory e singleton.'),
        mcq('q3', 'Em uma pipeline com trim, strtolower e htmlspecialchars, qual é a saída para "  <B>Ola</B>  "?', 'c', [
          '<b>ola</b>',
          '  &lt;B&gt;Ola&lt;/B&gt;  ',
          '&lt;b&gt;ola&lt;/b&gt;',
          'ola'
        ], 'trim remove os espaços, strtolower converte para minúsculas e htmlspecialchars escapa os sinais de marcação. As outras saídas omitem ou preservam etapas indevidamente.'),
        fill('q4', 'Complete com a função que escapa caracteres especiais de HTML.', `echo ___($texto, ENT_QUOTES, 'UTF-8');`, ['htmlspecialchars'], 'htmlspecialchars converte caracteres como < e > em entidades, evitando que texto do usuário vire marcação.'),
        mcq('q5', 'Qual é o benefício central do padrão Unit of Work?', 'a', [
          'Gravar todas as mudanças de uma operação de uma só vez, em uma transação, com atomicidade',
          'Criar os objetos de domínio mais rapidamente, reaproveitando instâncias já existentes em memória',
          'Impedir que o banco de dados use índices durante a gravação para evitar bloqueios de tabela',
          'Substituir a necessidade de testes automatizados, já que a transação garante a correção'
        ], 'Agrupar as gravações em um commit garante que ou tudo é salvo, ou nada. Não acelera criação de objetos, não afeta índices e não dispensa testes.'),
        mcq('q6', 'Uma classe lê configuração de um container global dentro dos métodos, em vez de receber dependências no construtor. Qual anti-padrão é esse?', 'b', [
          'Strategy, que troca um algoritmo por outro atrás de uma interface comum entre as classes',
          'Service Locator, que esconde as dependências atrás de um container global',
          'Decorator, que envolve um objeto para acrescentar comportamento mantendo a mesma interface',
          'Pipeline, que encadeia etapas em que a saída de uma é a entrada da seguinte da lista'
        ], 'Pedir dependências a um container global esconde-as e dificulta testes. Os outros são padrões legítimos.'),
        mcq('q7', 'Antes de refatorar um trecho crítico sem testes, qual é o primeiro passo mais seguro?', 'd', [
          'Reescrever tudo de uma só vez e comparar o resultado manualmente, olhando as telas da aplicação',
          'Remover o código antigo logo de início para forçar o time a migrar para a versão nova',
          'Desativar o tratamento de erros do trecho para que as falhas apareçam mais rapidamente',
          'Escrever testes de caracterização que registrem o comportamento atual'
        ], 'Os testes de caracterização dão segurança para mudar a estrutura sem alterar o comportamento. As outras abordagens aumentam o risco.'),
        fill('q8', 'Complete com o nome do padrão em que a saída de cada etapa é a entrada da seguinte, base dos middlewares.', `// ___ de middlewares HTTP (PSR-15)`, ['pipeline'], 'Pipeline encadeia etapas pequenas; middlewares HTTP funcionam assim.')
      ]
    },
    {
      id: 'pha-12-metaprogramacao-reflection-e-attributes',
      title: 'Metaprogramação: Reflection e Attributes',
      goal: 'Usar Reflection e atributos para configurar e inspecionar código, gerar proxies e código, e conhecer os riscos da magia excessiva e da reflexão sobre dados externos.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que é metaprogramação',
            'Metaprogramação é escrever código que lê, inspeciona ou gera outro código. Em PHP, a API Reflection permite descobrir em tempo de execução as classes, métodos, propriedades, parâmetros e tipos de qualquer código carregado. É a base de containers de injeção de dependência (que leem os tipos do construtor para decidir o que injetar), de ORMs, de validadores e de frameworks de teste. Poderoso, mas aumenta o custo de entender e depurar o código: use com propósito claro.'
          ),
          sl(
            'Reflection em ação',
            'ReflectionClass inspeciona uma classe: getName(), getMethods(), getProperties(), getConstructor(), newInstanceArgs(). ReflectionMethod e ReflectionParameter descrevem os métodos e seus parâmetros (incluindo tipo e valor padrão); ReflectionProperty lê e escreve propriedades (com setAccessible no PHP antigo, desnecessário nas versões atuais). Um container simples usa isso para criar um objeto resolvendo as dependências do construtor por tipo. Reflection acessa até propriedades privadas, então ela contorna o encapsulamento: não a use para isso em código de aplicação.'
          ),
          sl(
            'Attributes: configuração como metadado',
            'Atributos (#[...]) são metadados tipados anexados a classes, métodos, propriedades e parâmetros, substituindo anotações em comentários. Você define uma classe de atributo com #[Attribute] e a lê por Reflection com getAttributes() e newInstance(). Usos típicos: rotas (#[Route]), validação (#[NotBlank]), mapeamento ORM, permissões. Vantagem: a configuração fica junto do código a que se refere; custo: precisa ler por Reflection (cache em produção).'
          ),
          sl(
            'Executado: validação por atributos',
            'Abaixo, dois atributos de validação lidos por Reflection. O atributo Max(5) limita o tamanho; Obrigatorio impede texto vazio. A função validar percorre as propriedades do objeto e lê seus atributos. Saída real:',
            `#[Attribute(Attribute::TARGET_PROPERTY)]
final class Obrigatorio { public function __construct(public string $mensagem = 'campo obrigatorio') {} }
#[Attribute(Attribute::TARGET_PROPERTY)]
final class Max { public function __construct(public int $n) {} }
final class Cadastro {
    #[Obrigatorio] #[Max(5)] public string $nome = '';
    #[Max(3)] public string $apelido = 'abcdef';
}
function validar(object $o): array {
    $erros = [];
    foreach ((new ReflectionClass($o))->getProperties() as $p) {
        foreach ($p->getAttributes() as $a) {
            $i = $a->newInstance(); $v = $p->getValue($o);
            if ($i instanceof Obrigatorio && $v === '') $erros[] = $p->getName() . ': ' . $i->mensagem;
            if ($i instanceof Max && strlen($v) > $i->n) $erros[] = $p->getName() . ': maximo ' . $i->n;
        }
    }
    return $erros;
}
// print_r(validar(new Cadastro())) imprime:
// [0] => nome: campo obrigatorio
// [1] => apelido: maximo 3
// count($r->getProperty('nome')->getAttributes()) => 2`
          ),
          sl(
            'Geração de código e proxies',
            'Frameworks usam metaprogramação para gerar código: PROXIES (classes geradas que estendem a original e interceptam chamadas, usados em carregamento preguiçoso do Doctrine e em decorators automáticos) e código gerado em cache (container compilado, rotas compiladas). Em produção, o código gerado fica em cache para não pagar Reflection a cada requisição. Ao gerar código, nunca interpole texto vindo de fora sem validação: gerar arquivos .php com conteúdo de usuário é execução remota de código.'
          ),
          sl(
            'Riscos e boas práticas',
            'Magia excessiva: comportamento escondido em atributos e reflexão torna o fluxo difícil de seguir e de depurar; prefira código explícito quando a economia é pequena. Desempenho: Reflection é mais lenta que chamada direta; cacheie os resultados. Segurança: nunca use dados externos (parâmetro de URL, JSON do cliente) para escolher classe, método ou propriedade via Reflection ou chamadas dinâmicas (new $classe, $obj->$metodo()): isso permite instanciar ou chamar o que o atacante quiser. Se precisar mapear nomes para classes, use uma LISTA DE PERMISSÃO fixa (um array mapeando chaves conhecidas para classes). Em atributos, trate o que vem de código seu como confiável, e o que vem de fora como entrada a validar.',
            `// CONTRAEXEMPLO (não faça): classe escolhida por entrada externa
// $obj = new $_GET['tipo']();
// CORREÇÃO: lista de permissão fixa
$mapa = ['pdf' => PdfExportador::class, 'csv' => CsvExportador::class];
$classe = $mapa[$tipo] ?? throw new InvalidArgumentException('tipo invalido');
$obj = new $classe();`
          )
        ]
      },
      questions: [
        mcq('q1', 'Para que serve a API Reflection do PHP?', 'a', [
          'Inspecionar em tempo de execução classes, métodos, propriedades e parâmetros',
          'Acelerar a execução do código ao compilá-lo em código de máquina para as partes mais acessadas',
          'Criptografar o código-fonte das classes para que ele não possa ser lido por outras pessoas',
          'Criar e administrar as conexões com o banco de dados que a aplicação precisa durante a requisição'
        ], 'Reflection descreve a estrutura do código carregado. Acelerar é papel do JIT, criptografar e conectar ao banco são outras funções.'),
        mcq('q2', 'Como um container de injeção de dependência costuma descobrir o que injetar em um construtor?', 'b', [
          'Adivinha as dependências pelo nome do arquivo em que cada classe está declarada no projeto',
          'Lê os tipos dos parâmetros do construtor via Reflection',
          'Pergunta ao usuário, a cada requisição, quais classes devem ser injetadas no construtor',
          'Lê um campo oculto do formulário HTML que informa o nome das classes a serem criadas'
        ], 'Os tipos declarados nos parâmetros, lidos por Reflection, indicam quais classes resolver. As outras respostas não têm relação com o mecanismo.'),
        mcq('q3', 'Qual é a forma correta de ler um atributo de uma propriedade?', 'a', [
          'Obter os atributos pela ReflectionProperty e instanciar com newInstance()',
          'Chamar uma função global chamada get_attribute() passando o nome da classe e da propriedade',
          'Ler o comentário de documentação da propriedade e extrair o valor por meio de uma expressão regular',
          'Acessar o valor diretamente com $objeto->attribute, como se fosse uma propriedade pública comum'
        ], 'getAttributes() devolve objetos ReflectionAttribute cuja newInstance() cria o atributo. Não existe get_attribute(), o uso de regex em comentário é do estilo antigo e o acesso direto não existe.'),
        fill('q4', 'Complete com a palavra que o PHP exige na classe para que ela possa ser usada como atributo.', `#[___(Attribute::TARGET_PROPERTY)] final class Max {}`, ['attribute'], 'A classe de atributo é marcada com #[Attribute]; o argumento restringe onde pode ser aplicada.'),
        mcq('q5', 'Uma API recebe ?tipo=pdf e faz new $_GET["tipo"](). Qual é o problema e a correção?', 'b', [
          'Nenhum problema, pois o PHP valida automaticamente se a classe existe antes de instanciá-la',
          'Entrada externa escolhe a classe instanciada; use um mapa fixo de tipos permitidos',
          'O problema é só de desempenho, e basta guardar o resultado da instanciação em um cache local',
          'O problema é a ausência de strict_types, e basta declará-lo no topo do arquivo para resolver'
        ], 'Deixar o cliente escolher a classe permite instanciar o que ele quiser. A correção é uma lista de permissão. strict_types e cache não resolvem o risco.'),
        mcq('q6', 'Qual é uma desvantagem da metaprogramação excessiva?', 'a', [
          'Comportamentos ficam escondidos, dificultando entender e depurar o fluxo',
          'O código passa a ser mais rápido, já que o PHP otimiza qualquer chamada dinâmica feita por reflexão',
          'O PHP deixa de executar o código, pois não consegue resolver as classes carregadas dinamicamente',
          'Os testes automatizados se tornam impossíveis de escrever, pois nada pode ser substituído por dublês'
        ], 'A magia esconde o caminho de execução. Ela não acelera sempre, não impede a execução e testes continuam possíveis, ainda que mais difíceis.'),
        mcq('q7', 'Por que cachear os resultados de Reflection em produção?', 'b', [
          'Porque a Reflection não funciona sem cache e lança erro na primeira chamada de cada requisição',
          'Reflection é mais lenta que chamadas diretas e seria repetida a cada requisição',
          'Porque o cache torna os atributos das classes imutáveis e impede alterações acidentais depois',
          'Porque o OPcache proíbe o uso de Reflection e obriga a guardar o resultado em outro lugar'
        ], 'O custo de repetir Reflection a cada requisição é evitável. Ela funciona sem cache, e o OPcache não a proíbe.'),
        fill('q8', 'Complete com a classe que inspeciona uma classe PHP em tempo de execução.', `$r = new ___(Cadastro::class);`, ['reflectionclass'], 'ReflectionClass descreve uma classe: métodos, propriedades, construtor e atributos.')
      ]
    },
    {
      id: 'pha-13-symfony-avancado-messenger-e-eventos',
      title: 'Symfony avançado: Messenger e eventos',
      goal: 'Compreender o Messenger (mensagens, handlers, transports, retry e failure), o event dispatcher e os compiler passes, com visão arquitetural.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que é o Messenger',
            'O componente Messenger do Symfony (por nome) implementa mensagens: um objeto simples (DTO) que representa uma intenção ou fato (EnviarEmailBoasVindas, PedidoPago), um HANDLER que sabe processá-lo e um BARRAMENTO (bus) que entrega a mensagem ao handler. Pode rodar síncrono (no mesmo processo) ou assíncrono, enfileirando a mensagem em um transport para um worker processar depois. Todos os trechos desta lição são ilustrativos, não executados aqui, pois exigem o Symfony.',
            `// ILUSTRATIVO, não executado aqui
final class EnviarEmailBoasVindas { public function __construct(public int $usuarioId) {} }

#[AsMessageHandler]
final class EnviarEmailBoasVindasHandler {
    public function __invoke(EnviarEmailBoasVindas $m): void { /* envia o e-mail */ }
}
// $bus->dispatch(new EnviarEmailBoasVindas(42));`
          ),
          sl(
            'Transports e workers',
            'O TRANSPORT define onde as mensagens ficam guardadas até serem processadas: banco (Doctrine), Redis, AMQP (RabbitMQ), entre outros, configurados por um DSN, sem segredos no código (use variável de ambiente). O worker é um comando de longa duração que consome o transport e executa os handlers; em produção roda sob supervisor (systemd, Supervisor) e é reiniciado periodicamente para limitar vazamentos de memória. Roteamento: você escolhe quais mensagens vão para quais transports.',
            `# ILUSTRATIVO (config conceitual)
transports:
  async: '%env(MESSENGER_TRANSPORT_DSN)%'
routing:
  App\\Message\\EnviarEmailBoasVindas: async`
          ),
          sl(
            'Retry e failure transport',
            'Handlers falham (rede, serviço fora). O Messenger repete a mensagem conforme uma estratégia de retry (número de tentativas, atraso crescente com multiplicador) e, esgotadas as tentativas, move a mensagem a um FAILURE TRANSPORT, uma fila de mensagens com falha para análise e reenvio manual. Distinga erros recuperáveis (timeout: tente de novo) de irrecuperáveis (dado inválido: reenviar não adianta; há exceções para marcar "não repetir"). Como a mesma mensagem pode ser entregue mais de uma vez, os handlers devem ser IDEMPOTENTES (lição 18). Mensagens não devem carregar dados pessoais desnecessários: envie ids e busque o dado ao processar.'
          ),
          sl(
            'Event Dispatcher',
            'O EventDispatcher implementa o padrão observador dentro do processo: o código dispara um evento (um objeto) e listeners/subscribers registrados reagem. Serve para ligar comportamento sem acoplar: depois de criar um usuário, dispara-se UsuarioCriado, e listeners enviam e-mail, registram métrica etc. É SÍNCRONO por padrão, rodando no mesmo processo e na mesma requisição: um listener lento atrasa a resposta, e uma exceção pode interromper o fluxo. Para trabalho demorado, o listener deve enfileirar uma mensagem no Messenger. Diferença: evento do dispatcher = notificação em memória; mensagem do Messenger = trabalho que pode ser adiado e repetido.'
          ),
          sl(
            'Compiler passes e container',
            'O container do Symfony é COMPILADO: na construção (ou no deploy), os serviços são resolvidos e o código do container é gerado e cacheado. Um compiler pass é um passo de código que roda durante essa compilação e pode ler e alterar as definições de serviços: por exemplo, juntar automaticamente todos os serviços marcados com certa tag em um registro (padrão de "coletar plugins"). Em prática, atributos como #[AsTaggedItem] e iterators de tag evitam escrever passes manualmente. Compiler passes só rodam na compilação, não a cada requisição, portanto não têm custo de execução.'
          ),
          sl(
            'Boas práticas',
            'Mantenha mensagens pequenas e serializáveis; versione-as se mudarem de formato com mensagens ainda na fila; registre falhas com contexto (id da mensagem, tentativas) sem dados pessoais; monitore o tamanho da fila e do failure transport; limite memória e tempo de cada worker; teste handlers como classes comuns (são só funções) e a integração com um transport em memória. Nunca desserialize mensagens de origem não confiável sem restrição de classes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel do handler no Messenger?', 'a', [
          'Processar uma mensagem específica quando ela é entregue',
          'Armazenar as mensagens no banco de dados até que um worker esteja disponível para lê-las',
          'Gerar o container compilado do Symfony com todos os serviços e suas dependências resolvidas',
          'Registrar os listeners de eventos HTTP que reagem às requisições recebidas pelo kernel'
        ], 'O handler contém a lógica que reage à mensagem. O armazenamento é do transport e a compilação do container é de outro mecanismo.'),
        mcq('q2', 'Uma mensagem falha cinco vezes seguidas e esgota as tentativas configuradas. O que costuma acontecer?', 'c', [
          'Ela é descartada sem nenhum registro, pois já foi tentada o número máximo de vezes permitido',
          'Ela é reenviada em laço sem fim até que o handler finalmente consiga processá-la com sucesso',
          'Ela vai para o failure transport, para análise e reenvio manual',
          'O PHP reinicia automaticamente o servidor web para tentar entregar a mensagem de novo'
        ], 'Esgotadas as tentativas, a mensagem é movida ao failure transport. Descartar sem registro perde dados e repetir indefinidamente não é o comportamento padrão.'),
        mcq('q3', 'Qual é a diferença entre um evento do Event Dispatcher e uma mensagem do Messenger?', 'd', [
          'O evento só pode carregar strings; a mensagem só carrega arrays',
          'O evento é sempre persistido em banco; a mensagem nunca é',
          'Não há diferença prática',
          'O evento notifica listeners no processo, de forma síncrona por padrão; a mensagem pode ser enfileirada, adiada e repetida'
        ], 'Evento é observador em memória; mensagem é trabalho transportável e repetível. As outras afirmações não correspondem ao funcionamento real.'),
        fill('q4', 'Complete com o objeto que representa o local onde mensagens esperam para serem processadas, como banco ou fila.', `// o ___ (transport) guarda as mensagens até o worker consumi-las`, ['transport', 'transporte'], 'O transport guarda as mensagens (banco, Redis, AMQP) até que um worker as processe.'),
        mcq('q5', 'Um listener síncrono de UsuarioCriado demora 8 segundos para enviar e-mail. Qual é a consequência e a melhoria?', 'b', [
          'Nenhuma, pois listeners rodam em outro servidor',
          'A resposta da requisição atrasa; o listener deve enfileirar uma mensagem para processamento assíncrono',
          'O e-mail é enviado em paralelo, sem afetar a resposta',
          'O Symfony converte o listener em worker sozinho'
        ], 'Listeners síncronos rodam na requisição. Trabalho lento deve ser enfileirado. Não rodam em outro servidor nem se convertem sozinhos.'),
        mcq('q6', 'Por que handlers do Messenger devem ser idempotentes?', 'c', [
          'Porque o Symfony proíbe efeitos colaterais',
          'Porque mensagens são sempre processadas em ordem estrita',
          'Porque a mesma mensagem pode ser entregue mais de uma vez em caso de falha e nova tentativa',
          'Porque o PHP não permite handlers com estado'
        ], 'Retries e entrega ao menos uma vez podem duplicar. Idempotência garante o mesmo resultado. As outras razões não são verdadeiras.'),
        mcq('q7', 'Quando um compiler pass é executado?', 'b', [
          'A cada requisição HTTP recebida, logo antes de o controlador ser executado pelo kernel',
          'Durante a compilação do container, e não a cada requisição',
          'Somente quando ocorre um erro, para que as definições de serviço sejam recarregadas e corrigidas',
          'Dentro de cada handler do Messenger, no momento em que a mensagem é consumida do transport'
        ], 'Passes alteram definições na compilação, que é cacheada. Por isso não têm custo por requisição.'),
        fill('q8', 'Complete com o atributo que marca uma classe como handler de mensagem (sem o #[ ]).', `#[___]
final class EnviarEmailHandler {}`, ['asmessagehandler'], 'O atributo AsMessageHandler registra a classe como handler no container do Symfony.')
      ]
    },
    {
      id: 'pha-14-laravel-avancado-octane-pipelines-e-container',
      title: 'Laravel avançado: Octane, pipelines e container',
      goal: 'Compreender container e service providers, pipelines, macros, Octane e seus riscos de estado, e otimizações de produção do Laravel.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Container e service providers',
            'O container de serviços do Laravel (por nome) resolve dependências por tipo e permite registrar como cada serviço é construído. Um SERVICE PROVIDER é a classe onde você registra bindings (interface para implementação) e inicializa serviços. Bindings podem ser transitórios (nova instância a cada resolução), singletons (instância única no container) ou escopados (uma instância por requisição ou job). Escolher mal gera os problemas de estado que vimos nas lições de workers. Todos os trechos desta lição são ilustrativos, não executados aqui.',
            `// ILUSTRATIVO, não executado aqui
$this->app->bind(Notificador::class, EmailNotificador::class);
$this->app->singleton(ClienteHttp::class, fn() => new ClienteHttp(config('servicos.url')));
$this->app->scoped(ContextoRequisicao::class);`
          ),
          sl(
            'Pipelines',
            'A classe Pipeline do Laravel passa um objeto por uma lista de etapas (classes ou closures), cada uma recebendo o objeto e um callable para chamar a próxima. É o mesmo mecanismo dos middlewares HTTP e serve para fluxos como filtros de pesquisa, normalização de pedidos e regras de desconto: cada etapa faz uma coisa, pode interromper o fluxo e é testável sozinha. É o padrão pipeline da lição 11 com o container resolvendo as etapas.',
            `// ILUSTRATIVO, não executado aqui
$resultado = app(Pipeline::class)
    ->send($pedido)
    ->through([ValidarEstoque::class, AplicarDesconto::class, CalcularFrete::class])
    ->thenReturn();`
          ),
          sl(
            'Macros e extensibilidade',
            'Macros permitem adicionar métodos a classes do framework (como Collection ou Str) em tempo de execução. Úteis para pequenos helpers de domínio, mas também mágicas: o IDE e a análise estática não os enxergam sem ajuda, e abusar espalha comportamento escondido. Use com moderação e documente. Outras formas de extensão: eventos, traits, drivers de manager e contratos (interfaces). Preferir contratos e injeção em vez de facades estáticas facilita testes e o uso em workers.'
          ),
          sl(
            'Octane e os riscos de estado',
            'O Laravel Octane roda a aplicação sobre Swoole, RoadRunner ou FrankenPHP: a aplicação é iniciada uma vez e atende muitas requisições, ganhando desempenho (lição 5). Os riscos são os da lição 4: singletons que guardam estado de requisição, propriedades estáticas, e a injeção do container, da requisição ou da configuração dentro de singletons (que ficam presos à primeira requisição). Boas práticas do Octane: não injete a requisição em singletons (resolva-a sob demanda), evite acumular dados em propriedades estáticas ou arrays de classe, use bindings escopados para o que é por requisição e teste com requisições em sequência. Confira na documentação do Octane o que ele reinicia sozinho.'
          ),
          sl(
            'Otimizações de produção',
            'Rotinas conhecidas: cache de configuração, rotas, eventos e views (comandos artisan de cache/optimize) para evitar ler e compilar a cada requisição; OPcache ligado e dimensionado; carregamento ansioso (with) para evitar N+1 em consultas; filas para tarefas lentas; cache de dados caros. Depois de usar o cache de configuração, evite chamar env() fora dos arquivos de configuração (use config()), pois o .env não é lido; e nunca deixe APP_DEBUG ligado em produção, pois a página de erro pode expor detalhes internos e variáveis. Segredos ficam em variáveis de ambiente ou gerenciador de segredos, não no repositório.'
          ),
          sl(
            'Resumo',
            'Container e providers organizam a montagem; pipelines modelam fluxos em etapas; macros e facades dão conveniência com custo de transparência; Octane traz desempenho com responsabilidade de estado; e produção exige caches de configuração, depuração desligada e segredos protegidos. O fio condutor desta lição é o mesmo do módulo: entender o ciclo de vida da requisição para decidir onde cada coisa pode viver.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel de um service provider no Laravel?', 'b', [
          'Executar as consultas SQL geradas pelo ORM Eloquent e devolver os modelos hidratados',
          'Registrar bindings e inicializar serviços no container',
          'Renderizar as views Blade a partir dos arquivos de template e dos dados da requisição',
          'Validar os dados enviados nos formulários antes que cheguem ao controlador da rota'
        ], 'Providers são o ponto de configuração do container. Consultas, views e validação cabem a outros componentes.'),
        mcq('q2', 'Qual binding mantém uma instância única durante toda a vida do processo, tornando-se perigoso com Octane se guardar dados da requisição?', 'c', [
          'bind transitório',
          'scoped',
          'singleton',
          'factory descartável'
        ], 'O singleton vive o tempo do container, que no Octane atravessa requisições. O bind cria nova instância a cada resolução e o scoped é reiniciado por requisição.'),
        mcq('q3', 'Para que serve a classe Pipeline do Laravel?', 'b', [
          'Enviar e-mails em fila',
          'Passar um objeto por uma sequência de etapas, cada uma podendo alterá-lo ou interromper o fluxo',
          'Criar migrações de banco de dados',
          'Compilar assets de front-end'
        ], 'Pipeline encadeia etapas, como os middlewares. Os demais itens são outras funcionalidades.'),
        fill('q4', 'Complete com o tipo de binding que cria uma instância por requisição ou job, adequado a dados de contexto em Octane.', `$this->app->___(ContextoRequisicao::class);`, ['scoped'], 'scoped cria uma instância por ciclo de requisição/job e a descarta ao fim, evitando vazamento entre requisições.'),
        mcq('q5', 'Um singleton recebe a Request no construtor e depois lê dados dela. Por que isso é problema no Octane?', 'b', [
          'O Octane proíbe o uso de construtores em singletons e lança uma exceção na inicialização',
          'A instância fica presa à primeira requisição, servindo dados antigos nas seguintes',
          'A Request é descartada pelo PHP antes de o singleton conseguir ler qualquer dado dela',
          'O singleton passa a ser recriado a cada requisição, e por isso o desempenho cai bastante'
        ], 'O singleton é criado uma vez e retém a primeira requisição. Octane não proíbe construtores e o singleton não é recriado por requisição.'),
        mcq('q6', 'Depois de ativar o cache de configuração, qual prática é correta?', 'c', [
          'Chamar env() em qualquer classe da aplicação, pois o arquivo .env é relido a cada chamada',
          'Gravar os segredos diretamente nos arquivos de configuração versionados no repositório',
          'Ler valores com config() e evitar env() fora dos arquivos de configuração',
          'Desativar o cache de configuração em produção para que o .env seja lido a todo momento'
        ], 'Com a configuração em cache o .env não é lido nas chamadas a env() fora de config. Segredos no repositório são risco e o cache existe para produção.'),
        mcq('q7', 'Por que manter APP_DEBUG desligado em produção?', 'c', [
          'Porque o modo de depuração impede o PHP de usar o OPcache e deixa a aplicação mais lenta',
          'Porque o PHP só consegue rodar sem depuração em servidores Linux, e não em outros sistemas',
          'Para não expor detalhes internos e variáveis de ambiente nas páginas de erro',
          'Porque ele apaga os arquivos de log da aplicação toda vez que uma exceção é lançada'
        ], 'Páginas de depuração podem revelar caminhos, consultas e segredos. As outras razões são falsas.'),
        fill('q8', 'Complete com o recurso que adiciona métodos a classes do framework em tempo de execução, útil mas pouco transparente para o IDE.', `Collection::___('triplicar', fn() => $this->map(fn($x) => $x * 3));`, ['macro'], 'macro() registra métodos adicionais em classes macroable, como Collection e Str.')
      ]
    },
    {
      id: 'pha-15-doctrine-avancado-unit-of-work-e-desempenho',
      title: 'Doctrine avançado: unit of work e desempenho',
      goal: 'Entender unit of work, identity map e hydration no Doctrine ORM, escrever consultas eficientes, processar em lote e escolher estratégias de bloqueio.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Unit of Work e Identity Map',
            'O Doctrine ORM (por nome) é um mapeador objeto-relacional (ORM) baseado em Data Mapper: as entidades são objetos PHP comuns e o EntityManager os persiste. Dois mecanismos internos explicam seu comportamento. A UNIT OF WORK rastreia as entidades gerenciadas, detecta o que mudou e, no flush(), gera os INSERT/UPDATE/DELETE necessários em uma transação. O IDENTITY MAP garante que, dentro do mesmo EntityManager, cada linha do banco corresponde a um único objeto: buscar duas vezes a entidade de id 1 devolve o mesmo objeto. Todo o código desta lição é ilustrativo, não executado aqui, pois exige o Doctrine.',
            `// ILUSTRATIVO, não executado aqui
$p = $em->find(Pedido::class, 1);
$p->marcarComoPago();   // só altera o objeto
$em->flush();           // a Unit of Work gera o UPDATE
$a = $em->find(Pedido::class, 1);
var_dump($a === $p);    // true: identity map`
          ),
          sl(
            'Hydration e o custo de objetos',
            'HYDRATION é a conversão de linhas do banco em objetos (ou arrays). Hidratar entidades completas é conveniente, mas caro em memória e CPU quando há milhares de linhas, pois cada uma vira objeto rastreado pela Unit of Work. Para relatórios e listagens somente leitura, use hidratação em arrays ou DTOs (consultas que selecionam apenas as colunas necessárias com NEW em DQL), que não entram no rastreamento. Regra: entidades para ESCRITA e regras de negócio; arrays ou DTOs para LEITURA em massa.'
          ),
          sl(
            'DQL avançado e o problema N+1',
            'O DQL (Doctrine Query Language) é uma linguagem de consulta orientada a objetos, convertida em SQL. Sempre use parâmetros nomeados, jamais concatene entrada do usuário. O problema N+1 ocorre quando uma consulta traz N pedidos e, ao acessar o cliente de cada um, o Doctrine dispara uma consulta extra por pedido (1 + N consultas). A correção é o JOIN FETCH, que traz os relacionados na mesma consulta. Cuidado com fetch join de coleções combinado com paginação (use o paginador do Doctrine). Faça EXPLAIN do SQL gerado para conferir índices.',
            `// ILUSTRATIVO, não executado aqui
$q = $em->createQuery(
  'SELECT p, c FROM Pedido p JOIN p.cliente c WHERE p.status = :s'
)->setParameter('s', 'pago');   // parâmetro nomeado, sem concatenar`
          ),
          sl(
            'Processamento em lote',
            'Em operações com milhões de linhas, o Unit of Work acumula objetos e a memória estoura. A técnica é processar em LOTES: a cada N entidades (por exemplo, 100), chamar flush() e depois clear() para liberar o rastreamento. Para leitura, use iteração com iterate()/toIterable() em vez de carregar tudo. Para atualizações em massa sem lógica de objeto, uma consulta DQL UPDATE/DELETE (ou SQL direto) é muito mais eficiente, lembrando que ela não passa pelos eventos e pelas regras da entidade.',
            `// ILUSTRATIVO, não executado aqui
foreach ($q->toIterable() as $i => $entidade) {
    $entidade->recalcular();
    if (($i + 1) % 100 === 0) { $em->flush(); $em->clear(); }
}
$em->flush(); $em->clear();`
          ),
          sl(
            'Locks otimista e pessimista',
            'Quando dois usuários editam o mesmo registro ao mesmo tempo, o último a gravar pode sobrescrever o do outro. O LOCK OTIMISTA usa uma coluna de versão (campo com #[Version]): ao gravar, o Doctrine confere se a versão ainda é a lida; se mudou, lança OptimisticLockException e a aplicação decide (recarregar, avisar o usuário). Bom quando conflitos são raros e não se quer segurar transações. O LOCK PESSIMISTA trava a linha no banco (SELECT ... FOR UPDATE) até o fim da transação, impedindo outros de alterá-la; bom quando o conflito é frequente e a operação é curta, mas trava outros processos e pode causar deadlock se mal usado.'
          ),
          sl(
            'Cache de segundo nível e boas práticas',
            'O cache de segundo nível guarda entidades e coleções lidas em um cache compartilhado (entre requisições), evitando idas ao banco para dados que mudam pouco. Exige configuração e cuidado com invalidação e consistência; use só com dados de leitura intensa e baixa mudança, e nunca para dados pessoais sensíveis sem a mesma proteção do banco. Também há o cache de consultas e de metadados (este deve estar ligado em produção). Boas práticas gerais: mantenha transações curtas, selecione só o necessário, cheque o SQL gerado, use migrações versionadas e teste com volume realista de dados.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que a Unit of Work faz no Doctrine ORM?', 'd', [
          'Cria as tabelas do banco de dados automaticamente a partir das entidades a cada nova requisição',
          'Armazena as sessões dos usuários em uma tabela para que possam ser recuperadas depois',
          'Traduz as consultas escritas em DQL para JavaScript e as executa no navegador do cliente',
          'Rastreia as entidades gerenciadas e gera os comandos SQL necessários no flush()'
        ], 'A Unit of Work detecta mudanças e persiste no flush. Criação de tabelas é função de migrações e as outras opções não têm relação.'),
        mcq('q2', 'Com o identity map, o que acontece ao buscar duas vezes a mesma linha com o mesmo EntityManager?', 'a', [
          'Retorna o mesmo objeto nas duas buscas',
          'Retorna dois objetos independentes com os mesmos valores',
          'Lança exceção na segunda busca',
          'Apaga o primeiro objeto da memória'
        ], 'O identity map mantém um objeto por linha dentro do EntityManager. Dois objetos independentes causariam inconsistência, e não há exceção nem exclusão.'),
        mcq('q3', 'Uma listagem exibe 500 pedidos e, para cada um, dispara outra consulta para carregar o cliente. Qual é o problema e a solução?', 'c', [
          'É um deadlock entre as consultas, e a solução é reiniciar o banco de dados para liberar as travas',
          'É falta de índice na coluna do cliente, e a solução é apagar a chave estrangeira da tabela',
          'É o problema N+1; resolver com JOIN FETCH ou consulta que traga os dados necessários',
          'É um problema do OPcache, e a solução é aumentar o memory_limit do PHP para o dobro'
        ], 'Uma consulta extra por linha caracteriza N+1; o fetch join traz tudo de uma vez. As outras causas e correções não se aplicam.'),
        fill('q4', 'Complete com o método que libera o rastreamento das entidades do EntityManager em processamento em lote.', `$em->flush(); $em->___();`, ['clear'], 'clear() desvincula as entidades do EntityManager, liberando memória após cada lote.'),
        mcq('q5', 'Quando o lock otimista é mais adequado?', 'd', [
          'Quando toda operação precisa travar a linha por vários minutos para impedir edições paralelas',
          'Quando a tabela não possui coluna de versão e não é possível criar uma nova coluna para isso',
          'Quando se quer impedir que outros processos leiam o registro enquanto ele está sendo editado',
          'Quando conflitos de edição são raros e não se deseja segurar bloqueios no banco'
        ], 'O lock otimista confere a versão ao gravar, sem travar linhas. Ele precisa de uma coluna de versão e não impede leituras.'),
        mcq('q6', 'Qual é um risco do lock pessimista?', 'a', [
          'Bloquear outros processos e causar deadlocks quando usado de forma longa ou desordenada',
          'Permitir que duas gravações sobrescrevam uma à outra sem aviso',
          'Eliminar a necessidade de transações',
          'Impedir o uso de índices'
        ], 'Travar linhas pode causar espera e deadlock. Sobrescrita silenciosa é o risco de não ter controle algum; o lock pessimista exige transação e não afeta índices.'),
        mcq('q7', 'Para exportar 2 milhões de linhas em relatório apenas de leitura, qual abordagem economiza mais memória?', 'd', [
          'Carregar todas as entidades com findAll() e percorrer a lista',
          'Aumentar o memory_limit para o triplo',
          'Criar uma entidade nova para cada linha',
          'Consulta que seleciona só as colunas necessárias, hidratação em array ou DTO e iteração em lotes'
        ], 'Arrays ou DTOs e iteração evitam o rastreamento pela Unit of Work. findAll() carrega tudo em memória, aumentar o limite só adia o estouro e criar entidades piora.'),
        fill('q8', 'Complete com o termo que designa a conversão de linhas do banco em objetos ou arrays.', `// ___ (hydration) de resultados`, ['hidratação', 'hidratacao', 'hydration'], 'Hidratação é a transformação das linhas retornadas em objetos (entidades) ou arrays.')
      ]
    },
    {
      id: 'pha-16-apis-avancadas-graphql-e-contratos',
      title: 'APIs avançadas: GraphQL e contratos',
      goal: 'Conhecer riscos e boas práticas de GraphQL em PHP, o fluxo contrato-primeiro com OpenAPI, versionamento e depreciação, e implementar webhooks com assinatura HMAC.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'GraphQL em PHP: o que é',
            'GraphQL é uma linguagem de consulta para APIs em que o cliente descreve exatamente os campos que quer em uma única requisição, contra um esquema tipado. Em PHP existem bibliotecas (como webonyx/graphql-php e integrações para Laravel e Symfony, por nome). Ganhos: menos requisições e menos dados desnecessários nas telas. Custos: caching HTTP mais difícil (tudo é um POST), complexidade de servidor e novos riscos de segurança. REST e GraphQL resolvem problemas diferentes; não é uma troca automática. O exemplo de consulta é ilustrativo, não executado aqui.',
            `# ILUSTRATIVO, não executado aqui
query {
  pedido(id: 7) { id total cliente { nome } }
}`
          ),
          sl(
            'Riscos do GraphQL',
            'Como o cliente monta a consulta, ele pode pedir consultas profundas e caras. Profundidade: pedidos { cliente { pedidos { cliente { ... } } } } aninha indefinidamente e esgota o servidor; imponha limite de profundidade. Complexidade: atribua custo a cada campo e rejeite consultas acima de um orçamento; limite também o tamanho de listas (paginação obrigatória). Autorização por CAMPO: proteger só a entrada não basta; cada campo ou resolvedor deve verificar se o usuário pode ver aquele dado (um campo email, cpf ou salário exposto por um tipo acessível indiretamente é vazamento de dados pessoais). Introspecção pode ser desligada em produção se o esquema não for público. Também controle N+1 nos resolvedores (DataLoader/batching) e não retorne mensagens de erro internas.'
          ),
          sl(
            'OpenAPI e contrato-primeiro',
            'Em REST, o OpenAPI é um documento (YAML ou JSON) que descreve rotas, parâmetros, corpos, respostas e esquemas de segurança. No fluxo CONTRATO-PRIMEIRO, escreve-se e revisa-se o contrato antes do código; dele se geram documentação, SDKs, mocks e testes de contrato que verificam se a implementação respeita o que foi prometido. Benefícios: times de front e back trabalham em paralelo, mudanças que quebram clientes são detectadas na revisão do contrato. Ferramentas (por nome): Swagger UI, bibliotecas de validação de requisição e resposta contra o esquema, e geradores de código.'
          ),
          sl(
            'Versionamento e depreciação',
            'Uma API pública é um contrato com clientes que você não controla. Mudanças COMPATÍVEIS (adicionar campo opcional, nova rota) não exigem versão nova; mudanças QUEBRADORAS (remover ou renomear campo, mudar tipo, alterar semântica) exigem. Estratégias: versão na URL (/v2/pedidos) ou em cabeçalho. Para aposentar algo, DEPRECIE com antecedência: documente, avise nas respostas (cabeçalhos como Deprecation e Sunset, definidos em padrões da IETF), meça quem ainda usa e só remova depois do prazo comunicado. Nunca quebre clientes em silêncio.'
          ),
          sl(
            'Webhooks com assinatura HMAC (executado)',
            'Um webhook é uma chamada HTTP que o seu sistema envia a outro quando algo acontece. Como qualquer pessoa poderia chamar a URL do receptor fingindo ser você, o emissor ASSINA a mensagem com HMAC (código de autenticação baseado em hash e em um segredo compartilhado), e o receptor recalcula e compara. A comparação deve usar hash_equals(), que tem tempo constante e evita ataques de tempo. Incluir um timestamp na assinatura e rejeitar mensagens antigas reduz repetição (replay). O segredo vem de variável de ambiente, nunca do código. Saída real:',
            `$segredo = 'segredo-de-exemplo-nao-usar'; // produção: variável de ambiente
$corpo = '{"evento":"pedido.pago","id":"evt_1"}';
$ts = '1700000000';
$assinatura = hash_hmac('sha256', $ts . '.' . $corpo, $segredo);
function verificar(string $ts, string $corpo, string $recebida, string $segredo): bool {
    return hash_equals(hash_hmac('sha256', $ts . '.' . $corpo, $segredo), $recebida);
}
// assinatura tem 64 caracteres hex
// verificar(corpo original)            => bool(true)
// verificar(corpo + um espaço extra)   => bool(false)`
          ),
          sl(
            'Boas práticas de webhooks',
            'Receptor: verifique a assinatura sobre o corpo CRU (antes de decodificar o JSON), rejeite timestamps fora de uma janela curta, responda rápido (2xx) e processe de forma assíncrona, e trate eventos de forma idempotente (o emissor reenviará em caso de falha; use o id do evento para deduplicar, lição 18). Emissor: faça retentativas com backoff, permita rotacionar segredos e registre as entregas sem dados pessoais. Não coloque no corpo mais dados pessoais do que o necessário: envie ids e deixe o receptor consultar a API autenticada se precisar de detalhes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual risco é específico de GraphQL por permitir que o cliente monte a consulta?', 'd', [
          'A impossibilidade de usar HTTPS, pois a consulta precisa trafegar em texto aberto até o servidor',
          'A obrigatoriedade de usar o método GET, o que expõe os parâmetros nos logs de acesso',
          'A perda da tipagem de cada campo, já que o cliente decide livremente o formato da resposta',
          'Consultas muito profundas ou complexas que esgotam o servidor'
        ], 'Sem limites de profundidade e complexidade, uma consulta aninhada pode sobrecarregar o servidor. GraphQL usa HTTPS normalmente, em geral via POST, e é tipado.'),
        mcq('q2', 'Um tipo User expõe o campo cpf e o tipo Pedido tem um campo cliente do tipo User. Que cuidado é necessário?', 'b', [
          'Autenticar a requisição de entrada, pois os campos herdam a permissão concedida na consulta inicial',
          'Autorizar o acesso a cada campo sensível, pois ele pode ser alcançado por caminhos indiretos',
          'Desligar a introspecção do esquema, já que ela é o caminho que leva ao campo cpf',
          'Não é preciso cuidado extra, pois o GraphQL esconde os dados sensíveis por conta própria'
        ], 'O mesmo tipo é alcançável por vários caminhos; a autorização deve estar no campo. Autenticar na entrada ou desligar introspecção não impede o vazamento, e o GraphQL não protege dados sozinho.'),
        mcq('q3', 'O que significa abordagem contrato-primeiro com OpenAPI?', 'b', [
          'Implementar tudo e só depois documentar',
          'Escrever e revisar o contrato da API antes de implementá-la, gerando documentação e testes a partir dele',
          'Usar GraphQL em vez de REST',
          'Escrever o contrato em comentários dentro do banco'
        ], 'O contrato guia a implementação e permite testes de contrato. Documentar depois é o inverso, e OpenAPI descreve REST, não GraphQL.'),
        fill('q4', 'Complete com a função PHP que calcula o HMAC de uma mensagem.', `$assinatura = ___('sha256', $mensagem, $segredo);`, ['hash_hmac'], 'hash_hmac calcula o código de autenticação HMAC com o algoritmo e o segredo informados.'),
        mcq('q5', 'Por que comparar assinaturas com hash_equals() em vez de ===?', 'b', [
          'Porque === não funciona com strings hexadecimais',
          'Porque a comparação em tempo constante evita revelar, pelo tempo de resposta, quantos caracteres coincidem',
          'Porque hash_equals é mais rápido',
          'Porque === diferencia maiúsculas de minúsculas e hash_equals não'
        ], 'hash_equals tem tempo constante, defendendo contra ataques de tempo. === funciona com strings, e o motivo não é velocidade nem tratamento de caixa.'),
        mcq('q6', 'Qual destas alterações é uma mudança quebradora em uma API pública?', 'b', [
          'Adicionar à resposta um campo opcional que os clientes antigos podem simplesmente ignorar',
          'Renomear um campo existente da resposta',
          'Criar uma nova rota para um recurso que ainda não existia na versão atual da API',
          'Melhorar o texto da documentação sem alterar nenhuma resposta nem nenhum parâmetro'
        ], 'Renomear remove o campo antigo e quebra clientes que dependem dele. As outras mudanças são compatíveis.'),
        mcq('q7', 'Ao receber um webhook, qual é a ordem mais segura?', 'd', [
          'Decodificar o JSON, processar o evento e só depois conferir a assinatura para registrar o resultado',
          'Confiar no endereço IP de origem da chamada e dispensar a verificação da assinatura do corpo',
          'Processar o evento imediatamente e validar a assinatura em uma rotina noturna de conferência',
          'Verificar a assinatura do corpo cru, checar o timestamp e só então processar'
        ], 'Validar antes de processar impede que mensagens forjadas tenham efeito. As demais ordens ou confiam em origem não verificável ou validam tarde demais.'),
        fill('q8', 'Complete com o nome do cabeçalho HTTP que indica o fim previsto da vida de um recurso da API.', `Deprecation: true
___: <data de remoção>`, ['sunset'], 'O cabeçalho Sunset informa a data após a qual o recurso deixa de funcionar, usado junto com Deprecation.')
      ]
    },
    {
      id: 'pha-17-microsservicos-com-php',
      title: 'Microsserviços com PHP',
      goal: 'Avaliar fronteiras de serviços, comunicação síncrona e assíncrona, dados por serviço, gateway, contratos e observabilidade distribuída, e saber quando um monólito modular é melhor.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'O que são microsserviços',
            'Microsserviços dividem um sistema em serviços pequenos, implantáveis de forma independente, cada um dono de uma capacidade de negócio e de seus dados. Prometem autonomia de times, escala seletiva e isolamento de falhas, em troca de complexidade: rede, versionamento de contratos, consistência de dados, observabilidade e operação. PHP é adequado para serviços HTTP e consumidores de fila, especialmente com workers persistentes. Esta lição é conceitual, sem execução. Para os fundamentos de sistemas distribuídos (consenso, falhas, relógios), veja o curso de Computação Distribuída.'
          ),
          sl(
            'Fronteiras de serviço',
            'Cortar o sistema pelos contextos delimitados do negócio (lição 10) é o critério mais seguro; cortar por camada técnica (um serviço só para banco, outro só para validação) cria dependência cruzada em toda funcionalidade. Sinal de fronteira errada: duas mudanças de negócio comuns exigem alterar e implantar vários serviços em conjunto (monólito distribuído, o pior dos dois mundos). Comece por um monólito modular e extraia quando uma fronteira se provar estável e houver razão concreta.'
          ),
          sl(
            'Síncrono x assíncrono',
            'Comunicação SÍNCRONA (HTTP/REST, gRPC): simples de entender, resposta imediata, mas acopla disponibilidade: se B está fora, A falha; cadeias longas multiplicam latência e probabilidade de erro. Comunicação ASSÍNCRONA (mensagens e eventos em fila ou log): desacopla no tempo, absorve picos e permite reação a eventos, mas exige idempotência, lida com consistência eventual e é mais difícil de depurar. Regra prática: use síncrono para consultas que precisam da resposta agora; assíncrono para efeitos colaterais, integrações e fluxos longos. Sempre defina timeouts e tolerância a falhas (lição 19).'
          ),
          sl(
            'Dados por serviço',
            'Cada serviço é dono do seu banco: nenhum outro serviço lê ou escreve nas suas tabelas; o acesso se dá pela API ou por eventos. Isso permite evoluir o esquema sem coordenar, mas elimina JOINs e transações distribuídas simples. Para operações que atravessam serviços usa-se o padrão SAGA (sequência de passos locais com ações compensatórias em caso de falha) e eventos para propagar mudanças; dados duplicados em visões de leitura são aceitos e sincronizados por eventos. Dados pessoais devem morar em poucos serviços com acesso controlado, facilitando proteção, retenção e atendimento a direitos do titular da LGPD (visão geral, sem substituir orientação jurídica).'
          ),
          sl(
            'Gateway, contratos e versões',
            'Um API GATEWAY é a porta de entrada única para clientes externos: roteia, autentica, aplica limites de taxa, agrega respostas e esconde a topologia interna. Contratos entre serviços (OpenAPI para HTTP, esquemas de eventos) devem ser versionados e testados com TESTES DE CONTRATO (consumer-driven), que detectam quebras antes da implantação. Compatibilidade retroativa e depreciação gradual (lição 16) viram obrigação. Autenticação entre serviços (tokens de curta duração, mTLS) é necessária: rede interna não é automaticamente confiável.'
          ),
          sl(
            'Observabilidade distribuída e quando evitar',
            'Uma requisição passa por vários serviços, então logs isolados não bastam: use um identificador de correlação (trace id) propagado por cabeçalhos e mensagens, logs estruturados sem dados pessoais, métricas por serviço e tracing distribuído (OpenTelemetry, por nome; ilustrativo, não executado aqui). Evite microsserviços quando: o time é pequeno, o domínio ainda está mudando, não há maturidade de deploy, monitoramento e automação, ou um monólito modular atende. O custo operacional é real e permanente. Muitos problemas atribuídos ao monólito são, na verdade, falta de modularidade, que se resolve sem rede no meio.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o critério mais seguro para definir a fronteira entre serviços?', 'a', [
          'Os contextos delimitados do negócio, agrupando o que muda junto',
          'As camadas técnicas, criando por exemplo um serviço dedicado apenas ao acesso ao banco de dados',
          'O número de pessoas disponíveis no time, dividindo o sistema em partes do mesmo tamanho',
          'A linguagem de programação preferida de cada pessoa, para que todo mundo trabalhe no que gosta'
        ], 'Fronteiras de negócio mantêm coesão. Camadas técnicas criam dependência em toda funcionalidade e as demais opções não refletem o domínio.'),
        mcq('q2', 'Duas mudanças de negócio comuns exigem alterar e implantar sempre cinco serviços ao mesmo tempo. O que isso indica?', 'b', [
          'Uma arquitetura de microsserviços saudável, em que os serviços evoluem com autonomia',
          'Um monólito distribuído, com fronteiras mal definidas',
          'Um sinal de que o API gateway está configurado corretamente e roteando todas as chamadas',
          'Um sinal de que o banco de dados precisa de mais índices para atender todos os serviços'
        ], 'Serviços acoplados que mudam juntos são um monólito distribuído, com a complexidade da rede sem os benefícios. Os outros diagnósticos não procedem.'),
        mcq('q3', 'Qual é um custo típico da comunicação assíncrona por mensagens?', 'b', [
          'Impede que sejam usados bancos de dados relacionais dentro dos serviços que consomem as mensagens',
          'Exige idempotência e lida com consistência eventual',
          'Força o uso de chamadas HTTP síncronas em todos os pontos de integração do sistema',
          'Elimina a possibilidade de monitorar o fluxo das mensagens entre os serviços envolvidos'
        ], 'Mensageria pode duplicar e atrasar, exigindo idempotência e aceitação de consistência eventual. As outras afirmações são falsas.'),
        fill('q4', 'Complete com o padrão que coordena uma operação entre serviços por uma sequência de passos locais com ações compensatórias.', `// padrão ___ para transações entre serviços`, ['saga'], 'A saga encadeia transações locais e, se um passo falha, executa compensações em vez de usar uma transação distribuída.'),
        mcq('q5', 'Um serviço de pedidos precisa de dados de clientes. Qual abordagem respeita o princípio de dados por serviço?', 'a', [
          'Consultar a API do serviço de clientes ou manter uma cópia atualizada por eventos',
          'Ler diretamente as tabelas do banco de dados do serviço de clientes, por ser o caminho mais rápido',
          'Compartilhar um único banco com permissões totais para que todos os serviços acessem tudo',
          'Copiar manualmente o banco de clientes para o serviço de pedidos uma vez por semana'
        ], 'Cada serviço é dono dos seus dados; acesso por API ou eventos. Ler tabelas alheias, banco compartilhado total e cópia manual quebram a autonomia ou geram inconsistência.'),
        mcq('q6', 'Para que serve um trace id propagado entre serviços?', 'c', [
          'Autenticar o usuário diretamente no banco de dados de cada serviço pelo qual a requisição passa',
          'Criptografar o corpo das mensagens trocadas entre os serviços para que ninguém consiga lê-lo',
          'Correlacionar os registros de uma mesma requisição que passou por vários serviços',
          'Substituir o uso de logs, já que o identificador reúne em si todas as informações do erro'
        ], 'Ele liga logs e traces de uma requisição distribuída. Não autentica, não criptografa e complementa os logs.'),
        mcq('q7', 'Em qual cenário um monólito modular costuma ser melhor que microsserviços?', 'd', [
          'Dezenas de equipes independentes com necessidades de escala muito diferentes entre os módulos',
          'Serviços com requisitos rígidos de isolamento de falhas, em que um não pode afetar os outros',
          'Uma organização com plataforma madura de observabilidade e entrega contínua já funcionando',
          'Equipe pequena, domínio ainda mudando e pouca automação de deploy e monitoramento'
        ], 'Com pouca maturidade operacional, o custo dos microsserviços supera o benefício. Os demais cenários favorecem a divisão.'),
        fill('q8', 'Complete com a porta de entrada única que roteia, autentica e aplica limites antes de chegar aos serviços internos.', `// API ___ na frente dos serviços`, ['gateway'], 'O API gateway centraliza roteamento, autenticação e limites de taxa para clientes externos.')
      ]
    },
    {
      id: 'pha-18-mensageria-kafka-rabbitmq-e-idempotencia',
      title: 'Mensageria: Kafka, RabbitMQ e idempotência',
      goal: 'Distinguir filas de logs, entender garantias de entrega e ordenação, e implementar idempotência por chave de deduplicação e o padrão outbox.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Filas x logs',
            'Uma FILA (RabbitMQ, SQS, por nome) entrega cada mensagem a um consumidor e a remove após a confirmação (ack): ideal para distribuir tarefas entre workers. Um LOG distribuído (Kafka, por nome) guarda os eventos em ordem por partição, retém por um período e permite que vários consumidores leiam de pontos diferentes, inclusive reprocessando o histórico: ideal para eventos que várias partes precisam ver. Ambos aparecem em PHP por clientes e extensões; o Symfony Messenger e o Laravel Queues abstraem filas. A infraestrutura de broker não existe neste ambiente, então os trechos de broker são ilustrativos; a idempotência e o outbox abaixo são executados em SQLite.'
          ),
          sl(
            'Garantias de entrega',
            'AT-MOST-ONCE (no máximo uma vez): pode perder mensagens, nunca duplica. AT-LEAST-ONCE (ao menos uma vez): não perde, mas pode duplicar (o consumidor processa e cai antes do ack, a mensagem volta). EXACTLY-ONCE (exatamente uma vez) de ponta a ponta é muito difícil de garantir na prática: costuma-se obter o efeito combinando at-least-once com consumidor IDEMPOTENTE. Por isso o padrão em sistemas reais é entrega ao menos uma vez e idempotência.'
          ),
          sl(
            'Ordenação e consumidores',
            'Filas com vários consumidores concorrentes não garantem ordem global: a mensagem 2 pode ser processada antes da 1. Logs garantem ordem apenas DENTRO de uma partição; para manter a ordem de eventos de uma mesma entidade, usa-se uma chave de particionamento (por exemplo, o id do pedido) para que todos os eventos dela caiam na mesma partição. Consumidores devem confirmar o ack só depois de concluir o trabalho, ter limite de tentativas e uma fila de mensagens mortas (dead-letter) para as que sempre falham.'
          ),
          sl(
            'Idempotência por chave de deduplicação (executado)',
            'Operação idempotente é aquela que, repetida, produz o mesmo efeito que uma vez. A técnica: cada mensagem carrega uma chave única; o consumidor, na MESMA transação em que aplica o efeito, grava a chave em uma tabela com restrição de unicidade. Se a chave já existe, o INSERT falha e a mensagem é ignorada. Saída real em SQLite (m1 chegou três vezes):',
            `$db->exec('CREATE TABLE processadas (chave TEXT PRIMARY KEY)');
function consumir(PDO $db, string $chave, int $valor): string {
    $db->beginTransaction();
    try {
        $db->prepare('INSERT INTO processadas(chave) VALUES (?)')->execute([$chave]);
        $db->prepare('UPDATE saldo SET valor = valor + ? WHERE conta = ?')->execute([$valor, 'c1']);
        $db->commit(); return 'aplicada';
    } catch (PDOException $e) { $db->rollBack(); return 'duplicada, ignorada'; }
}
// saída real (cada mensagem soma 100):
// m1: aplicada
// m2: aplicada
// m1: duplicada, ignorada
// m1: duplicada, ignorada
// saldo final: 200`
          ),
          sl(
            'Outbox pattern (executado)',
            'Problema: salvar o pedido no banco e publicar o evento no broker são duas operações em sistemas diferentes; se o processo cair entre elas, o banco muda e o evento se perde (ou o contrário). O OUTBOX resolve gravando o evento em uma tabela outbox NA MESMA transação da mudança de negócio; um processo separado (relay) lê as linhas pendentes, publica no broker e as marca como enviadas. Se o relay cair após publicar e antes de marcar, haverá reenvio: por isso o consumidor segue idempotente. Saída real:',
            `$db->beginTransaction();
$db->prepare('INSERT INTO pedidos(id,total) VALUES (?,?)')->execute([1, 4500]);
$db->prepare('INSERT INTO outbox(tipo,payload) VALUES (?,?)')->execute(['PedidoCriado', json_encode(['id' => 1])]);
$db->commit();   // pedido e evento: atômicos
// relay: SELECT ... WHERE enviado = 0 -> publica -> UPDATE enviado = 1
// saída real:
// publicando PedidoCriado {"id":1}
// pendentes: 0`
          ),
          sl(
            'Privacidade e boas práticas',
            'Mensagens ficam em filas, logs e backups por tempo configurável: evite dados pessoais no payload (envie ids e consulte a fonte autenticada), defina retenção curta e criptografe em trânsito. Registre falhas com id da mensagem, nunca com o corpo completo. Monitore a profundidade da fila, o atraso dos consumidores e as mensagens mortas. Versione os esquemas das mensagens e mantenha compatibilidade com mensagens ainda em trânsito.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença essencial entre uma fila e um log distribuído?', 'd', [
          'A fila guarda todos os eventos para sempre e o log os apaga ao ler',
          'Ambos entregam cada mensagem a todos os consumidores e a apagam em seguida',
          'Não há diferença, apenas nomes diferentes',
          'A fila entrega cada mensagem a um consumidor e a remove após o ack; o log retém eventos e permite que vários consumidores leiam e reprocessem'
        ], 'A fila distribui tarefas e descarta após confirmação; o log mantém histórico para múltiplos leitores. As outras descrições trocam ou misturam os comportamentos.'),
        mcq('q2', 'Um consumidor processa uma mensagem e cai antes de enviar o ack. O que a garantia at-least-once implica?', 'd', [
          'A mensagem é perdida definitivamente, pois o consumidor que caiu não poderá mais processá-la',
          'A mensagem é apagada pelo broker assim que é entregue ao consumidor, com ou sem confirmação',
          'O próprio broker processa a mensagem no lugar do consumidor que deixou de responder',
          'A mensagem será reentregue, podendo ser processada de novo'
        ], 'Sem ack, o broker reentrega, daí a possibilidade de duplicata. Perda caracterizaria at-most-once, e o broker não processa por conta própria.'),
        mcq('q3', 'Como obter o efeito de processamento exatamente uma vez na prática?', 'a', [
          'Combinar entrega ao menos uma vez com um consumidor idempotente',
          'Desligar as confirmações (acks) para que o broker não tenha motivo para reenviar a mensagem',
          'Aumentar o número de consumidores até que apenas um deles receba cada mensagem enviada',
          'Usar apenas mensagens muito pequenas, que o broker consegue entregar de forma atômica'
        ], 'A idempotência neutraliza as duplicatas da entrega at-least-once. As outras ações não impedem duplicação.'),
        fill('q4', 'Complete com o tipo de restrição de coluna que faz o INSERT de uma chave repetida falhar na deduplicação.', `CREATE TABLE processadas (chave TEXT PRIMARY ___)`, ['key'], 'PRIMARY KEY (ou UNIQUE) impede chaves repetidas, fazendo o segundo INSERT falhar e sinalizando duplicata.'),
        mcq('q5', 'Por que registrar a chave de deduplicação na mesma transação que aplica o efeito?', 'd', [
          'Para que o banco fique mais rápido',
          'Para dispensar a restrição de unicidade',
          'Para que o broker não precise de ack',
          'Para que efeito e registro aconteçam juntos ou nenhum aconteça, evitando aplicar sem registrar ou registrar sem aplicar'
        ], 'A atomicidade evita estados intermediários. Não é questão de velocidade, a unicidade continua necessária e o ack continua existindo.'),
        mcq('q6', 'Qual problema o outbox pattern resolve?', 'd', [
          'A lentidão das consultas SQL',
          'A falta de índices no banco',
          'A necessidade de criptografar mensagens',
          'A perda ou divergência quando é preciso gravar no banco e publicar um evento como operações atômicas'
        ], 'Gravar o evento na mesma transação da mudança garante consistência entre banco e publicação. As demais questões são outras.'),
        mcq('q7', 'Para manter a ordem dos eventos de um mesmo pedido em um log particionado, o que fazer?', 'b', [
          'Distribuir os eventos aleatoriamente entre as partições',
          'Usar o id do pedido como chave de partição para que todos os eventos caiam na mesma partição',
          'Criar uma partição por evento',
          'Remover as partições'
        ], 'A ordem só é garantida dentro de uma partição, então eventos da mesma entidade precisam usar a mesma chave. Distribuição aleatória ou uma partição por evento perdem a ordem.'),
        fill('q8', 'Complete com o nome da tabela do padrão que guarda eventos pendentes de publicação junto da mudança de negócio.', `CREATE TABLE ___ (id INTEGER PRIMARY KEY AUTOINCREMENT, tipo TEXT, payload TEXT, enviado INTEGER DEFAULT 0)`, ['outbox'], 'A tabela outbox recebe o evento na mesma transação da mudança, e o relay a esvazia publicando no broker.')
      ]
    },
    {
      id: 'pha-19-resiliencia-retries-e-circuit-breaker',
      title: 'Resiliência: retries e circuit breaker',
      goal: 'Aplicar timeouts, retentativas com backoff e jitter, circuit breaker, bulkhead e degradação graciosa, e implementar um circuit breaker em PHP puro.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Falhas parciais são normais',
            'Em sistemas que dependem de outros serviços, falhas parciais são rotina: lentidão, perda de pacotes, serviço reiniciando. Resiliência é a capacidade de continuar útil, mesmo que degradado, diante dessas falhas, sem transformar um problema pequeno em uma queda geral. As técnicas desta lição se combinam: TIMEOUTS, RETRIES com backoff e jitter, CIRCUIT BREAKER, BULKHEAD e DEGRADAÇÃO GRACIOSA. Para o fundamento teórico de falhas, veja o curso de Computação Distribuída.'
          ),
          sl(
            'Timeouts',
            'Toda chamada externa precisa de timeout, de conexão e de resposta. Sem ele, um serviço lento prende processos do FPM (cada um aguardando), esgota o pool e derruba também as requisições que não dependem do serviço lento. No cURL: CURLOPT_CONNECTTIMEOUT e CURLOPT_TIMEOUT; em clientes HTTP, a opção equivalente. Escolha valores com base na latência normal (por exemplo, um múltiplo do percentil alto), e lembre que o timeout total de uma requisição deve ser maior que a soma dos timeouts das chamadas encadeadas em série.'
          ),
          sl(
            'Retries, backoff e jitter',
            'Repetir uma chamada que falhou ajuda com falhas transitórias, mas repetir sem cuidado piora: se mil clientes repetem juntos, derrubam o serviço que estava se recuperando (tempestade de retries). BACKOFF exponencial espera cada vez mais entre tentativas (1 s, 2 s, 4 s...). JITTER soma aleatoriedade à espera, para que os clientes não repitam sincronizados. Regras: limite o número de tentativas; repita somente erros transitórios (timeout, 503), não erros do cliente (400, 404); repita apenas operações IDEMPOTENTES ou com chave de idempotência (lição 18), senão um pagamento pode ser cobrado duas vezes.'
          ),
          sl(
            'Circuit breaker (executado)',
            'O circuit breaker funciona como o disjuntor de uma casa. Estado FECHADO: chamadas passam; falhas são contadas. Ao atingir um limite de falhas, passa a ABERTO: as chamadas são rejeitadas imediatamente, sem tocar o serviço doente, dando-lhe tempo de se recuperar e poupando os recursos de quem chama. Após um tempo de espera, vai a MEIO-ABERTO: deixa passar uma chamada de teste; se tiver sucesso, volta a FECHADO; se falhar, reabre. Abaixo, uma implementação em PHP puro com relógio injetado (para testar sem esperar), executada de verdade com limite de 2 falhas e espera de 10 unidades:',
            `final class CircuitBreaker {
    private string $estado = 'fechado'; private int $falhas = 0; private int $abriuEm = 0;
    public function __construct(private int $limite, private int $espera, private \\Closure $relogio) {}
    public function chamar(callable $f): string {
        $agora = ($this->relogio)();
        if ($this->estado === 'aberto') {
            if ($agora - $this->abriuEm < $this->espera) return 'rejeitada (circuito aberto)';
            $this->estado = 'meio-aberto';
        }
        try { $r = $f(); $this->estado = 'fechado'; $this->falhas = 0; return "ok: $r"; }
        catch (RuntimeException) {
            $this->falhas++;
            if ($this->estado === 'meio-aberto' || $this->falhas >= $this->limite) { $this->estado = 'aberto'; $this->abriuEm = $agora; }
            return 'falhou';
        }
    }
}
// saída real (t = tempo simulado):
// t=0: falhou [fechado]
// t=1: falhou [aberto]
// t=2: rejeitada (circuito aberto) [aberto]
// t=11: ok: resposta [fechado]
// t=12: ok: resposta [fechado]`
          ),
          sl(
            'Bulkhead e degradação graciosa',
            'BULKHEAD (antepara de navio) isola recursos para que a falha de uma parte não afunde o todo: pools de conexões, de workers ou de filas separados por dependência (o serviço de recomendações lento não consome os workers do checkout). DEGRADAÇÃO GRACIOSA é oferecer o que for possível quando algo falha: mostrar recomendações em cache ou ocultá-las, em vez de devolver erro 500 na página inteira; aceitar o pedido e processar o e-mail depois. Defina com o negócio o que é essencial (finalizar a compra) e o que é opcional (sugestões).'
          ),
          sl(
            'Observar e testar resiliência',
            'Meça: taxa de erros, latência por dependência, estado dos circuitos, número de retries. Alerte quando um circuito abrir. Teste de verdade: injete falhas e latência em ambiente de teste e observe o comportamento (experimentos de caos, por nome, só em ambientes controlados e autorizados). Registre falhas sem dados pessoais e com identificador de correlação. Um mecanismo de resiliência não testado é só uma esperança.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que toda chamada externa precisa de timeout?', 'a', [
          'Sem ele, um serviço lento pode prender processos e esgotar o pool, derrubando até requisições que não dependem dele',
          'Porque o PHP encerra o script sem timeout',
          'Porque o timeout acelera a resposta do serviço externo',
          'Porque o timeout é obrigatório para usar HTTPS'
        ], 'Esperas ilimitadas consomem workers até o esgotamento. O PHP não encerra sozinho por isso, o timeout não acelera o outro serviço e não tem ligação com HTTPS.'),
        mcq('q2', 'O que o jitter faz em uma estratégia de retries?', 'c', [
          'Aumenta o número de tentativas indefinidamente, até que o serviço volte a responder normalmente',
          'Transforma automaticamente a operação em idempotente, tornando seguro repetir qualquer chamada',
          'Soma aleatoriedade à espera, evitando que muitos clientes repitam ao mesmo tempo',
          'Desativa o backoff exponencial e passa a repetir a chamada em intervalos fixos e curtos'
        ], 'A aleatoriedade dessincroniza os clientes. Não aumenta tentativas, não torna operações idempotentes e complementa o backoff.'),
        mcq('q3', 'Qual operação NÃO deve ser repetida automaticamente sem uma chave de idempotência?', 'b', [
          'Consulta de um catálogo de produtos',
          'Cobrança de um pagamento',
          'Leitura do status de um pedido',
          'Busca de um endereço'
        ], 'Repetir uma cobrança pode cobrar duas vezes. Leituras são naturalmente idempotentes.'),
        fill('q4', 'Complete com o estado do circuit breaker em que as chamadas são rejeitadas imediatamente, sem tentar o serviço.', `// estado: fechado -> ___ -> meio-aberto`, ['aberto'], 'No estado aberto as chamadas são rejeitadas de pronto, dando tempo ao serviço de se recuperar.'),
        mcq('q5', 'No exemplo executado, por que em t=2 a chamada foi rejeitada mesmo sendo bem-sucedida?', 'c', [
          'O serviço estava realmente fora do ar naquele instante e a chamada foi tentada sem sucesso',
          'O limite de falhas configurado era 10, então o circuito já havia sido aberto por engano',
          'O circuito estava aberto e o tempo de espera ainda não havia passado',
          'O relógio injetado estava errado e fez o circuito calcular um tempo de espera incorreto'
        ], 'Aberto significa rejeitar sem chamar até passar a espera; a chamada nem foi tentada. Não houve relação com o estado real do serviço, o limite era 2 e o relógio é simulado.'),
        mcq('q6', 'O que acontece no estado meio-aberto se a chamada de teste falha?', 'a', [
          'O circuito reabre e volta a aguardar o tempo de espera',
          'O circuito fecha imediatamente, pois a chamada de teste já provou que o serviço respondeu',
          'O circuito é removido do código e passa a repetir as chamadas até que alguma funcione',
          'A chamada de teste é repetida em laço até dar certo, sem reabrir o circuito nesse intervalo'
        ], 'Falha na sondagem reabre o circuito. Fechar só ocorre com sucesso, e as outras opções não fazem parte do padrão.'),
        mcq('q7', 'Qual é um exemplo de degradação graciosa em uma loja virtual?', 'c', [
          'Retornar erro 500 para a página inteira quando um serviço secundário como o de recomendações falha',
          'Derrubar o servidor de aplicação para reiniciá-lo e tentar buscar as recomendações do zero',
          'Exibir a página do produto sem a seção de recomendações quando esse serviço falha',
          'Repetir a chamada ao serviço de recomendações em laço, sem limite de tentativas, até ele responder'
        ], 'Degradar é continuar com o essencial. Erro geral, reiniciar e repetir sem limite não preservam o serviço.'),
        fill('q8', 'Complete com o termo que designa o isolamento de recursos, como pools separados, para que uma falha não afete o todo (inspirado em navios).', `// ___: pools de workers separados por dependência`, ['bulkhead'], 'Bulkhead divide recursos em compartimentos independentes, contendo o alcance de uma falha.')
      ]
    },
    {
      id: 'pha-20-bancos-em-escala-replicas-e-sharding',
      title: 'Bancos em escala: réplicas e sharding',
      goal: 'Compreender pool de conexões, réplicas de leitura e atraso de replicação, particionamento e sharding, índices e planos, migrações online e consistência de leitura após escrita.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Conexões: o gargalo silencioso',
            'Cada processo PHP-FPM abre sua própria conexão ao banco; com centenas de workers e vários servidores, o banco esgota o limite de conexões antes de esgotar CPU. Soluções: dimensionar o pm.max_children do FPM junto do limite do banco; usar um pool de conexões externo (por nome, PgBouncer para PostgreSQL, ProxySQL para MySQL); e, com workers persistentes, conexões que sobrevivem entre requisições (com a atenção a conexões caídas e transações pendentes da lição 4). Conexões persistentes do PDO reduzem o custo de reconectar, mas acumulam conexões ociosas. Esta lição é conceitual; os exemplos de infraestrutura não foram executados aqui.'
          ),
          sl(
            'Réplicas de leitura e atraso',
            'Uma réplica de leitura é uma cópia do banco que recebe as mudanças do primário e atende só consultas, aliviando-o. Mas a replicação costuma ser ASSÍNCRONA: há um atraso (replication lag), de milissegundos a segundos ou mais sob carga. Ler de uma réplica pode trazer dado antigo. Frameworks permitem configurar conexões separadas de leitura e escrita; a regra é: escritas e leituras críticas no primário, leituras tolerantes a atraso (relatórios, listagens) nas réplicas.',
            `// ILUSTRATIVO, não executado aqui
$escrita = new PDO($dsnPrimario, $usuario, $senha);   // credenciais de variáveis de ambiente
$leitura = new PDO($dsnReplica, $usuario, $senha);`
          ),
          sl(
            'Consistência de leitura após escrita',
            'Cenário típico: o usuário salva o perfil (escrita no primário) e a página seguinte lê da réplica ainda atrasada, mostrando o dado antigo: parece que a gravação falhou. Soluções: após uma escrita, ler do primário por alguns segundos para aquele usuário (afinidade temporária ao primário, por cookie ou marca de tempo na sessão); exigir que a réplica alcance determinada posição antes de atender; ou usar o dado retornado pela própria escrita para montar a resposta. Escolha com base no que o negócio tolera: um saldo exige leitura no primário, uma contagem de visualizações não.'
          ),
          sl(
            'Particionamento e sharding',
            'PARTICIONAMENTO divide uma tabela grande em partes menores dentro do mesmo banco (por data ou faixa de id), melhorando manutenção e consultas que filtram pela chave de partição. SHARDING divide os dados entre VÁRIOS bancos ou servidores por uma chave (id do cliente, região): cada shard guarda parte dos dados e recebe parte da carga, permitindo crescer além de um único servidor. Custos: consultas que cruzam shards são difíceis, transações entre shards são complicadas, rebalancear dados dá trabalho e a escolha da chave de shard é difícil de mudar. Antes de fazer sharding, esgote alternativas mais simples: índices, cache, réplicas, arquivar dados antigos e um servidor maior.'
          ),
          sl(
            'Índices e planos de execução',
            'Um índice acelera buscas e ordenações às custas de espaço e de escritas mais lentas. Use o EXPLAIN (a sintaxe varia por banco) para ver o plano: se a consulta faz varredura completa (full scan) numa tabela grande onde esperava usar índice, algo está errado. Crie índices guiados por consultas reais; em índices compostos a ORDEM das colunas importa (o índice (a, b) ajuda filtros por a, e por a e b, mas não só por b). Evite funções sobre a coluna filtrada (WHERE LOWER(email) = ...) que impedem o uso do índice, e cuidado com SELECT * e paginação por OFFSET grande (prefira paginação por chave). Sempre use consultas preparadas.'
          ),
          sl(
            'Migrações online e privacidade',
            'Alterar o esquema em tabela grande e em uso pode travar escritas. Prática: migrações em passos compatíveis (EXPAND/CONTRACT): 1) adicionar a coluna nova, aceitando nulo; 2) fazer o código gravar nos dois lugares e preencher o histórico em lotes; 3) passar a ler da nova; 4) remover a antiga em outra versão. Cada versão do código funciona com o esquema antigo e com o novo, permitindo deploy sem parada e retorno seguro. Ferramentas de alteração online (por nome, gh-ost, pt-online-schema-change) ajudam em MySQL. Mantenha as migrações versionadas e testadas, e inclua a política de retenção: apague ou anonimize dados pessoais que não precisam mais existir.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que o número de conexões ao banco costuma ser um gargalo em PHP-FPM com muitos workers?', 'a', [
          'Cada processo abre sua própria conexão e o total pode ultrapassar o limite do banco',
          'O PHP só permite uma conexão ao banco por servidor, e as demais requisições precisam esperar',
          'O FPM impede o uso de qualquer pool de conexões, mesmo os que ficam fora do processo',
          'O banco de dados não aceita consultas preparadas, então cada consulta abre uma conexão nova'
        ], 'Muitos processos significam muitas conexões simultâneas. O PHP permite várias, pools externos são possíveis e consultas preparadas funcionam.'),
        mcq('q2', 'Qual é o risco de ler de uma réplica logo após uma escrita no primário?', 'c', [
          'A réplica apaga a escrita original do primário, porque considera a mudança uma duplicata',
          'O primário bloqueia a leitura por tempo indeterminado até que a réplica termine de sincronizar',
          'A réplica pode ainda não ter recebido a mudança, devolvendo dado antigo',
          'A réplica converte os dados para outro formato e devolve valores diferentes dos gravados'
        ], 'O atraso de replicação pode deixar a réplica desatualizada. Réplica não apaga escrita, o primário não bloqueia leituras assim e não há conversão de formato.'),
        mcq('q3', 'Em um fluxo, o usuário atualiza o perfil e logo vê o dado antigo. Qual solução costuma ser adequada?', 'a', [
          'Ler do primário por um curto período após a escrita para aquele usuário',
          'Desligar a replicação de forma definitiva, para que todos os dados fiquem apenas no primário',
          'Aumentar o timeout das consultas à réplica até que o dado novo finalmente apareça na tela',
          'Guardar o dado atualizado em um cookie do navegador e exibi-lo a partir dele nas próximas páginas'
        ], 'Afinidade temporária ao primário resolve o caso sem abrir mão das réplicas. Desligar replicação elimina o benefício, timeout não resolve atraso e dados pessoais em cookie são má prática.'),
        fill('q4', 'Complete com o termo da divisão de dados entre vários bancos ou servidores por uma chave, como id do cliente.', `// ___: cada servidor guarda parte dos clientes`, ['sharding', 'shard'], 'Sharding distribui os dados entre múltiplos servidores usando uma chave de shard.'),
        mcq('q5', 'Uma consulta filtra por WHERE LOWER(email) = ? e ignora o índice na coluna email. Qual é a causa?', 'c', [
          'O índice só funciona com colunas numéricas e é ignorado para qualquer coluna de texto',
          'O banco ignora os índices existentes quando a tabela passa de um certo número de linhas',
          'A função aplicada à coluna impede o uso do índice comum sobre ela',
          'O uso de consulta preparada desativa os índices, pois o plano é calculado antes dos valores'
        ], 'Aplicar função à coluna impede a busca direta no índice (a menos que exista índice sobre a expressão). Índices funcionam com textos, tabelas grandes e consultas preparadas.'),
        mcq('q6', 'Em um índice composto (a, b), qual filtro NÃO costuma aproveitá-lo bem?', 'c', [
          'Filtrar pela coluna a, que é a primeira coluna do índice composto e permite a busca direta',
          'Filtrar pelas colunas a e b juntas, na mesma ordem em que foram declaradas no índice',
          'Filtrar apenas pela coluna b, sem informar a coluna a',
          'Ordenar o resultado pela coluna a, aproveitando a ordenação já mantida dentro do índice'
        ], 'A ordem das colunas importa: o índice começa por a. Filtrar só por b não usa a parte inicial. As outras operações se beneficiam.'),
        mcq('q7', 'Qual é a estratégia expand/contract em migrações online?', 'b', [
          'Remover a coluna antiga e adicionar a nova no mesmo deploy',
          'Adicionar a coluna nova, gravar nos dois lugares, migrar o histórico em lotes, ler da nova e só depois remover a antiga',
          'Parar o sistema durante a migração',
          'Renomear a coluna e torcer para que o código antigo funcione'
        ], 'Passos compatíveis permitem deploy sem parada e retorno seguro. As demais abordagens causam falhas ou paradas.'),
        fill('q8', 'Complete com o comando que mostra o plano de execução de uma consulta (a sintaxe varia por banco).', `___ SELECT * FROM pedidos WHERE cliente_id = ?`, ['explain'], 'EXPLAIN exibe como o banco executará a consulta, ajudando a achar varreduras completas e índices ausentes.')
      ]
    },
    {
      id: 'pha-21-cache-avancado-e-estrategias',
      title: 'Cache avançado e estratégias',
      goal: 'Escolher estratégias de cache (cache-aside, write-through), evitar stampede, usar TTL com jitter, invalidar corretamente, aplicar cache HTTP e CDN, e cuidar de dados pessoais em cache.',
      xp: 30,
      intro: {
        slides: [
          sl(
            'Cache-aside e write-through',
            'CACHE-ASIDE (carregamento sob demanda): a aplicação consulta o cache; se há o dado (hit), usa; se não (miss), busca na origem (banco), grava no cache e devolve. É o padrão mais comum e simples. WRITE-THROUGH: toda escrita grava na origem e no cache juntos, mantendo-o sempre atualizado, ao custo de escritas mais lentas e de gravar dados que talvez nunca sejam lidos. Há também write-behind (grava no cache e depois na origem, com risco de perda). Escolha pela relação leitura/escrita e pela tolerância a dado desatualizado. Redis e Memcached são caches por nome; em PHP, a interface PSR-6/PSR-16 abstrai o armazenamento. Servidores de cache não existem neste ambiente.'
          ),
          sl(
            'Cache stampede',
            'Quando uma chave muito acessada expira, centenas de requisições percebem o miss ao mesmo tempo e todas vão à origem recalcular o mesmo valor, sobrecarregando-a: é o stampede (ou thundering herd). Defesas: TRAVA POR CHAVE (somente o primeiro recalcula, os demais esperam ou usam o valor antigo); TTL com jitter, para que chaves relacionadas não expirem juntas; recálculo antecipado (renovar um pouco antes de expirar); servir dado levemente vencido (stale-while-revalidate) enquanto um processo renova.'
          ),
          sl(
            'Travamento por chave (executado)',
            'A simulação abaixo usa três fibras (A, B, C) pedindo a mesma chave ao mesmo tempo. A primeira pega a trava e carrega da origem (carga lenta simulada com suspensão); as outras veem a trava, esperam e, ao retomar, encontram o valor no cache. Resultado: UMA ida à origem, em vez de três. Em produção, a trava seria distribuída (por exemplo, no Redis, com expiração para não travar para sempre se o processo morrer). Saída real:',
            `function buscar(string $k, array &$cache, array &$travas, int &$origem, callable $carregar): array {
    if (isset($cache[$k])) return [$cache[$k], 'hit'];
    if (isset($travas[$k])) return [null, 'espera'];
    $travas[$k] = true;
    try { $origem++; $cache[$k] = $carregar($k); } finally { unset($travas[$k]); }
    return [$cache[$k], 'miss: carregou'];
}
// três fibras pedem 'preco'; quem não pega a trava suspende e tenta de novo
// saída real:
// A: miss: carregou => 42
// B: hit apos espera => 42
// C: hit apos espera => 42
// idas a origem: 1`
          ),
          sl(
            'TTL, jitter e invalidação',
            'TTL (time to live) é o tempo de vida do item. TTL curto reduz dado velho e aumenta a carga na origem; TTL longo faz o contrário: escolha por dado. Some JITTER (um valor aleatório, por exemplo, mais ou menos 10 por cento) para dispersar as expirações. A famosa frase de que invalidação de cache é um dos problemas difíceis tem razão: estratégias são expirar por tempo (simples, tolera atraso), invalidar por evento (ao alterar o dado, apagar as chaves dependentes), ou versionar a chave (inclua a versão ou o hash do conteúdo na chave, e a chave antiga simplesmente deixa de ser usada). Cuidado com chaves que dependem do usuário ou do idioma: a chave deve incluir tudo o que altera o resultado, ou um usuário verá o conteúdo de outro.'
          ),
          sl(
            'Cache HTTP: Cache-Control e ETag',
            'O cache HTTP evita requisições inteiras. Cache-Control define a política: max-age (tempo de frescor), public (qualquer cache pode guardar) e private (só o navegador do usuário), no-store (não guardar). ETag é um identificador da versão do recurso; o cliente reenvia If-None-Match e, se não mudou, o servidor responde 304 Not Modified, sem corpo, economizando banda. Para respostas personalizadas (dados do usuário logado) use private ou no-store; marcar como public uma resposta com dados pessoais pode fazer um proxy ou CDN entregá-la a outra pessoa. O Vary indica de quais cabeçalhos a resposta depende (por exemplo, Accept-Language).',
            `// ILUSTRATIVO, não executado aqui
header('Cache-Control: public, max-age=300');      // conteúdo público e estático
header('ETag: "' . $versaoDoRecurso . '"');
// dados do usuário logado:
header('Cache-Control: private, no-store');`
          ),
          sl(
            'CDN e dados pessoais',
            'Uma CDN (rede de distribuição de conteúdo) replica seu conteúdo em servidores próximos aos usuários, reduzindo latência e carga na origem; funciona principalmente com Cache-Control e com invalidação (purge) quando o conteúdo muda. Boa para arquivos estáticos e páginas públicas. Quanto a dados pessoais: cache é uma CÓPIA do dado, com a mesma obrigação de proteção. Não coloque dados pessoais em cache compartilhado sem necessidade; defina TTL curto, chaves que incluam o usuário, não faça cache público de respostas autenticadas, proteja o acesso ao servidor de cache (rede privada e autenticação) e lembre-se de que pedidos de eliminação de dados também alcançam as cópias em cache (visão geral da LGPD, sem substituir orientação jurídica).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Como funciona o cache-aside?', 'a', [
          'A aplicação consulta o cache; em caso de miss, busca na origem, grava no cache e devolve o dado',
          'Toda escrita atualiza simultaneamente a origem e o cache',
          'O cache consulta a origem sozinho e a aplicação nunca o acessa',
          'A aplicação escreve apenas no cache e a origem é atualizada depois'
        ], 'No cache-aside a aplicação orquestra leitura e preenchimento. A segunda opção descreve write-through, a quarta write-behind, e a terceira não corresponde ao padrão.'),
        mcq('q2', 'O que é um cache stampede?', 'a', [
          'Muitas requisições recalculando ao mesmo tempo o mesmo item que acabou de expirar, sobrecarregando a origem',
          'A perda de todos os dados do cache por falta de energia',
          'O uso de TTL muito longo',
          'A duplicação de chaves por erro de digitação'
        ], 'A expiração de uma chave quente provoca uma enxurrada de recálculos. As demais opções são outros problemas.'),
        mcq('q3', 'No exemplo executado, por que houve apenas uma ida à origem?', 'd', [
          'O cache nunca expirou durante a simulação, então nenhuma fibra precisou buscar o valor na origem',
          'As outras duas fibras falharam ao tentar carregar o valor e foram encerradas pelo escalonador',
          'A origem respondeu mais rápido do que o previsto e as demais fibras reaproveitaram a resposta',
          'A trava por chave permitiu que só uma fibra carregasse, e as outras esperaram e leram do cache'
        ], 'Quem pegou a trava carregou; as demais esperaram o valor. Não houve falha das fibras, e o ponto é a trava, não a velocidade ou o TTL.'),
        fill('q4', 'Complete com o termo que designa a aleatoriedade somada ao TTL para evitar que muitas chaves expirem juntas.', `$ttl = 300 + random_int(0, 30); // TTL com ___`, ['jitter'], 'O jitter dispersa os instantes de expiração e reduz o risco de stampede em massa.'),
        mcq('q5', 'Qual cabeçalho é mais adequado para uma resposta com dados do usuário logado?', 'd', [
          'Cache-Control: public, max-age=86400',
          'Cache-Control: public, immutable',
          'ETag sem nenhum Cache-Control, deixando proxies decidirem',
          'Cache-Control: private, no-store'
        ], 'Dados personalizados não devem ser guardados por caches compartilhados. As outras opções permitiriam entrega do conteúdo a outra pessoa.'),
        mcq('q6', 'O cliente envia If-None-Match com o ETag que já possui e o recurso não mudou. O que o servidor deve responder?', 'b', [
          '200 com o corpo completo, sempre',
          '304 Not Modified, sem corpo',
          '404 Not Found',
          '500 Internal Server Error'
        ], 'O 304 informa que a cópia do cliente continua válida, economizando banda. Reenviar o corpo anula o ganho, e 404 e 500 indicam outros problemas.'),
        mcq('q7', 'Qual prática torna a chave de cache segura para conteúdo que varia por usuário?', 'd', [
          'Usar a mesma chave para todos os usuários e confiar em um TTL curto para renovar o conteúdo',
          'Usar a hora atual como chave, de forma que cada leitura gere uma entrada nova e isolada',
          'Guardar o conteúdo sem chave, em uma posição fixa do cache que todos os processos conhecem',
          'Incluir na chave tudo o que altera o resultado, como o id do usuário e o idioma'
        ], 'Chave incompleta pode servir o conteúdo de um usuário a outro. As demais opções ou não evitam isso ou inviabilizam o cache.'),
        fill('q8', 'Complete com a diretiva do cabeçalho Cache-Control que proíbe qualquer cache de guardar a resposta.', `Cache-Control: ___`, ['no-store'], 'no-store instrui navegadores e proxies a não armazenarem a resposta, adequada a dados sensíveis.')
      ]
    },
    {
      id: 'pha-22-seguranca-avancada-deserializacao-uploads-e-ssrf',
      title: 'Segurança avançada: deserialização, uploads e SSRF',
      goal: 'Entender o mecanismo por trás de unserialize inseguro, de uploads executáveis e de SSRF, e aplicar defesas em camadas sem depender de uma só barreira.',
      xp: 30,
      intro: {
        slides: [
          sl('Deserialização: por que unserialize() é perigoso', 'serialize() transforma um valor PHP em texto e unserialize() reconstrói o valor, inclusive OBJETOS de qualquer classe carregada. Ao reconstruir um objeto, o PHP pode chamar métodos mágicos como __wakeup() e __destruct() dessas classes. Se a entrada vem de fora, quem a controla escolhe QUAIS classes são instanciadas e com quais valores de propriedades. Quando classes da própria aplicação ou de bibliotecas fazem algo sensível nesses métodos (apagar arquivo, fazer requisição, gravar log), o conjunto vira uma cadeia de objetos que executa efeitos que ninguém planejou. O erro comum é achar que "é só um cookie de preferências". Regra: não chame unserialize() sobre dados que o usuário possa alterar. Este curso mostra só o mecanismo e a defesa, sem entradas de ataque.'),
          sl('Defesas: allowed_classes e formatos de dados', 'A melhor defesa é trocar o formato: para dados vindos de fora use JSON (json_decode devolve arrays, números, textos e objetos genéricos, sem métodos mágicos). Se o legado exige unserialize(), a opção allowed_classes => false transforma qualquer objeto em __PHP_Incomplete_Class inerte, e uma lista de nomes libera só as classes esperadas. Mesmo assim, prefira dados assinados (HMAC) para provar que o texto não foi alterado antes de desserializar. A assinatura não substitui a troca de formato, apenas reduz quem consegue entregar o conteúdo.', `<?php
declare(strict_types=1);

final class Preferencias
{
    public function __construct(public string $tema = 'claro') {}
}

$texto = serialize(new Preferencias('escuro'));
echo $texto, "\\n";

$inerte = unserialize($texto, ['allowed_classes' => false]);
echo get_class($inerte), "\\n";

$liberado = unserialize($texto, ['allowed_classes' => [Preferencias::class]]);
echo get_class($liberado), ' tema=', $liberado->tema, "\\n";

// Para dados vindos de fora: JSON.
$json = json_encode(['tema' => 'escuro'], JSON_THROW_ON_ERROR);
var_dump(json_decode($json, true, 4, JSON_THROW_ON_ERROR));

// Saída (executado de verdade):
// O:12:"Preferencias":1:{s:4:"tema";s:6:"escuro";}
// __PHP_Incomplete_Class
// Preferencias tema=escuro
// array(1) {
//   ["tema"]=>
//   string(6) "escuro"
// }`),
          sl('Uploads: o arquivo pode virar código', 'Um upload vira risco quando o servidor guarda o arquivo numa pasta pública e o interpreta. Se um arquivo .php enviado ficar em uma pasta servida pelo PHP, acessar a URL EXECUTA o conteúdo. Defesas combinadas: (1) gerar o nome no servidor (bin2hex(random_bytes(16)) mais extensão escolhida por você), sem usar o nome original; (2) validar o tipo pelo CONTEÚDO (finfo com FILEINFO_MIME_TYPE) contra lista de permissão, porque a extensão e o Content-Type do cliente são informados por quem envia; (3) limitar tamanho; (4) gravar FORA da raiz pública e servir por um script que define Content-Type e Content-Disposition; (5) configurar o servidor para não executar PHP na pasta de arquivos enviados. Imagens podem ser reprocessadas (reencodar) para descartar conteúdo extra. Cada camada cobre a falha da outra.', `<?php
declare(strict_types=1);

function extensaoPermitida(string $conteudo): ?string
{
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    return match ($finfo->buffer($conteudo)) {
        'image/png' => 'png',
        'image/jpeg' => 'jpg',
        'application/pdf' => 'pdf',
        default => null,
    };
}

$png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
var_dump(extensaoPermitida($png));
var_dump(extensaoPermitida('<?php echo 1;'));
$nome = bin2hex(random_bytes(16)) . '.png';
echo strlen($nome), " caracteres, nome gerado no servidor\\n";

// Saída (executado de verdade):
// string(3) "png"
// NULL
// 36 caracteres, nome gerado no servidor`),
          sl('SSRF: o servidor fazendo requisições por você', 'SSRF (Server-Side Request Forgery) ocorre quando a aplicação busca uma URL informada pelo usuário (pré-visualização de link, importar imagem, webhook configurável) e o atacante a aponta para destinos que só o servidor alcança: a rede interna, serviços de administração ou o endereço de metadados da nuvem. O servidor vira o intermediário. A defesa começa por NÃO aceitar URL livre: prefira lista de permissão de hosts. Quando for inevitável: aceitar só https, resolver o nome, rejeitar IPs privados e reservados, conectar no IP já validado (para evitar que o DNS mude entre a checagem e o uso, o chamado DNS rebinding), desabilitar redirecionamentos automáticos e limitar tempo e tamanho da resposta.'),
          sl('Validando IP e host em PHP', 'filter_var com FILTER_VALIDATE_IP e as flags FILTER_FLAG_NO_PRIV_RANGE e FILTER_FLAG_NO_RES_RANGE rejeita endereços privados (como 10.x e 192.168.x) e reservados (como 127.x e 169.254.x). Os endereços abaixo são apenas literais de teste: nenhuma conexão é aberta. Em produção, resolva o nome com dns_get_record ou gethostbynamel, valide CADA IP devolvido e conecte usando o IP validado (com o cabeçalho Host original). A lista de hosts permitidos continua sendo a barreira principal; a validação de IP é a rede de segurança.', `<?php
declare(strict_types=1);

function ipPublico(string $ip): bool
{
    return filter_var(
        $ip,
        FILTER_VALIDATE_IP,
        FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
    ) !== false;
}

function destinoPermitido(string $url, array $hostsPermitidos): bool
{
    $p = parse_url($url);
    if ($p === false || ($p['scheme'] ?? '') !== 'https' || empty($p['host'])) {
        return false;
    }
    return in_array(strtolower($p['host']), $hostsPermitidos, true);
}

foreach (['8.8.8.8', '10.0.0.5', '192.168.1.10', '127.0.0.1', '169.254.169.254', '::1', 'nao-e-ip'] as $ip) {
    echo str_pad($ip, 18), ipPublico($ip) ? 'publico' : 'rejeitado', "\\n";
}
$ok = ['api.parceiro.example'];
var_dump(destinoPermitido('https://api.parceiro.example/v1', $ok));
var_dump(destinoPermitido('http://api.parceiro.example/v1', $ok));
var_dump(destinoPermitido('https://interno.local/admin', $ok));

// Saída (executado de verdade):
// 8.8.8.8           publico
// 10.0.0.5          rejeitado
// 192.168.1.10      rejeitado
// 127.0.0.1         rejeitado
// 169.254.169.254   rejeitado
// ::1               rejeitado
// nao-e-ip          rejeitado
// bool(true)
// bool(false)
// bool(false)`),
          sl('XXE em conceito e defesa em profundidade', 'XXE (XML External Entity) acontece quando um parser XML processa entidades externas declaradas no próprio documento e, com isso, lê arquivos locais ou faz requisições. Nas versões modernas do PHP com libxml atual, entidades externas já não são carregadas por padrão; o risco reaparece quando alguém passa a opção LIBXML_NOENT ou LIBXML_DTDLOAD. Defesa: não usar essas opções, não aceitar DTD vindo do usuário e, se XML for dispensável, usar JSON. Defesa em profundidade é a ideia que une a lição: nenhuma camada sozinha é confiável, então combine formato seguro, validação, privilégio mínimo, rede de saída restrita (firewall de saída), pasta de uploads sem execução, logs e alertas. Veja o curso de Segurança Web (OWASP) para o catálogo completo.')
        ]
      },
      questions: [
          mcq('q1', 'Uma aplicação grava preferências do usuário em cookie usando serialize() e lê com unserialize($_COOKIE[\'pref\']). Qual é o problema central e a correção mais robusta?', 'c', [
            'O problema é o tamanho do cookie, que pode estourar o limite do navegador; basta comprimir o texto com gzcompress antes de gravar.',
            'O problema é que serialize() gera texto sem criptografia; basta aplicar base64_encode ao resultado para o usuário não conseguir ler nem editar.',
            'O cookie é controlado pelo cliente, que decide quais classes são instanciadas; troque o formato por JSON validado (ou assine o valor) e não desserialize objetos de fora.',
            'O problema é a falta de session_start(); com a sessão ativa, o unserialize() passa a receber dados confiáveis do servidor.'
          ], 'Quem controla o cookie controla o texto serializado e, com ele, as classes e propriedades reconstruídas. JSON elimina os métodos mágicos. Comprimir ou aplicar base64 não impede edição (é só codificação reversível) e a sessão não muda quem escreve no cookie.'),
          mcq('q2', 'O que muda ao chamar unserialize($texto, [\'allowed_classes\' => false])?', 'd', [
            'O PHP bloqueia a chamada inteira e lança uma exceção quando existir um objeto no texto.',
            'Os objetos são criados normalmente, mas os métodos __wakeup e __destruct são desativados por completo.',
            'Só as classes internas do PHP, como DateTime, são permitidas; as da aplicação continuam sendo instanciadas.',
            'Qualquer objeto presente no texto vira __PHP_Incomplete_Class, sem executar a lógica da classe original.'
          ], 'Com false nenhuma classe é instanciada: o objeto vira um marcador inerte (__PHP_Incomplete_Class). Não lança exceção, não cria o objeto "desativado" e não distingue classes internas de classes da aplicação.'),
          mcq('q3', 'Um formulário de avatar aceita o arquivo, confere que a extensão é .png e grava com o nome original na pasta /public/uploads. Qual melhoria cobre melhor o risco de execução de código?', 'a', [
            'Validar o tipo pelo conteúdo contra lista de permissão, gerar o nome no servidor e guardar fora da raiz pública (ou sem execução de PHP na pasta).',
            'Trocar a verificação da extensão por uma checagem do cabeçalho Content-Type enviado pelo navegador, que é mais confiável que a extensão do nome do arquivo.',
            'Converter o nome para minúsculas e remover espaços, mantendo a pasta pública para facilitar o acesso direto pela URL.',
            'Limitar o tamanho do arquivo; arquivos pequenos não conseguem conter código executável.'
          ], 'Extensão e Content-Type são informados pelo cliente; o conteúdo, o nome gerado e o local sem execução formam camadas independentes. Normalizar o nome não impede um arquivo executável e arquivos minúsculos podem conter código.'),
          fill('q4', 'Complete para recusar qualquer classe ao desserializar dados legados.', `$dados = unserialize($texto, ['allowed_classes' => ___]);`, ['false'], 'O valor false instrui o PHP a não instanciar nenhuma classe, deixando só marcadores inertes no lugar dos objetos.'),
          mcq('q5', 'Uma função de pré-visualização busca qualquer URL informada pelo usuário. Qual conjunto de medidas reduz o risco de SSRF de forma consistente?', 'b', [
            'Bloquear a palavra "localhost" e os endereços iniciados em 127 na URL informada, pois são os únicos destinos internos que um atacante tentaria alcançar.',
            'Lista de hosts permitidos, só https, validar o IP resolvido, desligar redirecionamentos e limitar tempo e tamanho da resposta.',
            'Exigir que a URL termine em .jpg ou .png, o que impede que ela aponte para serviços internos.',
            'Executar a busca em segundo plano com curl, já que processos assíncronos não são alcançáveis pela rede interna.'
          ], 'O servidor é o alvo de confiança do atacante; por isso a combinação de destino restrito e controle da conexão é necessária. Bloquear uma palavra é trivialmente contornado (IP literal, outros nomes), a extensão da URL não define o destino e o modo assíncrono não muda a rede acessível.'),
          mcq('q6', 'Por que validar o IP resolvido e conectar nesse mesmo IP, em vez de só checar o nome do host antes da requisição?', 'a', [
            'Porque o DNS pode devolver outro endereço entre a checagem e a conexão (DNS rebinding), burlando a validação feita só pelo nome.',
            'Porque nomes de domínio não podem ser lidos por parse_url, e só endereços IP são aceitos pelo curl ao abrir uma conexão de saída.',
            'Porque o IP é mais curto e economiza memória no servidor durante a requisição.',
            'Porque conectar por IP dispensa o certificado TLS, o que acelera a requisição.'
          ], 'O ataque explora a janela entre resolver o nome na checagem e resolver de novo na conexão. parse_url lê hosts normalmente, o tamanho do texto é irrelevante e a conexão por IP não dispensa a validação do certificado.'),
          mcq('q7', 'No contexto de XXE, qual prática o PHP moderno recomenda para parsear XML recebido de terceiros?', 'b', [
            'Ativar LIBXML_NOENT para que o parser expanda entidades e evite erros de leitura do documento.',
            'Não passar LIBXML_NOENT nem LIBXML_DTDLOAD, não aceitar DTD externo e preferir JSON quando XML não for obrigatório.',
            'Ler o XML com file_get_contents e dividir o texto por explode, pois as funções de string não processam entidades externas e dispensam o parser.',
            'Aceitar o XML depois de confirmar que o remetente está logado, já que usuários autenticados são confiáveis.'
          ], 'Entidades externas só entram em jogo com opções que as habilitam; evitá-las e recusar DTD fecha o vetor. NOENT habilita a expansão, quebrar XML com explode é frágil e autenticação não torna o conteúdo confiável.'),
          fill('q8', 'Complete a flag que rejeita endereços reservados (como 127.0.0.1) no filter_var.', `filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | ___);`, ['FILTER_FLAG_NO_RES_RANGE'], 'FILTER_FLAG_NO_RES_RANGE descarta faixas reservadas (loopback, link-local); NO_PRIV_RANGE descarta as privadas. Juntas cobrem os destinos internos mais comuns.')
      ]
    },
    {
      id: 'pha-23-seguranca-de-sessoes-e-csrf-em-profundidade',
      title: 'Segurança de sessões e CSRF em profundidade',
      goal: 'Proteger o ciclo de vida da sessão (fixação, roubo, rotação, revogação) e implementar defesas CSRF (synchronizer token e double submit) com cabeçalhos e cookies adequados.',
      xp: 30,
      intro: {
        slides: [
          sl('Como a sessão é atacada', 'A sessão liga um identificador (o session id, guardado em cookie) a dados no servidor. Quem possui o id age como o usuário. Fixação de sessão: o atacante faz a vítima usar um id que ele já conhece; se a aplicação não troca o id no login, ele passa a ter uma sessão autenticada. Roubo: o id vaza por XSS, tráfego sem TLS ou logs. Defesas: rotacionar o id no login e em qualquer elevação de privilégio com session_regenerate_id(true); aceitar apenas ids gerados pelo servidor (session.use_strict_mode=1); manter o id só em cookie (session.use_only_cookies=1), fora da URL; e dar tempo de vida razoável com expiração por inatividade e por duração absoluta.'),
          sl('Cookie de sessão: HttpOnly, Secure e SameSite', 'HttpOnly impede que JavaScript leia o cookie (reduz o estrago de um XSS). Secure só envia o cookie por HTTPS. SameSite controla o envio em requisições vindas de outros sites: Strict não envia, Lax envia apenas em navegações de topo com método seguro (GET) e None envia sempre (exige Secure). Lax é um bom padrão e já corta boa parte do CSRF, mas não substitui o token: subdomínios do mesmo site e navegadores antigos ainda importam. Em PHP configure antes de session_start(). O código abaixo é ilustrativo, não executado aqui (depende de servidor web e navegador).', `<?php
declare(strict_types=1);

ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => true,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

// Após autenticar com sucesso:
session_regenerate_id(true);
$_SESSION['usuario_id'] = 42;
$_SESSION['criada_em'] = time();   // para expiração absoluta`),
          sl('CSRF: synchronizer token', 'CSRF (Cross-Site Request Forgery) faz o navegador da vítima enviar, com os cookies dela, uma requisição que altera estado em um site onde ela está logada. O synchronizer token é a defesa clássica: o servidor gera um valor aleatório imprevisível, guarda na sessão, o coloca num campo oculto do formulário e, ao receber o POST, compara o valor enviado com o da sessão usando hash_equals (comparação em tempo constante). Um site de terceiros não consegue ler o token por causa da política de mesma origem. Erros comuns: token previsível (como md5 do tempo), aceitar a requisição quando o campo vem ausente e proteger só alguns métodos. Proteja todo método que altera estado (POST, PUT, PATCH, DELETE) e não faça alterações em GET.', `<?php
declare(strict_types=1);

$sessao = [];   // simula $_SESSION nesta demonstração

function emitirToken(array &$sessao): string
{
    $sessao['csrf'] = bin2hex(random_bytes(32));
    return $sessao['csrf'];
}

function validarToken(array $sessao, ?string $enviado): bool
{
    return isset($sessao['csrf'], $enviado) && hash_equals($sessao['csrf'], $enviado);
}

$token = emitirToken($sessao);
var_dump(validarToken($sessao, $token));
var_dump(validarToken($sessao, 'valor-forjado'));
var_dump(validarToken($sessao, null));
echo strlen($token), " caracteres hex\\n";

// Saída (executado de verdade):
// bool(true)
// bool(false)
// bool(false)
// 64 caracteres hex`),
          sl('CSRF: double submit com token assinado', 'Em APIs sem estado de sessão no servidor usa-se double submit cookie: o token vai em um cookie E em um cabeçalho (ou campo); o servidor confere se os dois coincidem. A versão ingênua é fraca, porque um atacante que controla um subdomínio pode plantar o cookie. A versão robusta assina o token com HMAC ligado ao identificador da sessão: o servidor recalcula a assinatura e compara, sem precisar guardar nada. O segredo do HMAC vem de variável de ambiente, fora do código (aqui há um valor de demonstração definido só para o exemplo).', `<?php
declare(strict_types=1);

putenv('APP_SEGREDO=<SEGREDO-SO-PARA-DEMO>');   // em produção vem do ambiente
$segredo = (string) getenv('APP_SEGREDO');

function emitir(string $sessaoId, string $segredo): string
{
    $nonce = bin2hex(random_bytes(8));
    return $nonce . '.' . hash_hmac('sha256', $sessaoId . '|' . $nonce, $segredo);
}

function conferir(string $sessaoId, string $token, string $segredo): bool
{
    [$nonce, $mac] = array_pad(explode('.', $token, 2), 2, '');
    return hash_equals(hash_hmac('sha256', $sessaoId . '|' . $nonce, $segredo), $mac);
}

$t = emitir('sessao-A', $segredo);
var_dump(conferir('sessao-A', $t, $segredo));
var_dump(conferir('sessao-B', $t, $segredo));
var_dump(conferir('sessao-A', 'abc.def', $segredo));

// Saída (executado de verdade):
// bool(true)
// bool(false)
// bool(false)`),
          sl('Clickjacking e cabeçalhos de segurança', 'Clickjacking embute seu site num iframe invisível para induzir cliques. A defesa é proibir o enquadramento: o cabeçalho Content-Security-Policy com frame-ancestors \'none\' (ou \'self\') e, por compatibilidade, X-Frame-Options: DENY. Outros cabeçalhos úteis: X-Content-Type-Options: nosniff, Strict-Transport-Security (HSTS) para forçar HTTPS, Referrer-Policy para não vazar URLs e Cache-Control: no-store em páginas autenticadas. Em PHP use header() antes de qualquer saída, de preferência em um ponto central (middleware ou front controller). Cabeçalhos são camada extra: não corrigem uma aplicação vulnerável.', `<?php
// Ilustrativo, não executado aqui (precisa de resposta HTTP).
header("Content-Security-Policy: frame-ancestors 'none'; default-src 'self'");
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
header('Cache-Control: no-store');`),
          sl('Sessões em APIs, logout e revogação', 'Navegador: cookie de sessão HttpOnly com SameSite e token CSRF. API consumida por apps ou outros servidores: costuma-se usar tokens no cabeçalho Authorization, que NÃO são enviados automaticamente pelo navegador e por isso não sofrem CSRF clássico; em compensação, guarde-os com cuidado no cliente. Logout de verdade invalida no SERVIDOR: destrua a sessão (session_destroy, limpe $_SESSION e o cookie). Para tokens com validade longa mantenha uma lista de revogação ou use tokens de acesso curtos com refresh token rotativo. Quem troca a senha ou detecta suspeita deve invalidar todas as sessões ativas do usuário. Registre eventos de login e logout em logs sem dados pessoais desnecessários (id do usuário em vez de e-mail).')
        ]
      },
      questions: [
          mcq('q1', 'Um site mantém o mesmo session id antes e depois do login. Qual ataque isso facilita e qual é a correção?', 'a', [
            'Fixação de sessão; chamar session_regenerate_id(true) ao autenticar e ativar session.use_strict_mode.',
            'Injeção de SQL; trocar as consultas de autenticação por prepared statements e limitar o tamanho do campo de senha ao autenticar o usuário.',
            'Clickjacking; enviar o cabeçalho X-Frame-Options nas respostas do site.',
            'Força bruta; limitar o número de requisições por IP na tela de login.'
          ], 'Se o id não muda, quem o conhecia antes passa a ter uma sessão autenticada; a rotação no login resolve. As outras opções tratam problemas diferentes (SQL, enquadramento em iframe, tentativas repetidas).'),
          mcq('q2', 'Qual é o efeito de SameSite=Lax em um cookie de sessão?', 'b', [
            'O cookie deixa de ser lido por scripts JavaScript da página e só trafega em requisições feitas para o mesmo domínio do site.',
            'O cookie não é enviado em requisições entre sites, exceto em navegações de topo com método seguro como GET.',
            'O cookie só é enviado por conexões HTTPS, mesmo entre sites diferentes.',
            'O cookie passa a ser enviado nas requisições de outros sites, inclusive POST em iframes.'
          ], 'Lax limita o envio cross-site, liberando apenas navegações de topo seguras. A leitura por JavaScript é controlada por HttpOnly e o envio só por HTTPS por Secure; enviar em todos os casos é o comportamento de None.'),
          mcq('q3', 'Por que o token CSRF deve ser comparado com hash_equals em vez de ==?', 'b', [
            'O == não funciona com textos hexadecimais e devolve false.',
            'A comparação em tempo constante evita vazar, pelo tempo de resposta, quantos caracteres do início estavam corretos.',
            'hash_equals converte o token em um hash SHA-256 antes de comparar, o que protege o valor armazenado contra leitura em caso de vazamento.',
            'O == ignora diferenças de maiúsculas e minúsculas, o que quebra a unicidade do token.'
          ], 'O objetivo é tempo constante, ligado a ataques de temporização. O == funciona com hex, hash_equals não aplica SHA-256 ao valor e o problema de maiúsculas não é o motivo da função.'),
          fill('q4', 'Complete a função que compara dois textos em tempo constante.', `$ok = ___($sessao['csrf'], $enviado);`, ['hash_equals'], 'hash_equals(string $conhecido, string $informado) compara em tempo constante; o primeiro argumento deve ser o valor conhecido (do servidor).'),
          mcq('q5', 'Uma API JSON usa o token no cabeçalho Authorization (e não em cookie). Por que o risco de CSRF clássico é menor nesse desenho?', 'c', [
            'Cabeçalhos HTTP são criptografados pelo navegador antes do envio ao servidor, então um site de terceiros não consegue forjá-los na requisição.',
            'O servidor ignora requisições feitas por navegadores quando recebe um cabeçalho Authorization.',
            'O navegador não anexa esse cabeçalho sozinho a requisições de outros sites; um script do atacante teria de conhecer o token.',
            'Tokens em cabeçalho expiram automaticamente quando a aba é fechada.'
          ], 'Cookies são anexados automaticamente (base do CSRF); cabeçalhos manuais não são. Cabeçalhos não são cifrados por esse motivo, o servidor não distingue navegador assim e a expiração depende da política do token.'),
          mcq('q6', 'No double submit com token assinado por HMAC ligado ao id da sessão, o que impede que um atacante que plantou um cookie próprio passe na validação?', 'd', [
            'O cookie plantado é rejeitado automaticamente pelo navegador por causa do HttpOnly.',
            'O servidor guarda os tokens emitidos em disco e, a cada requisição, compara o recebido com cada um deles, um por um.',
            'O token é regenerado a cada requisição, o que impede qualquer reutilização.',
            'A assinatura depende do segredo do servidor e do id da sessão da vítima, que o atacante não consegue forjar.'
          ], 'Sem o segredo, o atacante não calcula uma assinatura válida para a sessão da vítima. HttpOnly não impede a plantação por subdomínio, o desenho dispensa armazenamento e regenerar a cada requisição não é o mecanismo descrito.'),
          mcq('q7', 'Qual ação representa um logout seguro de verdade em uma aplicação com sessão no servidor?', 'c', [
            'Remover o link "Sair" da interface e esperar a expiração natural do cookie.',
            'Apagar o cookie no navegador, deixando a sessão no servidor intacta.',
            'Destruir a sessão no servidor, limpar $_SESSION e expirar o cookie no navegador.',
            'Redirecionar o usuário para a página inicial e reiniciar o contador de tempo da sessão.'
          ], 'A invalidação precisa ocorrer no servidor, senão o id continua válido para quem o possuir. Esconder o link, apagar só o cookie ou redirecionar não revogam a sessão.'),
          fill('q8', 'Complete o argumento que troca o id da sessão descartando a sessão antiga, após o login.', `session_regenerate_id(___);`, ['true'], 'Passar true apaga o arquivo da sessão antiga, impedindo que o id conhecido anteriormente continue válido.')
      ]
    },
    {
      id: 'pha-24-criptografia-aplicada-em-php',
      title: 'Criptografia aplicada em PHP',
      goal: 'Usar criptografia autenticada (AES-GCM), nonces, derivação de chaves e envelope encryption com rotação, evitando os erros clássicos de implementação.',
      xp: 30,
      intro: {
        slides: [
          sl('Regra de ouro e vocabulário', 'Não invente criptografia: use primitivas padronizadas e bibliotecas revisadas. Vocabulário: cifra simétrica usa a mesma chave para cifrar e decifrar (AES); hash resume dados de forma irreversível (SHA-256) e NÃO é cifra; HMAC é um hash com chave que prova integridade e origem; KDF (derivação de chave) transforma uma senha ou chave-mestra em chaves adequadas; nonce/IV é um valor único por mensagem. Criptografia autenticada (AEAD) entrega confidencialidade E integridade: qualquer alteração do texto cifrado é detectada. Cifras sem autenticação (AES-CBC puro) permitem alteração silenciosa e ataques sobre o preenchimento, por isso modos como GCM são preferidos. Erro comum: confundir codificação (base64) com cifra, que não protege nada.'),
          sl('AES-256-GCM com openssl', 'Com a extensão openssl: openssl_encrypt com \'aes-256-gcm\' recebe a chave (32 bytes), um IV de 12 bytes aleatório e ÚNICO por cifragem e devolve também a tag de autenticação. Guardamos IV + tag + texto cifrado juntos. Os dados adicionais autenticados (AAD) amarram o texto a um contexto (por exemplo o id do registro): trocar o contexto faz a decifragem falhar. Reutilizar o mesmo IV com a mesma chave em GCM destrói a segurança, por isso o IV vem de random_bytes a cada chamada.', `<?php
declare(strict_types=1);

function cifrar(string $texto, string $chave, string $aad = ''): string
{
    $iv = random_bytes(12);
    $tag = '';
    $ct = openssl_encrypt($texto, 'aes-256-gcm', $chave, OPENSSL_RAW_DATA, $iv, $tag, $aad, 16);
    return $iv . $tag . $ct;
}

function decifrar(string $blob, string $chave, string $aad = ''): ?string
{
    $r = openssl_decrypt(substr($blob, 28), 'aes-256-gcm', $chave, OPENSSL_RAW_DATA,
                         substr($blob, 0, 12), substr($blob, 12, 16), $aad);
    return $r === false ? null : $r;
}

$chave = random_bytes(32);   // demo; em produção vem de cofre/ambiente
$blob = cifrar('dado de exemplo', $chave, 'registro:7');

var_dump(decifrar($blob, $chave, 'registro:7'));
var_dump(decifrar($blob, $chave, 'registro:8'));          // contexto errado
$adulterado = $blob; $adulterado[40] = $adulterado[40] ^ "\\x01";
var_dump(decifrar($adulterado, $chave, 'registro:7'));      // byte alterado
var_dump(cifrar('x', $chave) !== cifrar('x', $chave));      // IVs diferentes

// Saída (executado de verdade):
// string(15) "dado de exemplo"
// NULL
// NULL
// bool(true)`),
          sl('Derivação de chaves e hash de senhas', 'Senhas e chaves-mestras não devem ser usadas direto como chave: use um KDF com salt aleatório e custo ajustável. hash_pbkdf2 (PBKDF2) está disponível no PHP; para armazenar SENHAS de usuários use password_hash com PASSWORD_ARGON2ID ou PASSWORD_BCRYPT (argon2 depende de como o PHP foi compilado), que embutem salt e custo. O salt evita tabelas pré-computadas e precisa ser único por usuário, mas não é segredo. O número de iterações é ajustado para tornar cada tentativa lenta; revise-o com o tempo conforme o hardware evolui, consultando a recomendação atual do OWASP. No exemplo, o salt fixo existe só para a saída ser reproduzível.', `<?php
declare(strict_types=1);

$salt = 'salt-fixo-so-para-demo';   // em produção: random_bytes(16) por usuário
$a = hash_pbkdf2('sha256', 'senha-de-teste', $salt, 100000, 32, true);
$b = hash_pbkdf2('sha256', 'senha-de-teste', $salt, 100000, 32, true);
$c = hash_pbkdf2('sha256', 'senha-de-teste', 'outro-salt', 100000, 32, true);

echo strlen($a), " bytes derivados\\n";
var_dump(hash_equals($a, $b));   // mesma entrada, mesma chave
var_dump(hash_equals($a, $c));   // salt diferente, chave diferente

$h = password_hash('senha-de-teste', PASSWORD_DEFAULT);
var_dump(password_verify('senha-de-teste', $h), password_verify('errada', $h));

// Saída (executado de verdade):
// 32 bytes derivados
// bool(true)
// bool(false)
// bool(true)
// bool(false)`),
          sl('Envelope encryption e rotação de chaves', 'Cifrar tudo com uma única chave-mestra é arriscado: trocá-la exigiria recifrar todos os dados. Na envelope encryption cada registro (ou lote) é cifrado com uma chave de dados (DEK) aleatória, e a DEK é cifrada por uma chave-mestra (KEK) guardada em cofre ou KMS. Gravamos junto o texto cifrado, a DEK cifrada e a versão da KEK. Rotação: cria-se uma nova versão da KEK e apenas as DEKs são recifradas (poucos bytes), sem tocar nos dados. O prefixo de versão permite ler dados antigos durante a transição.', `<?php
declare(strict_types=1);

function aes(string $t, string $k): string
{
    $iv = random_bytes(12);
    $tag = '';
    $c = openssl_encrypt($t, 'aes-256-gcm', $k, OPENSSL_RAW_DATA, $iv, $tag);
    return $iv . $c . $tag;
}

function des(string $b, string $k): ?string
{
    $n = strlen($b);
    $r = openssl_decrypt(substr($b, 12, $n - 28), 'aes-256-gcm', $k, OPENSSL_RAW_DATA,
                         substr($b, 0, 12), substr($b, $n - 16));
    return $r === false ? null : $r;
}

$keks = ['v1' => random_bytes(32), 'v2' => random_bytes(32)];   // vêm do cofre/KMS
$dek = random_bytes(32);
$registro = ['kek' => 'v1', 'dek' => aes($dek, $keks['v1']), 'dado' => aes('conteudo sigiloso', $dek)];

// Rotação: só a DEK é recifrada com a nova KEK.
$dekAberta = des($registro['dek'], $keks[$registro['kek']]);
$registro['dek'] = aes($dekAberta, $keks['v2']);
$registro['kek'] = 'v2';

$dek2 = des($registro['dek'], $keks[$registro['kek']]);
var_dump(des($registro['dado'], $dek2));
echo 'KEK atual: ', $registro['kek'], "\\n";

// Saída (executado de verdade):
// string(17) "conteudo sigiloso"
// KEK atual: v2`),
          sl('Erros clássicos e sodium', 'Erros recorrentes: reutilizar IV/nonce; usar ECB ou CBC sem autenticação; derivar chave com md5/sha1 simples; guardar a chave no repositório ou ao lado dos dados; usar rand()/mt_rand() para segredos (use random_bytes/random_int); comparar MACs com ==; cifrar sem definir quem pode decifrar; e esquecer a rotação. A extensão sodium (libsodium) oferece APIs de mais alto nível e menos armadilhas: sodium_crypto_secretbox, sodium_crypto_aead_xchacha20poly1305_ietf_encrypt e sodium_crypto_pwhash. Ela vem com o PHP moderno, mas NÃO está nesta máquina, então nenhum sodium_* foi executado aqui (ilustrativo). Dados pessoais cifrados continuam sendo dados pessoais: cifrar é medida de segurança, não substitui minimização e base legal.')
        ]
      },
      questions: [
          mcq('q1', 'Qual é a vantagem de AES-GCM sobre AES-CBC sem autenticação?', 'd', [
            'O GCM dispensa o uso de IV, porque o próprio modo já gera valores únicos sozinho a partir da chave e do contador interno.',
            'O GCM usa chaves menores e por isso é mais rápido de gerar.',
            'O GCM impede que a mesma chave seja usada para cifrar mais de uma mensagem.',
            'O GCM detecta qualquer alteração no texto cifrado por meio da tag, além de proteger o sigilo.'
          ], 'GCM é um modo autenticado (AEAD): a tag falha se algo for alterado. Ele ainda exige IV único (não dispensa), o tamanho da chave é o mesmo do AES e a mesma chave serve para várias mensagens desde que o IV não se repita.'),
          mcq('q2', 'Um desenvolvedor usa o mesmo IV de 12 bytes fixo no código para AES-GCM "porque é só um ambiente interno". Qual é o problema?', 'c', [
            'Não há problema, pois o IV não é segredo e o GCM tolera repetição.',
            'O IV fixo só afeta o desempenho, deixando o openssl mais lento, e a segurança do modo GCM permanece a mesma com a mesma chave.',
            'Repetir o IV com a mesma chave quebra as garantias do GCM, expondo relações entre mensagens e permitindo forjar tags.',
            'O problema é de formato: o GCM exige IV de 16 bytes e falharia.'
          ], 'O requisito do GCM é a unicidade do IV por chave, e a segurança colapsa se ela falha. Que o IV não seja segredo é verdade mas irrelevante para a repetição; não é questão de velocidade; 12 bytes é o tamanho recomendado.'),
          mcq('q3', 'Qual alternativa descreve corretamente o papel do salt em uma derivação de chave a partir de senha?', 'a', [
            'Torna a derivação única por usuário, inutilizando tabelas pré-computadas; não precisa ser secreto.',
            'Funciona como segunda senha secreta que deve ficar guardada fora do banco de dados, em um cofre separado da aplicação.',
            'Aumenta o tempo de cálculo de cada tentativa, substituindo o número de iterações.',
            'Criptografa a senha de forma reversível para que o administrador possa recuperá-la.'
          ], 'O salt diferencia as derivações e não precisa de sigilo. Quem controla o tempo é o custo/iterações, e hash/KDF são irreversíveis por desenho.'),
          fill('q4', 'Complete com a função que gera bytes aleatórios criptograficamente seguros para o IV.', `$iv = ___(12);`, ['random_bytes'], 'random_bytes usa a fonte aleatória do sistema operacional, adequada a chaves, IVs e tokens; rand e mt_rand não são apropriados.'),
          mcq('q5', 'Na envelope encryption, o que é recifrado quando a chave-mestra (KEK) é rotacionada?', 'd', [
            'Os registros de dados, que precisam ser lidos e gravados de novo.',
            'Nada: a rotação só vale para dados novos e dados antigos ficam ilegíveis.',
            'O salt de cada usuário, que passa a ser refeito.',
            'Somente as chaves de dados (DEKs), pois elas é que estão cifradas pela KEK.'
          ], 'As DEKs são pequenas e protegidas pela KEK; recifrá-las com a nova versão basta. Recifrar todos os dados é justamente o custo que o desenho evita, e dados antigos continuam legíveis via versão da KEK.'),
          mcq('q6', 'Um sistema guarda senhas de usuários com hash_pbkdf2 e iterações de 1000 por ser "rápido". Qual é a avaliação correta?', 'c', [
            'Está adequado, já que a velocidade do cálculo melhora a experiência de login e o salt compensa o baixo número de iterações.',
            'Está adequado, desde que o salt seja o mesmo para os usuários do sistema.',
            'O custo baixo facilita ataques de adivinhação; use password_hash e ajuste o custo conforme a recomendação atual.',
            'Está errado porque deveria usar md5, que é mais robusto que PBKDF2.'
          ], 'Lentidão controlada é o objetivo de um hash de senhas; poucas iterações a anulam. Salt compartilhado reduz a proteção e md5 é inadequado.'),
          mcq('q7', 'O que significa dizer que base64 não é criptografia?', 'b', [
            'Base64 exige uma chave de 32 bytes que costuma ser guardada no mesmo banco de dados, junto ao texto codificado.',
            'Qualquer pessoa reverte base64 sem chave; ele só codifica bytes em texto e não protege o conteúdo.',
            'Base64 só funciona com textos em inglês e perde acentos.',
            'Base64 cifra os dados, mas com um algoritmo antigo que já foi quebrado.'
          ], 'Base64 é uma codificação pública e reversível, sem segredo. Não usa chave, funciona com bytes quaisquer e nunca foi uma cifra.'),
          fill('q8', 'Complete o nome do algoritmo autenticado de 256 bits usado no openssl_encrypt.', `openssl_encrypt($t, '___', $chave, OPENSSL_RAW_DATA, $iv, $tag);`, ['aes-256-gcm'], 'O nome do algoritmo é aes-256-gcm; o modo GCM é o autenticado, que devolve a tag por referência.')
      ]
    },
    {
      id: 'pha-25-cadeia-de-suprimentos-composer-sbom-e-assinatura',
      title: 'Cadeia de suprimentos: Composer, SBOM e assinatura',
      goal: 'Reduzir o risco de dependências de terceiros: entender lock, dependências transitivas, SBOM, auditoria, confusão de dependência e políticas de atualização.',
      xp: 30,
      intro: {
        slides: [
          sl('O que é a cadeia de suprimentos de software', 'Sua aplicação é composta por código próprio e por dezenas ou centenas de pacotes de terceiros, instalados pelo Composer (gerenciador de dependências do PHP). Cada pacote é código que roda com os mesmos privilégios do seu, e cada um traz suas próprias dependências, as TRANSITIVAS: você pede o pacote A, A exige B, B exige C. Um ataque à cadeia de suprimentos compromete um elo (conta de mantenedor, pacote, build, repositório) para chegar a todos que o usam. Risco prático: você herda vulnerabilidades e decisões de pessoas que não conhece. A defesa é conhecer o que você usa (inventário), controlar o que entra (revisão e política) e agir rápido quando algo é descoberto.'),
          sl('composer.json, composer.lock e instalações reproduzíveis', 'composer.json declara o que a aplicação PEDE, com faixas de versão (por exemplo ^2.1). composer.lock registra EXATAMENTE o que foi resolvido: versão e hash de cada pacote, inclusive transitivos. Em produção e na integração contínua use composer install (respeita o lock), e não composer update (reresolve e muda versões sem revisão). Versione o composer.lock no repositório de aplicações. Erro comum: rodar update no servidor de produção, que gera um build diferente do testado. Em CI, composer install --no-dev --prefer-dist --no-scripts reduz o que é instalado e executado (aqui são comandos ilustrativos, o Composer não está nesta máquina).', `# Ilustrativo, não executado aqui (Composer ausente).
composer install --no-dev --prefer-dist --optimize-autoloader
composer audit            # consulta avisos de segurança conhecidos
composer outdated --direct
composer why vendor-b/util   # por que este pacote está instalado?`),
          sl('SBOM em conceito, com um inventário executável', 'SBOM (Software Bill of Materials) é a lista de ingredientes do software: componentes, versões, licenças e origem. Formatos padronizados (CycloneDX, SPDX) permitem que ferramentas cruzem a lista com bases de vulnerabilidades. O composer.lock já é a base natural: um script lê o lock e produz o inventário. O exemplo usa um lock FICTÍCIO embutido no código para ser executável sem Composer; a ideia é a mesma com o arquivo real. Um bom inventário separa dependências diretas (que você escolheu) das transitivas e sinaliza pacotes abandonados e licenças que exigem análise.', `<?php
declare(strict_types=1);

$lock = json_decode('{"packages":[
 {"name":"acme/http","version":"2.1.0","license":["MIT"]},
 {"name":"acme/util","version":"1.4.2","license":["MIT"]},
 {"name":"acme/legado","version":"0.9.0","license":["GPL-3.0-or-later"],"abandoned":true}
]}', true, 8, JSON_THROW_ON_ERROR);
$diretas = ['acme/http'];   // vem do composer.json (require)

foreach ($lock['packages'] as $p) {
    $tipo = in_array($p['name'], $diretas, true) ? 'direta' : 'transitiva';
    $alerta = !empty($p['abandoned']) ? ' ABANDONADO' : '';
    printf("%-14s %-7s %-10s %s%s\\n", $p['name'], $p['version'], $tipo, implode(',', $p['license']), $alerta);
}

// Saída (executado de verdade):
// acme/http      2.1.0   direta     MIT
// acme/util      1.4.2   transitiva MIT
// acme/legado    0.9.0   transitiva GPL-3.0-or-later ABANDONADO`),
          sl('Ataques: confusão de dependência, typosquatting e scripts', 'Confusão de dependência: sua empresa tem um pacote privado chamado empresa/auth; se o Composer também consulta um repositório público e lá existir um pacote de mesmo nome com versão maior, o instalador pode escolhê-lo. Defesa: declarar repositórios privados com prioridade e restringir quais pacotes vêm de cada fonte (o filtro only/exclude de repositórios), usar namespace próprio e reservar o nome no repositório público. Typosquatting usa nomes parecidos (um caractere trocado) esperando um erro de digitação: confira o nome e o mantenedor antes de instalar. Scripts de instalação (pre/post-install-cmd em pacotes e plugins do Composer) executam código na instalação: em CI considere --no-scripts e configure allow-plugins apenas para plugins que você conhece.'),
          sl('Pacotes abandonados, atualização e repositórios privados', 'Pacote abandonado é um risco crescente: sem mantenedor, falhas não são corrigidas. composer audit e os metadados do Packagist sinalizam o abandono; planeje a troca ou internalize (fork com responsável). Política de atualização saudável: atualizações pequenas e frequentes (automatizadas por bots que abrem pull requests), testadas pela suíte, em vez de saltos enormes uma vez por ano; correções de segurança com prazo definido. Repositórios privados (Satis, serviços de pacotes privados) dão controle sobre o que a empresa instala e permitem espelhar pacotes aprovados. Credenciais de acesso ficam em variáveis de ambiente do CI, nunca no composer.json.'),
          sl('Assinatura e proveniência em conceito', 'Proveniência responde: este artefato foi construído por quem, de qual código-fonte, em qual pipeline? Assinar artefatos (imagens de contêiner, pacotes, tags) com chaves ou assinatura sem chave vinculada à identidade do pipeline permite verificar a origem antes de implantar. Tags git assinadas, builds reproduzíveis e atestações de build ajudam a detectar adulteração entre o código e o que roda em produção. No ecossistema PHP isso se aplica sobretudo às suas imagens e artefatos de deploy; as ferramentas mudam, então confira a documentação atual. A lição é de processo: o que entra em produção deve ser rastreável até um commit revisado.')
        ]
      },
      questions: [
          mcq('q1', 'Qual é a diferença entre dependência direta e transitiva?', 'a', [
            'A direta é pedida no composer.json pela aplicação; a transitiva vem porque algum pacote exige.',
            'A direta é instalada em produção e a transitiva só no ambiente de desenvolvimento.',
            'A direta é de código aberto e a transitiva é um pacote privado da empresa, o que muda a licença aplicada a cada uma.',
            'A direta é atualizada pelo composer install e a transitiva só pelo composer update.'
          ], 'Transitivas são as exigidas por outros pacotes; você não as escolheu, mas executa seu código. Ambas são instaladas em produção (exceto as dev), a licença não define a categoria e install respeita o lock para as duas.'),
          mcq('q2', 'Um pipeline de deploy roda composer update no servidor a cada release. Qual é o principal risco?', 'c', [
            'O composer.lock fica grande demais e atrasa o autoloader.',
            'O update desativa automaticamente o OPcache até a próxima reinicialização do servidor, e isso torna a aplicação mais lenta após cada release.',
            'As versões resolvidas podem diferir das testadas, trazendo código novo sem revisão.',
            'O update só funciona se o PHP estiver em modo CLI, o que quebra o FPM.'
          ], 'update reresolve as versões dentro das faixas, o que muda o build testado. O tamanho do lock, o OPcache e o modo CLI não são o problema central.'),
          mcq('q3', 'Sua empresa usa o pacote privado empresa/auth e também consulta o Packagist. Por que isso exige cuidado?', 'd', [
            'O Packagist apaga automaticamente pacotes públicos cujos nomes coincidam com os de repositórios internos de uma empresa cliente.',
            'O Composer só aceita um repositório por projeto e ignora os demais em silêncio.',
            'Pacotes privados não podem ter dependências, pois o Composer só resolve nomes públicos.',
            'Um pacote público com o mesmo nome e versão maior pode ser escolhido no lugar do privado, a menos que as fontes sejam restritas.'
          ], 'Esse é o cenário de confusão de dependência: sem restrição de origem, a versão mais alta vence. Os outros comportamentos descritos não existem.'),
          fill('q4', 'Complete o comando que instala exatamente o que está no composer.lock.', `composer ___ --no-dev --prefer-dist`, ['install'], 'composer install usa o lock; composer update reresolve versões e reescreve o lock.'),
          mcq('q5', 'Para que serve um SBOM?', 'd', [
            'Para criptografar o código-fonte antes do deploy e impedir que servidores públicos de espelhamento o leiam durante a distribuição.',
            'Para impedir que pacotes de terceiros executem código na instalação.',
            'Para substituir os testes automatizados na verificação de qualidade.',
            'Para listar componentes, versões e licenças, permitindo cruzar o inventário com vulnerabilidades conhecidas.'
          ], 'O SBOM é um inventário; ele não cifra nada, não bloqueia scripts (isso é config do Composer) e não testa comportamento.'),
          mcq('q6', 'Um pacote usado em produção foi marcado como abandonado no Packagist, mas ainda funciona. Qual a postura mais madura?', 'b', [
            'Ignorar o aviso enquanto os testes passarem, pois abandono de um pacote não afeta a segurança da aplicação que o usa.',
            'Planejar substituição ou assumir a manutenção de um fork, registrando o risco e o prazo.',
            'Remover o pacote do composer.json sem trocar o código que o usa.',
            'Fixar a versão com um asterisco para receber qualquer correção futura.'
          ], 'Sem mantenedor, vulnerabilidades novas não serão corrigidas; é preciso um plano. Ignorar acumula risco, remover quebra a aplicação e o asterisco não cria correções que ninguém publica.'),
          mcq('q7', 'Por que executar a instalação em CI com --no-scripts pode ser vantajoso?', 'a', [
            'Scripts de pacotes e plugins rodam código arbitrário durante a instalação; desativá-los reduz a superfície, e o que for necessário roda de forma explícita.',
            'Os scripts do Composer são lentos porque usam a rede mais de uma vez por pacote.',
            'Sem scripts o autoloader do Composer deixa de ser gerado, e a aplicação passa a falhar ao carregar as classes das dependências instaladas.',
            'Os scripts só rodam em Windows e por isso são inúteis em servidores Linux.'
          ], 'O benefício é segurança: menos código de terceiros executado de forma implícita. O autoloader continua sendo gerado e os scripts rodam em qualquer sistema.'),
          fill('q8', 'Complete o comando do Composer que consulta avisos de segurança conhecidos das dependências instaladas.', `composer ___`, ['audit'], 'composer audit compara as versões do lock com avisos de segurança publicados.')
      ]
    },
    {
      id: 'pha-26-hardening-de-php-fpm-e-sistema',
      title: 'Hardening de PHP-FPM e do sistema',
      goal: 'Configurar o php.ini de produção e o isolamento de processos (pools, usuários, permissões, contêiner) para limitar o estrago de uma falha na aplicação.',
      xp: 30,
      intro: {
        slides: [
          sl('Hardening: reduzir superfície e limitar o estrago', 'Hardening é configurar o ambiente para que uma falha na aplicação tenha efeito pequeno. Dois princípios: reduzir a superfície (desligar o que não se usa) e privilégio mínimo (o processo só acessa o necessário). Na prática atuam três camadas: o PHP (php.ini), o gerenciador de processos (PHP-FPM, com pools) e o sistema (usuários, permissões, contêineres, módulos de segurança). Nenhuma camada substitui código seguro; elas existem para quando o código falhar.'),
          sl('php.ini de produção: as diretivas que mais importam', 'display_errors=Off (erros vão ao log, nunca ao usuário) e log_errors=On; expose_php=Off (não anuncia a versão no cabeçalho); allow_url_include=Off e, se possível, allow_url_fopen=Off; open_basedir restringe os diretórios que o PHP pode abrir; disable_functions desliga funções perigosas que a aplicação não usa (exec, shell_exec, system, passthru, proc_open, popen); upload_max_filesize, post_max_size, max_file_uploads e max_execution_time limitam abuso; session.cookie_httponly, session.cookie_secure e session.use_strict_mode protegem a sessão. Cuidado: disable_functions e open_basedir são redes de proteção parciais e não impedem toda forma de abuso. O PHP traz php.ini-production como ponto de partida.', `; Ilustrativo, não executado aqui (arquivo de configuração).
expose_php = Off
display_errors = Off
log_errors = On
error_log = /var/log/php/app-error.log
allow_url_include = Off
open_basedir = /var/www/app:/tmp/app
disable_functions = exec,shell_exec,system,passthru,proc_open,popen
upload_max_filesize = 5M
post_max_size = 8M
session.cookie_httponly = 1
session.cookie_secure = 1
session.use_strict_mode = 1`),
          sl('Auditoria automática da configuração', 'Configuração se desvia com o tempo. Vale ter uma checagem automatizada que compare o valor efetivo com a política da equipe (em PHP, ini_get() lê o valor atual; php -i lista tudo). O exemplo compara dois arrays fictícios: o que a política espera e o que foi encontrado em um servidor imaginário, e lista as divergências. Em um pipeline real a mesma lógica rodaria sobre ini_get() dentro do ambiente de produção (ou de uma imagem idêntica).', `<?php
declare(strict_types=1);

$politica = [
    'expose_php' => '0',
    'display_errors' => '0',
    'log_errors' => '1',
    'allow_url_include' => '0',
    'session.cookie_httponly' => '1',
    'session.use_strict_mode' => '1',
];
$encontrado = [   // simulado; no real: ini_get($chave)
    'expose_php' => '1',
    'display_errors' => '0',
    'log_errors' => '1',
    'allow_url_include' => '0',
    'session.cookie_httponly' => '1',
];

foreach ($politica as $chave => $esperado) {
    $atual = $encontrado[$chave] ?? '(ausente)';
    printf("%-26s %-9s %s\\n", $chave, $atual, $atual === $esperado ? 'ok' : "DIVERGENTE (esperado $esperado)");
}

// Saída (executado de verdade):
// expose_php                 1         DIVERGENTE (esperado 0)
// display_errors             0         ok
// log_errors                 1         ok
// allow_url_include          0         ok
// session.cookie_httponly    1         ok
// session.use_strict_mode    (ausente) DIVERGENTE (esperado 1)`),
          sl('Pools e usuários separados no PHP-FPM', 'O PHP-FPM executa a aplicação em pools de processos, cada um com seu próprio usuário, grupo, socket e limites. Cada site ou aplicação deve ter um pool com usuário distinto: se um site for comprometido, o atacante herda só as permissões daquele usuário e não lê os arquivos do vizinho. Diretivas do pool: user e group, listen (socket Unix com listen.owner e listen.mode restritos), pm.max_children, request_terminate_timeout e php_admin_value para fixar valores que a aplicação não pode alterar com ini_set. Permissões de arquivos: o código deve ser legível mas NÃO gravável pelo usuário do pool; só pastas de cache, logs e uploads são graváveis, e fora da raiz pública quando possível.', `; Ilustrativo, não executado aqui (arquivo de pool do PHP-FPM).
[loja]
user = loja
group = loja
listen = /run/php/loja.sock
listen.owner = www-data
listen.mode = 0660
pm = dynamic
pm.max_children = 20
request_terminate_timeout = 30s
php_admin_value[open_basedir] = /var/www/loja:/tmp/loja
php_admin_flag[display_errors] = off`),
          sl('Isolamento: contêiner, SELinux e AppArmor; logs e atualização', 'Contêineres e namespaces isolam processos, sistema de arquivos e rede: rode como usuário sem privilégios, com sistema de arquivos raiz somente leitura (e um volume gravável para o que precisa), e remova capacidades desnecessárias (veja o curso de Containers). SELinux e AppArmor são módulos de controle de acesso obrigatório: definem o que cada processo pode tocar, mesmo que ele rode como root, e funcionam como última barreira. Mantenha logs de erro e acesso em local gravável só pelo serviço, com rotação e retenção definidas, e sem dados pessoais em excesso. Atualize PHP, extensões, o sistema operacional e a imagem base com frequência; versões fora de suporte não recebem correções de segurança.')
        ]
      },
      questions: [
          mcq('q1', 'Por que display_errors deve ficar desligado em produção?', 'c', [
            'Porque erros exibidos deixam o PHP mais lento ao renderizar cada página, já que o interpretador refaz a análise do arquivo.',
            'Porque o PHP deixa de registrar o erro quando ele é exibido na tela.',
            'Mensagens de erro podem expor caminhos, trechos de consulta e detalhes internos; o correto é registrar no log.',
            'Porque exibir erros desativa o OPcache até a próxima reinicialização.'
          ], 'O problema é o vazamento de informação para quem usa o site. O custo de desempenho é irrelevante, o log funciona independentemente e não há relação com o OPcache.'),
          mcq('q2', 'Dois sites rodam no mesmo servidor, ambos no mesmo pool do PHP-FPM e com o mesmo usuário. Qual é o risco?', 'a', [
            'O comprometimento de um site dá acesso aos arquivos e segredos do outro.',
            'Os dois sites compartilham as variáveis de sessão por padrão.',
            'O PHP-FPM deixa de aplicar o limite pm.max_children.',
            'O servidor web não consegue servir arquivos estáticos dos dois.'
          ], 'Mesmo usuário significa mesmas permissões de arquivo; por isso se separam pools e usuários. Sessões compartilhadas dependem de configuração, e os limites e o serviço de estáticos não são afetados.'),
          mcq('q3', 'Qual afirmação sobre disable_functions está correta?', 'd', [
            'Impede por completo qualquer execução de comandos no sistema, mesmo por extensões.',
            'É uma diretiva que o próprio código da aplicação pode alterar em tempo de execução com ini_set, caso precise liberar uma função específica.',
            'Serve para desativar o tratamento de erros em funções de string.',
            'Reduz funções que a aplicação poderia usar para executar comandos, mas é uma rede de segurança parcial, não substitui código seguro.'
          ], 'Ajuda, mas há formas de contorno e ela é definida fora do código. Dizer que bloqueia tudo é exagero e o assunto não é tratamento de erros.'),
          fill('q4', 'Complete a diretiva do php.ini que impede o PHP de anunciar sua versão no cabeçalho de resposta.', `___ = Off`, ['expose_php'], 'expose_php=Off remove o cabeçalho X-Powered-By com a versão do PHP, reduzindo informação para quem faz varredura.'),
          mcq('q5', 'Em relação a permissões de arquivos, qual configuração é mais segura para o código da aplicação?', 'b', [
            'Dono igual ao usuário do pool, com gravação liberada para facilitar atualizações pela interface.',
            'Dono diferente do usuário do pool, legível pelo pool e não gravável por ele.',
            'Permissão 777 em toda a árvore para evitar erros de acesso.',
            'Gravável pelo pool só em horário comercial, controlado pelo cron.'
          ], 'Se o processo não pode escrever no código, um upload ou injeção não consegue alterá-lo. Gravação liberada ou 777 abre exatamente essa porta, e horários não são mecanismo de permissão.'),
          mcq('q6', 'Qual é o papel de SELinux ou AppArmor em um servidor PHP?', 'b', [
            'Substituir o firewall de rede por regras de aplicação em PHP.',
            'Restringir o que cada processo pode acessar, mesmo se o processo for comprometido.',
            'Compilar o PHP com menos extensões para reduzir o tamanho do binário e a quantidade de código disponível a quem invadir o servidor.',
            'Cifrar o php.ini para que os administradores não o leiam.'
          ], 'São controles de acesso obrigatório no sistema operacional, funcionando como última camada. Não substituem o firewall, não compilam o PHP e não cifram a configuração.'),
          mcq('q7', 'Qual prática de contêiner reforça o hardening de uma imagem PHP-FPM?', 'a', [
            'Rodar como usuário sem privilégios, com sistema de arquivos raiz somente leitura e volume gravável apenas onde necessário.',
            'Rodar como root dentro do contêiner para que o PHP consiga abrir qualquer arquivo montado e evitar erros de permissão.',
            'Incluir ferramentas de depuração e um shell completo na imagem de produção.',
            'Guardar segredos em variáveis definidas diretamente no Dockerfile versionado.'
          ], 'Privilégio mínimo e escrita restrita limitam o dano. Root, ferramentas extras e segredos na imagem aumentam a superfície ou vazam credenciais.'),
          fill('q8', 'Complete a diretiva do pool que define o usuário do sistema sob o qual os processos do pool executam.', `___ = loja`, ['user'], 'A diretiva user (com group) faz cada pool rodar com identidade própria, base do isolamento entre aplicações.')
      ]
    },
    {
      id: 'pha-27-observabilidade-opentelemetry-e-tracing',
      title: 'Observabilidade: OpenTelemetry e tracing',
      goal: 'Diferenciar logs, métricas e traces, propagar contexto entre serviços, controlar amostragem e cardinalidade e proteger dados pessoais nos atributos.',
      xp: 30,
      intro: {
        slides: [
          sl('Os três sinais: logs, métricas e traces', 'Observabilidade é a capacidade de entender o que acontece dentro do sistema a partir do que ele emite. Logs são registros de eventos em texto ou JSON (o que aconteceu, quando). Métricas são números agregados ao longo do tempo (requisições por segundo, p95 de latência, uso de memória), baratos e ótimos para alertas. Traces mostram o caminho de UMA requisição por vários serviços, dividido em spans (cada span é uma operação com início, duração e atributos). Cada sinal responde a uma pergunta: métricas dizem QUE há um problema, traces dizem ONDE, logs dizem O QUÊ aconteceu naquele ponto. Erro comum: depender só de logs soltos, sem correlação entre serviços.'),
          sl('OpenTelemetry e propagação de contexto', 'OpenTelemetry (OTel) é um padrão aberto com APIs, SDKs e um protocolo (OTLP) para gerar e exportar logs, métricas e traces, sem amarrar você a um fornecedor; há SDK para PHP, mas ele depende de pacotes do Composer e aqui será apenas citado, sem execução. O que mantém um trace unido entre serviços é a propagação de contexto: o serviço que chama envia, em um cabeçalho HTTP, o trace id e o span id atual; o chamado cria seus spans como filhos. O formato padrão é o cabeçalho traceparent do W3C: versão, trace id (32 hex), span id (16 hex) e flags, separados por hífen.'),
          sl('Gerando e propagando um trace id em PHP puro', 'O código abaixo implementa só a mecânica do traceparent: gera ids com random_bytes, monta o cabeçalho, valida o formato de um cabeçalho recebido e cria um span filho (mesmo trace id, novo span id). Em produção use o SDK do OpenTelemetry; aqui o objetivo é entender o que ele faz. Quando o cabeçalho recebido é inválido, o serviço inicia um trace novo em vez de falhar. Os valores são aleatórios, então só as propriedades verificáveis são impressas.', `<?php
declare(strict_types=1);

function novoTraceparent(): string
{
    return sprintf('00-%s-%s-01', bin2hex(random_bytes(16)), bin2hex(random_bytes(8)));
}

function parseTraceparent(string $h): ?array
{
    if (!preg_match('/^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/', $h, $m)) {
        return null;
    }
    return ['trace' => $m[1], 'span' => $m[2], 'flags' => $m[3]];
}

function filho(array $ctx): string
{
    return sprintf('00-%s-%s-%s', $ctx['trace'], bin2hex(random_bytes(8)), $ctx['flags']);
}

$raiz = parseTraceparent(novoTraceparent());
$filho = parseTraceparent(filho($raiz));
var_dump($raiz['trace'] === $filho['trace']);   // mesmo trace
var_dump($raiz['span'] === $filho['span']);     // span novo
var_dump(parseTraceparent('lixo-recebido'));    // inválido: começa trace novo
echo strlen($raiz['trace']), ' e ', strlen($raiz['span']), " hex\\n";

// Correlação: o mesmo trace id vai em cada linha de log.
echo json_encode(['nivel' => 'info', 'msg' => 'pedido criado', 'trace_id' => $raiz['trace']]), "\\n";

// Saída (executado de verdade; varia a cada execução):
// bool(true)
// bool(false)
// NULL
// 32 e 16 hex
// {"nivel":"info","msg":"pedido criado","trace_id":"27261a07ae6c341ea1367f74fd6e4623"}`),
          sl('Amostragem, cardinalidade e correlação', 'Guardar 100% dos traces custa caro. Amostragem decide quais manter: por probabilidade (por exemplo 5% de tudo, decidida na entrada e propagada pelas flags), ou por cauda (guardar traces lentos ou com erro, decisão tomada após ver o trace completo). Cardinalidade é o número de valores distintos de um rótulo de métrica: usar user_id ou URL completa com ids como rótulo cria milhões de séries e derruba o sistema de métricas; use rótulos de baixa cardinalidade (rota modelo /pedidos/{id}, método, status). Correlação significa carregar o trace id nos logs, para sair de um alerta de métrica, ao trace e aos logs do mesmo pedido.'),
          sl('Privacidade nos atributos e SLOs', 'Atributos de spans e logs são facilmente enviados a terceiros e guardados por muito tempo. Não coloque CPF, e-mail, tokens, senhas, corpo de requisição ou consultas SQL com valores nos atributos; use identificadores internos e pseudonimizados e defina retenção. É uma exigência de minimização da LGPD (visão geral; confirme com orientação jurídica). SLI (indicador) é uma medida de qualidade, como a fração de requisições com sucesso em menos de 300 ms; SLO é a meta para o SLI (por exemplo 99,5% em 30 dias); o orçamento de erros é a margem que sobra e orienta quando priorizar confiabilidade sobre novas funcionalidades. Alertas devem partir de sintomas que afetam usuários, não de cada flutuação de CPU.')
        ]
      },
      questions: [
          mcq('q1', 'Um alerta mostra latência alta em um endpoint, e você precisa descobrir qual serviço da cadeia está lento. Qual sinal responde melhor a essa pergunta?', 'b', [
            'Métricas de uso de CPU de cada servidor, sem correlação com requisições.',
            'Traces distribuídos, que mostram a duração de cada span ao longo do caminho da requisição.',
            'Um arquivo de log único com as mensagens em ordem de chegada, sem id de correlação.',
            'O SLO mensal, que aponta qual serviço quebrou a meta.'
          ], 'Traces dividem uma requisição em spans e revelam onde o tempo foi gasto. CPU agregada e logs sem id não ligam eventos de serviços diferentes, e o SLO indica o descumprimento da meta, não o ponto lento.'),
          mcq('q2', 'O que o cabeçalho traceparent faz?', 'c', [
            'Informa ao servidor qual formato de log deve ser usado na resposta.',
            'Define o tempo máximo de processamento permitido para a requisição em cada serviço da cadeia, derrubando as chamadas que passarem do limite.',
            'Carrega o trace id e o span id atuais para que o serviço chamado crie spans filhos no mesmo trace.',
            'Autentica o serviço chamador por meio de uma assinatura criptográfica.'
          ], 'Ele é o mecanismo de propagação de contexto. Não define formato de log, timeout nem autenticação.'),
          mcq('q3', 'Uma métrica http_requests_total passa a ter o rótulo user_id, com milhões de usuários. Qual é o problema?', 'c', [
            'O rótulo user_id é reservado pelo padrão do OpenTelemetry e, quando usado em métrica, causa erro ao exportar os dados.',
            'As métricas deixam de somar corretamente quando há rótulos.',
            'A cardinalidade explode, gerando uma série para cada valor e sobrecarregando armazenamento e consultas.',
            'O PHP-FPM passa a recusar requisições com mais de dez rótulos.'
          ], 'Cada combinação de valores cria uma série nova; ids de usuário não têm limite. O resto são invenções: não há palavra reservada e os rótulos não impedem a soma.'),
          fill('q4', 'Complete o formato do cabeçalho: versão, trace id, span id e flags.', `$h = sprintf('00-%s-%s-01', bin2hex(random_bytes(16)), bin2hex(random_bytes(___)));`, ['8'], 'O span id tem 16 caracteres hexadecimais, que são 8 bytes; o trace id tem 32 hex (16 bytes).'),
          mcq('q5', 'Qual atributo de span é mais adequado do ponto de vista de privacidade?', 'b', [
            'O CPF do usuário, para facilitar o suporte a localizar o trace.',
            'Um identificador interno pseudonimizado do usuário, com retenção definida.',
            'O corpo completo da requisição, para reproduzir qualquer erro.',
            'O token de acesso da requisição, para identificar quem chamou.'
          ], 'Minimização: o necessário para correlacionar, sem expor dado pessoal ou credencial. CPF, corpo e token vazam informação sensível para sistemas de telemetria.'),
          mcq('q6', 'Qual é a vantagem da amostragem por cauda (tail-based) em relação à amostragem fixa de probabilidade?', 'a', [
            'A decisão é tomada com o trace completo, permitindo guardar os lentos ou com erro.',
            'Ela é decidida antes da primeira operação e por isso custa menos memória.',
            'Elimina a necessidade de propagar contexto entre serviços.',
            'Garante que os traces serão armazenados por tempo indefinido.'
          ], 'Com o trace completo dá para reter os casos interessantes. A decisão antecipada é a amostragem por probabilidade, a propagação continua necessária e nada é guardado para sempre.'),
          mcq('q7', 'Um SLO de 99,5% de requisições bem-sucedidas em 30 dias deixa que tipo de margem?', 'd', [
            'Uma garantia contratual de que o sistema não falhará por mais de uma fração do período, sob pena de multa ao cliente.',
            'Um limite de requisições por usuário no mesmo período.',
            'Um prazo máximo para responder chamados de suporte.',
            'Um orçamento de erros, a fração de falhas tolerada que orienta o ritmo de mudanças.'
          ], 'O orçamento de erros é a diferença até 100%. SLO é meta interna de confiabilidade, não contrato jurídico, limite de uso ou prazo de suporte.'),
          fill('q8', 'Complete com a função que gera bytes aleatórios para o trace id.', `$trace = bin2hex(___(16));`, ['random_bytes'], 'random_bytes(16) gera 16 bytes; bin2hex produz os 32 caracteres hexadecimais do trace id.')
      ]
    },
    {
      id: 'pha-28-profiling-xdebug-blackfire-e-flamegraphs',
      title: 'Profiling: Xdebug, Blackfire e flamegraphs',
      goal: 'Medir antes de otimizar: escolher entre amostragem e instrumentação, ler flamegraphs, perfilar com segurança em produção e fazer microbenchmarks com hrtime.',
      xp: 30,
      intro: {
        slides: [
          sl('Medir antes de otimizar', 'Otimizar por intuição costuma melhorar o que não importa. Profiling é medir onde o programa gasta tempo e memória. O processo: definir uma pergunta ("por que /relatorio demora 3 s?"), medir com carga representativa, achar o gargalo, alterar UMA coisa, medir de novo. Regras: otimize caminhos quentes (o que roda muito), observe percentis e não só médias, e confirme que a mudança preserva o comportamento (testes). Um ganho de 50% em código que ocupa 1% do tempo vale quase nada; achar o trecho que ocupa 60% vale muito. Erro comum: otimizar com dados de teste minúsculos, que não exibem o problema.'),
          sl('Instrumentação x amostragem e as ferramentas', 'Profilers por instrumentação registram TODA chamada de função (entrada e saída): dão contagens exatas, mas adicionam sobrecarga grande e distorcem o tempo. Os de amostragem consultam a pilha de chamadas em intervalos regulares (por exemplo, a cada poucos milissegundos): sobrecarga baixa, resultado estatístico, adequado até para produção. Ferramentas por nome: Xdebug (extensão que traz profiler por instrumentação, gera arquivos cachegrind, e depurador; pesado, para desenvolvimento), Blackfire (serviço comercial com sonda, compara perfis e roda com sobrecarga controlada), XHProf/Tideways (perfis leves por amostragem ou instrumentação seletiva) e o SPX. Cada ferramenta evolui, então confira a documentação atual.'),
          sl('Lendo um flamegraph', 'Um flamegraph desenha a pilha de chamadas: cada retângulo é uma função, a largura é a proporção do tempo (ou amostras) em que ela esteve na pilha, e a altura é a profundidade de chamadas. O eixo horizontal NÃO é o tempo cronológico: as barras são agrupadas por nome. Procure retângulos largos no topo: funções que gastam tempo elas mesmas ("self time"). Uma função larga que só chama filhas tem tempo "inclusivo" alto, mas o gargalo está nos filhos. Padrões típicos em PHP: consulta ao banco dentro de laço (muitos retângulos iguais de PDO), serialização repetida, autoload e reflexão em caminho quente, e I/O de rede esperando (largura sem uso de CPU).'),
          sl('Profiling com segurança em produção', 'Perfis contêm nomes de funções, argumentos e às vezes dados da requisição. Em produção: use amostragem de baixa sobrecarga, ative só em uma fração do tráfego ou por cabeçalho autorizado, nunca deixe o Xdebug ativado, não exponha a interface do profiler à internet, armazene os perfis com acesso restrito e retenção curta, e evite capturar valores de argumentos que contenham dados pessoais ou segredos. Defina antes um limite de tempo e rollback caso a sobrecarga afete usuários. Reproduzir o problema em ambiente de homologação com dados fictícios é preferível quando possível.'),
          sl('Microbenchmarks com hrtime', 'hrtime(true) devolve um contador monotônico em nanosegundos, adequado para medir intervalos (microtime sofre ajustes de relógio). Medir pouco tempo uma vez é enganoso: aqueça o código, repita muitas vezes, use mediana de várias rodadas e consuma o resultado (para que nada seja descartado). O exemplo compara dois jeitos de montar uma string. Os tempos variam por máquina e a diferença exata não importa; o aprendizado é o método. Microbenchmarks não substituem profiling da aplicação real: um resultado rápido isolado pode ser irrelevante no sistema inteiro.', `<?php
declare(strict_types=1);

function mediana(callable $fn, int $rodadas = 7, int $iter = 20000): float
{
    $fn(1000);   // aquecimento
    $tempos = [];
    for ($r = 0; $r < $rodadas; $r++) {
        $t0 = hrtime(true);
        $fn($iter);
        $tempos[] = (hrtime(true) - $t0) / $iter;   // ns por iteração
    }
    sort($tempos);
    return $tempos[intdiv($rodadas, 2)];
}

$concat = function (int $n): int {
    $s = '';
    for ($i = 0; $i < $n; $i++) { $s .= 'x'; }
    return strlen($s);
};
$repeat = function (int $n): int {
    $partes = [];
    for ($i = 0; $i < $n; $i++) { $partes[] = 'x'; }
    return strlen(implode('', $partes));
};

printf("concatenacao : %.1f ns/iter\\n", mediana($concat));
printf("array+implode: %.1f ns/iter\\n", mediana($repeat));
echo "valores variam por maquina; compare so a ordem de grandeza\\n";

// Saída (executado de verdade; varia a cada execução):
// concatenacao : 24.9 ns/iter
// array+implode: 13.4 ns/iter
// valores variam por maquina; compare so a ordem de grandeza`)
        ]
      },
      questions: [
          mcq('q1', 'Qual é a primeira atitude correta ao enfrentar uma página lenta?', 'a', [
            'Medir com carga representativa para encontrar o gargalo antes de alterar o código.',
            'Reescrever as funções mais longas, já que são as mais prováveis de serem lentas.',
            'Trocar o servidor por um maior e só depois investigar o código.',
            'Ativar os recursos de cache do sistema e verificar se melhora.'
          ], 'Sem medição, a otimização atinge o que pode não importar. Reescrever por tamanho, aumentar hardware ou cachear tudo são tentativas sem diagnóstico.'),
          mcq('q2', 'Qual é a diferença principal entre profiler por amostragem e por instrumentação?', 'd', [
            'A amostragem só funciona em ambiente de desenvolvimento por exigir a extensão carregada, e a instrumentação é a escolha própria de produção.',
            'A instrumentação mede a memória usada por cada função, e a amostragem mede o tempo de CPU gasto por elas.',
            'Não há diferença prática; os dois produzem os mesmos números.',
            'A amostragem consulta a pilha em intervalos, com baixa sobrecarga; a instrumentação registra cada chamada, com contagens exatas e sobrecarga maior.'
          ], 'Esse é o compromisso entre exatidão e custo. A amostragem é a opção típica de produção, ambas podem medir tempo e memória, e os resultados e a sobrecarga diferem.'),
          mcq('q3', 'Em um flamegraph, o que representa a largura de um retângulo?', 'b', [
            'O momento em que a função foi chamada, lido da esquerda para a direita como uma linha do tempo.',
            'A proporção do tempo (ou das amostras) em que aquela função esteve na pilha.',
            'O número de linhas de código da função.',
            'O volume de memória alocado exclusivamente por ela.'
          ], 'Largura é proporção de tempo na pilha; o eixo horizontal não é cronológico. Linhas de código e memória não definem a largura.'),
          fill('q4', 'Complete com a função que devolve um contador monotônico em nanosegundos.', `$t0 = ___(true);`, ['hrtime'], 'hrtime(true) devolve nanosegundos como inteiro, monotônico, apropriado para medir intervalos.'),
          mcq('q5', 'Um perfil mostra centenas de retângulos idênticos de PDO::query dentro de um laço, cada um curto. Qual é o diagnóstico mais provável?', 'd', [
            'Falta de memória no servidor, que força o PHP a repetir as consultas várias vezes até conseguir alocar o resultado.',
            'Um erro do profiler, que duplica chamadas por instrumentação.',
            'O OPcache desligado, que recompila a consulta a cada iteração.',
            'O padrão de várias consultas pequenas (N+1) que podem ser agrupadas em uma só.'
          ], 'Muitas chamadas curtas e repetidas são o sinal clássico de N+1. Memória, duplicação do profiler e OPcache (que trata de scripts, não de SQL) não explicam o padrão.'),
          mcq('q6', 'Qual cuidado é adequado ao perfilar em produção?', 'c', [
            'Manter o Xdebug ativo o tempo todo nos servidores para ter dados completos de cada requisição real.',
            'Publicar a interface do profiler com uma URL difícil de adivinhar.',
            'Usar amostragem de baixa sobrecarga em fração do tráfego, com acesso restrito e retenção curta dos perfis.',
            'Gravar os argumentos de função para facilitar a análise posterior.'
          ], 'Sobrecarga baixa e dados protegidos são essenciais. Xdebug permanente degrada o serviço, URL obscura não é controle de acesso e argumentos podem conter dados pessoais.'),
          mcq('q7', 'Por que repetir a medição várias vezes e usar a mediana em microbenchmarks?', 'c', [
            'Porque o hrtime só funciona depois da quinta chamada.',
            'Porque a mediana é igual à média e, por isso, dispensa o cálculo adicional, bastando somar as medições e dividir pela quantidade.',
            'Porque o tempo de uma execução sofre ruído (aquecimento, outros processos), e a mediana reduz o efeito de valores extremos.',
            'Porque repetir faz o OPcache descartar a otimização.'
          ], 'Ruído é inevitável e a mediana é robusta a outliers. hrtime funciona desde a primeira chamada, mediana e média diferem e o OPcache não tem relação com isso.'),
          fill('q8', 'Complete o divisor que converte nanosegundos (retorno de hrtime) em milissegundos.', `$ms = (hrtime(true) - $t0) / ___;`, ['1000000', '1_000_000', '1e6'], 'Um milissegundo tem um milhão de nanosegundos; hrtime(true) devolve nanosegundos.')
      ]
    },
    {
      id: 'pha-29-testes-avancados-contrato-mutacao-e-propriedades',
      title: 'Testes avançados: contrato, mutação e propriedades',
      goal: 'Ir além do teste unitário comum: contratos entre consumidor e provedor, testes de mutação, testes baseados em propriedades, flakiness e execução de suítes grandes.',
      xp: 30,
      intro: {
        slides: [
          sl('Por que ir além do teste unitário', 'Testes unitários verificam exemplos escolhidos por quem escreveu o código, e por isso herdam os pontos cegos dessa pessoa. Em sistemas grandes surgem outras perguntas: o serviço A e o serviço B ainda concordam sobre o formato da mensagem? Os meus testes realmente detectam um defeito, ou passam mesmo que o código esteja errado? O código se comporta bem para entradas que ninguém imaginou? Esta lição apresenta três técnicas para essas perguntas (contrato, mutação, propriedades) e como manter uma suíte grande confiável e rápida. Frameworks de teste como PHPUnit e Pest são citados só por nome.'),
          sl('Testes de contrato com consumidores', 'Em microsserviços ou integrações, subir todos os serviços para testar é lento e frágil. No teste de contrato dirigido pelo consumidor, quem CONSOME uma API descreve o que espera (campos, tipos, status) em um arquivo de contrato. O provedor executa esse contrato contra a sua implementação na integração contínua: se uma mudança quebrar a expectativa de algum consumidor, o build do provedor falha ANTES do deploy. Ferramentas como o Pact fazem esse fluxo (citadas só por nome, não executadas aqui). Contrato testa o formato e o significado combinado, não toda a lógica de negócio. Erro comum: contratos com valores exatos demais, que quebram por qualquer variação irrelevante; descreva tipos e campos obrigatórios.'),
          sl('Testes de mutação', 'Cobertura de linhas só diz que o código foi EXECUTADO, não que os testes verificaram algo. Teste de mutação altera o código automaticamente (troca > por >=, remove uma chamada, inverte uma condição) gerando "mutantes" e roda a suíte: se algum teste falha, o mutante foi morto (bom); se tudo passa, o mutante sobreviveu e revela teste fraco ou ausente. O índice de mutantes mortos mede a qualidade dos testes melhor que a cobertura. No PHP a ferramenta conhecida é o Infection. É custoso (muitas execuções), então rode em código crítico ou em mudanças recentes, e não em toda a base a cada commit.'),
          sl('Testes baseados em propriedades, com gerador de semente fixa', 'Em vez de exemplos, declaramos propriedades que devem valer para QUALQUER entrada ("o máximo de uma lista pertence à lista e é maior ou igual a todos") e deixamos um gerador criar centenas de casos aleatórios. Quando uma propriedade falha, reduzimos (shrinking) o caso a um exemplo mínimo. A semente fixa torna a execução reproduzível: a mesma falha aparece de novo. O exemplo implementa um gerador e um redutor simples e testa uma função com um defeito real (começa o máximo em zero, e por isso erra para listas só com negativos). O resultado depende do gerador mt_rand e da versão do PHP.', `<?php
declare(strict_types=1);

function maximo(array $xs): int            // implementação com defeito
{
    $m = 0;
    foreach ($xs as $x) { if ($x > $m) { $m = $x; } }
    return $m;
}

function propriedade(array $xs): bool
{
    return $xs === [] || (in_array(maximo($xs), $xs, true) && maximo($xs) === max($xs));
}

function gerar(): array
{
    $a = [];
    for ($i = mt_rand(0, 6); $i > 0; $i--) { $a[] = mt_rand(-5, 5); }
    return $a;
}

function reduzir(array $xs): array
{
    do {
        $mudou = false;
        foreach (array_keys($xs) as $i) {
            $c = $xs; unset($c[$i]); $c = array_values($c);
            if (!propriedade($c)) { $xs = $c; $mudou = true; break; }
        }
    } while ($mudou);
    return $xs;
}

mt_srand(2024);                                    // semente fixa
for ($n = 1; $n <= 200; $n++) {
    $caso = gerar();
    if (!propriedade($caso)) {
        echo "falhou no caso $n: ", json_encode($caso), "\\n";
        echo 'caso reduzido: ', json_encode(reduzir($caso)), "\\n";
        exit;
    }
}
echo "200 casos passaram\\n";

// Saída (executado de verdade):
// falhou no caso 8: [-5,-1]
// caso reduzido: [-1]`),
          sl('Flakiness e testes em escala', 'Teste instável (flaky) passa e falha sem mudança no código. Causas comuns: dependência de relógio, de ordem de execução, de dados compartilhados, de rede real, de aleatoriedade sem semente e de esperas fixas (sleep). Tratamento: injetar relógio e gerador de ids, isolar dados por teste (transação revertida ou banco em memória), usar dublês para rede, registrar a semente usada e colocar testes instáveis em quarentena com prazo, não ignorá-los. Em escala: pirâmide de testes (muitos unitários rápidos, menos de integração, poucos ponta a ponta), execução em paralelo, particionamento da suíte entre agentes de CI, cache de dependências e execução seletiva só dos testes afetados pela mudança. Suíte lenta ou instável deixa de ser confiada e acaba ignorada.')
        ]
      },
      questions: [
          mcq('q1', 'O que um teste de contrato dirigido pelo consumidor detecta antes do deploy?', 'a', [
            'Mudança no provedor que quebra o que algum consumidor espera.',
            'Qualquer erro de lógica de negócio dentro do consumidor, mesmo sem integração.',
            'Lentidão do provedor em horário de pico, medida com carga real de usuários.',
            'Vulnerabilidades de segurança nas bibliotecas do provedor e dos consumidores.'
          ], 'O contrato descreve a expectativa do consumidor e é verificado contra o provedor. Ele não substitui testes de lógica, de carga ou auditoria de dependências.'),
          mcq('q2', 'Um mutante sobreviveu na execução do Infection (a suíte continuou passando após a alteração do código). O que isso indica?', 'b', [
            'O código está correto e dispensa mais testes naquela região.',
            'Falta um teste, ou o existente não verifica aquele comportamento com rigor.',
            'A ferramenta falhou em aplicar a mutação e o resultado deve ser descartado.',
            'A cobertura de linhas está baixa, e basta executar mais linhas para matar o mutante.'
          ], 'Sobrevivência significa que nenhuma verificação percebeu a mudança. Cobertura alta pode coexistir com mutantes vivos, porque executar não é verificar.'),
          mcq('q3', 'Qual é uma boa propriedade para testar uma função que ordena uma lista?', 'a', [
            'A saída tem os mesmos elementos que a entrada e cada item é menor ou igual ao seguinte.',
            'A saída para a lista [3, 1, 2] é exatamente [1, 2, 3].',
            'A função termina em menos de um milissegundo para qualquer lista gerada, o que prova que a ordenação está correta para as entradas possíveis.',
            'A função não modifica o conteúdo da variável global usada na última execução.'
          ], 'Uma propriedade vale para todas as entradas geradas. O caso fixo é um exemplo, o tempo fixo é frágil e o uso de variável global não define ordenação.'),
          fill('q4', 'Complete com a função que fixa a semente do gerador mt_rand para tornar o teste reproduzível.', `___(2024);   // semente fixa
$n = mt_rand(0, 6);`, ['mt_srand'], 'mt_srand define a semente; com a mesma semente e a mesma versão do PHP, a sequência de mt_rand se repete.'),
          mcq('q5', 'Um teste falha a cada 20 execuções e depende de sleep(1) esperando um job. Qual é a melhor correção?', 'd', [
            'Aumentar o sleep para 5 segundos, esperando que o job termine antes da verificação e a falha pare de aparecer.',
            'Marcar o teste para ser ignorado, já que falha pouco.',
            'Executar o teste à noite, quando o servidor está mais ocioso.',
            'Trocar a espera fixa por sincronização explícita (aguardar a condição com limite de tempo) ou executar o job de forma síncrona no teste.'
          ], 'Esperas fixas dependem de sorte de tempo; sincronizar pela condição elimina a causa. Aumentar o sleep só esconde, ignorar remove proteção e o horário não resolve a corrida.'),
          mcq('q6', 'Por que a cobertura de linhas de 100% não garante testes bons?', 'c', [
            'Porque o PHP não consegue medir cobertura de funções privadas.',
            'Porque cobertura só conta testes de integração e ignora os unitários, o que faz o percentual refletir apenas parte da suíte de testes.',
            'Ela só mostra que as linhas foram executadas, sem provar que os resultados foram conferidos.',
            'Porque 100% de cobertura é matematicamente impossível em PHP.'
          ], 'Executar não é verificar: um teste sem asserções cobre linhas. As outras afirmações são falsas sobre a ferramenta.'),
          mcq('q7', 'Qual estratégia reduz o tempo de uma suíte grande sem perder segurança?', 'd', [
            'Remover os testes de integração e confiar em testes ponta a ponta, que cobrem o sistema inteiro de uma vez.',
            'Rodar a suíte completa uma vez por semana em vez de a cada alteração.',
            'Desativar as asserções dos testes mais lentos para que terminem antes.',
            'Paralelizar a execução, particionar entre agentes de CI e manter a maioria dos testes unitários e rápidos.'
          ], 'Paralelismo e a pirâmide de testes aceleram mantendo o feedback. Os demais caminhos atrasam o feedback ou eliminam a verificação.'),
          fill('q8', 'Complete o terceiro argumento de in_array para comparar valor e tipo (modo estrito) ao verificar se o máximo pertence à lista.', `in_array(maximo($xs), $xs, ___)`, ['true'], 'Com true, in_array usa comparação estrita (===), evitando que 0 e "0" sejam confundidos em propriedades de teste.')
      ]
    },
    {
      id: 'pha-30-testes-de-carga-e-capacidade',
      title: 'Testes de carga e capacidade',
      goal: 'Planejar testes de carga, entender saturação, filas e percentis e dimensionar FPM e banco a partir de números medidos.',
      xp: 30,
      intro: {
        slides: [
          sl('Para que servem os testes de carga', 'Teste de carga mede como o sistema se comporta sob volume realista de uso. Objetivos diferentes pedem perfis diferentes: carga normal (o dia comum), estresse (acima do esperado, até achar o ponto de quebra), pico (subida súbita, como uma promoção), resistência (soak: carga constante por horas, para achar vazamentos de memória e conexões) e capacidade (quanto o sistema aguenta antes de violar o SLO). Antes de medir, defina metas: por exemplo "p95 abaixo de 300 ms com 200 requisições por segundo e menos de 0,5% de erros". Sem meta não existe resultado de aprovado ou reprovado.'),
          sl('Ferramentas e regras de segurança', 'Ferramentas por nome: ab (ApacheBench), wrk e hey (simples, geram carga constante) e k6 (scripts em JavaScript, cenários, limiares). Regra essencial: teste carga SOMENTE em ambiente próprio ou com autorização por escrito do dono do sistema; carga sobre serviços de terceiros pode ser tratada como ataque. Use ambiente semelhante à produção (mesmo tipo de banco, mesmos parâmetros do FPM), com dados fictícios, e nunca com dados pessoais reais. Cuidado com o gerador de carga ser o gargalo (máquina fraca ou rede saturada) e com testes que só atingem o cache. Os comandos são citados por nome, sem execução aqui.'),
          sl('Saturação, filas e a Lei de Little', 'Quando a carga se aproxima da capacidade, a latência não cresce de forma linear: filas se formam e o tempo de resposta dispara. No PHP-FPM, cada requisição ocupa um worker (processo) do início ao fim; se todos estiverem ocupados, as novas esperam na fila de conexões. A Lei de Little relaciona três grandezas: L = λ × W, onde L é a média de requisições em andamento, λ a taxa de chegada (req/s) e W o tempo médio de cada requisição (s). Exemplo: 200 req/s com 50 ms por requisição exigem 10 workers ocupados em média; para manter folga (por exemplo 70% de utilização), dimensione 10 / 0,7 workers, arredondando para cima.'),
          sl('Percentis em PHP puro e dimensionamento', 'Médias escondem a cauda: poucos pedidos muito lentos quase não mexem na média, mas atingem usuários reais. Use percentis: p50 (mediana), p95, p99. O método do posto mais próximo (nearest-rank) ordena os valores e pega o de posição ceil(p/100 × n). O exemplo calcula percentis de latências fictícias em ms e aplica a Lei de Little. Para dimensionar o banco, some as conexões necessárias (workers × instâncias) e compare com o limite do servidor; um pool de conexões ou proxy evita que a quantidade de workers esgote o banco. Capacidade é revista a cada mudança relevante de código e de tráfego.', `<?php
declare(strict_types=1);

$lat = [42, 45, 47, 48, 50, 51, 52, 55, 58, 60, 61, 63, 65, 70, 72, 80, 95, 120, 300, 1800];

function percentil(array $v, float $p): int
{
    sort($v);
    $posto = (int) ceil($p / 100 * count($v));
    return $v[max(0, $posto - 1)];
}

printf("media: %.1f ms\\n", array_sum($lat) / count($lat));
foreach ([50, 95, 99] as $p) {
    printf("p%d: %d ms\\n", $p, percentil($lat, $p));
}
echo 'maximo: ', max($lat), " ms\\n";

$lambda = 200;      // req/s
$w = 0.050;         // s por requisicao
$l = $lambda * $w;  // Lei de Little
printf("em andamento (media): %.0f ; workers com 70%% de folga: %d\\n", $l, (int) ceil($l / 0.7));

// Saída (executado de verdade):
// media: 161.7 ms
// p50: 60 ms
// p95: 300 ms
// p99: 1800 ms
// maximo: 1800 ms
// em andamento (media): 10 ; workers com 70% de folga: 15`),
          sl('Interpretar resultados e agir', 'Leia o conjunto: taxa de erros, percentis, throughput e recursos (CPU, memória, conexões de banco, fila do FPM). Procure o ponto de joelho, onde a latência começa a disparar, e o recurso que saturou primeiro: ele é o gargalo e a primeira coisa a tratar (índice, consulta, cache, mais workers, mais instâncias). Mude uma variável por vez e repita o teste. Registre a versão do código, a configuração e os dados do teste para que a comparação seja justa. Em produção, observabilidade contínua (lição anterior) e alertas por SLO complementam o teste, porque o tráfego real nunca é igual ao simulado.')
        ]
      },
      questions: [
          mcq('q1', 'Por que acompanhar p95 e p99 em vez de só a média de latência?', 'b', [
            'Porque percentis são calculados somando a latência de todos os pedidos e dividindo pelo total.',
            'A média pode parecer boa enquanto uma minoria de pedidos muito lentos prejudica usuários reais.',
            'Porque p99 é igual ao valor máximo observado no teste.',
            'Porque a média só pode ser usada em testes que duram menos de um minuto.'
          ], 'Os percentis revelam a cauda de latência que a média dilui. A soma dividida pelo total é a própria média, p99 é diferente do máximo e a média não tem limite de duração.'),
          mcq('q2', 'Um serviço recebe 100 req/s e cada requisição leva em média 0,2 s. Pela Lei de Little, quantas requisições estão em andamento em média?', 'a', [
            '20',
            '2',
            '500',
            '0,002'
          ], 'L = λ × W = 100 × 0,2 = 20. Os outros valores vêm de inverter ou dividir as grandezas em vez de multiplicar.'),
          mcq('q3', 'Qual é um uso adequado de ferramentas como k6, wrk ou ab?', 'd', [
            'Medir o desempenho de um concorrente apontando a ferramenta para o site dele, já que as requisições são idênticas às de visitantes.',
            'Testar a produção de terceiros fora do horário de pico para não atrapalhar.',
            'Executar contra qualquer site público, pois a requisição é igual à de um usuário.',
            'Gerar carga em ambiente próprio de testes, ou em outro com autorização expressa do responsável.'
          ], 'Carga sem autorização pode se confundir com ataque e é ilegal em muitos casos. Horário ou semelhança com usuário não substituem a permissão.'),
          fill('q4', 'Na Lei de Little (L = λ × W), complete o nome da variável que guarda o tempo médio de cada requisição, W.', `$l = $lambda * $___;`, ['w'], 'Na Lei de Little, L = λ × W, em que W é o tempo médio de permanência (a duração média da requisição).'),
          mcq('q5', 'No PHP-FPM, todos os workers estão ocupados e chegam novas requisições. O que acontece?', 'c', [
            'O FPM cria workers sem limite até a memória acabar, ignorando pm.max_children.',
            'O FPM descarta silenciosamente as requisições mais antigas da fila.',
            'As novas requisições esperam na fila de conexões, e a latência percebida sobe.',
            'As requisições são executadas em paralelo dentro do mesmo worker.'
          ], 'O número de workers é limitado e cada um atende uma requisição por vez; o excedente espera. pm.max_children é respeitado e não há execução paralela dentro de um worker.'),
          mcq('q6', 'Um teste mostra p95 estável até 150 req/s e disparando acima disso, com CPU do banco em 100%. Qual é a ação mais coerente?', 'a', [
            'Tratar o banco, o recurso que saturou primeiro, com índices, ajuste de consultas, cache ou réplicas, e repetir o teste.',
            'Dobrar o número de workers do FPM, o que aumentaria a capacidade de processamento também do banco de dados saturado.',
            'Reduzir os percentis exibidos no relatório para evitar alarme na equipe e concentrar a análise na média, que parece saudável.',
            'Concluir que o teste está errado, pois sistemas reais não saturam.'
          ], 'O gargalo é o recurso saturado. Mais workers só enviam mais carga a um banco já saturado, e esconder números ou negar a saturação não resolvem.'),
          mcq('q7', 'Por que o teste de carga deve usar dados fictícios e não cópias da produção?', 'b', [
            'Porque cópias da produção costumam ser pequenas demais para gerar carga e por isso os resultados do teste não seriam representativos.',
            'Para evitar expor dados pessoais em ambientes de teste, cumprindo a minimização e a LGPD, sem perder realismo de volume.',
            'Porque dados fictícios fazem o banco responder mais rápido.',
            'Porque o k6 só aceita dados gerados por ele mesmo.'
          ], 'Ambientes de teste costumam ter menos controles que a produção; dados pessoais reais ali ampliam o risco. Os demais motivos são inventados.'),
          fill('q8', 'Complete com a função que ordena o array antes de pegar a posição do percentil.', `___($v);
$posto = (int) ceil($p / 100 * count($v));`, ['sort'], 'O método do posto mais próximo exige a lista ordenada; sort ordena de forma crescente.')
      ]
    },
    {
      id: 'pha-31-kubernetes-para-aplicacoes-php',
      title: 'Kubernetes para aplicações PHP',
      goal: 'Entender como uma aplicação PHP-FPM com nginx roda em pods: probes, recursos, desligamento gracioso, configuração, segredos, escala e tarefas agendadas.',
      xp: 30,
      intro: {
        slides: [
          sl('Da imagem ao pod', 'Kubernetes (K8s) orquestra contêineres: você declara o estado desejado (quantas réplicas, qual imagem, quais recursos) e ele o mantém. Um pod é a menor unidade e pode ter vários contêineres que compartilham rede. Uma aplicação PHP típica usa dois contêineres: nginx (recebe HTTP e serve estáticos) e PHP-FPM (executa o PHP), conversando por socket ou por localhost:9000 dentro do pod. Um Deployment mantém N réplicas idênticas e faz atualizações em etapas; um Service dá um endereço estável ao conjunto. A imagem deve ser imutável, versionada por tag e conter o código e as dependências já instalados (composer install no build, não no pod). Os arquivos YAML desta lição são ilustrativos e não foram executados aqui; para Docker em si veja o curso de Containers.'),
          sl('Probes: liveness e readiness', 'Probes são verificações periódicas. Readiness decide se o pod recebe tráfego: enquanto falhar, o Service o retira do balanceamento (sem reiniciá-lo). Liveness decide se o contêiner está travado e deve ser reiniciado. Regras: a liveness deve ser simples e NÃO depender do banco ou de serviços externos, senão uma falha do banco reinicia toda a frota em cascata; a readiness pode checar dependências indispensáveis, com cuidado. A startup probe dá tempo extra para a inicialização. O exemplo mostra a lógica separada em PHP e roda localmente como simulação.', `<?php
declare(strict_types=1);

// /livez: processo responde? Sem dependências externas.
function livez(): array { return [200, 'vivo']; }

// /readyz: pronto para receber tráfego? Checa o essencial.
function readyz(callable $bancoOk, bool $cacheAquecido): array
{
    if (!$bancoOk()) { return [503, 'banco indisponivel']; }
    if (!$cacheAquecido) { return [503, 'aquecendo']; }
    return [200, 'pronto'];
}

print_r(livez());
print_r(readyz(fn() => true, true));
print_r(readyz(fn() => false, true));   // sai do balanceamento, sem reiniciar

// Saída (executado de verdade):
// Array
// (
//     [0] => 200
//     [1] => vivo
// )
// Array
// (
//     [0] => 200
//     [1] => pronto
// )
// Array
// (
//     [0] => 503
//     [1] => banco indisponivel
// )`),
          sl('Recursos e dimensionamento do FPM', 'Cada contêiner declara requests (o que o agendador reserva) e limits (teto). Passar do limite de memória encerra o contêiner (OOMKilled); passar do limite de CPU apenas o limita (throttling). Para PHP-FPM, o número de workers (pm.max_children) precisa caber na memória: workers × memória média por worker deve ser menor que o limite do contêiner, com folga. Defina também request_terminate_timeout e pm = static ou dynamic conforme o padrão de carga (a Lei de Little da lição anterior ajuda). Um erro comum é deixar pm.max_children alto e sem limite de memória coerente, o que causa reinícios por OOM sob carga.', `# Ilustrativo, não executado aqui.
apiVersion: apps/v1
kind: Deployment
metadata: { name: loja }
spec:
  replicas: 3
  template:
    spec:
      terminationGracePeriodSeconds: 40
      containers:
        - name: php-fpm
          image: registro.example/loja-php:<TAG-IMUTAVEL>
          resources:
            requests: { cpu: "250m", memory: "256Mi" }
            limits:   { memory: "512Mi" }
          readinessProbe:
            httpGet: { path: /readyz, port: 8080 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /livez, port: 8080 }
            periodSeconds: 10
          lifecycle:
            preStop:
              exec: { command: ["sleep", "5"] }`),
          sl('Desligamento gracioso: SIGTERM e PHP-FPM', 'Ao encerrar um pod, o Kubernetes retira o endereço dos Services e envia um sinal de parada ao processo principal; passado o terminationGracePeriodSeconds, envia SIGKILL. No PHP-FPM, SIGTERM encerra imediatamente (requisições em andamento são cortadas), enquanto SIGQUIT faz o desligamento gracioso: para de aceitar conexões e termina as requisições em curso. A imagem oficial do PHP-FPM já define STOPSIGNAL SIGQUIT; confirme o que a SUA imagem usa. O nginx também usa SIGQUIT para parada graciosa. Como a retirada do endereço e o envio do sinal acontecem em paralelo, um preStop com uma pequena espera dá tempo para o tráfego parar de chegar antes de desligar. O período de graça deve ser maior que o tempo da requisição mais longa.'),
          sl('Configuração, segredos, escala e tarefas', 'Configuração não sensível vai em ConfigMap; credenciais vão em Secret (que por padrão é só codificado em base64, não cifrado: habilite cifragem no repouso e controle de acesso, ou use um cofre externo), injetados como variáveis de ambiente ou arquivos, nunca na imagem nem no repositório. HPA (Horizontal Pod Autoscaler) ajusta o número de réplicas conforme métricas (CPU, ou métricas próprias como a ocupação dos workers); conceitualmente: mais carga, mais pods, até um máximo, e o banco precisa suportar mais conexões. Tarefas pontuais usam Job; tarefas periódicas, CronJob, com concurrencyPolicy: Forbid quando duas execuções simultâneas não são seguras, e tarefas idempotentes porque podem ser reexecutadas. Filas de workers rodam em Deployments separados do tráfego web.')
        ]
      },
      questions: [
          mcq('q1', 'Por que a liveness probe não deve consultar o banco de dados?', 'd', [
            'Porque o PHP-FPM não consegue abrir conexões durante uma probe.',
            'Porque a liveness probe só aceita requisições do tipo POST, e o endpoint de banco de dados costuma responder a requisições GET.',
            'Porque consultar o banco aumenta o limite de memória do pod.',
            'Uma queda do banco faria todos os pods falharem na liveness e serem reiniciados em cascata, sem resolver nada.'
          ], 'A liveness serve para reiniciar contêineres travados; dependências externas pertencem à readiness. As demais razões são inventadas.'),
          mcq('q2', 'O que acontece com um pod cuja readiness probe falha?', 'b', [
            'É reiniciado imediatamente pelo kubelet e recriado em outro nó do cluster até que a readiness volte a responder.',
            'É retirado do balanceamento do Service e deixa de receber tráfego, sem ser reiniciado.',
            'É removido do cluster definitivamente.',
            'Passa a receber o dobro do tráfego para compensar.'
          ], 'A readiness controla o recebimento de tráfego. O reinício é função da liveness, e o pod não é apagado nem recebe mais carga.'),
          mcq('q3', 'Qual sinal faz o PHP-FPM terminar as requisições em andamento antes de parar?', 'b', [
            'SIGKILL',
            'SIGQUIT',
            'SIGTERM',
            'SIGHUP'
          ], 'SIGQUIT é o desligamento gracioso do PHP-FPM. SIGTERM encerra de imediato, SIGKILL não pode ser tratado e SIGHUP recarrega a configuração.'),
          fill('q4', 'Complete o sinal de desligamento gracioso do PHP-FPM.', `STOPSIGNAL SIG___`, ['QUIT'], 'SIGQUIT é o sinal de parada graciosa do PHP-FPM e do nginx.'),
          mcq('q5', 'Um contêiner com limite de memória de 512Mi roda PHP-FPM com 40 workers de cerca de 40Mi cada. O que é provável sob carga?', 'c', [
            'O Kubernetes reduz sozinho o pm.max_children do PHP-FPM para que o consumo caiba dentro do limite de memória definido.',
            'A CPU é limitada e a memória é ignorada.',
            'O consumo ultrapassa o limite e o contêiner é encerrado por OOM (OOMKilled).',
            'Os workers excedentes são movidos para outro pod automaticamente.'
          ], '40 × 40Mi = 1600Mi, bem acima de 512Mi. O Kubernetes não ajusta a configuração do FPM e a memória excedida é motivo de encerramento, não de throttling.'),
          mcq('q6', 'Qual afirmação sobre Secrets do Kubernetes está correta?', 'c', [
            'O conteúdo é cifrado por padrão com uma chave do cluster, o que dispensa cuidados adicionais de acesso e de backup.',
            'São apropriados para versionar senhas dentro do repositório da aplicação.',
            'O valor fica em base64, que é codificação e não cifra; é preciso cifra no repouso e controle de acesso ou um cofre externo.',
            'Só podem ser lidos pelo contêiner e não por quem tem acesso ao cluster.'
          ], 'Base64 é reversível; proteger Secrets exige configuração e permissões. Versionar senhas no repositório e supor sigilo total são erros comuns.'),
          mcq('q7', 'Por que um CronJob que processa pagamentos deve ser idempotente e, em geral, usar concurrencyPolicy Forbid?', 'a', [
            'Para uma reexecução ou execução simultânea não duplicar cobranças.',
            'Para o job ser executado mais rápido que as demais tarefas.',
            'Para o Kubernetes deixar de agendá-lo fora do horário comercial.',
            'Para evitar o uso de ConfigMaps pelo job.'
          ], 'Jobs podem rodar duas vezes por falhas e sobreposição; idempotência e Forbid protegem a consistência. Os outros motivos não se relacionam.'),
          fill('q8', 'Complete o tipo de recurso do Kubernetes que ajusta automaticamente o número de réplicas conforme métricas.', `kind: Horizontal___Autoscaler`, ['Pod'], 'HPA significa Horizontal Pod Autoscaler: escala horizontalmente o número de pods.')
      ]
    },
    {
      id: 'pha-32-serverless-e-php-na-nuvem',
      title: 'Serverless e PHP na nuvem',
      goal: 'Entender o modelo de funções sob demanda para PHP: ciclo de vida, cold start, limites, estado externo, eventos, custos e segurança.',
      xp: 30,
      intro: {
        slides: [
          sl('O modelo de funções sob demanda', 'Em serverless (FaaS) você entrega uma função e o provedor executa instâncias sob demanda, escalando de zero até a demanda e cobrando pelo tempo de execução. Não há servidor para administrar, mas há restrições: tempo máximo por execução, memória limitada, sistema de arquivos efêmero e nenhuma garantia de que duas chamadas caiam na mesma instância. PHP não é uma linguagem nativa em todos os provedores; ferramentas como o Bref (citado só por nome) empacotam o runtime do PHP e integram frameworks como Laravel e Symfony. Esta lição é conceitual e ilustrativa, sem nenhuma conta ou serviço real.'),
          sl('Cold start, limites e o que reutilizar', 'Cold start é o atraso na primeira chamada de uma instância nova: baixar o pacote, iniciar o runtime e inicializar a aplicação. Chamadas seguintes reaproveitam a instância (warm). Boas práticas: pacote pequeno (poucas dependências, sem arquivos de desenvolvimento), inicialização pesada fora do manipulador (feita uma vez por instância), autoload otimizado e cache de configuração gerado no build. Limites usuais incluem tempo máximo, memória, tamanho do pacote e do corpo da requisição; confira os valores atuais na documentação do provedor. Reutilizar conexões entre chamadas ajuda, mas exige tratar instâncias que são congeladas e reaproveitadas.'),
          sl('Estado externo e eventos', 'Como a instância pode desaparecer a qualquer momento, nenhum estado importante vive nela: sessões, cache, arquivos e filas ficam em serviços externos (banco, armazenamento de objetos, cache gerenciado). Funções são acionadas por eventos: requisições HTTP, mensagens de fila, arquivos criados, agendamentos. Filas e eventos costumam entregar pelo menos uma vez, então a função deve ser IDEMPOTENTE: processar o mesmo evento duas vezes não pode duplicar o efeito. O exemplo simula um manipulador de lote que registra os eventos já tratados e devolve as falhas parciais, no estilo de respostas de filas.', `<?php
declare(strict_types=1);

$processados = [];   // simula armazenamento externo (em produção: banco/cache)

function manipulador(array $evento, array &$processados): array
{
    $falhas = [];
    foreach ($evento['mensagens'] as $m) {
        if (isset($processados[$m['id']])) { continue; }          // idempotencia
        if (!isset($m['valor_centavos']) || !is_int($m['valor_centavos'])) {
            $falhas[] = $m['id'];                                 // falha parcial
            continue;
        }
        $processados[$m['id']] = true;
    }
    return ['falhas' => $falhas];
}

$lote = ['mensagens' => [
    ['id' => 'm1', 'valor_centavos' => 1500],
    ['id' => 'm2', 'valor_centavos' => 'abc'],
    ['id' => 'm1', 'valor_centavos' => 1500],   // reentrega
]];
print_r(manipulador($lote, $processados));
echo count($processados), " mensagem(ns) efetivamente processada(s)\\n";

// Saída (executado de verdade):
// Array
// (
//     [falhas] => Array
//         (
//             [0] => m2
//         )
// 
// )
// 1 mensagem(ns) efetivamente processada(s)`),
          sl('Custos e segurança de funções', 'Custo: normalmente por número de invocações e por memória × tempo. É barato para tráfego baixo ou em picos raros e pode ficar caro para carga constante e alta, onde contêineres ou servidores fixos tendem a custar menos; faça a conta com os preços atuais do provedor e com seus números de tráfego. Também é preciso limitar concorrência para não derrubar o banco (cada instância abre suas conexões). Segurança: dê a cada função o privilégio mínimo (permissões só para o que ela usa), guarde segredos em um serviço de segredos ou em variáveis protegidas, valide a entrada de todo evento (a entrada de uma fila também pode vir de fora), registre sem dados pessoais e mantenha as dependências atualizadas.'),
          sl('Observabilidade e quando escolher serverless', 'Sem servidor para inspecionar, a observabilidade vem de logs estruturados com id de correlação, métricas de invocação, duração, erros e throttling, e tracing distribuído entre funções e serviços. Escolha serverless quando há carga irregular, eventos assíncronos, tarefas pontuais ou equipe pequena sem operar infraestrutura. Evite quando há latência muito baixa e previsível, conexões longas, processamento contínuo pesado ou forte dependência de estado local. A decisão é de custo, operação e restrições, não de moda; um monolito bem estruturado em contêiner continua válido.')
        ]
      },
      questions: [
          mcq('q1', 'Por que uma função serverless não deve guardar o carrinho de compras em variável global ou em arquivo local?', 'a', [
            'A instância pode ser descartada ou outra instância atender a próxima chamada, perdendo o estado.',
            'Porque o PHP não permite variáveis globais em funções sob demanda e lançaria um erro fatal ao tentar gravá-las.',
            'Porque arquivos locais são mais lentos que serviços externos.',
            'Porque o provedor cobra por cada variável global criada.'
          ], 'Não há garantia de afinidade entre chamadas e instâncias, então o estado precisa ser externo. As demais razões são falsas.'),
          mcq('q2', 'O que é cold start?', 'b', [
            'O tempo que o provedor leva para consolidar e cobrar a execução depois que ela termina, atrasando a fatura.',
            'O atraso extra da primeira chamada em uma instância nova, que precisa iniciar o runtime e a aplicação.',
            'O erro que ocorre quando a função excede a memória configurada.',
            'A pausa obrigatória entre duas chamadas seguidas da mesma função.'
          ], 'Cold start é custo de inicialização. Cobrança, estouro de memória e pausas obrigatórias são outros assuntos.'),
          mcq('q3', 'Uma fila entrega a mesma mensagem duas vezes à função de cobrança. Qual projeto evita cobrar duas vezes?', 'c', [
            'Reduzir o tempo de execução da função para que não haja segunda entrega.',
            'Guardar a lista de ids já processados em uma variável da própria instância, confiando que a mesma instância tratará a mensagem repetida.',
            'Uma chave de idempotência por mensagem, registrada em armazenamento externo e consultada antes de processar.',
            'Desativar a fila e chamar a função diretamente pelo navegador.'
          ], 'Entrega ao menos uma vez exige idempotência com estado compartilhado. Variável de instância se perde, e tempo menor não evita a reentrega.'),
          fill('q4', 'Complete o termo que descreve uma operação que pode ser repetida sem alterar o resultado final.', `// A função de cobrança deve ser ___: processar duas vezes dá o mesmo efeito.
$propriedade = 'idempotente';`, ['idempotente'], 'Idempotência é a propriedade de repetir a operação sem efeitos adicionais, essencial em eventos entregues mais de uma vez.'),
          mcq('q5', 'Qual medida reduz o impacto de cold start em PHP?', 'c', [
            'Incluir as dependências de desenvolvimento no pacote por segurança, para que qualquer ferramenta esteja disponível na hora do erro.',
            'Carregar o framework inteiro a cada chamada para evitar estado compartilhado.',
            'Pacote enxuto, autoload otimizado e inicialização pesada feita uma vez fora do manipulador.',
            'Aumentar o limite de tempo para que a primeira chamada leve mais tempo.'
          ], 'Menos código a carregar e inicialização única reduzem o atraso. As demais ações aumentam o trabalho ou apenas toleram a lentidão.'),
          mcq('q6', 'Em qual cenário o custo de serverless tende a ser menos vantajoso?', 'd', [
            'Tarefas raras disparadas algumas vezes por dia.',
            'Picos curtos de tráfego em eventos pontuais.',
            'Processamento de arquivos enviados esporadicamente.',
            'Carga alta e constante o dia todo, em que servidores ou contêineres fixos podem custar menos.'
          ], 'A cobrança por uso favorece cargas irregulares; carga constante e alta costuma compensar capacidade fixa. A conta deve ser feita com preços e tráfego reais.'),
          mcq('q7', 'Qual prática de segurança é apropriada para funções na nuvem?', 'd', [
            'Uma única credencial de administrador compartilhada pelas funções, para simplificar a rotação e o gerenciamento de acessos.',
            'Confiar nos eventos de fila porque vêm de dentro da própria conta.',
            'Registrar o corpo completo de cada evento em logs, para facilitar a depuração.',
            'Privilégio mínimo por função, segredos em serviço próprio e validação da entrada de cada evento.'
          ], 'Mínimo privilégio e validação reduzem o alcance de falhas. Credencial administrativa compartilhada, confiança cega em eventos e logs com dados completos aumentam o risco e violam a minimização.'),
          fill('q8', 'Complete a instrução que pula uma mensagem já processada dentro do laço, garantindo a idempotência.', `foreach ($evento['mensagens'] as $m) {
    if (isset($processados[$m['id']])) { ___; }
}`, ['continue'], 'continue pula para a próxima mensagem sem repetir o efeito de uma já tratada.')
      ]
    },
    {
      id: 'pha-33-deploys-sem-downtime-e-migracoes-seguras',
      title: 'Deploys sem downtime e migrações seguras',
      goal: 'Aplicar mudanças de banco e de código sem interromper o serviço: expand/contract, compatibilidade entre versões, feature flags, estratégias de implantação e rollback.',
      xp: 30,
      intro: {
        slides: [
          sl('Por que a migração é a parte arriscada do deploy', 'Trocar o código é fácil de reverter; trocar o esquema do banco não. Durante um deploy sem downtime, duas versões do código convivem (a antiga e a nova, em servidores diferentes ou em etapas), e as duas falam com o MESMO banco. Se a migração renomeia ou remove uma coluna enquanto a versão antiga ainda a usa, a versão antiga quebra. Regra de ouro: toda mudança de esquema precisa ser compatível com a versão de código anterior E com a nova. Migrações longas (que travam uma tabela grande) também causam indisponibilidade, mesmo sem erro de código.'),
          sl('Expand/contract (parallel change)', 'A estratégia é dividir a mudança em fases independentes. EXPAND: adicione o novo (coluna, tabela) sem remover o antigo; a coluna nova aceita nulos. MIGRATE: faça o código escrever nos dois lugares (dual write) e preencha os dados antigos em lotes pequenos (backfill). SWITCH: passe a ler do novo. CONTRACT: depois que nenhuma versão em produção usa o antigo, remova-o em um deploy posterior. Cada fase é um deploy próprio e pode ser revertida sem perder dados. Exemplo clássico: renomear uma coluna vira adicionar a nova, copiar, trocar a leitura e remover a antiga, em vários deploys, e nunca ALTER TABLE ... RENAME direto no meio do tráfego.'),
          sl('Um mini executor expand/contract sobre SQLite', 'O código simula o processo em SQLite em memória: cria a tabela com a coluna antiga, aplica a fase expand (nova coluna e backfill em lotes), confere que nada ficou sem preenchimento e só então aplica a fase contract. Cada passo é registrado em uma tabela de migrações para ser idempotente (rodar de novo não repete). Os dados são fictícios. Em produção, a mesma lógica é feita por ferramentas de migração do framework, com a fase contract em release separado.', `<?php
declare(strict_types=1);

$pdo = new PDO('sqlite::memory:');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->exec('CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)');
$ins = $pdo->prepare('INSERT INTO usuarios (nome) VALUES (?)');
foreach (['Ana Teste', 'Bruno Teste', 'Carla Teste', 'Davi Teste', 'Eva Teste'] as $n) { $ins->execute([$n]); }
$pdo->exec('CREATE TABLE migracoes (id TEXT PRIMARY KEY)');

$passos = [
    ['001-adiciona-primeiro-nome', 'expand', fn(PDO $p) => $p->exec('ALTER TABLE usuarios ADD COLUMN primeiro_nome TEXT')],
    ['002-backfill-em-lotes', 'expand', function (PDO $p): void {
        do {
            $n = $p->exec("UPDATE usuarios SET primeiro_nome = substr(nome, 1, instr(nome, ' ') - 1)
                           WHERE id IN (SELECT id FROM usuarios WHERE primeiro_nome IS NULL LIMIT 2)");
        } while ($n > 0);
    }],
    ['003-remove-nome-antigo', 'contract', fn(PDO $p) => $p->exec('ALTER TABLE usuarios DROP COLUMN nome')],
];

function aplicar(PDO $pdo, array $passos, string $fase): void
{
    foreach ($passos as [$id, $f, $acao]) {
        $feito = $pdo->prepare('SELECT 1 FROM migracoes WHERE id = ?');
        $feito->execute([$id]);
        if ($f !== $fase || $feito->fetchColumn()) { continue; }
        $acao($pdo);
        $pdo->prepare('INSERT INTO migracoes (id) VALUES (?)')->execute([$id]);
        echo "[$fase] aplicado $id\\n";
    }
}

aplicar($pdo, $passos, 'expand');
$sem = (int) $pdo->query('SELECT COUNT(*) FROM usuarios WHERE primeiro_nome IS NULL')->fetchColumn();
echo "sem preenchimento: $sem\\n";
if ($sem === 0) { aplicar($pdo, $passos, 'contract'); }   // deploy posterior, na vida real
aplicar($pdo, $passos, 'contract');                       // repetir nao refaz nada
echo implode(',', array_column($pdo->query('SELECT primeiro_nome FROM usuarios')->fetchAll(PDO::FETCH_ASSOC), 'primeiro_nome')), "\\n";

// Saída (executado de verdade):
// [expand] aplicado 001-adiciona-primeiro-nome
// [expand] aplicado 002-backfill-em-lotes
// sem preenchimento: 0
// [contract] aplicado 003-remove-nome-antigo
// Ana,Bruno,Carla,Davi,Eva`),
          sl('Feature flags, blue/green e canary', 'Feature flag separa DEPLOY (colocar código em produção) de RELEASE (ligar para usuários): o código novo sobe desligado e é ativado por configuração, por porcentagem ou por grupo, com possibilidade de desligar sem novo deploy. Remova flags antigas, senão viram dívida. Blue/green mantém dois ambientes completos: o tráfego muda de um para o outro de uma vez e o rollback é voltar o tráfego. Canary envia uma pequena parcela do tráfego à versão nova, observa erros e latência e só então aumenta a parcela. Os dois exigem compatibilidade do banco entre versões e ferramentas de balanceamento que permitam dividir tráfego; o custo de blue/green é manter capacidade dobrada.'),
          sl('Jobs na transição e rollback', 'Jobs e filas já enfileirados com o formato da versão antiga serão processados por workers da versão nova (ou vice-versa): os dados da mensagem precisam ser compatíveis para trás e para frente, então prefira campos opcionais e versionamento do payload e termine os workers antigos de forma graciosa. Rollback: o código volta fácil se o esquema ainda for compatível, razão pela qual a fase contract só ocorre depois de a versão nova estar estável; migrações destrutivas exigem backup testado e, mesmo assim, a reversão de dados costuma ser parcial. Tenha um plano escrito: critério para reverter, quem decide, como reverter e como comunicar. Ensaiar o rollback em homologação evita descobrir problemas no pior momento.')
        ]
      },
      questions: [
          mcq('q1', 'Por que renomear uma coluna diretamente durante um deploy sem downtime é perigoso?', 'a', [
            'A versão antiga do código, ainda em execução, continuará buscando o nome antigo e falhará.',
            'Porque o banco de dados bloqueia automaticamente qualquer renomeação de coluna enquanto existirem conexões abertas na tabela.',
            'Porque o nome novo precisa ser igual ao nome da tabela.',
            'Porque renomear colunas apaga os índices das tabelas.'
          ], 'Duas versões convivem durante o deploy; só uma conhece o nome novo. As demais afirmações são inventadas.'),
          mcq('q2', 'Qual é a ordem correta das fases do padrão expand/contract?', 'b', [
            'Remover o antigo, adicionar o novo e corrigir os erros que aparecerem.',
            'Adicionar o novo, escrever e preencher dados, passar a ler do novo e por fim remover o antigo.',
            'Preencher os dados, remover o antigo e só então criar a estrutura nova, deixando a versão em execução sem coluna durante a transição.',
            'Trocar a leitura para o novo antes de existir a estrutura nova.'
          ], 'A estrutura nova precisa existir e estar preenchida antes de a leitura mudar, e a remoção só vem quando ninguém usa o antigo. As outras ordens quebram versões em execução.'),
          mcq('q3', 'Qual é a vantagem de uma feature flag em relação a um novo deploy para ativar uma funcionalidade?', 'd', [
            'Dispensa os testes automatizados da funcionalidade nova, já que ela fica desligada para a maioria dos usuários.',
            'Faz o banco de dados migrar sozinho para o novo esquema.',
            'Garante que a funcionalidade chegará sem defeitos.',
            'Permite ligar ou desligar o comportamento por configuração, sem reimplantar o código.'
          ], 'A flag separa deploy de release. Ela não substitui testes, não migra dados e não impede defeitos.'),
          fill('q4', 'Complete o nome da fase que remove a estrutura antiga somente depois que nenhuma versão a usa.', `// Fases: expand, migrate, switch e ___
$fase = 'contract';`, ['contract'], 'Contract é a última fase do padrão: remover o que ficou obsoleto, em deploy posterior.'),
          mcq('q5', 'Em um canary release com 5% do tráfego, a taxa de erros da versão nova dobra. O que fazer?', 'd', [
            'Aumentar para 50% para obter mais dados rápido.',
            'Ignorar, pois 5% de usuários é pouco para importar.',
            'Aplicar a fase contract para eliminar a dependência da versão antiga.',
            'Parar o aumento, reverter o tráfego para a versão estável e investigar a causa.'
          ], 'O canary existe para limitar o dano e dar sinal precoce; erros acima do esperado pedem rollback. Aumentar o tráfego ou remover o caminho de volta piora a situação.'),
          mcq('q6', 'Por que o rollback de código pode ficar impossível se a fase contract for aplicada cedo demais?', 'c', [
            'O Git apaga o histórico de commits após uma migração destrutiva.',
            'O servidor web recusa versões antigas depois de um DROP COLUMN.',
            'A versão anterior depende da estrutura removida e deixaria de funcionar.',
            'O backfill precisa ser repetido a cada reversão.'
          ], 'Sem a estrutura antiga, voltar o código leva a erros. Git e servidor web não são afetados, e o backfill já foi feito.'),
          mcq('q7', 'Uma fila tem mensagens no formato antigo no momento do deploy. Qual cuidado protege o processamento?', 'a', [
            'Manter o consumidor novo capaz de ler o formato antigo e versionar o payload.',
            'Apagar a fila inteira antes de cada deploy e reenfileirar as tarefas pendentes a partir do banco de dados.',
            'Parar de usar filas durante os deploys.',
            'Reiniciar o banco para limpar mensagens pendentes.'
          ], 'Compatibilidade de payload entre versões evita perda e erro. Apagar a fila perde trabalho e as outras ações não resolvem.'),
          fill('q8', 'Complete o termo da estratégia que envia uma pequena parcela do tráfego à versão nova antes de ampliar.', `// Liberação gradual: release ___
$estrategia = 'canary';`, ['canary'], 'No canary, uma fração controlada do tráfego valida a versão nova antes da liberação total.')
      ]
    },
    {
      id: 'pha-34-multi-tenancy-em-php',
      title: 'Multi-tenancy em PHP',
      goal: 'Escolher e implementar isolamento entre clientes (tenants): modelos de isolamento, escopo obrigatório de tenant, testes de isolamento, chaves por tenant, vizinho barulhento e exclusão de dados.',
      xp: 30,
      intro: {
        slides: [
          sl('O que é multi-tenancy', 'Multi-tenancy é atender vários clientes (tenants, por exemplo empresas) com uma mesma aplicação, mantendo os dados de cada um separados. O requisito central é o isolamento: o tenant A nunca pode ler, alterar ou apagar dados do tenant B, mesmo por erro de código. A falha clássica é esquecer um filtro por tenant em uma consulta, o que vaza dados entre clientes: é um problema de confidencialidade e, com dados pessoais, de proteção de dados. Por isso o isolamento deve ser garantido pela ESTRUTURA do código e do banco, não pela memória de cada programador.'),
          sl('Modelos de isolamento', 'Coluna de tenant (banco e esquema compartilhados, cada tabela com tenant_id): é o modelo mais simples e econômico, com isolamento lógico; exige filtro em toda consulta e índices que incluam tenant_id. Esquema por tenant (um banco, um esquema por cliente): isolamento melhor, migrações precisam rodar em cada esquema. Banco por tenant: isolamento forte, backup e exclusão por cliente simples, custo operacional maior e limite prático de quantidade. A escolha depende do requisito de isolamento, do número de tenants, de conformidade, de necessidade de personalização e de custo. Muitos produtos misturam: coluna para os pequenos, banco dedicado para clientes grandes ou regulados.'),
          sl('Escopo global de tenant: um repositório que SEMPRE filtra', 'A técnica central é concentrar o acesso a dados em uma camada que recebe o tenant na construção e o aplica em TODA operação (select, insert, update, delete). Quem usa o repositório não consegue esquecer o filtro, porque ele não é opcional. Em frameworks isso aparece como escopo global (global scope) do ORM; aqui o mecanismo é implementado em PDO. O exemplo cria dois tenants fictícios e testa o isolamento: leitura, atualização e remoção de um registro alheio devem falhar. O teste de isolamento deve existir para toda entidade nova.', `<?php
declare(strict_types=1);

final class RepositorioDeTarefas
{
    public function __construct(private PDO $pdo, private int $tenantId) {}

    public function criar(string $titulo): int
    {
        $st = $this->pdo->prepare('INSERT INTO tarefas (tenant_id, titulo) VALUES (:t, :titulo)');
        $st->execute([':t' => $this->tenantId, ':titulo' => $titulo]);
        return (int) $this->pdo->lastInsertId();
    }

    public function buscar(int $id): ?array
    {
        $st = $this->pdo->prepare('SELECT id, titulo FROM tarefas WHERE id = :id AND tenant_id = :t');
        $st->execute([':id' => $id, ':t' => $this->tenantId]);
        return $st->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    public function remover(int $id): bool
    {
        $st = $this->pdo->prepare('DELETE FROM tarefas WHERE id = :id AND tenant_id = :t');
        $st->execute([':id' => $id, ':t' => $this->tenantId]);
        return $st->rowCount() === 1;
    }
}

$pdo = new PDO('sqlite::memory:');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->exec('CREATE TABLE tarefas (id INTEGER PRIMARY KEY, tenant_id INTEGER NOT NULL, titulo TEXT NOT NULL)');
$a = new RepositorioDeTarefas($pdo, 1);
$b = new RepositorioDeTarefas($pdo, 2);
$idA = $a->criar('tarefa do tenant 1');

var_dump($a->buscar($idA) !== null);   // dono enxerga
var_dump($b->buscar($idA));            // outro tenant: nada
var_dump($b->remover($idA));           // outro tenant nao apaga
var_dump($a->remover($idA));           // dono apaga

// Saída (executado de verdade):
// bool(true)
// NULL
// bool(false)
// bool(true)`),
          sl('Isolamento no banco e chaves por tenant', 'Defesa em profundidade: além do filtro na aplicação, bancos como PostgreSQL têm Row Level Security (políticas por linha, citadas aqui só por nome), e é possível usar usuários de banco distintos por tenant nos modelos de banco ou esquema dedicados. Chaves únicas devem incluir o tenant (por exemplo UNIQUE (tenant_id, email)), porque o mesmo valor pode existir em tenants diferentes. Caches, filas, arquivos e buscas também precisam do tenant na chave ou no caminho (cache de tenant 1 jamais pode ser servido ao tenant 2). Chaves de criptografia por tenant (envelope encryption da lição de criptografia) permitem, em conjunto com o isolamento, apagar os dados de um cliente descartando a chave dele. O tenant vem da identidade autenticada (sessão, token) e nunca de um parâmetro que o usuário possa alterar.'),
          sl('Vizinho barulhento, exclusão e portabilidade', 'Vizinho barulhento: um tenant que consome muito afeta os demais em recursos compartilhados. Mitigações: limites de taxa por tenant (rate limiting), filas e quotas por tenant, limites de consulta e tempo, e a possibilidade de mover um tenant grande para infraestrutura dedicada. Ciclo de vida de dados: ao encerrar o contrato, é preciso exportar (portabilidade) e excluir os dados do tenant e de seus backups em prazo definido, o que é bem mais fácil com banco ou esquema dedicado ou chaves por tenant. A LGPD (Lei 13.709/2018), em visão geral, atribui papéis de controlador e operador e direitos aos titulares; o desenho multi-tenant deve facilitar atendê-los, e a interpretação para o seu caso exige orientação jurídica.')
        ]
      },
      questions: [
          mcq('q1', 'Qual é a principal falha de segurança típica em um modelo de coluna tenant_id?', 'd', [
            'O banco recusar tabelas que tenham a coluna tenant_id.',
            'O PHP não suportar consultas com mais de uma condição.',
            'Os índices deixarem de funcionar quando existe tenant_id.',
            'Esquecer o filtro por tenant em alguma consulta, o que vaza dados entre clientes.'
          ], 'O isolamento depende do filtro em toda consulta, por isso ele deve ser imposto pela estrutura. As demais opções não existem.'),
          mcq('q2', 'Qual abordagem garante melhor que o filtro de tenant nunca será esquecido?', 'a', [
            'Uma camada de acesso a dados que recebe o tenant na construção e o aplica em todas as operações.',
            'Um comentário no código e uma regra no guia de contribuição lembrando de filtrar por tenant em cada consulta.',
            'Uma revisão de código manual a cada alteração, sem mais salvaguardas.',
            'Passar o tenant_id como parâmetro opcional de cada método.'
          ], 'Tornar o filtro parte estrutural da camada evita depender da atenção. Comentário, revisão isolada e parâmetro opcional deixam brechas.'),
          mcq('q3', 'De onde deve vir o identificador do tenant em uma requisição?', 'a', [
            'Da identidade autenticada no servidor, como sessão ou token validado.',
            'De um parâmetro enviado na URL da requisição, para facilitar os testes em ambientes de homologação.',
            'De um campo oculto no formulário.',
            'De um cabeçalho que o cliente define livremente.'
          ], 'Valores controlados pelo cliente podem ser alterados para acessar outro tenant. A identidade autenticada no servidor é a fonte confiável.'),
          fill('q4', 'Complete a cláusula que restringe a consulta ao tenant atual.', `SELECT id, titulo FROM tarefas WHERE id = :id AND ___ = :t`, ['tenant_id'], 'A coluna tenant_id é o filtro de isolamento; sem ela a consulta devolveria registros de outros clientes.'),
          mcq('q5', 'Por que a chave única de e-mail em um sistema multi-tenant costuma ser UNIQUE (tenant_id, email)?', 'b', [
            'Porque o e-mail deixa de ser dado pessoal dentro de um tenant.',
            'Porque o mesmo e-mail pode existir legitimamente em tenants diferentes.',
            'Porque o banco só aceita chaves únicas com duas colunas.',
            'Porque o e-mail precisa ser igual ao nome do tenant.'
          ], 'Cada tenant tem seu próprio espaço de nomes, então a unicidade é por tenant. Nenhuma das outras razões é verdadeira.'),
          mcq('q6', 'Um tenant executa relatórios pesados e deixa os demais lentos. Qual medida combate o vizinho barulhento?', 'b', [
            'Aumentar o limite de tempo das requisições dos tenants para que o relatório pesado consiga terminar.',
            'Quotas e limites de taxa por tenant, filas separadas e, se necessário, infraestrutura dedicada.',
            'Desativar o log para economizar recursos do servidor.',
            'Colocar os relatórios no mesmo pool de workers das requisições normais.'
          ], 'Isolar o consumo evita que um cliente degrade os outros. As alternativas ampliam o impacto ou não tratam o consumo.'),
          mcq('q7', 'Qual modelo facilita mais a exclusão completa dos dados de um cliente que encerrou o contrato?', 'c', [
            'Os tenants em uma tabela única sem coluna de tenant.',
            'Dados do tenant espalhados em caches e arquivos temporários sem identificação do dono, o que obriga a procurar registro a registro.',
            'Banco ou esquema dedicado ao tenant, ou chaves de criptografia por tenant que podem ser descartadas.',
            'Backups compartilhados e sem rotulagem por cliente.'
          ], 'Estruturas separadas ou chaves por tenant tornam a exclusão localizada. Dados misturados e sem rótulo dificultam apagar só o necessário.'),
          fill('q8', 'Complete com o nome do tipo de teste que garante que um tenant não acessa dados de outro.', `// Todo repositório novo precisa de um teste de ___ entre tenants
$teste = 'isolamento';`, ['isolamento'], 'O teste de isolamento tenta ler, alterar e remover dados de outro tenant e exige que falhe.')
      ]
    },
    {
      id: 'pha-35-pagamentos-e-webhooks-seguros-em-php',
      title: 'Pagamentos e webhooks seguros em PHP',
      goal: 'Integrar um gateway de pagamento sem tocar em dados de cartão, tratar valores em centavos, usar chaves de idempotência e validar webhooks com HMAC sobre o corpo cru.',
      xp: 30,
      intro: {
        slides: [
          sl('Integração com gateway e o que NÃO fazer', 'Um gateway de pagamento processa cobranças por você. O princípio de segurança mais importante: a sua aplicação não deve receber, trafegar nem guardar o número do cartão. O navegador envia os dados direto ao gateway (campos hospedados ou biblioteca do próprio gateway) e devolve a você um token, que representa o cartão apenas para a sua conta no gateway. Isso é tokenização e reduz drasticamente o escopo do PCI DSS, o padrão de segurança da indústria de cartões (visão geral: o seu nível de obrigação depende de como você integra, e quem decide é o seu provedor e a orientação especializada). Nunca grave número de cartão, CVV ou trilha magnética, nem em logs. Os identificadores que você guarda são o token, os últimos quatro dígitos e a bandeira.'),
          sl('Valores em centavos e arredondamento', 'Dinheiro em float acumula erros de arredondamento (0,1 + 0,2 não é exatamente 0,3 em ponto flutuante). Guarde e calcule valores como inteiros na menor unidade (centavos) junto da moeda. Ao dividir (parcelas, rateio), distribua o resto explicitamente para que a soma das partes seja exatamente o total. O exemplo divide R$ 100,00 (10000 centavos) em 3 parcelas; os centavos que sobram vão para as primeiras parcelas. Formate para exibição só na borda (com number_format ou intl), nunca para cálculo.', `<?php
declare(strict_types=1);

function parcelar(int $totalCentavos, int $n): array
{
    $base = intdiv($totalCentavos, $n);
    $resto = $totalCentavos % $n;
    $parcelas = [];
    for ($i = 0; $i < $n; $i++) {
        $parcelas[] = $base + ($i < $resto ? 1 : 0);
    }
    return $parcelas;
}

$p = parcelar(10000, 3);
echo implode(' + ', $p), ' = ', array_sum($p), " centavos\\n";
var_dump(0.1 + 0.2 === 0.3);            // float: armadilha
var_dump(10 + 20 === 30);               // centavos: exato
echo number_format(array_sum($p) / 100, 2, ',', '.'), "\\n";   // so para exibir

// Saída (executado de verdade):
// 3334 + 3333 + 3333 = 10000 centavos
// bool(false)
// bool(true)
// 100,00`),
          sl('Idempotência: a chave de idempotência', 'Redes falham: a requisição de cobrança pode chegar ao gateway e a resposta se perder; se você tentar de novo, pode cobrar duas vezes. Chave de idempotência é um identificador único (por exemplo um UUID gerado para aquele pedido) enviado no cabeçalho da requisição: o gateway, ao receber a mesma chave de novo, devolve o resultado da primeira em vez de cobrar outra vez. Regras: uma chave por intenção de cobrança, gerada e SALVA antes de enviar (para reutilizar na repetição) e nunca reaproveitada para uma cobrança diferente. Do seu lado, também torne idempotente o tratamento de eventos recebidos, como se verá nos webhooks.'),
          sl('Webhooks: HMAC sobre o corpo cru', 'O gateway avisa a sua aplicação por webhook (uma requisição HTTP enviada por ele) quando um pagamento muda de estado. Como qualquer pessoa pode chamar a sua URL, é preciso provar a origem: o gateway assina o corpo com um segredo compartilhado (HMAC-SHA256) e envia a assinatura em um cabeçalho. Você recalcula o HMAC sobre o corpo CRU, exatamente os bytes recebidos (php://input), antes de decodificar o JSON, porque reserializar muda os bytes e a assinatura deixa de bater. Compare com hash_equals e inclua um timestamp assinado, rejeitando mensagens antigas (proteção contra replay). O segredo vem do ambiente. O formato exato de cabeçalho varia entre gateways: leia a documentação do seu.', `<?php
declare(strict_types=1);

putenv('WEBHOOK_SEGREDO=<SEGREDO-SO-PARA-DEMO>');   // em producao vem do ambiente
$segredo = (string) getenv('WEBHOOK_SEGREDO');

function assinar(string $corpoCru, int $ts, string $segredo): string
{
    return hash_hmac('sha256', $ts . '.' . $corpoCru, $segredo);
}

function verificar(string $corpoCru, int $ts, string $assinatura, string $segredo, int $agora, int $tolerancia = 300): bool
{
    if (abs($agora - $ts) > $tolerancia) { return false; }           // replay
    return hash_equals(assinar($corpoCru, $ts, $segredo), $assinatura);
}

$corpo = '{"evento":"pagamento.aprovado","id":"evt_1","valor_centavos":10000}';
$ts = 1700000000;
$ass = assinar($corpo, $ts, $segredo);

var_dump(verificar($corpo, $ts, $ass, $segredo, $ts + 10));
var_dump(verificar($corpo . ' ', $ts, $ass, $segredo, $ts + 10));   // corpo alterado
var_dump(verificar($corpo, $ts, $ass, $segredo, $ts + 9000));       // mensagem antiga

$vistos = [];
foreach (['evt_1', 'evt_1'] as $id) {                                // reentrega
    echo isset($vistos[$id]) ? "ignorado (duplicado)\\n" : "processado\\n";
    $vistos[$id] = true;
}

// Saída (executado de verdade):
// bool(true)
// bool(false)
// bool(false)
// processado
// ignorado (duplicado)`),
          sl('Reentrega e conciliação', 'Gateways reenviam webhooks quando a sua resposta não é 2xx ou demora; portanto o mesmo evento pode chegar mais de uma vez e fora de ordem. Guarde o id do evento (com restrição única no banco) e ignore duplicados, responda 2xx rapidamente e processe em fila. Não confie só no corpo do webhook: se o estado importa, consulte o gateway pelo id antes de liberar o produto. Conciliação é a rotina periódica de comparar os seus registros com os do gateway e do banco (pedidos pagos x cobranças aprovadas x valores liquidados) para achar divergências por falhas, estornos e chargebacks. Registre trilha de auditoria sem dados de cartão e sem dados pessoais além do necessário (LGPD, em visão geral; confirme com orientação jurídica).')
        ]
      },
      questions: [
          mcq('q1', 'Por que a aplicação não deve receber o número do cartão do cliente?', 'b', [
            'Porque números de cartão são grandes demais para caber em campos de banco de dados e exigiriam colunas especiais.',
            'Porque a tokenização no gateway retira o dado do seu sistema e reduz o escopo e o risco de PCI DSS.',
            'Porque o PHP não consegue validar números de cartão.',
            'Porque o gateway só aceita cobranças sem número de cartão.'
          ], 'O objetivo é não manipular o dado sensível, e o token faz o papel dele. As demais razões são falsas ou irrelevantes.'),
          mcq('q2', 'Qual é o problema de calcular preços com float?', 'a', [
            'Erros de representação em ponto flutuante, que podem fazer somas de centavos não fecharem exatamente.',
            'O PHP não aceita números com casas decimais em variáveis tipadas, o que obriga a converter tudo para texto antes de somar.',
            'Float só funciona para valores abaixo de mil.',
            'Float é convertido automaticamente em texto durante operações.'
          ], 'Frações decimais como 0,1 não têm representação binária exata. O resto das afirmações é falso.'),
          mcq('q3', 'Um cliente clica duas vezes em pagar e a rede falha. Qual mecanismo evita duas cobranças?', 'c', [
            'Gerar uma nova chave a cada tentativa para diferenciar cada requisição.',
            'Aumentar o tempo limite da requisição para nunca repetir.',
            'Chave de idempotência enviada ao gateway, reutilizada na repetição da mesma intenção.',
            'Desativar o botão de pagar por JavaScript como única proteção.'
          ], 'A mesma chave faz o gateway devolver o resultado da primeira cobrança. Chaves novas viram cobranças novas, e proteção só no navegador não cobre falhas de rede.'),
          fill('q4', 'Complete com a função que compara a assinatura recebida com a calculada em tempo constante.', `$ok = ___(assinar($corpoCru, $ts, $segredo), $assinatura);`, ['hash_equals'], 'hash_equals compara em tempo constante e evita vazamento por temporização.'),
          mcq('q5', 'Por que a assinatura do webhook deve ser calculada sobre o corpo cru e não sobre o JSON decodificado e recodificado?', 'd', [
            'Porque o JSON decodificado não pode ser lido pelo PHP sem antes ser convertido novamente para um objeto serializado.',
            'Porque HMAC só funciona com arrays associativos.',
            'Porque o corpo cru é criptografado pelo gateway.',
            'Porque a recodificação pode alterar bytes (espaços, ordem, escapes), e a assinatura passa a não bater.'
          ], 'A assinatura vale para os bytes enviados. As outras explicações não são verdadeiras.'),
          mcq('q6', 'O que o timestamp assinado com tolerância de poucos minutos protege?', 'c', [
            'Contra erros de sintaxe do JSON recebido.',
            'Contra o uso de HTTP em vez de HTTPS pelo gateway, já que a janela de tempo impede a conexão sem certificado válido.',
            'Contra replay, em que uma mensagem legítima capturada é reenviada depois.',
            'Contra perda de eventos pela rede.'
          ], 'A janela de tempo limita a reutilização de uma mensagem válida antiga. Não corrige JSON, protocolo ou perda de eventos.'),
          mcq('q7', 'O mesmo evento de webhook chega duas vezes. Qual tratamento é correto?', 'b', [
            'Processar duas vezes, pois o gateway espera duas confirmações da aplicação para considerar o evento entregue.',
            'Registrar o id do evento com restrição única e ignorar o duplicado, respondendo com sucesso.',
            'Responder com erro 500 para que o gateway pare de enviar.',
            'Apagar o evento anterior e processar o novo como se fosse inédito.'
          ], 'Idempotência por id evita efeitos duplicados, e a resposta 2xx encerra a reentrega. Processar duas vezes duplica o efeito e o erro 500 estimula novas reentregas.'),
          fill('q8', 'Complete com o tipo de dado inteiro usado para guardar valores monetários na menor unidade (centavos).', `// Guardar 10000 como ___ (centavos), e nao como float
$valor = 10000;`, ['int', 'inteiro', 'integer'], 'Inteiros em centavos evitam erros de ponto flutuante nos cálculos financeiros.')
      ]
    },
    {
      id: 'pha-36-ia-e-llms-em-aplicacoes-php',
      title: 'IA e LLMs em aplicações PHP',
      goal: 'Integrar modelos de linguagem com responsabilidade: chamadas e streaming, custos, injeção de prompt, proteção de dados pessoais, validação de saída e avaliação.',
      xp: 30,
      intro: {
        slides: [
          sl('Chamando APIs de modelos de linguagem', 'Um LLM (modelo de linguagem de grande porte) é consumido, na prática, por uma API HTTP: você envia mensagens e parâmetros e recebe texto. Em PHP isso é uma requisição HTTPS com curl ou com um cliente HTTP (Guzzle, Symfony HttpClient, por nome), com a chave de API vinda do ambiente e nunca do código ou do navegador. Boas práticas: timeouts explícitos, novas tentativas limitadas com espera crescente, tratamento de erros do provedor (limite de taxa, indisponibilidade), registro de metadados (modelo, tokens, duração) sem registrar o conteúdo sensível, e o uso do servidor como intermediário para nunca expor a chave. Nomes de modelos e preços mudam: consulte a documentação do provedor. Nenhuma chamada real foi feita nesta lição.'),
          sl('Streaming, custos e limites', 'Streaming devolve a resposta em partes (geralmente eventos SSE, Server-Sent Events) para o usuário ver o texto aparecer enquanto é gerado, reduzindo a espera percebida. Em PHP-FPM, cada resposta em streaming mantém um worker ocupado por todo o tempo; dimensione isso, desative buffers do servidor (nginx) para a rota e ajuste timeouts. Custos geralmente dependem de tokens de entrada e de saída (token é um pedaço de texto): controle o tamanho do contexto enviado, limite a saída com max tokens, use cache de respostas repetidas quando for adequado e imponha cotas por usuário e por dia para evitar abuso e contas inesperadas. Registre o consumo por tenant ou funcionalidade.'),
          sl('Injeção de prompt e saída como entrada não confiável', 'Injeção de prompt ocorre quando texto não confiável (mensagem do usuário, página web, e-mail, documento) contém instruções que o modelo obedece como se fossem suas. Como o modelo mistura instruções e dados no mesmo canal, não existe barreira perfeita: projete assumindo que isso pode acontecer. Defesas em camadas: separar claramente instruções e dados, dar ao modelo o MENOR poder possível (nenhuma ferramenta que escreva, pague ou envie e-mail sem confirmação humana), restringir ferramentas por usuário, nunca colocar segredos no prompt e tratar a SAÍDA do modelo como entrada não confiável: validar o formato, escapar antes de renderizar em HTML e jamais executar a saída como código ou comando nem concatená-la em SQL.'),
          sl('Dados pessoais: mascarar antes de enviar', 'Enviar dados pessoais a um provedor externo é um tratamento de dados e exige base legal, minimização e atenção ao contrato e à localização do provedor (LGPD, Lei 13.709/2018, em visão geral; a análise do seu caso exige orientação jurídica). A primeira regra é não enviar o que não é necessário: troque identificadores por marcadores antes do envio e, se preciso, restaure depois localmente. O exemplo mascara e-mails, CPFs e telefones com expressões regulares, usando apenas dados fictícios. Máscaras por expressão regular são uma camada e não garantem remover todo dado pessoal (nomes e endereços escapam): combine com revisão, listas de campos permitidos e contrato com o provedor.', `<?php
declare(strict_types=1);

function mascarar(string $texto): array
{
    $mapa = [];
    $n = 0;
    $padroes = [
        'EMAIL' => '/[\\w.+-]+@[\\w-]+\\.[\\w.-]+/',
        'CPF'   => '/\\b\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}\\b/',
        'FONE'  => '/\\(\\d{2}\\)\\s?\\d{4,5}-\\d{4}/',
    ];
    foreach ($padroes as $tipo => $re) {
        $texto = preg_replace_callback($re, function (array $m) use (&$mapa, &$n, $tipo): string {
            $marca = '[' . $tipo . '_' . (++$n) . ']';
            $mapa[$marca] = $m[0];     // fica so no servidor
            return $marca;
        }, $texto);
    }
    return [$texto, $mapa];
}

$entrada = 'Cliente usuario@example.com, CPF 000.000.000-00, fone (11) 90000-0000, pediu reembolso.';
[$seguro, $mapa] = mascarar($entrada);
echo $seguro, "\\n";
echo count($mapa), " valores mantidos apenas localmente\\n";

// Saída (executado de verdade):
// Cliente [EMAIL_1], CPF [CPF_2], fone [FONE_3], pediu reembolso.
// 3 valores mantidos apenas localmente`),
          sl('Validar saída e avaliar', 'Se você pede ao modelo uma resposta estruturada (JSON), valide: decodifique com json_decode e JSON_THROW_ON_ERROR, confira campos e tipos contra uma lista de permissão, limite tamanhos e rejeite o que sobrar; se falhar, tente de novo de forma limitada ou use um valor padrão seguro. Avaliação: como a saída varia, mantenha um conjunto fixo de casos de teste (perguntas e critérios) e meça com regularidade, em especial ao trocar de modelo, de prompt ou de versão; combine verificações automáticas (formato, palavras proibidas, fatos conhecidos) com revisão humana amostral. Mostre ao usuário que o conteúdo foi gerado por IA, evite decisões automatizadas relevantes sobre pessoas sem revisão e mantenha um caminho de contestação. Não é aconselhamento jurídico.', `<?php
declare(strict_types=1);

function validarSaida(string $bruto): ?array
{
    try {
        $d = json_decode($bruto, true, 4, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        return null;
    }
    $permitidas = ['positivo', 'neutro', 'negativo'];
    if (!is_array($d) || !isset($d['sentimento'], $d['resumo'])) { return null; }
    if (!in_array($d['sentimento'], $permitidas, true)) { return null; }
    if (!is_string($d['resumo']) || mb_strlen($d['resumo']) > 200) { return null; }
    return ['sentimento' => $d['sentimento'], 'resumo' => htmlspecialchars($d['resumo'], ENT_QUOTES, 'UTF-8')];
}

var_dump(validarSaida('{"sentimento":"positivo","resumo":"Gostou do atendimento <b>"}'));
var_dump(validarSaida('{"sentimento":"explosivo","resumo":"x"}'));
var_dump(validarSaida('isto nao e json'));

// Saída (executado de verdade):
// array(2) {
//   ["sentimento"]=>
//   string(8) "positivo"
//   ["resumo"]=>
//   string(31) "Gostou do atendimento &lt;b&gt;"
// }
// NULL
// NULL`)
        ]
      },
      questions: [
          mcq('q1', 'Onde deve ficar a chave de API do provedor de modelos em uma aplicação web?', 'c', [
            'No JavaScript do navegador, para reduzir a latência da chamada e evitar que o servidor da aplicação vire intermediário.',
            'Em um arquivo versionado junto do código.',
            'No servidor, em variável de ambiente ou cofre, com a aplicação servindo de intermediária.',
            'Em um cookie do usuário, para identificar a sessão.'
          ], 'A chave dá acesso e cobrança; precisa ficar sob controle do servidor. Navegador, repositório e cookies a expõem.'),
          mcq('q2', 'Um assistente lê e-mails de clientes e pode executar reembolsos. Um e-mail contém instruções escondidas para reembolsar. Qual projeto reduz o risco?', 'a', [
            'Dar ao modelo o mínimo de poder e exigir confirmação humana para ações financeiras.',
            'Pedir no prompt que o modelo ignore instruções maliciosas e confiar nisso.',
            'Executar automaticamente qualquer ação sugerida pela saída do modelo.',
            'Esconder o prompt do sistema para que ninguém o conheça.'
          ], 'Não há defesa perfeita no nível do texto; limitar poderes e exigir aprovação reduz o dano. Confiar só no prompt, automatizar ações e esconder o prompt não resolvem.'),
          mcq('q3', 'Por que a saída do modelo deve ser tratada como entrada não confiável?', 'b', [
            'Porque os modelos de linguagem devolvem resultados incorretos na maior parte das respostas e precisam ser corrigidos manualmente.',
            'Porque pode conter texto influenciado por dados externos e deve ser validada e escapada antes de ser usada.',
            'Porque a saída nunca pode ser mostrada ao usuário.',
            'Porque o PHP não consegue ler texto gerado por IA.'
          ], 'A saída pode refletir conteúdo manipulado; deve passar por validação e escape como qualquer entrada externa. As outras afirmações são exageradas ou falsas.'),
          fill('q4', 'Complete a função que escapa o texto antes de exibi-lo em HTML.', `echo ___($resumo, ENT_QUOTES, 'UTF-8');`, ['htmlspecialchars'], 'htmlspecialchars com ENT_QUOTES e UTF-8 neutraliza caracteres de marcação e evita XSS na exibição.'),
          mcq('q5', 'Antes de enviar o texto de um chamado a um provedor externo de IA, qual prática segue a minimização de dados?', 'd', [
            'Enviar o chamado completo, pois o provedor é de confiança.',
            'Enviar o texto completo e pedir para o modelo apagar os dados pessoais depois, usando uma instrução no próprio prompt do sistema.',
            'Codificar o texto em base64, que o torna anônimo.',
            'Substituir identificadores como e-mail e CPF por marcadores e enviar só o necessário.'
          ], 'Minimização reduz o que sai do seu controle. Confiança no provedor, pedir apagamento e base64 (reversível) não substituem a prática.'),
          mcq('q6', 'Qual é o limite das expressões regulares para mascarar dados pessoais?', 'd', [
            'Elas removem qualquer dado pessoal do texto, inclusive nomes, endereços e referências indiretas a pessoas identificáveis.',
            'Elas só funcionam com e-mails.',
            'Elas tornam o tratamento isento de base legal.',
            'Elas pegam formatos conhecidos, mas deixam passar nomes, endereços e dados fora do padrão.'
          ], 'O mascaramento por padrão cobre formatos previsíveis, e dados livres escapam. Nenhuma técnica isenta a necessidade de base legal.'),
          mcq('q7', 'Por que manter um conjunto fixo de casos de avaliação para a integração com LLM?', 'c', [
            'Porque o modelo precisa ser treinado de novo a cada chamada com os dados da sua aplicação para dar respostas atualizadas.',
            'Porque isso substitui toda a validação de segurança.',
            'Para medir regressões ao trocar de modelo, prompt ou versão, já que a saída varia.',
            'Porque o provedor exige um conjunto de casos para cobrar.'
          ], 'Sem medida comparável, mudanças podem piorar a qualidade sem que ninguém perceba. Os demais motivos são inventados.'),
          fill('q8', 'Complete o tipo de exceção capturada quando json_decode com JSON_THROW_ON_ERROR recebe JSON inválido.', `try {
    $d = json_decode($bruto, true, 4, JSON_THROW_ON_ERROR);
} catch (___) {
    $d = null;
}`, ['JsonException', '\\JsonException'], 'Com JSON_THROW_ON_ERROR o json_decode lança JsonException, que deve ser tratada para devolver um valor padrão seguro.')
      ]
    },
    {
      id: 'pha-37-wordpress-avancado-arquitetura-e-escala',
      title: 'WordPress avançado: arquitetura e escala',
      goal: 'Estruturar plugins com qualidade, usar cache de objetos e de página, WP-CLI, entender multisite e headless e proteger o ecossistema de plugins.',
      xp: 30,
      intro: {
        slides: [
          sl('Como o WordPress funciona por dentro', 'WordPress é uma aplicação PHP extensível por HOOKS: actions (executam código em um ponto do fluxo, como init) e filters (recebem um valor e devolvem outro modificado, como the_content). Plugins e temas se conectam por add_action e add_filter, sem alterar o núcleo; alterar o núcleo é erro, porque a próxima atualização apaga a mudança. O acesso ao banco passa por $wpdb, e os dados do site vivem em tabelas padronizadas (posts, postmeta, options). Esta lição é ilustrativa: nenhum WordPress foi executado aqui e os trechos mostram a forma de uso. Funções e comportamentos mudam entre versões, então confira o Plugin Handbook atual.'),
          sl('Plugins bem estruturados', 'Um plugin de qualidade tem: um arquivo principal com cabeçalho, prefixo ou namespace próprio em tudo (evita colisão de nomes), classes pequenas com uma responsabilidade, registro de hooks em um único ponto, separação entre lógica e apresentação, ativação e desinstalação que cuidam de tabelas e opções, e internacionalização com funções de tradução. Carregue código somente onde é necessário (is_admin, rotas específicas) para não pesar todas as páginas. Em equipes é comum usar Composer e autoload PSR-4 também em plugins, com testes de integração. Evite lógica pesada em arquivos de tema.', `<?php
// Ilustrativo, não executado aqui (requer WordPress).
declare(strict_types=1);
/**
 * Plugin Name: Lembretes da Loja
 */
namespace Loja\\Lembretes;

if (!defined('ABSPATH')) { exit; }   // impede execução direta do arquivo

final class Plugin
{
    public function registrar(): void
    {
        add_action('init', [$this, 'ao_iniciar']);
        add_filter('the_content', [$this, 'anexar_aviso']);
    }

    public function ao_iniciar(): void { /* registrar tipos de conteúdo, etc. */ }

    public function anexar_aviso(string $conteudo): string
    {
        return is_singular('post') ? $conteudo . '<p>' . esc_html__('Aviso padrão', 'loja-lembretes') . '</p>' : $conteudo;
    }
}

(new Plugin())->registrar();`),
          sl('Cache de objetos e de página', 'Cache de página guarda o HTML final e entrega sem executar PHP (plugins de cache, camada do servidor, CDN); é o maior ganho para visitantes anônimos, mas exige invalidar quando o conteúdo muda e NÃO deve guardar páginas personalizadas ou de usuários logados. Cache de objetos guarda resultados de consultas e cálculos: a API wp_cache_get/wp_cache_set funciona em memória por requisição por padrão e se torna persistente quando um drop-in de cache de objetos usa Redis ou Memcached (citados só por nome). Transients (set_transient) guardam valores com expiração. Regras vistas na lição de cache valem aqui: chaves bem formadas, TTL e invalidação, e cuidado para não guardar dados pessoais em cache compartilhado.'),
          sl('WP-CLI, multisite e desempenho do banco', 'WP-CLI é a linha de comando do WordPress: instalar, atualizar plugins, rodar tarefas, exportar o banco e executar rotinas de forma automatizável e segura em deploys (comandos como wp plugin update e wp cron event run, ilustrativos). Multisite roda várias redes de sites em uma só instalação, com tabelas por site e usuários compartilhados; simplifica a manutenção, mas aumenta o raio de impacto de falhas e exige plugins compatíveis. Desempenho do banco: postmeta cresce muito e consultas por meta sem índice ficam lentas; evite WP_Query sem limites, evite autoload de opções grandes (a tabela options carrega opções com autoload a cada requisição), e use índices e consultas específicas quando necessário.'),
          sl('Segurança de plugins e headless', 'A maior parte das invasões em WordPress vem de plugins e temas desatualizados ou mal escritos. Práticas: instalar só o necessário e de fontes confiáveis, remover o que não usa, manter atualizações em dia com teste, restringir permissões de arquivos e desativar a edição de arquivos pelo painel. Em código próprio use sempre: esc_html/esc_attr/esc_url na saída, sanitize_text_field e validação na entrada, $wpdb->prepare em SQL com variáveis, nonces (wp_nonce_field e check_admin_referer) contra CSRF e checagem de capacidade (current_user_can) antes de ações. Headless usa o WordPress apenas como back-end de conteúdo e entrega os dados por REST ou GraphQL a um front-end separado; ganha flexibilidade de interface, mas perde recursos de tema e exige cuidar de pré-visualização, cache e autenticação da API.')
        ]
      },
      questions: [
          mcq('q1', 'Qual é a forma recomendada de alterar o comportamento do WordPress sem modificar o núcleo?', 'a', [
            'Registrar actions e filters em um plugin ou tema filho.',
            'Editar os arquivos do núcleo e reaplicar a alteração depois de cada atualização.',
            'Substituir a pasta wp-includes por uma cópia modificada.',
            'Adicionar o código ao final do wp-config.php.'
          ], 'Hooks mantêm a customização separada e sobrevivem a atualizações. Mexer no núcleo ou em wp-config é frágil e arriscado.'),
          mcq('q2', 'Qual é a diferença entre action e filter?', 'a', [
            'A action executa código em um ponto do fluxo; o filter recebe um valor e devolve uma versão modificada.',
            'A action só existe em temas e o filter só existe em plugins, e cada um é carregado em uma fase diferente da requisição.',
            'A action devolve valores e o filter devolve apenas booleanos.',
            'Não há diferença; são nomes alternativos para o mesmo hook.'
          ], 'Actions disparam comportamentos; filters transformam dados e precisam retornar o valor. As demais afirmações são falsas.'),
          mcq('q3', 'Por que um plugin deve usar prefixo ou namespace próprio?', 'c', [
            'Porque o WordPress só carrega plugins cujos nomes de função e de arquivo comecem pelo prefixo wp, por convenção do núcleo.',
            'Porque o prefixo acelera as consultas ao banco.',
            'Para evitar colisão de nomes de funções e classes com o núcleo e outros plugins.',
            'Porque o prefixo criptografa as opções do plugin.'
          ], 'Todo o PHP compartilha o mesmo espaço global de nomes; colisões geram erros fatais. Os outros efeitos citados não existem.'),
          fill('q4', 'Complete com a função que prepara consultas SQL com variáveis no WordPress, evitando injeção.', `$sql = $wpdb->___('SELECT * FROM tabela WHERE id = %d', $id);`, ['prepare'], '$wpdb->prepare insere valores com os marcadores %d e %s de forma segura, equivalente a consultas preparadas.'),
          mcq('q5', 'Qual cuidado é essencial no cache de página de um site WordPress com área de membros?', 'd', [
            'Guardar tudo por dez anos para obter desempenho máximo, sem se preocupar com a personalização das páginas do site.',
            'Desativar a invalidação para manter as páginas estáveis.',
            'Incluir cookies de sessão no corpo do HTML em cache.',
            'Não guardar páginas personalizadas ou de usuários logados no cache compartilhado.'
          ], 'Páginas personalizadas em cache compartilhado vazariam dados entre usuários. As demais opções pioram o problema.'),
          mcq('q6', 'Um site fica lento por consultas em postmeta e por opções grandes com autoload ligado. Qual medida é adequada?', 'd', [
            'Aumentar o número de plugins de otimização e de cache até a lentidão sumir, sem investigar as consultas.',
            'Remover os índices do banco para liberar espaço.',
            'Desativar o cache para medir o valor real das consultas.',
            'Revisar consultas por meta, limitar WP_Query, reduzir autoload de opções grandes e usar cache de objetos.'
          ], 'A causa está no volume de dados lido a cada requisição; atacar consultas, autoload e cache resolve. Mais plugins e remover índices pioram a situação.'),
          mcq('q7', 'Qual combinação protege uma ação administrativa de um plugin contra CSRF e uso indevido?', 'b', [
            'Esconder o endereço da ação para que ninguém o descubra.',
            'Verificar nonce e checar a capacidade do usuário com current_user_can.',
            'Confiar no fato de a ação estar dentro de /wp-admin.',
            'Aceitar a ação por método GET.'
          ], 'Nonce protege contra requisições forjadas e a checagem de capacidade garante autorização. Segredo por obscuridade, localização e GET não protegem.'),
          fill('q8', 'Complete com a função de escape usada ao imprimir texto comum em HTML no WordPress.', `echo ___($titulo);`, ['esc_html'], 'esc_html escapa caracteres especiais para a saída em HTML; esc_attr e esc_url cobrem atributos e URLs.')
      ]
    },
    {
      id: 'pha-38-migrando-legado-php-strangler-e-atualizacao',
      title: 'Migrando legado PHP: strangler e atualização',
      goal: 'Diagnosticar e modernizar uma base legada com segurança: testes de caracterização, padrão strangler, ferramentas automáticas, atualização gradual de versões e rollback.',
      xp: 30,
      intro: {
        slides: [
          sl('Diagnosticando o legado', 'Legado é código que funciona e gera receita, mas é difícil de alterar com segurança. Sinais comuns em PHP antigo: versão do PHP sem suporte (sem correções de segurança), extensão mysql_* removida há anos, variáveis globais e include espalhado, consultas montadas por concatenação, ausência de testes, lógica de negócio misturada ao HTML e dependências copiadas sem Composer. Comece medindo: qual versão roda, quais funções estão obsoletas, quais partes mudam mais (histórico do Git), onde estão os incidentes e o que gera receita. O diagnóstico define prioridade: segurança e suporte primeiro, depois as áreas que mais mudam. Reescrever tudo do zero costuma ser caro e arriscado.'),
          sl('Testes de caracterização', 'Para mudar com segurança precisa-se de uma rede. Quando não há testes nem especificação, use testes de caracterização: execute o código ATUAL com várias entradas, registre o que ele devolve (inclusive quirks e bugs) e use esse registro como teste. A pergunta deixa de ser "está certo?" e passa a ser "mudou?". Depois de refatorar, se algo diverge você decide se é regressão ou correção desejada. O exemplo caracteriza uma função legada de frete (com variável global) e compara com uma versão nova tipada: o primeiro candidato diverge para UF desconhecida, o teste revela, e o segundo preserva o comportamento. Os dados são fictícios.', `<?php
declare(strict_types=1);

// --- legado (comportamento atual, com global) ---
$GLOBALS['tabela_frete'] = ['SP' => 10.0, 'RJ' => 12.5, 'MG' => 11.0];
function frete_legado($peso, $uf)
{
    global $tabela_frete;
    $base = isset($tabela_frete[$uf]) ? $tabela_frete[$uf] : 20;
    if ($peso > 10) { $base = $base + ($peso - 10) * 1.5; }
    return round($base, 2);
}

// --- caracterização: grava o que o legado faz hoje ---
$entradas = [[1, 'SP'], [10, 'RJ'], [12.5, 'MG'], [3, 'XX'], [20, 'SP']];
$esperado = [];
foreach ($entradas as [$p, $u]) { $esperado[] = frete_legado($p, $u); }

// --- candidatos novos (função pura e tipada) ---
function freteNovoA(float $peso, string $uf, array $tabela): float
{
    $base = $tabela[$uf] ?? 15.0;                       // padrao diferente do legado
    return round($peso > 10 ? $base + ($peso - 10) * 1.5 : $base, 2);
}
function freteNovoB(float $peso, string $uf, array $tabela): float
{
    $base = $tabela[$uf] ?? 20.0;                       // preserva o legado
    return round($peso > 10 ? $base + ($peso - 10) * 1.5 : $base, 2);
}

foreach (['A' => 'freteNovoA', 'B' => 'freteNovoB'] as $nome => $fn) {
    $div = 0;
    foreach ($entradas as $i => [$p, $u]) {
        if ($fn((float) $p, $u, $GLOBALS['tabela_frete']) !== (float) $esperado[$i]) { $div++; }
    }
    echo "candidato $nome: $div divergencia(s)\\n";
}

// Saída (executado de verdade):
// candidato A: 1 divergencia(s)
// candidato B: 0 divergencia(s)`),
          sl('Padrão strangler (estrangulador)', 'Em vez de reescrever tudo, o strangler fig substitui o sistema aos poucos: coloque uma fachada (um roteador, o nginx ou um front controller) na frente do legado; para cada rota ou funcionalidade migrada, a fachada envia o tráfego ao código novo, e o restante segue no legado. Cada fatia migrada é pequena, testável e reversível (basta voltar a rota ao legado). Ordem sugerida: funcionalidades de baixo risco e alto valor primeiro, dados por último (comece lendo do mesmo banco, extraia depois). Enquanto convivem, os dois sistemas compartilham sessão e autenticação, e é preciso evitar duas fontes da verdade para o mesmo dado. Quando uma parte do legado deixa de receber tráfego, ela é removida.'),
          sl('Ferramentas e atualização gradual de versões', 'Análise estática (PHPStan, Psalm) encontra erros de tipo e código morto sem executar; comece em nível baixo e use um baseline para não bloquear o trabalho por problemas antigos, subindo o nível aos poucos. Rector aplica refatorações automáticas (modernizar sintaxe, adicionar tipos, subir regras de versão) e deve ser usado em lotes pequenos com testes. PHP_CodeSniffer e PHP-CS-Fixer padronizam estilo. Para atualizar versões do PHP, vá por etapas (de uma versão menor para a seguinte, e não saltando várias de uma vez): leia o guia de migração e a lista de remoções e depreciações de cada versão, ligue E_ALL e E_DEPRECATED em ambiente de teste, rode os testes e a análise estática, atualize dependências compatíveis e só então troque a versão em produção. Os nomes das ferramentas são citados; configurações mudam, então consulte a documentação.'),
          sl('Métricas e rollback', 'Defina antes o que é sucesso: percentual de tráfego servido pelo código novo, taxa de erros e latência por rota migrada, cobertura de testes de caracterização, quantidade de chamadas obsoletas restantes, tempo de deploy. Faça implantações pequenas e frequentes, com flags ou roteamento que permitam voltar rápido à rota legada (o rollback do strangler é trocar a rota). Compare o comportamento em paralelo quando possível (dark launch: o novo código roda em sombra e seus resultados são comparados, sem afetar o usuário). Registre decisões e dívida restante para dar visibilidade ao trabalho, que costuma ser invisível para o negócio, e planeje a atualização como rotina e não como projeto único.')
        ]
      },
      questions: [
          mcq('q1', 'Para que serve um teste de caracterização?', 'a', [
            'Registrar o comportamento atual do código, inclusive quirks, para detectar mudanças ao refatorar.',
            'Provar que o código atual está correto segundo a especificação original do sistema e dispensar a revisão de regras.',
            'Substituir os testes de aceitação do cliente.',
            'Medir a velocidade do código antes e depois da migração.'
          ], 'Ele captura "o que o código faz" como rede de segurança. Não prova correção nem substitui aceitação ou medição de desempenho.'),
          mcq('q2', 'Qual é a ideia central do padrão strangler?', 'a', [
            'Substituir o sistema aos poucos, desviando rotas para o código novo por trás de uma fachada.',
            'Desligar o legado e lançar a reescrita completa em uma data única, mantendo o sistema antigo como cópia.',
            'Copiar o código legado para outra pasta e renomear as funções.',
            'Manter dois sistemas independentes sem integração.'
          ], 'A migração incremental com fachada permite ir e voltar por rota. A reescrita única concentra o risco e as demais opções não migram nada.'),
          mcq('q3', 'Um sistema usa mysql_query e consultas com concatenação. Qual é a prioridade ao modernizar?', 'b', [
            'Trocar o nome da função mysql_query por uma função própria de mesmo corpo.',
            'Migrar para PDO ou mysqli com consultas preparadas, tratando antes as partes expostas e de maior risco.',
            'Esperar a próxima reescrita completa do sistema para mexer no acesso a dados, mantendo as consultas por concatenação até lá.',
            'Adicionar mais aspas nas variáveis concatenadas para reduzir o problema.'
          ], 'A extensão antiga foi removida e a concatenação é risco de injeção; consultas preparadas resolvem os dois. Renomear, adiar e aumentar aspas não resolvem.'),
          fill('q4', 'Complete o nome do padrão que migra o sistema gradualmente por rotas, desviando-as do legado.', `// Padrão ___ (estrangulador): fachada na frente do legado
$padrao = 'strangler';`, ['strangler'], 'Strangler (strangler fig) estrangula o legado aos poucos, rota a rota.'),
          mcq('q5', 'Como atualizar o PHP de uma versão muito antiga com menos risco?', 'b', [
            'Pulando direto para a versão mais nova e corrigindo erros em produção.',
            'Em etapas, lendo os guias de migração, com testes e análise estática a cada passo.',
            'Trocando a versão no servidor e esperando os erros aparecerem nos logs.',
            'Desligando os avisos de depreciação para a aplicação continuar funcionando.'
          ], 'Etapas pequenas isolam problemas, e os testes evitam surpresas. As outras abordagens transferem o risco para produção ou o escondem.'),
          mcq('q6', 'Para que serve um baseline em ferramentas como PHPStan e Psalm?', 'c', [
            'Apagar automaticamente o código com erros de tipo.',
            'Aumentar automaticamente o nível de rigor da análise a cada execução, bloqueando a integração até os erros antigos serem corrigidos.',
            'Registrar os problemas antigos para que só novos erros bloqueiem a integração, enquanto a dívida é reduzida aos poucos.',
            'Cifrar o código antes de enviá-lo ao servidor de integração.'
          ], 'O baseline viabiliza adotar a análise em uma base legada sem parar o trabalho. Não remove código nem altera o rigor sozinho.'),
          mcq('q7', 'O que é um dark launch na migração de uma funcionalidade?', 'd', [
            'Lançar a funcionalidade nova durante a noite, quando há menos usuários para perceber eventuais erros.',
            'Esconder a funcionalidade nova de toda a equipe de desenvolvimento.',
            'Substituir o legado sem aviso e sem forma de reverter.',
            'Executar o código novo em sombra e comparar seus resultados com os do legado sem afetar o usuário.'
          ], 'A execução em sombra gera evidência de equivalência com baixo risco. As outras opções não se referem à técnica.'),
          fill('q8', 'Complete com o nome da ferramenta citada na lição que aplica refatorações automáticas e modernização de código PHP.', `// Ferramenta de refatoração automática: ___
$ferramenta = 'rector';`, ['rector'], 'Rector aplica regras de refatoração e de atualização de versão de forma automatizada, em lotes pequenos e com testes.')
      ]
    },
    {
      id: 'pha-39-lendo-o-codigo-do-php-e-contribuindo',
      title: 'Lendo o código do PHP e contribuindo',
      goal: 'Navegar pelo php-src, entender RFCs e o processo de evolução, ler testes .phpt, relatar bugs de forma útil e aprender com os internals.',
      xp: 30,
      intro: {
        slides: [
          sl('Por que ler o código do PHP', 'PHP é software livre: o código-fonte do interpretador está público no repositório php-src (em C). Ler esse código ensina o que o manual não diz com precisão: como funcionam as funções internas, como valores são representados, por que certo comportamento é como é, e quais casos-limite existem. Não é preciso saber contribuir para se beneficiar: ler uma função de string ou de array, ou o teste dela, esclarece dúvidas de comportamento. Esta lição é um mapa de leitura e de participação; nenhum código do php-src foi compilado aqui e as informações de estrutura podem mudar, então confirme no repositório atual.'),
          sl('Estrutura do php-src', 'Diretórios principais do repositório: Zend/ contém o motor (engine): compilador para opcodes, máquina virtual, gerenciador de memória, coletor de lixo, tabela de símbolos; main/ contém a camada SAPI e funções de ambiente (CLI, FPM e outros SAPIs); ext/ contém as extensões (standard, json, pdo, openssl, mbstring, etc.), cada uma com seu código e seus testes; sapi/ contém os SAPIs (cli, fpm, cgi); tests/ e ext/*/tests/ guardam os testes. Para achar uma função, procure o nome em ext/ (por exemplo, a definição aparece com PHP_FUNCTION(nome)) e no arquivo de metadados com extensão .stub.php, que descreve assinaturas e tipos e gera a documentação interna.'),
          sl('RFCs e o processo de evolução', 'Mudanças relevantes na linguagem passam por RFCs (Request for Comments) públicas em wiki.php.net. Fluxo resumido: alguém escreve a proposta com motivação, sintaxe, compatibilidade retroativa e impacto; ela é discutida na lista de desenvolvedores (internals); depois vai a votação entre os membros com direito a voto e, para mudanças de linguagem, exige maioria qualificada (confira as regras vigentes no documento de processo de RFC). Aprovada, é implementada e entra na versão seguinte. Ler RFCs aprovadas é a melhor forma de entender por que uma funcionalidade existe e quais alternativas foram rejeitadas, e as RFCs rejeitadas ensinam o que não se encaixa na filosofia da linguagem.'),
          sl('Lendo testes .phpt', 'Os testes do PHP usam o formato .phpt, um arquivo de texto com seções. --TEST-- dá o título; --FILE-- traz o código PHP a executar; --EXPECT-- traz a saída exata esperada (ou --EXPECTF-- com curingas como %d e %s); --INI-- ajusta configurações; --SKIPIF-- decide se o teste deve ser pulado (por exemplo, extensão ausente). O executável run-tests.php, chamado por make test, roda tudo e compara saídas. Ler os .phpt de uma função é uma ótima documentação executável: mostra casos de borda que o manual omite. O exemplo abaixo é ilustrativo, escrito para a lição (não é um teste real do php-src).', `--TEST--
str_contains() com agulha vazia
--FILE--
<?php
var_dump(str_contains('abc', ''));
var_dump(str_contains('abc', 'b'));
var_dump(str_contains('', 'a'));
?>
--EXPECT--
bool(true)
bool(true)
bool(false)`),
          sl('Relatar bugs e acompanhar o desenvolvimento', 'Um bom relato de bug no GitHub do php-src traz: versão do PHP e SAPI, sistema operacional, o MENOR script que reproduz (sem dependências), o resultado esperado e o obtido, e a confirmação de que ainda ocorre na versão suportada mais recente. Procure antes se já foi relatado. Nunca publique vulnerabilidades em issue pública: siga a política de segurança do projeto, que indica o canal privado para relatos. Contribuir com documentação, testes e correções pequenas é um bom começo; leia o guia de contribuição (CONTRIBUTING) e o de estilo antes de abrir um pull request. Para acompanhar o desenvolvimento: lista internals, RFCs em votação, notas de lançamento (UPGRADING e NEWS), o changelog e o repositório da documentação.')
        ]
      },
      questions: [
          mcq('q1', 'Onde fica, no php-src, o motor que compila para opcodes e executa a máquina virtual?', 'b', [
            'No diretório ext/standard/',
            'No diretório Zend/',
            'No diretório sapi/cli/',
            'No diretório tests/'
          ], 'Zend/ abriga o engine. ext/standard contém funções da biblioteca padrão, sapi/ contém as interfaces de execução e tests/ contém testes.'),
          mcq('q2', 'O que é uma RFC no processo de evolução do PHP?', 'c', [
            'Um defeito registrado por usuários e corrigido automaticamente.',
            'Uma versão de lançamento do PHP com correções de segurança.',
            'Uma proposta pública de mudança, discutida e votada antes de ser implementada.',
            'Um arquivo de configuração que ativa recursos experimentais.'
          ], 'RFC é o documento de proposta com motivação, compatibilidade e votação. Não é bug, versão nem configuração.'),
          mcq('q3', 'Em um arquivo .phpt, qual seção contém a saída que o teste deve produzir?', 'a', [
            '--EXPECT-- (ou --EXPECTF-- com curingas)',
            '--FILE--',
            '--INI--',
            '--TEST--'
          ], '--EXPECT-- define a saída esperada. --FILE-- é o código, --INI-- as configurações e --TEST-- o título.'),
          fill('q4', 'Complete o nome da seção do .phpt que contém o código PHP a ser executado.', `--___--
<?php
echo 'ola';`, ['FILE'], '--FILE-- traz o script que será executado e cuja saída é comparada com --EXPECT--.'),
          mcq('q5', 'Você encontrou um comportamento estranho em uma função. Qual relato é mais útil ao projeto?', 'd', [
            'Uma descrição geral de que o PHP "está bugado", com o link do seu projeto completo.',
            'Uma captura de tela do erro, sem o código que o gerou.',
            'Um pedido de nova funcionalidade misturado ao relato do problema.',
            'Versão e SAPI, o menor script que reproduz, resultado esperado e obtido.'
          ], 'Reprodução mínima e contexto permitem que outra pessoa confirme o problema. Os outros relatos são difíceis de reproduzir ou misturam assuntos.'),
          mcq('q6', 'Você suspeita de uma vulnerabilidade de segurança no PHP. Qual é a atitude correta?', 'b', [
            'Publicar os detalhes em uma issue pública para que a comunidade se proteja logo.',
            'Seguir a política de segurança do projeto e relatar pelo canal privado indicado.',
            'Divulgar o problema em redes sociais antes de avisar o projeto.',
            'Ignorar, pois falhas do PHP não afetam as aplicações.'
          ], 'Divulgação coordenada dá tempo para corrigir antes de expor usuários. As outras atitudes aumentam o risco ou ignoram o problema.'),
          mcq('q7', 'Qual é um bom uso do php-src para quem não contribui com código?', 'c', [
            'Copiar trechos de código em C do interpretador para dentro da aplicação PHP e reutilizá-los como funções próprias.',
            'Editar o código do interpretador em produção para ajustar comportamentos.',
            'Ler a implementação e os testes de uma função para esclarecer casos de borda que o manual não detalha.',
            'Compilar o PHP sem testes para ganhar desempenho.'
          ], 'O código e os testes funcionam como documentação executável. As demais práticas são inadequadas ou arriscadas.'),
          fill('q8', 'Complete o nome do arquivo do projeto que descreve as assinaturas e os tipos das funções internas de uma extensão.', `ext/standard/basic_functions.___.php`, ['stub'], 'Arquivos .stub.php descrevem assinaturas, tipos e metadados das funções internas e alimentam a documentação gerada.')
      ]
    },
    {
      id: 'pha-40-tendencias-e-futuro-do-php',
      title: 'Tendências e futuro do PHP',
      goal: 'Entender as direções consolidadas do ecossistema: tipagem e análise estática, workers persistentes, JIT, padrões da plataforma e IA no fluxo de desenvolvimento, sem prometer o que não existe.',
      xp: 30,
      intro: {
        slides: [
          sl('Como pensar sobre tendências', 'Tendências são direções observáveis no histórico recente, e não promessas. A linguagem evoluiu de scripts para uma plataforma tipada e moderna, e o ecossistema acompanhou. Para decidir bem: leia as notas de lançamento e as RFCs, prefira recursos estáveis e documentados, evite apostar a empresa em algo experimental e reavalie periodicamente. Esta lição evita datas, números e previsões: cada ponto abaixo é uma direção já visível, cujo estado atual você confere na documentação oficial da versão que usa.'),
          sl('Tipagem e análise estática', 'Cada versão recente ampliou o sistema de tipos: tipos de propriedades, union e nullable, enums, readonly, tipos de interseção e novidades mais recentes. A comunidade complementa com análise estática (PHPStan, Psalm), que cobre o que o motor não verifica em tempo de compilação, como genéricos expressos em comentários e formatos de arrays. A direção é clara: mais erros detectados antes da execução, contratos explícitos e refatorações mais seguras. Na prática: use declare(strict_types=1), tipos em tudo o que for novo, análise estática na integração contínua e aumente o rigor gradualmente em bases existentes.', `<?php
declare(strict_types=1);

enum Status: string
{
    case Pendente = 'pendente';
    case Pago = 'pago';

    public function rotulo(): string
    {
        return match ($this) {
            self::Pendente => 'Aguardando pagamento',
            self::Pago => 'Pagamento confirmado',
        };
    }
}

final class Pedido
{
    public function __construct(
        public readonly int $id,
        public readonly Status $status = Status::Pendente,
    ) {}

    public function comStatus(Status $novo): static
    {
        return new static(id: $this->id, status: $novo);
    }
}

$p = new Pedido(id: 7);
$pago = $p->comStatus(Status::Pago);
echo $p->status->rotulo(), ' -> ', $pago->status->rotulo(), "\\n";
$tamanho = strlen(...);                       // first-class callable
echo $tamanho('php'), "\\n";

// Saída (executado de verdade):
// Aguardando pagamento -> Pagamento confirmado
// 3`),
          sl('Workers persistentes, JIT e desempenho', 'O modelo tradicional recria o estado a cada requisição (PHP-FPM). Servidores de aplicação persistentes (Swoole, RoadRunner, FrankenPHP, vistos antes neste curso) mantêm a aplicação carregada e atendem muitas requisições, reduzindo o custo de inicialização, ao preço de cuidados com estado compartilhado e vazamentos de memória. O JIT, parte do motor, compila trechos para código de máquina e ajuda mais em cálculo intensivo do que em aplicações web típicas, dominadas por I/O (banco, rede): meça antes de acreditar em ganhos. O OPcache continua sendo a otimização de maior retorno geral. A tendência prática é combinar workers persistentes onde faz sentido com boas práticas de estado.'),
          sl('Ecossistema e padrões da plataforma', 'O ecossistema se organizou em torno de padrões: PSRs do PHP-FIG (autoload, logger, cache, cliente e mensagens HTTP, middleware) permitem trocar bibliotecas sem reescrever a aplicação; o Composer é o centro da distribuição; frameworks (Laravel, Symfony e outros) continuam evoluindo, com componentes reaproveitáveis; contêineres e CI/CD são a rotina; PHP também aparece em serverless e em ferramentas de linha de comando. Acompanhe a documentação e as notas de lançamento das versões que adotar, e a política de suporte para saber até quando cada versão recebe correções de segurança. Evite se amarrar a recursos experimentais em produção.'),
          sl('IA no fluxo de desenvolvimento', 'Assistentes de IA já fazem parte do trabalho: sugerem código, geram testes, explicam código legado e ajudam em revisão. Use com critério: o código gerado é entrada não confiável e precisa de leitura, testes e análise estática como qualquer outro; não cole segredos, dados pessoais nem código proprietário em ferramentas sem verificar a política de dados da empresa e a base legal (LGPD, em visão geral); trate dependências sugeridas como qualquer pacote (existem? são mantidos? passam na política da lição de cadeia de suprimentos?). Quem entende fundamentos (modelo de execução, segurança, bancos, testes) avalia melhor o que a ferramenta propõe, e esse é o argumento para continuar estudando os internals.')
        ]
      },
      questions: [
          mcq('q1', 'Qual postura é mais adequada diante de recursos novos do PHP e de tendências?', 'c', [
            'Adotar todo recurso experimental em produção assim que aparecer.',
            'Ignorar qualquer novidade da linguagem para evitar mudanças e só atualizar quando a versão em uso deixar de receber correções.',
            'Ler notas de lançamento e RFCs, preferir o que é estável e confirmar na documentação da versão usada.',
            'Seguir previsões numéricas de blogs para planejar a arquitetura.'
          ], 'Decisão baseada em documentação e estabilidade equilibra novidade e risco. As alternativas são imprudentes ou imobilistas.'),
          mcq('q2', 'Qual é o benefício principal da análise estática (PHPStan, Psalm) em um projeto PHP?', 'c', [
            'Substituir os testes automatizados por inspeção do analisador, que cobre todos os comportamentos de negócio do sistema.',
            'Acelerar a execução do código em produção.',
            'Detectar erros de tipo e de fluxo antes da execução, sem rodar o código.',
            'Cifrar o código-fonte para proteger a propriedade intelectual.'
          ], 'A análise estática encontra problemas sem executar o programa e complementa os testes. Não acelera a execução nem cifra código.'),
          mcq('q3', 'Em uma aplicação web típica dominada por consultas ao banco, qual é a expectativa realista sobre o JIT?', 'b', [
            'Dobra a velocidade de qualquer aplicação PHP, independentemente de onde o tempo de resposta é gasto na requisição.',
            'O ganho tende a ser modesto, pois o tempo é gasto em I/O; é preciso medir no seu caso.',
            'Elimina a necessidade de índices no banco.',
            'Substitui o OPcache por completo.'
          ], 'O JIT ajuda em trechos intensivos de CPU; em aplicações com muito I/O o efeito costuma ser pequeno. Não corrige banco nem substitui o OPcache.'),
          fill('q4', 'Complete a palavra-chave que declara uma propriedade que só pode ser atribuída uma vez, na construção.', `public ___ int $id;`, ['readonly'], 'readonly impede a modificação da propriedade após a inicialização, apoiando objetos imutáveis.'),
          mcq('q5', 'Qual é o risco de manter uma aplicação em memória entre requisições (worker persistente)?', 'd', [
            'O PHP deixa de executar código de usuário nesse modelo e passa a atender arquivos estáticos pelo servidor.',
            'O banco de dados passa a bloquear as conexões.',
            'O OPcache deixa de funcionar e precisa ser reinstalado.',
            'Estado compartilhado e vazamentos de memória persistem entre requisições, exigindo cuidado.'
          ], 'O estado sobrevive entre requisições e pode vazar dados ou memória. As outras consequências não existem.'),
          mcq('q6', 'Para que servem as PSRs do PHP-FIG?', 'a', [
            'Para padronizar interfaces e convenções (autoload, logger, cache, HTTP) e permitir trocar bibliotecas.',
            'Para definir a licença obrigatória dos pacotes do Composer e as condições de redistribuição de cada biblioteca.',
            'Para substituir o PHP-FPM em servidores de aplicação.',
            'Para criptografar as dependências do projeto.'
          ], 'As PSRs são padrões de interoperabilidade. Não definem licença, servidor nem cifragem.'),
          mcq('q7', 'Qual é o tratamento adequado para código sugerido por um assistente de IA?', 'd', [
            'Aceitar sem revisão, pois a ferramenta é treinada com milhões de exemplos.',
            'Colar nele dados reais de clientes e trechos do código proprietário para obter exemplos mais fiéis ao ambiente de produção.',
            'Instalar qualquer pacote sugerido sem verificar se ele existe.',
            'Tratar como entrada não confiável: revisar, testar e passar pela análise estática, sem colar segredos ou dados pessoais.'
          ], 'A responsabilidade continua sendo da pessoa desenvolvedora. Aceitar sem revisão, expor dados e instalar pacotes sem checar são práticas de risco.'),
          fill('q8', 'Complete com a função de primeira classe que cria um callable a partir de strlen.', `$tamanho = strlen(___);`, ['...'], 'A sintaxe strlen(...) cria um Closure a partir da função, o first-class callable syntax.')
      ]
    },
    {
      id: 'pha-41-lgpd-e-governanca-de-dados-em-php',
      title: 'LGPD e governança de dados em PHP',
      goal: 'Traduzir princípios de proteção de dados em práticas de código: mapeamento, retenção e descarte, pseudonimização, direitos do titular, auditoria e logs, com a ressalva de que não é orientação jurídica.',
      xp: 30,
      intro: {
        slides: [
          sl('Ressalva e vocabulário', 'AVISO: esta lição é técnica e geral; não substitui orientação jurídica nem interpreta a lei para o seu caso. A LGPD (Lei 13.709/2018) regula o tratamento de dados pessoais no Brasil. Vocabulário: dado pessoal é informação relacionada a pessoa natural identificada ou identificável; titular é a pessoa a quem os dados se referem; controlador decide sobre o tratamento; operador trata dados em nome do controlador; tratamento é qualquer operação com dados (coleta, armazenamento, uso, compartilhamento, eliminação). Princípios que viram engenharia: finalidade, adequação, necessidade (minimização), livre acesso, qualidade dos dados, transparência, segurança, prevenção, não discriminação e responsabilização. Consulte o jurídico ou o encarregado (DPO) da organização para as decisões de base legal e prazos.'),
          sl('Mapeamento de dados e RIPD em conceito', 'Não se protege o que não se conhece: o mapeamento de dados (inventário) lista que dados pessoais são tratados, onde ficam (tabelas, logs, caches, backups, fornecedores), para qual finalidade, com qual base legal, quem acessa e por quanto tempo são mantidos. Em PHP, isso vira um catálogo de campos (anotações ou arquivo de configuração versionado) que alimenta políticas de retenção, mascaramento e exportação. O RIPD (relatório de impacto à proteção de dados pessoais) é um documento que descreve tratamentos de maior risco, riscos e medidas de mitigação; quando é exigido e o conteúdo exato são questões para o jurídico. Para o time de engenharia, um bom ponto de partida é um registro de cada fluxo novo de dados, revisado em design review.'),
          sl('Retenção e descarte automatizados', 'Guardar dados para sempre aumenta risco e custo. Defina um prazo por categoria (a definição do prazo é decisão do negócio com apoio jurídico; os valores abaixo são fictícios e só ilustram a mecânica) e automatize a eliminação com uma rotina agendada, idempotente e auditada. Cuide dos backups e das réplicas (como o dado sai de lá?), do cache e dos logs. O exemplo aplica uma política por categoria sobre SQLite em memória: apaga o que passou do prazo e registra só contagens na auditoria, sem dados pessoais.', `<?php
declare(strict_types=1);

$pdo = new PDO('sqlite::memory:');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->exec('CREATE TABLE registros (id INTEGER PRIMARY KEY, categoria TEXT NOT NULL, criado_em INTEGER NOT NULL, titular_ref TEXT NOT NULL)');
$pdo->exec('CREATE TABLE auditoria (executado_em INTEGER, categoria TEXT, removidos INTEGER)');

$dia = 86400;
$agora = 1_700_000_000;
$ins = $pdo->prepare('INSERT INTO registros (categoria, criado_em, titular_ref) VALUES (?, ?, ?)');
$ins->execute(['log_acesso', $agora - 120 * $dia, 'u-001']);
$ins->execute(['log_acesso', $agora - 10 * $dia, 'u-002']);
$ins->execute(['suporte', $agora - 400 * $dia, 'u-003']);
$ins->execute(['suporte', $agora - 30 * $dia, 'u-004']);

$politica = ['log_acesso' => 90, 'suporte' => 365];   // dias, valores ficticios

function expurgar(PDO $pdo, array $politica, int $agora): void
{
    foreach ($politica as $categoria => $dias) {
        $del = $pdo->prepare('DELETE FROM registros WHERE categoria = ? AND criado_em < ?');
        $del->execute([$categoria, $agora - $dias * 86400]);
        $pdo->prepare('INSERT INTO auditoria VALUES (?, ?, ?)')->execute([$agora, $categoria, $del->rowCount()]);
        echo "$categoria: {$del->rowCount()} removido(s)\\n";
    }
}

expurgar($pdo, $politica, $agora);
echo 'restantes: ', $pdo->query('SELECT COUNT(*) FROM registros')->fetchColumn(), "\\n";
expurgar($pdo, $politica, $agora);   // idempotente: segunda execucao nao remove mais nada

// Saída (executado de verdade):
// log_acesso: 1 removido(s)
// suporte: 1 removido(s)
// restantes: 2
// log_acesso: 0 removido(s)
// suporte: 0 removido(s)`),
          sl('Pseudonimização e minimização', 'Pseudonimização troca o identificador direto por um pseudônimo que só pode ser ligado à pessoa com uma informação adicional guardada separadamente (por exemplo um HMAC com chave secreta). O dado pseudonimizado continua sendo dado pessoal enquanto houver meio razoável de reidentificação, mas reduz o risco em análises, logs e ambientes de teste. Anonimização é outra coisa: o vínculo é irreversível, e atingi-la de verdade é difícil. Minimização: colete só o necessário, prefira intervalos a valores exatos (faixa etária em vez de data de nascimento), não registre dados pessoais em logs e use dados fictícios em desenvolvimento. O exemplo cria pseudônimos estáveis com HMAC e chave fora do código.', `<?php
declare(strict_types=1);

putenv('CHAVE_PSEUDONIMO=<SEGREDO-SO-PARA-DEMO>');   // em producao: cofre/ambiente

function pseudonimo(string $identificador): string
{
    return substr(hash_hmac('sha256', strtolower($identificador), (string) getenv('CHAVE_PSEUDONIMO')), 0, 16);
}

$a = pseudonimo('usuario@example.com');
$b = pseudonimo('USUARIO@example.com');   // normalizado: mesmo pseudonimo
$c = pseudonimo('outro@example.com');
var_dump($a === $b, $a === $c);
echo strlen($a), " caracteres, sem o e-mail original\\n";

// Saída (executado de verdade):
// bool(true)
// bool(false)
// 16 caracteres, sem o e-mail original`),
          sl('Direitos do titular, auditoria e logs', 'A lei prevê direitos do titular, como confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação em certos casos, portabilidade e informação sobre o compartilhamento (a lista e as condições exatas devem ser conferidas na lei e com o jurídico). Tecnicamente você precisa conseguir LOCALIZAR todos os dados de uma pessoa (por isso o mapeamento e identificadores consistentes), EXPORTAR em formato legível (JSON, CSV), CORRIGIR e ELIMINAR, em todos os sistemas e réplicas, e registrar que atendeu. Auditoria: registre QUEM acessou ou alterou dados sensíveis, quando e por quê, em log com acesso restrito e imutável, sem repetir o dado pessoal no próprio log. Incidentes: tenha um plano de resposta (detectar, conter, avaliar, comunicar conforme a orientação jurídica e a regulação vigente).'),
          sl('Governança como prática contínua', 'Governança é o conjunto de papéis, regras e rotinas: um responsável por dados (encarregado), políticas de acesso por função (privilégio mínimo), revisão periódica de permissões, treinamento, contratos com fornecedores que tratam dados (operadores) e avaliações de privacidade nos novos projetos (privacy by design e by default: o padrão do sistema é o mais protetor). Em engenharia, isso se traduz em checklists de design review, testes automatizados de política (por exemplo, falhar o build se um campo marcado como pessoal aparecer em log), ambientes de teste sem dados reais e métricas (tempo de atendimento de solicitações, quantidade de acessos a dados sensíveis). O jurídico define o que a lei exige no seu contexto; a engenharia faz a política acontecer no código.')
        ]
      },
      questions: [
          mcq('q1', 'Qual afirmação descreve melhor a pseudonimização?', 'a', [
            'Troca o identificador direto por um pseudônimo, e o dado continua sendo pessoal se houver meio de reidentificação.',
            'Torna o dado automaticamente anônimo e, por isso, fora do alcance da lei, dispensando base legal e demais cuidados.',
            'Cifra o banco inteiro com uma única chave guardada na aplicação.',
            'Apaga o dado e o substitui por um valor aleatório que nunca poderá ser ligado a ninguém.'
          ], 'Pseudonimizar reduz risco, mas mantém a possibilidade de ligação com informação adicional. Anonimização e eliminação são conceitos diferentes.'),
          mcq('q2', 'Por que uma rotina de retenção deve ser idempotente e auditada?', 'b', [
            'Para que ela apague também alguns registros dentro do prazo, por segurança, e mantenha o conteúdo dos removidos na auditoria.',
            'Para poder reexecutar sem efeitos extras e comprovar o que foi eliminado, sem registrar dados pessoais na auditoria.',
            'Para evitar o uso de transações no banco.',
            'Para que a auditoria guarde o conteúdo completo dos registros removidos.'
          ], 'A rotina roda de forma recorrente; a idempotência dá segurança e a auditoria dá prova com contagens. Apagar dados válidos ou guardar o conteúdo removido contraria o objetivo.'),
          mcq('q3', 'Qual é a postura correta sobre o prazo de retenção de uma categoria de dados?', 'd', [
            'Escolher o prazo que o programador achar conveniente, sem registrar.',
            'Guardar tudo indefinidamente, para o caso de ser útil no futuro.',
            'Eliminar tudo diariamente, mesmo o que a lei obriga a guardar.',
            'Definir com o negócio e o jurídico, documentar e implementar a eliminação automática.'
          ], 'O prazo é decisão de negócio com respaldo jurídico, e a engenharia a automatiza. Guardar tudo ou apagar tudo ignora finalidade e obrigações.'),
          fill('q4', 'Complete com a função que calcula um HMAC, usada para gerar pseudônimos estáveis com chave secreta.', `$p = ___('sha256', strtolower($identificador), $chave);`, ['hash_hmac'], 'hash_hmac gera um código dependente da chave; sem a chave não é possível recalcular o pseudônimo.'),
          mcq('q5', 'Por que não se deve registrar e-mail ou documento do usuário em logs de acesso?', 'a', [
            'Logs costumam ser copiados, retidos por muito tempo e acessados por mais pessoas, ampliando o risco; use um identificador interno.',
            'Porque o PHP não consegue gravar acentos nem caracteres especiais em arquivos de log, o que corrompe o texto do registro.',
            'Porque logs só podem ter números.',
            'Porque o e-mail faz o arquivo de log ficar corrompido.'
          ], 'A minimização reduz a exposição; o id interno permite correlacionar sem expor o dado. As outras razões são falsas.'),
          mcq('q6', 'Para atender um pedido de acesso do titular, o que a engenharia precisa conseguir fazer?', 'd', [
            'Enviar ao titular o banco de dados completo, com os dados dos clientes.',
            'Responder que os dados não podem ser localizados por segurança.',
            'Cifrar a resposta com uma chave que só a empresa conhece.',
            'Localizar os dados da pessoa em todos os sistemas e exportá-los em formato legível.'
          ], 'É preciso localizar e exportar apenas os dados da pessoa, o que pressupõe mapeamento e identificadores consistentes. Os demais caminhos expõem terceiros ou não atendem o pedido.'),
          mcq('q7', 'Qual atitude representa privacy by default?', 'c', [
            'Os recursos de compartilhamento vêm ligados e o usuário precisa desligar um a um nas configurações da conta.',
            'A política de privacidade é escrita depois do lançamento.',
            'O comportamento inicial do sistema é o mais protetor, com coleta mínima e compartilhamento desligado.',
            'Os dados são coletados em excesso para o caso de serem úteis depois.'
          ], 'O padrão deve proteger sem exigir ação do usuário. As demais opções contrariam a ideia.'),
          fill('q8', 'Complete com o termo que, na LGPD, designa quem decide sobre o tratamento dos dados pessoais.', `// Quem decide sobre o tratamento: o ___
$papel = 'controlador';`, ['controlador'], 'O controlador toma as decisões sobre o tratamento; o operador trata dados em nome dele.')
      ]
    },
    {
      id: 'pha-42-projeto-integrador-avancado',
      title: 'Projeto integrador avançado',
      goal: 'Integrar o que foi visto no nível avançado em decisões de arquitetura de uma plataforma PHP de grande escala: módulos, mensageria, cache, observabilidade, resiliência, segurança, deploy e LGPD.',
      xp: 30,
      intro: {
        slides: [
          sl('O cenário', 'Você é responsável pela arquitetura de uma plataforma de pedidos de uma rede de lojas fictícia, com picos em datas promocionais, pagamentos por gateway externo, vários lojistas (multi-tenant) e dados pessoais de clientes. Já existe um monolito PHP em contêineres. Metas: disponibilidade alta, deploy várias vezes por semana sem indisponibilidade, resposta rápida no catálogo, nenhuma cobrança duplicada, rastreabilidade, e conformidade com a LGPD. Esta lição não traz código novo: pede decisões justificadas, combinando os temas do nível. Não existe resposta única; existe resposta coerente com as metas e os riscos.'),
          sl('Estrutura: monolito modular, mensageria e dados', 'Decisão de base: monolito modular com fronteiras claras (pedidos, catálogo, pagamentos, estoque, notificações) e contratos explícitos entre módulos, extraindo serviços apenas onde a escala ou a equipe exigir. Comunicação assíncrona por mensagens para o que não precisa ser imediato (e-mail, atualização de estoque, nota fiscal), com entrega ao menos uma vez e consumidores idempotentes; padrão outbox para publicar eventos de forma consistente com a transação do banco. Dados: banco relacional como fonte da verdade, réplicas de leitura para consultas pesadas, índices guiados por medição, CQRS apenas onde a leitura diverge muito da escrita. Multi-tenancy por coluna com escopo obrigatório de tenant e testes de isolamento; clientes grandes ou regulados podem migrar para banco dedicado.', `# Ilustrativo, não executado aqui.
 navegador/app
      |
 CDN + cache de borda (catalogo publico)
      |
 balanceador --> [nginx + PHP-FPM] x N  (pods sem estado)
                    |        |       \\
              cache (Redis)  banco    fila de mensagens
              (chaves por    (primario + replicas)   |
               tenant)                          workers idempotentes
                                                 |      |
                                         pagamentos   notificacoes
 (traces/logs/metricas com trace id -> painel de SLO)`),
          sl('Desempenho, cache e resiliência', 'Cache em camadas: CDN para o catálogo público, cache de aplicação (Redis) para leituras repetidas com TTL e invalidação por evento, OPcache no PHP e cache de consulta onde medido; nunca cachear páginas personalizadas em cache compartilhado e sempre incluir o tenant na chave. Proteja-se de cache stampede com bloqueio ou renovação antecipada. Resiliência: timeouts em toda chamada externa, retentativas limitadas com espera crescente e jitter, circuit breaker para o gateway, degradação graciosa (catálogo continua mesmo se recomendações falharem), limites de taxa e de concorrência, e filas para absorver picos. Capacidade dimensionada por testes de carga e pela Lei de Little, com atenção ao limite de conexões do banco.'),
          sl('Observabilidade, segurança e pagamentos', 'Traces, logs estruturados e métricas ligados por trace id, com SLOs para o fluxo de checkout e alertas por sintoma; atributos sem dados pessoais. Segurança em camadas: sessões com cookie HttpOnly, Secure e SameSite e rotação no login, CSRF em formulários, validação e escape, uploads fora da raiz pública, destinos de saída com lista de permissão (SSRF), segredos em cofre, criptografia autenticada e envelope encryption para dados sensíveis, hardening do FPM e dependências auditadas com SBOM. Pagamentos: tokenização (a plataforma não toca em número de cartão), valores em centavos, chave de idempotência em cada cobrança, webhooks verificados por HMAC sobre o corpo cru com proteção contra replay e id de evento único, e conciliação periódica.'),
          sl('Deploy, operação e LGPD', 'Entrega: imagem imutável, CI com testes (unitários, contrato, mutação em núcleos críticos), análise estática e auditoria de dependências; implantação progressiva (canary) com feature flags; migrações em expand/contract compatíveis entre versões, com plano de rollback; jobs e filas compatíveis na transição; probes de liveness e readiness e desligamento gracioso. Dados pessoais: mapeamento e catálogo de campos, minimização, pseudonimização em analytics e testes, retenção e descarte automatizados e auditados, exportação e eliminação para atender titulares, logs sem dados pessoais, fornecedores como operadores sob contrato e plano de resposta a incidentes. A LGPD é tratada em visão geral: as bases legais, prazos e comunicações dependem de orientação jurídica da organização.'),
          sl('Como decidir com trade-offs', 'Boas decisões de arquitetura explicitam trade-offs: o que se ganha, o que se paga, quando reavaliar. Perguntas úteis: qual requisito justifica essa complexidade (microsserviço, CQRS, cache extra)? Como medimos que funcionou? Como revertemos? Qual é o raio de impacto de uma falha? Quem opera isso às 3 da manhã? Registre decisões em ADRs (architecture decision records) curtos. Prefira o caminho mais simples que atende as metas, evolua com dados reais e revise periodicamente. Agora aplique: as questões a seguir descrevem cenários e pedem a decisão mais coerente com tudo o que você estudou neste nível.')
        ]
      },
      questions: [
          mcq('q1', 'Os pedidos de um lojista começam a ficar lentos nas promoções e o banco primário está com CPU alta em consultas de leitura repetidas. Qual combinação é mais coerente?', 'd', [
            'Separar o sistema imediatamente em dez microsserviços com bancos próprios, antes de medir onde está o gargalo.',
            'Dobrar o número de workers do FPM para aumentar a capacidade do banco.',
            'Desativar os índices secundários para acelerar as escritas.',
            'Medir as consultas, ajustar índices, cachear leituras com TTL e invalidação e usar réplicas de leitura.'
          ], 'O gargalo está no banco; reduzir e distribuir leituras ataca a causa, com medição. Microsserviços sem diagnóstico adicionam complexidade, mais workers enviam mais carga ao banco saturado e remover índices pioram as leituras.'),
          mcq('q2', 'O gateway de pagamento demora a responder e a requisição de cobrança expira por timeout. Qual desenho evita cobrança duplicada ao tentar de novo?', 'b', [
            'Repetir a cobrança imediatamente com uma nova chave a cada tentativa.',
            'Chave de idempotência gerada e salva antes do envio, reutilizada na nova tentativa, mais conciliação periódica.',
            'Marcar o pedido como pago sem aguardar a confirmação do gateway e corrigir depois, em caso de divergência, pela conciliação.',
            'Armazenar o número do cartão para reenviar caso necessário.'
          ], 'A mesma chave faz o gateway devolver o resultado da cobrança original, e a conciliação detecta divergências. Chave nova duplica a cobrança, marcar como pago sem confirmação gera pedidos sem pagamento e guardar cartão amplia o escopo de PCI.'),
          mcq('q3', 'Um webhook de pagamento chega duas vezes e fora de ordem. Como a plataforma deve proceder?', 'b', [
            'Processar as mensagens na ordem de chegada, sem verificar duplicidade, porque o gateway garante entrega exatamente uma vez e em ordem.',
            'Verificar HMAC e timestamp, registrar o id do evento com restrição única e tratar de forma idempotente, consultando o estado no gateway se necessário.',
            'Aceitar webhooks recebidos em horário comercial.',
            'Confiar no IP de origem como única verificação.'
          ], 'Assinatura, tolerância de tempo e idempotência cobrem autenticidade, replay e duplicação. A ordem de chegada não é confiável, horário não é controle e o IP de origem sozinho é frágil.'),
          fill('q4', 'Complete o padrão que publica eventos de forma consistente com a transação do banco, gravando-os em uma tabela na mesma transação.', `// Padrão ___: o evento é gravado junto com o pedido e publicado depois por um processo à parte
$padrao = 'outbox';`, ['outbox'], 'No padrão outbox o evento é persistido na mesma transação do dado e publicado depois, evitando inconsistência entre banco e fila.'),
          mcq('q5', 'Um deploy precisa renomear uma coluna muito usada, sem indisponibilidade. Qual é o caminho?', 'a', [
            'Expand/contract: criar a nova coluna, escrever nas duas, preencher em lotes, mudar a leitura e remover a antiga em deploy posterior.',
            'Renomear a coluna durante a madrugada e reiniciar os servidores ao mesmo tempo.',
            'Desligar o site por algumas horas durante a madrugada para trocar o esquema com segurança e voltar a operar com a versão nova.',
            'Duplicar o banco inteiro e trocar o endereço sem tratar os dados novos.'
          ], 'Expand/contract mantém compatibilidade entre versões e permite rollback. As outras opções criam indisponibilidade ou perdem dados escritos durante a troca.'),
          mcq('q6', 'Uma equipe quer enviar o histórico de conversas de suporte de clientes a um provedor externo de IA para gerar resumos. Qual é a conduta mais coerente?', 'c', [
            'Enviar tudo ao provedor, pois ele é conhecido e confiável, e registrar o acordo comercial entre as empresas.',
            'Enviar e apagar localmente os dados depois do uso.',
            'Avaliar a base legal e o contrato com o provedor, minimizar e mascarar dados pessoais antes do envio e validar a saída.',
            'Enviar à noite, quando há menos acessos.'
          ], 'Enviar dados pessoais a terceiros é tratamento e exige base, minimização e controle; a validação da saída reduz risco. Confiança, apagamento local ou horário não resolvem a exposição.'),
          mcq('q7', 'Um incidente derruba o checkout e a equipe só tem logs soltos em cada servidor. Qual melhoria teria prevenido a demora do diagnóstico?', 'a', [
            'Tracing e logs estruturados ligados por trace id, métricas por rota e alertas baseados em SLO.',
            'Aumentar o espaço em disco dos servidores para guardar mais logs soltos de cada máquina por períodos mais longos.',
            'Registrar o corpo completo das requisições, com dados pessoais, nos logs.',
            'Reiniciar os serviços ao primeiro sinal de lentidão.'
          ], 'A correlação entre sinais permite localizar rapidamente onde está o problema. Mais disco não correlaciona, logar dados pessoais viola a minimização e reiniciar apaga evidências.'),
          fill('q8', 'Complete o registro curto de decisões de arquitetura que documenta contexto, decisão e consequências.', `// Sigla do registro de decisões de arquitetura: ___
$registro = 'ADR';`, ['ADR'], 'ADR (Architecture Decision Record) registra contexto, decisão e consequências, permitindo revisar escolhas depois.')
      ]
    },
  ]
};

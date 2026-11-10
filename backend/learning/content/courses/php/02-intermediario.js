// Módulo "Intermediário" do curso de PHP — parte A (lições 1 a 24). A parte B insere as lições 25 a 49
// logo após a última (phi-24). Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes).
// Código PHP puro foi executado de verdade (PHP 8.2, SQLite em memória) e a saída colada é real;
// Laravel, Symfony, Doctrine, Slim e afins aparecem só por nome e de forma ilustrativa (não executados).
// Dados fictícios (usuario@example.com), segredos como <SEGREDO>, LGPD só em visão geral.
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
  id: 'intermediario-php',
  levelKey: 'intermediate',
  order: 2,
  title: 'Intermediário',
  subtitle: 'PHP moderno, SOLID, injeção de dependências, PSR, middlewares, Laravel, Symfony, Doctrine, APIs REST, JWT, autorização, bancos e migrações',
  accent: '#777bb4',
  lessons: [
    {
      id: 'phi-01-php-moderno-e-tipagem-avancada',
      title: 'PHP moderno e tipagem avançada',
      goal: 'Usar union e intersection types, readonly, enums com métodos, never, new em inicializadores e first-class callable, e entender o papel da análise estática.',
      xp: 20,
      intro: {
        slides: [
          sl('Tipos que dizem mais', 'No iniciante você viu tipos simples (int, string) e nullable (?string). O PHP moderno permite descrever melhor o que uma função aceita. UNION TYPE: A|B significa "A ou B", por exemplo int|float para aceitar um número qualquer. INTERSECTION TYPE: A&B significa "tem de ser A e também B ao mesmo tempo", útil com interfaces (um objeto que seja Countable e Traversable). Em versões recentes também existem combinações dos dois, mas confira a documentação da versão que você usa. Erro comum: usar mixed por preguiça; mixed desliga a ajuda do tipo.', `function dobrar(int|float $n): int|float { return $n * 2; }

function contar(Countable&Traversable $c): int { return count($c); }`),
          sl('readonly: valores que não mudam', 'Uma propriedade readonly só pode receber valor UMA vez, normalmente no construtor, e depois fica travada. Tentar alterar lança um Error. É a base para objetos imutáveis (que veremos na lição de value objects). Em versões recentes do PHP também existem classes inteiras readonly; confira a documentação da versão em uso. Erro comum: esperar que readonly congele o conteúdo interno de um array ou de um objeto guardado nela; ela trava a ATRIBUIÇÃO da propriedade, não os objetos mutáveis que ela aponta.'),
          sl('Enums com métodos e interfaces', 'Um enum é um tipo com um conjunto fixo de valores possíveis (os cases). Um enum "backed" associa cada case a um string ou int. Ele pode ter métodos, constantes e implementar interfaces, então a regra de negócio fica junto do valor. Status::from(\'x\') cria o enum a partir do valor e lança ValueError se não existir; Status::tryFrom(\'x\') devolve null nesse caso, o que é melhor para entrada do usuário. Erro comum: comparar enums com strings (use o próprio case: $s === Status::Rascunho).'),
          sl('never, new em inicializadores e first-class callable', 'never é o tipo de retorno de uma função que NUNCA volta ao chamador: ela sempre lança exceção ou encerra o script. new em inicializadores permite usar new como valor padrão de parâmetro, o que simplifica a injeção de dependências com um padrão razoável. First-class callable é a sintaxe f(...): cria um Closure a partir de uma função ou método existente, sem escrever strings como \'strlen\'. Exemplos: strlen(...) e $obj->metodo(...).'),
          sl('Exemplo executado', 'Este código reúne tudo. Ele roda de verdade; a saída colada é a real.', `<?php
declare(strict_types=1);

interface Rotulavel { public function rotulo(): string; }

enum Status: string implements Rotulavel {
    case Rascunho = 'rascunho';
    case Publicado = 'publicado';

    public function rotulo(): string { return ucfirst($this->value); }
    public function podePublicar(): bool { return $this === self::Rascunho; }
}

final class Ponto {
    public function __construct(public readonly int $x, public readonly int $y) {}
}

class Logger { public function log(string $m): void { echo "[log] $m\\n"; } }

class Servico {
    public function __construct(private Logger $logger = new Logger()) {}
    public function rodar(): void { $this->logger->log('rodando'); }
}

function dobrar(int|float $n): int|float { return $n * 2; }
function falhar(string $msg): never { throw new RuntimeException($msg); }

echo dobrar(2), ' ', dobrar(1.5), "\\n";
echo Status::Rascunho->rotulo(), ' ', var_export(Status::Rascunho->podePublicar(), true), "\\n";

$p = new Ponto(1, 2);
try { $p->x = 5; } catch (Error $e) { echo get_class($e), ': ', $e->getMessage(), "\\n"; }

(new Servico())->rodar();

$tam = strlen(...);
echo $tam('abc'), "\\n";

try { falhar('boom'); } catch (RuntimeException $e) { echo 'capturado: ', $e->getMessage(), "\\n"; }
var_dump(Status::tryFrom('x'));
try { Status::from('x'); } catch (ValueError $e) { echo "ValueError em from()\\n"; }
try { dobrar('3'); } catch (TypeError $e) { echo "TypeError com strict_types\\n"; }

// Saída real (PHP 8.2):
// 4 3
// Rascunho true
// Error: Cannot modify readonly property Ponto::$x
// [log] rodando
// 3
// capturado: boom
// NULL
// ValueError em from()
// TypeError com strict_types`),
          sl('Análise estática: o erro antes de rodar', 'Ferramentas de análise estática, como PHPStan e Psalm, leem seu código SEM executá-lo e apontam erros de tipo, variáveis possivelmente nulas e métodos inexistentes. Elas ficam mais úteis quanto mais tipos você declara: por isso tipar parâmetros, retornos e propriedades é investimento. Elas não substituem testes (não sabem a regra de negócio), mas pegam uma classe inteira de bugs antes do deploy. Dica: rode a análise no pipeline de integração contínua.')
        ]
      },
      questions: [
        mcq('q1', 'Uma função recebe um número que pode ser inteiro ou decimal. Qual assinatura expressa isso com precisão?', 'c', [
          'function f(int&float $n)',
          'function f(mixed $n)',
          'function f(int|float $n)',
          'function f(?int $n)'
        ], 'Union type (|) significa "um OU outro". int&float exigiria ser os dois ao mesmo tempo, o que nenhum valor é; mixed aceita qualquer coisa e perde a proteção; ?int só aceita int ou null e rejeitaria 1.5.'),
        mcq('q2', 'Dado um objeto com propriedade public readonly int $x já inicializada no construtor, o que acontece em $obj->x = 5?', 'b', [
          'O valor é trocado, pois a propriedade é public e qualquer código pode atribuí-la depois da criação',
          'O PHP lança um Error informando que a propriedade readonly não pode ser modificada',
          'O valor é trocado quando o novo valor tem o mesmo tipo declarado, caso contrário o PHP rejeita',
          'O PHP ignora a atribuição sem avisar e mantém o valor original, para não interromper a execução do script'
        ], 'readonly trava a propriedade depois da primeira atribuição e uma nova tentativa lança Error, como mostrou a saída. Ser public não permite mudar; o tipo é irrelevante; e não há falha silenciosa.'),
        mcq('q3', 'Dados vindos de um formulário podem ter valor inválido para o enum Status. Para tratar isso sem exceção, qual método usar?', 'd', [
          'Status::from($valor), que devolve null quando o valor não existe entre os cases',
          'Status::cases($valor), que filtra a lista de cases pelo valor informado e devolve vazio',
          'new Status($valor), que valida o valor e lança exceção quando ele é desconhecido',
          'Status::tryFrom($valor), que devolve null se não existir'
        ], 'tryFrom devolve null para valor inexistente. from lança ValueError (não devolve null); cases() lista todos os cases e não recebe valor; enums não são instanciados com new.'),
        fill('q4', 'Complete o tipo de retorno de uma função que sempre lança exceção e nunca volta ao chamador.', `function falhar(string $msg): ___ {
    throw new RuntimeException($msg);
}`, ['never'], 'never indica que a função não retorna normalmente: ela lança exceção ou encerra o script. void seria para funções que retornam sem valor.'),
        mcq('q5', 'O que a expressão $f = strlen(...) produz?', 'a', [
          'Um Closure que, quando chamado com uma string, executa strlen',
          'O resultado de chamar strlen sem argumentos, que seria zero por ser uma string vazia',
          'Uma string com o texto "strlen", que depois precisa de call_user_func para ser executada',
          'Um erro de execução, pois strlen exige argumento e a sintaxe com reticências não o dispensa'
        ], 'A sintaxe (...) é first-class callable: cria um Closure ligado à função. Não chama strlen na hora, não devolve apenas um nome em texto e não gera erro por falta de argumento.'),
        mcq('q6', 'Uma classe quer usar um Logger padrão quando ninguém informar outro. Qual construtor expressa isso com new em inicializador?', 'b', [
          'public function __construct(private Logger $l) = new Logger() {}',
          'public function __construct(private Logger $l = new Logger()) {}',
          'public function __construct(private Logger $l) { $l = new Logger(); }',
          'public function __construct(private new Logger $l) {}'
        ], 'Nas versões modernas do PHP, o valor padrão de um parâmetro pode ser new Logger(). As demais formas não são sintaxe válida ou descartam o argumento recebido.'),
        mcq('q7', 'Qual é a principal vantagem de rodar PHPStan ou Psalm no projeto?', 'a', [
          'Achar erros de tipo e referências inválidas sem executar o código',
          'Garantir que a regra de negócio esteja correta sem escrever testes',
          'Deixar o PHP mais rápido em produção',
          'Substituir a necessidade de declarar tipos'
        ], 'Análise estática lê o código e acusa inconsistências antes de rodar. Ela não conhece a regra de negócio (testes continuam necessários), não acelera o PHP e rende mais quando os tipos estão declarados.'),
        fill('q8', 'Complete a palavra-chave que permite atribuir a propriedade só uma vez.', `final class Ponto {
    public function __construct(public ___ int $x) {}
}`, ['readonly'], 'readonly faz a propriedade aceitar uma única atribuição, base de objetos imutáveis.')
      ]
    },
    {
      id: 'phi-02-oo-avancado-e-solid',
      title: 'OO avançado e princípios SOLID',
      goal: 'Aplicar os cinco princípios SOLID com exemplos em PHP, preferir composição à herança, distinguir classe abstrata de interface e reconhecer quando as regras atrapalham.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é SOLID e por que existe', 'SOLID é um conjunto de cinco princípios de design orientado a objetos que ajudam a manter o código fácil de mudar e de testar. São orientações, não leis. Letra a letra: S (responsabilidade única), O (aberto/fechado), L (substituição de Liskov), I (segregação de interfaces), D (inversão de dependência). Cada um combate um problema real: classes gigantes, editar código velho para cada novo caso, subclasses que quebram o contrato, interfaces inchadas e acoplamento a detalhes.'),
          sl('S, O e L', 'SRP: uma classe tem UM motivo para mudar. Uma classe Pedido que calcula total, envia e-mail e grava no banco muda por três razões; separe. OCP: o código deve estar ABERTO para extensão e FECHADO para modificação: para um novo tipo de desconto, crie uma nova classe que implementa a interface, sem editar o cálculo. LSP: onde se espera o tipo-pai, qualquer subtipo deve funcionar sem surpresas; se Quadrado herda de Retangulo mas quebra a regra "largura e altura são independentes", o contrato foi violado. Erro comum: subclasse que lança exceção em método herdado.'),
          sl('I e D', 'ISP: prefira várias interfaces pequenas a uma grande; uma classe não deve ser obrigada a implementar métodos que não usa. Se Impressora e Scanner são interfaces separadas, um aparelho só-impressão não precisa de scan(). DIP: módulos de alto nível (regra de negócio) dependem de ABSTRAÇÕES (interfaces), não de classes concretas como um cliente SMTP específico. Quem escolhe a implementação é quem monta o objeto. Isso permite trocar e testar com dublês.'),
          sl('Exemplo executado: DIP e OCP', 'CadastroUsuario depende da interface Notificador, não de e-mail ou SMS. Trocar o canal não altera a classe. As regras de desconto seguem OCP: nova regra = nova classe.', `<?php
declare(strict_types=1);

interface Notificador { public function enviar(string $destino, string $msg): void; }

final class EmailFake implements Notificador {
    public array $enviados = [];
    public function enviar(string $destino, string $msg): void { $this->enviados[] = "email para $destino: $msg"; }
}
final class SmsFake implements Notificador {
    public function enviar(string $destino, string $msg): void { echo "SMS para $destino: $msg\\n"; }
}

// Alto nível depende da abstração (DIP), não de uma classe concreta
final class CadastroUsuario {
    public function __construct(private Notificador $notificador) {}
    public function registrar(string $contato): void {
        $this->notificador->enviar($contato, 'Bem-vindo!');
    }
}

$email = new EmailFake();
(new CadastroUsuario($email))->registrar('usuario@example.com');
print_r($email->enviados);
(new CadastroUsuario(new SmsFake()))->registrar('+55 11 90000-0000');

// OCP: nova regra de desconto = nova classe, sem editar o cálculo
interface Desconto { public function aplicar(int $centavos): int; }
final class SemDesconto implements Desconto { public function aplicar(int $c): int { return $c; } }
final class DezPorCento implements Desconto { public function aplicar(int $c): int { return intdiv($c * 90, 100); } }

function total(int $centavos, Desconto $d): int { return $d->aplicar($centavos); }
echo total(10000, new SemDesconto()), ' ', total(10000, new DezPorCento()), "\\n";

// Saída real (PHP 8.2):
// Array
// (
//     [0] => email para usuario@example.com: Bem-vindo!
// )
// SMS para +55 11 90000-0000: Bem-vindo!
// 10000 9000`),
          sl('Composição sobre herança; abstrata x interface', 'Herança diz "é um" e acopla filho ao pai; composição diz "tem um" e permite combinar peças. Prefira compor: um Relatorio TEM um Formatador, em vez de herdar de RelatorioPdf. Classe abstrata pode ter código e estado compartilhado, não pode ser instanciada e só se herda uma; interface só declara o contrato e uma classe pode implementar várias. Use interface para dizer "o que faz"; abstrata para compartilhar uma base de código parcial.'),
          sl('Quando as regras atrapalham', 'SOLID aplicado cedo demais gera interfaces com uma única implementação, camadas inúteis e arquivos demais para um script de 50 linhas. Regra prática: comece simples; quando surgir a SEGUNDA variação do mesmo comportamento (ou a necessidade de testar com dublê), extraia a abstração. Princípios servem à clareza e à mudança, não a um número de classes. Em dúvida, pergunte: o que muda com frequência aqui, e isso está isolado?')
        ]
      },
      questions: [
        mcq('q1', 'Uma classe Pedido calcula o total, envia e-mail de confirmação e grava no banco. Qual princípio ela mais fere?', 'd', [
          'Substituição de Liskov, porque a classe herda comportamento que os filhos não conseguem respeitar',
          'Segregação de interfaces, porque a classe obriga quem a usa a conhecer métodos demais',
          'Aberto/fechado, porque a classe não usa herança para permitir novos tipos de pedido',
          'Responsabilidade única (SRP), pois tem vários motivos para mudar'
        ], 'Calcular, notificar e persistir são razões diferentes de mudança, caso clássico de SRP. Não há subclasses nem interfaces no cenário, e herança não é o remédio para o OCP.'),
        mcq('q2', 'Para adicionar um novo tipo de desconto sem editar o código de cálculo existente, qual abordagem segue o princípio aberto/fechado?', 'c', [
          'Adicionar mais um if no método de cálculo, mantendo tudo concentrado em uma única classe',
          'Copiar a classe de cálculo para um novo arquivo e alterar a cópia para o novo caso',
          'Criar uma nova classe que implemente a interface Desconto',
          'Tornar o método de cálculo estático para que ele possa ser chamado de qualquer parte'
        ], 'Estender por nova classe mantém o cálculo fechado a modificações. Mais um if modifica o código antigo; copiar duplica a lógica; static não tem relação com extensão.'),
        mcq('q3', 'Qual descreve a inversão de dependência (DIP)?', 'a', [
          'A regra de negócio depende de uma interface, e a implementação concreta é fornecida por quem monta o objeto',
          'A classe concreta cria suas próprias dependências com new dentro do construtor, garantindo que estejam disponíveis',
          'As classes filhas passam a controlar as classes pai, invertendo a direção da herança entre elas',
          'Toda classe do sistema precisa estender uma classe base comum que centraliza as dependências'
        ], 'DIP aponta a dependência para abstrações e entrega o concreto de fora. Criar com new dentro da classe é o oposto; DIP não trata de hierarquia de herança.'),
        fill('q4', 'Complete a palavra que declara um contrato só com assinaturas, que uma classe pode implementar junto com outras.', `___ Notificador {
    public function enviar(string $destino, string $msg): void;
}`, ['interface'], 'interface declara o contrato sem código; uma classe pode implementar várias. Classe abstrata pode ter código, mas só se herda uma.'),
        mcq('q5', 'Retangulo permite mudar largura e altura de forma independente. Quadrado herda dele e, ao mudar a largura, também muda a altura, quebrando expectativas de quem usa Retangulo. Que princípio foi violado?', 'c', [
          'Responsabilidade única (SRP)',
          'Inversão de dependência (DIP)',
          'Substituição de Liskov (LSP)',
          'Segregação de interfaces (ISP)'
        ], 'LSP exige que um subtipo possa ser usado no lugar do tipo-pai sem surpresas. Aqui o comportamento esperado do pai mudou. Os outros princípios tratam de motivos de mudança, abstrações e tamanho de interface.'),
        mcq('q6', 'Uma interface Maquina tem imprimir(), escanear() e enviarFax(), e a classe ImpressoraSimples precisa implementar todos, lançando exceção nos que não suporta. Qual é a melhor correção?', 'd', [
          'Fazer ImpressoraSimples estender uma classe abstrata vazia que declare os mesmos três métodos',
          'Remover os tipos de retorno dos métodos para que as exceções deixem de ser um problema',
          'Mover os três métodos para uma classe utilitária com métodos estáticos usada pelos demais',
          'Dividir em interfaces menores e implementar só as necessárias (ISP)'
        ], 'Interfaces pequenas e coesas evitam obrigar a classe a implementar o que não usa. Classe vazia, remover tipos ou métodos estáticos não resolvem o contrato inchado.'),
        mcq('q7', 'Em que situação a herança costuma ser pior que a composição?', 'b', [
          'Quando existe uma relação clara e estável de "é um" entre as classes, como Cachorro e Animal',
          'Quando se quer combinar comportamentos diferentes e trocá-los em tempo de execução',
          'Quando se precisa declarar um contrato que várias classes diferentes possam implementar',
          'Quando a classe pai é pequena, bem testada e não é alterada pela equipe do projeto'
        ], 'Composição permite montar e trocar peças; herança fixa o comportamento na hierarquia. Relações "é um" estáveis são o caso saudável de herança.'),
        fill('q8', 'Complete com o nome do princípio SOLID descrito: "uma classe deve ter um único motivo para mudar".', `// Sigla: ___ (Single Responsibility Principle)`, ['SRP'], 'SRP é a sigla de Single Responsibility Principle, o S de SOLID.')
      ]
    },
    {
      id: 'phi-03-interfaces-contratos-e-injecao-de-dependencias',
      title: 'Contratos e injeção de dependências',
      goal: 'Entender contrato, injetar dependências pelo construtor, evitar new espalhado e singletons globais e testar com dublês.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é um contrato', 'Um contrato é a promessa de uma interface: quais métodos existem, que tipos recebem e que tipo devolvem. Quem usa só depende do contrato; quem implementa se compromete a respeitá-lo. Exemplo: a interface Relogio promete agora(): DateTimeImmutable. Pouco importa se a implementação lê o relógio do sistema ou devolve uma data fixa. Contratos bem pensados são pequenos, nomeados pelo que fazem e tipados.'),
          sl('Dependência e injeção manual', 'Uma dependência é qualquer coisa de que uma classe precisa para trabalhar (um relógio, um banco, um enviador de e-mail). INJETAR é entregá-la de fora, normalmente pelo construtor, em vez de a classe a criar com new por dentro. Ganho: a classe fica desacoplada de implementações, e dá para trocar uma peça por outra. A injeção manual é só isto: você mesmo escreve new Prazo(new RelogioSistema()). Não precisa de framework.'),
          sl('O que evitar: new espalhado e singletons globais', 'new espalhado: se dez classes criam new Mailer() dentro de si, trocar o Mailer exige mexer em dez lugares e testar sem enviar e-mail real é difícil. Singleton global (uma classe com getInstance() estático ou uma variável global): esconde a dependência (ela não aparece no construtor), cria estado compartilhado entre testes e dificulta substituir por dublê. Solução: injete pelo construtor e crie os objetos reais em UM lugar, a raiz de composição (composition root), perto do ponto de entrada da aplicação.'),
          sl('Dublês de teste', 'Para testar sem depender de coisas lentas, aleatórias ou perigosas (relógio, rede, e-mail), troque a dependência real por um DUBLÊ: um objeto que respeita o mesmo contrato. Tipos comuns: fake (implementação simples funcional, como um repositório em array), stub (devolve respostas prontas) e mock (verifica se foi chamado). Frameworks de teste criam dublês, mas uma classe simples escrita à mão basta.'),
          sl('Exemplo executado', 'O Prazo depende do contrato Relogio. No teste entregamos um RelogioFixo, e o resultado fica previsível.', `<?php
declare(strict_types=1);

interface Relogio { public function agora(): DateTimeImmutable; }
final class RelogioSistema implements Relogio {
    public function agora(): DateTimeImmutable { return new DateTimeImmutable(); }
}
final class RelogioFixo implements Relogio {
    public function __construct(private DateTimeImmutable $momento) {}
    public function agora(): DateTimeImmutable { return $this->momento; }
}

final class Prazo {
    public function __construct(private Relogio $relogio) {}
    public function venceu(DateTimeImmutable $limite): bool {
        return $this->relogio->agora() > $limite;
    }
}

// Teste com dublê: o "agora" é controlado, o resultado é previsível
$limite = new DateTimeImmutable('2030-01-10 12:00:00');
$antes  = new Prazo(new RelogioFixo(new DateTimeImmutable('2030-01-09 12:00:00')));
$depois = new Prazo(new RelogioFixo(new DateTimeImmutable('2030-01-11 12:00:00')));
var_dump($antes->venceu($limite), $depois->venceu($limite));

// "Composition root": único lugar onde montamos as peças reais
$real = new Prazo(new RelogioSistema());
var_dump($real->venceu(new DateTimeImmutable('2000-01-01')));

// Saída real (PHP 8.2):
// bool(false)
// bool(true)
// bool(true)`),
          sl('Erro comum e regra prática', 'Erro comum: injetar o container inteiro ou "tudo" em cada classe, o que esconde o que ela realmente precisa. Prefira construtores com poucas dependências bem nomeadas; se passar de quatro ou cinco, provavelmente a classe faz coisa demais (volte ao SRP). Outro erro: criar interface para tudo. Extraia o contrato quando houver uma segunda implementação ou necessidade de dublê.')
        ]
      },
      questions: [
        mcq('q1', 'O que significa injetar uma dependência pelo construtor?', 'c', [
          'A classe cria o objeto de que precisa dentro do próprio construtor, com new, para controlar o ciclo de vida',
          'A classe busca o objeto em uma variável global ou em um método estático toda vez que precisa dele',
          'A classe recebe o objeto de que precisa como argumento, em vez de criá-lo com new por dentro',
          'A classe herda o objeto da classe pai, que o disponibiliza como propriedade protegida'
        ], 'Injetar é receber de fora. Criar por dentro ou buscar em global escondem a dependência e prendem a classe a uma implementação; herança é outro mecanismo.'),
        mcq('q2', 'Por que um singleton global dificulta testes?', 'b', [
          'Singletons são objetos mais lentos que os comuns, e testes automatizados precisam terminar em poucos milissegundos',
          'O estado fica compartilhado entre testes e a dependência não aparece no construtor, o que impede trocá-la por dublê',
          'O PHP não permite chamar métodos estáticos dentro de testes, então a classe não pode ser exercitada',
          'Um singleton só funciona com interfaces, e a maior parte do código de teste usa classes concretas'
        ], 'A dependência escondida e o estado compartilhado atrapalham o isolamento. Velocidade e restrições do PHP não são o problema real e singleton não depende de interface.'),
        mcq('q3', 'Onde criar os objetos reais (new com implementações concretas) de uma aplicação?', 'a', [
          'Na raiz de composição, perto do ponto de entrada',
          'Dentro de cada classe que os usa',
          'Dentro dos métodos de teste',
          'Em propriedades estáticas de cada classe'
        ], 'Centralizar a montagem em um só lugar mantém as classes desacopladas. Criar dentro de cada classe espalha new; propriedades estáticas viram estado global.'),
        fill('q4', 'Complete a palavra que nomeia um objeto de teste que respeita o contrato e substitui uma dependência real.', `// RelogioFixo é um ___ de Relogio usado no teste (dublê)`, ['dublê', 'duble', 'fake', 'stub', 'mock'], 'Um dublê substitui a dependência real mantendo o contrato. Fake, stub e mock são os tipos mais comuns.'),
        mcq('q5', 'Um teste precisa verificar uma regra que depende do dia atual. Qual estratégia torna o teste previsível?', 'd', [
          'Rodar o teste só em dias úteis, para que o resultado seja sempre o esperado pela regra',
          'Chamar new DateTimeImmutable() dentro da classe e confiar que o dia atual favoreça o teste',
          'Alterar a data do servidor antes de cada execução e restaurá-la ao final da bateria de testes',
          'Injetar um Relogio fixo no lugar do relógio do sistema'
        ], 'Com um relógio injetado, o "agora" é controlado. Depender da data real, do dia da semana ou do servidor deixa o teste frágil.'),
        mcq('q6', 'Uma classe recebe nove dependências no construtor. O que isso sugere?', 'c', [
          'Que o design está ótimo, pois tudo está explícito e nada precisa ser criado dentro da classe',
          'Que é melhor trocar a injeção por singletons globais para o construtor ficar mais enxuto',
          'Provavelmente ela acumula responsabilidades e deve ser dividida',
          'Que o PHP exige um parâmetro de construtor para cada dependência que a classe usa'
        ], 'Construtores enormes são sinal de classe fazendo demais (SRP). Trocar por singletons só esconde o problema.'),
        mcq('q7', 'Qual afirmação sobre um contrato (interface) está correta?', 'b', [
          'Ele guarda o código compartilhado entre as implementações, evitando que cada classe repita a lógica',
          'Quem usa depende só da assinatura prometida, e várias implementações podem respeitá-la',
          'Ele só pode ter uma implementação em todo o programa, e por isso substitui a classe concreta',
          'Ele é instanciado com new como qualquer classe e depois recebe as implementações por herança'
        ], 'A interface descreve assinaturas e não código; muitas classes podem implementá-la e ela não é instanciada diretamente.'),
        fill('q8', 'Complete o tipo do parâmetro para que a classe dependa do contrato, e não de uma implementação.', `final class Prazo {
    public function __construct(private ___ $relogio) {}
}`, ['Relogio'], 'Tipar pelo contrato Relogio permite injetar qualquer implementação, incluindo o RelogioFixo dos testes.')
      ]
    },
    {
      id: 'phi-04-containers-de-di-e-psr-11',
      title: 'Containers de DI e PSR-11',
      goal: 'Entender o que é um container de DI, a interface do PSR-11, o autowiring por Reflection, o ciclo de vida dos serviços e o anti-padrão service locator.',
      xp: 20,
      intro: {
        slides: [
          sl('Por que um container', 'Montar à mão dezenas de objetos que dependem uns dos outros vira trabalho repetitivo. Um CONTAINER DE DI é um objeto que sabe como construir serviços e entrega o que você pede pelo identificador (muitas vezes o nome da classe), resolvendo as dependências sozinho. Frameworks como Laravel e Symfony trazem o seu. O container não muda o design: continua valendo injetar pelo construtor; ele só automatiza a montagem.'),
          sl('PSR-11: a interface comum', 'PSR é uma recomendação de padrão do PHP-FIG para que bibliotecas conversem entre si. A PSR-11 define a interface mínima de container: get(string $id) devolve o serviço (ou lança NotFoundExceptionInterface se não existir) e has(string $id) diz se ele existe. Graças a ela, uma biblioteca pode receber qualquer container compatível. Os pacotes dessa interface vêm via Composer; neste curso usamos só o conceito.'),
          sl('Autowiring por Reflection', 'Reflection é a API do PHP para inspecionar classes em tempo de execução: ReflectionClass lê o construtor e os tipos dos parâmetros. Autowiring usa isso: se o construtor pede Logger $logger, o container procura Logger e o constrói (recursivamente). Para uma INTERFACE, ele não adivinha qual implementação: você registra a ligação (interface -> classe). Parâmetros de tipo simples (int, string) precisam de valor padrão ou configuração.'),
          sl('Mini container executado', 'Veja um container mínimo que usa Reflection, cria dependências recursivamente, guarda instâncias compartilhadas e recebe uma fábrica para ligar a interface Relogio.', `<?php
declare(strict_types=1);

interface Relogio { public function hora(): string; }
final class RelogioFixo implements Relogio { public function hora(): string { return '12:00'; } }
final class Logger {
    public function __construct(private Relogio $relogio) {}
    public function log(string $m): void { echo '[', $this->relogio->hora(), "] $m\\n"; }
}
final class Relatorio {
    public function __construct(private Logger $logger, private int $limite = 10) {}
    public function gerar(): void { $this->logger->log('relatório com limite ' . $this->limite); }
}

final class Container {
    private array $fabricas = [];
    private array $compartilhados = [];

    public function set(string $id, Closure $fabrica): void { $this->fabricas[$id] = $fabrica; }

    public function get(string $id): object {
        if (isset($this->compartilhados[$id])) { return $this->compartilhados[$id]; }
        if (isset($this->fabricas[$id])) { return $this->compartilhados[$id] = ($this->fabricas[$id])($this); }
        if (!class_exists($id)) { throw new RuntimeException("Serviço não encontrado: $id"); }

        $ref = new ReflectionClass($id);
        if (!$ref->isInstantiable()) { throw new RuntimeException("Não instanciável: $id"); }
        $args = [];
        foreach ($ref->getConstructor()?->getParameters() ?? [] as $p) {
            $t = $p->getType();
            if ($t instanceof ReflectionNamedType && !$t->isBuiltin()) {
                $args[] = $this->get($t->getName());          // resolve a dependência recursivamente
            } elseif ($p->isDefaultValueAvailable()) {
                $args[] = $p->getDefaultValue();
            } else {
                throw new RuntimeException("Não sei resolver o parâmetro {$p->getName()} de $id");
            }
        }
        return $this->compartilhados[$id] = $ref->newInstanceArgs($args);
    }
}

$c = new Container();
$c->set(Relogio::class, fn() => new RelogioFixo());   // liga interface -> implementação
$c->get(Relatorio::class)->gerar();                    // Logger e Relogio resolvidos sozinhos
var_dump($c->get(Logger::class) === $c->get(Logger::class)); // mesma instância
try { $c->get('ClasseQueNaoExiste'); } catch (RuntimeException $e) { echo $e->getMessage(), "\\n"; }

// Saída real (PHP 8.2):
// [12:00] relatório com limite 10
// bool(true)
// Serviço não encontrado: ClasseQueNaoExiste`),
          sl('Ciclo de vida', 'O container decide por quanto tempo um serviço vive. COMPARTILHADO (singleton do container): uma instância para todos, como a conexão de banco ou o logger; é o que o exemplo faz. NOVA a cada pedido (factory/transient): ideal para objetos com estado de uma operação. Escopo de requisição: vive durante uma requisição HTTP. Cuidado com estado mutável em serviço compartilhado: em servidores de longa duração (workers) ele vaza entre requisições.'),
          sl('Service locator: o anti-padrão', 'Service locator é passar o CONTAINER para dentro das classes e chamar $container->get(Mailer::class) onde precisa. Parece prático, mas esconde as dependências (o construtor só mostra "container"), dificulta testes e falha só em tempo de execução. O uso certo do container é na raiz de composição, que monta o grafo de objetos; o resto do código recebe suas dependências explícitas pelo construtor.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel de um container de DI?', 'a', [
          'Construir serviços e resolver suas dependências automaticamente a partir de um identificador',
          'Armazenar os dados do usuário entre requisições para que o navegador não precise reenviar cookies',
          'Substituir o uso de interfaces no código, já que o container decide sozinho qual classe usar',
          'Executar consultas SQL de forma segura, escapando automaticamente os parâmetros enviados ao banco'
        ], 'O container automatiza a montagem de objetos. Dados de usuário são papel de sessão, interfaces continuam úteis e SQL seguro é tema de consultas preparadas.'),
        mcq('q2', 'Que métodos a interface PSR-11 define?', 'd', [
          'set($id, $valor) e remove($id)',
          'make($classe) e destroy($classe)',
          'find($id) e save($objeto)',
          'get($id) e has($id)'
        ], 'A PSR-11 é mínima: get e has. Os demais nomes são de outros contextos (repositórios, por exemplo) e não fazem parte do padrão.'),
        mcq('q3', 'Um construtor pede Logger $logger. Como o autowiring descobre o que construir?', 'a', [
          'Lendo o tipo do parâmetro via Reflection',
          'Perguntando ao usuário pelo nome da classe',
          'Procurando o arquivo pelo nome da variável $logger',
          'Executando o construtor e analisando o erro'
        ], 'Reflection expõe o tipo declarado do parâmetro. O nome da variável não define a classe, nem há interação ou tentativa e erro.'),
        fill('q4', 'Complete o nome da classe do PHP usada para inspecionar uma classe e ler o construtor.', `$ref = new ___($id);
$ctor = $ref->getConstructor();`, ['ReflectionClass'], 'ReflectionClass inspeciona uma classe em tempo de execução: construtor, parâmetros e tipos.'),
        mcq('q5', 'Um construtor pede a interface Relogio, e há duas classes que a implementam. O que o container precisa para funcionar?', 'c', [
          'Nada, pois ele escolhe a primeira implementação em ordem alfabética',
          'Converter a interface em classe abstrata',
          'Uma ligação explícita de Relogio para a implementação escolhida',
          'Remover o tipo do parâmetro'
        ], 'Uma interface não indica qual implementação usar, então é preciso registrar a ligação. Escolha automática seria ambígua e retirar o tipo perde a vantagem.'),
        mcq('q6', 'Qual o risco de um serviço compartilhado guardar estado mutável (por exemplo, o usuário atual) em um worker de longa duração?', 'd', [
          'O PHP recusa guardar propriedades em serviços compartilhados e lança erro na criação da instância',
          'O container deixa de resolver as demais dependências depois da primeira requisição atendida',
          'O serviço é recriado a cada chamada, o que apaga o estado, mas deixa a aplicação mais lenta',
          'O estado de uma requisição pode vazar para a seguinte'
        ], 'Como a instância é reutilizada, o que ficou gravado numa requisição aparece na próxima. As outras opções descrevem comportamentos que não ocorrem.'),
        mcq('q7', 'Por que injetar o container dentro das classes de negócio (service locator) é considerado anti-padrão?', 'b', [
          'É proibido pela PSR-11',
          'Esconde as dependências reais e dificulta testes',
          'Deixa o PHP mais lento que o autowiring',
          'Impede o uso de interfaces'
        ], 'O construtor deixa de mostrar o que a classe precisa. A PSR-11 não proíbe e o problema é de design, não de velocidade ou interfaces.'),
        fill('q8', 'Complete o método da PSR-11 que informa se o container sabe construir um serviço.', `if ($container->___('Mailer')) { /* existe */ }`, ['has'], 'has($id) responde se o serviço existe; get($id) o entrega.')
      ]
    },
    {
      id: 'phi-05-padroes-psr',
      title: 'Padrões PSR e interoperabilidade',
      goal: 'Conhecer os principais PSRs (estilo, autoload, log, cache, HTTP) e entender como eles permitem que bibliotecas diferentes trabalhem juntas.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é o PHP-FIG e uma PSR', 'O PHP-FIG é um grupo de projetos PHP que publica PSRs (PHP Standards Recommendations): acordos sobre estilo de código e interfaces comuns. Não são leis do PHP; são convenções adotadas por quem quer interoperar. Benefício: um pacote de log escrito por uma pessoa funciona com o framework de outra, porque ambos falam a mesma interface. Isso evita ficar preso a uma única biblioteca.'),
          sl('Estilo e autoload', 'PSR-1 (básico) e PSR-12 (estilo estendido, que substituiu a PSR-2): como nomear classes (StudlyCaps), métodos (camelCase), indentar, abrir chaves. Ferramentas como PHP_CodeSniffer e PHP-CS-Fixer verificam isso automaticamente. PSR-4 (autoload): uma regra que liga um namespace a uma pasta, então a classe App\\Servico\\Pedido fica em src/Servico/Pedido.php e o Composer a carrega sozinho. Você já usou a PSR-4 no iniciante com o autoload do Composer.'),
          sl('Log e cache', 'PSR-3 define Psr\\Log\\LoggerInterface com métodos por nível (debug, info, warning, error...) e o parâmetro de contexto para dados: $logger->error(\'Falha ao pagar\', [\'pedido\' => 12]). Monolog é a implementação mais conhecida. Cuidado de privacidade: o contexto não deve receber senhas, tokens nem dados pessoais. PSR-6 e PSR-16 são interfaces de cache: a PSR-16 (SimpleCache) é a mais simples, com get, set, delete; a PSR-6 é mais detalhada, com itens e pools.'),
          sl('HTTP: PSR-7, 15, 17 e 18', 'PSR-7 define as interfaces de mensagem HTTP: RequestInterface, ResponseInterface, imutáveis. PSR-17 define fábricas para criá-las. PSR-15 define middlewares e manipuladores de requisição (RequestHandlerInterface e MiddlewareInterface). PSR-18 define o cliente HTTP: sendRequest($request) devolve a resposta. Com isso, a biblioteca de autenticação escrita como middleware funciona em qualquer aplicação PSR-15, e o código que chama APIs externas pode trocar a biblioteca de cliente sem reescrever.'),
          sl('Como usar na prática', 'Regra: dependa da INTERFACE da PSR e deixe a implementação para o projeto escolher. Uma biblioteca de e-mail que aceita Psr\\Log\\LoggerInterface funciona com qualquer logger. Para escrever código novo: siga PSR-12, use autoload PSR-4 e injete interfaces PSR em vez de classes concretas de um fornecedor. Os pacotes com as interfaces vêm por Composer (por exemplo psr/log); aqui o foco é entender o papel de cada uma.'),
          sl('Resumo por finalidade', 'Estilo: PSR-1 e PSR-12. Carregamento de classes: PSR-4. Log: PSR-3. Cache: PSR-6 e PSR-16. Container: PSR-11. HTTP: PSR-7 (mensagens), PSR-17 (fábricas), PSR-15 (middleware e handlers), PSR-18 (cliente). Erro comum: achar que uma PSR é uma biblioteca pronta; ela é só a interface (o contrato), e você escolhe uma implementação.', `// Tabela de consulta rápida (conceitual)
// PSR-1/12  -> estilo de código
// PSR-4     -> namespace -> pasta (autoload)
// PSR-3     -> LoggerInterface
// PSR-6/16  -> cache
// PSR-11    -> container (get/has)
// PSR-7/17  -> mensagens HTTP e fábricas
// PSR-15    -> middlewares e handlers
// PSR-18    -> cliente HTTP`)
        ]
      },
      questions: [
        mcq('q1', 'O que é uma PSR?', 'a', [
          'Uma recomendação de padrão (estilo ou interface) publicada pelo PHP-FIG para facilitar a interoperabilidade',
          'Uma extensão obrigatória do PHP, ativada no php.ini, que impõe estilo de código aos scripts do projeto',
          'Uma biblioteca de log distribuída com o PHP, que todo projeto precisa instalar antes de usar o Composer',
          'Uma lei do interpretador, que recusa executar arquivos fora do estilo definido pelo grupo mantenedor'
        ], 'PSRs são acordos voluntários. Não são extensão, biblioteca pronta nem imposição do interpretador.'),
        mcq('q2', 'Qual PSR trata do carregamento automático de classes por namespace?', 'd', [
          'PSR-3',
          'PSR-12',
          'PSR-18',
          'PSR-4'
        ], 'PSR-4 liga namespace a pasta. PSR-3 é log, PSR-12 é estilo e PSR-18 é cliente HTTP.'),
        mcq('q3', 'Por que dependemos de Psr\\Log\\LoggerInterface em vez de uma classe concreta de log?', 'c', [
          'Porque a interface grava logs mais rápido do que qualquer classe concreta, já que não executa código',
          'Porque classes concretas de log não existem em PHP e só interfaces podem gravar mensagens',
          'Para poder trocar a implementação de log sem alterar o código que registra mensagens',
          'Porque a interface criptografa o conteúdo das mensagens antes de gravá-las no destino'
        ], 'A interface permite trocar o logger. Ela não muda velocidade nem criptografa, e implementações concretas existem.'),
        fill('q4', 'Complete o número da PSR que define as interfaces de middleware e manipuladores de requisição HTTP.', `// PSR-___: MiddlewareInterface e RequestHandlerInterface`, ['15'], 'PSR-15 define middlewares e handlers. PSR-7 são as mensagens, PSR-17 as fábricas e PSR-18 o cliente.'),
        mcq('q5', 'Qual PSR descreve as interfaces das mensagens de requisição e resposta HTTP?', 'b', [
          'PSR-16',
          'PSR-7',
          'PSR-11',
          'PSR-1'
        ], 'PSR-7 modela mensagens HTTP. PSR-16 é cache, PSR-11 é container e PSR-1 é estilo básico.'),
        mcq('q6', 'Ao registrar um erro com $logger->error($msg, $contexto), o que NÃO deve ir no contexto?', 'd', [
          'O identificador do pedido',
          'O nome da classe que falhou',
          'O código do erro interno',
          'Senhas, tokens e dados pessoais do usuário'
        ], 'Logs são armazenados e lidos por muita gente; senha, token e dados pessoais não devem ir neles (minimização e LGPD). Identificadores técnicos são úteis.'),
        mcq('q7', 'Uma biblioteca de autenticação foi escrita como middleware PSR-15. Qual vantagem isso traz?', 'a', [
          'Funciona em qualquer aplicação que aceite middlewares PSR-15',
          'Só funciona com o framework em que foi escrita, pois middlewares PSR-15 são específicos de cada projeto',
          'Dispensa o uso de HTTPS, porque a autenticação passa a ser feita dentro da própria aplicação',
          'Elimina a necessidade de testes automatizados, já que o padrão garante o comportamento correto'
        ], 'O padrão é a garantia de interoperabilidade. Não prende a um framework, não troca HTTPS e testes seguem necessários.'),
        fill('q8', 'Complete o nome do padrão de estilo estendido que substituiu a PSR-2.', `// PSR-___ : estilo de código estendido`, ['12'], 'PSR-12 é o estilo estendido e substituiu a PSR-2.')
      ]
    },
    {
      id: 'phi-06-http-psr-7-e-middlewares',
      title: 'HTTP com PSR-7 e middlewares',
      goal: 'Entender requisição e resposta imutáveis, o pipeline de middlewares da PSR-15, a importância da ordem e montar um pipeline mínimo com closures.',
      xp: 20,
      intro: {
        slides: [
          sl('Mensagens imutáveis', 'Na PSR-7, requisição e resposta são IMUTÁVEIS: métodos "with" não alteram o objeto, devolvem uma cópia modificada ($resp = $resp->withStatus(404)). Imutabilidade evita que uma parte do código mude, sem querer, algo que outra parte ainda usa. Erro comum: chamar $req->withAttribute(\'user\', $u) e ignorar o retorno; o objeto original continua igual. O correto é reatribuir: $req = $req->withAttribute(...).'),
          sl('O que é um middleware', 'Middleware é uma camada que fica entre a requisição e a lógica final. Ele recebe a requisição e um "próximo" passo; pode agir antes, decidir se chama o próximo e agir depois sobre a resposta. Usos típicos: registrar logs, autenticar, aplicar CORS, limitar taxa de requisições, tratar erros. Na PSR-15 a interface é process($request, $handler); no nosso exemplo simplificado usamos closures com a assinatura (Req, próximo) -> Res.'),
          sl('Pipeline e ordem', 'Os middlewares formam uma cadeia (como cebolas em camadas): a requisição entra pela primeira camada, desce até a lógica final, e a resposta volta por todas em ordem inversa. A ORDEM importa: o log deve vir antes da autenticação para registrar também as tentativas negadas; a autenticação deve vir antes da lógica que usa o usuário. Um middleware pode curto-circuitar: devolver a resposta 401 sem chamar o próximo.'),
          sl('Pipeline mínimo executado', 'Este código monta a cadeia com array_reduce. O middleware de autenticação compara o cabeçalho com hash_equals (comparação segura em tempo constante) e usa um token de exemplo, nunca um segredo real. O log mostra a entrada e a saída.', `<?php
declare(strict_types=1);

final class Req {
    public function __construct(public readonly string $path, public readonly array $headers = [], public readonly array $attrs = []) {}
    public function withAttr(string $k, mixed $v): static { return new static($this->path, $this->headers, [...$this->attrs, $k => $v]); }
}
final class Res {
    public function __construct(public readonly int $status, public readonly string $body) {}
}

// middleware: function(Req $r, callable $next): Res
$log = function (Req $r, callable $next): Res {
    echo "-> {$r->path}\\n";
    $res = $next($r);
    echo "<- {$res->status}\\n";
    return $res;
};
$auth = function (Req $r, callable $next): Res {
    $token = $r->headers['Authorization'] ?? '';
    if (!hash_equals('Bearer <TOKEN-DE-EXEMPLO>', $token)) { return new Res(401, 'não autenticado'); }
    return $next($r->withAttr('user', 'usuario@example.com'));
};
$final = fn(Req $r): Res => new Res(200, 'olá, ' . $r->attrs['user']);

function pipeline(array $middlewares, callable $final): callable {
    return array_reduce(array_reverse($middlewares),
        fn(callable $next, callable $mw) => fn(Req $r) => $mw($r, $next), $final);
}

$app = pipeline([$log, $auth], $final);
echo $app(new Req('/perfil', ['Authorization' => 'Bearer <TOKEN-DE-EXEMPLO>']))->body, "\\n";
echo $app(new Req('/perfil'))->body, "\\n";

// Saída real (PHP 8.2):
// -> /perfil
// <- 200
// olá, usuario@example.com
// -> /perfil
// <- 401
// não autenticado`),
          sl('Boas práticas de segurança', 'Um middleware de autenticação deve falhar fechado: sem credencial válida, negar. Nunca registrar no log o cabeçalho Authorization ou cookies. Defina middlewares de segurança (cabeçalhos, CORS restrito às origens conhecidas) em um lugar central. Em produção, o token vem de uma fonte confiável (verificação de assinatura ou consulta ao banco), não de uma constante no código como no exemplo didático. Para vulnerabilidades web em profundidade, veja o curso de Segurança Web (OWASP).')
        ]
      },
      questions: [
        mcq('q1', 'Qual é o resultado de $req->withAttribute("user", $u) em uma requisição PSR-7?', 'b', [
          'A própria requisição é alterada no lugar, e todo código que a recebeu passa a ver o novo atributo',
          'Uma nova requisição com o atributo; a original permanece igual',
          'Uma resposta HTTP 200 já pronta, com o atributo incluído no cabeçalho de resposta enviado',
          'Um erro, pois atributos não podem ser adicionados depois que a requisição foi criada'
        ], 'Mensagens PSR-7 são imutáveis: with devolve cópia. Por isso é preciso usar o retorno.'),
        mcq('q2', 'Um desenvolvedor escreve $req->withAttribute("user", $u); sem atribuir o retorno e depois lê o atributo. O que acontece?', 'c', [
          'O atributo existe normalmente, pois o método modifica a requisição que o recebeu',
          'O PHP lança TypeError, porque o retorno do método foi ignorado e descartado',
          'O atributo não existe na requisição original',
          'O atributo é gravado automaticamente na sessão do usuário para uso posterior'
        ], 'Como o objeto é imutável, o descarte do retorno joga fora a cópia modificada. Não há erro de tipo nem gravação em sessão.'),
        mcq('q3', 'Qual é a função típica de um middleware?', 'a', [
          'Agir antes e/ou depois da lógica final, podendo interromper o fluxo, como em autenticação e log',
          'Definir a estrutura das tabelas do banco de dados e as relações entre elas durante o deploy',
          'Compilar o código PHP para uma forma mais rápida de executar a cada nova requisição',
          'Gerar o HTML dos templates a partir dos dados e entregar a página já montada'
        ], 'Middlewares envolvem a lógica final com preocupações transversais. Tabelas, compilação e HTML não são seu papel.'),
        fill('q4', 'Complete a função que compara o cabeçalho do token com o esperado em tempo constante.', `if (!___('Bearer <TOKEN-DE-EXEMPLO>', $token)) { return new Res(401, 'não autenticado'); }`, ['hash_equals'], 'hash_equals compara strings em tempo constante, evitando vazar informação por diferença de tempo. Usar == ou === não oferece essa proteção.'),
        mcq('q5', 'Em um pipeline [log, auth, final], qual a ordem em que a resposta volta?', 'c', [
          'log, depois auth, depois final',
          'auth, depois final, depois log',
          'final, depois auth, depois log',
          'As três ao mesmo tempo'
        ], 'A requisição desce e a resposta sobe pelas camadas na ordem inversa.'),
        mcq('q6', 'Por que o middleware de log costuma vir antes do de autenticação?', 'd', [
          'Porque o log precisa do usuário autenticado',
          'Porque a autenticação não pode executar depois do log',
          'Porque o PHP exige ordem alfabética',
          'Para registrar também as requisições que serão negadas'
        ], 'Colocando o log por fora, ele vê toda requisição, inclusive as barradas pela auth. As outras razões são inventadas.'),
        mcq('q7', 'O middleware de autenticação não encontrou credencial válida. Qual é a atitude correta?', 'b', [
          'Chamar o próximo e deixar a lógica final decidir',
          'Devolver 401 sem chamar o próximo middleware',
          'Registrar o cabeçalho Authorization no log para depurar',
          'Criar um usuário anônimo com permissões amplas'
        ], 'Falhar fechado e curto-circuitar protege a lógica final. Chamar o próximo, logar credenciais ou conceder permissões amplas criam brechas.'),
        fill('q8', 'Complete a função usada no exemplo para encadear os middlewares em uma única função.', `return ___(array_reverse($middlewares), fn($next, $mw) => fn(Req $r) => $mw($r, $next), $final);`, ['array_reduce'], 'array_reduce vai embrulhando o próximo handler em cada middleware, formando o pipeline.')
      ]
    },
    {
      id: 'phi-07-closures-generators-e-iteradores',
      title: 'Closures, generators e iteradores',
      goal: 'Usar closures e Closure::bind, generators com yield para processar dados com pouca memória, e implementar IteratorAggregate, Countable e ArrayAccess.',
      xp: 20,
      intro: {
        slides: [
          sl('Closures e escopo', 'Uma closure é uma função anônima que pode "capturar" variáveis do escopo onde nasceu com use ($x) (por valor) ou use (&$x) (por referência). Já a arrow function fn($a) => $a + $x captura por valor automaticamente, mas só tem uma expressão. Dentro de uma classe, uma closure carrega o $this do lugar onde foi criada. Closure::bind(closure, objeto, escopo) devolve uma NOVA closure ligada a outro objeto e escopo, o que permite que ela acesse propriedades privadas dele. É um recurso poderoso usado por frameworks e testes; evite em código comum, pois quebra o encapsulamento.'),
          sl('Generators e yield', 'Um generator é uma função que usa yield para produzir valores UM A UM, pausando entre eles. Em vez de montar um array gigante na memória, ela entrega cada item quando o foreach o pede. Resultado: uso de memória baixo e constante, ideal para ler arquivos enormes linha a linha ou páginas de banco. Ela devolve um objeto Generator, que é iterável uma única vez (depois de percorrido, não volta ao início). yield $chave => $valor define a chave.'),
          sl('Interfaces do SPL para suas classes', 'Para que um objeto seu se comporte como coleção, implemente interfaces: IteratorAggregate (método getIterator(): faz o objeto funcionar em foreach), Countable (count(): faz count($obj) funcionar) e ArrayAccess (offsetGet/offsetSet/offsetExists/offsetUnset: permite $obj[0], $obj[\'k\'], $obj[] = v). O tipo iterable aceita arrays e qualquer Traversable, então uma função pode receber os dois sem se importar.'),
          sl('Exemplo executado', 'O código mostra a produção sob demanda do generator, a classe Lista com as três interfaces, uma função com iterable e um Closure::bind acessando propriedade privada.', `<?php
declare(strict_types=1);

function numeros(int $n): Generator {
    for ($i = 1; $i <= $n; $i++) { echo "(produz $i) "; yield $i; }
}
foreach (numeros(3) as $x) { echo "consome $x\\n"; }

final class Lista implements IteratorAggregate, Countable, ArrayAccess {
    private array $itens = [];
    public function getIterator(): Iterator { return new ArrayIterator($this->itens); }
    public function count(): int { return count($this->itens); }
    public function offsetExists(mixed $o): bool { return isset($this->itens[$o]); }
    public function offsetGet(mixed $o): mixed { return $this->itens[$o] ?? null; }
    public function offsetSet(mixed $o, mixed $v): void { if ($o === null) { $this->itens[] = $v; } else { $this->itens[$o] = $v; } }
    public function offsetUnset(mixed $o): void { unset($this->itens[$o]); }
}
$l = new Lista(); $l[] = 'x'; $l[] = 'y';
echo count($l), ' ', $l[1], ' ', isset($l[5]) ? 'sim' : 'nao', "\\n";
foreach ($l as $item) { echo $item, ' '; }
echo "\\n";

function soma(iterable $it): int { $t = 0; foreach ($it as $v) { $t += $v; } return $t; }
$a = soma([1, 2, 3]); $b = soma(numeros(2));
echo "\\n", $a, " ", $b, "\\n";

class Contador { private int $n = 0; }
$incrementa = function () { return ++$this->n; };
$ligada = Closure::bind($incrementa, new Contador(), Contador::class);
echo $ligada(), $ligada(), "\\n";

// Saída real (PHP 8.2):
// (produz 1) consome 1
// (produz 2) consome 2
// (produz 3) consome 3
// 2 y nao
// x y 
// (produz 1) (produz 2) 
// 6 3
// 12`),
          sl('Erros comuns', '1) Reutilizar um generator já percorrido: ele não rebobina, e o segundo foreach não produz nada. 2) Converter com iterator_to_array() um generator enorme: isso carrega tudo na memória e anula a vantagem. 3) Usar bind para contornar o design de uma classe em vez de expor um método adequado. 4) Esquecer que arrow functions só capturam por valor: alterar a variável dentro delas não muda a de fora.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem de um generator ao ler um arquivo enorme?', 'c', [
          'Carrega o arquivo inteiro de uma vez para acelerar o acesso por índice depois',
          'Permite percorrer o arquivo várias vezes sem reabrir, voltando ao início quando quiser',
          'Produz uma linha por vez, mantendo o uso de memória baixo e estável',
          'Compacta o arquivo em disco para ocupar menos espaço'
        ], 'O generator entrega um item de cada vez sob demanda. Ele não carrega tudo (isso é o oposto), não rebobina e não compacta nada.'),
        mcq('q2', 'Ao rodar foreach duas vezes sobre o mesmo objeto Generator, o que se espera?', 'b', [
          'O segundo foreach recomeça do primeiro valor, igual a um array',
          'O segundo foreach não produz itens (ou falha), pois o generator já foi consumido',
          'O segundo foreach produz os mesmos valores em ordem inversa',
          'O PHP guarda os valores em cache e entrega os itens de novo'
        ], 'Generators são de passagem única e não rebobinam. Um array pode ser percorrido várias vezes, mas o generator não.'),
        mcq('q3', 'Para que um objeto funcione em foreach, qual interface implementar do jeito mais simples?', 'd', [
          'Countable, devolvendo o total de itens no método count(), para o foreach saber quando parar',
          'ArrayAccess, com offsetGet e offsetSet, pois o foreach lê o objeto como se fosse um array',
          'Stringable, com o método __toString(), pois o foreach converte o objeto em texto antes de percorrer',
          'IteratorAggregate, devolvendo um iterador em getIterator()'
        ], 'IteratorAggregate existe para tornar o objeto iterável. Countable só habilita count(), ArrayAccess a sintaxe de colchetes e Stringable a conversão para texto.'),
        fill('q4', 'Complete a palavra-chave que faz a função entregar um valor e pausar até o próximo pedido do foreach.', `function numeros(int $n): Generator {
    for ($i = 1; $i <= $n; $i++) { ___ $i; }
}`, ['yield'], 'yield produz o valor e suspende a função, tornando-a um generator.'),
        mcq('q5', 'Para que $lista[] = "x" funcione em um objeto, o que é necessário?', 'a', [
          'Implementar ArrayAccess e tratar offset nulo em offsetSet',
          'Implementar Countable, pois count() permite adicionar elementos ao final do objeto',
          'Declarar a propriedade interna como readonly para que o PHP aceite novas posições',
          'Usar um generator no método getIterator, que cria as posições novas sob demanda'
        ], 'A sintaxe $obj[] = valor chama offsetSet com offset nulo, definido por ArrayAccess. Countable, readonly e generators não habilitam isso.'),
        mcq('q6', 'Qual é o efeito de usar iterator_to_array() em um generator que produz milhões de linhas?', 'd', [
          'O arquivo é lido mais devagar, mas a memória permanece baixa',
          'Os itens são gravados em disco automaticamente',
          'O generator passa a poder ser reiniciado sem custo',
          'Todos os itens vão para a memória, perdendo a vantagem do generator'
        ], 'iterator_to_array acumula tudo em um array, derrubando a economia. Ele não grava em disco nem muda a natureza do generator.'),
        mcq('q7', 'Para que serve Closure::bind(fn, objeto, Classe::class)?', 'c', [
          'Executar a closure em um processo separado, com uma cópia isolada do objeto',
          'Congelar as variáveis capturadas por use, tornando-as somente leitura dentro da closure',
          'Criar uma closure ligada a outro objeto e escopo, podendo acessar membros privados',
          'Converter a closure em um método público da classe, disponível para qualquer instância'
        ], 'bind devolve uma nova closure com outro $this e escopo. Não congela variáveis, não altera a classe nem executa em paralelo.'),
        fill('q8', 'Complete o tipo de parâmetro que aceita tanto um array quanto um generator.', `function soma(___ $itens): int {
    $t = 0; foreach ($itens as $v) { $t += $v; } return $t;
}`, ['iterable'], 'iterable aceita arrays e objetos Traversable, incluindo generators.')
      ]
    },
    {
      id: 'phi-08-excecoes-e-estrategia-de-erros',
      title: 'Exceções e estratégia de erros',
      goal: 'Criar uma hierarquia de exceções de domínio, decidir entre lançar e retornar resultado, tratar exceções com transações e separar mensagem ao usuário de detalhe de log.',
      xp: 20,
      intro: {
        slides: [
          sl('Hierarquia de exceções de domínio', 'Você já usa try/catch. No design maior, crie suas próprias exceções com significado de negócio: class DominioException extends RuntimeException {} e, abaixo, SaldoInsuficiente, PedidoNaoEncontrado. Vantagens: o catch pode tratar uma família inteira (catch DominioException) ou um caso específico, e o nome diz o que houve. Guarde dados úteis em propriedades (readonly). Erro comum: lançar sempre Exception genérica e distinguir pela mensagem de texto, o que é frágil.'),
          sl('Lançar ou retornar resultado?', 'Exceção é para o INESPERADO ou para quebra de uma regra que o chamador não consegue evitar sozinho (banco caiu, saldo insuficiente). Para casos ESPERADOS e comuns, como "não achei esse registro", retornar null, um valor vazio ou um objeto de resultado costuma ser mais claro e mais barato. Regra prática: se o chamador normalmente verifica o caso, não use exceção; se ignorar o problema deixaria o sistema em estado inconsistente, use.'),
          sl('Exceções e transações', 'Se uma operação faz várias alterações no banco que devem acontecer juntas, use transação: beginTransaction(), as alterações, commit(). Se algo falhar no meio, o catch chama rollBack() para desfazer tudo, e então relança (ou traduz em uma exceção de domínio). Sem o rollback, a base fica com metade da operação gravada. No exemplo, o CHECK do banco recusa saldo negativo, o PDO lança exceção e a transferência é desfeita por inteiro.'),
          sl('Mensagem ao usuário x log', 'A mensagem exibida ao usuário deve ser curta e genérica ("Não foi possível concluir. Tente novamente."), sem nome de tabela, caminho de arquivo, SQL ou stack trace; isso ajuda atacantes. O DETALHE técnico vai para o log do servidor, com um identificador do erro para correlação, e sem dados pessoais (nada de senhas, e-mails completos ou documentos). Em produção, display_errors fica desligado. Um handler global (set_exception_handler) é a rede de segurança final para o que ninguém capturou.'),
          sl('Exemplo executado', 'Transferência com transação, exceção de domínio, retorno nulo para caso esperado e handler global. Repare que o detalhe interno da última exceção não aparece para o usuário.', `<?php
declare(strict_types=1);

class DominioException extends RuntimeException {}
final class SaldoInsuficiente extends DominioException {
    public function __construct(public readonly int $falta) { parent::__construct('Saldo insuficiente'); }
}

$pdo = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->exec('CREATE TABLE contas (id INTEGER PRIMARY KEY, saldo INTEGER NOT NULL CHECK (saldo >= 0))');
$pdo->exec('INSERT INTO contas VALUES (1, 1000), (2, 0)');

function transferir(PDO $pdo, int $de, int $para, int $valor): void {
    $pdo->beginTransaction();
    try {
        $u = $pdo->prepare('UPDATE contas SET saldo = saldo - ? WHERE id = ?'); $u->execute([$valor, $de]);
        $u = $pdo->prepare('UPDATE contas SET saldo = saldo + ? WHERE id = ?'); $u->execute([$valor, $para]);
        $pdo->commit();
    } catch (PDOException $e) {
        $pdo->rollBack();
        throw new SaldoInsuficiente($valor);   // traduz erro técnico em erro de domínio
    }
}
$saldos = fn() => implode(',', $pdo->query('SELECT saldo FROM contas ORDER BY id')->fetchAll(PDO::FETCH_COLUMN));

transferir($pdo, 1, 2, 300);  echo $saldos(), "\\n";
try { transferir($pdo, 1, 2, 5000); } catch (SaldoInsuficiente $e) { echo $e->getMessage(), ' (valor ', $e->falta, ")\\n"; }
echo $saldos(), "\\n";

// Caso esperado: devolve null em vez de lançar exceção
function acharConta(array $contas, int $id): ?array { return $contas[$id] ?? null; }
var_dump(acharConta([1 => ['id' => 1]], 9));

// Handler global: o usuário vê mensagem genérica; o log leva o detalhe
set_exception_handler(function (Throwable $e): void {
    echo '[log] ', get_class($e), "\\n";
    echo "Erro inesperado. Tente novamente.\\n";
});
throw new LogicException('detalhe interno que o usuário não deve ver');

// Saída real (PHP 8.2):
// 700,300
// Saldo insuficiente (valor 5000)
// 700,300
// NULL
// [log] LogicException
// Erro inesperado. Tente novamente.`),
          sl('Boas práticas finais', 'Capture exceções no nível que sabe o que fazer com elas; não engula (catch vazio esconde bugs). Não use exceções para controle de fluxo normal. Preserve a causa original ao traduzir: new RuntimeException($msg, 0, $e), em que o terceiro argumento é a exceção anterior (previous). Use finally para liberar recursos. E teste os caminhos de erro, não só o caminho feliz.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é a vantagem de criar SaldoInsuficiente e PedidoNaoEncontrado em vez de lançar sempre Exception com mensagens diferentes?', 'a', [
          'Permite capturar por tipo (caso específico ou família) sem comparar texto',
          'Elimina a necessidade de try/catch em todo o sistema, pois as exceções passam a ser tratadas sozinhas',
          'Faz o PHP executar o código do catch mais rápido, porque o tipo da exceção evita comparações',
          'Impede que a exceção chegue ao handler global, que deixa de ser necessário no projeto'
        ], 'Tipos específicos permitem catch seletivo. Os demais efeitos não existem: o try/catch continua necessário e a velocidade e o handler global não mudam.'),
        mcq('q2', 'Uma busca por e-mail de usuário não encontrou registro, situação comum no login. Qual tratamento é mais indicado?', 'b', [
          'Lançar uma exceção e encerrar o script, já que o registro não foi encontrado pela busca',
          'Retornar null (ou um resultado vazio) e deixar o chamador decidir',
          'Registrar o e-mail e a senha digitada no log para facilitar a investigação depois',
          'Criar o usuário automaticamente com os dados informados para evitar nova tentativa'
        ], 'Caso esperado e frequente pede retorno simples. Exceção encerra o fluxo sem necessidade, e registrar senha ou criar conta sozinho são erros graves.'),
        mcq('q3', 'Duas atualizações de saldo devem acontecer juntas. A segunda falha. O que o catch deve fazer antes de relançar?', 'a', [
          'Chamar rollBack() para desfazer a primeira atualização',
          'Chamar commit() para gravar a primeira atualização que deu certo e informar o erro depois',
          'Apagar a tabela inteira e recriá-la para garantir que o saldo volte ao valor inicial',
          'Ignorar o erro e continuar a execução, já que o banco resolve a inconsistência sozinho'
        ], 'Rollback desfaz tudo da transação. Commit gravaria metade da operação, apagar a tabela é desproporcional e ignorar mascara o problema.'),
        fill('q4', 'Complete o método do PDO que desfaz as alterações da transação em andamento.', `} catch (PDOException $e) {
    $pdo->___();
    throw new SaldoInsuficiente($valor);
}`, ['rollBack', 'rollback'], 'rollBack() desfaz as alterações pendentes da transação.'),
        mcq('q5', 'Qual mensagem é adequada para mostrar ao usuário após uma exceção inesperada em produção?', 'c', [
          'SQLSTATE[23000]: violação de restrição na tabela contas',
          'Exception em /var/www/app/src/Conta.php linha 42',
          'Erro inesperado. Tente novamente em instantes.',
          'A senha informada para o banco está incorreta'
        ], 'A mensagem pública deve ser genérica. Nome de tabela, caminho de arquivo ou detalhes de credenciais ajudam atacantes e pertencem ao log.'),
        mcq('q6', 'O que NÃO deve ser gravado no log ao registrar um erro?', 'd', [
          'O tipo da exceção lançada, como PDOException ou SaldoInsuficiente, para facilitar a análise',
          'Um identificador de correlação que ligue a mensagem do usuário à entrada do log',
          'O nome do método e da classe onde o erro foi detectado pela aplicação',
          'Senhas, tokens e dados pessoais completos do usuário'
        ], 'Logs não devem guardar credenciais nem dados pessoais (minimização e LGPD). Tipo, id de correlação e local técnico são úteis.'),
        mcq('q7', 'Para que serve set_exception_handler?', 'b', [
          'Impedir que qualquer exceção seja lançada pelo código, tornando o try/catch desnecessário',
          'Tratar exceções que não foram capturadas por nenhum catch, como rede de segurança final',
          'Substituir o uso de try/catch em todo o código, centralizando o tratamento em um só lugar',
          'Converter exceções em avisos silenciosos, para o usuário não perceber que houve falha'
        ], 'É o último recurso para o que escapou. Não impede lançamentos, não substitui catch e não deve silenciar problemas.'),
        fill('q8', 'Complete o nome da classe base nativa que usamos para criar DominioException (erro que só aparece em tempo de execução).', `class DominioException extends ___ {}`, ['RuntimeException'], 'RuntimeException é a base apropriada para erros detectados em execução; é o que o exemplo usa.')
      ]
    },
    {
      id: 'phi-09-regex-e-processamento-de-texto',
      title: 'Regex e processamento de texto',
      goal: 'Usar preg_match e preg_replace_callback, grupos nomeados, modificador Unicode /u e funções mb_*, diferenciar validar de extrair e entender o risco de ReDoS.',
      xp: 20,
      intro: {
        slides: [
          sl('Regex em PHP: preg_*', 'Expressão regular (regex) é um padrão que descreve textos. Em PHP usa-se a biblioteca PCRE com funções preg_*, e o padrão vai entre delimitadores: /\\d+/. preg_match($padrao, $texto, $m) procura a primeira ocorrência e devolve 1 (achou), 0 (não achou) ou false (erro); $m recebe o que foi capturado. preg_match_all acha todas. preg_replace troca; preg_replace_callback troca usando uma função que calcula o substituto.'),
          sl('Grupos e grupos nomeados', 'Parênteses criam GRUPOS de captura: (\\d{4})-(\\d{2}) captura ano e mês em $m[1] e $m[2]. Com nome, fica legível: (?<ano>\\d{4}) vira $m[\'ano\']. Âncoras: ^ início e $ fim do texto. Quantificadores: + (um ou mais), * (zero ou mais), ? (opcional), {3} (exatamente três). Classes: \\d dígito, \\w letra/dígito/sublinhado, \\s espaço, . qualquer caractere. Para texto com acentos, \\w pode não cobrir o que você espera sem /u.'),
          sl('Validar x extrair; Unicode', 'VALIDAR é checar que o texto INTEIRO obedece ao padrão: use âncoras ^ e $ (/^\\d{3}$/ aceita "123" e recusa "x123y"). EXTRAIR é achar uma parte dentro do texto: sem âncoras. Unicode: PHP trabalha com BYTES; "ação" tem 6 bytes (strlen) e 4 caracteres (mb_strlen). Use o modificador /u para o regex entender UTF-8 (\\p{L} casa qualquer letra) e use mb_strlen, mb_substr e mb_strtoupper em vez das versões sem mb_ para texto com acentos.'),
          sl('Executando', 'Este código executa grupos nomeados, preg_replace_callback, validar x extrair, funções mb_* e o caso de ReDoS controlado, descrito no slide seguinte.', `<?php
declare(strict_types=1);

preg_match('/(?<ano>\\d{4})-(?<mes>\\d{2})-(?<dia>\\d{2})/', 'Pedido de 2030-05-17.', $m);
echo $m['ano'], '/', $m['mes'], '/', $m['dia'], "\\n";

echo preg_replace_callback('/\\d+/', fn($x) => (string)((int)$x[0] * 2), 'a1 b22 c3'), "\\n";

// validar (com âncoras) x extrair (sem âncoras)
var_dump(preg_match('/^\\d{3}$/', '123'), preg_match('/^\\d{3}$/', 'x123y'), preg_match('/\\d{3}/', 'x123y'));

// Unicode
$s = 'ação';
echo strlen($s), ' ', mb_strlen($s), ' ', mb_strtoupper($s), ' ', preg_match('/^\\p{L}+$/u', $s), "\\n";

// ReDoS: quantificadores aninhados geram muitas combinações numa entrada que falha
ini_set('pcre.jit', '0');
$entrada = str_repeat('a', 30) . '!';
$r = @preg_match('/^(a+)+$/', $entrada);
var_dump($r, preg_last_error() === PREG_BACKTRACK_LIMIT_ERROR);
// Correção: sem aninhamento, falha na hora
var_dump(preg_match('/^a+$/', $entrada), preg_last_error_msg());

// Saída real (PHP 8.2):
// 2030/05/17
// a2 b44 c6
// int(1)
// int(0)
// int(1)
// 6 4 AÇÃO 1
// bool(false)
// bool(true)
// int(0)
// string(8) "No error"`),
          sl('ReDoS: regex que trava', 'ReDoS é quando um regex mal escrito leva tempo explosivo para entradas que falham. Causa clássica: quantificadores aninhados como (a+)+. Numa entrada curta de 30 letras "a" seguidas de "!", o motor testa um número gigantesco de combinações e, no exemplo, estoura o limite de retrocesso: preg_match devolve false (erro PREG_BACKTRACK_LIMIT_ERROR). Em produção, isso pode travar o servidor com entrada de usuário. A correção é reescrever sem aninhamento: ^a+$ falha na hora. Dica: evite grupos repetidos com quantificadores que se sobrepõem e limite o tamanho da entrada antes de aplicar regex.'),
          sl('Boas práticas', 'Verifique o retorno: false significa erro (use preg_last_error_msg()), não "não achou". Prefira funções simples (str_contains, str_starts_with, explode) quando bastam. Para validar e-mail, use filter_var($v, FILTER_VALIDATE_EMAIL) em vez de inventar regex. Nunca monte um regex concatenando entrada do usuário sem preg_quote(). Comente regex complexo e teste com casos que devem falhar.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é o retorno de preg_match quando o texto não contém o padrão?', 'b', [
          'false',
          '0',
          'null',
          '-1'
        ], 'preg_match devolve 1 quando acha, 0 quando não acha e false apenas em caso de erro. Não devolve null nem -1.'),
        mcq('q2', 'Qual regex valida que o texto inteiro tem exatamente três dígitos?', 'd', [
          '/\\d{3}/',
          '/\\d{3,}/',
          '/(\\d)+/',
          '/^\\d{3}$/'
        ], 'As âncoras ^ e $ garantem que o texto inteiro seja os três dígitos. As outras formas apenas encontram dígitos dentro de qualquer texto e aceitariam "x123y".'),
        mcq('q3', 'Como acessar o ano usando o grupo nomeado (?<ano>\\d{4}) após preg_match?', 'c', [
          '$m->ano',
          '$ano',
          '$m[\'ano\']',
          'ano($m)'
        ], 'Grupos nomeados aparecem como chave do array de captura. Não são propriedades de objeto nem criam variável.'),
        fill('q4', 'Complete o modificador do regex que faz o padrão interpretar o texto como UTF-8.', `preg_match('/^\\p{L}+$/___', 'ação');`, ['u'], 'O modificador /u ativa o modo UTF-8, necessário para \\p{L} e texto com acentos.'),
        mcq('q5', 'strlen("ação") retorna 6 e mb_strlen("ação") retorna 4. Por quê?', 'a', [
          'strlen conta bytes e mb_strlen conta caracteres UTF-8',
          'strlen conta as letras sem acento, enquanto mb_strlen conta também as letras acentuadas',
          'mb_strlen ignora as vogais acentuadas, e por isso o resultado fica menor que o de strlen',
          'O valor depende do navegador do usuário, que decide como interpretar cada caractere'
        ], 'Em UTF-8 caracteres acentuados ocupam mais de um byte. strlen conta bytes; as funções mb_ contam caracteres.'),
        mcq('q6', 'O padrão /^(a+)+$/ aplicado a muitos "a" seguidos de "!" ilustra qual problema?', 'a', [
          'ReDoS, por quantificadores aninhados e retrocesso explosivo',
          'Erro de sintaxe do padrão, pois parênteses aninhados com mais não são permitidos',
          'Falha de codificação UTF-8, causada pelo caractere de exclamação na entrada',
          'Estouro de inteiro, pois o contador de repetições passa do limite do PHP'
        ], 'Quantificadores aninhados geram um número enorme de combinações em entradas que falham. Não é erro de sintaxe, codificação nem inteiro.'),
        mcq('q7', 'Como corrigir o padrão perigoso mantendo a mesma ideia de "só letras a"?', 'd', [
          'Adicionar mais parênteses ao redor do grupo',
          'Aumentar o limite de retrocesso do PHP',
          'Remover as âncoras do padrão',
          'Reescrever como /^a+$/, sem repetição aninhada'
        ], 'O padrão simples não gera combinações extras. Mais parênteses ou aumentar o limite não resolvem a causa; remover âncoras muda o significado.'),
        fill('q8', 'Complete a função que escapa texto do usuário antes de inseri-lo em um regex.', `$padrao = '/' . ___($entrada, '/') . '/';`, ['preg_quote'], 'preg_quote escapa caracteres especiais, evitando que a entrada altere o significado do padrão.')
      ]
    },
    {
      id: 'phi-10-colecoes-value-objects-e-imutabilidade',
      title: 'Value objects, coleções e imutabilidade',
      goal: 'Modelar valores como value objects imutáveis, comparar por valor, usar DTOs e coleções tipadas e representar dinheiro com inteiros.',
      xp: 20,
      intro: {
        slides: [
          sl('Value object: um valor com regras', 'Um value object representa um VALOR do domínio (dinheiro, e-mail, CPF, período) e não uma identidade. Dois objetos Dinheiro de 10,10 BRL são "a mesma coisa" mesmo sendo instâncias diferentes. Ele valida na criação (não existe e-mail inválido na memória), é imutável e traz o comportamento do valor (somar, formatar). Isso tira validação espalhada pelo sistema e elimina o "primitive obsession" (usar string e int para tudo).'),
          sl('Imutabilidade e withers', 'Objeto imutável não muda depois de criado: propriedades readonly e métodos que devolvem uma CÓPIA. Os "withers" (comNome, withStatus) criam um novo objeto com a mudança, mantendo o original: $v = $u->comNome(\'Bia\'). Vantagens: sem efeitos colaterais surpresa, seguro para compartilhar, mais simples de raciocinar e de testar. Custo: criar objetos novos, irrelevante na maioria dos casos.'),
          sl('Igualdade: == x ===', 'Entre objetos, === só é verdadeiro se for A MESMA instância; dois objetos distintos com os mesmos dados dão false. O operador == compara classe e propriedades (iguais em valor), mas é frouxo com tipos. A forma mais clara é um método igual(self $o) que compara os campos relevantes. No exemplo, $a == outroDinheiroComMesmoValor dá true e $a === outro dá false.'),
          sl('DTOs e coleções tipadas', 'DTO (Data Transfer Object) é um objeto simples só para carregar dados entre camadas (entrada de uma API, resultado de consulta), geralmente com propriedades readonly públicas e sem regra de negócio. Coleção tipada: uma classe que só aceita itens de um tipo; um construtor variádico (int ...$v) faz o PHP recusar o tipo errado com TypeError, e a classe pode implementar Countable e IteratorAggregate (lição anterior).'),
          sl('Dinheiro em inteiros', 'Floats têm erro de representação binária: 0.1 + 0.2 não é igual a 0.3 em PHP. Por isso, NUNCA use float para dinheiro. Guarde centavos em int (10,10 vira 1010) e a moeda ao lado; formate só na saída. Para taxas e cálculos de precisão arbitrária existem bcmath ou bibliotecas de dinheiro. Arredondamentos (como dividir R$ 10,00 em 3 partes) exigem uma regra explícita sobre onde vão os centavos restantes.'),
          sl('Exemplo executado', 'Value object Dinheiro com construtor privado e fábrica que valida, soma sem mexer nos originais, igualdade, wither, e coleção que recusa tipo errado.', `<?php
declare(strict_types=1);

final class Dinheiro {
    private function __construct(public readonly int $centavos, public readonly string $moeda) {}
    public static function deReais(string $valor, string $moeda = 'BRL'): self {
        if (!preg_match('/^\\d+(\\.\\d{1,2})?$/', $valor)) { throw new InvalidArgumentException('valor inválido'); }
        [$r, $c] = array_pad(explode('.', $valor), 2, '0');
        return new self((int)$r * 100 + (int)str_pad($c, 2, '0'), $moeda);
    }
    public function somar(self $o): self {
        if ($o->moeda !== $this->moeda) { throw new InvalidArgumentException('moedas diferentes'); }
        return new self($this->centavos + $o->centavos, $this->moeda);
    }
    public function igual(self $o): bool { return $this->centavos === $o->centavos && $this->moeda === $o->moeda; }
    public function __toString(): string { return sprintf('%s %d,%02d', $this->moeda, intdiv($this->centavos, 100), $this->centavos % 100); }
}
$a = Dinheiro::deReais('10.10'); $b = Dinheiro::deReais('0.20');
echo $a->somar($b), "\\n";
var_dump($a == Dinheiro::deReais('10.1'), $a->igual($b), $a === Dinheiro::deReais('10.10'));
echo 0.1 + 0.2 == 0.3 ? 'float igual' : 'float diferente', "\\n";

final class Usuario {
    public function __construct(public readonly string $nome, public readonly string $email) {}
    public function comNome(string $n): static { return new static($n, $this->email); }
}
$u = new Usuario('Ana', 'usuario@example.com'); $v = $u->comNome('Bia');
echo $u->nome, ' ', $v->nome, "\\n";

final class ListaDeInt implements Countable {
    private array $v;
    public function __construct(int ...$v) { $this->v = $v; }
    public function count(): int { return count($this->v); }
}
echo count(new ListaDeInt(1, 2, 3)), "\\n";
try { new ListaDeInt(1, 'x'); } catch (TypeError $e) { echo "TypeError\\n"; }

// Saída real (PHP 8.2):
// BRL 10,30
// bool(true)
// bool(false)
// bool(false)
// float diferente
// Ana Bia
// 3
// TypeError`)
        ]
      },
      questions: [
        mcq('q1', 'O que caracteriza um value object?', 'c', [
          'Tem um id único e mantém o mesmo estado ao longo da vida',
          'É uma classe abstrata com muitas subclasses que compartilham o comportamento comum',
          'É definido pelo seu valor, é validado na criação e não muda depois',
          'Guarda uma conexão com o banco de dados e a reutiliza nas consultas feitas'
        ], 'Value objects representam valores imutáveis e validados. Ter id próprio é característica de entidades; abstração e conexão não definem o conceito.'),
        mcq('q2', 'Dado $v = $u->comNome("Bia") em um objeto imutável, o que acontece com $u?', 'b', [
          'É alterado e $v aponta para o mesmo objeto',
          'Permanece com o nome original; $v é um novo objeto',
          'É destruído pelo PHP assim que o novo objeto é criado a partir dele',
          'Gera um erro de tipo, pois o método devolve outro objeto da classe'
        ], 'Withers devolvem cópia modificada; o original fica intacto. Não há alteração no lugar, destruição ou erro.'),
        mcq('q3', 'Dois objetos Dinheiro distintos têm 1010 centavos e BRL. O que dão === e == (sem o método igual)?', 'a', [
          '=== dá false (instâncias diferentes) e == dá true (mesmas propriedades)',
          'Ambos dão false, pois são objetos diferentes e o PHP só compara objetos pela instância',
          'Ambos dão true, pois o PHP compara o conteúdo das propriedades nos dois operadores',
          '=== dá true (mesmos valores) e == dá false (instâncias diferentes), o contrário do esperado'
        ], '=== exige a mesma instância; == compara classe e propriedades. Por clareza, prefira um método igual().'),
        fill('q4', 'Complete o tipo de dado usado para guardar o valor em centavos e evitar erro de arredondamento.', `private function __construct(public readonly ___ $centavos) {}`, ['int'], 'Centavos em int são exatos; float gera erros de representação.'),
        mcq('q5', 'Por que 0.1 + 0.2 == 0.3 é falso em PHP?', 'd', [
          'O operador + arredonda o resultado para baixo, descartando as casas decimais extras',
          'O PHP não tem suporte a números decimais e converte tudo para inteiro antes de somar',
          'O operador == só compara strings, então os números precisam ser convertidos antes',
          'Floats usam representação binária aproximada, então a soma tem pequeno erro'
        ], 'A representação binária de frações decimais é aproximada. Os outros motivos não correspondem ao comportamento real.'),
        mcq('q6', 'Uma coleção declara o construtor com int ...$v e recebe new ListaDeInt(1, "x"). O que ocorre com declare(strict_types=1)?', 'b', [
          'Aceita "x" e converte para 0',
          'TypeError, pois "x" não é int',
          'Ignora o item inválido silenciosamente',
          'Troca os itens por zero'
        ], 'O tipo declarado é verificado e a string é recusada com TypeError; o PHP não converte nem descarta em silêncio nesse modo.'),
        mcq('q7', 'Qual descreve melhor um DTO?', 'c', [
          'Objeto que acessa o banco e salva a si mesmo, concentrando persistência e regras de negócio',
          'Classe que valida e formata dinheiro, garantindo regras sobre o valor monetário',
          'Objeto simples que só transporta dados entre camadas, sem regra de negócio',
          'Serviço compartilhado do container que oferece operações para as outras camadas'
        ], 'DTOs carregam dados. Persistência, regras do valor e serviços são outros papéis.'),
        fill('q8', 'Complete a palavra-chave que impede que a propriedade seja alterada após a criação.', `public function __construct(public ___ string $nome) {}`, ['readonly'], 'readonly trava a propriedade depois da primeira atribuição.')
      ]
    },
    {
      id: 'phi-11-laravel-visao-geral',
      title: 'Laravel: visão geral',
      goal: 'Conhecer a estrutura de um projeto Laravel, o artisan, rotas, controladores, Blade, Eloquent em visão geral, o ciclo da requisição e quando escolher o framework.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é o Laravel', 'Laravel é um framework PHP "completo" (full-stack): traz roteamento, banco, validação, autenticação, filas, e-mail, testes e muito mais com convenções fortes. A ideia é produtividade: você escreve menos código de infraestrutura. Tudo desta lição é ILUSTRATIVO, NÃO EXECUTADO AQUI, pois exige Composer e o pacote do framework. Os nomes de pastas e comandos mudam de detalhe entre versões; confira a documentação da versão que usar.'),
          sl('Estrutura e artisan', 'Pastas importantes (nomes por convenção): app/ (seu código: models, controllers), routes/ (arquivos de rotas), resources/views/ (templates Blade), database/ (migrações, seeders, factories), config/ (configurações), tests/. O .env guarda configurações e segredos locais (nunca vai para o repositório). artisan é a linha de comando do framework: criar controller, rodar migrações, iniciar o servidor local, executar filas, limpar cache.', `// ilustrativo, não executado aqui
// php artisan make:controller PedidoController
// php artisan migrate
// php artisan serve`),
          sl('Rotas, controladores e Blade', 'A rota liga um verbo HTTP e um caminho a uma ação; o controlador é a classe que a trata; a view Blade é o template que gera o HTML, com sintaxe de {{ $variavel }} que ESCAPA a saída automaticamente (proteção contra XSS). Exibir sem escape exige a sintaxe especial, que só se usa com conteúdo realmente confiável.', `// ilustrativo, não executado aqui
// routes/web.php
Route::get('/pedidos/{pedido}', [PedidoController::class, 'show']);

// app/Http/Controllers/PedidoController.php
public function show(Pedido $pedido) {
    return view('pedidos.show', ['pedido' => $pedido]);
}`),
          sl('Eloquent em uma frase', 'Eloquent é o ORM (mapeador objeto-relacional) do Laravel: cada tabela tem uma classe Model, e você lê e grava linhas como objetos (Pedido::find(1), $pedido->save()). A próxima lição aprofunda. Também existe o Query Builder, que monta SQL com métodos e já usa consultas parametrizadas.'),
          sl('Ciclo de uma requisição', 'A requisição chega ao arquivo de entrada (public/index.php), o framework inicia o container de DI, passa pelos middlewares globais e da rota, o roteador encontra o controlador, que usa models e serviços e devolve uma resposta; a resposta volta pelos middlewares e é enviada ao navegador. É a mesma ideia de pipeline que você viu com PSR-15, com o container de injeção cuidando das dependências.'),
          sl('Quando escolher (e quando não)', 'Laravel brilha em aplicações web e APIs com banco, usuários e muitas funcionalidades prontas, e em equipes que valorizam convenção e produtividade. Pode ser mais do que o necessário para um script simples ou um microserviço mínimo, onde um micro-framework basta. Escolha considerando a equipe, o prazo e a manutenção, e atualize o framework regularmente por segurança.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é o papel do arquivo .env em um projeto Laravel?', 'd', [
          'Definir as rotas da aplicação, ligando verbos e caminhos HTTP aos controladores',
          'Conter os templates Blade usados para gerar o HTML das páginas do sistema',
          'Armazenar o código das migrações que criam e alteram as tabelas do banco',
          'Guardar configurações e segredos locais que não devem ir para o repositório'
        ], 'O .env guarda configuração por ambiente e segredos, fora do controle de versão. Rotas, templates e migrações têm seus próprios locais.'),
        mcq('q2', 'Para que serve o artisan?', 'b', [
          'Compilar o código PHP do projeto para um binário que roda sem o interpretador instalado',
          'Executar tarefas do framework pela linha de comando, como criar classes e rodar migrações',
          'Renderizar as páginas no navegador do usuário, no lugar do servidor web da aplicação',
          'Gerenciar o servidor web de produção, reiniciando processos e distribuindo a carga entre eles'
        ], 'artisan é a CLI do Laravel. Não compila PHP, não renderiza páginas e não administra o servidor de produção.'),
        mcq('q3', 'Qual é o comportamento padrão de {{ $nome }} em um template Blade?', 'c', [
          'Exibe o valor cru, exatamente como veio',
          'Executa o conteúdo como PHP',
          'Escapa a saída, protegendo contra XSS',
          'Remove todo o HTML sem aviso'
        ], 'A sintaxe de chaves duplas escapa caracteres especiais. Saída sem escape exige sintaxe própria e só é para conteúdo confiável.'),
        fill('q4', 'Complete o nome do ORM (mapeador objeto-relacional) que acompanha o Laravel.', `// Pedido::find(1) usa o ORM ___ do Laravel`, ['Eloquent'], 'Eloquent é o ORM do Laravel: cada tabela tem um Model.'),
        mcq('q5', 'Em qual ordem simplificada uma requisição passa pelo framework?', 'a', [
          'Entrada, middlewares, roteador, controlador, resposta de volta pelos middlewares',
          'Controlador, roteador, banco de dados e só então o navegador recebe algum resultado',
          'Banco de dados, controlador, rota e middleware, nessa ordem, antes de chegar ao servidor',
          'Template, rota, controlador e servidor, e a requisição do navegador só vem no fim'
        ], 'A requisição entra, passa por middlewares, é roteada ao controlador, e a resposta volta. As outras sequências não refletem o ciclo.'),
        mcq('q6', 'Em qual situação o Laravel pode ser mais do que o necessário?', 'd', [
          'Em um sistema com usuários, banco e dezenas de telas',
          'Em uma API com autenticação, filas e dezenas de recursos relacionados entre si',
          'Em uma equipe grande que quer convenções fortes e muitos recursos prontos',
          'Em um script ou microserviço muito pequeno e específico'
        ], 'Para algo mínimo, um micro-framework é mais leve. Os demais cenários são onde o framework completo ajuda.'),
        mcq('q7', 'Qual afirmação sobre a rota está correta?', 'a', [
          'Liga um verbo e um caminho HTTP a uma ação, como um método do controlador',
          'Define a estrutura das tabelas do banco e as relações entre elas no momento do deploy',
          'Gera o HTML final da página com os dados que o controlador recebeu da requisição',
          'Armazena o token do usuário autenticado para ser usado nas próximas requisições'
        ], 'Rotas despacham requisições para ações. Tabelas, HTML e tokens ficam em outras partes.'),
        fill('q8', 'Complete o nome da pasta, por convenção, que guarda os templates Blade.', `// resources/___/pedidos/show.blade.php`, ['views'], 'Os templates ficam em resources/views por convenção.')
      ]
    },
    {
      id: 'phi-12-laravel-eloquent-em-profundidade',
      title: 'Laravel: Eloquent em profundidade',
      goal: 'Entender models, relacionamentos, escopos, mass assignment seguro, eager loading contra N+1, migrations, factories e transações no Laravel.',
      xp: 20,
      intro: {
        slides: [
          sl('Models e relacionamentos', 'Cada tabela tem um Model (Pedido para a tabela pedidos). Relacionamentos são métodos: um Autor TEM MUITOS Livros (hasMany), e um Livro PERTENCE A um Autor (belongsTo); também há belongsToMany para muitos-para-muitos. Acesso: $autor->livros devolve a coleção. Tudo ilustrativo, não executado aqui; confira a documentação da versão.', `// ilustrativo, não executado aqui
class Autor extends Model {
    public function livros() { return $this->hasMany(Livro::class); }
}
class Livro extends Model {
    public function autor() { return $this->belongsTo(Autor::class); }
}`),
          sl('Escopos', 'Escopo local é um método reutilizável que adiciona filtros à consulta, para não repetir condições: scopeAtivos aplica where ativo = 1 e você chama Usuario::ativos()->get(). Mantém a regra num só lugar e deixa o código legível.'),
          sl('Mass assignment: $fillable', 'Mass assignment é criar ou atualizar um model com um array de uma vez: Usuario::create($request->all()). O RISCO: se o array vier do usuário, ele pode enviar campos que você não previu (como is_admin = true) e promover a si mesmo. Defesa: declare em $fillable APENAS os campos permitidos, e prefira $request->validated() ou campos explícitos em vez de all().', `// ilustrativo, não executado aqui
// Vulnerável: aceita qualquer campo enviado
Usuario::create($request->all());

// Corrigido: lista de permissão + dados validados
class Usuario extends Model { protected $fillable = ['nome', 'email']; }
Usuario::create($request->validated());`),
          sl('Eager loading e o problema N+1', 'N+1: listar 100 pedidos e, para cada um, acessar $pedido->cliente executa 1 consulta + 100 consultas. Em Eloquent, relacionamentos carregam sob demanda (lazy loading). A solução é eager loading com with(): Pedido::with(\'cliente\')->get() faz apenas 2 consultas. Na lição de bancos avançados você vai contar as consultas de verdade com PDO.', `// ilustrativo, não executado aqui
$pedidos = Pedido::with('cliente')->get();   // 2 consultas, não 101`),
          sl('Migrations, factories e transações', 'Migration é um arquivo versionado que cria ou altera tabelas (veremos o conceito executado na lição de migrations). Factory gera dados FICTÍCIOS de teste (nomes, e-mails de exemplo) e seeders populam o banco de desenvolvimento; nunca use dados reais de pessoas. Transação: DB::transaction(function () { ... }) executa um bloco como unidade: se lançar exceção, desfaz tudo (como a lição de exceções).', `// ilustrativo, não executado aqui
DB::transaction(function () use ($de, $para, $valor) {
    $de->decrement('saldo', $valor);
    $para->increment('saldo', $valor);
});`),
          sl('Cuidados práticos', 'Defina $fillable (ou $guarded) em todo model. Use with() em listagens. Não exponha o model direto como JSON se tiver campos sensíveis (use $hidden ou recursos de API). Evite regras de negócio dentro de models gigantes; extraia serviços. Para consultas muito específicas ou pesadas, o SQL escrito à mão, sempre parametrizado, ainda é uma opção válida.')
        ]
      },
      questions: [
        mcq('q1', 'Um Autor tem vários Livros. Qual método de relacionamento é declarado no model Autor?', 'c', [
          'belongsTo',
          'hasOne com limite',
          'hasMany',
          'belongsToMany com tabela de pedidos'
        ], 'Autor tem muitos livros: hasMany. belongsTo é o lado do Livro; belongsToMany é para muitos-para-muitos.'),
        mcq('q2', 'Usuario::create($request->all()) é arriscado quando o model não restringe campos. Por quê?', 'b', [
          'O create é lento para arrays grandes, o que prejudica o tempo de resposta da página',
          'O usuário pode enviar campos extras, como is_admin, e gravá-los',
          'O all() embaralha a ordem dos campos e pode gravar valores na coluna errada',
          'Só funciona com SQL escrito à mão, e o Eloquent não aceita arrays como entrada'
        ], 'Sem lista de permissão, qualquer campo enviado pode ser gravado. O risco não é de velocidade, ordem ou SQL manual.'),
        mcq('q3', 'Qual é a defesa recomendada contra mass assignment indevido?', 'a', [
          'Declarar $fillable só com os campos permitidos e usar dados validados',
          'Esconder o campo no formulário do navegador para que o usuário não consiga enviá-lo',
          'Trocar o método POST por GET, que o Laravel trata como mais seguro para criar registros',
          'Remover a validação para simplificar o código e deixar só a lista de campos aceita'
        ], 'Lista de permissão no model e dados validados controlam o que entra. Esconder campo no navegador não impede quem envia a requisição direta.'),
        fill('q4', 'Complete o método que carrega o relacionamento junto da consulta para evitar o N+1.', `$pedidos = Pedido::___('cliente')->get();`, ['with'], 'with() faz eager loading, trazendo o relacionamento em poucas consultas.'),
        mcq('q5', 'Ao listar 100 pedidos e acessar $pedido->cliente em cada um sem eager loading, quantas consultas ocorrem aproximadamente?', 'd', [
          '1, pois o Eloquent junta tudo sozinho',
          '2, uma para pedidos e outra para clientes',
          '100, sem a consulta da lista',
          '101: uma da lista mais uma por pedido'
        ], 'É o N+1 clássico: 1 consulta da lista mais N consultas de clientes. Com with() seriam 2.'),
        mcq('q6', 'Para que serve uma factory em testes e desenvolvimento?', 'b', [
          'Importar clientes reais para testar',
          'Gerar dados fictícios para popular o banco',
          'Compilar as migrations',
          'Criptografar as senhas dos usuários reais'
        ], 'Factories criam dados de mentira. Dados reais em ambiente de teste ferem a minimização e a LGPD.'),
        mcq('q7', 'Qual é o benefício de DB::transaction em uma transferência entre contas?', 'c', [
          'As duas alterações ficam mais rápidas, pois o banco as executa em paralelo',
          'O saldo é protegido contra qualquer erro de digitação',
          'Se algo lançar exceção, todas as alterações do bloco são desfeitas',
          'A conexão com o banco é fechada em definitivo depois que o bloco termina'
        ], 'A transação garante tudo ou nada. Não acelera, não valida entrada e não fecha a conexão.'),
        fill('q8', 'Complete o nome do recurso que define filtros reutilizáveis do model, chamado de escopo local (em inglês, "scope").', `// public function ___Ativos() { return $this->where('ativo', 1); } // prefixo do escopo`, ['scope'], 'O prefixo scope no nome do método define um escopo local, usado como Usuario::ativos().')
      ]
    },
    {
      id: 'phi-13-laravel-validacao-e-form-requests',
      title: 'Laravel: validação e Form Requests',
      goal: 'Escrever regras de validação, usar Form Requests com autorização, personalizar mensagens e validar arrays e arquivos sem confiar na entrada.',
      xp: 20,
      intro: {
        slides: [
          sl('Nunca confie na entrada', 'Todo dado que vem do cliente (formulário, JSON, cabeçalho, arquivo) pode estar errado ou malicioso. Validar é checar tipo, tamanho, formato e valores permitidos NO SERVIDOR; validação só no navegador é conveniência e não segurança. O Laravel traz um sistema de validação por regras, ilustrado aqui sem execução; a ideia (lista de permissão de campos e formatos) vale em qualquer PHP, como você viu com filter_var.'),
          sl('Regras de validação', 'Cada campo recebe uma lista de regras: required (obrigatório), string, email, min:8, max:255, integer, in:a,b,c (valor permitido), unique:usuarios,email (não pode existir no banco), confirmed (campo e campo_confirmation iguais). Se falhar, o framework devolve os erros (em formulários, volta à página; em API, responde 422 com a lista de erros). Use validated() para obter somente os dados que passaram pelas regras.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
$dados = $request->validate([
    'nome'  => ['required', 'string', 'max:100'],
    'email' => ['required', 'email', 'unique:usuarios,email'],
    'tipo'  => ['required', 'in:cliente,parceiro'],
]);`),
          sl('Form Requests e autorização', 'Form Request é uma classe própria para uma requisição, com dois métodos: authorize() (esta pessoa PODE fazer isto?) e rules() (o que é válido?). Tira a validação do controlador e deixa-o enxuto. Ao receber a classe como parâmetro do método do controlador, o framework executa authorize e rules antes de entrar no método; se falhar, responde 403 (sem permissão) ou 422 (dados inválidos). Erro comum: devolver true em authorize() para "ir mais rápido", deixando a ação sem checagem de permissão.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
class AtualizarPedidoRequest extends FormRequest {
    public function authorize(): bool {
        return $this->user()->can('update', $this->route('pedido'));
    }
    public function rules(): array {
        return ['quantidade' => ['required', 'integer', 'min:1', 'max:100']];
    }
}`),
          sl('Mensagens e validação de arrays', 'As mensagens de erro são personalizáveis (método messages() ou arquivos de idioma) e devem ser claras e sem vazar detalhes internos. Arrays usam notação com ponto e asterisco: itens.* valida cada elemento; itens.*.quantidade valida um campo de cada item. Sempre limite o tamanho do array (max:50 em itens), para impedir que alguém envie dez mil itens e sobrecarregue o servidor.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
'itens'              => ['required', 'array', 'max:50'],
'itens.*.produto_id' => ['required', 'integer'],
'itens.*.quantidade' => ['required', 'integer', 'min:1']`),
          sl('Validação de arquivos', 'Arquivos exigem cuidado extra: valide o TIPO pelo conteúdo e não só pela extensão (regra mimes ou mimetypes), o TAMANHO (max em quilobytes) e, para imagens, a regra image. Guarde com nome gerado pelo servidor e fora da pasta pública, como você viu no upload do iniciante. Nunca use o nome enviado pelo cliente para gravar em disco.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
'avatar' => ['required', 'file', 'image', 'mimes:jpg,png', 'max:2048']`),
          sl('Erros comuns', '1) Validar só no front-end. 2) Usar $request->all() depois de validar, em vez de validated(), gravando campos não validados. 3) Esquecer o limite de tamanho (max) em strings, arrays e arquivos. 4) Autorizar com authorize() sempre true. 5) Mensagem que revela existência de conta ("e-mail já cadastrado") em formulário sensível, o que permite enumerar usuários; avalie o risco de cada fluxo.')
        ]
      },
      questions: [
        mcq('q1', 'Por que a validação precisa acontecer no servidor mesmo que o formulário já valide no navegador?', 'd', [
          'Porque o navegador só entende HTML e não consegue executar regras de validação',
          'Porque o servidor valida mais rápido do que o navegador, reduzindo o tempo de resposta',
          'Porque validação no navegador é proibida pela lei de proteção de dados pessoais',
          'Porque a requisição pode ser enviada sem passar pelo navegador, ignorando a validação do front-end'
        ], 'Qualquer cliente pode enviar uma requisição direta ao servidor; só a validação do servidor é confiável. Os outros motivos são falsos ou irrelevantes.'),
        mcq('q2', 'Qual regra garante que o valor do campo "tipo" seja apenas cliente ou parceiro?', 'c', [
          'string|max:7',
          'required|confirmed',
          'in:cliente,parceiro',
          'unique:cliente,parceiro'
        ], 'in lista os valores permitidos. string e max não restringem o conteúdo, confirmed compara campos e unique consulta o banco.'),
        mcq('q3', 'Qual é a função do método authorize() em um Form Request?', 'a', [
          'Verificar se o usuário atual tem permissão para executar a ação',
          'Definir as regras de formato dos campos, como tamanho máximo e tipo de cada valor',
          'Gravar os dados validados no banco de dados e devolver o objeto criado ao controlador',
          'Gerar o token CSRF e inseri-lo nos formulários renderizados pelo Blade'
        ], 'authorize trata de permissão; rules trata de formato. Gravar e CSRF são outras responsabilidades.'),
        fill('q4', 'Complete o método que devolve apenas os dados que passaram pelas regras de validação.', `Usuario::create($request->___());`, ['validated'], 'validated() devolve somente os campos validados, evitando gravar campos extras enviados pelo cliente.'),
        mcq('q5', 'Como validar o campo quantidade de cada item do array itens?', 'b', [
          '\'itens.quantidade\' => [\'integer\', \'min:1\'], que valida o campo direto no array principal',
          '\'itens.*.quantidade\' => [\'required\', \'integer\', \'min:1\']',
          '\'itens[quantidade]\' => [\'min:1\'], usando colchetes como no HTML do formulário',
          '\'quantidade.*\' => [\'itens\'], invertendo a ordem dos nomes na notação'
        ], 'A notação com ponto e asterisco aplica a regra a cada elemento do array. As demais sintaxes não referenciam os elementos corretamente.'),
        mcq('q6', 'Por que limitar o tamanho de arrays (max:50) na validação?', 'a', [
          'Para impedir que alguém envie uma quantidade enorme de itens e sobrecarregue o servidor',
          'Porque o PHP não suporta arrays com mais de 50 posições e lançaria erro de memória',
          'Porque o banco de dados recusa gravar mais de 50 linhas em uma única requisição',
          'Porque a regra required exige que todo array declare um tamanho máximo para valer'
        ], 'Sem limite, uma requisição gigante consome processamento e memória. O PHP e o banco não têm esse limite fixo e required não o exige.'),
        mcq('q7', 'Qual é a forma correta de validar um upload de imagem?', 'd', [
          'Confiar na extensão .jpg do nome enviado, pois o navegador só deixa enviar imagens de verdade',
          'Gravar o arquivo com o nome original para facilitar a busca e a auditoria posteriores',
          'Aceitar qualquer arquivo e validar só no navegador, que já filtra o tipo escolhido',
          'Conferir tipo pelo conteúdo, limitar o tamanho e gravar com nome gerado fora da pasta pública'
        ], 'Conteúdo, tamanho e nome gerado reduzem riscos. Extensão e nome vindos do cliente são manipuláveis, e validar só no navegador não protege.'),
        fill('q8', 'Complete o código de status HTTP que uma API Laravel devolve por padrão quando a validação falha.', `// Resposta de validação inválida em API: HTTP ___`, ['422'], 'APIs respondem 422 (entidade não processável) com a lista de erros. 403 é para falta de permissão.')
      ]
    },
    {
      id: 'phi-14-laravel-autenticacao-e-sanctum',
      title: 'Laravel: autenticação e Sanctum',
      goal: 'Entender guards, sessão x token, Breeze, Fortify e Sanctum por nome, limite de tentativas de login, verificação de e-mail e redefinição segura de senha.',
      xp: 20,
      intro: {
        slides: [
          sl('Autenticar x autorizar, guards', 'Autenticar é descobrir QUEM é a pessoa; autorizar é decidir o que ela PODE fazer (lição mais adiante). No Laravel, um GUARD define como a identidade é lida em cada requisição: por sessão (cookie) em sites tradicionais, ou por token em APIs. Os providers dizem de onde vêm os usuários (normalmente o banco via Eloquent). Tudo ilustrativo, não executado aqui; confira a documentação da versão.'),
          sl('Sessão x token', 'SESSÃO: o servidor guarda o estado e o navegador envia um cookie com o id da sessão (use HttpOnly, Secure e SameSite, e proteção CSRF). Boa para sites com navegador. TOKEN: o cliente envia um token no cabeçalho Authorization em cada chamada; comum em APIs e aplicativos móveis. O Sanctum cobre os dois: autenticação de SPA por cookie e tokens de API simples. Quem precisa de OAuth2 completo usa outros pacotes (Passport) por nome.'),
          sl('Pacotes por nome', 'Breeze: kit inicial mínimo com telas de login, registro, redefinição de senha e verificação de e-mail. Fortify: backend de autenticação sem telas (você faz a interface). Sanctum: sessão para SPA e tokens de API. Jetstream: kit mais completo (equipes, 2FA). Use o que cobre a necessidade e evite reinventar o login: autenticação feita à mão é fonte de falhas.'),
          sl('Rate limiting e senhas', 'Rate limiting (limitação de taxa) restringe tentativas por tempo, por exemplo 5 tentativas de login por minuto por e-mail e IP, para frear adivinhação de senhas (força bruta). No Laravel, o limitador é configurável e os pacotes de login já o usam. Senhas são guardadas com hash lento e salt (bcrypt ou Argon2, via Hash::make), nunca em texto, como você viu com password_hash. Mensagens de login devem ser genéricas ("credenciais inválidas"), sem dizer qual parte errou.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
RateLimiter::for('login', function (Request $request) {
    return Limit::perMinute(5)->by($request->input('email') . '|' . $request->ip());
});`),
          sl('Verificação de e-mail e redefinição de senha', 'Verificação de e-mail: um link assinado e com prazo é enviado; a conta só é considerada confirmada ao clicar. Redefinição de senha: gera-se um token de uso único e curto, guardado com hash, enviado ao e-mail; ao usar, ele é invalidado e as sessões antigas devem ser encerradas. Erros comuns: token que não expira, reutilizável, previsível, ou resposta que revela se o e-mail existe. Dados do usuário (como e-mail) são pessoais: colete só o necessário (LGPD, em visão geral; não substitui orientação jurídica).'),
          sl('Checklist rápido', 'Cookies de sessão HttpOnly, Secure e SameSite; regenerar a sessão após o login; tokens com validade e possibilidade de revogação; limite de tentativas; hash lento de senha; mensagens genéricas; HTTPS sempre; segredos no .env. Para o aprofundamento em tokens JWT e OAuth veja a lição específica mais adiante neste nível e o curso de Segurança Web (OWASP).')
        ]
      },
      questions: [
        mcq('q1', 'O que um guard define no Laravel?', 'b', [
          'O estilo visual e o texto das telas de login e de registro exibidas ao usuário',
          'Como a identidade do usuário é lida em cada requisição, por sessão ou por token',
          'O nome das tabelas em que os usuários e as senhas são guardados pelo framework',
          'O algoritmo de criptografia aplicado ao banco de dados inteiro da aplicação'
        ], 'O guard determina o mecanismo de autenticação. Telas, tabelas e criptografia do banco são outros assuntos.'),
        mcq('q2', 'Qual é a diferença principal entre autenticar e autorizar?', 'c', [
          'Autenticar decide o que pode ser feito; autorizar identifica a pessoa',
          'Ambos significam verificar a senha',
          'Autenticar identifica quem é a pessoa; autorizar decide o que ela pode fazer',
          'Autorizar só existe em APIs'
        ], 'Autenticação é identidade; autorização é permissão. Não são sinônimos e valem para qualquer tipo de aplicação.'),
        mcq('q3', 'Qual é a finalidade do rate limiting no login?', 'a', [
          'Reduzir tentativas de adivinhar senhas por força bruta',
          'Criptografar a senha digitada pelo usuário antes de enviá-la ao servidor',
          'Acelerar a consulta do usuário no banco, usando um cache de tentativas recentes',
          'Evitar que o usuário esqueça a senha ao limitar quantas vezes ele pode tentar entrar'
        ], 'Limitar tentativas por tempo dificulta ataques de adivinhação. Não criptografa, não acelera consultas nem trata esquecimento.'),
        fill('q4', 'Complete o nome do pacote por nome que oferece sessão para SPA e tokens de API simples no Laravel.', `// Pacote: ___ (SPA por cookie e tokens de API)`, ['Sanctum'], 'Sanctum atende SPA por cookie e tokens de API simples.'),
        mcq('q5', 'Como deve ser o token de redefinição de senha?', 'd', [
          'Fixo por usuário, para poder reutilizar o mesmo link em várias redefinições',
          'Igual ao id do usuário, para ficar fácil de lembrar',
          'Sem prazo de validade, para que o usuário não precise ter pressa ao abrir o e-mail',
          'De uso único, com validade curta e guardado com hash'
        ], 'Tokens fortes, curtos e invalidados após o uso reduzem abuso. Fixo, previsível ou sem prazo são falhas comuns.'),
        mcq('q6', 'Qual mensagem de falha de login é mais segura?', 'c', [
          'Este e-mail não está cadastrado',
          'A senha está incorreta para este e-mail',
          'Credenciais inválidas',
          'Conta bloqueada por 3 senhas erradas na tabela users'
        ], 'Mensagem genérica não revela qual dado errou nem detalhes internos. As outras permitem enumerar contas ou expõem informação.'),
        mcq('q7', 'Qual cookie de sessão atende melhor às boas práticas?', 'b', [
          'Legível por JavaScript e sem Secure',
          'Com HttpOnly, Secure e SameSite',
          'Com validade de anos e sem SameSite',
          'Contendo o e-mail e a senha em texto'
        ], 'Esses atributos reduzem roubo e uso indevido do cookie. As demais opções ampliam riscos ou expõem credenciais.'),
        fill('q8', 'Complete o nome do kit inicial do Laravel que traz telas de login, registro e redefinição de senha.', `// Kit inicial mínimo de autenticação: ___`, ['Breeze'], 'Breeze é o kit inicial com telas prontas de autenticação.')
      ]
    },
    {
      id: 'phi-15-laravel-filas-eventos-e-jobs',
      title: 'Laravel: filas, eventos e jobs',
      goal: 'Entender filas, jobs, eventos e listeners, workers, falhas e retentativas, idempotência e o Horizon por nome.',
      xp: 20,
      intro: {
        slides: [
          sl('Por que filas', 'Algumas tarefas são lentas ou podem falhar (enviar e-mail, gerar PDF, chamar API externa). Fazê-las dentro da requisição deixa o usuário esperando. Uma FILA guarda a tarefa para um processo em segundo plano executar. A requisição responde rápido ("recebemos seu pedido") e o trabalho acontece depois. Ilustrativo, não executado aqui: depende de Laravel, de um driver de fila (banco, Redis etc.) e de um worker.'),
          sl('Jobs, eventos e listeners', 'JOB é uma classe com o trabalho a fazer (método handle()), que você despacha para a fila: EnviarRecibo::dispatch($pedido). EVENTO é um aviso de que algo aconteceu (PedidoPago); LISTENERS são classes que reagem a ele, e podem ser executados na fila. A vantagem é desacoplar: quem paga não precisa conhecer quem envia e-mail, quem gera nota ou quem atualiza estoque.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
class EnviarRecibo implements ShouldQueue {
    public function __construct(public int $pedidoId) {}   // guarde ids, não objetos grandes
    public function handle(): void { /* gera e envia o recibo */ }
}
EnviarRecibo::dispatch($pedido->id);`),
          sl('Workers e retentativas', 'Worker é o processo que fica lendo a fila e executando os jobs (comando artisan queue:work). Deve ficar sempre rodando, supervisionado (por exemplo Supervisor) e reiniciado a cada deploy para carregar o código novo. Se um job falha, pode ser retentado: defina o número de tentativas (tries) e o intervalo (backoff). Esgotadas as tentativas, ele vai para a tabela de jobs falhos, onde pode ser inspecionado e reexecutado.'),
          sl('Idempotência', 'Como jobs podem ser executados mais de uma vez (retentativa, falha após o trabalho feito mas antes de confirmar), o job deve ser IDEMPOTENTE: rodar duas vezes tem o mesmo efeito de rodar uma. Exemplo: antes de cobrar, checar se o pedido já está marcado como pago; usar uma chave única para a operação. Sem isso, uma retentativa pode cobrar duas vezes ou enviar o mesmo e-mail repetido.'),
          sl('Horizon e boas práticas', 'Horizon é um painel e gerenciador para filas em Redis, por nome: mostra throughput, falhas e tempo de espera. Boas práticas: jobs pequenos; passar IDs em vez de objetos inteiros (os dados podem mudar até a execução); não colocar dados pessoais desnecessários no payload do job (fica armazenado na fila); definir timeouts; monitorar a fila e alertar quando atrasar; tratar o job com falha de forma explícita.'),
          sl('Quando não usar fila', 'Se o usuário precisa do resultado imediatamente para continuar (validar um cartão antes de confirmar), a tarefa fica na requisição. Fila adiciona complexidade operacional: um worker a mais para manter, monitorar e reiniciar. Use quando o ganho (resposta rápida, tolerância a falha, picos de carga) compensar. Para sistemas distribuídos em profundidade, veja o curso de Computação Distribuída.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é o principal benefício de enviar um e-mail por uma fila em vez de dentro da requisição?', 'b', [
          'O e-mail passa a ser enviado sem precisar de servidor SMTP, pois a fila faz a entrega sozinha',
          'A requisição responde rápido e o envio acontece em segundo plano, com retentativa em caso de falha',
          'A mensagem fica automaticamente criptografada enquanto aguarda na fila de processamento',
          'O worker dispensa monitoramento, já que a fila garante a entrega dos e-mails'
        ], 'Filas desacoplam a resposta do trabalho lento e permitem retentar. Elas não eliminam o servidor de e-mail, não criptografam e os workers precisam de monitoramento.'),
        mcq('q2', 'O que é um listener?', 'd', [
          'O processo que fica lendo a fila e executando cada job na ordem de chegada',
          'Uma regra de validação aplicada a cada campo do formulário recebido',
          'Uma tabela do banco de dados em que ficam registrados os jobs que falharam',
          'Uma classe que reage a um evento quando ele é disparado'
        ], 'Listeners reagem a eventos. O processo da fila é o worker e os jobs falhos ficam em tabela própria.'),
        mcq('q3', 'Por que um job deve ser idempotente?', 'c', [
          'Porque o PHP proíbe jobs com efeito colateral, e só funções puras podem ser enfileiradas',
          'Porque jobs não idempotentes não conseguem enviar e-mail por meio de uma fila',
          'Porque pode ser executado mais de uma vez, e repetir não deve causar efeito duplicado',
          'Porque o worker executa cada job uma única vez, e a repetição só ocorre por erro do código'
        ], 'Retentativas e falhas podem repetir a execução; idempotência evita cobrar ou enviar duas vezes. Não é imposição do PHP e não há garantia de execução única.'),
        fill('q4', 'Complete o nome do processo que lê a fila e executa os jobs (queue:work).', `// O processo ___ fica lendo a fila e executando os jobs`, ['worker'], 'O worker é o processo de segundo plano que consome a fila.'),
        mcq('q5', 'Depois de um deploy com código novo de um job, o que é necessário com os workers em execução?', 'a', [
          'Reiniciá-los, pois eles mantêm o código antigo carregado na memória',
          'Nada, pois eles recarregam o código-fonte do projeto automaticamente a cada job executado',
          'Apagar a tabela de jobs falhos para que o novo código não encontre registros antigos',
          'Trocar o driver de fila, porque o formato dos jobs muda a cada nova publicação'
        ], 'Workers de longa duração mantêm o código carregado; reiniciar aplica a nova versão. As outras ações não resolvem.'),
        mcq('q6', 'Ao despachar um job, qual prática é mais segura e consistente para o payload?', 'a', [
          'Enviar o id do pedido e carregar os dados atuais ao executar',
          'Serializar o objeto inteiro com os dados do cliente',
          'Incluir a senha do usuário para o job poder autenticar',
          'Enviar cartão de crédito completo para agilizar a cobrança'
        ], 'Ids evitam dados desatualizados e guardam menos informação na fila. Serializar dados pessoais e credenciais ou cartão amplia o risco e viola a minimização.'),
        mcq('q7', 'Em qual caso a fila NÃO é a melhor escolha?', 'd', [
          'Quando a tarefa é gerar um relatório demorado que o usuário pode receber depois',
          'Quando é preciso enviar uma notificação opcional que não bloqueia o fluxo principal',
          'Quando se quer recalcular estatísticas à noite, sem ninguém esperando a resposta',
          'Quando o usuário precisa do resultado imediatamente para continuar o fluxo'
        ], 'Se o resultado é necessário na hora, a tarefa deve ser síncrona. Os outros exemplos toleram atraso.'),
        fill('q8', 'Complete o nome do painel e gerenciador de filas em Redis do ecossistema Laravel.', `// Painel de filas em Redis: ___`, ['Horizon'], 'Horizon mostra e gerencia filas em Redis.')
      ]
    },
    {
      id: 'phi-16-laravel-testes',
      title: 'Laravel: testes',
      goal: 'Diferenciar testes de feature e unitários, usar banco de teste, factories, mocks e fakes de fila e e-mail, e conhecer o Pest por nome.',
      xp: 20,
      intro: {
        slides: [
          sl('Por que testar', 'Testes automatizados verificam o comportamento e protegem contra regressões (quebrar o que funcionava ao mudar o código). Eles também documentam o uso e incentivam bom design, pois código muito acoplado é difícil de testar (lembre da injeção de dependências). O Laravel já vem preparado para testes com PHPUnit; Pest é uma alternativa por nome, com sintaxe mais enxuta. Tudo aqui é ilustrativo, não executado.'),
          sl('Unit x Feature', 'Teste UNITÁRIO exercita uma peça isolada (uma classe de cálculo) sem banco nem HTTP: rápido. Teste de FEATURE (funcionalidade) exercita um fluxo completo: faz uma requisição HTTP simulada à rota e confere resposta, status e efeitos no banco. A pirâmide recomenda muitos unitários, alguns de feature e poucos de ponta a ponta. Escolha o menor teste que dá confiança.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
public function test_cliente_ve_seu_pedido(): void {
    $user = User::factory()->create();
    $pedido = Pedido::factory()->for($user)->create();

    $this->actingAs($user)
         ->get('/pedidos/' . $pedido->id)
         ->assertOk();
}`),
          sl('Banco de teste e factories', 'Testes não devem usar o banco de produção nem de desenvolvimento. Configure um banco de teste (muitas vezes SQLite em memória ou um banco exclusivo) e use um recurso do framework para recriar ou desfazer as alterações entre testes, deixando cada teste independente. Factories geram dados FICTÍCIOS (nomes, e-mails de exemplo) para montar cenários; nunca copie dados reais de clientes para testes (minimização e LGPD).'),
          sl('Mocks e fakes', 'Dublês: mock substitui uma dependência e verifica chamadas; fake é uma implementação simples e funcional. O Laravel oferece fakes prontos: Queue::fake() impede que jobs sejam realmente enfileirados e permite conferir se foram despachados; Mail::fake() evita o envio real de e-mails e permite conferir quem receberia; Event::fake() e Http::fake() (chamadas externas simuladas) seguem a mesma ideia. Assim o teste é rápido, previsível e não toca em sistemas reais.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
Queue::fake();
$this->postJson('/pedidos', $dados)->assertCreated();
Queue::assertPushed(EnviarRecibo::class);`),
          sl('O que testar e erros comuns', 'Teste o caminho feliz E os de erro: dados inválidos (422), sem login (401), sem permissão (403), recurso de outro usuário (404 ou 403). Erros comuns: testes que dependem da ordem de execução, que dependem da data atual ou de internet, que testam detalhes internos (frágeis) e que nunca falham. Rode os testes no pipeline de integração contínua a cada mudança.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre teste unitário e teste de feature?', 'c', [
          'O unitário usa o banco de produção para ser realista; o de feature não acessa banco',
          'O unitário testa o front-end da aplicação; o de feature testa o back-end',
          'O unitário isola uma peça; o de feature exercita um fluxo completo, como uma requisição à rota',
          'Não há diferença prática, pois são nomes diferentes para o mesmo tipo de teste automatizado'
        ], 'Unitário testa a peça isolada e feature testa o fluxo. A associação a banco de produção, front-end ou back-end estão incorretas.'),
        mcq('q2', 'Qual banco deve ser usado em testes automatizados?', 'b', [
          'O banco de produção, para que o teste seja o mais realista possível e fiel ao ambiente',
          'Um banco de teste isolado, como SQLite em memória ou um banco exclusivo',
          'O banco com dados reais de clientes, para cobrir os casos que acontecem de verdade',
          'Não usar banco, pois testes automatizados não acessam dados persistidos'
        ], 'Isolamento protege os dados reais e mantém os testes repetíveis. Produção ou dados de clientes nunca são adequados.'),
        mcq('q3', 'Para que serve Queue::fake() em um teste?', 'b', [
          'Acelerar o worker de produção, reduzindo o tempo de espera dos jobs na fila real',
          'Evitar enfileirar de verdade e permitir conferir se o job foi despachado',
          'Apagar os jobs falhos acumulados na tabela de falhas antes de rodar cada teste',
          'Gerar jobs aleatórios para simular diferentes volumes de trabalho no ambiente'
        ], 'O fake intercepta o despacho e permite assertivas. Não afeta produção, não limpa falhas nem gera jobs.'),
        fill('q4', 'Complete o recurso que gera dados fictícios para montar cenários de teste.', `$user = User::___()->create();`, ['factory'], 'factory() cria modelos com dados de mentira.'),
        mcq('q5', 'Que cenário de erro deve constar nos testes de uma rota protegida?', 'c', [
          'O caminho em que tudo dá certo, que já cobre os demais',
          'Requisições válidas feitas por administradores',
          'Usuário sem login (401) e sem permissão (403)',
          'Chamadas feitas sem nenhum dado'
        ], 'Rotas protegidas precisam de testes de acesso negado. Testar só o caminho feliz deixa as falhas de segurança sem cobertura.'),
        mcq('q6', 'Por que testes que dependem da data atual ou de internet são problemáticos?', 'd', [
          'Porque o PHPUnit proíbe o uso de datas, então qualquer teste com datas é recusado',
          'Porque o banco de testes recusa registros com datas diferentes da data do servidor',
          'Porque eles executam mais rápido que os outros e escondem problemas de desempenho',
          'Podem falhar por causa do dia ou da rede, não do código'
        ], 'Dependências externas tornam o teste instável. As outras alegações são falsas.'),
        mcq('q7', 'Mail::fake() ajuda a testar o quê?', 'a', [
          'Se um e-mail seria enviado, sem enviar de verdade',
          'O desempenho do servidor SMTP, medindo o tempo que cada mensagem leva para sair',
          'A criptografia do e-mail, conferindo se o conteúdo foi cifrado durante o envio',
          'O layout do e-mail em todos os clientes de leitura, como celulares e navegadores'
        ], 'O fake registra os envios e permite verificar destinatário e classe. Não mede SMTP, não trata criptografia nem layout.'),
        fill('q8', 'Complete o nome da alternativa ao PHPUnit com sintaxe mais enxuta, citada por nome.', `// Alternativa ao PHPUnit: ___`, ['Pest'], 'Pest é um framework de testes sobre o PHPUnit, com sintaxe mais enxuta.')
      ]
    },
    {
      id: 'phi-17-symfony-visao-geral',
      title: 'Symfony: visão geral',
      goal: 'Conhecer componentes, Flex, kernel, controladores, autowiring, Twig e Messenger, e comparar a filosofia do Symfony com a do Laravel.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é o Symfony', 'Symfony é um conjunto de COMPONENTES PHP reutilizáveis (roteamento, HttpFoundation, console, validação, segurança, etc.) e também um framework completo montado com eles. Muitos projetos, inclusive o Laravel, usam componentes do Symfony por baixo. Pode-se usar só um componente em um projeto próprio. Ilustrativo, não executado aqui; confira a documentação da versão.'),
          sl('Flex, kernel e estrutura', 'Symfony Flex é o plugin do Composer que, ao instalar um pacote, aplica "receitas" automáticas de configuração. O KERNEL é o núcleo que inicia o container, carrega os bundles/pacotes e transforma Request em Response. Pastas por convenção: src/ (seu código), config/ (configuração em YAML ou PHP), templates/, public/ (única pasta exposta ao servidor web), var/ (cache e logs). Variáveis de ambiente (.env) guardam configuração; segredos de produção ficam fora do repositório, em variáveis de ambiente ou no cofre de segredos.'),
          sl('Controladores e atributos', 'Controladores são classes ou métodos que recebem a Request e devolvem uma Response. As rotas são declaradas com atributos PHP (#[Route]) sobre o método, juntos do código. Como no Laravel, o ciclo é requisição, roteador, controlador, resposta, com eventos do kernel e middlewares-equivalentes (listeners) no caminho.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
class PedidoController extends AbstractController {
    #[Route('/pedidos/{id}', name: 'pedido_show', methods: ['GET'])]
    public function show(int $id, PedidoRepository $repo): Response {
        return $this->render('pedido/show.html.twig', ['pedido' => $repo->find($id)]);
    }
}`),
          sl('Autowiring e Twig', 'O container do Symfony usa autowiring: o tipo declarado no construtor ou no método do controlador (PedidoRepository $repo) é resolvido automaticamente, como o mini container da lição de DI. Twig é o motor de templates: {{ variavel }} escapa a saída por padrão (proteção XSS), e existe sintaxe explícita para desligar o escape, que só se usa com conteúdo confiável. Twig impede lógica pesada nos templates por design.'),
          sl('Messenger', 'Messenger é o componente para mensagens e filas: você cria uma classe de mensagem (um objeto simples com dados), um manipulador (handler) que faz o trabalho e, se quiser, roteia a mensagem para um transporte assíncrono (fila). É o equivalente de jobs e filas do Laravel, com a mesma ideia: responder rápido e trabalhar em segundo plano, com tratamento de falhas e retentativas e idempotência.'),
          sl('Symfony x Laravel: filosofias', 'Laravel prioriza produtividade e convenção, com "facades" e muitos recursos prontos e uma sintaxe expressiva. Symfony prioriza flexibilidade, componentes desacoplados, configuração explícita e injeção de dependências forte; costuma exigir mais decisões e dá mais controle. Ambos são maduros e seguros quando mantidos atualizados. Escolha pela equipe, pelo projeto e pelo ecossistema; não existe um "melhor" absoluto.')
        ]
      },
      questions: [
        mcq('q1', 'O que são os componentes do Symfony?', 'a', [
          'Bibliotecas PHP reutilizáveis que podem ser usadas isoladamente ou em conjunto no framework',
          'Plugins exclusivos do navegador, instalados pelo usuário para melhorar a navegação',
          'Templates prontos de sites, que já incluem as telas e o texto de cada página',
          'Extensões do servidor web, ativadas no arquivo de configuração do servidor'
        ], 'Componentes são pacotes PHP independentes (roteamento, console, validação). Não são plugins de navegador, templates ou extensões do servidor.'),
        mcq('q2', 'Qual pasta de um projeto Symfony é a única que deve ficar exposta ao servidor web?', 'b', [
          'src/',
          'public/',
          'config/',
          'var/'
        ], 'Apenas public/ deve ser a raiz web. src, config e var contêm código, configuração, cache e logs que não devem ser acessíveis diretamente.'),
        mcq('q3', 'Qual é a função do Symfony Flex?', 'c', [
          'Renderizar os templates da aplicação, escapando a saída para evitar XSS nas páginas',
          'Criptografar o banco de dados e as variáveis de ambiente do projeto automaticamente',
          'Aplicar receitas de configuração ao instalar pacotes com o Composer',
          'Executar jobs em segundo plano, consumindo as mensagens de uma fila de tarefas'
        ], 'Flex é um plugin do Composer que automatiza a configuração. Templates são do Twig e filas do Messenger.'),
        fill('q4', 'Complete o nome do motor de templates do Symfony, que escapa a saída por padrão.', `// Motor de templates: ___ ({{ variavel }} escapa a saída)`, ['Twig'], 'Twig escapa a saída por padrão, reduzindo o risco de XSS.'),
        mcq('q5', 'Como as rotas costumam ser declaradas em um controlador moderno do Symfony?', 'd', [
          'Em arquivos XML, pois atributos PHP não conseguem descrever rotas',
          'Dentro do template Twig, junto do HTML que a rota deve exibir',
          'No arquivo .env, associando cada caminho a uma classe de controlador',
          'Com atributos PHP, como #[Route], sobre o método'
        ], 'Atributos mantêm a rota junto do código. XML é possível, mas não o único formato; template e .env não definem rotas.'),
        mcq('q6', 'O que o autowiring faz com um parâmetro tipado PedidoRepository $repo?', 'd', [
          'Cria a tabela pedidos no banco de dados a partir do nome da classe do repositório',
          'Valida o campo enviado pelo formulário com base no tipo declarado do parâmetro',
          'Escapa a saída HTML dos dados do repositório antes de enviar a resposta',
          'Resolve e injeta a dependência pelo tipo declarado'
        ], 'O container usa o tipo para construir e entregar o serviço. Não cria tabelas, valida formulários nem escapa HTML.'),
        mcq('q7', 'Qual é o equivalente conceitual do Messenger no Laravel?', 'c', [
          'Blade',
          'Eloquent',
          'Filas e jobs',
          'Artisan'
        ], 'O Messenger faz o papel das filas e jobs. Blade é template, Eloquent é ORM e Artisan é a linha de comando.'),
        fill('q8', 'Complete o nome do componente do Symfony para mensagens e filas.', `// Componente para mensagens e filas: ___`, ['Messenger'], 'Messenger lida com mensagens, handlers e transportes assíncronos.')
      ]
    },
    {
      id: 'phi-18-doctrine-orm',
      title: 'Doctrine ORM',
      goal: 'Entender entidades, repositórios, unit of work, DQL, migrações, lazy loading e decidir quando usar ORM ou SQL.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é um ORM e o Doctrine', 'ORM (mapeador objeto-relacional) liga objetos PHP a linhas de tabelas. Doctrine é o ORM mais usado com o Symfony e em outros projetos. Ele usa o padrão Data Mapper: a entidade é um objeto comum, sem saber salvar a si mesma; quem persiste é o EntityManager. Difere do Active Record do Eloquent, onde o model sabe salvar. Ilustrativo, não executado aqui.'),
          sl('Entidades e repositórios', 'Entidade é uma classe mapeada a uma tabela por atributos PHP (#[ORM\\Entity], #[ORM\\Column]). Repositório é a classe responsável por buscar entidades (find, findBy e métodos próprios). Mantém as consultas em um lugar e deixa o resto do código sem SQL. Os campos devem ter tipos e restrições (por exemplo unique) e dados pessoais devem ser limitados ao necessário.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
#[ORM\\Entity]
class Produto {
    #[ORM\\Id, ORM\\GeneratedValue, ORM\\Column]
    private ?int $id = null;

    #[ORM\\Column(length: 100)]
    private string $nome;
}`),
          sl('Unit of Work e flush', 'O EntityManager acompanha as entidades que você carregou ou marcou com persist(). Só quando chama flush(), o UNIT OF WORK calcula tudo o que mudou e executa os INSERT, UPDATE e DELETE necessários, normalmente dentro de uma transação. Você pode alterar vários objetos e gravar tudo em um flush. Erro comum: esquecer o flush (nada é gravado) ou chamá-lo dentro de um laço, gerando gravações demais.', `// ilustrativo, não executado aqui (depende de Composer e do framework)
$produto = new Produto('Caneta');
$em->persist($produto);   // marca para gravar
$em->flush();             // executa o SQL agora`),
          sl('DQL e lazy loading', 'DQL (Doctrine Query Language) parece SQL mas consulta ENTIDADES e propriedades, não tabelas e colunas: SELECT p FROM Produto p WHERE p.nome = :nome. Os parâmetros nomeados (:nome) são consultas parametrizadas, que evitam injeção de SQL; nunca concatene entrada na DQL. Lazy loading: relacionamentos são carregados só quando acessados, o que pode causar o N+1 (visto antes); a solução é carregar junto na consulta (join com addSelect, ou fetch eager) quando for usar os dados.'),
          sl('Migrações e quando usar ORM x SQL', 'Doctrine Migrations versiona as mudanças de esquema (veremos o conceito executado na lição de migrações). ORM brilha em regras de domínio e CRUD com relacionamentos: menos código repetido, entidades ricas, portabilidade. SQL direto (via DBAL ou PDO) vale em relatórios complexos, agregações pesadas e otimização fina. Muitos projetos misturam os dois. O ORM não elimina a necessidade de conhecer SQL, índices e planos de consulta.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre Data Mapper (Doctrine) e Active Record (Eloquent)?', 'b', [
          'No Data Mapper só existe SQL puro e escrito à mão; no Active Record só existe DQL e entidades',
          'No Data Mapper a entidade não sabe se salvar; o EntityManager persiste. No Active Record o model sabe salvar a si mesmo',
          'No Data Mapper não há banco de dados envolvido; no Active Record há uma tabela por classe mapeada',
          'Não existe diferença prática entre os dois, pois ambos fazem o objeto salvar a si mesmo'
        ], 'A diferença está em quem persiste. As outras afirmações são falsas.'),
        mcq('q2', 'Em Doctrine, o que acontece ao chamar persist($entidade) sem chamar flush()?', 'a', [
          'Nada é gravado ainda; a entidade só é marcada para gravar',
          'O registro é inserido imediatamente no banco, antes mesmo de chamar o flush',
          'A entidade é apagada da memória e do banco, pois o persist só serve para remoção',
          'A migração pendente é executada, criando a tabela da entidade no banco de dados'
        ], 'persist apenas registra a entidade no unit of work; o SQL sai no flush.'),
        mcq('q3', 'Por que usar parâmetros nomeados (:nome) em DQL?', 'a', [
          'Para evitar injeção de SQL ao separar o código dos dados',
          'Para tornar a consulta mais curta, já que o nome do parâmetro substitui o valor literal',
          'Porque a DQL não aceita valores literais, só parâmetros nomeados no filtro',
          'Para ordenar o resultado automaticamente de acordo com o nome do parâmetro'
        ], 'Parâmetros mantêm os dados separados da consulta. Não é questão de tamanho, de literais ou de ordenação.'),
        fill('q4', 'Complete o método que executa no banco todas as alterações acumuladas pelo unit of work.', `$em->persist($produto);
$em->___();`, ['flush'], 'flush() grava tudo o que o unit of work acumulou.'),
        mcq('q5', 'O que é lazy loading em um relacionamento?', 'c', [
          'Carregar as tabelas relacionadas de uma vez, junto com a primeira consulta',
          'Recusar relacionamentos entre entidades, deixando cada tabela totalmente independente',
          'Carregar os dados relacionados só quando forem acessados',
          'Guardar os dados relacionados em arquivo de cache até que o usuário os peça'
        ], 'Lazy significa sob demanda. O risco é o N+1 ao acessar em laço.'),
        mcq('q6', 'Qual é uma consequência perigosa do lazy loading em um laço?', 'b', [
          'Perder as entidades da memória do EntityManager enquanto o laço ainda está em andamento',
          'Gerar o problema N+1, com uma consulta extra para cada item',
          'Bloquear a tabela para os usuários permanentemente',
          'Desativar o autowiring do container até que o laço termine de percorrer os itens'
        ], 'Acessar o relacionamento em cada iteração dispara uma consulta por item. As demais consequências não decorrem do lazy loading.'),
        mcq('q7', 'Em que situação o SQL direto tende a ser melhor que o ORM?', 'd', [
          'Em um CRUD simples com poucos relacionamentos',
          'Quando se quer entidades ricas em regras',
          'Quando o projeto não usa banco',
          'Em relatórios complexos com agregações pesadas'
        ], 'Consultas analíticas pesadas costumam pedir SQL ajustado. CRUD e entidades ricas favorecem o ORM.'),
        fill('q8', 'Complete o nome da classe do Doctrine que gerencia a persistência e o unit of work (sigla em inglês: EM).', `// A classe ___Manager coordena persist e flush`, ['Entity', 'EntityManager'], 'O EntityManager coordena persist, flush e o unit of work.')
      ]
    },
    {
      id: 'phi-19-micro-frameworks-e-slim',
      title: 'Micro-frameworks e Slim',
      goal: 'Conhecer o Slim e similares por nome, saber quando um micro-framework basta e montar roteamento, middlewares e DI sobre PSR-7 e PSR-15.',
      xp: 20,
      intro: {
        slides: [
          sl('O que é um micro-framework', 'Micro-framework é um framework enxuto: oferece o essencial (roteamento, requisição e resposta, middlewares) e deixa o resto para você escolher. Exemplos por nome: Slim, Mezzio e outros. Você escolhe a biblioteca de banco, de validação, de logs. Isso dá controle e leveza, mas exige mais decisões. Ilustrativo, não executado aqui (depende de Composer).'),
          sl('Slim: roteamento e middlewares', 'O Slim constrói sobre PSR-7 (mensagens), PSR-15 (middlewares) e PSR-11 (container). Você declara rotas com verbo, caminho e uma função ou classe que recebe a requisição e devolve a resposta. Middlewares entram em cadeia, como o pipeline que você montou com closures. Como as mensagens são imutáveis, sempre se usa o objeto devolvido por withHeader e withStatus.', `// ilustrativo, não executado aqui (depende de Composer e do pacote)
$app = AppFactory::create();
$app->add(new AuthMiddleware());           // PSR-15

$app->get('/pedidos/{id}', function ($request, $response, array $args) {
    $response->getBody()->write(json_encode(['id' => (int) $args['id']]));
    return $response->withHeader('Content-Type', 'application/json');
});
$app->run();`),
          sl('DI em micro-frameworks', 'O Slim aceita qualquer container PSR-11 (PHP-DI, por exemplo). Com autowiring, classes de ação recebem suas dependências no construtor, e a rota aponta para a classe. Mantenha a regra de negócio fora das rotas: a rota só traduz HTTP para chamada de serviço e devolve a resposta. Isso mantém o código testável sem o framework.'),
          sl('Quando um micro-framework basta', 'Bom para APIs pequenas, microserviços, protótipos e equipes que querem controlar cada peça. Pode virar um "framework próprio" mal documentado quando o projeto cresce: se você acaba escolhendo e integrando autenticação, ORM, filas, validação, e-mail e testes, considere um framework completo. Critério: quanto do ecossistema você precisaria montar à mão, e quem vai manter essa colagem.'),
          sl('Segurança em micro-frameworks', 'Por trazer menos, o framework não faz muita coisa por você: configure você mesmo tratamento de erros (sem exibir detalhes em produção), cabeçalhos de segurança, CORS restrito às origens conhecidas, validação de entrada, limite de taxa, autenticação por middleware e logs sem dados pessoais. Mantenha as dependências atualizadas (composer audit, por nome) e leia os avisos de segurança dos pacotes usados.')
        ]
      },
      questions: [
        mcq('q1', 'O que caracteriza um micro-framework?', 'a', [
          'Oferece o essencial, como rotas e middlewares, e deixa o restante para você escolher',
          'Já inclui ORM, filas, autenticação e e-mail integrados e configurados por padrão',
          'Funciona só com bancos NoSQL e não permite integração com bancos relacionais',
          'Não permite usar Composer, e cada biblioteca precisa ser copiada para o projeto'
        ], 'Micro-frameworks são enxutos e modulares. Incluir tudo é característica de frameworks completos, e eles usam Composer normalmente.'),
        mcq('q2', 'Sobre quais padrões o Slim se apoia?', 'd', [
          'PSR-1 e PSR-2',
          'PSR-3 e PSR-6',
          'Um padrão próprio, sem PSR',
          'PSR-7, PSR-15 e PSR-11'
        ], 'O Slim usa mensagens PSR-7, middlewares PSR-15 e container PSR-11. Os demais são de estilo, log e cache.'),
        mcq('q3', 'Em uma rota do Slim, por que se usa o retorno de $response->withHeader(...)?', 'b', [
          'Porque o método withHeader apaga a resposta anterior armazenada no servidor web',
          'Porque as mensagens PSR-7 são imutáveis e o método devolve uma nova resposta',
          'Porque withHeader grava o cabeçalho no banco de dados da aplicação para uso futuro',
          'Porque o PHP exige que todo método de uma classe devolva um valor ao chamador'
        ], 'Imutabilidade exige reaproveitar o objeto devolvido. As outras explicações não se aplicam.'),
        fill('q4', 'Complete o número da PSR que define middlewares e manipuladores de requisição.', `// O Slim aceita middlewares compatíveis com a PSR-___`, ['15'], 'PSR-15 define middlewares e handlers.'),
        mcq('q5', 'Onde deve ficar a regra de negócio em uma aplicação feita com Slim?', 'c', [
          'Dentro das funções anônimas de cada rota, para que fiquem juntas do caminho que atendem',
          'No arquivo public/index.php, que é o ponto de entrada das requisições',
          'Em serviços e classes de domínio, com a rota apenas traduzindo HTTP',
          'Nos arquivos de configuração do servidor web, que decidem o que cada rota executa'
        ], 'Separar facilita testes e reuso. Rotas devem ser finas e o ponto de entrada só monta e executa.'),
        mcq('q6', 'Quando considerar trocar o micro-framework por um completo?', 'b', [
          'Quando a aplicação tiver só três rotas simples e uma única tabela no banco de dados',
          'Quando você estiver montando manualmente autenticação, ORM, filas e testes, e a colagem ficar cara de manter',
          'Quando a equipe quiser usar mensagens PSR-7 e um container compatível com a PSR-11',
          'Quando o projeto precisar de middlewares para registrar logs e tratar erros de forma central'
        ], 'O custo de integrar e manter muitas peças sugere um framework completo. Poucas rotas, PSR-7 e middlewares são cobertos pelo micro-framework.'),
        mcq('q7', 'Qual cuidado de segurança fica por conta do desenvolvedor em um micro-framework?', 'a', [
          'Configurar tratamento de erros sem vazar detalhes, CORS restrito, validação e limite de taxa',
          'Não há cuidado extra, pois o framework resolve a segurança sozinho com configurações padrão',
          'Escolher bem o nome das rotas, já que o restante é tratado pelo servidor web',
          'Definir a cor e o tamanho do texto da página de erro exibida ao usuário'
        ], 'Como o framework traz pouco, a segurança depende das escolhas do projeto. As outras respostas ignoram essa responsabilidade.'),
        fill('q8', 'Complete a PSR do container usado para injetar dependências no Slim.', `// Container compatível com a PSR-___ (get e has)`, ['11'], 'PSR-11 define o container com get e has.')
      ]
    },
    {
      id: 'phi-50-outros-frameworks-e-cms-do-ecossistema',
      title: 'Outros frameworks e CMS do ecossistema PHP',
      goal: 'Reconhecer por nome os frameworks, camadas e CMS mais comuns além de Laravel e Symfony, saber para que serve cada categoria e escolher com critério, pesando manutenção e risco de pacotes abandonados.',
      xp: 20,
      intro: {
        slides: [
          sl('Além de Laravel e Symfony: frameworks de aplicação', 'O ecossistema PHP tem muitas opções, e conhecer os NOMES evita surpresa quando você chega a um projeto existente. Framework de aplicação é um conjunto de peças (roteamento, banco, validação, templates, segurança) com uma forma de organizar o código. Além dos que você já viu, aparecem com frequência: CodeIgniter (leve e de curva de aprendizado curta), CakePHP (forte em "convenção sobre configuração": se você segue os nomes esperados, quase não configura nada), Yii (voltado a desempenho e geração de código de CRUD) e Laminas (sucessor do Zend Framework, organizado em componentes independentes, com o Mezzio como micro-framework sobre eles). Todos fazem o mesmo trabalho básico: receber a requisição, rodar a regra de negócio e devolver a resposta. Mudam as convenções, o tamanho do núcleo e a comunidade. Nesta lição tudo é ilustrativo: nenhum framework é instalado aqui, e não há ranking, porque a escolha certa depende do contexto.'),
          sl('Camadas que se encaixam em frameworks', 'Algumas ferramentas não substituem o framework: elas se apoiam nele. API Platform ajuda a construir APIs (REST e GraphQL): você descreve os recursos (por exemplo, classes com atributos) e ele gera rotas, documentação e serialização, em geral sobre Symfony. Livewire permite criar telas interativas escrevendo componentes em PHP, sem montar um front-end JavaScript separado (ele vive no ecossistema do Laravel). Inertia liga um back-end PHP a um front-end em JavaScript (como React ou Vue) sem criar uma API separada para as telas: o servidor devolve o nome da página e os dados, e o JavaScript desenha. Filament monta painéis administrativos (listagens, formulários, filtros) sobre o Laravel e o Livewire, o que poupa semanas de telas de CRUD internas. Erro comum: adotar a camada sem entender o framework de baixo; quando algo quebra, a depuração exige conhecer as duas.'),
          sl('CMS e plataformas prontas', 'CMS (Content Management System, sistema de gerenciamento de conteúdo) é um produto pronto para publicar e administrar conteúdo por meio de um painel, com extensões (plugins, módulos, temas). Por nome: WordPress, Drupal e Joomla para sites e portais; Magento (hoje também chamado Adobe Commerce) e PrestaShop para lojas virtuais, com catálogo, carrinho, frete e pagamento já resolvidos. A diferença para um framework: no framework você escreve a aplicação; no CMS você configura e estende um produto existente. Quando o problema é comum (um site institucional, uma loja padrão), o CMS entrega rápido e traz anos de ajustes de segurança. Quando o domínio é muito específico, forçar o CMS gera "gambiarras" nos plugins, e um framework costuma servir melhor. Erro comum: tratar o CMS como "software sem código": ele continua sendo código de terceiros que precisa de atualização, backup e revisão de permissões.'),
          sl('Critérios de escolha', 'Escolher não é achar o "melhor": é combinar o contexto com o produto. Perguntas úteis: (1) Equipe: quem já conhece o quê? Uma equipe fluente em Laravel rende mais nele do que num framework "melhor" no papel. (2) Legado: já existe sistema em CakePHP, CodeIgniter ou Yii? Reescrever custa caro e arrisca regressões; muitas vezes compensa atualizar para uma versão suportada e migrar aos poucos, trecho por trecho. (3) Prazo: um CMS ou um painel pronto como o Filament entrega mais cedo. (4) Comunidade e documentação: há respostas, pacotes mantidos e gente para contratar? (5) Suporte de segurança: a versão que você usa ainda recebe correções? Como os avisos de vulnerabilidade são publicados? Anote a janela de suporte e planeje a atualização antes de ela fechar. Nada disso tem resposta universal, e o registro da decisão (um documento curto explicando o motivo) ajuda quem herdar o projeto.'),
          sl('Custo de manutenção e pacotes abandonados', 'O custo real aparece depois do lançamento: atualizações de versão, correções de segurança, plugins que deixam de funcionar. Customizar o núcleo de um CMS (editar os arquivos dele) é uma armadilha clássica: a próxima atualização apaga ou quebra a mudança. Prefira extensões, eventos e pontos de extensão oficiais. Outro risco são pacotes e plugins ABANDONADOS: sem mantenedor ativo e sem novas versões, uma falha descoberta amanhã nunca será corrigida, e o código roda com os mesmos privilégios da sua aplicação. Sinais de alerta: muito tempo sem versão publicada, sem mantenedores, incompatível com a versão atual do PHP. O exemplo usa dados FICTÍCIOS e uma data fixa para mostrar uma checagem simples; na prática, ferramentas como composer audit (visto no curso) e o painel do próprio CMS ajudam.', `<?php
declare(strict_types=1);
// Dados fictícios: pacote, data da última versão publicada, mantenedores ativos
$pacotes = [
    ['nome' => 'acme/pdf-simples',  'ultima' => '2025-09-10', 'mantenedores' => 3],
    ['nome' => 'acme/plugin-banner', 'ultima' => '2021-02-01', 'mantenedores' => 1],
    ['nome' => 'acme/mailer-lite',   'ultima' => '2024-11-20', 'mantenedores' => 0],
];
$hoje = new DateTimeImmutable('2026-01-01');   // data fixa para o exemplo
foreach ($pacotes as $p) {
    $meses = intdiv($hoje->diff(new DateTimeImmutable($p['ultima']))->days, 30);
    $alertas = [];
    if ($meses > 18) { $alertas[] = 'sem versao ha ' . $meses . ' meses'; }
    if ($p['mantenedores'] < 1) { $alertas[] = 'sem mantenedor ativo'; }
    printf("%-20s %s\\n", $p['nome'], $alertas ? implode('; ', $alertas) : 'ok');
}

// Saída real (executado com o PHP do XAMPP):
// acme/pdf-simples     ok
// acme/plugin-banner   sem versao ha 59 meses
// acme/mailer-lite     sem mantenedor ativo`),
          sl('Segurança, privacidade e a decisão final', 'Todo plugin de terceiros que toca em dados de usuários passa a fazer parte do seu tratamento de dados pessoais. Antes de instalar, pergunte: que dados ele lê? Envia algo para fora (serviços de estatísticas, fontes, CDNs)? Isso é compatível com o que você informa na política de privacidade? A LGPD (Lei 13.709/2018), em visão geral, cobra medidas de segurança e minimização; esta lição não substitui orientação jurídica. Boas práticas: instalar só o necessário, de fontes oficiais; manter inventário de pacotes e plugins com versão; atualizar com regularidade em ambiente de teste primeiro; remover o que não é mais usado; restringir quem administra o painel do CMS e usar autenticação forte nele (veja o curso de Segurança Web para o contexto geral). Resumo: a boa escolha é a que a sua equipe consegue manter, atualizar e proteger durante toda a vida do sistema.')
        ]
      },
      questions: [
        mcq('q1', 'Você precisa construir uma API que exponha recursos do sistema com documentação gerada a partir das classes, em um projeto Symfony. Qual ferramenta, citada na lição, atende a esse caso?', 'a', ['API Platform, que descreve os recursos com atributos nas classes e gera rotas, serialização e a documentação da API', 'Filament, que gera painéis administrativos com formulários, filtros e tabelas para uso interno da equipe', 'Magento, que fornece catálogo, carrinho, frete e checkout prontos para operar uma loja virtual', 'Joomla, que organiza artigos, menus e módulos de um site editorial por meio de um painel'], 'API Platform é a camada voltada a APIs, normalmente sobre Symfony. Filament cuida de painéis administrativos, e Magento e Joomla são produtos prontos de loja e de conteúdo, não ferramentas para expor recursos de um sistema próprio como API.'),
        mcq('q2', 'Uma equipe que já usa Laravel precisa entregar em poucas semanas um painel interno com listagens, filtros e formulários de cadastro. Qual caminho economiza mais trabalho?', 'c', ['Migrar o projeto inteiro para Yii para aproveitar a geração de código de CRUD que ele oferece à equipe', 'Instalar o PrestaShop e adaptar os módulos de pedidos e clientes para que sirvam de painel interno', 'Usar o Filament sobre o Laravel e o Livewire, que já traz listagens e formulários', 'Escrever um micro-framework próprio para controlar cada detalhe das telas administrativas desde o início'], 'O Filament foi feito para esse cenário e aproveita o que a equipe já domina. Trocar de framework joga fora a fluência da equipe, o PrestaShop é uma loja e não um painel genérico, e um micro-framework próprio recria do zero o que já existe pronto.'),
        mcq('q3', 'Uma pequena empresa quer abrir uma loja virtual comum, com catálogo, carrinho e meios de pagamento, em poucas semanas e sem equipe de desenvolvimento fixa. O que a lição indica como mais coerente?', 'b', ['Construir tudo em CodeIgniter, porque um framework leve sempre entrega a loja completa mais rápido que um produto pronto', 'Adotar uma plataforma pronta, como PrestaShop ou Magento, e configurá-la', 'Usar o Inertia, que já inclui carrinho, checkout e meios de pagamento prontos para qualquer front-end escolhido', 'Escolher o framework mais antigo que a equipe encontrar, pois ele tende a ter menos falhas conhecidas'], 'Para um problema comum e prazo curto, a plataforma de e-commerce traz o essencial pronto. Um framework exige escrever a loja, o Inertia liga back-end e front e não traz carrinho, e a idade do framework não garante menos falhas, pois versões sem suporte deixam de receber correções.'),
        fill('q4', 'Complete o termo usado para um pacote que ficou sem mantenedor ativo e sem novas versões.', `// Pacote sem mantenedor ativo e sem novas versões: pacote ___`, ['abandonado', 'abandonada'], 'Pacote abandonado é o que perdeu a manutenção: falhas descobertas depois não são corrigidas.'),
        mcq('q5', 'Uma empresa tem um sistema antigo em CakePHP, em produção, e alguém propõe reescrever tudo em outro framework apenas porque ele parece mais moderno. Qual é a postura mais sensata?', 'd', ['Reescrever tudo de uma vez em outro framework, já que um framework novo elimina os riscos do código existente', 'Deixar o sistema como está, pois sistema que funciona e dá lucro não precisa de atualização nem de revisão', 'Trocar só o nome das pastas e classes do projeto, para que a estrutura pareça a do framework novo', 'Verificar o suporte de segurança da versão, estimar o custo e migrar aos poucos'], 'A decisão deve pesar suporte de segurança, custo e risco, e a migração gradual reduz regressões. Reescrever tudo de uma vez é caro e arriscado, ignorar atualizações acumula falhas conhecidas e renomear pastas não muda nada de verdade.'),
        mcq('q6', 'Por que um plugin abandonado é um risco maior que um plugin com poucas funcionalidades?', 'c', ['Plugins abandonados são bloqueados automaticamente pelo servidor web antes de serem executados no pedido', 'O PHP recusa executar qualquer código cuja data da última versão publicada seja antiga demais', 'Uma falha descoberta depois não será corrigida, e o código roda com os privilégios da aplicação', 'Plugins abandonados só afetam a aparência do site e não têm como acessar os dados guardados nele'], 'Sem manutenção, novas vulnerabilidades ficam abertas, e o código de terceiros tem o mesmo acesso da aplicação aos dados. O servidor e o PHP não bloqueiam plugins pela idade, e plugin comprometido pode acessar dados, não só alterar a aparência.'),
        mcq('q7', 'Ao comparar duas opções de framework, qual verificação faz parte do critério "suporte de segurança"?', 'a', ['Conferir se a versão que será usada ainda recebe correções de segurança e como os avisos de falhas são divulgados ao público', 'Contar quantas estrelas o repositório tem e escolher o projeto mais curtido nas redes sociais da comunidade', 'Escolher o nome mais conhecido do mercado, porque um nome conhecido garante a ausência de falhas graves', 'Ver se o logotipo e o site do projeto parecem atuais, já que isso indica atualizações frequentes de código'], 'Suporte de segurança é saber se a versão em uso é mantida e como as falhas são comunicadas. Popularidade, fama e logotipo não dizem se a versão recebe correções.'),
        fill('q8', 'Complete o nome da ferramenta que liga um back-end PHP a um front-end em JavaScript (React ou Vue) sem criar uma API separada para as telas.', `// ___ devolve o nome da página e os dados, e o JavaScript desenha a tela`, ['Inertia', 'Inertia.js'], 'Inertia faz essa ponte. Livewire, por sua vez, escreve a interatividade em componentes PHP, sem front-end JavaScript separado.')
      ]
    },
    {
      id: 'phi-20-api-rest-bem-feita',
      title: 'API REST bem feita',
      goal: 'Projetar recursos e verbos, usar códigos de status certos, paginar, filtrar, versionar, padronizar erros e entender idempotência e HATEOAS.',
      xp: 20,
      intro: {
        slides: [
          sl('Recursos e verbos', 'Em REST, você modela RECURSOS (substantivos no plural) e usa os verbos HTTP para as ações: GET /pedidos (listar), GET /pedidos/12 (ver), POST /pedidos (criar), PUT ou PATCH /pedidos/12 (substituir ou alterar parcialmente), DELETE /pedidos/12 (remover). GET não altera dados (é seguro), e GET, PUT e DELETE são idempotentes. Erro comum: URLs com verbo, como /criarPedido.'),
          sl('Códigos de status', 'Use o código que descreve o resultado: 200 OK, 201 Created (com cabeçalho Location do novo recurso), 204 No Content, 400 requisição malformada, 401 não autenticado, 403 sem permissão, 404 não encontrado, 409 conflito, 422 dados inválidos, 429 limite de requisições, 500 erro interno. Erro comum: responder sempre 200 com a falha no corpo, o que quebra clientes, caches e monitoramento.'),
          sl('Paginação, filtros e versionamento', 'Nunca devolva listas ilimitadas. PAGINAÇÃO por página (page e per_page) ou por cursor (a partir do último id visto). Defina um máximo de per_page. FILTROS e ordenação por parâmetros de query, sempre validados com lista de permissão (nunca concatenar em SQL). VERSIONAMENTO evita quebrar clientes: /v1/pedidos ou um cabeçalho; só mude a versão em mudanças incompatíveis.'),
          sl('Formato de erro padronizado', 'Todo erro deve ter o MESMO formato, para o cliente tratar de modo uniforme. A RFC 9457 (Problem Details for HTTP APIs, por nome) define um JSON com campos type, title, status e detail. A mensagem não deve vazar detalhes internos (SQL, caminhos, stack trace) nem dados pessoais; o detalhe técnico vai para o log com um id de correlação.'),
          sl('Idempotência e HATEOAS', 'Idempotente é a operação que, repetida, tem o mesmo efeito que uma vez. POST não é idempotente por padrão; para evitar cobrança dobrada em um reenvio, o cliente manda uma chave de idempotência (cabeçalho Idempotency-Key) e o servidor devolve o mesmo resultado se ela repetir. HATEOAS (conceito) é incluir links nas respostas (próxima página, ações possíveis) para o cliente descobrir o que fazer; é pouco usado na prática, mas útil entender.'),
          sl('Exemplo executado: paginação e erros', 'Este handler valida page e per_page com filter_var, limita o máximo e devolve ou os dados com meta de paginação ou um erro no formato de problema.', `<?php
declare(strict_types=1);

$produtos = array_map(fn($i) => ['id' => $i, 'nome' => "Produto $i"], range(1, 25));

function listar(array $todos, array $query): array {
    $pagina = filter_var($query['page'] ?? 1, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $por    = filter_var($query['per_page'] ?? 10, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 20]]);
    if ($pagina === false || $por === false) {
        return [422, ['type' => 'https://example.com/erros/parametro-invalido', 'title' => 'Parâmetro inválido', 'status' => 422,
                      'detail' => 'page deve ser >= 1 e per_page entre 1 e 20']];
    }
    $total = count($todos);
    return [200, [
        'data' => array_slice($todos, ($pagina - 1) * $por, $por),
        'meta' => ['page' => $pagina, 'per_page' => $por, 'total' => $total, 'pages' => (int)ceil($total / $por)],
    ]];
}
foreach ([['page' => '3', 'per_page' => '10'], ['page' => '0'], ['per_page' => '500']] as $q) {
    [$status, $corpo] = listar($produtos, $q);
    echo $status, ' ', json_encode($corpo, JSON_UNESCAPED_UNICODE), "\\n";
}

// Saída real (PHP 8.2):
// 200 {"data":[{"id":21,"nome":"Produto 21"},{"id":22,"nome":"Produto 22"},{"id":23,"nome":"Produto 23"},{"id":24,"nome":"Produto 24"},{"id":25,"nome":"Produto 25"}],"meta":{"page":3,"per_page":10,"total":25,"pages":3}}
// 422 {"type":"https:\\/\\/example.com\\/erros\\/parametro-invalido","title":"Parâmetro inválido","status":422,"detail":"page deve ser >= 1 e per_page entre 1 e 20"}
// 422 {"type":"https:\\/\\/example.com\\/erros\\/parametro-invalido","title":"Parâmetro inválido","status":422,"detail":"page deve ser >= 1 e per_page entre 1 e 20"}`)
        ]
      },
      questions: [
        mcq('q1', 'Qual endpoint segue melhor o desenho REST para criar um pedido?', 'd', [
          'GET /criarPedido',
          'POST /pedido/criar/novo',
          'PUT /fazerPedido',
          'POST /pedidos'
        ], 'Recursos no plural e verbo HTTP para a ação. As outras opções usam verbos na URL ou verbo inadequado.'),
        mcq('q2', 'Um pedido foi criado com sucesso. Qual status é o mais adequado?', 'c', [
          '200 OK com "erro: false" no corpo',
          '204 No Content sem Location',
          '201 Created, com Location do novo recurso',
          '302 Found'
        ], '201 indica criação e Location aponta o recurso. Os demais não descrevem a criação com precisão.'),
        mcq('q3', 'Um usuário autenticado tenta acessar o recurso que não pode ver. Qual status?', 'b', [
          '401 Unauthorized',
          '403 Forbidden',
          '404 Not Found, pois o recurso existe mas é de outro dono',
          '500 Internal Server Error'
        ], '403 indica falta de permissão com identidade conhecida; 401 é para não autenticado. 500 é falha do servidor. Em alguns casos 404 oculta a existência, mas não é regra geral.'),
        fill('q4', 'Complete o código de status para dados inválidos que falharam na validação.', `// Parâmetro per_page inválido: HTTP ___`, ['422'], '422 indica entidade não processável, usado em falhas de validação. 400 também é aceito por algumas APIs para requisições malformadas, mas aqui o padrão do exemplo é 422.'),
        mcq('q5', 'Por que definir um máximo para per_page?', 'a', [
          'Para impedir que alguém peça milhares de itens e sobrecarregue o servidor',
          'Porque o formato JSON não aceita listas muito grandes e a resposta seria truncada',
          'Porque a paginação por cursor exige um máximo fixo para funcionar corretamente',
          'Porque o verbo GET limita o tamanho da resposta a poucos itens por padrão'
        ], 'Sem teto, um cliente pode causar custo alto. As outras justificativas são falsas.'),
        mcq('q6', 'Qual é o formato de erro recomendado?', 'c', [
          'O texto da exceção do PHP com o stack trace, para facilitar a depuração pelo cliente',
          'Um HTML com a consulta SQL que falhou, para o cliente reportar o problema ao suporte',
          'Um JSON padronizado com type, title, status e detail, sem detalhes internos',
          'Um formato diferente em cada rota para facilitar a leitura'
        ], 'Padronizar (RFC 9457) e não vazar internos é o recomendado. Stack trace e SQL expõem a aplicação e formatos distintos dificultam o cliente.'),
        mcq('q7', 'Para que serve uma chave de idempotência em um POST de pagamento?', 'd', [
          'Criptografar o corpo da requisição para que ninguém na rede consiga lê-lo em trânsito',
          'Aumentar o limite de requisições do cliente',
          'Substituir a autenticação, identificando o usuário pela chave enviada',
          'Evitar cobrança duplicada se o cliente reenviar a mesma requisição'
        ], 'O servidor reconhece a chave repetida e devolve o mesmo resultado. Não criptografa, não muda limite e não autentica.'),
        fill('q8', 'Complete o nome do conceito de incluir links nas respostas para o cliente descobrir ações e páginas (sigla HATEOAS).', `// Links nas respostas para guiar o cliente: ___`, ['HATEOAS'], 'HATEOAS é incluir links de navegação e ações nas respostas.')
      ]
    },
    {
      id: 'phi-21-autenticacao-jwt-e-oauth-em-php',
      title: 'Autenticação JWT e OAuth em PHP',
      goal: 'Comparar sessão e token, entender a estrutura e a assinatura do JWT, expiração curta com refresh, revogação, OAuth2/OIDC com PKCE e armadilhas.',
      xp: 20,
      intro: {
        slides: [
          sl('Sessão x token', 'Sessão: o servidor guarda o estado e o navegador envia um cookie com um identificador; é fácil revogar (basta apagar a sessão). Token autocontido (como o JWT): o cliente guarda o token e o servidor valida a assinatura sem consultar um estado; escala bem entre vários servidores, mas é mais difícil de revogar antes de expirar. Para um site tradicional, sessão com cookie seguro costuma bastar; para APIs consumidas por aplicativos e outros serviços, tokens são comuns.'),
          sl('Estrutura e assinatura do JWT', 'JWT (JSON Web Token) tem três partes em base64url separadas por ponto: CABEÇALHO (algoritmo, como HS256), PAYLOAD (claims: sub, exp, iat) e ASSINATURA (HMAC do cabeçalho mais payload com um segredo). O payload é só CODIFICADO, não criptografado: qualquer um lê. Nunca guarde senha nem dados sensíveis nele. A assinatura garante que o conteúdo não foi alterado. Na verificação, compare com hash_equals (tempo constante), cheque a expiração e fixe o algoritmo esperado (rejeite "none" ou outro algoritmo).'),
          sl('Exemplo executado: HMAC de um token', 'Este código emite e verifica um token HS256 de exemplo com hash_hmac e hash_equals. O segredo é gerado na hora com random_bytes, só para a demonstração; em produção vem do ambiente. A saída das verificações não varia.', `<?php
declare(strict_types=1);

function b64u(string $d): string { return rtrim(strtr(base64_encode($d), '+/', '-_'), '='); }
function b64d(string $d): string { return base64_decode(strtr($d, '-_', '+/')); }

function emitir(array $claims, string $segredo): string {
    $h = b64u(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $p = b64u(json_encode($claims));
    return "$h.$p." . b64u(hash_hmac('sha256', "$h.$p", $segredo, true));
}
function verificar(string $token, string $segredo): array|false {
    $partes = explode('.', $token);
    if (count($partes) !== 3) { return false; }
    [$h, $p, $s] = $partes;
    $cab = json_decode(b64d($h), true);
    if (($cab['alg'] ?? '') !== 'HS256') { return false; }       // não confie no alg que vem no token
    $esperada = b64u(hash_hmac('sha256', "$h.$p", $segredo, true));
    if (!hash_equals($esperada, $s)) { return false; }            // comparação em tempo constante
    $claims = json_decode(b64d($p), true);
    if (!is_array($claims) || ($claims['exp'] ?? 0) < time()) { return false; }
    return $claims;
}

$segredo = bin2hex(random_bytes(32));   // só para o exemplo; em produção vem do ambiente
$t = emitir(['sub' => 'usuario-42', 'exp' => time() + 300], $segredo);
echo 'partes: ', count(explode('.', $t)), "\\n";
echo 'valido: ', json_encode(verificar($t, $segredo)['sub'] ?? null), "\\n";

[$h, $p, $s] = explode('.', $t);
$adulterado = $h . '.' . b64u(json_encode(['sub' => 'usuario-1', 'exp' => time() + 300])) . '.' . $s;
var_dump(verificar($adulterado, $segredo));
var_dump(verificar(emitir(['sub' => 'x', 'exp' => time() - 1], $segredo), $segredo));
var_dump(verificar($t, 'outro-segredo'));
$semAlg = b64u(json_encode(['alg' => 'none'])) . ".$p.";
var_dump(verificar($semAlg, $segredo));

// Saída real (PHP 8.2):
// partes: 3
// valido: "usuario-42"
// bool(false)
// bool(false)
// bool(false)
// bool(false)`),
          sl('Expiração, refresh e revogação', 'Use access token de vida CURTA (minutos) para limitar o estrago se vazar, e um refresh token de vida maior, guardado com mais cuidado e armazenado no servidor (com hash), para obter novos access tokens. Para revogar: invalide o refresh token (rotação a cada uso é boa prática), mantenha uma lista de revogação para casos críticos ou use identificador de sessão. Guarde tokens no cliente com cuidado: em navegadores, prefira cookie HttpOnly, Secure e SameSite ao armazenamento acessível por JavaScript.'),
          sl('OAuth2, OIDC e PKCE em conceito', 'OAuth2 é um protocolo de AUTORIZAÇÃO delegada: o usuário permite que um aplicativo acesse seus dados em outro serviço sem entregar a senha. OpenID Connect (OIDC) acrescenta AUTENTICAÇÃO (identidade do usuário) sobre o OAuth2. PKCE é uma proteção do fluxo de código de autorização: o cliente cria um segredo aleatório de uso único e envia seu hash na ida e o segredo original na volta, impedindo que um código interceptado seja usado por outro. Use bibliotecas consolidadas, como league/oauth2-server, Passport e Sanctum (por nome); não implemente o protocolo à mão.'),
          sl('Armadilhas comuns', '1) Aceitar o algoritmo que vem no token (ataque "none" ou troca de algoritmo). 2) Segredo fraco, no código ou compartilhado entre ambientes. 3) Token sem expiração. 4) Guardar dados sensíveis no payload. 5) Comparar a assinatura com == em vez de hash_equals. 6) Escrever o próprio sistema de assinatura em produção: o exemplo é didático, e em produção use uma biblioteca madura mantida (por nome, firebase/php-jwt ou lcobucci/jwt). Para vulnerabilidades web em profundidade, veja o curso de Segurança Web (OWASP).')
        ]
      },
      questions: [
        mcq('q1', 'O que o payload de um JWT assinado oferece em termos de sigilo?', 'd', [
          'Criptografia forte que só o servidor consegue ler, pois a chave de assinatura é secreta',
          'Sigilo garantido pela assinatura HMAC, que impede a leitura por quem não tem o segredo',
          'Proteção automática para senhas, que são embaralhadas antes de entrar no payload',
          'Nenhum: é apenas codificado em base64url e qualquer um pode lê-lo'
        ], 'A assinatura garante integridade, não confidencialidade. O payload é legível, então não deve conter dados sensíveis.'),
        mcq('q2', 'Qual função usar para comparar a assinatura esperada com a recebida?', 'a', [
          'hash_equals',
          '== entre as duas strings',
          'strcmp seguido de echo',
          'in_array'
        ], 'hash_equals compara em tempo constante. == e strcmp podem vazar informação por diferença de tempo e in_array não é indicada para isso.'),
        mcq('q3', 'O que ocorre ao alterar o payload de um token assinado, mantendo a assinatura original?', 'b', [
          'O token continua válido porque a assinatura original é a mesma e o servidor só a compara',
          'A verificação falha, pois a assinatura não corresponde ao novo conteúdo',
          'O servidor corrige a assinatura sozinho ao perceber que o conteúdo foi modificado',
          'O token passa a expirar em um dia, como medida automática de proteção do sistema'
        ], 'A assinatura é calculada sobre o conteúdo; mudar o conteúdo a invalida. Foi o que a saída mostrou (false).'),
        fill('q4', 'Complete a função do PHP que calcula o HMAC usado na assinatura HS256.', `$assinatura = ___('sha256', "$h.$p", $segredo, true);`, ['hash_hmac'], 'hash_hmac calcula o HMAC com um segredo.'),
        mcq('q5', 'Por que o verificador deve fixar o algoritmo esperado em vez de usar o que vem no cabeçalho?', 'c', [
          'Porque o cabeçalho não existe em tokens reais e só aparece em exemplos de documentação',
          'Porque o algoritmo muda a cada requisição, e o servidor não consegue prever qual será',
          'Para evitar que um atacante informe "none" ou outro algoritmo e burle a verificação',
          'Porque o PHP só suporta um algoritmo de assinatura e rejeita qualquer outro valor'
        ], 'Confiar no cabeçalho permite ataques de troca de algoritmo. O restante da afirmação é falso.'),
        mcq('q6', 'Qual é a vantagem de um access token de vida curta com refresh token?', 'b', [
          'Permite que o access token não tenha expiração, pois o refresh token garante a renovação',
          'Limita o estrago se o access token vazar, sem exigir novo login a cada minuto',
          'Dispensa o uso de HTTPS, porque a renovação frequente impede o roubo do token',
          'Evita a necessidade de revogação, já que os tokens acabam expirando por conta própria'
        ], 'Vida curta reduz a janela de abuso e o refresh renova. Não elimina HTTPS nem a revogação.'),
        mcq('q7', 'Qual é o papel do PKCE no fluxo OAuth2 com código de autorização?', 'a', [
          'Impedir que um código interceptado seja trocado por outro cliente, usando um segredo de uso único',
          'Criptografar o payload do JWT, para que o conteúdo só possa ser lido pelo servidor',
          'Substituir a tela de login, pois o código de autorização identifica o usuário',
          'Guardar a senha do usuário no aplicativo, de forma segura, para renovar o acesso'
        ], 'PKCE amarra o código ao cliente que o pediu. Não criptografa JWT, não substitui o login e senha não deve ser guardada.'),
        fill('q8', 'Complete a sigla do protocolo que acrescenta autenticação (identidade) sobre o OAuth2.', `// ___ (OpenID Connect) = identidade sobre OAuth2`, ['OIDC'], 'OIDC é o OpenID Connect, camada de identidade sobre o OAuth2.')
      ]
    },
    {
      id: 'phi-22-autorizacao-gates-policies-e-rbac',
      title: 'Autorização: gates, policies e RBAC',
      goal: 'Distinguir RBAC e ABAC, conhecer Gates, Policies e Voters por nome, checar permissão no servidor em cada requisição, entender IDOR/BOLA e auditar acessos.',
      xp: 20,
      intro: {
        slides: [
          sl('RBAC e ABAC', 'Autorização decide o que uma pessoa já identificada pode fazer. RBAC (controle por PAPÉIS): usuários têm papéis (admin, editor, cliente) e cada papel tem permissões. Simples e comum. ABAC (controle por ATRIBUTOS): a decisão usa atributos do usuário, do recurso e do contexto ("o dono do pedido, em horário comercial"). Mais flexível e mais complexo. Muitos sistemas combinam: o papel dá o acesso geral e uma regra de propriedade restringe ao próprio recurso.'),
          sl('Gates, Policies e Voters por nome', 'No Laravel, uma GATE é uma função que responde "pode?" para uma ação; uma POLICY é uma classe que reúne as regras de autorização de um model (ver, atualizar, apagar). No Symfony, VOTERS fazem o papel equivalente: cada voter vota se permite ou não. A ideia comum: centralizar a regra em um lugar e chamá-la de onde precisar (controlador, Form Request, template), em vez de espalhar ifs.', `// ilustrativo, não executado aqui (depende de Composer e do pacote)
// Laravel
if ($request->user()->cannot('update', $pedido)) { abort(403); }`),
          sl('Checar no servidor, a cada requisição', 'Esconder um botão no front-end NÃO é autorização. Um cliente pode chamar a rota diretamente. Toda ação que lê ou altera dados precisa de checagem de permissão NO SERVIDOR, em CADA requisição, mesmo que a interface não ofereça o caminho. Padrão seguro: negar por padrão (falhar fechado) e permitir apenas o que está explicitamente autorizado. O identificador do usuário vem da sessão ou do token validado, nunca de um campo enviado pelo cliente.'),
          sl('IDOR/BOLA em visão geral', 'IDOR (Insecure Direct Object Reference), também chamado BOLA (Broken Object Level Authorization) em APIs, ocorre quando o servidor entrega um recurso só porque o id foi informado (/pedidos/2), sem checar que o recurso pertence a quem pede. É uma das falhas de autorização mais comuns. Defesa: sempre verificar a propriedade ou permissão sobre o objeto, e não depender de ids difíceis de adivinhar (isso é obscuridade, não segurança). No exemplo abaixo, a versão vulnerável usa só o id; a corrigida filtra também pelo dono vindo da sessão. Veja o curso de Segurança Web (OWASP) para aprofundar.'),
          sl('Exemplo executado: checagem de propriedade', 'A primeira função confia no id (vulnerável); a segunda restringe pelo usuário autenticado. A função pode() combina papel e propriedade com match.', `<?php
declare(strict_types=1);

$pdo = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$pdo->exec('CREATE TABLE pedidos (id INTEGER PRIMARY KEY, dono_id INTEGER, total INTEGER)');
$pdo->exec('INSERT INTO pedidos VALUES (1, 10, 5000), (2, 20, 7000)');

// Vulnerável (IDOR/BOLA): confia só no id vindo da URL
function pedidoInseguro(PDO $pdo, int $id): ?array {
    $s = $pdo->prepare('SELECT * FROM pedidos WHERE id = ?'); $s->execute([$id]);
    return $s->fetch() ?: null;
}
// Corrigido: o dono vem da sessão/autenticação, não da requisição
function pedidoDoUsuario(PDO $pdo, int $id, int $usuarioId): ?array {
    $s = $pdo->prepare('SELECT * FROM pedidos WHERE id = ? AND dono_id = ?'); $s->execute([$id, $usuarioId]);
    return $s->fetch() ?: null;
}
$usuarioLogado = 10;
echo 'inseguro, pedido de outro: ', json_encode(pedidoInseguro($pdo, 2)), "\\n";
echo 'corrigido, pedido de outro: ', json_encode(pedidoDoUsuario($pdo, 2, $usuarioLogado)), "\\n";
echo 'corrigido, pedido próprio: ', json_encode(pedidoDoUsuario($pdo, 1, $usuarioLogado)), "\\n";

// Policy simples: papel (RBAC) + propriedade
function pode(array $user, string $acao, array $pedido): bool {
    return match (true) {
        in_array('admin', $user['papeis'], true) => true,
        $acao === 'ver' => $pedido['dono_id'] === $user['id'],
        default => false,
    };
}
$ana = ['id' => 10, 'papeis' => ['cliente']];
var_dump(pode($ana, 'ver', ['dono_id' => 10]), pode($ana, 'ver', ['dono_id' => 20]), pode($ana, 'apagar', ['dono_id' => 10]));

// Saída real (PHP 8.2):
// inseguro, pedido de outro: {"id":2,"dono_id":20,"total":7000}
// corrigido, pedido de outro: null
// corrigido, pedido próprio: {"id":1,"dono_id":10,"total":5000}
// bool(true)
// bool(false)
// bool(false)`),
          sl('Auditoria', 'Registre decisões sensíveis: quem tentou fazer o quê, quando e com qual resultado (inclusive negações), para investigar abusos. Cuide da privacidade: use identificadores internos em vez de dados pessoais, defina por quanto tempo guardar (retenção) e restrinja o acesso aos logs. A LGPD (visão geral; não substitui orientação jurídica) pede finalidade, necessidade e segurança no tratamento de dados pessoais, o que se aplica também a logs.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença principal entre RBAC e ABAC?', 'd', [
          'RBAC decide por senhas e ABAC decide por tokens, e ambos servem para autenticar',
          'RBAC só vale para APIs, enquanto ABAC só se aplica a sites com sessão',
          'Não há diferença, pois são dois nomes diferentes para o mesmo modelo de permissões',
          'RBAC decide por papéis; ABAC decide por atributos do usuário, do recurso e do contexto'
        ], 'RBAC usa papéis e ABAC usa atributos. As outras alternativas misturam conceitos.'),
        mcq('q2', 'Um botão "Apagar" foi escondido do usuário comum na interface. A rota de exclusão deve checar permissão?', 'c', [
          'Não, pois o botão escondido já impede que o usuário comum execute a exclusão',
          'Sim, mas basta checar no front-end, onde a interface já conhece o usuário',
          'Sim, no servidor, pois a rota pode ser chamada diretamente',
          'Não, pois o token do usuário já garante a permissão de cada ação feita'
        ], 'A interface não é barreira de segurança. Só a checagem no servidor impede o acesso direto.'),
        mcq('q3', 'O que é IDOR (ou BOLA)?', 'a', [
          'Entregar um recurso apenas pelo id, sem verificar se pertence a quem pede',
          'Um ataque que derruba o servidor com excesso de requisições simultâneas',
          'Uma falha de formatação de datas que mistura dia e mês nas respostas',
          'Um erro de compilação do PHP que aparece ao carregar a classe de pedidos'
        ], 'IDOR é falha de autorização no nível do objeto. Derrubar o servidor é negação de serviço.'),
        fill('q4', 'Complete a condição que restringe o pedido ao dono autenticado, vindo da sessão.', `SELECT * FROM pedidos WHERE id = ? AND ___ = ?   -- dono_id vindo da sessão`, ['dono_id'], 'Filtrar por dono_id (do usuário autenticado) garante que só o proprietário acesse seu pedido.'),
        mcq('q5', 'De onde deve vir o identificador do usuário usado na checagem de propriedade?', 'd', [
          'De um campo escondido do formulário',
          'De um parâmetro da URL',
          'De um cookie sem assinatura que o cliente pode editar',
          'Da sessão ou do token validado no servidor'
        ], 'Dados enviados pelo cliente podem ser forjados; só a identidade validada pelo servidor é confiável.'),
        mcq('q6', 'Ids longos e aleatórios nos recursos resolvem o IDOR por si sós?', 'c', [
          'Sim, pois ninguém consegue adivinhar um id longo e aleatório, e isso basta para proteger',
          'Sim, desde que o id esteja codificado em base64 antes de aparecer na URL',
          'Não, pois ainda é preciso verificar a permissão; id difícil é só obscuridade',
          'Não, mas só quando os ids forem curtos o bastante para serem adivinhados'
        ], 'Ids imprevisíveis ajudam, mas não substituem a checagem de autorização no servidor.'),
        mcq('q7', 'O que a política "negar por padrão" significa?', 'b', [
          'Negar os acessos, inclusive os de administradores, até haver uma regra nova',
          'Permitir só o que foi explicitamente autorizado e negar o restante',
          'Permitir tudo e negar os casos que já foram identificados como perigosos',
          'Registrar tudo no log sem decidir nada, deixando a análise para depois do acesso'
        ], 'Falhar fechado é permitir apenas o previsto. As outras opções descrevem comportamentos diferentes.'),
        fill('q8', 'Complete o nome da classe do Laravel que reúne as regras de autorização de um model.', `// Classe que concentra as regras de autorização de um model: ___`, ['Policy'], 'A Policy concentra regras de autorização do model; a Gate é uma função isolada.')
      ]
    },
    {
      id: 'phi-23-bancos-avancados-indices-e-n-mais-1',
      title: 'Bancos avançados: índices e N+1',
      goal: 'Entender índices e planos de consulta com EXPLAIN, contar consultas do N+1 e a versão em lote, paginação por cursor, locks e deadlocks.',
      xp: 20,
      intro: {
        slides: [
          sl('Índices', 'Um índice é uma estrutura auxiliar que permite ao banco achar linhas sem ler a tabela inteira, como o índice remissivo de um livro. Acelera WHERE, JOIN e ORDER BY sobre as colunas indexadas. Custo: ocupa espaço e deixa INSERT, UPDATE e DELETE um pouco mais lentos, pois o índice também é atualizado. Crie índices para colunas muito filtradas e de chaves estrangeiras, e não em todas as colunas.'),
          sl('Plano de consulta com EXPLAIN', 'EXPLAIN mostra COMO o banco pretende executar a consulta (o plano). No SQLite, EXPLAIN QUERY PLAN diz se ele fará SCAN (varredura da tabela inteira) ou SEARCH USING INDEX (busca pelo índice). Em outros bancos o nome e a saída variam (EXPLAIN, EXPLAIN ANALYZE). Antes de otimizar, meça: leia o plano, crie o índice e confira de novo, como no exemplo executado a seguir.'),
          sl('N+1 contado de verdade', 'O N+1 é buscar uma lista (1 consulta) e depois, em um laço, fazer uma consulta por item (N consultas). O exemplo conta as consultas com um contador: com 5 autores o laço faz 6 consultas; a versão em lote, com um IN e GROUP BY, faz apenas 2. Para montar o IN, só os marcadores ? são concatenados, e os valores seguem como parâmetros (consulta preparada), nunca concatenados.', `<?php
declare(strict_types=1);

$pdo = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$pdo->exec('CREATE TABLE autores (id INTEGER PRIMARY KEY, nome TEXT)');
$pdo->exec('CREATE TABLE livros (id INTEGER PRIMARY KEY, autor_id INTEGER, titulo TEXT)');
$pdo->beginTransaction();
for ($i = 1; $i <= 5; $i++) { $pdo->exec("INSERT INTO autores VALUES ($i, 'Autor $i')"); }
for ($i = 1; $i <= 1000; $i++) { $pdo->exec('INSERT INTO livros VALUES (' . $i . ', ' . (($i % 5) + 1) . ", 'Livro $i')"); }
$pdo->commit();

function plano(PDO $pdo, string $sql): string {
    return implode(' | ', array_column($pdo->query("EXPLAIN QUERY PLAN $sql")->fetchAll(), 'detail'));
}
$q = 'SELECT * FROM livros WHERE autor_id = 3';
echo 'sem índice: ', plano($pdo, $q), "\\n";
$pdo->exec('CREATE INDEX idx_livros_autor ON livros (autor_id)');
echo 'com índice: ', plano($pdo, $q), "\\n";

// N+1: contando consultas
$consultas = 0;
function consulta(PDO $pdo, string $sql, array $p = []): array {
    global $consultas; $consultas++;
    $s = $pdo->prepare($sql); $s->execute($p);
    return $s->fetchAll();
}

$autores = consulta($pdo, 'SELECT * FROM autores');
foreach ($autores as $a) { consulta($pdo, 'SELECT COUNT(*) c FROM livros WHERE autor_id = ?', [$a['id']]); }
echo "N+1: $consultas consultas\\n";

$consultas = 0;
$ids = array_column(consulta($pdo, 'SELECT id FROM autores'), 'id');
$marcas = implode(',', array_fill(0, count($ids), '?'));   // só "?" é concatenado, nunca dados
consulta($pdo, "SELECT autor_id, COUNT(*) c FROM livros WHERE autor_id IN ($marcas) GROUP BY autor_id", $ids);
echo "em lote: $consultas consultas\\n";

// Paginação por cursor (keyset): usa o último id visto, não OFFSET
$pag = consulta($pdo, 'SELECT id FROM livros WHERE id > ? ORDER BY id LIMIT 3', [990]);
echo 'próxima página: ', implode(',', array_column($pag, 'id')), "\\n";

// Saída real (PHP 8.2; o texto exato do plano pode variar conforme a versão do SQLite):
// sem índice: SCAN livros
// com índice: SEARCH livros USING INDEX idx_livros_autor (autor_id=?)
// N+1: 6 consultas
// em lote: 2 consultas
// próxima página: 991,992,993`),
          sl('Paginação por cursor', 'OFFSET grande é lento: o banco precisa percorrer e descartar todas as linhas anteriores (LIMIT 10 OFFSET 100000). A paginação por CURSOR (keyset) usa o último valor visto: WHERE id > ? ORDER BY id LIMIT 10. Com índice em id, cada página custa o mesmo, e não pula nem repete itens quando entram novos registros. Limitação: não permite saltar direto para a página 50.'),
          sl('Locks e deadlocks em conceito', 'Quando duas transações mexem nos mesmos dados, o banco usa LOCKS (travas) para manter a consistência: uma espera a outra. DEADLOCK é quando duas transações esperam uma pela outra, em ciclo (A trava a linha 1 e quer a 2, enquanto B trava a 2 e quer a 1). O banco detecta e aborta uma delas com erro. Boas práticas: transações curtas, acesso às linhas sempre na mesma ordem e, ao receber erro de deadlock, repetir a transação. Ilustrativo: o SQLite em memória do exemplo não reproduz deadlock entre várias conexões.')
        ]
      },
      questions: [
        mcq('q1', 'O que significa SCAN no plano de consulta do SQLite?', 'd', [
          'O banco usa um índice para localizar as linhas',
          'O banco recusou a consulta',
          'O banco guardou o resultado em cache',
          'O banco varre a tabela inteira para achar as linhas'
        ], 'SCAN é varredura completa; SEARCH USING INDEX é a busca por índice.'),
        mcq('q2', 'Qual é um custo de criar índices?', 'c', [
          'Impedem consultas com WHERE de funcionar, pois o banco passa a usar só o índice',
          'Fazem o banco ignorar as chaves estrangeiras e a integridade entre as tabelas',
          'Ocupam espaço e tornam INSERT, UPDATE e DELETE um pouco mais lentos',
          'Deixam os SELECT mais lentos, mesmo os que usam as colunas indexadas'
        ], 'O índice precisa ser mantido a cada escrita. Ele ajuda os SELECT bem direcionados e não desliga WHERE ou chaves.'),
        mcq('q3', 'Em um laço sobre 5 autores com uma consulta de contagem para cada um, quantas consultas há, contando a da lista?', 'a', [
          '6',
          '5',
          '2',
          '1'
        ], 'Uma consulta para a lista mais uma por autor: 6. A versão em lote faz 2.'),
        fill('q4', 'Complete a cláusula usada na paginação por cursor com o último id visto.', `SELECT id FROM livros WHERE id ___ ? ORDER BY id LIMIT 3`, ['>'], 'A paginação por cursor busca registros com id maior que o último visto.'),
        mcq('q5', 'Por que OFFSET alto é lento?', 'b', [
          'O OFFSET desliga os índices do banco inteiro',
          'O banco precisa percorrer e descartar todas as linhas anteriores',
          'O OFFSET duplica os registros em memória',
          'O OFFSET só funciona em tabelas pequenas por limite do PHP'
        ], 'O custo cresce com o deslocamento. O offset não desliga índices e o limite não é do PHP.'),
        mcq('q6', 'No exemplo em lote, o que é concatenado ao montar o IN?', 'a', [
          'Apenas marcadores ?, com os valores enviados como parâmetros',
          'Os ids lidos do usuário diretamente na consulta',
          'O resultado de uma consulta anterior, convertido em texto e colado dentro do SQL',
          'O texto digitado no formulário, já escapado com addslashes antes de montar'
        ], 'Concatenar só marcadores mantém os dados separados do SQL, evitando injeção. Os valores nunca entram no texto da consulta.'),
        mcq('q7', 'O que é um deadlock?', 'c', [
          'Uma consulta lenta que acaba sozinha depois de algum tempo de espera',
          'Um índice corrompido que impede o banco de ler as linhas da tabela',
          'Duas transações esperando uma pela outra em ciclo, até o banco abortar uma',
          'Uma conexão fechada pelo cliente no meio de uma transação aberta'
        ], 'Deadlock é espera circular entre transações. Consultas lentas e índices corrompidos são problemas distintos.'),
        fill('q8', 'Complete o comando que mostra o plano de execução de uma consulta no SQLite (EXPLAIN QUERY ___).', `EXPLAIN QUERY ___ SELECT * FROM livros WHERE autor_id = 3`, ['PLAN'], 'EXPLAIN QUERY PLAN mostra se o SQLite faz SCAN ou usa um índice.')
      ]
    },
    {
      id: 'phi-51-nosql-e-mongodb-com-php',
      title: 'NoSQL e MongoDB com PHP',
      goal: 'Entender documentos x tabelas, quando NoSQL faz sentido, como modelar (embutir x referenciar), os cuidados com consistência, índices, injeção NoSQL e dados pessoais, e quando preferir o relacional.',
      xp: 20,
      intro: {
        slides: [
          sl('Documentos em vez de tabelas', 'Bancos relacionais guardam linhas em tabelas com colunas fixas e ligam tabelas por chaves. Bancos de documentos, como o MongoDB, guardam DOCUMENTOS: estruturas parecidas com JSON (internamente em um formato binário chamado BSON) agrupadas em COLEÇÕES, que fazem papel parecido com o de tabelas. Um documento pode conter listas e objetos aninhados, e documentos da mesma coleção não precisam ter exatamente os mesmos campos (esquema flexível). Isso não dispensa disciplina: se cada documento tiver os campos que quiser, o código fica cheio de "se existir o campo". Defina um formato esperado e valide na aplicação (o MongoDB também oferece validação de esquema, conferir a documentação). "NoSQL" é um guarda-chuva (documentos, chave-valor, colunas, grafos); aqui o foco é documentos. O exemplo mostra um pedido com itens embutidos e outro com referências, em PHP puro (arrays viram JSON).', `<?php
declare(strict_types=1);
$embutido = ['_id' => 1, 'cliente' => 'Cliente Exemplo', 'itens' => [['sku' => 'A1', 'qtd' => 2], ['sku' => 'B7', 'qtd' => 1]]];
$ref = ['_id' => 1, 'clienteId' => 10, 'itemIds' => [100, 101]];
echo json_encode($embutido, JSON_UNESCAPED_UNICODE), "\\n", json_encode($ref), "\\n";

// Saída real (executado com o PHP do XAMPP):
// {"_id":1,"cliente":"Cliente Exemplo","itens":[{"sku":"A1","qtd":2},{"sku":"B7","qtd":1}]}
// {"_id":1,"clienteId":10,"itemIds":[100,101]}`),
          sl('Quando NoSQL faz sentido', 'Documentos combinam bem com dados semiestruturados ou que variam de um registro para outro (catálogo de produtos com atributos diferentes por categoria), com dados lidos quase sempre "inteiros" (um pedido com seus itens), com grande volume de escrita e com necessidade de escalar horizontalmente. Combinam mal com dados fortemente relacionados, com muitas junções e relatórios livres, e com regras que exigem integridade entre várias entidades ao mesmo tempo (transferências entre contas, estoque e financeiro). O argumento "é mais moderno" ou "não preciso modelar" não é motivo: a modelagem continua necessária, só muda de forma. Antes de escolher, escreva as consultas mais importantes do sistema e veja qual modelo as atende com menos esforço.'),
          sl('Modelagem: embutir x referenciar', 'A decisão central é EMBUTIR (guardar o dado dentro do documento) ou REFERENCIAR (guardar só o identificador e buscar o outro documento depois). Embutir é bom quando os dados são lidos juntos, a lista é pequena e limitada e o dado embutido pertence só àquele documento (itens de um pedido). Referenciar é melhor quando o dado é compartilhado (o cadastro de um cliente usado em milhares de pedidos), cresce sem limite (todos os comentários de um post) ou muda com frequência. Embutir duplica informação: se o nome do cliente é copiado em cada pedido, corrigi-lo exige atualizar vários documentos, e em alguns casos a cópia é desejada (o endereço de entrega "congelado" no pedido). Há também um limite de tamanho por documento (conferir na documentação), então listas sem teto não devem ser embutidas. Erro comum: modelar como no relacional (referência para tudo) e perder a vantagem, ou embutir tudo e criar documentos gigantes.'),
          sl('Consistência e índices', 'Em bancos distribuídos há um equilíbrio entre consistência (todos veem o mesmo dado agora) e disponibilidade/escala. Com réplicas, uma leitura pode devolver um dado levemente desatualizado, dependendo das opções de leitura e de escrita (garantia de gravação, "write concern", e preferência de leitura, "read concern" e "read preference": conferir a documentação). Operações em UM documento costumam ser atômicas, e por isso modelar o que muda junto dentro do mesmo documento ajuda. Transações entre vários documentos existem em versões recentes do MongoDB, com custo de desempenho e restrições; se você depende delas o tempo todo, é sinal de que o relacional talvez sirva melhor. Índices funcionam como no que você viu em "Bancos avançados": sem índice, um filtro percorre a coleção inteira. Crie índices para os campos filtrados e ordenados com frequência (inclusive compostos), lembrando que cada índice custa espaço e deixa a escrita mais lenta. Existe também índice com tempo de vida (TTL), que apaga documentos após um prazo, útil para retenção de logs e sessões.'),
          sl('MongoDB com PHP: extensão e biblioteca', 'Para usar MongoDB em PHP, a combinação habitual é a extensão mongodb (o driver de baixo nível, instalada no servidor) e a biblioteca mongodb/mongodb via Composer (uma API mais amigável, com Client, Database e Collection). O PHP usado aqui não tem a extensão instalada, então o código abaixo é ILUSTRATIVO, NÃO EXECUTADO AQUI. Repare que a string de conexão vem de variável de ambiente (ela contém usuário e senha e nunca vai para o repositório), que o filtro usa um valor com tipo forçado e que existe um índice para a busca.', `<?php
declare(strict_types=1);
// ilustrativo, não executado aqui (sem extensão mongodb)
use MongoDB\\Client;

$cliente = new Client(getenv('MONGO_URI'));   // <SEGREDO> fora do código
$pedidos = $cliente->loja->pedidos;

$pedidos->createIndex(['clienteId' => 1, 'criadoEm' => -1]);   // índice composto

$meusPedidos = $pedidos->find(
    ['clienteId' => (int) $clienteId],        // tipo forçado, nada de array da entrada
    ['limit' => 20, 'sort' => ['criadoEm' => -1]]
);`),
          sl('Injeção NoSQL: operadores vindos da entrada', 'Em consultas de documento, o filtro é um array: [\'email\' => \'valor\']. Os operadores também são chaves do array, e começam com $ (por exemplo, "diferente de" ou "maior que"). O problema nasce no PHP: se a requisição enviar email[chave]=valor, o PHP transforma $_GET[\'email\'] em um ARRAY, não em string. Se o código copia isso direto para o filtro, o cliente passa a controlar o OPERADOR da consulta, e a pergunta "email igual a este valor" pode virar outra, bem mais ampla. Chamamos isso de injeção NoSQL. O exemplo a seguir simula a entrada com um array (sem enviar payload nenhum) e mostra só o filtro que seria montado. A correção é a mesma da regra geral: validar o TIPO e o formato antes de montar o filtro (aqui, is_string e filter_var), com lista de permissão, e jamais repassar $_GET ou $_POST direto. Sobre o contexto geral de injeções, veja o curso de Segurança Web.', `<?php
declare(strict_types=1);
// Entrada simulada: o cliente mandou usuario[chave]=valor, e o PHP vira array
$get = ['email' => ['$ne' => 'x']];   // esperado: string
function filtroIngenuo(array $get): array { return ['email' => $get['email']]; }
function filtroSeguro(array $get): array {
    $email = $get['email'] ?? null;
    if (!is_string($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('email invalido');
    } 
    return ['email' => $email];
}
echo json_encode(filtroIngenuo($get)), "\\n";
try { filtroSeguro($get); } catch (InvalidArgumentException $e) { echo 'rejeitado: ', $e->getMessage(), "\\n"; }
echo json_encode(filtroSeguro(['email' => 'usuario@example.com'])), "\\n";

// Saída real (executado com o PHP do XAMPP):
// {"email":{"$ne":"x"}}
// rejeitado: email invalido
// {"email":"usuario@example.com"}`),
          sl('Privacidade e quando preferir o relacional', 'Documentos tendem a juntar muita informação em um lugar só, e isso pede cuidado com dados pessoais (LGPD, Lei 13.709/2018, em visão geral; não substitui orientação jurídica). Minimize: guarde só os campos necessários. Evite copiar o mesmo dado pessoal (CPF, e-mail) em vários documentos embutidos: depois, apagar ou anonimizar a pessoa vira uma caçada. Defina retenção, com índice TTL ou rotina de limpeza para o que tem prazo. Proteja o acesso: o MongoDB deve exigir autenticação, não ficar exposto à internet, e as credenciais ficam em variáveis de ambiente. Registre logs sem dados pessoais. Quanto à escolha, prefira o relacional quando houver integridade forte entre várias entidades, transações frequentes, relatórios livres com junções ou uma equipe que domina SQL e não tem motivo claro para trocar. Muitos sistemas usam os dois: relacional para o núcleo transacional e documentos para catálogo, eventos ou conteúdo flexível.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal diferença entre uma tabela relacional e uma coleção de documentos, como no MongoDB?', 'd', ['A coleção só aceita campos de texto, enquanto a tabela relacional aceita números, datas e outros tipos de dado', 'A coleção dispensa qualquer validação, pois o banco corrige automaticamente os dados inválidos que chegarem', 'A coleção fica guardada obrigatoriamente na memória, enquanto a tabela fica gravada em disco de forma durável', 'Documentos com estrutura aninhada e esquema flexível, em vez de linhas com colunas fixas'], 'O documento agrupa dados relacionados em estrutura aninhada e admite campos que variam. As demais respostas atribuem à coleção limitações ou comportamentos que ela não tem: ela aceita vários tipos, não corrige dados sozinha e não é necessariamente só de memória.'),
        mcq('q2', 'Um pedido tem de um a cinco itens, que são lidos junto com o pedido e não pertencem a nenhum outro documento. Qual modelagem é mais adequada?', 'b', ['Guardar cada item em uma coleção separada e referenciar por id, repetindo o desenho de um banco relacional', 'Embutir os itens no documento do pedido, porque são poucos, limitados e lidos juntos', 'Criar um documento para cada campo do pedido, para que cada informação possa ser alterada isoladamente', 'Embutir os pedidos dentro do cadastro do cliente, mesmo que a lista cresça sem limite algum'], 'Dados pequenos, limitados e lidos juntos são o caso clássico de embutir. Referenciar tudo recria o relacional sem ganho, quebrar o pedido em documentos por campo só complica a leitura, e embutir uma lista sem limite cria documentos gigantes.'),
        mcq('q3', 'Um endpoint monta o filtro com $get[\'email\'] direto, e a requisição trouxe email como um array com uma chave que começa com $. Qual é o problema?', 'a', ['O cliente passa a controlar o operador da consulta e muda o sentido do filtro', 'O PHP converte o array em string e a busca deixa de encontrar resultados, sem outras consequências', 'O banco recusa qualquer filtro que contenha arrays, então o endpoint passa a devolver um erro de validação', 'A consulta fica um pouco mais lenta, mas o resultado devolvido continua sendo exatamente o esperado'], 'Chaves iniciadas por $ são operadores, e se o array da entrada vai direto para o filtro, quem envia define a lógica. O PHP não converte o array em string nesse ponto, o banco aceita o filtro (por isso o risco) e o resultado deixa de ser o esperado.'),
        fill('q4', 'Complete a função que confirma que o valor recebido é texto antes de montar o filtro.', `$email = $get['email'] ?? null;
if (!___($email)) {
    throw new InvalidArgumentException('email invalido');
}`, ['is_string'], 'is_string devolve verdadeiro apenas para strings; arrays vindos da entrada são rejeitados.'),
        mcq('q5', 'Um sistema precisa registrar transferências entre contas, com garantia de que débito e crédito aconteçam juntos e com relatórios que cruzam várias entidades. O que a lição indica?', 'c', ['Usar documentos e embutir as contas em um único documento gigante para que a gravação fique atômica', 'Usar documentos e confiar na consistência eventual das réplicas para chegar ao saldo final correto', 'Preferir o banco relacional, que atende bem a integridade entre várias entidades, as transações e as junções dos relatórios', 'Guardar os saldos em arquivos de texto, porque assim o problema de consistência deixa de existir'], 'Integridade entre entidades, transações frequentes e relatórios com junções favorecem o relacional. Um documento gigante com todas as contas não escala, a consistência eventual não serve para saldo e arquivos de texto não resolvem concorrência.'),
        mcq('q6', 'Uma equipe copia o CPF e o e-mail do cliente dentro de cada pedido embutido. Qual é o risco de privacidade?', 'd', ['O MongoDB bloqueia por padrão a gravação de dados pessoais em documentos embutidos dentro de outros', 'O CPF deixa de ser considerado dado pessoal quando está dentro de um documento aninhado na coleção', 'Não há risco, já que o banco criptografa automaticamente todo campo chamado cpf antes de gravar', 'Atender um pedido de apagamento exige achar e alterar a cópia em muitos documentos'], 'Duplicar dado pessoal multiplica os lugares a corrigir ou apagar, o que contraria a minimização. O banco não bloqueia nem criptografa campos por conta própria, e o CPF continua sendo dado pessoal onde estiver.'),
        mcq('q7', 'Por que criar um índice para um campo que aparece em filtros frequentes de uma coleção grande?', 'b', ['O índice impede que dois usuários leiam o mesmo documento ao mesmo tempo, evitando conflitos de leitura', 'Evita varrer a coleção inteira em cada busca, ao custo de espaço e de escrita mais lenta', 'O índice substitui a necessidade de validar a entrada, já que bloqueia automaticamente os valores inválidos', 'O índice faz o documento caber melhor no limite de tamanho permitido pelo banco para cada registro'], 'Índices evitam a varredura completa, com o preço de espaço e de escrita. Eles não controlam concorrência de leitura, não validam dados e não alteram o tamanho do documento.'),
        fill('q8', 'Complete o verbo da modelagem: guardar só o identificador do cliente em vez de copiar os dados dele é ___ o cliente (embutir ou referenciar).', `// ['clienteId' => 10]  guarda só o id: isso é ___ o cliente`, ['referenciar', 'referência', 'referencia'], 'Guardar apenas o id e buscar o outro documento depois é referenciar; embutir seria copiar os dados dentro do documento.')
      ]
    },
    {
      id: 'phi-24-migrations-e-seeds',
      title: 'Migrations e seeds',
      goal: 'Versionar o esquema com migrações, entender ordem e rollback, usar seeds só com dados fictícios, alterar sem derrubar o serviço e conhecer as ferramentas por nome.',
      xp: 20,
      intro: {
        slides: [
          sl('Por que migrações', 'Alterar o banco à mão em cada ambiente leva a diferenças e erros. MIGRAÇÃO é um arquivo versionado, junto do código, que descreve uma mudança no esquema (criar tabela, adicionar coluna). Um controle registra quais já rodaram. Assim qualquer ambiente (desenvolvimento, teste, produção) chega ao mesmo estado aplicando as migrações pendentes, na mesma ordem. O esquema vira parte do histórico do repositório.'),
          sl('Ordem, up e down', 'Cada migração tem um nome que define a ORDEM (001_criar_usuarios, 002_adicionar_ativo, ou carimbo de data). O método "up" aplica a mudança e o "down" a desfaz (rollback). O executor consulta a tabela de controle, roda só as pendentes e registra cada uma. Rodar de novo não repete nada (idempotente). Cuidado: depois que uma migração foi aplicada em produção, não a edite; crie outra. Alguns rollbacks perdem dados (apagar coluna), então descer em produção exige cuidado.'),
          sl('Mini executor executado', 'Este código implementa o essencial sobre SQLite em memória: tabela de controle, ordem por nome, up e down, e um seed fictício. SQLite em memória aceita DROP COLUMN apenas em versões recentes; a saída abaixo é a real deste ambiente.', `<?php
declare(strict_types=1);

$pdo = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->exec('CREATE TABLE migracoes (versao TEXT PRIMARY KEY)');

$migracoes = [
    '001_criar_usuarios' => [
        'up'   => 'CREATE TABLE usuarios (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)',
        'down' => 'DROP TABLE usuarios',
    ],
    '002_adicionar_ativo' => [
        'up'   => 'ALTER TABLE usuarios ADD COLUMN ativo INTEGER NOT NULL DEFAULT 1',
        'down' => 'ALTER TABLE usuarios DROP COLUMN ativo',
    ],
];
ksort($migracoes);   // a ordem do nome define a ordem de execução

function aplicadas(PDO $pdo): array {
    return $pdo->query('SELECT versao FROM migracoes ORDER BY versao')->fetchAll(PDO::FETCH_COLUMN);
}
function subir(PDO $pdo, array $migracoes): void {
    foreach ($migracoes as $versao => $m) {
        if (in_array($versao, aplicadas($pdo), true)) { continue; }
        $pdo->exec($m['up']);
        $pdo->prepare('INSERT INTO migracoes (versao) VALUES (?)')->execute([$versao]);
        echo "aplicada $versao\\n";
    }
}
function descer(PDO $pdo, array $migracoes): void {
    $feitas = aplicadas($pdo);
    if ($feitas === []) { echo "nada a desfazer\\n"; return; }
    $ultima = end($feitas);
    $pdo->exec($migracoes[$ultima]['down']);
    $pdo->prepare('DELETE FROM migracoes WHERE versao = ?')->execute([$ultima]);
    echo "revertida $ultima\\n";
}

subir($pdo, $migracoes);
subir($pdo, $migracoes);                 // idempotente: nada novo a aplicar
descer($pdo, $migracoes);
echo implode(',', aplicadas($pdo)), "\\n";

// Seed só com dados fictícios
$pdo->prepare('INSERT INTO usuarios (nome) VALUES (?)')->execute(['Usuária Exemplo']);
echo $pdo->query('SELECT COUNT(*) FROM usuarios')->fetchColumn(), " usuário(s) fictício(s)\\n";

// Saída real (PHP 8.2):
// aplicada 001_criar_usuarios
// aplicada 002_adicionar_ativo
// revertida 002_adicionar_ativo
// 001_criar_usuarios
// 1 usuário(s) fictício(s)`),
          sl('Seeds: só dados fictícios', 'Seed é um script que insere dados iniciais. Há dois tipos: dados de REFERÊNCIA necessários ao sistema (lista de países, papéis) e dados de DESENVOLVIMENTO para testar. Estes devem ser sempre fictícios (nomes de exemplo, usuario@example.com), nunca cópia de dados reais de clientes, nem em banco de teste: dados pessoais reais fora de produção ferem a minimização e ampliam o risco (LGPD, em visão geral; não substitui orientação jurídica). Senhas de seed, se existirem, devem ser geradas e nunca fixas e conhecidas em produção.'),
          sl('Alterações sem derrubar o serviço', 'Uma migração que bloqueia uma tabela grande pode derrubar o sistema. Estratégia expandir-e-contrair: 1) EXPANDIR: adicione a coluna nova (anulável ou com padrão) sem remover a antiga; 2) publique o código que escreve nos dois e lê do novo; 3) migre os dados antigos em lotes pequenos; 4) CONTRAIR: remova a coluna antiga numa publicação posterior. Evite renomear ou apagar colunas em uma só etapa enquanto versões antigas do código ainda rodam. Faça backup antes e teste a migração numa cópia.'),
          sl('Ferramentas por nome', 'Laravel: migrations do próprio framework (php artisan migrate). Symfony e Doctrine: Doctrine Migrations. Fora de frameworks: Phinx e Flyway (por nome). Todas seguem a mesma ideia do mini executor: arquivos versionados, tabela de controle, ordem e rollback. Em equipe, rode as migrações como parte do deploy automatizado, e não à mão no servidor.')
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem de usar migrações versionadas?', 'b', [
          'O banco de dados passa a dispensar índices, pois o esquema fica sempre atualizado',
          'Todos os ambientes chegam ao mesmo esquema aplicando as mesmas mudanças na mesma ordem',
          'As consultas ficam automaticamente mais rápidas depois de cada migração aplicada',
          'Os dados de produção são copiados para o ambiente de teste'
        ], 'Migrações padronizam o esquema entre ambientes. Elas não substituem índices, não aceleram consultas e copiar dados de produção é uma má prática.'),
        mcq('q2', 'Para que serve a tabela de controle de migrações?', 'd', [
          'Guardar os dados dos usuários cadastrados para que possam ser migrados depois',
          'Armazenar as senhas dos usuários com hash para uso nos próximos logins',
          'Listar as consultas lentas para que sejam otimizadas na migração seguinte',
          'Registrar quais migrações já foram aplicadas, para não repeti-las'
        ], 'O registro permite rodar apenas as pendentes. Não guarda dados de usuários, senhas nem consultas lentas.'),
        mcq('q3', 'Uma migração já foi aplicada em produção e você percebeu um erro. O que fazer?', 'd', [
          'Editar o arquivo antigo e rodar de novo',
          'Apagar a tabela de controle',
          'Alterar o banco à mão sem registrar',
          'Criar uma nova migração que corrija o problema'
        ], 'Migrações aplicadas são históricas; a correção vai em uma nova. Editar o antigo ou mexer à mão cria divergência entre ambientes.'),
        fill('q4', 'Complete o nome do método que desfaz a migração (rollback).', `// up aplica a mudança; ___ desfaz (no exemplo, a chave 'down')`, ['down'], 'O método down desfaz o que o up fez.'),
        mcq('q5', 'Quais dados são adequados para um seed de desenvolvimento?', 'b', [
          'Uma cópia dos clientes reais de produção',
          'Dados fictícios, como usuario@example.com e nomes de exemplo',
          'CPFs e e-mails reais coletados de colegas',
          'A base de produção inteira anonimizada à mão e sem revisão'
        ], 'Dados fictícios evitam risco a pessoas reais. Copiar dados reais ou fazer anonimização sem revisão fere a minimização.'),
        mcq('q6', 'Qual é a estratégia mais segura para trocar uma coluna usada por versões antigas do código?', 'a', [
          'Expandir, migrar os dados em lotes e só depois remover a antiga em outra publicação',
          'Renomear a coluna de uma vez, sem aviso, e publicar o código novo no mesmo momento',
          'Apagar a coluna antiga e publicar o código que usa a nova coluna logo em seguida',
          'Bloquear a tabela até que os usuários saiam e a mudança possa ser concluída'
        ], 'Expandir e contrair mantém compatibilidade durante a transição. As demais opções podem derrubar o serviço.'),
        mcq('q7', 'Por que rodar o executor de migrações duas vezes não repete as mudanças no exemplo?', 'c', [
          'Ele apaga o banco antes de cada execução, então não há nada para repetir',
          'Ele roda em segundo plano e descarta qualquer migração já iniciada',
          'Ele consulta a tabela de controle e pula as já aplicadas',
          'Ele ignora a ordem dos nomes e escolhe as migrações em ordem aleatória'
        ], 'O controle torna a execução idempotente. Não apaga o banco, não depende de segundo plano e usa a ordem dos nomes.'),
        fill('q8', 'Complete o nome de uma ferramenta de migrações usada com Doctrine, citada por nome (Doctrine ___).', `// Doctrine ___ versiona mudanças de esquema`, ['Migrations'], 'Doctrine Migrations é a ferramenta de migração do ecossistema Doctrine.')
      ]
    },
    {
      id: 'phi-25-cache-com-redis-e-memcached',
      title: 'Cache com Redis e Memcached',
      goal: 'Aplicar o padrão cache-aside com TTL e invalidação, desenhar chaves seguras e entender os cuidados com dados pessoais e o stampede.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que usar cache',
            'Muitas requisições pedem a mesma coisa: a lista de categorias, o produto mais visto, o resultado de uma consulta pesada. Refazer o trabalho a cada requisição gasta banco, CPU e tempo. Um CACHE guarda o resultado pronto num lugar rápido (memória) para reaproveitar. Quando o dado é encontrado no cache, é um HIT; quando não é, é um MISS e a aplicação precisa buscar na fonte original (banco, API). Cache troca um pouco de frescor do dado por velocidade e menos carga: o dado guardado pode estar desatualizado.'
          ),
          sl(
            'O padrão cache-aside',
            'No cache-aside (também chamado lazy loading) a APLICAÇÃO controla tudo: 1) pergunta ao cache; 2) se deu hit, devolve; 3) se deu miss, busca na fonte, grava no cache e devolve. O cache nunca fala sozinho com o banco. A vantagem é a simplicidade: se o cache cair, a aplicação continua funcionando, só mais lenta. O erro comum é tratar o cache como fonte da verdade: ele pode sumir a qualquer momento (reinício, falta de memória), então a fonte original precisa continuar completa.',
            `$valor = $cache->get($chave);        // 1) pergunta ao cache
if ($valor === null) {                // 3) miss
    $valor = buscarNoBanco($id);      //    busca na fonte
    $cache->set($chave, $valor, 60);  //    grava por 60 segundos
}
return $valor;                        // 2) hit ou valor recém-buscado`
          ),
          sl(
            'TTL e invalidação',
            'TTL (time to live) é o tempo, em segundos, que o item pode ficar no cache; passado esse prazo ele expira e a próxima leitura dá miss. O TTL limita o quanto um dado pode ficar desatualizado. Sozinho, porém, ele deixa o usuário ver o valor antigo até expirar. Por isso, quando o dado muda (um UPDATE de preço), a aplicação também faz a INVALIDAÇÃO: apaga a chave (delete) para que a próxima leitura busque o valor novo. Regra prática: TTL como rede de segurança, invalidação explícita para mudanças que você controla. Erro comum: TTL enorme sem invalidação, deixando preços ou permissões velhos por horas.'
          ),
          sl(
            'Chaves e namespaces',
            'A chave identifica o item no cache e precisa ser previsível e única. Um padrão útil é prefixar com aplicação, versão e entidade: loja:v1:produto:7. O prefixo evita colisão entre sistemas que dividem o mesmo servidor de cache. Colocar uma VERSÃO no namespace permite invalidar tudo de uma vez: ao mudar o formato dos dados, troque v1 por v2 e as chaves antigas simplesmente deixam de ser lidas (e expiram sozinhas). Atenção a dados que variam por usuário: a chave deve incluir o identificador do usuário (loja:v1:carrinho:usuario:9). Cachear uma resposta personalizada sob uma chave GLOBAL entrega os dados de uma pessoa para outra, e esse é um vazamento real e comum.'
          ),
          sl(
            'Redis, Memcached, PSR-6 e PSR-16',
            'Redis e Memcached são servidores de cache em memória acessados pela rede (ilustrativo, não executado aqui). Memcached oferece chave-valor simples. Redis também guarda estruturas (listas, conjuntos, hashes), tem TTL por chave e persistência opcional, e por isso serve também a outros usos (sessões, filas). Para não amarrar o código a um deles, o PHP tem interfaces padrão: PSR-16 (SimpleCache) com get, set, delete e has, e PSR-6 (CacheItemPool), mais detalhada, com objetos de item. Programando contra a interface, trocar Redis por Memcached (ou por um cache em arquivo nos testes) não muda o código da aplicação.',
            `// Ilustrativo, não executado aqui: usando a interface PSR-16 (Psr\\SimpleCache\\CacheInterface)
final class CatalogoService
{
    public function __construct(private \\Psr\\SimpleCache\\CacheInterface $cache) {}

    public function produto(int $id): array
    { 
        return $this->cache->get("loja:v1:produto:$id")
            ?? $this->carregarEGuardar($id);
    } 
}`
          ),
          sl(
            'Dados pessoais em cache e stampede',
            'Cache também é um lugar onde dados ficam guardados: se você coloca nele dados pessoais (nome, endereço, pedidos), eles passam a existir fora do banco, com outro nível de proteção e outro prazo de vida. Boas práticas (LGPD, visão geral; não substitui orientação jurídica): guarde só o necessário, use TTL curto, use o id e não o e-mail na chave, e proteja o acesso ao servidor de cache com rede privada e senha. STAMPEDE é quando um item muito acessado expira e centenas de requisições dão miss ao mesmo tempo, todas indo ao banco juntas. Mitigações: lock para que só uma requisição recalcule, TTL com pequena variação aleatória (jitter) e renovar o item antes de ele expirar.'
          ),
          sl(
            'Cache-aside em PHP puro, executado',
            'Este código implementa um cache em memória com TTL controlado por um relógio simulado (assim o resultado é sempre o mesmo) e conta quantas vezes o "banco" foi consultado. Observe: duas leituras seguidas fazem uma consulta; depois de o TTL vencer, uma nova consulta; e a invalidação explícita também força a consulta.',
            `<?php
declare(strict_types=1);

final class CacheMemoria
{
    /** @var array<string, array{valor: mixed, expira: int}> */
    private array $dados = [];

    public function __construct(private int $agora = 0) {}

    public function avancar(int $segundos): void { $this->agora += $segundos; }

    public function get(string $chave): mixed
    { 
        $item = $this->dados[$chave] ?? null;
        if ($item === null || $item['expira'] <= $this->agora) {
            unset($this->dados[$chave]);
            return null; // miss
        }
        return $item['valor'];
    } 

    public function set(string $chave, mixed $valor, int $ttl): void
    { 
        $this->dados[$chave] = ['valor' => $valor, 'expira' => $this->agora + $ttl];
    } 

    public function delete(string $chave): void { unset($this->dados[$chave]); }
}

$consultasAoBanco = 0;
$buscarProduto = function (int $id) use (&$consultasAoBanco): array {
    $consultasAoBanco++;
    return ['id' => $id, 'nome' => 'Caneca', 'preco_centavos' => 3500];
};

$cache = new CacheMemoria();

function produtoComCache(CacheMemoria $cache, callable $buscar, int $id): array
{
    $chave = "loja:v1:produto:$id";          // namespace:versao:entidade:id
    $achado = $cache->get($chave);
    if ($achado !== null) {
        return $achado;                       // hit
    } 
    $dado = $buscar($id);                     // miss: vai à fonte
    $cache->set($chave, $dado, ttl: 60);      // guarda por 60 s
    return $dado;
}

produtoComCache($cache, $buscarProduto, 7);
produtoComCache($cache, $buscarProduto, 7);
echo "Consultas ao banco após 2 leituras: $consultasAoBanco\\n";

$cache->avancar(61);                          // o TTL venceu
produtoComCache($cache, $buscarProduto, 7);
echo "Consultas após o TTL vencer: $consultasAoBanco\\n";

$cache->delete('loja:v1:produto:7');          // invalidação explícita após um UPDATE
produtoComCache($cache, $buscarProduto, 7);
echo "Consultas após invalidar: $consultasAoBanco\\n";

/* Saída (executado com o PHP instalado):
Consultas ao banco após 2 leituras: 1
Consultas após o TTL vencer: 2
Consultas após invalidar: 3
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Uma página de produto roda a mesma consulta pesada a cada visita. Com cache-aside, qual é o fluxo correto da aplicação a cada requisição?', 'b', [
          'Consultar o banco primeiro e gravar no cache só se a consulta demorar mais que um limite configurado',
          'Consultar o cache; em caso de miss, buscar no banco, gravar o resultado no cache e devolvê-lo',
          'Deixar o servidor de cache buscar sozinho no banco quando faltar o item, sem a aplicação participar',
          'Gravar no cache a cada requisição, sobrescrevendo o item, e ler do banco só quando o cache cair'
        ], 'No cache-aside a aplicação comanda: pergunta ao cache e, se deu miss, vai à fonte, grava e devolve. Consultar o banco antes inverte a lógica e não alivia a carga. Buscar sozinho no banco é outro padrão (read-through), não o cache-aside. Sobrescrever a cada requisição elimina o ganho, porque o cache nunca seria lido.'),
        mcq('q2', 'Um preço foi atualizado no banco, mas o site continua mostrando o valor antigo por mais 50 minutos (o TTL é de 1 hora). Qual é a correção mais adequada?', 'd', [
          'Aumentar o TTL para várias horas, assim o item é lido menos vezes do banco e a diferença passa a ser menos notada',
          'Desligar o cache do site inteiro, já que um cache com TTL de uma hora é incapaz de mostrar preços corretos depois de qualquer alteração',
          'Trocar o Redis pelo Memcached, porque um dos dois servidores percebe sozinho que o banco foi alterado e renova a chave',
          'Apagar a chave do produto no cache logo após o UPDATE, para a próxima leitura buscar o valor novo'
        ], 'A invalidação explícita (delete da chave após a escrita) resolve o problema na origem, e o TTL continua como rede de segurança. Aumentar o TTL piora a defasagem. Desligar o cache joga fora o benefício por causa de uma falha de projeto. Nenhum dos dois servidores sabe sozinho que o banco mudou; a troca de tecnologia não corrige nada.'),
        mcq('q3', 'A rota /minha-conta devolve o nome e os pedidos de quem está logado, e alguém a cacheou com a chave pagina:minha-conta por 10 minutos. Qual é o risco?', 'a', [
          'Outra pessoa pode receber a página do usuário anterior, porque a chave não identifica quem está acessando',
          'O cache vai expirar rápido demais com um TTL de dez minutos, obrigando muitas consultas ao banco e aumentando o custo de cada página',
          'A chave usa dois-pontos para separar partes, e esse caractere não é aceito pelo Redis nem pelo Memcached em nomes de chaves',
          'O Redis não consegue guardar texto com acentos, então o nome do usuário ficaria corrompido ao voltar do cache'
        ], 'Uma chave global para conteúdo personalizado serve o mesmo dado a todos: vazamento de dados pessoais. A solução é incluir o id do usuário na chave ou não cachear essa resposta. Dez minutos não é um TTL curto demais, e os servidores aceitam dois-pontos (é um padrão usado em namespaces) e guardam acentos sem problema.'),
        fill('q4', 'O código abaixo roda logo depois de atualizar o produto 7. Qual método do cache apaga a chave para forçar uma nova busca?', `$banco->atualizarPreco(7, 3990);
$cache->___('loja:v1:produto:7');`, ['delete', 'forget', 'remove'], 'O método de apagar uma chave na interface PSR-16 se chama delete. É a invalidação explícita: a próxima leitura dá miss e busca o valor novo no banco.'),
        mcq('q5', 'Um item muito acessado expira e, no mesmo segundo, 300 requisições dão miss e consultam o banco. Como se chama o problema e qual mitigação ajuda?', 'c', [
          'Hit ratio baixo; aumentar a quantidade de chaves diferentes para espalhar as leituras pelo servidor',
          'Vazamento de namespace; trocar o prefixo da chave para v2 a cada novo acesso ao item',
          'Stampede; usar um lock para que só uma requisição recalcule e as demais esperem ou usem o valor anterior',
          'Invalidação em massa; apagar o cache inteiro para que ele seja reconstruído com calma, sem pressa, pelas próximas requisições'
        ], 'O fenômeno é o stampede (ou thundering herd). Um lock, jitter no TTL e renovação antecipada evitam o pico no banco. Criar mais chaves não reduz o trabalho repetido, trocar a versão do prefixo invalida tudo e agrava o pico, e apagar todo o cache faria muitos itens darem miss de uma só vez.'),
        mcq('q6', 'Por que programar contra PSR-16 (CacheInterface) em vez de chamar direto a biblioteca do Redis dentro das regras de negócio?', 'b', [
          'Faz o Redis gravar os dados em disco mais rápido, pois a interface padroniza o formato do arquivo',
          'Permite trocar a implementação (Redis, Memcached, um cache falso nos testes) sem mexer na regra de negócio',
          'Faz os dados ficarem guardados indefinidamente, já que a interface substitui o TTL de cada item',
          'Dispensa a invalidação, pois a PSR-16 apaga sozinha os itens quando o banco muda'
        ], 'Interfaces padronizadas desacoplam o código da tecnologia: a mesma regra funciona com qualquer implementação, inclusive um fake em memória nos testes. A PSR-16 não altera a velocidade de gravação, não substitui o TTL (ele continua existindo) e não observa o banco, então a invalidação continua sendo responsabilidade sua.'),
        mcq('q7', 'Os dados de produtos mudaram de formato e o código novo não entende os itens antigos guardados no cache. Qual abordagem de chaves resolve isso sem apagar item por item?', 'a', [
          'Subir a versão no namespace (de loja:v1 para loja:v2) e deixar as chaves antigas expirarem',
          'Colocar o e-mail do cliente em cada chave, assim cada pessoa terá o seu próprio formato',
          'Reduzir o TTL das chaves para um segundo, o que elimina os dados antigos quase de imediato, mas deixa o cache pouco útil',
          'Manter a mesma chave e confiar que o PHP converte o formato antigo para o novo no momento em que o valor for lido do cache'
        ], 'A versão no namespace é uma invalidação em massa barata: o código novo lê v2 e ignora v1, que expira depois. Colocar e-mail na chave expõe dado pessoal e não resolve o formato. TTL de um segundo derruba a eficiência do cache. O PHP não converte formatos de dados por conta própria.'),
        fill('q8', 'O cache deve guardar o item por 5 minutos. Complete o valor do TTL em segundos.', `$cache->set('loja:v1:categorias', $lista, ttl: ___);`, ['300'], 'Cinco minutos são 5 x 60 = 300 segundos. O TTL do PSR-16 é dado em segundos, e erros de unidade (usar 5 achando que são minutos) fariam o item expirar quase imediatamente.'),
      ]
    },
    {
      id: 'phi-26-sessoes-compartilhadas-e-escalabilidade',
      title: 'Sessões compartilhadas e escalabilidade',
      goal: 'Entender por que sessões em arquivo não escalam para vários servidores, escolher onde guardar o estado e escrever um SessionHandler próprio.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como a sessão funciona e onde ela mora',
            'Você já viu session_start(): o PHP gera um identificador de sessão, devolve num cookie e guarda os dados da pessoa (o $_SESSION) em algum lugar no servidor. Por padrão, esse lugar é um ARQUIVO no disco do servidor, um por sessão. Com um único servidor tudo funciona. O cookie leva apenas o id; os dados ficam no servidor, e é por isso que a sessão deve guardar o mínimo necessário (por exemplo, o id do usuário, e não o cadastro inteiro).'
          ),
          sl(
            'O problema com vários servidores',
            'Para aguentar mais acessos, a aplicação roda em VÁRIOS servidores atrás de um balanceador de carga (um serviço que distribui as requisições). Se a sessão fica no disco do servidor A e a próxima requisição cai no servidor B, o B não encontra o arquivo e a pessoa parece ter sido deslogada. Duas saídas: STICKY SESSIONS (o balanceador manda sempre a mesma pessoa ao mesmo servidor), que é simples, mas desequilibra a carga e perde as sessões se o servidor cair; ou guardar a sessão num armazém COMPARTILHADO que todos os servidores consultam.'
          ),
          sl(
            'Armazéns compartilhados: Redis, banco, cookies assinados',
            'O armazém central mais comum é o Redis (rápido, com expiração automática); também se usa um banco de dados (mais lento, porém já disponível e durável). O PHP permite trocar o local de gravação sem mexer no resto do código, configurando um handler de sessão (ilustrativo, não executado aqui: a extensão do Redis costuma oferecer o seu). Existe ainda a ideia de guardar o estado no próprio cookie, ASSINADO com HMAC e um segredo do servidor, para que adulterações sejam detectadas; isso exige cuidado, porque o conteúdo do cookie é visível para quem o recebe. Não ponha nele nada confidencial, e use cifragem se precisar.',
            `; php.ini (ilustrativo, não executado aqui)
session.save_handler = redis
session.save_path = "tcp://cache.interno:6379"
session.cookie_httponly = 1
session.cookie_secure = 1
session.cookie_samesite = Lax`
          ),
          sl(
            'Aplicação stateless',
            'Uma aplicação STATELESS (sem estado local) não guarda nada importante na memória nem no disco do próprio servidor entre requisições: sessão, uploads e cache ficam em serviços compartilhados. O benefício é poder adicionar ou remover servidores à vontade (escalar horizontalmente), porque qualquer servidor atende qualquer requisição. Em APIs, a mesma ideia aparece com tokens (como JWT): a requisição leva a prova de quem é. Cada abordagem tem custo: sessões no servidor permitem revogar na hora; tokens autocontidos são mais difíceis de revogar antes de expirarem.'
          ),
          sl(
            'Segurança da sessão',
            'Compartilhar a sessão não muda as regras de segurança: cookie com HttpOnly (o JavaScript não lê), Secure (só trafega por HTTPS) e SameSite (limita envio entre sites); session_regenerate_id(true) depois do login para evitar fixação de sessão (o atacante fixa um id conhecido e espera a vítima autenticá-lo); expiração por inatividade; e destruir a sessão no logout. O armazém central também precisa de proteção: rede privada, senha, e nunca exposto à internet, pois quem lê o Redis lê as sessões de todo mundo.'
          ),
          sl(
            'SessionHandler próprio, executado',
            'O PHP deixa você definir onde a sessão é lida e gravada, implementando SessionHandlerInterface (open, close, read, write, destroy, gc) e registrando com session_set_save_handler. Aqui o "armazém" é um array em memória, que faz o papel de um Redis compartilhado: a 2ª requisição lê o que a 1ª gravou, e o regenerate apaga o id antigo. No fim, um cookie assinado com HMAC mostra como detectar adulteração.',
            `<?php
declare(strict_types=1);

final class SessaoEmMemoria implements SessionHandlerInterface
{
    public static array $armazem = [];
    public function open(string $path, string $name): bool { return true; }
    public function close(): bool { return true; }
    public function read(string $id): string|false { return self::$armazem[$id] ?? ''; }
    public function write(string $id, string $data): bool { self::$armazem[$id] = $data; return true; }
    public function destroy(string $id): bool { unset(self::$armazem[$id]); return true; }
    public function gc(int $max): int|false { return 0; }
}

ob_start(); // evita avisos de "headers already sent" no CLI
session_set_save_handler(new SessaoEmMemoria(), true);

// "Requisição 1": cria a sessão
session_id('idfixo1234567890abcdef');
session_start();
$_SESSION['usuario_id'] = 42;
session_write_close();

// "Requisição 2": outro processo/servidor leria do mesmo armazém central
session_id('idfixo1234567890abcdef');
session_start();
$lido = $_SESSION['usuario_id'] ?? null;
session_regenerate_id(true);                 // após login: novo id, antigo destruído
$novoId = session_id();
session_write_close();
ob_end_clean();

echo "Usuário lido na 2a requisição: $lido\\n";
echo "Id mudou após regenerate: " . ($novoId !== 'idfixo1234567890abcdef' ? 'sim' : 'não') . "\\n";
echo "Id antigo ainda existe no armazém: " . (isset(SessaoEmMemoria::$armazem['idfixo1234567890abcdef']) ? 'sim' : 'não') . "\\n";
echo "Sessões no armazém: " . count(SessaoEmMemoria::$armazem) . "\\n";
echo "Conteúdo serializado: " . SessaoEmMemoria::$armazem[$novoId] . "\\n";

// Cookie assinado em conceito: valor + HMAC; o servidor confere sem guardar estado
$segredo = 'segredo-de-teste-<SEGREDO>';
$valor = 'uid=42';
$cookie = $valor . '.' . hash_hmac('sha256', $valor, $segredo);
[$v, $assinatura] = explode('.', $cookie, 2);
echo "Cookie válido: " . (hash_equals(hash_hmac('sha256', $v, $segredo), $assinatura) ? 'sim' : 'não') . "\\n";
$adulterado = 'uid=1';
echo "Cookie adulterado válido: " . (hash_equals(hash_hmac('sha256', $adulterado, $segredo), $assinatura) ? 'sim' : 'não') . "\\n";

/* Saída (executado com o PHP instalado):
Usuário lido na 2a requisição: 42
Id mudou após regenerate: sim
Id antigo ainda existe no armazém: não
Sessões no armazém: 1
Conteúdo serializado: usuario_id|i:42;
Cookie válido: sim
Cookie adulterado válido: não
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Uma aplicação roda em dois servidores e os usuários reclamam de ser deslogados "do nada". As sessões estão em arquivo no disco de cada servidor. Qual é a causa mais provável?', 'a', [
          'A requisição seguinte caiu em outro servidor, onde o arquivo da sessão não existe',
          'O cookie de sessão tem tamanho grande demais e o navegador o descarta depois de alguns minutos',
          'O PHP apaga as sessões quando um segundo servidor é ligado ao balanceador',
          'O arquivo de sessão foi criptografado pelo primeiro servidor e o segundo não tem a chave'
        ], 'Com sessão em disco local, cada servidor só conhece as suas sessões; o balanceador pode mandar a pessoa para o outro, que não acha o arquivo. O cookie leva só o id (pequeno), o PHP não apaga sessões por haver outro servidor e o arquivo não é cifrado por padrão.'),
        mcq('q2', 'Qual alternativa descreve corretamente as sticky sessions?', 'c', [
          'A sessão é copiada para os outros servidores a cada requisição, equilibrando a carga entre eles',
          'O navegador guarda a sessão inteira no localStorage, e os servidores passam a aceitar o que ele enviar sem consultar nada',
          'O balanceador envia a mesma pessoa ao mesmo servidor, mantendo a sessão local, ao custo de desequilibrar a carga',
          'O PHP passa a ignorar o cookie de sessão e identifica a pessoa pelo endereço IP de origem da conexão, que não muda'
        ], 'Sticky sessions fixam a pessoa em um servidor: resolve o problema da sessão local, mas uma pessoa ou um servidor sobrecarregado desequilibra tudo e a queda do servidor perde as sessões. Não há cópia automática entre servidores, nem sessão no localStorage, nem identificação por IP (que muda e é compartilhado).'),
        mcq('q3', 'Para escalar horizontalmente sem sticky sessions, qual mudança de arquitetura é a mais direta?', 'd', [
          'Aumentar a memória do servidor até que ele suporte a carga de muitas pessoas simultâneas',
          'Gravar o objeto de usuário inteiro dentro do cookie, sem assinatura, para o servidor não guardar nada',
          'Reduzir o tempo de vida do cookie para zero, de modo que cada requisição crie uma nova sessão e ninguém dependa de um servidor',
          'Guardar as sessões num armazém compartilhado, como Redis ou banco, consultado por cada servidor da aplicação'
        ], 'Um armazém central deixa qualquer servidor atender qualquer requisição. Aumentar um servidor é escalar na vertical e continua sendo um ponto único de falha. Cookie com dados sem assinatura permite adulteração e expõe informação. Criar uma sessão nova por requisição derruba o login.'),
        fill('q4', 'Depois que a pessoa se autentica com sucesso, qual função troca o identificador da sessão para evitar a fixação de sessão?', `if (password_verify($senha, $hash)) {
    ___(true);
    $_SESSION['usuario_id'] = $id;
}`, ['session_regenerate_id'], 'session_regenerate_id(true) gera um novo id e destrói o antigo, de modo que um id previamente conhecido por um atacante deixe de valer após o login.'),
        mcq('q5', 'Qual é a vantagem de um cookie assinado com HMAC e segredo do servidor?', 'a', [
          'O servidor consegue detectar que o valor foi alterado, sem precisar guardar a sessão no servidor',
          'O conteúdo do cookie fica escondido, e o usuário não consegue ler o que está dentro dele',
          'O cookie passa a ser aceito por qualquer site, independentemente da configuração SameSite',
          'O HMAC substitui o HTTPS, então o cookie pode trafegar com segurança por conexões sem criptografia entre o navegador e o servidor'
        ], 'A assinatura dá integridade e autenticidade: se alguém muda o valor, o HMAC deixa de bater. Ela não cifra o conteúdo (continua legível), não muda a política SameSite e não substitui o HTTPS, que protege o cookie em trânsito.'),
        mcq('q6', 'No código executado, depois do session_regenerate_id(true) o armazém continuou com uma única sessão e o id antigo sumiu. O que isso demonstra?', 'd', [
          'Que o PHP ignorou o handler e passou a usar arquivos temporários no disco',
          'Que a sessão foi duplicada em dois ids para permitir logins simultâneos, mas o contador só enxerga um deles',
          'Que o gc() removeu a sessão antiga porque o tempo de vida dela tinha expirado durante a execução do script',
          'Que o handler recebeu a chamada destroy do id antigo e write do novo, mantendo o armazém sem sessões órfãs'
        ], 'O regenerate com true chama destroy no id antigo e a gravação no novo pelo handler registrado; por isso restou uma sessão só. Não houve duplicação de ids, o handler continuou em uso e o gc() do exemplo nem remove nada (retorna 0).'),
        mcq('q7', 'Qual prática de segurança é essencial no Redis que guarda as sessões da aplicação?', 'b', [
          'Liberar a porta para a internet, para que cada servidor de aplicação consiga se conectar a ele de qualquer lugar do mundo',
          'Mantê-lo em rede privada e com autenticação, porque quem o lê enxerga as sessões de várias pessoas',
          'Gravar as senhas dos usuários dentro da sessão, para evitar uma nova consulta ao banco a cada requisição',
          'Usar um identificador de sessão fixo e curto para a equipe inteira, o que facilita a manutenção e os testes da aplicação'
        ], 'O armazém de sessões é um alvo valioso: rede privada e senha reduzem o risco. Expor a porta à internet é o oposto disso, senhas nunca devem ir para a sessão e um id único para todos faria todos compartilharem a mesma identidade.'),
        fill('q8', 'Qual atributo do cookie impede que scripts JavaScript da página leiam o identificador da sessão?', `ini_set('session.___', '1');`, ['cookie_httponly'], 'HttpOnly esconde o cookie do JavaScript (document.cookie), o que reduz o estrago de um XSS. Secure e SameSite são outros atributos, com funções diferentes (HTTPS e envio entre sites).'),
      ]
    },
    {
      id: 'phi-27-filas-rabbitmq-e-workers',
      title: 'Filas, RabbitMQ e workers',
      goal: 'Mover trabalho lento para filas, com produtor, consumidor, retentativas com backoff, dead letter e idempotência.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que usar filas',
            'Enviar um e-mail, gerar um PDF ou chamar uma API externa dentro da requisição deixa a pessoa esperando e, se a tarefa falhar, a requisição inteira falha. Uma FILA (queue) desacopla: a requisição apenas anota "tem trabalho a fazer" e responde logo; outro processo executa depois. O processo que coloca a mensagem é o PRODUTOR; o que retira e executa é o CONSUMIDOR, também chamado de WORKER. Ganhos: respostas rápidas, absorção de picos (a fila cresce e os workers acompanham) e isolamento de falhas.'
          ),
          sl(
            'Brokers: RabbitMQ e alternativas',
            'Quem guarda as mensagens entre produtor e consumidor é o BROKER. RabbitMQ é um broker de mensagens muito usado (também existem Redis, Amazon SQS, Kafka e filas em banco de dados; ilustrativo, nada disso é executado aqui). Frameworks oferecem camadas por nome: Laravel Queues e Symfony Messenger. Uma mensagem deve ser pequena e conter o necessário (um id de pedido, por exemplo), não o objeto inteiro nem dados pessoais desnecessários: a fila é mais um lugar onde dados ficam armazenados e passam por logs.'
          ),
          sl(
            'Falhas, retentativas e backoff',
            'Workers falham: o serviço externo cai, o banco está ocupado. A resposta é tentar de novo, mas com cuidado. BACKOFF EXPONENCIAL aumenta a espera a cada falha (2s, 4s, 8s...), para não martelar um serviço que está se recuperando; é comum acrescentar um pouco de aleatoriedade (jitter). Há um limite de tentativas, e é o limite que impede um erro permanente (um dado inválido) de ser tentado para sempre. Erro comum: retentar imediatamente em laço, o que gera sobrecarga e logs gigantes.'
          ),
          sl(
            'Dead letter e idempotência',
            'Passado o limite de tentativas, a mensagem vai para a DEAD LETTER QUEUE (fila de mortos): um lugar para inspeção humana e reprocessamento depois de corrigir a causa, em vez de perder a mensagem ou travar a fila. Como a entrega costuma ser "pelo menos uma vez", a mesma mensagem pode chegar duas vezes (o worker caiu depois de enviar o e-mail, mas antes de confirmar). Por isso o trabalho deve ser IDEMPOTENTE: repetir não causa efeito duplicado. Técnica comum: uma chave de idempotência única por trabalho (por exemplo, email-boas-vindas-pedido-501) com restrição UNIQUE no banco.'
          ),
          sl(
            'Workers como processos de longa duração',
            'Um worker é um programa PHP que roda em laço, sem fim, esperando mensagens. Como o PHP pode vazar memória ao longo de horas, é comum encerrar o worker depois de N mensagens ou de um limite de memória e deixar o supervisor reiniciá-lo. O SUPERVISOR (Supervisor, systemd, ou um orquestrador de containers) mantém N workers vivos, reinicia os que caem e registra logs. Ao publicar uma nova versão do código, os workers precisam ser reiniciados, ou continuarão com o código antigo carregado na memória. Ilustrativo, não executado aqui.',
            `; supervisor (ilustrativo, não executado aqui)
[program:fila-pedidos]
command=php /app/bin/worker.php --limite-memoria=128
numprocs=2
autorestart=true
user=www-data`
          ),
          sl(
            'Fila com retentativas em PHP puro, executada',
            'Esta fila usa SQLite em memória no lugar de RabbitMQ para mostrar a mecânica: a chave UNIQUE descarta o job duplicado, falhas simuladas geram retentativas com backoff exponencial (2s, 4s) e, na 3ª falha, o job vai para o estado "morto". O tempo é simulado por um contador, para o resultado ser sempre o mesmo.',
            `<?php
declare(strict_types=1);

$pdo = new PDO('sqlite::memory:', options: [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->exec("CREATE TABLE jobs (
    id INTEGER PRIMARY KEY, chave TEXT UNIQUE, payload TEXT,
    tentativas INTEGER DEFAULT 0, disponivel_em INTEGER, estado TEXT DEFAULT 'pendente')");

function enfileirar(PDO $pdo, string $chave, array $payload, int $agora): void
{
    // INSERT OR IGNORE: a mesma chave não entra duas vezes (idempotência na entrada)
    $st = $pdo->prepare('INSERT OR IGNORE INTO jobs (chave, payload, disponivel_em) VALUES (?, ?, ?)');
    $st->execute([$chave, json_encode($payload), $agora]);
}

enfileirar($pdo, 'email-boas-vindas-1', ['para' => 'usuario@example.com'], 0);
enfileirar($pdo, 'email-boas-vindas-1', ['para' => 'usuario@example.com'], 0); // duplicado, ignorado
enfileirar($pdo, 'relatorio-2', ['mes' => '2025-01'], 0);

$maxTentativas = 3;
$falhasRestantes = ['relatorio-2' => 99, 'email-boas-vindas-1' => 1]; // simula falhas

function processar(array $job, array &$falhas): void
{
    if (($falhas[$job['chave']] ?? 0) > 0) {
        $falhas[$job['chave']]--;
        throw new RuntimeException('serviço externo indisponível');
    } 
}

for ($agora = 0; $agora <= 30; $agora++) {
    $st = $pdo->prepare("SELECT * FROM jobs WHERE estado = 'pendente' AND disponivel_em <= ? ORDER BY id");
    $st->execute([$agora]);
    foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $job) {
        try {
            processar($job, $falhasRestantes);
            $pdo->prepare("UPDATE jobs SET estado = 'concluido' WHERE id = ?")->execute([$job['id']]);
            echo "t=$agora {$job['chave']}: concluído\\n";
        } catch (RuntimeException $e) {
            $t = (int) $job['tentativas'] + 1;
            if ($t >= $maxTentativas) {
                $pdo->prepare("UPDATE jobs SET estado = 'morto', tentativas = ? WHERE id = ?")->execute([$t, $job['id']]);
                echo "t=$agora {$job['chave']}: tentativa $t falhou -> fila de mortos\\n";
            } else {
                $espera = 2 ** $t; // backoff exponencial: 2, 4, 8...
                $pdo->prepare('UPDATE jobs SET tentativas = ?, disponivel_em = ? WHERE id = ?')
                    ->execute([$t, $agora + $espera, $job['id']]);
                echo "t=$agora {$job['chave']}: tentativa $t falhou, nova tentativa em {$espera}s\\n";
            }
        }
    } 
}
foreach ($pdo->query('SELECT chave, estado, tentativas FROM jobs ORDER BY id') as $l) {
    echo "{$l['chave']} => {$l['estado']} ({$l['tentativas']} falhas)\\n";
}

/* Saída (executado com o PHP instalado):
t=0 email-boas-vindas-1: tentativa 1 falhou, nova tentativa em 2s
t=0 relatorio-2: tentativa 1 falhou, nova tentativa em 2s
t=2 email-boas-vindas-1: concluído
t=2 relatorio-2: tentativa 2 falhou, nova tentativa em 4s
t=6 relatorio-2: tentativa 3 falhou -> fila de mortos
email-boas-vindas-1 => concluido (1 falhas)
relatorio-2 => morto (3 falhas)
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Uma requisição de cadastro envia um e-mail de boas-vindas por SMTP e demora 3 segundos quando o provedor está lento. Qual é a mudança de arquitetura mais indicada?', 'c', [
          'Aumentar o limite de tempo da requisição para dez segundos, assim a pessoa espera o envio terminar',
          'Enviar o e-mail dentro de um laço que tenta imediatamente de novo, até conseguir',
          'Registrar um job na fila e responder logo; um worker envia o e-mail depois, com retentativas se falhar',
          'Remover o envio de e-mail e pedir que a pessoa solicite o e-mail manualmente depois'
        ], 'A fila desacopla o envio da resposta e permite tentar de novo sem prender a pessoa. Aumentar o limite mantém a espera e o risco de falha na requisição. O laço imediato sobrecarrega o provedor. Tirar a função muda o produto em vez de resolver o problema técnico.'),
        mcq('q2', 'Um job falha porque o serviço externo está fora do ar. Qual estratégia de retentativa é mais adequada?', 'b', [
          'Repetir a cada milissegundo para terminar o mais rápido possível, enquanto o serviço não responder',
          'Esperar mais a cada falha (2s, 4s, 8s) com limite de tentativas, dando tempo ao serviço para se recuperar',
          'Descartar a mensagem na primeira falha, pois o produtor poderá enviar outra mensagem depois',
          'Tentar uma vez por dia, em horário fixo da madrugada, sem registrar o erro em log da aplicação'
        ], 'Backoff exponencial com limite reduz a pressão sobre o serviço e ainda dá chance de sucesso. Repetir sem pausa o sobrecarrega e infla os logs. Descartar perde trabalho. Tentar só uma vez por dia atrasa demais e esconder o erro impede a investigação.'),
        mcq('q3', 'Depois de 3 tentativas falhas, o que deve acontecer com a mensagem?', 'c', [
          'Voltar para o início da fila principal e ser tentada de novo, sem parar, até que alguém note o problema nos logs',
          'Ser apagada em silêncio, para que a fila principal fique limpa, rápida e sem mensagens repetidas',
          'Ir para a dead letter queue, onde pode ser inspecionada e reprocessada após corrigir a causa',
          'Ser enviada a vários workers ao mesmo tempo, aumentando a chance de que algum deles consiga processá-la'
        ], 'A fila de mortos preserva a mensagem para análise sem travar o fluxo principal. Recolocá-la no início faz um erro permanente bloquear a fila. Apagá-la em silêncio perde dados sem aviso. Entregá-la a todos os workers ao mesmo tempo duplica o efeito e não resolve a causa.'),
        fill('q4', 'Na tabela de jobs, qual restrição impede que a mesma chave de idempotência seja inserida duas vezes?', `CREATE TABLE jobs (
    id INTEGER PRIMARY KEY,
    chave TEXT ___,
    payload TEXT
);`, ['unique'], 'Uma restrição UNIQUE na chave faz o banco recusar (ou, com INSERT OR IGNORE, ignorar) a segunda inserção. É a idempotência garantida pelo próprio banco, e não apenas pela boa vontade da aplicação.'),
        mcq('q5', 'O worker enviou o e-mail, mas caiu antes de confirmar a mensagem; ela será entregue de novo. Que propriedade evita que a pessoa receba dois e-mails?', 'c', [
          'Backoff: esperar mais tempo antes da próxima tentativa faz o e-mail antigo desaparecer',
          'Dead letter: a mensagem repetida é movida para outra fila e não é executada',
          'Idempotência: o trabalho registra que já foi feito (chave única) e a repetição não produz efeito duplicado',
          'Sticky session: a mensagem volta para o mesmo worker, que lembra do envio anterior pela memória do processo'
        ], 'Entrega "pelo menos uma vez" exige trabalho idempotente: antes de enviar, verifica-se (por chave única) se já foi feito. Backoff só muda o intervalo, dead letter trata falhas definitivas e sticky session é conceito de sessões web, sem relação com a fila.'),
        mcq('q6', 'Por que é comum o worker PHP encerrar depois de um número de mensagens ou de um limite de memória?', 'a', [
          'Para evitar que vazamentos acumulados em horas de execução derrubem o processo; o supervisor o reinicia',
          'Porque o PHP proíbe processos que rodam por mais de um minuto, como regra da linguagem',
          'Para que a fila apague as mensagens restantes e comece do zero a cada reinício',
          'Porque cada reinício do worker gera um novo token de segurança exigido pelo broker'
        ], 'Em processos longos pequenos vazamentos se acumulam; reciclar o worker é a defesa, com o supervisor garantindo a volta. O PHP não proíbe processos longos (só o modelo web tem limite de tempo por padrão), a fila não é apagada no reinício e não existe token novo por reinício.'),
        mcq('q7', 'Na saída executada, o job "relatorio-2" terminou como "morto" e "email-boas-vindas-1" como "concluido". O que explica a diferença?', 'b', [
          'O e-mail foi enviado antes e por isso tinha prioridade maior que o relatório na ordenação do banco',
          'O e-mail falhou uma vez e teve sucesso na retentativa; o relatório falhou até atingir o limite de 3 tentativas',
          'O relatório era um job duplicado do e-mail e foi marcado como morto pela restrição da chave UNIQUE',
          'O backoff do relatório era mais curto que o do e-mail, então o limite de tempo da fila o encerrou antes do fim'
        ], 'As falhas simuladas foram 1 para o e-mail (recuperou na segunda tentativa) e 99 para o relatório, que chegou ao limite de 3. A chave UNIQUE descartou apenas o segundo e-mail duplicado na entrada, e o backoff tem o mesmo cálculo para ambos.'),
        fill('q8', 'Complete o operador do PHP que eleva 2 à potência do número de falhas, produzindo o backoff 2, 4, 8.', `$espera = 2 ___ $tentativas; // 2, 4, 8...`, ['**'], 'O operador ** eleva à potência no PHP: 2 ** 1 = 2, 2 ** 2 = 4, 2 ** 3 = 8. Esse é o backoff exponencial usado no código executado.'),
      ]
    },
    {
      id: 'phi-28-agendamento-cron-e-schedulers',
      title: 'Agendamento: cron e schedulers',
      goal: 'Agendar tarefas recorrentes com cron e schedulers de framework, evitando execução duplicada com lock e tratando fusos horários.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é o cron',
            'Cron é o agendador de tarefas do Linux: um serviço que, a cada minuto, confere uma tabela (a crontab) e dispara os comandos cujo horário chegou. Cada linha tem 5 campos de tempo e depois o comando: minuto, hora, dia do mês, mês e dia da semana. O asterisco (*) significa "qualquer valor" e a barra (*/15) significa "de 15 em 15". Exemplos: 0 3 * * * roda todo dia às 03:00; */15 * * * * roda a cada 15 minutos; 30 2 * * 1 roda às 02:30 de segunda-feira. Ilustrativo, não executado aqui (o cron não existe neste ambiente).',
            `# crontab (ilustrativo, não executado aqui)
# min hora dia mes dia-da-semana  comando
*/15  *    *   *   *   php /app/bin/sincronizar.php
0     3    *   *   *   php /app/bin/limpar-expirados.php >> /var/log/limpeza.log 2>&1`
          ),
          sl(
            'Schedulers de framework',
            'Frameworks trazem um scheduler que traz as tarefas para dentro do código. No Laravel, por exemplo, o cron chama UM comando por minuto (schedule:run) e é o framework que decide, pelas definições no código, quais tarefas rodam naquele minuto; o Symfony tem componente equivalente (Scheduler). Vantagens: as tarefas e seus horários ficam versionados no repositório junto com o resto, podem ser revisados e testados, e a crontab do servidor fica com uma única linha. Ilustrativo, não executado aqui: os nomes variam por framework e versão, então consulte a documentação do que você usa.'
          ),
          sl(
            'Execução duplicada e locks',
            'Dois problemas fazem a mesma tarefa rodar em duplicidade. O primeiro: a tarefa demora mais que o intervalo (roda a cada 5 minutos, mas leva 8) e uma segunda execução começa antes de a primeira terminar. O segundo: a aplicação roda em vários servidores e todos têm o mesmo cron. A defesa é um LOCK: antes de começar, a tarefa tenta obter uma "trava"; se não conseguir, outra execução está em andamento e ela sai. Em um servidor, usa-se flock() sobre um arquivo; entre servidores, um lock distribuído (Redis ou banco). Um lock sem expiração pode travar tudo se o processo morrer, por isso locks distribuídos costumam ter prazo.'
          ),
          sl(
            'Fusos horários e UTC',
            'O cron usa o fuso configurado no servidor. Em fusos com horário de verão, uma tarefa marcada para um horário que pode não existir (ou existir duas vezes) em um dia do ano roda errada ou duplicada. A prática segura é trabalhar em UTC: servidores em UTC, datas gravadas no banco em UTC e conversão para o fuso da pessoa só na hora de EXIBIR. No PHP, DateTimeImmutable com DateTimeZone faz a conversão sem mudar o instante (o timestamp é o mesmo). Erro comum: gravar horário local sem indicar o fuso e depois não saber interpretar o valor.'
          ),
          sl(
            'Jobs idempotentes e logs de execução',
            'Uma tarefa agendada pode rodar duas vezes (retentativa, falha de lock, execução manual para corrigir algo). Escreva-a IDEMPOTENTE: repetir não dobra o efeito (por exemplo, "marcar como processado" em vez de "somar mais um", ou checar um registro de que o relatório do dia já foi gerado). Registre cada execução com id, início, fim, duração e resultado, sem dados pessoais nos logs (use ids, não nomes ou e-mails), e alerte quando uma tarefa que deveria rodar não rodou (um "batimento" de monitoramento). Sem registro, uma tarefa que parou de funcionar pode passar semanas despercebida.'
          ),
          sl(
            'Lock com flock e fusos, executado',
            'O código abre um arquivo de lock e tenta flock com LOCK_EX | LOCK_NB: EX é trava exclusiva e NB (non-blocking) faz a chamada falhar na hora, em vez de esperar, quando outra execução já tem a trava. A execução "B" tenta entrar enquanto "A" está dentro e é recusada; depois que A libera, "C" consegue. No fim, a mesma data em UTC e em São Paulo mostra que é o mesmo instante.',
            `<?php
declare(strict_types=1);

$arquivoLock = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'job-relatorio-demo.lock';

function tentarExecutar(string $arquivoLock, string $rotulo, ?callable $durante = null): void
{
    $fp = fopen($arquivoLock, 'c');
    if ($fp === false || !flock($fp, LOCK_EX | LOCK_NB)) {
        echo "$rotulo: outra execução em andamento, saindo\\n";
        if ($fp) { fclose($fp); }
        return;
    } 
    try {
        echo "$rotulo: lock obtido, executando\\n";
        if ($durante) { $durante(); }
    } finally {
        flock($fp, LOCK_UN);
        fclose($fp);
        echo "$rotulo: lock liberado\\n";
    } 
}

tentarExecutar($arquivoLock, 'A', function () use ($arquivoLock) {
    tentarExecutar($arquivoLock, 'B (concorrente)'); // tenta enquanto A segura o lock
});
tentarExecutar($arquivoLock, 'C (depois)');
@unlink($arquivoLock);

// Fusos: armazene e agende em UTC, converta só para exibir
$utc = new DateTimeImmutable('2025-03-10 03:00:00', new DateTimeZone('UTC'));
$sp  = $utc->setTimezone(new DateTimeZone('America/Sao_Paulo'));
echo "UTC: " . $utc->format('Y-m-d H:i T') . "\\n";
echo "São Paulo: " . $sp->format('Y-m-d H:i T') . "\\n";
echo "Mesmo instante: " . ($utc->getTimestamp() === $sp->getTimestamp() ? 'sim' : 'não') . "\\n";

/* Saída (executado com o PHP instalado):
A: lock obtido, executando
B (concorrente): outra execução em andamento, saindo
A: lock liberado
C (depois): lock obtido, executando
C (depois): lock liberado
UTC: 2025-03-10 03:00 UTC
São Paulo: 2025-03-10 00:00 -03
Mesmo instante: sim
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'O que a linha de crontab "*/15 * * * *" faz?', 'c', [
          'Executa o comando uma vez por dia, às 15 horas, durante o ano inteiro',
          'Executa o comando 15 vezes por minuto, enquanto o servidor estiver ligado e o PHP estiver ativo',
          'Executa o comando a cada 15 minutos, em qualquer hora e dia',
          'Executa o comando no dia 15 de cada mês, em qualquer horário disponível'
        ], 'O passo */15 no campo dos minutos significa de 15 em 15 e os demais asteriscos significam qualquer valor. A hora do dia está no segundo campo (não no primeiro), o cron não dispara várias vezes por minuto e o dia do mês é o terceiro campo, que aqui é um asterisco.'),
        mcq('q2', 'Uma tarefa agendada a cada 5 minutos às vezes leva 8 minutos para terminar, e começam a aparecer dados duplicados. Qual é a correção mais adequada?', 'a', [
          'Usar um lock no início da tarefa, para que uma segunda execução saia se a primeira ainda estiver rodando',
          'Reduzir o intervalo para 1 minuto, assim a tarefa termina a cada rodada antes que o trabalho acumule',
          'Aumentar o memory_limit do PHP, porque a duplicação ocorre quando falta memória para concluir a execução',
          'Trocar o cron por um laço while(true) dentro de um script web chamado pelo navegador'
        ], 'O lock impede sobreposição de execuções, que é a causa dos duplicados. Rodar mais vezes agrava a sobreposição, memória não tem relação com execuções simultâneas e um laço infinito dentro de uma requisição web é frágil e expõe o servidor.'),
        mcq('q3', 'A aplicação tem usuários em vários fusos e servidores em países diferentes. Qual é a política de datas mais segura?', 'd', [
          'Gravar a data no fuso do servidor que processou a requisição, e deixar cada servidor interpretar do seu jeito',
          'Gravar o texto da data como a pessoa digitou, sem indicar fuso, para preservar exatamente o que foi informado',
          'Usar o horário do navegador para tudo no banco e ignorar o fuso do servidor',
          'Armazenar e agendar em UTC e converter para o fuso da pessoa só na hora de exibir'
        ], 'UTC é uma referência única e sem horário de verão; a conversão fica na borda, na exibição. Fusos de servidores diferentes geram valores incomparáveis, texto sem fuso é ambíguo e depender do navegador para o armazenamento mistura referências diferentes.'),
        fill('q4', 'Qual constante faz o flock falhar imediatamente (em vez de esperar) quando outra execução já segura o lock?', `if (!flock($fp, LOCK_EX | ___)) {
    exit("outra execução em andamento\\n");
}`, ['LOCK_NB'], 'LOCK_NB significa non-blocking: se a trava já pertence a outra execução, flock devolve false na hora. Sem ela, a chamada ficaria bloqueada esperando, o que acumularia processos parados.'),
        mcq('q5', 'Por que usar o scheduler de um framework em vez de dezenas de linhas na crontab do servidor?', 'd', [
          'O scheduler dispensa o cron e roda sozinho, mesmo com o servidor desligado e sem processo ativo',
          'Cada tarefa passa a rodar em um servidor diferente, sem qualquer configuração adicional de lock',
          'O scheduler converte automaticamente os horários para o fuso de cada usuário',
          'As tarefas ficam no código, versionadas e revisáveis, e o cron chama um único comando por minuto'
        ], 'A vantagem é versionar e revisar horários junto com o código, deixando um único gatilho no cron. O scheduler ainda precisa de um processo que o acione (o cron), não distribui tarefas por servidores sozinho (para isso há opções de lock) e não conhece o fuso de cada usuário.'),
        mcq('q6', 'Um job que gera o relatório do dia pode ser executado duas vezes por engano. Qual projeto evita relatórios repetidos?', 'b', [
          'Confiar que o cron não executa o mesmo horário duas vezes e dispensar a verificação',
          'Registrar que o relatório do dia já foi gerado (por exemplo, com chave única) e ignorar a repetição',
          'Apagar o relatório anterior sem aviso e gerar outro, a cada vez que a tarefa for chamada',
          'Executar a tarefa em um servidor com mais CPU, para que ela termine antes de uma segunda chamada acontecer'
        ], 'Idempotência com registro (chave única por dia) torna a repetição inofensiva. Confiar que não haverá repetição ignora retentativas e execuções manuais, apagar e refazer tem efeito colateral e mais CPU não impede uma segunda chamada.'),
        mcq('q7', 'Qual conjunto de informações é o mais útil e seguro de registrar a cada execução de uma tarefa agendada?', 'a', [
          'Id da execução, início, fim, duração e resultado, usando ids em vez de nomes ou e-mails',
          'O conteúdo completo de cada registro processado, com nome e e-mail, para facilitar a investigação',
          'Uma linha dizendo "executou", sem horário, já que o servidor registra o resto',
          'O corpo das requisições HTTP feitas durante a tarefa, incluindo cabeçalhos de autenticação'
        ], 'Metadados da execução permitem auditar e medir sem expor dados pessoais. Logar nome e e-mail amplia o risco e infringe a minimização, uma linha sem horário não ajuda a achar falhas e gravar cabeçalhos de autenticação vaza segredos nos logs.'),
        fill('q8', 'Complete o campo dos minutos para executar a tarefa a cada 10 minutos.', `___ * * * * php /app/bin/sincronizar.php`, ['*/10', '0,10,20,30,40,50'], 'O passo */10 no campo dos minutos dispara nos minutos 0, 10, 20, 30, 40 e 50 de cada hora. A lista explícita dessas marcas também é válida e equivale ao mesmo agendamento.'),
      ]
    },
    {
      id: 'phi-29-upload-armazenamento-s3-e-streams',
      title: 'Upload, armazenamento (S3) e streams',
      goal: 'Escolher entre disco local e armazenamento de objetos, servir arquivos privados com URLs assinadas e processar arquivos grandes com streams sem estourar a memória.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Disco local x armazenamento de objetos',
            'Você já aprendeu a validar um upload e salvá-lo fora da pasta pública. Gravar no disco do servidor funciona com um servidor só. Com vários servidores (e containers que são recriados), o disco local não é compartilhado nem durável: o arquivo enviado ao servidor A não existe no B. A solução é o ARMAZENAMENTO DE OBJETOS (como Amazon S3 e compatíveis, ilustrativo, não executado aqui): um serviço de rede que guarda arquivos com nome (chave), com durabilidade e capacidade quase ilimitada, acessado por API ou URL. A aplicação fica stateless e os arquivos ficam num lugar comum.'
          ),
          sl(
            'Abstração de armazenamento',
            'Para não espalhar chamadas de S3 por todo o código, usa-se uma camada de abstração: a biblioteca Flysystem (e o Storage do Laravel, que a usa) oferece uma interface única (write, read, delete) com adaptadores para disco local, S3 e outros. Em desenvolvimento e testes você usa o adaptador local; em produção, o de objetos, sem mudar a regra de negócio. O que se guarda no banco é a CHAVE do arquivo (arquivos/2025/ab12cd.pdf), não o endereço completo, para poder trocar de provedor sem reescrever registros.'
          ),
          sl(
            'Arquivos privados e URLs assinadas',
            'Contratos, documentos e fotos de pessoas não podem ficar acessíveis por qualquer um que conheça o endereço. Dois caminhos seguros: (1) a aplicação autentica e autoriza a pessoa e então entrega o arquivo (streaming pelo PHP); (2) a aplicação gera uma URL ASSINADA E TEMPORÁRIA: o endereço leva um prazo de validade e uma assinatura calculada com um segredo do servidor, e o armazenamento (ou a própria aplicação) confere os dois antes de entregar. Passado o prazo, ou se alguém alterar o caminho, a assinatura deixa de bater. É a mesma ideia do HMAC que você já viu. Erro comum: URL pública permanente para arquivo sensível.'
          ),
          sl(
            'Streams no PHP',
            'Um STREAM é uma sequência de bytes lida ou escrita aos poucos, como um fluxo, em vez de carregada de uma vez. fopen devolve um recurso de stream para arquivos, e há streams especiais: php://temp (fica em memória e vai para um arquivo temporário se crescer demais), php://memory (só memória), php://output (a saída da resposta) e php://stdin. As funções fread/fwrite leem e escrevem em blocos, feof detecta o fim, e stream_copy_to_stream copia de um stream para outro sem passar o conteúdo todo pela memória do script.',
            `$origem = fopen('php://temp', 'w+b');
fwrite($origem, 'dados');
rewind($origem);                       // volta ao início para ler
$destino = fopen('php://temp', 'w+b');
stream_copy_to_stream($origem, $destino);`
          ),
          sl(
            'Arquivos grandes sem estourar a memória',
            'file_get_contents lê o arquivo INTEIRO para uma string: um arquivo de 2 GB tenta ocupar 2 GB de memória e o PHP termina com erro de memory_limit. A alternativa é ler em blocos pequenos (por exemplo 8 KB) num laço com fread e processar cada bloco: o consumo de memória fica constante, não importa o tamanho do arquivo. Para calcular um hash use hash_init, hash_update (a cada bloco) e hash_final. Para enviar um arquivo ao navegador, readfile ou fpassthru entregam o conteúdo em fluxo. Regra: se o tamanho é imprevisível, use stream.'
          ),
          sl(
            'Privacidade dos arquivos enviados',
            'Arquivos de pessoas costumam conter dados pessoais (documentos, comprovantes, fotos). Cuidados: gere um nome aleatório para o arquivo (o nome original pode conter dados e causar colisão ou ataque de caminho); guarde o nome original só como metadado, se precisar; controle o acesso (quem pode ver o quê); defina retenção e exclusão (apagar o arquivo quando a finalidade acaba ou a pessoa pede, conforme a política da organização); use criptografia em repouso, que os provedores de armazenamento oferecem; e não registre em logs o nome do arquivo quando ele contiver dados pessoais. LGPD em visão geral, sem substituir orientação jurídica.'
          ),
          sl(
            'Streams e URL assinada, executados',
            'O código gera 4 MB em blocos num stream php://temp, copia para outro stream com stream_copy_to_stream, lê em blocos de 8 KB para um SHA-256 incremental (a memória do script não precisa guardar os 4 MB numa string) e, por fim, cria e valida URLs assinadas: dentro do prazo vale; depois de expirar, não; e a mesma assinatura aplicada a outro arquivo é rejeitada.',
            `<?php
declare(strict_types=1);

// 1) Gerar ~4 MB sem manter tudo numa string: escrever por blocos
$origem = fopen('php://temp', 'w+b');
$bloco = str_repeat('x', 8192);
for ($i = 0; $i < 512; $i++) {
    fwrite($origem, $bloco);
}
rewind($origem);

// 2) Copiar de stream para stream (fluxo), sem carregar o conteúdo como string
$destino = fopen('php://temp', 'w+b');
$copiados = stream_copy_to_stream($origem, $destino);
echo "Bytes copiados: $copiados\\n";

// 3) Ler em blocos pequenos para calcular um hash incremental
rewind($destino);
$ctx = hash_init('sha256');
while (!feof($destino)) {
    $parte = fread($destino, 8192);
    if ($parte === false || $parte === '') { break; }
    hash_update($ctx, $parte);
}
echo "SHA-256 (início): " . substr(hash_final($ctx), 0, 16) . "\\n";
fclose($origem);
fclose($destino);

// 4) URL temporária assinada: caminho + expiração + HMAC
function assinar(string $caminho, int $expira, string $segredo): string
{
    $sig = hash_hmac('sha256', $caminho . '|' . $expira, $segredo);
    return $caminho . '?expira=' . $expira . '&sig=' . $sig;
}
function validar(string $caminho, int $expira, string $sig, string $segredo, int $agora): bool
{
    if ($agora > $expira) { return false; }
    return hash_equals(hash_hmac('sha256', $caminho . '|' . $expira, $segredo), $sig);
}
$segredo = '<SEGREDO>';
$url = assinar('/arquivos/contrato-123.pdf', 1000, $segredo);
parse_str(parse_url($url, PHP_URL_QUERY), $q);
echo "Dentro do prazo: " . var_export(validar('/arquivos/contrato-123.pdf', (int) $q['expira'], $q['sig'], $segredo, 900), true) . "\\n";
echo "Depois de expirar: " . var_export(validar('/arquivos/contrato-123.pdf', (int) $q['expira'], $q['sig'], $segredo, 1001), true) . "\\n";
echo "Outro arquivo, mesma assinatura: " . var_export(validar('/arquivos/contrato-999.pdf', (int) $q['expira'], $q['sig'], $segredo, 900), true) . "\\n";

/* Saída (executado com o PHP instalado):
Bytes copiados: 4194304
SHA-256 (início): baa7a6d36ffa9575
Dentro do prazo: true
Depois de expirar: false
Outro arquivo, mesma assinatura: false
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Uma aplicação em três servidores grava os uploads no disco local de cada um. Usuários às vezes não encontram a foto que enviaram. Qual é a causa e a saída?', 'd', [
          'O PHP apaga os uploads ao fim de cada requisição; aumentar o upload_max_filesize no php.ini resolve',
          'As fotos foram corrompidas pela validação; desligar a validação de conteúdo resolve',
          'O navegador guardou a foto em cache por engano; trocar a extensão do arquivo resolve',
          'O arquivo está no disco de outro servidor; usar armazenamento de objetos compartilhado resolve'
        ], 'Sem armazenamento compartilhado, cada servidor só enxerga os próprios arquivos; o armazenamento de objetos centraliza e dá durabilidade. O PHP não apaga uploads por requisição (e upload_max_filesize só limita o tamanho aceito), desligar a validação cria falha de segurança e cache de navegador não explica um arquivo ausente em um servidor.'),
        mcq('q2', 'Para que serve uma URL assinada com prazo de validade?', 'c', [
          'Tornar o arquivo público de forma permanente, já que a assinatura funciona como uma senha eterna',
          'Cifrar o conteúdo do arquivo durante o armazenamento, no lugar de qualquer chave de criptografia, protegendo-o inclusive de quem acessa o servidor',
          'Dar acesso temporário a um arquivo privado, de modo que alterar o caminho ou esperar o prazo invalida o link',
          'Fazer o navegador baixar o arquivo mais rápido, usando um servidor mais próximo da pessoa'
        ], 'A assinatura (HMAC) e o prazo permitem compartilhar um arquivo privado por tempo limitado, sem torná-lo público. Ela não cifra o arquivo, não o torna permanente e não otimiza a velocidade de download.'),
        mcq('q3', 'Um relatório de 2 GB é lido com file_get_contents e o PHP falha com erro de memória. Qual é a abordagem correta?', 'c', [
          'Aumentar o memory_limit para mais que o tamanho do arquivo e continuar usando file_get_contents',
          'Dividir o arquivo em duas strings gigantes e juntá-las no final com o operador de ponto',
          'Ler com fread em blocos pequenos num laço e processar cada bloco, mantendo a memória constante',
          'Ler o arquivo uma vez a cada requisição e guardá-lo inteiro na sessão do usuário'
        ], 'Streams em blocos têm consumo constante, independentemente do tamanho. Subir o limite só adia o problema e pode derrubar o servidor com vários pedidos, partir em strings ainda carrega tudo em memória e a sessão não é lugar para arquivos grandes.'),
        fill('q4', 'Qual função copia o conteúdo de um stream para outro sem carregar tudo como string?', `$origem = fopen('entrada.bin', 'rb');
$destino = fopen('saida.bin', 'wb');
___($origem, $destino);`, ['stream_copy_to_stream'], 'stream_copy_to_stream recebe dois streams e faz a cópia em fluxo, com uso baixo de memória. É o equivalente de "copiar por blocos" sem escrever o laço à mão.'),
        mcq('q5', 'O que é o stream php://temp?', 'd', [
          'Um endereço na internet que o PHP baixa e guarda por alguns minutos no cache do navegador',
          'Uma pasta pública do servidor onde os uploads podem ficar com segurança até o fim do dia',
          'Um tipo de variável que apaga os dados assim que a função termina',
          'Um stream que usa memória e passa para um arquivo temporário se o conteúdo crescer demais'
        ], 'php://temp é um stream gravável e legível que começa na memória e usa um arquivo temporário para volumes maiores, ótimo para testes e buffers. Não é uma URL da internet, não é uma pasta pública (seria inseguro) e não é uma variável com ciclo de vida de função.'),
        mcq('q6', 'Um sistema salva o contrato de uma pessoa em /public/uploads/contrato-maria-silva.pdf, acessível por qualquer pessoa que souber o endereço. Qual é o problema e a correção?', 'd', [
          'O nome do arquivo é muito longo; encurtar o nome e manter o arquivo na pasta pública',
          'A extensão pdf não é permitida; converter o contrato para imagem antes de salvar',
          'O servidor ficará lento com muitos arquivos nessa pasta; mover cada arquivo para um subdiretório também público',
          'Expõe dado pessoal; guardar fora da pasta pública, com nome aleatório, e entregar só a quem está autorizado'
        ], 'Documento pessoal numa pasta pública com nome previsível pode ser baixado por qualquer um. A correção é armazenamento privado, nome aleatório e autorização na entrega. O tamanho do nome, o formato PDF e a quantidade de arquivos não são a causa do risco.'),
        mcq('q7', 'Qual benefício a camada de abstração (Flysystem ou Storage do framework) traz ao projeto?', 'b', [
          'Fazer o S3 gravar arquivos sem custo, pois a camada compacta os dados automaticamente',
          'Usar disco local em testes e armazenamento de objetos em produção sem alterar a regra de negócio',
          'Dispensar a validação de uploads, já que a camada checa o conteúdo de cada arquivo',
          'Impedir que o arquivo seja lido por pessoas sem permissão, sem que a aplicação precise checar nada'
        ], 'Uma interface comum permite trocar o adaptador por ambiente. Ela não reduz custo de armazenamento, não valida conteúdo (isso continua sendo seu trabalho) e não implementa as regras de autorização da aplicação.'),
        fill('q8', 'Qual função alimenta o hash incremental com cada bloco lido do arquivo?', `$ctx = hash_init('sha256');
while (!feof($f)) {
    ___($ctx, fread($f, 8192));
}
$resultado = hash_final($ctx);`, ['hash_update'], 'hash_update acrescenta um bloco ao contexto de hash aberto por hash_init, e hash_final entrega o resultado. Assim o arquivo nunca precisa estar inteiro na memória.'),
      ]
    },
    {
      id: 'phi-52-xml-soap-e-integracao-com-sistemas-legados',
      title: 'XML, SOAP e integração com sistemas legados',
      goal: 'Ler e gerar XML em PHP com segurança (SimpleXML, DOM, XMLReader, XPath), conhecer XXE, SOAP e documentos fiscais por nome e integrar sistemas legados com tratamento de erros e camada anti-corrupção.',
      xp: 20,
      intro: {
        slides: [
          sl('Por que XML ainda importa', 'XML (eXtensible Markup Language) é um formato de texto em árvore: ELEMENTOS entre marcações (<pedido>), ATRIBUTOS (id="1") e texto. Perto de JSON ele é mais verboso, mas oferece recursos como namespaces, esquemas de validação e assinatura digital, e por isso continua presente em integrações com sistemas legados, órgãos públicos, bancos e documentos fiscais. Você vai encontrá-lo no emprego mesmo que escolha JSON em projetos novos. Um NAMESPACE é um rótulo (uma URI, como urn:exemplo:pedidos) que evita colisão de nomes entre vocabulários diferentes: o que identifica o elemento é a URI, não o prefixo usado no documento. Erro comum: montar XML concatenando strings. Um nome com < ou & quebra o documento (ou permite injetar elementos); use as classes de escrita (XMLWriter, DOMDocument), que escapam por você.'),
          sl('SimpleXML, DOMDocument e XPath', 'PHP traz três formas de ler XML. SimpleXML: acesso simples por propriedades ($x->cliente), ótima para documentos pequenos. DOMDocument: a árvore completa, mais verbosa, que permite alterar nós e validar. XMLReader: leitura em fluxo (próximo slide). XPath é uma linguagem de consulta para achar nós na árvore: //pedido[total > 100] significa "todo pedido cujo total passe de 100". Com namespace, é preciso registrar um prefixo seu para a URI (registerXPathNamespace no SimpleXML, registerNamespace no DOMXPath); sem isso a consulta não encontra nada, e este é o erro mais comum. Use a flag LIBXML_NONET ao carregar, para impedir acessos à rede durante a leitura. O código foi executado de verdade com o PHP do XAMPP (módulos dom, libxml e SimpleXML).', `<?php
declare(strict_types=1);
$xml = '<?xml version="1.0" encoding="UTF-8"?>
<pedidos xmlns="urn:exemplo:pedidos">
  <pedido id="1"><cliente>Cliente Exemplo</cliente><total moeda="BRL">150.50</total></pedido>
  <pedido id="2"><cliente>Outro Cliente</cliente><total moeda="BRL">80.00</total></pedido>
</pedidos>';

// SimpleXML + XPath com namespace (o prefixo p é escolha SUA, a URI é que vale)
$sx = simplexml_load_string($xml, 'SimpleXMLElement', LIBXML_NONET);
$sx->registerXPathNamespace('p', 'urn:exemplo:pedidos');
foreach ($sx->xpath('//p:pedido[p:total > 100]') as $pedido) {
    echo 'pedido ', $pedido->attributes()['id'], ': ', $pedido->children('urn:exemplo:pedidos')->cliente, "\\n";
}

// DOMDocument + DOMXPath: mais verboso, permite editar a árvore
$dom = new DOMDocument();
$dom->loadXML($xml, LIBXML_NONET);
$xp = new DOMXPath($dom);
$xp->registerNamespace('p', 'urn:exemplo:pedidos');
echo 'total de pedidos: ', $xp->evaluate('count(//p:pedido)'), "\\n";

// Saída real (executado com o PHP do XAMPP):
// pedido 1: Cliente Exemplo
// total de pedidos: 2`),
          sl('XMLReader para arquivos grandes', 'SimpleXML e DOMDocument carregam o documento INTEIRO na memória; para um arquivo de centenas de megabytes isso estoura o limite de memória. O XMLReader lê em fluxo: avança nó por nó, e só o nó atual fica na memória, como ler um arquivo linha a linha. O preço é que você controla o percurso na mão (tipo do nó, nome, valor). O exemplo gera um arquivo com 5000 pedidos fictícios usando XMLWriter (que escapa o texto sozinho), lê em fluxo, soma os totais e apaga o arquivo temporário. Combinação comum: ler em fluxo e, para cada pedido, converter só aquele trecho em SimpleXML para trabalhar mais à vontade. O resultado é determinístico.', `<?php
declare(strict_types=1);
$arquivo = sys_get_temp_dir() . '/pedidos-exemplo.xml';

// Gera um arquivo de exemplo com 5000 pedidos fictícios
$w = new XMLWriter();
$w->openUri($arquivo);
$w->startDocument('1.0', 'UTF-8');
$w->startElement('pedidos');
for ($i = 1; $i <= 5000; $i++) {
    $w->startElement('pedido');
    $w->writeAttribute('id', (string) $i);
    $w->writeElement('total', number_format($i / 100, 2, '.', ''));
    $w->endElement();
}
$w->endElement();
$w->endDocument();
$w->flush();

// Leitura em fluxo: só o nó atual fica em memória
$r = new XMLReader();
$r->open($arquivo, null, LIBXML_NONET);
$qtd = 0;
$soma = 0.0;
while ($r->read()) {
    if ($r->nodeType === XMLReader::ELEMENT && $r->name === 'total') {
        $qtd++;
        $soma += (float) $r->readString();
    } 
}
$r->close();
unlink($arquivo);
printf("lidos: %d, soma: %.2f\\n", $qtd, $soma);

// Saída real (executado com o PHP do XAMPP):
// lidos: 5000, soma: 125025.00`),
          sl('XXE: o risco e a defesa', 'XXE (XML External Entity, entidade externa de XML) é uma vulnerabilidade em que o XML recebido declara entidades que fazem o parser buscar conteúdo de fora: arquivos locais do servidor ou endereços de rede, o que pode vazar dados ou causar requisições indevidas (SSRF, visto no curso de Segurança Web). A defesa é conceitual e simples: NÃO habilitar carregamento de entidades externas nem de DTD (não use as flags LIBXML_NOENT e LIBXML_DTDLOAD), usar LIBXML_NONET, rejeitar documentos com declaração DOCTYPE quando o seu formato não precisa dela, LIMITAR O TAMANHO da entrada (para evitar também a expansão exagerada de entidades, que esgota memória) e tratar os erros do libxml sem mostrá-los ao usuário. Não dependa do padrão da versão do PHP ou da libxml em uso: declare a defesa no seu código. O exemplo usa apenas entradas inofensivas.', `<?php
declare(strict_types=1);

function carregarXmlSeguro(string $xml, int $maxBytes = 1_000_000): SimpleXMLElement
{
    if (strlen($xml) > $maxBytes) {
        throw new InvalidArgumentException('XML grande demais');
    } 
    if (stripos($xml, '<!DOCTYPE') !== false || stripos($xml, '<!ENTITY') !== false) {
        throw new InvalidArgumentException('DOCTYPE nao aceito');
    } 
    $anterior = libxml_use_internal_errors(true);
    try {
        // LIBXML_NONET: sem rede. NÃO use LIBXML_NOENT nem LIBXML_DTDLOAD.
        $obj = simplexml_load_string($xml, 'SimpleXMLElement', LIBXML_NONET);
        if ($obj === false) {
            throw new InvalidArgumentException('XML malformado');
        }
        return $obj;
    } finally {
        libxml_clear_errors();
        libxml_use_internal_errors($anterior);
    } 
}

$entradas = [
    'valido'     => '<pedido id="7"><cliente>Cliente Exemplo</cliente></pedido>',
    'malformado' => '<pedido><cliente></pedido>',
    'com doctype' => '<!DOCTYPE pedido [<!ENTITY teste "x">]><pedido>&teste;</pedido>',
    'enorme'     => '<a>' . str_repeat('x', 2_000_000) . '</a>',
];
foreach ($entradas as $rotulo => $xml) {
    try {
        $obj = carregarXmlSeguro($xml);
        echo $rotulo, ': ok (', $obj->getName(), ")\\n";
    } catch (InvalidArgumentException $e) {
        echo $rotulo, ': rejeitado - ', $e->getMessage(), "\\n";
    } 
}

// Saída real (executado com o PHP do XAMPP):
// valido: ok (pedido)
// malformado: rejeitado - XML malformado
// com doctype: rejeitado - DOCTYPE nao aceito
// enorme: rejeitado - XML grande demais`),
          sl('SOAP e WSDL em conceito', 'SOAP é um protocolo de serviços web baseado em XML: cada chamada vai dentro de um "envelope" XML. O WSDL é o arquivo XML que DESCREVE o serviço (operações, tipos de entrada e saída, endereço), e a partir dele as bibliotecas geram um cliente que parece chamar métodos locais. Aparece em sistemas corporativos e governamentais antigos. Em PHP existe a extensão soap, com as classes SoapClient e SoapServer; ela não está instalada aqui, então o código é ILUSTRATIVO, NÃO EXECUTADO AQUI. Cuidados: defina tempo limite de conexão, trate SoapFault (a exceção de erro do serviço), não registre o envelope inteiro nos logs se ele tiver dados pessoais e prefira endereços HTTPS conferidos.', `<?php
declare(strict_types=1);
// ilustrativo, não executado aqui (sem extensão soap)
try {
    $cliente = new SoapClient(getenv('WSDL_URL'), [   // URL vem do ambiente
        'connection_timeout' => 5,
        'exceptions'         => true,
        'trace'              => false,   // não guarda o envelope (pode ter dados pessoais)
    ]);
    $resposta = $cliente->consultarPedido(['id' => 7]);
} catch (SoapFault $e) {
    error_log('falha SOAP: ' . $e->faultcode);   // sem a mensagem do serviço nem dados do cliente
    throw new RuntimeException('Servico legado indisponivel');
}`),
          sl('Documentos fiscais, certificados e assinatura XML', 'No Brasil, documentos fiscais eletrônicos, como a NF-e, são arquivos XML com formato definido pelos órgãos competentes e transmitidos a serviços oficiais, geralmente por SOAP. As regras fiscais mudam e não são o foco aqui: use uma biblioteca mantida por quem acompanha a legislação, em vez de escrever tudo na mão, e confira a documentação oficial. O que interessa ao desenvolvedor: esses serviços exigem CERTIFICADO DIGITAL, um arquivo que guarda uma chave privada e identifica a empresa. ASSINATURA XML (XML Signature) é o mecanismo em que um trecho do documento recebe uma assinatura digital, para provar quem emitiu e que o conteúdo não foi alterado depois. Regra de ouro: certificado, chave privada e senha nunca ficam no repositório. Guarde-os fora da raiz pública, com permissão restrita, a senha em variável de ambiente ou cofre de segredos, e planeje a renovação antes do vencimento. O conteúdo desses documentos tem dados pessoais (nome, CPF/CNPJ, endereço): restrinja o acesso, mantenha só o prazo de guarda exigido e não coloque dados reais em testes ou logs.'),
          sl('Erros, timeouts, XML para JSON e anti-corrupção', 'Sistemas legados falham de formas imprevisíveis: ficam lentos, devolvem XML malformado ou campos em formato inesperado. Defina tempo limite de conexão e de resposta, repita com espera crescente só operações seguras de repetir (idempotentes, conceito do curso de APIs), converta falhas em exceções SUAS e devolva mensagens genéricas ao usuário, com detalhes só no log (sem dados pessoais). Para o resto do sistema não ficar preso ao formato do legado, crie uma CAMADA ANTI-CORRUPÇÃO: um adaptador que valida o XML e o traduz para objetos e JSON do seu domínio. O XML estranho fica restrito a essa borda, e mudanças do legado afetam um lugar só. O exemplo converte um pedido de XML para um objeto interno, validando o total e guardando o valor em centavos (inteiro), e depois para JSON.', `<?php
declare(strict_types=1);

// Camada anti-corrupção: o resto do sistema só vê este DTO, nunca o XML do legado
final class Pedido
{
    public function __construct(
        public readonly int $id,
        public readonly string $cliente,
        public readonly int $totalCentavos,
    ) {
    } 
}

function pedidoDoXml(SimpleXMLElement $x): Pedido
{
    $total = (string) $x->total;
    if (!preg_match('/^\\d+\\.\\d{2}$/', $total)) {
        throw new UnexpectedValueException('total invalido');
    } 
    return new Pedido(
        (int) $x['id'],
        trim((string) $x->cliente),
        (int) round(((float) $total) * 100),
    );
}

$ok = simplexml_load_string('<pedido id="7"><cliente> Cliente Exemplo </cliente><total>150.50</total></pedido>', 'SimpleXMLElement', LIBXML_NONET);
$ruim = simplexml_load_string('<pedido id="8"><cliente>Outro</cliente><total>abc</total></pedido>', 'SimpleXMLElement', LIBXML_NONET);

echo json_encode(pedidoDoXml($ok), JSON_UNESCAPED_UNICODE), "\\n";
try {
    pedidoDoXml($ruim);
} catch (UnexpectedValueException $e) {
    echo 'erro mapeado: ', $e->getMessage(), "\\n";
}

// Saída real (executado com o PHP do XAMPP):
// {"id":7,"cliente":"Cliente Exemplo","totalCentavos":15050}
// erro mapeado: total invalido`)
        ]
      },
      questions: [
        mcq('q1', 'Em um documento XML com namespace padrão, o XPath //pedido não encontra nada, e //p:pedido encontra depois de registrar o prefixo p para a URI. Por que isso acontece?', 'c', ['O XPath só funciona em documentos sem atributos, e o prefixo registrado remove os atributos do documento', 'O prefixo p é um nome reservado pelo PHP que ativa o modo de busca otimizado para árvores grandes', 'Elementos em namespace só são achados com um prefixo registrado para a URI do namespace', 'O XML precisa ser convertido em JSON antes de qualquer consulta, e o prefixo indica essa conversão'], 'No namespace, o que identifica o elemento é a URI, e a consulta precisa de um prefixo registrado para ela; o nome do prefixo é livre. O XPath funciona com atributos, p não é palavra reservada e não há conversão para JSON.'),
        mcq('q2', 'Um arquivo XML de centenas de megabytes estoura o limite de memória ao ser carregado com SimpleXML. Qual solução a lição indica?', 'a', ['Ler em fluxo com XMLReader, que mantém só o nó atual na memória', 'Aumentar o limite de memória do PHP para um valor enorme e continuar usando o SimpleXML normalmente', 'Remover os atributos do arquivo antes de carregar, o que faz o documento caber na memória disponível', 'Trocar para DOMDocument, que consome menos memória que o SimpleXML em qualquer situação de uso'], 'XMLReader avança nó a nó, então o consumo não cresce com o tamanho do arquivo. Aumentar o limite só adia o problema, remover atributos não resolve a escala e o DOMDocument também carrega a árvore inteira.'),
        mcq('q3', 'Qual combinação de medidas reduz o risco de XXE ao processar XML vindo de fora?', 'd', ['Usar LIBXML_NOENT para que as entidades sejam substituídas na hora e assim deixem de ser perigosas', 'Mostrar ao usuário a mensagem de erro completa do libxml para que ele consiga corrigir o próprio documento', 'Confiar no padrão da versão do PHP em uso e não escrever defesa explícita no código da aplicação', 'Sem entidades externas nem DTD, com LIBXML_NONET, limite de tamanho e rejeição de DOCTYPE desnecessário'], 'A defesa é explícita: sem entidades externas e DTD, sem rede, com limite de tamanho e sem DOCTYPE desnecessário. LIBXML_NOENT faz o oposto do que se quer, a mensagem de erro vaza detalhes internos, e depender do padrão da versão deixa a segurança fora do seu controle.'),
        fill('q4', 'Complete a flag do libxml que impede o parser de acessar a rede durante o carregamento (escreva o nome completo da constante).', `$obj = simplexml_load_string($xml, 'SimpleXMLElement', ___);`, ['LIBXML_NONET'], 'LIBXML_NONET bloqueia acesso à rede pelo parser, uma das camadas contra XXE e SSRF.'),
        mcq('q5', 'Para que serve o arquivo WSDL em um serviço SOAP?', 'b', ['Guarda o certificado digital e a chave privada que assinam cada envelope enviado ao serviço remoto', 'Descreve o serviço (operações, tipos, endereço), e dele se gera um cliente com métodos locais', 'Contém os dados dos pedidos que o serviço entrega, em formato XML, para consulta sem conexão', 'Define o tempo limite de conexão e as tentativas de repetição que o cliente deve usar nas chamadas'], 'O WSDL é a descrição do contrato do serviço. Certificado e chave são outros arquivos e não devem ficar no repositório, os dados trafegam nas mensagens e o tempo limite é configuração do cliente.'),
        mcq('q6', 'Onde devem ficar o certificado digital e a chave privada usados para assinar documentos fiscais?', 'a', ['Nunca no repositório: em área fora da raiz pública, com permissão restrita e senha em cofre ou variável de ambiente', 'Em uma pasta do repositório chamada certs, para que a equipe inteira tenha acesso à mesma cópia atualizada', 'Dentro do próprio XML do documento, junto da assinatura, para que o destinatário consiga encontrá-los', 'Na pasta pública do servidor web, com um nome difícil de adivinhar, para facilitar o download pela equipe'], 'Chave privada e senha são segredos e não pertencem ao repositório nem a uma pasta pública. Dentro do XML vai só a assinatura (e, quando for o caso, o certificado público), nunca a chave privada, e um nome difícil de adivinhar não é controle de acesso.'),
        mcq('q7', 'Qual é o objetivo de uma camada anti-corrupção ao integrar um sistema legado?', 'c', ['Repetir automaticamente todas as chamadas que falharem, sem limite de tentativas, até o legado responder', 'Gravar o XML completo de cada resposta no log para facilitar a auditoria futura de qualquer incidente', 'Isolar o formato do legado em um adaptador que valida e traduz os dados para o modelo do sistema', 'Impedir que o sistema legado seja alterado, congelando o formato dele durante a vida do projeto'], 'O adaptador mantém o formato estranho na borda e protege o domínio de mudanças do legado. Repetir sem limite pode sobrecarregar o serviço, logar o XML inteiro expõe dados pessoais e o legado continua mudando por conta própria.'),
        fill('q8', 'Complete o nome da classe que faz leitura de XML em fluxo, nó por nó, sem carregar o arquivo inteiro na memória.', `$leitor = new ___();
$leitor->open($arquivo, null, LIBXML_NONET);`, ['XMLReader'], 'XMLReader lê em fluxo e mantém só o nó atual na memória.')
      ]
    },
    {
      id: 'phi-30-e-mail-smtp-e-notificacoes',
      title: 'E-mail, SMTP e notificações',
      goal: 'Enviar e-mail de forma segura e entregável, gerar links de recuperação com token aleatório, hash e expiração e respeitar consentimento e LGPD.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'mail() x bibliotecas',
            'O PHP tem a função mail(), que entrega a mensagem ao programa de e-mail do próprio servidor. Ela é limitada: depende de configuração do servidor, não autentica num serviço SMTP externo com facilidade, complica HTML, anexos e codificação e, se você montar cabeçalhos concatenando dados da pessoa, abre espaço para INJEÇÃO DE CABEÇALHO (quebras de linha inseridas para criar cabeçalhos extras). Por isso projetos usam bibliotecas: PHPMailer e Symfony Mailer (usado também pelo Laravel), que cuidam de SMTP com TLS, anexos, HTML e codificação. Ilustrativo, não executado aqui: não há servidor de e-mail neste ambiente.'
          ),
          sl(
            'SMTP e provedores transacionais',
            'SMTP é o protocolo de envio de e-mail: você informa servidor, porta, criptografia (TLS) e credenciais. As credenciais ficam em VARIÁVEIS DE AMBIENTE, nunca no código nem no repositório (use placeholders como <SEGREDO> em exemplos). Em produção, é comum usar um provedor de e-mail transacional (como Amazon SES, Mailgun ou Postmark, citados só por nome), por SMTP ou por API HTTP: eles cuidam de reputação de envio, filas, retentativas e relatórios de entrega. E-mails de sistema (recuperação de senha, comprovante) são TRANSACIONAIS; promoções são marketing e seguem regras diferentes de consentimento.',
            `// Ilustrativo, não executado aqui (Symfony Mailer / PHPMailer)
// DSN lido do ambiente, nunca escrito no código:
// MAILER_DSN=smtp://<USUARIO>:<SEGREDO>@smtp.provedor.example:587
$email = (new Email())
    ->from('nao-responda@example.com')
    ->to($destinatarioValidado)
    ->subject('Recuperação de senha')
    ->text("Use o link para criar uma nova senha:\\n$link");`
          ),
          sl(
            'SPF, DKIM e DMARC',
            'Qualquer um pode escrever "From: banco@..." num e-mail; por isso provedores de caixa de entrada checam se o remetente é autêntico. Três mecanismos de DNS (conceito): SPF lista quais servidores podem enviar e-mail pelo seu domínio; DKIM assina cada mensagem com uma chave, e o destinatário confere a assinatura com a chave pública publicada no DNS; DMARC diz o que fazer quando SPF ou DKIM falham (ignorar, quarentena, rejeitar) e pede relatórios. Sem eles, seus e-mails legítimos tendem a cair em spam e golpistas podem se passar pelo seu domínio. A configuração é feita no DNS e no provedor, não no PHP.'
          ),
          sl(
            'Injeção de cabeçalho e validação',
            'Nunca coloque dados vindos de um formulário diretamente em cabeçalhos de e-mail (Assunto, Para, Responder-para). Se o texto contiver quebras de linha (\\r ou \\n), a pessoa pode inventar cabeçalhos novos, como destinatários extras, e usar o seu servidor para enviar spam. Defesas: validar o e-mail com filter_var(..., FILTER_VALIDATE_EMAIL), rejeitar valores com quebras de linha em campos de cabeçalho, usar uma biblioteca que trate isso e fixar o remetente em configuração. O corpo da mensagem também deve escapar HTML se for e-mail HTML com dados da pessoa.',
            `$destino = trim($_POST['email'] ?? '');
if (!filter_var($destino, FILTER_VALIDATE_EMAIL)
    || preg_match('/[\\r\\n]/', $destino)) {
    http_response_code(422);
    exit('E-mail inválido');
}`
          ),
          sl(
            'Link de recuperação de senha seguro',
            'O fluxo seguro: 1) a pessoa informa o e-mail; 2) a aplicação responde SEMPRE com a mesma mensagem genérica ("se o e-mail existir, enviaremos instruções"), para não revelar quais e-mails estão cadastrados; 3) gera um TOKEN aleatório com random_bytes (imprevisível), envia o token no link e guarda no banco apenas o HASH dele (assim, um vazamento do banco não entrega links válidos); 4) o token tem expiração curta e uso único; 5) ao receber o token, a aplicação calcula o hash e compara com hash_equals (tempo constante). O endereço-base do link vem da configuração, nunca do cabeçalho Host da requisição (que pode ser forjado). Erro comum: token previsível (md5 do e-mail ou do horário) ou sem expiração.'
          ),
          sl(
            'Consentimento e LGPD em e-mails',
            'E-mail transacional é consequência de uma ação da pessoa (recuperar senha, comprar) e deve conter só o necessário. E-mail de marketing exige uma base legal adequada, em geral o consentimento claro (opt-in) para uma finalidade específica, com opção fácil de descadastro e registro de quando e como a pessoa consentiu e do que aceitou. Boas práticas: colete só o e-mail (minimização), não compre listas, não coloque dados pessoais sensíveis no corpo ou no assunto, e guarde logs de envio sem o conteúdo da mensagem. LGPD (Lei 13.709/2018) em visão geral; a aplicação ao seu caso exige orientação jurídica.'
          ),
          sl(
            'Token de recuperação, executado',
            'O código gera um token de 64 caracteres hexadecimais com random_bytes, guarda só o SHA-256 dele num registro (o "banco" é um array), e valida: token errado falha, token certo no prazo funciona uma única vez, e depois de expirar também falha. A comparação usa hash_equals. Os valores aleatórios mudam a cada execução, mas os resultados mostrados são estáveis.',
            `<?php
declare(strict_types=1);

// Gerar o token de recuperação: o e-mail leva o token; o banco guarda só o hash
$token = bin2hex(random_bytes(32));            // 64 caracteres hexadecimais
$hashGuardado = hash('sha256', $token);
$expiraEm = 1000 + 900;                        // 15 minutos (tempo simulado)
$registro = ['usuario_id' => 7, 'hash' => $hashGuardado, 'expira_em' => $expiraEm, 'usado' => false];

echo "Tamanho do token: " . strlen($token) . "\\n";
echo "O banco guarda o token puro? " . ($registro['hash'] === $token ? 'sim' : 'não') . "\\n";

function validarToken(array &$registro, string $tokenRecebido, int $agora): bool
{
    if ($registro['usado'] || $agora > $registro['expira_em']) { return false; }
    $ok = hash_equals($registro['hash'], hash('sha256', $tokenRecebido)); // tempo constante
    if ($ok) { $registro['usado'] = true; }      // uso único
    return $ok;
}

echo "Token errado: " . var_export(validarToken($registro, bin2hex(random_bytes(32)), 1100), true) . "\\n";
echo "Token certo, no prazo: " . var_export(validarToken($registro, $token, 1100), true) . "\\n";
echo "Mesmo token de novo: " . var_export(validarToken($registro, $token, 1101), true) . "\\n";

$registro2 = ['usuario_id' => 7, 'hash' => $hashGuardado, 'expira_em' => $expiraEm, 'usado' => false];
echo "Token certo, depois de expirar: " . var_export(validarToken($registro2, $token, 2000), true) . "\\n";

// Link montado a partir de uma base fixa da configuração, não do cabeçalho Host da requisição
$base = 'https://app.example.com';
echo "Link: $base/recuperar?token=<TOKEN>\\n";

/* Saída (executado com o PHP instalado):
Tamanho do token: 64
O banco guarda o token puro? não
Token errado: false
Token certo, no prazo: true
Mesmo token de novo: false
Token certo, depois de expirar: false
Link: https://app.example.com/recuperar?token=<TOKEN>
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Por que a maioria dos projetos prefere PHPMailer ou Symfony Mailer à função mail()?', 'd', [
          'Garantem que a mensagem chegue na caixa de entrada, dispensando SPF, DKIM e DMARC',
          'Dispensam servidor SMTP, enviando o e-mail diretamente de dentro do navegador da pessoa',
          'São mais rápidas porque guardam as mensagens em cache do Redis antes do envio',
          'Oferecem SMTP autenticado com TLS, HTML, anexos e tratamento seguro de cabeçalhos'
        ], 'As bibliotecas resolvem exatamente as limitações do mail(): autenticação, criptografia, formatos e cabeçalhos seguros. Entregabilidade ainda depende de SPF/DKIM/DMARC e reputação, o envio parte do servidor (não do navegador) e velocidade não é o ponto.'),
        mcq('q2', 'O que o DKIM faz?', 'b', [
          'Lista os endereços IP que têm permissão de enviar e-mail pelo domínio, sem assinar nada',
          'Assina as mensagens com uma chave, e o destinatário confere a assinatura com a chave pública do DNS',
          'Define o que fazer com mensagens que falham, escolhendo entre ignorar, mandar para quarentena ou rejeitar a mensagem',
          'Cifra o corpo do e-mail para que o destinatário consiga lê-lo no caminho'
        ], 'DKIM é assinatura digital das mensagens verificada via DNS. A lista de servidores autorizados é o SPF, a política para falhas é o DMARC e DKIM não cifra o conteúdo (a mensagem continua legível em trânsito, a menos que outras camadas cifrem).'),
        mcq('q3', 'Um formulário "fale conosco" monta o cabeçalho "Reply-To" com o e-mail digitado. Qual é o risco e a defesa?', 'c', [
          'Excesso de tamanho do cabeçalho; limitar o campo a vinte caracteres e remover o ponto do domínio',
          'Vazamento do e-mail pela URL; passar o campo por GET em vez de POST',
          'Injeção de cabeçalho; validar com filter_var e rejeitar quebras de linha, de preferência usando uma biblioteca',
          'Perda do acento do nome; trocar o charset do banco para ASCII antes de enviar'
        ], 'Quebras de linha no valor permitem criar cabeçalhos extras (por exemplo, destinatários ocultos). A defesa é validar e usar biblioteca. Limitar caracteres não elimina a injeção, GET piora a exposição do dado e o charset não tem relação com cabeçalhos.'),
        fill('q4', 'Qual função gera os bytes aleatórios seguros para o token de recuperação?', `$token = bin2hex(___(32));  // 64 caracteres hexadecimais`, ['random_bytes'], 'random_bytes usa uma fonte criptograficamente segura. Funções como rand, mt_rand, uniqid ou md5 do horário são previsíveis e não servem para tokens de segurança.'),
        mcq('q5', 'Por que o banco guarda o hash do token de recuperação, e não o token?', 'a', [
          'Se o banco vazar, os hashes não permitem montar links válidos',
          'O hash é mais curto, então ocupa menos espaço e a busca fica mais rápida',
          'O hash permite recuperar o token original quando a pessoa o esquece',
          'O PHP exige hash em colunas de data de expiração para comparar o prazo'
        ], 'Assim como em senhas, guardar só o hash protege contra vazamento: o atacante não consegue reconstruir o token a partir dele. O hash não é mais curto que o token hexadecimal de 64 caracteres (SHA-256 também tem 64), não é reversível e o PHP não exige hash para datas.'),
        mcq('q6', 'Qual resposta a tela "esqueci minha senha" deve dar quando o e-mail digitado não existe no cadastro?', 'c', [
          '"E-mail não cadastrado", para a pessoa tentar de novo com outro endereço',
          'Um erro 500, para indicar que o servidor não encontrou o usuário',
          'A mesma mensagem genérica dada quando o e-mail existe, sem revelar quem está cadastrado',
          'Enviar um e-mail com o último token usado por esse endereço'
        ], 'Uma resposta uniforme impede enumerar quais e-mails existem na base. Dizer "não cadastrado" ou devolver um erro diferente revela a informação, e reenviar um token antigo seria inseguro (tokens são de uso único e expiram).'),
        mcq('q7', 'O link de recuperação deve ser montado com qual base de endereço?', 'c', [
          'O cabeçalho Host da requisição recebida, para funcionar em qualquer domínio',
          'O valor do campo "referer" enviado pelo navegador, para voltar à página anterior',
          'Uma URL fixa vinda da configuração da aplicação',
          'Um parâmetro "base" na própria requisição, para flexibilizar os ambientes'
        ], 'Host, Referer e parâmetros da requisição podem ser forjados; um atacante poderia fazer o e-mail legítimo conter um link para um site dele (envenenamento do link de recuperação). A base fixa vem da configuração confiável.'),
        fill('q8', 'Qual função compara o hash esperado com o recebido em tempo constante, evitando vazar informação por diferença de tempo?', `$ok = ___($hashGuardado, hash('sha256', $tokenRecebido));`, ['hash_equals'], 'hash_equals compara strings em tempo constante. O operador == ou === pode terminar mais cedo no primeiro caractere diferente e, em teoria, permitir inferir o valor por medição de tempo.'),
      ]
    },
    {
      id: 'phi-31-testes-com-phpunit-pest-e-mocks',
      title: 'Testes com PHPUnit, Pest e mocks',
      goal: 'Escrever testes rápidos e determinísticos no padrão AAA, usar data providers e dublês (stub, mock, fake) e entender o que é cobertura.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que testar e que tipos de teste existem',
            'Teste automatizado é código que verifica se outro código se comporta como esperado, e roda sempre que você muda algo, avisando se você quebrou uma regra. Alguns tipos: de UNIDADE (uma função ou classe isolada, rápido), de INTEGRAÇÃO (várias peças juntas, como a classe e o banco; próxima lição) e de PONTA A PONTA (o sistema inteiro pela interface, mais lento). Uma boa suíte tem muitos testes de unidade, menos de integração e poucos de ponta a ponta. Um teste bom é rápido, determinístico (mesmo resultado sempre) e independente dos demais.'
          ),
          sl(
            'PHPUnit, Pest e o padrão AAA',
            'PHPUnit é o framework de testes mais usado do PHP: classes de teste com métodos que usam asserções (assertSame, assertTrue, expectException). Pest (citado só por nome) é uma camada sobre ele, com sintaxe mais enxuta (it(\'...\', fn() => expect($x)->toBe(3))). Ambos exigem Composer, então são ilustrativos aqui. Em qualquer ferramenta, organize cada teste em AAA: Arrange (preparar os dados e objetos), Act (executar a ação testada) e Assert (verificar o resultado). Um teste verifica UMA coisa, e o nome descreve o comportamento (cupom_expirado_nao_e_valido).',
            `// Ilustrativo, não executado aqui (PHPUnit)
final class DescontoTest extends \\PHPUnit\\Framework\\TestCase
{
    public function test_dez_por_cento_de_mil_centavos(): void
    { 
        $preco = 1000;                       // Arrange
        $final = desconto($preco, 10);       // Act
        $this->assertSame(900, $final);      // Assert
    } 
}`
          ),
          sl(
            'Data providers',
            'Muitos testes diferem só nos dados: preço 1000 com 0%, 10%, 100%. Em vez de copiar o teste, um DATA PROVIDER fornece uma lista de casos (entradas e resultado esperado) e o framework roda o mesmo teste para cada um, mostrando qual caso falhou. Escolha casos de borda: zero, o maior valor possível, vazio, negativo e o limite exato (um item antes e um depois). Erro comum: testar só o "caminho feliz" e esquecer entradas inválidas.'
          ),
          sl(
            'Dublês: stub, mock e fake',
            'Um teste de unidade não deve depender de relógio real, internet, banco ou envio de e-mail, pois isso o torna lento e instável. Troca-se a dependência por um DUBLÊ, o que só é possível se ela entrar por injeção de dependência (por interface). STUB: devolve respostas prontas (um relógio que sempre diz "agora são 50"). MOCK: além de responder, verifica a interação (o e-mail foi enviado uma vez, para este destinatário). FAKE: implementação simples e funcional, como um repositório em memória. Dublê demais acopla o teste à implementação: prefira fakes e stubs, e mocks só quando a interação é o resultado que importa.'
          ),
          sl(
            'Determinismo, velocidade e cobertura',
            'Testes instáveis (às vezes passam, às vezes falham) vêm de: relógio e aleatoriedade (injete-os), ordem de execução (cada teste prepara o seu estado), rede e dados compartilhados. Mantenha a suíte rápida para que rodar seja um hábito. COBERTURA mede que fração das linhas foi executada pelos testes; ela mostra o que NÃO está testado, mas não garante que o que está coberto foi bem verificado (um teste sem asserção "cobre" uma linha). Use como indicador, não como meta absoluta. Dados nos testes devem ser fictícios, nunca cópias de dados reais de pessoas.'
          ),
          sl(
            'Mini framework de testes em PHP puro, executado',
            'Como PHPUnit exige Composer, aqui está o mecanismo em poucas linhas: uma asserção que lança exceção, um executor que roda cada teste e conta os resultados, um data provider como array de casos e um relógio falso injetado no Cupom. Um caso foi errado de propósito (esperado 400 para 50% de 1000) para mostrar como uma falha é reportada com esperado x obtido.',
            `<?php
declare(strict_types=1);

final class Falha extends Exception {}

function afirmarIgual(mixed $esperado, mixed $obtido, string $msg = ''): void
{
    if ($esperado !== $obtido) {
        throw new Falha(sprintf('%s esperado=%s obtido=%s', $msg, var_export($esperado, true), var_export($obtido, true)));
    } 
}

function rodar(array $testes): void
{
    $ok = 0; $falhas = 0;
    foreach ($testes as $nome => $teste) {
        try { $teste(); $ok++; echo "  ok    $nome\\n"; }
        catch (Falha $e) { $falhas++; echo "  FALHA $nome: {$e->getMessage()}\\n"; }
    } 
    echo "Resultado: $ok passaram, $falhas falharam\\n";
}

// Código sob teste: depende de um relógio (injetado) para ser determinístico
interface Relogio { public function agora(): int; }
final class RelogioFalso implements Relogio {
    public function __construct(private int $t) {}
    public function agora(): int { return $this->t; }
}
final class Cupom {
    public function __construct(private int $expiraEm, private Relogio $relogio) {}
    public function valido(): bool { return $this->relogio->agora() < $this->expiraEm; }
}
function desconto(int $centavos, int $percentual): int { return intdiv($centavos * (100 - $percentual), 100); }

$testes = [];
// Data provider: casos como dados
$casos = [
    'sem desconto' => [1000, 0, 1000],
    'dez por cento' => [1000, 10, 900],
    'cem por cento' => [1000, 100, 0],
    'arredonda para baixo' => [999, 10, 899],
    'caso com erro proposital' => [1000, 50, 400],
];
foreach ($casos as $nome => [$preco, $pct, $esperado]) {
    $testes["desconto: $nome"] = fn() => afirmarIgual($esperado, desconto($preco, $pct));
}
$testes['cupom válido antes de expirar'] = fn() => afirmarIgual(true, (new Cupom(100, new RelogioFalso(50)))->valido());
$testes['cupom inválido depois de expirar'] = fn() => afirmarIgual(false, (new Cupom(100, new RelogioFalso(100)))->valido());

rodar($testes);

/* Saída (executado com o PHP instalado):
ok    desconto: sem desconto
  ok    desconto: dez por cento
  ok    desconto: cem por cento
  ok    desconto: arredonda para baixo
  FALHA desconto: caso com erro proposital:  esperado=400 obtido=500
  ok    cupom válido antes de expirar
  ok    cupom inválido depois de expirar
Resultado: 6 passaram, 1 falharam
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual descrição corresponde ao padrão AAA de organização de um teste?', 'd', [
          'Analyze (analisar), Apply (aplicar a correção) e Approve (aprovar a versão para produção)',
          'Authenticate (autenticar), Authorize (autorizar) e Audit (auditar o acesso do usuário)',
          'Allocate (alocar memória), Access (acessar o banco) e Archive (arquivar o log)',
          'Arrange (preparar), Act (executar a ação) e Assert (verificar o resultado)'
        ], 'AAA são as três fases de um teste: preparar, agir, verificar. As outras sequências misturam conceitos de segurança, desenvolvimento ou infraestrutura que não descrevem a estrutura de um teste.'),
        mcq('q2', 'Você precisa testar o desconto para 0%, 10%, 100% e para um preço que gera arredondamento. Qual é a melhor técnica?', 'c', [
          'Copiar e colar o teste quatro vezes, trocando os números, para facilitar a leitura',
          'Escrever um único teste com um laço que para ao primeiro caso que falhar, sem informar qual foi',
          'Um data provider com os casos, executando o mesmo teste para cada linha de dados',
          'Testar o caso de 10%, que representa bem os demais'
        ], 'Um data provider reutiliza o teste e informa qual caso falhou. Copiar e colar gera duplicação, um laço que esconde qual caso falhou dificulta o diagnóstico e testar um valor só deixa os casos de borda (0%, 100%, arredondamento) sem verificação.'),
        mcq('q3', 'O Cupom verifica se está válido comparando com o horário atual (time()). Os testes passam de manhã e falham à noite. Qual é a correção?', 'a', [
          'Injetar um relógio (interface) e usar um relógio falso com horário fixo nos testes',
          'Rodar os testes no mesmo horário do dia, usando o agendador do servidor',
          'Remover a verificação de validade do Cupom para o teste ficar estável',
          'Aumentar o prazo do cupom para dez anos, de modo que não expire durante os testes'
        ], 'O teste era não determinístico por depender do relógio real; injetar o relógio torna o resultado previsível. Agendar os testes esconde o defeito do projeto, remover a regra deixa de testar o comportamento e um prazo longo não cobre o caso de cupom expirado.'),
        fill('q4', 'Qual método de asserção do PHPUnit compara valor E tipo, equivalente ao operador ===?', `$this->___(900, desconto(1000, 10));`, ['assertSame'], 'assertSame usa === (valor e tipo iguais). assertEquals usa a comparação frouxa (==) e poderia aceitar "900" no lugar de 900, escondendo erros de tipo.'),
        mcq('q5', 'Qual é a diferença entre stub e mock?', 'a', [
          'O stub devolve respostas prontas; o mock também verifica como foi chamado (quantas vezes, com quais argumentos)',
          'O stub grava dados no banco real durante o teste; o mock só lê os dados e não grava nada nele',
          'O stub só existe em Pest; o mock só existe em PHPUnit',
          'O stub roda mais devagar porque usa a rede; o mock roda em memória e não usa a rede'
        ], 'Stub fornece respostas; mock acrescenta verificação de interação. Nenhum deles toca o banco real (o objetivo é isolar), ambos existem nas duas ferramentas e a velocidade vem de não usar rede em qualquer dublê.'),
        mcq('q6', 'Uma suíte tem 100% de cobertura de linhas, mas alguns testes não têm nenhuma asserção. O que isso significa?', 'a', [
          'As linhas foram executadas, mas o comportamento não foi verificado; cobertura não prova qualidade',
          'O código está totalmente correto, pois cada linha passou pelos testes',
          'A cobertura está errada, já que testes sem asserção não executam as linhas do código sob teste',
          'Os testes sem asserção falham automaticamente, evitando qualquer problema'
        ], 'Cobertura mede execução, não verificação: um teste sem asserção executa linhas e passa. Por isso ela é um indicador do que falta testar, não um selo de correção. Testes sem asserção executam o código e não falham sozinhos.'),
        mcq('q7', 'Qual escolha deixa um teste de unidade mais rápido e estável?', 'b', [
          'Usar o banco de produção com dados reais para garantir realismo',
          'Trocar a dependência de banco e e-mail por fakes ou stubs injetados',
          'Esperar com sleep o tempo necessário para o serviço externo responder',
          'Depender da ordem de execução dos testes para reaproveitar dados'
        ], 'Dublês injetados eliminam rede, disco e banco. Usar produção é perigoso (dados pessoais reais, efeitos colaterais), sleep deixa a suíte lenta e instável e depender de ordem cria testes acoplados que quebram quando a ordem muda.'),
        fill('q8', 'Na saída executada, 5 casos de desconto geraram uma falha. Qual função da linguagem o framework usou para exibir o esperado e o obtido em texto, como 400 ou true?', `$texto = ___($valor, true);   // devolve a representação do valor como string`, ['var_export'], 'var_export com o segundo argumento true devolve o código PHP que representa o valor (400, true, \'texto\'), útil em mensagens de asserção. print_r e var_dump também mostram valores, mas var_export com true é a forma que devolve string e preserva o tipo na notação.'),
      ]
    },
    {
      id: 'phi-32-testes-de-integracao-e-banco-de-teste',
      title: 'Testes de integração e banco de teste',
      goal: 'Testar o código junto com o banco usando um banco de teste isolado, transações revertidas, fixtures fictícias e testes de HTTP e de contrato.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Unidade x integração',
            'Um teste de unidade isola uma peça com dublês. Um teste de INTEGRAÇÃO junta peças reais para verificar que elas conversam direito: o repositório com o banco de verdade, o controlador com o roteamento, a fila com o worker. Ele pega o que o teste de unidade não vê: SQL com erro de digitação, coluna que não existe, restrição do banco violada, mapeamento errado entre objeto e linha. É mais lento e por isso se escreve em menor número, para os pontos onde a integração é o risco. Erro comum: testar o repositório com um dublê do banco; o teste passa mesmo com o SQL quebrado.'
          ),
          sl(
            'Banco de teste',
            'O banco de teste precisa ser separado do de desenvolvimento e produção (nunca rode testes contra produção!). Uma opção rápida é o SQLite em memória, criado do zero a cada teste, que dispensa instalar servidor. Cuidado: SQLite e MySQL/PostgreSQL têm diferenças de dialeto e de tipos; se a consulta usa recursos específicos do seu SGBD, teste com o mesmo SGBD de produção, em container local ou no CI. Migrations criam o esquema do banco de teste, para que ele evolua junto com o de produção.'
          ),
          sl(
            'Isolamento entre testes',
            'Teste que depende de dados deixados por outro é frágil: muda a ordem e quebra. Três formas de isolar: (1) criar um banco novo por teste (simples e mais lento); (2) abrir uma TRANSAÇÃO no início do teste e fazer rollBack no fim, desfazendo tudo o que ele gravou (rápido; frameworks fazem isso com um traço de "refresh database"/"transactions"); (3) limpar as tabelas (TRUNCATE) entre os testes. Observação: se o código testado já usa transação própria, é preciso suporte a transações aninhadas (savepoints) ou usar a forma 1 ou 3.'
          ),
          sl(
            'Fixtures e dados fictícios',
            'Fixtures são os dados iniciais de que o teste precisa. Escreva-as como código claro (um método criarPedido(...) que insere o mínimo) ou use factories do framework, que geram dados fictícios variados. Use sempre dados inventados (usuario@example.com, "Cliente Fictício"), nunca uma cópia da base de produção: ela contém dados pessoais, e levá-la para máquinas de desenvolvedores e para o CI é um risco de privacidade. Cada teste deve criar apenas o que usa, deixando claro no próprio teste por que aquele dado importa.'
          ),
          sl(
            'Testando HTTP e contratos',
            'Para testar uma API sem subir um servidor de verdade, frameworks oferecem um CLIENTE DE TESTE (Laravel: $this->getJson, Symfony: KernelBrowser; ilustrativo, não executado aqui) que monta uma requisição, passa pela aplicação inteira e devolve a resposta para você verificar status, cabeçalhos e JSON, inclusive casos sem autenticação (401) e sem permissão (403). Um CONTRATO é o acordo sobre a forma da resposta (campos, tipos, códigos): teste que o contrato se mantém, validando o JSON contra um esquema (OpenAPI, JSON Schema) e, entre serviços, com testes de contrato (Pact, citado só por nome). Restrições do banco (CHECK, UNIQUE) também são contrato: teste que ele rejeita o inválido.',
            `// Ilustrativo, não executado aqui (cliente de teste de um framework)
$resposta = $this->getJson('/api/pedidos/501');
$resposta->assertStatus(401);                    // sem autenticação
$resposta = $this->actingAs($usuarioFicticio)->getJson('/api/pedidos/501');
$resposta->assertOk()->assertJsonStructure(['id', 'total_centavos']);`
          ),
          sl(
            'Integração com PDO, executada',
            'Este código testa um repositório de pedidos com o banco SQLite em memória. Cada teste recebe um banco novo (isolamento por criação); uma segunda demonstração insere duas fixtures dentro de uma transação e faz rollBack, mostrando que o banco volta a ficar vazio; e o último teste confirma que a restrição CHECK do banco rejeita um total negativo, tratando o esquema como parte do contrato.',
            `<?php
declare(strict_types=1);

final class RepositorioPedidos
{
    public function __construct(private PDO $pdo) {}
    public function criar(string $cliente, int $totalCentavos): int
    { 
        $st = $this->pdo->prepare('INSERT INTO pedidos (cliente, total_centavos) VALUES (?, ?)');
        $st->execute([$cliente, $totalCentavos]);
        return (int) $this->pdo->lastInsertId();
    } 
    public function total(): int
    { 
        return (int) $this->pdo->query('SELECT COUNT(*) FROM pedidos')->fetchColumn();
    } 
    public function buscar(int $id): ?array
    { 
        $st = $this->pdo->prepare('SELECT * FROM pedidos WHERE id = ?');
        $st->execute([$id]);
        return $st->fetch(PDO::FETCH_ASSOC) ?: null;
    } 
}

function novoBancoDeTeste(): PDO
{
    $pdo = new PDO('sqlite::memory:', options: [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $pdo->exec('CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente TEXT NOT NULL,
                total_centavos INTEGER NOT NULL CHECK (total_centavos >= 0))');
    return $pdo;
}

function teste(string $nome, callable $corpo): void
{
    try { $corpo(); echo "ok    $nome\\n"; }
    catch (Throwable $e) { echo "FALHA $nome: " . $e->getMessage() . "\\n"; }
}
function exigir(bool $cond, string $msg): void { if (!$cond) { throw new RuntimeException($msg); } }

// 1) Cada teste recebe um banco novo: isolamento total
teste('cria e busca pedido', function () {
    $repo = new RepositorioPedidos(novoBancoDeTeste());
    $id = $repo->criar('Cliente Fictício', 2500);
    exigir($repo->buscar($id)['total_centavos'] === 2500, 'total diferente');
});
teste('banco começa vazio (sem vazamento do teste anterior)', function () {
    exigir((new RepositorioPedidos(novoBancoDeTeste()))->total() === 0, 'havia dados');
});

// 2) Mesmo banco, mas cada teste dentro de uma transação revertida
$pdo = novoBancoDeTeste();
$repo = new RepositorioPedidos($pdo);
$pdo->beginTransaction();
$repo->criar('Fixture A', 100);
$repo->criar('Fixture B', 200);
echo "Dentro da transação: " . $repo->total() . " pedidos\\n";
$pdo->rollBack();
echo "Depois do rollback: " . $repo->total() . " pedidos\\n";

// 3) Teste de erro esperado: a restrição do banco é parte do contrato
teste('rejeita total negativo', function () use ($repo) {
    try { $repo->criar('Cliente Fictício', -1); }
    catch (PDOException) { return; }
    throw new RuntimeException('deveria ter falhado');
});

/* Saída (executado com o PHP instalado):
ok    cria e busca pedido
ok    banco começa vazio (sem vazamento do teste anterior)
Dentro da transação: 2 pedidos
Depois do rollback: 0 pedidos
ok    rejeita total negativo
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Um repositório de pedidos é testado com um dublê do PDO que devolve linhas prontas. Os testes passam, mas em produção uma consulta falha por um nome de coluna errado. O que faltou?', 'a', [
          'Um teste de integração com um banco de teste real, que executaria o SQL de verdade',
          'Mais um dublê, desta vez do servidor web, para simular a falha da consulta',
          'Um teste de unidade para cada coluna da tabela, usando valores aleatórios',
          'Aumentar a cobertura de linhas da classe de repositório para 100%, o que já detecta SQL inválido'
        ], 'Só uma execução real do SQL contra um banco revela coluna errada; o dublê devolve o que você mandou, não importa o SQL. Outro dublê não executa SQL, testes unitários por coluna continuam sem tocar no banco e cobertura de linhas mede execução do PHP, não a validade do SQL.'),
        mcq('q2', 'Qual vantagem tem usar SQLite em memória como banco de teste e qual cuidado ele exige?', 'c', [
          'Mantém os dados entre execuções dos testes, e é idêntico ao MySQL em qualquer consulta',
          'Só funciona com dados reais de clientes, por isso exige cuidado com a LGPD',
          'É rápido e isolado, mas pode divergir do SGBD de produção em dialeto e tipos',
          'Dispensa criar o esquema, pois aprende as tabelas a partir das consultas executadas'
        ], 'Velocidade e isolamento são os pontos fortes; a diferença de dialeto é o risco, resolvido testando com o SGBD real quando preciso. Em memória, os dados somem ao fim (é o que se quer), o SQLite não é idêntico ao MySQL e o esquema ainda precisa ser criado (por migrations ou SQL).'),
        mcq('q3', 'Dois testes passam sozinhos, mas o segundo falha quando rodam juntos, porque encontra um pedido deixado pelo primeiro. Qual é a correção?', 'c', [
          'Executar os testes em ordem alfabética para o segundo rodar antes do primeiro',
          'Remover a verificação do segundo teste que está falhando, mantendo só o primeiro',
          'Isolar o estado: transação revertida, banco novo por teste ou limpeza das tabelas',
          'Inserir um atraso entre os testes, para o primeiro terminar de gravar antes do segundo'
        ], 'Testes devem ser independentes: isolar o estado elimina a dependência de ordem. Escolher uma ordem só esconde o acoplamento, remover a verificação perde cobertura de comportamento e atraso não desfaz dados já gravados.'),
        fill('q4', 'Qual método do PDO desfaz tudo o que foi feito desde o beginTransaction, deixando o banco como estava antes do teste?', `$pdo->beginTransaction();
$repo->criar('Fixture A', 100);
$pdo->___();   // volta ao estado anterior`, ['rollBack'], 'rollBack descarta as alterações da transação aberta. Em testes isso devolve o banco ao estado inicial sem recriá-lo, e commit faria o oposto (tornaria as alterações definitivas).'),
        mcq('q5', 'Por que usar usuario@example.com e "Cliente Fictício" nas fixtures, em vez de copiar a base de produção?', 'b', [
          'A base de produção é grande demais para o SQLite, e o PHP recusa abrir arquivos desse tamanho',
          'Evita levar dados pessoais reais para testes e CI, reduzindo o risco de vazamento',
          'Dados fictícios são validados automaticamente pelo banco, enquanto os reais não são',
          'O example.com aceita e-mails de teste e devolve confirmação de entrega'
        ], 'Minimização e privacidade: dados reais não pertencem a máquinas de desenvolvimento nem a logs de CI. O tamanho não é a restrição principal, o banco não valida dados fictícios de forma especial e example.com é um domínio reservado que não entrega e-mails.'),
        mcq('q6', 'Em um teste de HTTP, a rota /api/pedidos/501 deve responder 401 para quem não está autenticado. Como verificar isso com o cliente de teste?', 'b', [
          'Ler o código do controlador e conferir se existe a palavra "401" escrita nele',
          'Fazer a requisição sem credenciais e afirmar que o status devolvido é 401',
          'Chamar o método do controlador diretamente, sem passar pelo roteamento e pelos middlewares',
          'Verificar que o banco não ganhou linha nova depois da requisição, sem olhar a resposta'
        ], 'O cliente de teste passa pela aplicação inteira (roteamento, middlewares, controlador), e é isso que prova a proteção. Ler o código não prova o comportamento, chamar o método direto contorna o middleware de autenticação e o banco sem linhas não demonstra qual resposta foi dada.'),
        mcq('q7', 'Um serviço de pedidos muda o campo "total_centavos" para "total" na resposta JSON. O que um teste de contrato detectaria?', 'b', [
          'Um erro de sintaxe no PHP, impedindo o serviço de iniciar corretamente',
          'A quebra do acordo sobre a forma da resposta, antes de os clientes falharem',
          'Uma consulta SQL lenta, que passaria a demorar o dobro do tempo',
          'Um vazamento de memória no worker, que cresceria a cada pedido recebido pela fila'
        ], 'Testes de contrato (esquema JSON, OpenAPI, Pact) verificam campos e tipos acordados e avisam quando uma mudança quebra os consumidores. Erro de sintaxe é pego ao carregar o código, lentidão pede medição de desempenho e vazamento de memória pede profiling.'),
        fill('q8', 'Qual restrição do esquema SQL abaixo garante, no próprio banco, que o total nunca seja negativo?', `CREATE TABLE pedidos (
    id INTEGER PRIMARY KEY,
    total_centavos INTEGER NOT NULL ___ (total_centavos >= 0)
);`, ['CHECK'], 'CHECK define uma condição que toda linha precisa satisfazer; o banco recusa inserções que a violam. É uma defesa em profundidade: mesmo que a validação do PHP falhe, o dado inválido não entra.'),
      ]
    },
    {
      id: 'phi-33-analise-estatica-com-phpstan-e-psalm',
      title: 'Análise estática com PHPStan e Psalm',
      goal: 'Entender o que a análise estática detecta, como usar níveis, tipos em docblocks e baseline, e como ela entra no fluxo de integração contínua.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é análise estática',
            'Análise estática é examinar o código SEM executá-lo para achar erros que o PHP só revelaria em tempo de execução, e só no caminho em que alguém passasse. PHPStan e Psalm são as ferramentas mais conhecidas do PHP (ilustrativo, não executado aqui: exigem Composer). Elas leem o código, acompanham os tipos que cada variável pode ter e avisam: "esta variável pode ser null aqui", "este método não existe nesta classe", "você passa string onde int é esperado", "este código nunca executa". Quanto mais tipos você declara, mais a ferramenta consegue provar.'
          ),
          sl(
            'Níveis e configuração',
            'O PHPStan trabalha com NÍVEIS, de 0 (verificações básicas, como classes e funções inexistentes) até um nível máximo, que exige tipagem rigorosa em tudo. A estratégia é começar num nível que o projeto aguente, deixar o CI barrar regressões e subir um nível por vez. O Psalm tem níveis equivalentes. A configuração fica num arquivo no repositório (phpstan.neon, psalm.xml) que lista as pastas analisadas, o nível e as exceções. Erro comum: tentar abrir direto no nível máximo num projeto legado, receber milhares de avisos e desistir.',
            `# phpstan.neon (ilustrativo, não executado aqui)
parameters:
    level: 5
    paths:
        - src
        - tests`
          ),
          sl(
            'Tipos em docblocks',
            'O PHP não tem tipos genéricos nativos: um array é só array. Os docblocks (comentários /** */) completam o que o código não expressa, e as ferramentas os leem: @param list<Pedido> $pedidos (lista de objetos Pedido), @return array<string, int> (chaves texto, valores inteiros), @param non-empty-string $nome. Com @template se declara um tipo genérico (uma coleção de T). Esses comentários não mudam a execução, apenas informam a análise; por isso devem ser mantidos corretos, e tipos nativos (int, ?string, union types) devem ser preferidos sempre que o PHP os suportar.',
            `/**
 * @param list<array{id: int, total_centavos: int}> $pedidos
 * @return array<int, int> total por id de pedido
 */
function totaisPorPedido(array $pedidos): array
{
    $totais = [];
    foreach ($pedidos as $p) {
        $totais[$p['id']] = $p['total_centavos'];
    } 
    return $totais;
}`
          ),
          sl(
            'O que a análise estática pega',
            'O exemplo clássico é o null: uma função que devolve ?string e um código que a usa sem checar. O PHP só falha quando aquele caminho roda com null (às vezes em produção, às vezes só em um caso raro). A análise estática avisa antes. Também pega: chamada a método que não existe, argumento de tipo errado, retorno que não bate com a declaração, propriedade lida sem ser inicializada, comparação que nunca é verdadeira e código morto. O que NÃO pega: erros de lógica de negócio (a regra errada, mas bem tipada), problemas de desempenho e comportamento de dados externos. Ela complementa os testes, não os substitui.',
            `function buscarNome(int $id): ?string { /* ... */ return null; }

$nome = buscarNome(7);
echo strlen($nome);        // análise: $nome pode ser null (strlen espera string)

// Correção: tratar o caso null
echo strlen($nome ?? '');`
          ),
          sl(
            'Baseline e integração no CI',
            'Em um projeto existente, a primeira análise pode listar centenas de problemas. A BASELINE é um arquivo que registra os erros atuais como "dívida conhecida": a ferramenta passa a ignorá-los e acusa só os NOVOS. Assim o time impede que o problema cresça e vai reduzindo a baseline aos poucos. No CI (próxima lição), a análise roda a cada alteração e reprova a mudança se houver erro novo. Ignorar uma linha específica é possível (@phpstan-ignore), mas deve ser exceção com justificativa: ignorar à vontade esvazia o valor da ferramenta.'
          ),
          sl(
            'Análise estática em miniatura, executada',
            'Ferramentas reais precisam do Composer, mas o PHP traz dois recursos que mostram a ideia: token_get_all, que quebra o código em tokens SEM executá-lo, e a Reflection, que descreve funções, tipos e parâmetros. O script abaixo lê um trecho de código como texto e aponta funções sem tipo de retorno, e depois usa a Reflection para listar os tipos declarados de uma função, incluindo o nullable (?string) e o union (int|float).',
            `<?php
declare(strict_types=1);

// Mini analisador estático: lê o código SEM executá-lo e aponta funções sem tipo de retorno
$codigo = <<<'CODIGO'
<?php
function soma(int $a, int $b): int { return $a + $b; }
function dobro($x) { return $x * 2; }
function nome(): string { return 'x'; }
function achar(array $l, string $k) { return $l[$k] ?? null; }
CODIGO;

$tokens = token_get_all($codigo);
$n = count($tokens);
for ($i = 0; $i < $n; $i++) {
    if (!is_array($tokens[$i]) || $tokens[$i][0] !== T_FUNCTION) { continue; }
    $linha = $tokens[$i][2];
    $nome = null;
    $profundidade = 0;
    for ($j = $i + 1; $j < $n; $j++) {
        $t = $tokens[$j];
        if ($nome === null && is_array($t) && $t[0] === T_STRING) { $nome = $t[1]; }
        if ($t === '(') { $profundidade++; }
        if ($t === ')') {
            $profundidade--;
            if ($profundidade === 0) {
                // depois do ")" esperamos ":" (tipo de retorno) em vez de "{"
                $k = $j + 1;
                while (is_array($tokens[$k]) && $tokens[$k][0] === T_WHITESPACE) { $k++; }
                if ($tokens[$k] !== ':') {
                    echo "linha $linha: função $nome() sem tipo de retorno\\n";
                }
                break;
            }
        }
    } 
}

// Reflection: inspecionar tipos de uma função já carregada
function exemplo(?string $nome, int|float $valor): ?array { return null; }
$rf = new ReflectionFunction('exemplo');
foreach ($rf->getParameters() as $p) {
    echo 'parâmetro $' . $p->getName() . ': ' . $p->getType() . ' (aceita null: ' . ($p->getType()->allowsNull() ? 'sim' : 'não') . ")\\n";
}
echo 'retorno: ' . $rf->getReturnType() . "\\n";

/* Saída (executado com o PHP instalado):
linha 3: função dobro() sem tipo de retorno
linha 5: função achar() sem tipo de retorno
parâmetro $nome: ?string (aceita null: sim)
parâmetro $valor: int|float (aceita null: não)
retorno: ?array
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'O que significa dizer que o PHPStan faz "análise estática"?', 'd', [
          'Executa a aplicação em produção e coleta erros reais dos usuários enquanto ela roda',
          'Mede o consumo de memória e CPU enquanto a aplicação atende requisições de teste',
          'Compara o código com o de outros projetos da internet para achar plágio',
          'Examina o código sem executá-lo, deduzindo tipos para achar erros possíveis'
        ], 'A análise estática lê e raciocina sobre o código sem rodá-lo. Coletar erros em produção é monitoramento, medir CPU e memória é profiling e comparar com outros projetos não faz parte da ferramenta.'),
        mcq('q2', 'Um projeto legado com milhares de problemas quer adotar a análise estática. Qual estratégia é mais sensata?', 'b', [
          'Ligar o nível máximo de uma vez e corrigir os avisos antes de qualquer novo desenvolvimento',
          'Começar num nível baixo com baseline, barrar os erros novos e subir os níveis aos poucos',
          'Analisar só as pastas de testes, deixando o código de produção sem verificação',
          'Ignorar o resultado no CI até que a lista de avisos diminua sozinha com o tempo'
        ], 'Baseline + nível progressivo permite adoção sem paralisar o time e impede a dívida de crescer. O nível máximo imediato costuma levar à desistência, analisar só os testes deixa o código principal sem proteção e ignorar o resultado permite que erros novos entrem.'),
        mcq('q3', 'A função buscarNome(): ?string pode devolver null e o código faz strlen(buscarNome(7)). O que a ferramenta diz?', 'b', [
          'Que a função buscarNome não existe, já que devolve um tipo com interrogação',
          'Que o argumento pode ser null, mas strlen espera string; é preciso tratar o caso null antes',
          'Que o código está correto, porque o PHP converte null em string automaticamente e sem avisos',
          'Que o ponto de interrogação deve ser removido do tipo de retorno para o código passar'
        ], 'A análise percebe que ?string inclui null e que strlen não aceita null; o correto é tratar esse caso. A função existe, o PHP moderno em modo estrito não aceita null onde se espera string (e mesmo em modo frouxo isso é depreciado) e remover o ? esconderia o fato de que a função pode falhar.'),
        fill('q4', 'Qual anotação de docblock descreve uma lista (índices 0, 1, 2...) de objetos Pedido?', `/** @param ___<Pedido> $pedidos */
function total(array $pedidos): int { /* ... */ }`, ['list', 'array'], 'list<Pedido> indica um array com índices sequenciais de objetos Pedido. Escrever array<Pedido> também é aceito (menos específico), e o PHP, por si só, ignora esse comentário: ele serve à ferramenta e a quem lê.'),
        mcq('q5', 'Para que serve o arquivo de baseline?', 'c', [
          'Guardar o resultado dos testes unitários, para compará-los com o da última execução',
          'Corrigir automaticamente os erros encontrados, reescrevendo o código-fonte',
          'Registrar os erros já conhecidos para que só os novos sejam reportados e barrados',
          'Definir quais pessoas da equipe podem aprovar alterações no repositório'
        ], 'A baseline congela a dívida existente e deixa a análise focada no que é novo. Ela não armazena resultados de testes, não corrige código (isso é papel de ferramentas como Rector) e não trata de permissões de revisão.'),
        mcq('q6', 'Qual problema a análise estática NÃO consegue detectar?', 'a', [
          'Uma regra de negócio errada, como aplicar 10% em vez de 15%, com tipos corretos',
          'Uma chamada a um método que não existe na classe do objeto',
          'O uso de uma variável possivelmente nula como se fosse string',
          'Um retorno de tipo diferente do declarado na assinatura da função'
        ], 'Regras de negócio bem tipadas passam na análise e só testes (ou revisão) revelam o erro. Método inexistente, null mal tratado e retorno incompatível são exatamente os defeitos de tipo que a ferramenta encontra.'),
        mcq('q7', 'Qual é o papel correto dos comentários @param e @return de docblock para a análise?', 'c', [
          'Fazer o PHP validar os tipos em tempo de execução e lançar exceção se não baterem',
          'Substituir as declarações de tipo do PHP, que passam a ser opcionais em qualquer versão',
          'Informar tipos mais precisos que o PHP não expressa, sem alterar a execução do código',
          'Gerar só a documentação, sem relação com a análise estática'
        ], 'Docblocks complementam a análise com tipos como list<T> e array<string,int>, mas são comentários: o PHP os ignora ao executar. Não substituem tipos nativos (que devem ser preferidos) e são lidos pelas ferramentas, não apenas por geradores de documentação.'),
        fill('q8', 'Qual função do PHP quebra uma string de código em tokens sem executá-lo, base de várias ferramentas de análise?', `$tokens = ___($codigo);   // lista de tokens do código-fonte`, ['token_get_all'], 'token_get_all (extensão tokenizer) devolve os tokens do código, como T_FUNCTION e T_STRING, sem executá-lo. Foi com ela que o exemplo achou funções sem tipo de retorno.'),
      ]
    },
    {
      id: 'phi-34-estilo-de-codigo-e-integracao-continua',
      title: 'Estilo de código e integração contínua',
      goal: 'Padronizar o estilo com PSR-12 e ferramentas automáticas e montar um pipeline de CI com lint, testes, análise e auditoria, cuidando dos segredos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que padronizar o estilo',
            'Estilo de código é como o código é escrito: indentação, posição de chaves, nomes, ordem de imports. Quando cada pessoa escreve de um jeito, as revisões viram discussões de gosto e os diffs ficam poluídos por mudanças de espaço. A comunidade PHP tem um padrão: PSR-12 (estilo de código estendido; o PER Coding Style é o sucessor mantido pelo grupo, consulte a documentação). Regras típicas: 4 espaços (sem tabs), uma classe por arquivo, nomes de classe em StudlyCaps, de método em camelCase, declare(strict_types=1) logo no início e uma linha em branco depois da tag de abertura.'
          ),
          sl(
            'Ferramentas: fixer e sniffer',
            'Em vez de depender de revisão humana, ferramentas aplicam o estilo. PHP-CS-Fixer CORRIGE o código automaticamente conforme um conjunto de regras (por exemplo, @PSR12). PHP_CodeSniffer REPORTA violações (phpcs) e pode corrigir parte delas (phpcbf). O Pint (Laravel) é uma camada sobre o PHP-CS-Fixer. Ilustrativo, não executado aqui: são pacotes do Composer. Fluxo comum: localmente, o fixer roda no editor ou antes do commit; no CI, roda em modo de verificação (dry-run), que apenas falha se houver diferença, sem modificar arquivos. As regras ficam num arquivo do repositório, valendo para todos.'
          ),
          sl(
            'Um pipeline de integração contínua',
            'Integração contínua (CI) é rodar automaticamente, a cada alteração enviada ao repositório, uma sequência de verificações num ambiente limpo, para saber cedo se algo quebrou. Um pipeline típico de PHP: 1) obter o código; 2) instalar dependências (composer install a partir do lock); 3) lint de sintaxe (php -l em cada arquivo); 4) verificação de estilo; 5) análise estática; 6) testes; 7) composer audit (vulnerabilidades conhecidas nas dependências). Coloque as etapas rápidas antes das lentas para falhar cedo, e faça a proteção do branch principal exigir que o CI passe antes de aceitar a alteração.'
          ),
          sl(
            'Cache de dependências e velocidade',
            'Baixar todas as dependências a cada execução do pipeline é lento. O CI permite guardar um CACHE entre execuções (a pasta de cache do Composer e, às vezes, o vendor). A chave do cache deve depender do conteúdo do composer.lock (por exemplo, um hash do arquivo): se o lock não mudou, reaproveita; se mudou, refaz. Chave fixa demais serve dependências desatualizadas. O cache é uma otimização: o pipeline deve funcionar, só mais devagar, sem ele. Rodar testes em paralelo e analisar só o que mudou também ajudam a manter o CI rápido.'
          ),
          sl(
            'Segredos no CI',
            'Pipelines precisam de segredos (token de deploy, chave de registry), e eles são alvo valioso. Práticas: guardar em variáveis protegidas do serviço de CI, nunca no repositório; usar valores mascarados nos logs e jamais imprimir variáveis de ambiente ("echo $TOKEN" vaza); dar a cada segredo o mínimo de permissão (um token só para publicar, não de administrador); preferir credenciais de curta duração; não expor segredos a pipelines disparados por contribuições de terceiros (forks); e rotacionar o segredo se houver suspeita de vazamento. Lembre-se de que código malicioso numa dependência também roda no CI e pode ler o que estiver acessível.'
          ),
          sl(
            'Exemplo de pipeline',
            'Um exemplo no estilo de um arquivo de workflow (a sintaxe exata varia por serviço de CI e muda com o tempo; ilustrativo, não executado aqui). Repare na ordem (do mais rápido ao mais lento), na instalação com --no-interaction e --prefer-dist a partir do lock, no cache com chave derivada do lock e no segredo vindo de uma variável protegida, sem aparecer no código.',
            `# Ilustrativo, não executado aqui
name: ci
on: [pull_request]
jobs:
  qualidade:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<VERSAO>
      - name: Cache do Composer
        uses: actions/cache@<VERSAO>
        with:
          path: ~/.composer/cache
          key: composer-hash-do-composer-lock
      - run: composer install --no-interaction --prefer-dist
      - run: find src tests -name '*.php' -print0 | xargs -0 -n1 php -l
      - run: vendor/bin/php-cs-fixer fix --dry-run --diff
      - run: vendor/bin/phpstan analyse
      - run: vendor/bin/phpunit
      - run: composer audit`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual é a principal vantagem de padronizar o estilo com PSR-12 e uma ferramenta automática?', 'c', [
          'O código passa a executar mais rápido, pois o PHP lê com mais eficiência arquivos formatados',
          'A ferramenta elimina a necessidade de testes automatizados e de análise estática',
          'Revisões focam na lógica e os diffs não se poluem com mudanças de formatação',
          'As vulnerabilidades de segurança do código são corrigidas durante a formatação'
        ], 'Padronizar tira gosto pessoal da revisão e evita ruído nos diffs. A formatação não altera desempenho, não substitui testes nem análise e não corrige falhas de segurança, apenas a aparência do código.'),
        mcq('q2', 'Qual é a diferença entre PHP-CS-Fixer e PHP_CodeSniffer, como descrito na lição?', 'd', [
          'O fixer só funciona em arquivos HTML; o sniffer só funciona em arquivos PHP',
          'O fixer verifica vulnerabilidades; o sniffer mede a cobertura dos testes',
          'O fixer roda no navegador; o sniffer roda só no servidor de produção',
          'O fixer corrige automaticamente; o sniffer reporta violações'
        ], 'O fixer reescreve para o estilo; o sniffer detecta violações (phpcs) e tem o phpcbf para correções parciais. As duas ferramentas analisam PHP, nenhuma mede cobertura ou procura vulnerabilidades e nenhuma delas roda em produção.'),
        mcq('q3', 'Por que a verificação de estilo no CI usa o modo dry-run?', 'd', [
          'Para que o pipeline corrija o estilo e faça commit sozinho no branch principal',
          'Para ignorar o estilo e executar só os testes, economizando tempo',
          'Para impedir que as regras do repositório sejam lidas pela ferramenta',
          'Para só falhar se houver diferença, sem modificar arquivos no pipeline'
        ], 'Dry-run apenas compara e reprova, deixando a correção para quem escreveu o código (que roda o fixer localmente). Alterar e commitar sozinho cria alterações sem revisão, ignorar o estilo contraria o objetivo e as regras continuam sendo lidas.'),
        fill('q4', 'Qual comando do PHP verifica a sintaxe de um arquivo sem executá-lo, usado na etapa de lint do pipeline?', `php ___ src/Pedido.php`, ['-l'], 'php -l (lint) confere a sintaxe e termina, sem rodar o código. É uma verificação muito rápida que barra erros de digitação antes das etapas mais lentas.'),
        mcq('q5', 'O cache do Composer no CI deve ter qual tipo de chave?', 'd', [
          'Uma chave fixa como "cache", para que o mesmo cache seja reaproveitado em qualquer alteração',
          'Uma chave aleatória a cada execução, para começar do zero em cada execução',
          'A data do commit, já que dependências mudam todo dia',
          'Uma chave derivada do hash do composer.lock, que muda quando as dependências mudam'
        ], 'Atrelar a chave ao lock reaproveita o cache enquanto nada muda e o renova quando muda. Chave fixa pode servir dependências antigas, chave aleatória nunca aproveita nada e a data do commit não se relaciona com as versões instaladas.'),
        mcq('q6', 'Um desenvolvedor quer depurar o pipeline e sugere acrescentar "echo $TOKEN_DEPLOY" ao script. Qual é a resposta correta?', 'b', [
          'Fazer, pois os logs do CI são secretos e só a equipe de infraestrutura os acessa',
          'Não: imprimir o segredo o expõe nos logs; depure com valores não sensíveis',
          'Fazer, mas só uma vez, e apagar o log depois de ler o valor',
          'Fazer, porque o token tem permissão de administrador e não precisa de proteção'
        ], 'Segredos nunca devem ser impressos: logs são lidos por muita gente e guardados por muito tempo, e o valor pode ser copiado. Apagar depois não garante nada, e um token de administrador exige ainda mais cuidado, não menos.'),
        mcq('q7', 'Qual ordem de etapas faz o pipeline falhar mais cedo gastando menos tempo?', 'd', [
          'Testes de ponta a ponta primeiro, por serem os mais completos, e só depois o lint e o estilo',
          'Deploy primeiro, para confirmar o ambiente, e depois os testes',
          'Composer audit por último, depois de publicar a aplicação',
          'Lint, estilo, análise estática e só depois os testes mais demorados'
        ], 'Verificações baratas (sintaxe, estilo) primeiro dão feedback rápido; as caras ficam para o final. Colocar testes lentos antes do lint desperdiça tempo, fazer deploy antes dos testes arrisca publicar código quebrado e a auditoria deve acontecer antes da publicação.'),
        fill('q8', 'Qual comando do Composer consulta as dependências instaladas em busca de vulnerabilidades conhecidas?', `composer ___`, ['audit'], 'composer audit compara as versões do composer.lock com bases de avisos de segurança conhecidos e falha quando encontra algo. Colocá-lo no CI avisa cedo sobre dependências vulneráveis.'),
      ]
    },
    {
      id: 'phi-35-composer-avancado-e-seguranca-de-dependencias',
      title: 'Composer avançado e segurança de dependências',
      goal: 'Usar constraints e o lock de forma segura, entender scripts, plugins e repositórios privados e reduzir o risco da cadeia de suprimentos de dependências.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'composer.json x composer.lock',
            'O composer.json declara o que o projeto precisa e em quais faixas de versão (require, require-dev). O composer.lock registra EXATAMENTE as versões resolvidas na última atualização, com hashes. composer install instala o que está no lock (resultado reproduzível, igual em todas as máquinas e no CI); composer update recalcula as versões dentro das faixas e reescreve o lock. Em uma aplicação, o lock vai para o repositório; em produção usa-se composer install --no-dev, nunca update. Erro comum: rodar update no servidor de produção e pegar versões que ninguém testou. (Composer não está instalado neste ambiente: os comandos são ilustrativos.)'
          ),
          sl(
            'Constraints de versão',
            'Versões seguem o versionamento semântico: MAIOR.MENOR.CORREÇÃO. Mudança em MAIOR pode quebrar compatibilidade; MENOR acrescenta recursos compatíveis; CORREÇÃO conserta defeitos. Constraints: ^1.4.2 (circunflexo) aceita >=1.4.2 e <2.0.0, ou seja, atualizações compatíveis; ~1.4.2 (til) aceita >=1.4.2 e <1.5.0, só correções; 1.4.2 fixa uma versão; * aceita qualquer uma (evite). Para versões 0.x as regras do circunflexo são mais estritas. Escolha faixas que aceitem correções de segurança, mas não saltos de MAIOR sem você decidir.'
          ),
          sl(
            'Scripts e plugins: código que executa',
            'O Composer pode executar código durante a instalação: SCRIPTS do composer.json (post-install-cmd, etc.) e PLUGINS, que alteram o próprio Composer. Isso é útil (gerar autoload, copiar arquivos) e perigoso: um pacote comprometido com um plugin roda código na sua máquina e no CI. Por isso o Composer exige autorizar plugins explicitamente (config.allow-plugins) e você deve revisar o que autoriza. Também existem scripts definidos no seu projeto para atalhos (composer test). Em ambientes sensíveis, instale com --no-scripts quando fizer sentido e revise scripts de terceiros antes de confiar.'
          ),
          sl(
            'Repositórios privados',
            'Código interno da empresa não pode ir para o Packagist público. O Composer aceita repositórios adicionais: repositório VCS (aponta para um repositório Git privado), repositório de pacotes privado (Satis, ou serviços de registry privado) ou caminho local. As credenciais ficam num arquivo auth.json FORA do repositório (ou em variáveis do CI), nunca em composer.json. Um risco real é a CONFUSÃO DE DEPENDÊNCIA: alguém publica no Packagist um pacote com o mesmo nome de um pacote interno, e a instalação pega o público. Defenda-se usando nomes com o vendor da sua organização e restringindo de qual repositório cada pacote pode vir.',
            `// composer.json (ilustrativo, não executado aqui)
{
  "require": {
    "minha-empresa/lib-interna": "^2.1",
    "monolog/monolog": "^3.0"
  },
  "repositories": [
    { "type": "vcs", "url": "git@git.interno.example:minha-empresa/lib-interna.git" }
  ],
  "config": {
    "allow-plugins": { "php-http/discovery": false }
  }
}`
          ),
          sl(
            'Segurança da cadeia de dependências',
            'Cada pacote é código de terceiros rodando com os poderes da sua aplicação. Riscos: vulnerabilidades conhecidas (composer audit consulta bases de avisos), TYPOSQUATTING (pacote com nome quase igual ao verdadeiro, como "monolog/monlog", esperando um erro de digitação), pacotes ABANDONADOS (sem manutenção; o Composer avisa) e a conta de um mantenedor comprometida publicando uma versão maliciosa. Práticas: conferir o nome exato e o repositório antes de instalar, preferir pacotes com manutenção ativa, revisar o que muda em atualizações, manter o lock no repositório e auditar no CI. O melhor pacote, em muitos casos, é o que você não instala: um trecho pequeno pode ser escrito e testado por você.'
          ),
          sl(
            'Atualização contínua e mínimo de dependências',
            'Dependências desatualizadas acumulam falhas conhecidas e tornam o dia da atualização urgente e arriscado. Prefira atualizar pouco e sempre: ferramentas como Dependabot e Renovate (citadas só por nome) abrem propostas automáticas de atualização, que passam pelo CI e por revisão antes de entrar. Leia o changelog quando mudar a versão MAIOR. Para manter a superfície de ataque pequena, mantenha o mínimo de dependências, separe as de desenvolvimento (require-dev), remova as não usadas e evite dependências para tarefas triviais.'
          ),
          sl(
            'Constraints na prática, executado',
            'Este código simula a regra do circunflexo e do til com version_compare (uma aproximação didática: o Composer real tem outras regras, como as de versões 0.x e pré-lançamentos). Com as versões 1.4.1, 1.4.2, 1.9.0 e 2.0.0, veja o que cada constraint aceita.',
            `<?php
declare(strict_types=1);

// Simulação didática de constraints do Composer (^ e ~) com version_compare
function satisfaz(string $versao, string $constraint): bool
{
    if (str_starts_with($constraint, '^')) {            // ^1.4.2  =>  >=1.4.2 <2.0.0
        $base = substr($constraint, 1);
        $maior = (int) explode('.', $base)[0] + 1;
        return version_compare($versao, $base, '>=') && version_compare($versao, "$maior.0.0", '<');
    } 
    if (str_starts_with($constraint, '~')) {            // ~1.4.2  =>  >=1.4.2 <1.5.0
        $base = substr($constraint, 1);
        [$ma, $mi] = array_map('intval', explode('.', $base));
        return version_compare($versao, $base, '>=') && version_compare($versao, "$ma." . ($mi + 1) . '.0', '<');
    } 
    return version_compare($versao, $constraint, '==');
}

$versoes = ['1.4.1', '1.4.2', '1.9.0', '2.0.0'];
foreach (['^1.4.2', '~1.4.2', '1.4.2'] as $c) {
    $aceitas = array_filter($versoes, fn($v) => satisfaz($v, $c));
    echo str_pad($c, 8) . ' aceita: ' . implode(', ', $aceitas) . "\\n";
}

/* Saída (executado com o PHP instalado):
^1.4.2   aceita: 1.4.2, 1.9.0
~1.4.2   aceita: 1.4.2
1.4.2    aceita: 1.4.2
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual comando deve ser usado no servidor de produção para instalar exatamente as versões testadas no CI?', 'c', [
          'composer update, para buscar as versões mais recentes antes de iniciar a aplicação',
          'composer require "*", para aceitar qualquer versão disponível dos pacotes',
          'composer install --no-dev, que respeita o lock e dispensa pacotes de desenvolvimento',
          'composer dump-autoload, que baixa as dependências a partir do composer.json'
        ], 'install usa o lock e garante reprodutibilidade; --no-dev omite pacotes de desenvolvimento. update recalcularia versões que ninguém testou, require "*" aceita qualquer coisa e dump-autoload só regenera o autoloader, sem baixar pacotes.'),
        mcq('q2', 'Conforme a simulação, quais versões a constraint ^1.4.2 aceita?', 'c', [
          'Só a versão 1.4.2, pois o circunflexo fixa a versão exata',
          'De 1.4.2 até antes de 1.5.0, só correções de segurança e de defeitos',
          'De 1.4.2 até antes de 2.0.0, como 1.4.2 e 1.9.0',
          'Qualquer versão acima de 1.4.2, inclusive 2.0.0'
        ], 'O circunflexo aceita atualizações compatíveis dentro da mesma versão MAIOR. Fixar uma versão é escrever o número sem operador, a faixa até 1.5.0 é a do til (~1.4.2) e aceitar 2.0.0 exigiria uma faixa aberta.'),
        mcq('q3', 'Um desenvolvedor vai instalar o pacote "monolog/monlog" (com uma letra faltando) por engano. Que tipo de risco isso ilustra?', 'd', [
          'Confusão de fuso horário, que muda a data de publicação do pacote no repositório público',
          'Incompatibilidade de versão MAIOR, que quebra a assinatura das funções',
          'Cache de dependências expirado, que força a reinstalação do pacote',
          'Typosquatting: um pacote com nome parecido que pode conter código malicioso'
        ], 'Typosquatting aposta em erros de digitação. As alternativas descrevem problemas que não têm relação com o nome do pacote.'),
        fill('q4', 'Qual chave do bloco "config" do composer.json autoriza, uma a uma, quais plugins podem executar durante o Composer?', `"config": {
  "___": { "php-http/discovery": false }
}`, ['allow-plugins'], 'allow-plugins é uma lista de permissões: cada plugin precisa de true ou false. Isso evita que um plugin recém-adicionado por uma dependência comprometida execute código sem você notar.'),
        mcq('q5', 'O que é a confusão de dependência e qual defesa a lição recomenda?', 'b', [
          'Duas versões do PHP ficarem instaladas no mesmo servidor ao mesmo tempo; remover uma delas manualmente',
          'Um pacote público ter o mesmo nome de um interno e ser instalado no lugar dele; a defesa é reservar o namespace do vendor da organização e controlar de qual repositório cada pacote vem',
          'O lock ser apagado por engano do repositório; recriá-lo com composer update em produção',
          'Um pacote de desenvolvimento ser carregado na produção por engano; trocar require-dev por require'
        ], 'A confusão de dependência acontece quando o gerenciador prefere o pacote público ao interno. A defesa é namespace do vendor da organização e controle de origem por pacote. As demais opções descrevem problemas distintos (ambiente, lock, dependências de desenvolvimento).'),
        mcq('q6', 'Para um projeto que usa 40 dependências, a maioria para tarefas pequenas, qual é a recomendação de segurança?', 'a', [
          'Reduzir ao mínimo, removendo as dependências não usadas e as de tarefas triviais',
          'Instalar ainda mais pacotes, porque código de terceiros é revisado por muita gente',
          'Fixar todas as dependências em "*", para receber correções',
          'Desligar o composer audit, porque ele gera avisos demais'
        ], 'Cada dependência amplia a superfície de ataque e a manutenção. Mais pacotes aumenta o risco, "*" aceita saltos de versão MAIOR sem controle e desligar a auditoria remove uma proteção barata.'),
        mcq('q7', 'O que a ferramenta de atualização automática (como Dependabot ou Renovate) entrega ao time?', 'a', [
          'Propostas de atualização que passam pelo CI e pela revisão antes de serem aceitas',
          'Atualizações aplicadas direto em produção, sem testes e sem aprovação',
          'A garantia de que as novas versões saem sem vulnerabilidades',
          'A substituição do composer.lock por um arquivo mantido fora do repositório, numa pasta do servidor'
        ], 'Elas automatizam a proposta, mas a decisão continua passando por testes e revisão. Não aplicam em produção por conta própria, não garantem ausência de falhas e trabalham justamente com o lock versionado.'),
        fill('q8', 'Qual operador de constraint aceita atualizações compatíveis dentro da mesma versão MAIOR (de 1.4.2 até antes de 2.0.0)?', `"monolog/monolog": "___1.4.2"`, ['^'], 'O circunflexo (^) permite mudanças que não alteram o número da versão MAIOR, que o versionamento semântico reserva para quebras de compatibilidade. O til (~1.4.2) restringe mais, aceitando só a faixa 1.4.x.'),
      ]
    },
    {
      id: 'phi-36-logs-com-monolog-e-observabilidade',
      title: 'Logs com Monolog e observabilidade',
      goal: 'Registrar eventos de forma útil e segura com PSR-3, níveis, contexto estruturado, correlação por id de requisição e redaction de dados sensíveis, além de métricas e health checks.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Observabilidade: logs, métricas e traces',
            'Observabilidade é conseguir entender o que acontece dentro do sistema em produção a partir do que ele emite. Três sinais: LOGS (registros de eventos: "pedido criado", "falha ao cobrar"), MÉTRICAS (números ao longo do tempo: requisições por segundo, tempo de resposta, taxa de erro) e TRACES (o caminho de uma requisição por vários serviços, com o tempo de cada etapa). Logs respondem "o que aconteceu naquela requisição"; métricas respondem "como o sistema está se comportando"; traces mostram "onde ficou lento". Sem eles, diagnosticar um problema em produção vira adivinhação.'
          ),
          sl(
            'PSR-3 e níveis de log',
            'A PSR-3 define a interface Psr\\Log\\LoggerInterface: um método por nível, mais log($nivel, ...). Os níveis, do menos ao mais grave: debug (detalhes para desenvolvimento), info (eventos normais relevantes), notice, warning (algo estranho, mas o sistema continua), error (uma operação falhou), critical, alert e emergency. A PSR-3 também define a interpolação: a mensagem pode ter marcadores {chave} que são trocados por valores do array de contexto. Em produção, configure o nível mínimo (por exemplo info) para não gerar volume demais; debug fica desligado.',
            `// Ilustrativo, não executado aqui (usa a interface PSR-3)
$logger->info('Pedido {pedido_id} criado', ['pedido_id' => 501]);
$logger->error('Falha ao cobrar o pedido {pedido_id}', [
    'pedido_id' => 501,
    'exception' => $e,
]);`
          ),
          sl(
            'Monolog: canais, handlers e formatters',
            'Monolog é a biblioteca de logs mais usada do PHP e implementa a PSR-3 (ilustrativo, não executado aqui; exige Composer). Três conceitos: CANAL (um nome para a origem do log, como "pedidos" ou "seguranca", que ajuda a filtrar), HANDLER (para onde o log vai: arquivo, arquivo com rotação diária, saída padrão em containers, syslog, serviços externos) e FORMATTER (como o registro é escrito: linha de texto ou JSON). PROCESSORS acrescentam dados a todo registro (id da requisição, ambiente). Em containers, o costume é escrever em JSON na saída padrão e deixar a plataforma coletar.'
          ),
          sl(
            'Logs estruturados e correlação',
            'Um log em texto livre é difícil de pesquisar. Um log ESTRUTURADO é um registro com campos separados (geralmente JSON): canal, nível, mensagem e um contexto com chaves previsíveis (pedido_id, duracao_ms). Assim você filtra por pedido_id=501 em vez de procurar texto. Para seguir uma requisição por vários logs e até vários serviços, gere um ID DE REQUISIÇÃO (request_id) no início (ou aceite o que veio no cabeçalho de entrada), coloque em todo registro e repasse nas chamadas a outros serviços: é a CORRELAÇÃO. Com ele, "o cliente reclamou do erro às 14h" vira uma busca de um único id.'
          ),
          sl(
            'Redaction e LGPD nos logs',
            'Logs ficam guardados por muito tempo, são copiados e lidos por muita gente: são um dos lugares onde dados pessoais mais vazam. Nunca registre senhas, tokens, chaves de API, cabeçalhos de autorização, números de cartão ou documentos pessoais completos. Use REDACTION: uma camada que troca valores de campos sensíveis (senha, token, cpf, email, authorization) por [REDIGIDO] antes de gravar, inclusive dentro de arrays aninhados, mais mascaramento quando precisar de alguma pista (u***@example.com). Prefira registrar ids em vez de dados e defina um prazo de retenção para os logs. LGPD em visão geral; não substitui orientação jurídica. Erros mostrados à pessoa não devem trazer detalhes internos: esses vão ao log.'
          ),
          sl(
            'Métricas e health checks',
            'Métricas típicas de uma API: volume de requisições, taxa de erros (por classe de status) e latência (tempo de resposta, em percentis). Ferramentas como Prometheus e Grafana (por nome) coletam e mostram. Health checks são endpoints que o orquestrador consulta: liveness (o processo está vivo?) e readiness (está pronto para receber tráfego? o banco responde?). Mantenha-os simples, rápidos e sem expor informação interna (versões, caminhos, nomes de servidores) a quem não deve ver. Alertas devem avisar sobre sintomas que afetam pessoas (muitos erros, lentidão), com pouca barulheira para não serem ignorados.'
          ),
          sl(
            'Logger PSR-3 mínimo com redaction, executado',
            'Esta classe imita o essencial: níveis com mínimo configurável (o debug não aparece), interpolação {chave} da PSR-3, contexto base com request_id em todo registro, saída em JSON e redaction recursiva de chaves sensíveis. Repare que o e-mail, mesmo aninhado dentro de "cliente", e o token saem como [REDIGIDO].',
            `<?php
declare(strict_types=1);

final class Logger
{
    private const NIVEIS = ['debug' => 0, 'info' => 1, 'warning' => 2, 'error' => 3];
    private const SENSIVEIS = ['senha', 'password', 'token', 'cpf', 'email', 'authorization'];

    public function __construct(private string $canal, private string $nivelMinimo, private array $contextoBase = []) {}

    public function log(string $nivel, string $mensagem, array $contexto = []): void
    { 
        if (self::NIVEIS[$nivel] < self::NIVEIS[$this->nivelMinimo]) { return; }
        // Interpolação PSR-3: {chave} na mensagem
        $trocas = [];
        foreach ($contexto as $k => $v) {
            if (is_scalar($v)) { $trocas['{' . $k . '}'] = (string) $this->mascarar((string) $k, $v); }
        }
        $registro = [
            'canal' => $this->canal, 'nivel' => $nivel,
            'mensagem' => strtr($mensagem, $trocas),
            'contexto' => $this->redigir($this->contextoBase + $contexto),
        ];
        echo json_encode($registro, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\\n";
    } 
    public function info(string $m, array $c = []): void { $this->log('info', $m, $c); }
    public function error(string $m, array $c = []): void { $this->log('error', $m, $c); }
    public function debug(string $m, array $c = []): void { $this->log('debug', $m, $c); }

    private function mascarar(string $chave, mixed $valor): mixed
    { 
        return in_array(strtolower($chave), self::SENSIVEIS, true) ? '[REDIGIDO]' : $valor;
    } 
    private function redigir(array $dados): array
    { 
        foreach ($dados as $k => $v) {
            $dados[$k] = is_array($v) ? $this->redigir($v) : $this->mascarar((string) $k, $v);
        }
        return $dados;
    } 
}

$log = new Logger('pedidos', 'info', ['request_id' => 'req-abc123']);
$log->debug('detalhe interno que não aparece');
$log->info('Pedido {pedido_id} criado', ['pedido_id' => 501, 'valor_centavos' => 4990]);
$log->error('Falha ao cobrar', ['pedido_id' => 501, 'cliente' => ['id' => 9, 'email' => 'usuario@example.com'], 'token' => 'abc']);

/* Saída (executado com o PHP instalado):
{"canal":"pedidos","nivel":"info","mensagem":"Pedido 501 criado","contexto":{"request_id":"req-abc123","pedido_id":501,"valor_centavos":4990}}
{"canal":"pedidos","nivel":"error","mensagem":"Falha ao cobrar","contexto":{"request_id":"req-abc123","pedido_id":501,"cliente":{"id":9,"email":"[REDIGIDO]"},"token":"[REDIGIDO]"}}
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual dos sinais de observabilidade responde melhor à pergunta "qual foi a taxa de erros da API na última hora"?', 'd', [
          'Logs de depuração, lidos linha a linha em ordem de gravação',
          'Traces de uma única requisição, que mostram só aquele caminho',
          'O cabeçalho Server da resposta HTTP, que informa o estado da aplicação',
          'Métricas, que são números agregados ao longo do tempo'
        ], 'Taxa de erros é um agregado no tempo, o caso típico de métricas. Logs descrevem eventos individuais, um trace acompanha uma requisição específica e o cabeçalho Server não carrega o estado da aplicação.'),
        mcq('q2', 'Um serviço de e-mail está lento, mas as requisições continuam sendo atendidas, só com atraso. Qual nível de log é o mais adequado para registrar essa situação?', 'a', [
          'warning, pois algo está fora do normal, mas o sistema segue funcionando',
          'emergency, pois qualquer lentidão deve acordar a equipe de madrugada',
          'debug, para só aparecer em desenvolvimento',
          'info, porque não vale a pena distinguir degradações de eventos normais'
        ], 'warning serve para situações anormais que não impedem a operação. Emergency é para o sistema inutilizável, debug some em produção (e o problema passaria despercebido) e tratar degradação como info esconde o sinal de alerta.'),
        mcq('q3', 'Qual é a vantagem de um log em JSON estruturado em relação a texto livre?', 'a', [
          'Os campos podem ser filtrados e agregados, como todos os registros com pedido_id=501',
          'O arquivo ocupa menos espaço que uma linha de texto equivalente',
          'O JSON é criptografado automaticamente, protegendo os dados pessoais',
          'O PHP grava logs JSON mais rápido que texto, sem precisar de um handler ou de arquivo configurado'
        ], 'Campos separados permitem buscas e agregações precisas. JSON costuma ocupar mais espaço (por repetir os nomes dos campos), não é cifrado e continua precisando de handler para decidir o destino.'),
        fill('q4', 'Complete a chave de contexto que carrega o identificador usado para correlacionar todos os logs de uma mesma requisição.', `$contextoBase = ['___' => 'req-abc123'];`, ['request_id', 'requestid', 'id_requisicao'], 'O ID de requisição (request_id) é repetido em todo registro daquela requisição e repassado a outros serviços, permitindo reconstruir o que aconteceu apenas pesquisando por ele.'),
        mcq('q5', 'Um desenvolvedor registra "Login falhou" com o contexto completo do formulário, incluindo o campo senha. Qual é o problema e a correção?', 'c', [
          'O texto "Login falhou" é longo demais; trocar por um código numérico e manter o contexto',
          'O nível está errado; mudar para debug e manter a senha no contexto',
          'Vaza credenciais; redigir os campos sensíveis (ou omiti-los) e logar só o necessário',
          'Falta o horário; acrescentar a hora da falha ao contexto e manter o restante como está'
        ], 'Senhas em logs são vazamento: a correção é redação (ou omissão) do campo e minimização do que se registra. O tamanho do texto não é o problema, rebaixar o nível não protege o dado (apenas o esconde em produção, mas ele continua gravado onde debug estiver ligado) e horário já é gerado pelo handler, sem relação com o risco.'),
        mcq('q6', 'Para que serve a interpolação da PSR-3 em "Pedido {pedido_id} criado"?', 'a', [
          'Trocar o marcador pelo valor da chave correspondente no array de contexto',
          'Executar o conteúdo entre chaves como código PHP e substituir pelo resultado',
          'Criptografar o valor do pedido antes de gravar a mensagem',
          'Indicar o nível de gravidade da mensagem, que passa a ser info'
        ], 'A interpolação é uma substituição de texto por valores do contexto, sem executar código. Não cifra o valor nem define o nível (este vem do método usado, como info() ou error()).'),
        mcq('q7', 'Qual é a diferença entre os health checks liveness e readiness?', 'b', [
          'Liveness mede a velocidade de resposta do processo; readiness mede o consumo de memória dele',
          'Liveness diz se o processo está vivo; readiness, se está pronto para receber tráfego',
          'Liveness só vale em desenvolvimento; readiness só vale em produção',
          'Liveness lista as versões instaladas; readiness lista os usuários conectados'
        ], 'São verificações com propósitos diferentes: reiniciar um processo morto (liveness) versus tirar temporariamente do balanceador quem ainda não está pronto (readiness). Não são métricas de velocidade e memória, nem se separam por ambiente, e listar versões ou usuários seria exposição desnecessária.'),
        fill('q8', 'Qual valor o logger do exemplo coloca no lugar do conteúdo de campos como senha, token e email?', `$dados[$campo] = '___';   // texto que substitui o valor sensível`, ['[REDIGIDO]'], 'O valor sensível é substituído por um marcador fixo, mantendo a chave no registro (para saber que o campo existia) e removendo o conteúdo. O exemplo executado usa [REDIGIDO].'),
      ]
    },
    {
      id: 'phi-37-desempenho-opcache-jit-e-profiling',
      title: 'Desempenho: OPcache, JIT e profiling',
      goal: 'Entender como o PHP executa o código, para que servem OPcache e JIT e como medir antes de otimizar, reconhecendo gargalos típicos como I/O e N+1.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como o PHP executa seu código',
            'Um arquivo PHP não é executado diretamente. A cada requisição o PHP faz: 1) lê o arquivo e o quebra em tokens; 2) monta uma árvore sintática; 3) COMPILA para OPCODES, instruções de baixo nível de uma máquina virtual; 4) a máquina virtual (Zend VM) executa os opcodes e gera a resposta; 5) no modelo clássico (FPM), tudo o que foi criado na memória é descartado ao fim da requisição ("shared-nothing"). Repare que as etapas 1 a 3 se repetem a cada requisição para os mesmos arquivos, se nada for feito, e é aí que entra o OPcache.'
          ),
          sl(
            'OPcache',
            'OPcache é uma extensão que guarda os opcodes já compilados numa memória compartilhada entre os processos do PHP. Da segunda requisição em diante, o PHP pula a leitura e a compilação e vai direto à execução, o que reduz o tempo e o uso de CPU sem alterar o código. É praticamente obrigatório em produção. Ajustes típicos: opcache.memory_consumption (tamanho do cache), opcache.max_accelerated_files (quantos arquivos cabem) e opcache.validate_timestamps (se confere a cada acesso se o arquivo mudou). Em produção costuma-se desligar a conferência de datas e, no deploy, reiniciar o PHP-FPM ou limpar o cache; do contrário o servidor serve o código antigo. O OPcache normalmente fica desligado na linha de comando (neste ambiente, ele não está disponível).',
            `; php.ini (ilustrativo, não executado aqui)
opcache.enable=1
opcache.memory_consumption=128
opcache.max_accelerated_files=20000
opcache.validate_timestamps=0   ; produção: reiniciar o FPM a cada deploy`
          ),
          sl(
            'JIT em visão geral',
            'O JIT (just-in-time) vai além do OPcache: transforma trechos de opcodes muito executados em código de máquina nativo, que o processador roda direto. Ele ajuda bastante em código que gasta CPU em cálculos (processamento numérico, geração de imagens, simulações). Em aplicações web típicas, o tempo vai quase todo para ESPERAR banco, rede e disco, e o JIT quase não muda o resultado. Por isso: ative e meça, não presuma ganho. As opções e o comportamento do JIT dependem da versão do PHP, então confira a documentação da versão que você usa antes de configurar.'
          ),
          sl(
            'Meça antes de otimizar',
            'Otimizar no escuro leva a esforço gasto no trecho errado e a código mais difícil de ler sem benefício. A regra: MEÇA, ache o gargalo, mude uma coisa, meça de novo. Ferramentas simples do PHP: microtime(true) ou hrtime(true) para o tempo, memory_get_usage() e memory_get_peak_usage() para memória. Para ver ONDE o tempo vai, use um PROFILER (Xdebug, Blackfire e Tideways, citados só por nome), que mostra quais funções consomem mais. Cuidados: repita a medição várias vezes (a primeira costuma ser mais lenta), pegue o melhor ou a mediana, meça num ambiente parecido com produção e, em APIs, olhe percentis (p95, p99), não só a média.',
            `$t0 = hrtime(true);
fazerTrabalho();
$ms = (hrtime(true) - $t0) / 1e6;     // nanossegundos para milissegundos
$pico = memory_get_peak_usage(true);   // maior memória usada, em bytes`
          ),
          sl(
            'Gargalos típicos',
            'Na grande maioria dos casos, o PHP em si não é o gargalo: é o que ele espera. I/O: consultas lentas ou sem índice, chamadas a APIs externas dentro da requisição (candidatas a fila ou cache), leitura de arquivos grandes. N+1: uma consulta para listar e mais uma por item, o que transforma 20 itens em 21 consultas; resolve-se com JOIN ou carregamento antecipado. SERIALIZAÇÃO: transformar milhares de objetos em JSON enormes, ou devolver campos desnecessários (paginação e seleção de campos ajudam). Também: sessão com lock (o PHP segura a sessão em arquivo durante a requisição, bloqueando requisições simultâneas da mesma pessoa; feche com session_write_close assim que possível) e autoload sem otimização (composer dump-autoload -o).'
          ),
          sl(
            'Medindo de verdade, executado',
            'O script compara duas formas de calcular, compara memória de array completo e generator, e conta consultas de um padrão N+1 contra um JOIN no SQLite em memória. Os resultados em tempo e memória variam por máquina, então o código imprime comparações (sim/não) e a contagem de consultas, que é determinística. Neste ambiente a extensão OPcache não está disponível na CLI, e o script mostra isso.',
            `<?php
declare(strict_types=1);

// Medir antes de otimizar: comparar duas formas de somar quadrados
function medir(callable $f, int $repeticoes = 5): float
{
    $melhor = INF;
    for ($i = 0; $i < $repeticoes; $i++) {
        $t0 = hrtime(true);
        $f();
        $melhor = min($melhor, (hrtime(true) - $t0) / 1e6); // ms
    } 
    return $melhor;
}
$n = 200000;
$ms1 = medir(function () use ($n) { $s = 0; for ($i = 0; $i < $n; $i++) { $s += $i * $i; } return $s; });
$ms2 = medir(function () use ($n) { return array_sum(array_map(fn($i) => $i * $i, range(0, $n - 1))); });
echo "Laço simples mais rápido que array_map? " . ($ms1 < $ms2 ? 'sim' : 'não') . " (os tempos variam por máquina)\\n";

// Memória: array completo x generator
$antes = memory_get_usage();
$lista = range(1, 200000);
$comArray = memory_get_usage() - $antes;
unset($lista);
function numeros(int $n): Generator { for ($i = 1; $i <= $n; $i++) { yield $i; } }
$antes = memory_get_usage();
$soma = 0;
foreach (numeros(200000) as $x) { $soma += $x; }
$comGenerator = memory_get_usage() - $antes;
echo "Array usa mais memória que o generator? " . ($comArray > $comGenerator ? 'sim' : 'não') . "\\n";

// N+1 x JOIN: contar consultas (determinístico)
$pdo = new PDO('sqlite::memory:');
$pdo->exec('CREATE TABLE autores (id INTEGER PRIMARY KEY, nome TEXT);
            CREATE TABLE livros (id INTEGER PRIMARY KEY, autor_id INTEGER, titulo TEXT);');
for ($a = 1; $a <= 20; $a++) {
    $pdo->exec("INSERT INTO autores VALUES ($a, 'Autor $a')");
    $pdo->exec("INSERT INTO livros (autor_id, titulo) VALUES ($a, 'Livro $a')");
}
$consultas = 1;
$livros = $pdo->query('SELECT * FROM livros')->fetchAll(PDO::FETCH_ASSOC);
$st = $pdo->prepare('SELECT nome FROM autores WHERE id = ?');
foreach ($livros as $l) { $consultas++; $st->execute([$l['autor_id']]); $st->fetchColumn(); }
echo "N+1: $consultas consultas para " . count($livros) . " livros\\n";
$linhas = $pdo->query('SELECT l.titulo, a.nome FROM livros l JOIN autores a ON a.id = l.autor_id')->fetchAll();
echo "JOIN: 1 consulta, " . count($linhas) . " linhas\\n";
echo "OPcache disponível nesta CLI: " . (function_exists('opcache_get_status') ? 'sim' : 'não') . "\\n";

/* Saída (executado; os tempos variam por máquina e por execução):
Laço simples mais rápido que array_map? sim (os tempos variam por máquina)
Array usa mais memória que o generator? sim
N+1: 21 consultas para 20 livros
JOIN: 1 consulta, 20 linhas
OPcache disponível nesta CLI: não
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'O que o OPcache guarda para acelerar o PHP?', 'd', [
          'O resultado final das páginas HTML, entregue direto ao navegador',
          'As linhas lidas do banco de dados, para evitar repetir as consultas',
          'As variáveis de sessão de cada pessoa, em arquivos no disco do servidor',
          'Os opcodes já compilados dos scripts, numa memória compartilhada'
        ], 'O OPcache evita ler e compilar os mesmos arquivos a cada requisição, guardando opcodes. Cachear páginas inteiras ou resultados de consultas é papel de outros caches (de página, Redis) e sessões são outro mecanismo.'),
        mcq('q2', 'Em produção com opcache.validate_timestamps desligado, um deploy troca os arquivos, mas o site continua com o comportamento antigo. Qual é a explicação e a ação?', 'a', [
          'O OPcache serve opcodes antigos; reiniciar o PHP-FPM no deploy',
          'O navegador guardou o PHP antigo; pedir que a pessoa limpe o cache dele',
          'O Composer não instalou os pacotes; rodar composer update no servidor',
          'O JIT recompilou o código; desligar o JIT resolve a inconsistência'
        ], 'Sem conferência de datas, o OPcache só vê o código novo depois de ser reiniciado ou limpo, então o deploy precisa incluir essa etapa. O navegador não guarda código PHP (que roda no servidor), o Composer não é a causa e o JIT trabalha sobre os opcodes em uso.'),
        mcq('q3', 'Uma loja virtual gasta quase todo o tempo de cada requisição esperando o banco. Qual otimização tende a dar mais retorno?', 'c', [
          'Habilitar o JIT, que acelera esse tipo de espera automaticamente',
          'Trocar for por foreach nos laços do código',
          'Revisar as consultas (índices, N+1) e cachear resultados repetidos',
          'Remover os comentários dos arquivos PHP para o interpretador ler menos texto'
        ], 'Quando o tempo é de espera por I/O, o ganho vem de reduzir ou acelerar o acesso ao banco. O JIT favorece cálculo de CPU, trocar a forma do laço é micro-otimização irrelevante frente à espera e comentários são descartados na compilação.'),
        fill('q4', 'Qual função do PHP devolve o tempo de alta resolução (em nanossegundos), adequada para medir trechos de código?', `$t0 = ___(true);
fazerTrabalho();
$ms = (hrtime(true) - $t0) / 1e6;`, ['hrtime'], 'hrtime(true) devolve um inteiro em nanossegundos a partir de um relógio monotônico, que não volta atrás nem sofre ajustes de data do sistema, ideal para medir duração.'),
        mcq('q5', 'Uma tela lista 20 livros e, para cada um, faz uma consulta para buscar o autor, totalizando 21 consultas. Como se chama o padrão e qual é a correção?', 'd', [
          'Stampede; adicionar um lock antes de cada consulta ao banco',
          'Memory leak; chamar unset nas variáveis ao fim da função',
          'Race condition; abrir uma transação em volta de cada consulta individual',
          'N+1; usar JOIN ou carregar os autores de uma vez'
        ], 'N+1 é uma consulta de listagem mais uma por item; JOIN ou carregamento antecipado reduz a contagem para 1 ou 2. Stampede e race condition são outros problemas, e vazamento de memória não explica o número de consultas.'),
        mcq('q6', 'Qual medição é mais confiável para comparar duas versões de uma função?', 'c', [
          'Rodar cada versão uma única vez e comparar os tempos exibidos',
          'Comparar o tempo de uma versão rodando no seu computador com o da outra no de um colega',
          'Repetir cada uma várias vezes em condições semelhantes e comparar o melhor tempo ou a mediana',
          'Escolher a versão com menos linhas de código, que costuma ser a mais rápida'
        ], 'Repetição reduz o ruído (a primeira execução costuma ser mais lenta, a máquina varia). Uma só execução é instável, máquinas diferentes não são comparáveis e o número de linhas não determina o tempo.'),
        mcq('q7', 'Por que a sessão do PHP em arquivo pode virar um gargalo para uma mesma pessoa?', 'd', [
          'A sessão em arquivo é cifrada, e a cifragem consome muita CPU a cada acesso',
          'Cada acesso à sessão cria uma nova conexão com o banco de dados',
          'Os arquivos de sessão ocupam a memória do OPcache e o esgotam rapidamente',
          'O lock do arquivo da sessão bloqueia as requisições simultâneas da pessoa'
        ], 'O lock evita corrupção, mas serializa requisições da mesma sessão; session_write_close assim que possível libera o lock. Sessões em arquivo não são cifradas por padrão, não usam banco e não ocupam o OPcache.'),
        fill('q8', 'Qual função devolve o maior valor de memória usado pelo script até agora?', `$pico = ___(true);   // maior consumo de memória do script, em bytes`, ['memory_get_peak_usage'], 'memory_get_peak_usage devolve o pico de memória; memory_get_usage devolve o uso no instante da chamada. O pico é o que importa para dimensionar memory_limit e o número de processos do FPM.'),
      ]
    },
    {
      id: 'phi-38-php-fpm-nginx-e-ajuste',
      title: 'PHP-FPM, nginx e ajuste',
      goal: 'Entender o modelo de processos do PHP-FPM atrás do nginx, dimensionar o pool, alinhar timeouts e limites e usar logs e slow log para diagnosticar.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'nginx e PHP-FPM: quem faz o quê',
            'O nginx é um servidor web: recebe as conexões HTTP, serve arquivos estáticos (imagens, CSS) e, quando a URL é um script PHP, repassa o trabalho por FASTCGI (um protocolo entre o servidor web e o processo da aplicação) para o PHP-FPM. O PHP-FPM mantém um POOL de processos worker já iniciados; cada requisição ocupa UM worker do começo ao fim (inclusive enquanto ele espera o banco). Quando a resposta volta, o nginx entrega ao navegador. A comunicação costuma ser por um socket Unix ou por 127.0.0.1, nunca exposta à internet. Ilustrativo, não executado aqui: não há nginx nem FPM neste ambiente.'
          ),
          sl(
            'Modos do pool e diretivas principais',
            'O pm (process manager) define como o pool cresce. static: um número fixo de workers (simples e previsível). dynamic: varia entre um mínimo e um máximo de ociosos (padrão comum). ondemand: cria workers só quando há requisição (economiza memória, mas o primeiro acesso é mais lento). Diretivas: pm.max_children (teto de workers simultâneos), pm.start_servers, pm.min_spare_servers e pm.max_spare_servers (no modo dynamic) e pm.max_requests (recicla o worker depois de N requisições, uma proteção contra vazamentos de memória). Cada worker é uma requisição simultânea: o max_children é o limite de concorrência da aplicação.',
            `; www.conf (ilustrativo, não executado aqui)
pm = dynamic
pm.max_children = 20
pm.start_servers = 5
pm.min_spare_servers = 3
pm.max_spare_servers = 8
pm.max_requests = 500`
          ),
          sl(
            'Dimensionando o pm.max_children',
            'Se max_children for baixo demais, requisições esperam na fila e o usuário vê lentidão ou erros 502/504. Se for alto demais, os workers consomem toda a memória e o servidor entra em swap (muito mais lento) ou o sistema encerra processos. A conta de partida: max_children = memória disponível para o PHP ÷ memória média por worker. A memória por worker se MEDE em produção (por exemplo, com ps ou top, com tráfego real), pois depende da aplicação. Depois, observe: se o pool vive no limite, otimize (consultas, cache) ou aumente a capacidade; aumentar o número sem memória só troca um problema por outro.'
          ),
          sl(
            'Timeouts e limites alinhados',
            'Vários relógios participam e precisam ser coerentes: no PHP, max_execution_time (tempo máximo de um script) e memory_limit (memória por requisição); no FPM, request_terminate_timeout (mata um worker preso); no nginx, fastcgi_read_timeout (quanto espera a resposta do FPM) e client_max_body_size (tamanho máximo do corpo da requisição); e no PHP upload_max_filesize e post_max_size para uploads. Se o nginx desiste antes do PHP terminar, a pessoa vê um erro 504 enquanto o script continua gastando um worker. Tarefas realmente longas (relatórios, importações) devem sair da requisição e ir para filas, não para timeouts gigantes.'
          ),
          sl(
            'Logs e slow log',
            'Três fontes de diagnóstico: o access log do nginx (cada requisição, status e tempo), o error log do nginx e do PHP-FPM (falhas, workers mortos, esgotamento de max_children) e o log de erros do PHP (com display_errors DESLIGADO em produção, para erros irem ao log e não à tela da pessoa). O SLOW LOG do FPM registra um traço da pilha (a sequência de funções ativas) das requisições que passam de request_slowlog_timeout, mostrando EXATAMENTE onde o script estava quando demorou, útil para achar a consulta ou a chamada externa lenta. Cuide para não registrar dados pessoais nos logs (veja a lição de logs).',
            `; www.conf (ilustrativo, não executado aqui)
request_slowlog_timeout = 5s
slowlog = /var/log/php-fpm/www-slow.log
request_terminate_timeout = 60s`
          ),
          sl(
            'Configuração de nginx e segurança',
            'No nginx, o bloco que passa scripts ao FPM deve repassar apenas arquivos que existem (try_files) e só o ponto de entrada da aplicação, evitando que qualquer arquivo .php de uploads seja executado. Outras práticas: raiz do site apontando para a pasta pública (public/), não para a raiz do projeto, para que .env, vendor e código-fonte não fiquem acessíveis pela web; expose_php desligado (para não anunciar a versão); HTTPS; e limitar o tamanho do corpo. Os nomes exatos das diretivas variam de acordo com a distribuição e a versão, então consulte a documentação do que você instalou.',
            `# nginx (ilustrativo, não executado aqui)
server {
    root /app/public;
    location / { try_files $uri /index.php$is_args$args; }
    location = /index.php {
        fastcgi_pass unix:/run/php/php-fpm.sock;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $document_root/index.php;
    } 
    location ~ \\.php$ { return 404; }   # nenhum outro .php é executado
}`
          ),
          sl(
            'Dimensionando o pool, executado',
            'A conta de partida em PHP puro, com números fictícios: 2048 MB de memória, 768 MB reservados ao sistema e a outros serviços e 64 MB por worker dão um pm.max_children inicial. A segunda parte mostra por que a duração da requisição importa: a taxa máxima sustentável é aproximadamente o número de workers dividido pela duração média de cada requisição (relação conhecida como lei de Little), e quando a duração dobra, a capacidade cai pela metade.',
            `<?php
declare(strict_types=1);

// Dimensionar pm.max_children: memória disponível para o PHP / memória média por processo
$ramTotalMb = 2048;        // exemplo fictício
$reservadoSoMb = 768;      // sistema, nginx, banco local etc.
$porProcessoMb = 64;       // MEDIR em produção (ps/top) com tráfego real

$maxChildren = intdiv($ramTotalMb - $reservadoSoMb, $porProcessoMb);
echo "pm.max_children inicial: $maxChildren\\n";

// Capacidade aproximada (lei de Little): requisições simultâneas = taxa x duração
$duracaoMedia = 0.2;       // segundos por requisição
$taxaMaxima = $maxChildren / $duracaoMedia;
echo "Taxa máxima sustentável: " . round($taxaMaxima) . " req/s\\n";

// Se a duração dobrar (banco lento), a capacidade cai pela metade
$taxaLenta = $maxChildren / ($duracaoMedia * 2);
echo "Com requisições 2x mais lentas: " . round($taxaLenta) . " req/s\\n";

/* Saída (executado com o PHP instalado):
pm.max_children inicial: 20
Taxa máxima sustentável: 100 req/s
Com requisições 2x mais lentas: 50 req/s
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Em uma arquitetura nginx + PHP-FPM, qual é o papel do nginx?', 'd', [
          'Executar o código PHP diretamente na sua própria memória, sem outro processo, usando um módulo embutido no servidor',
          'Guardar as sessões dos usuários e as filas de mensagens',
          'Compilar os arquivos PHP para opcodes e guardá-los em cache',
          'Receber as conexões HTTP, servir estáticos e repassar os scripts PHP ao FPM por FastCGI'
        ], 'O nginx é o servidor web e proxy para o FPM; quem executa o PHP é o FPM. Sessões e filas são papel de outros serviços e a compilação para opcodes é feita pelo próprio PHP (com OPcache).'),
        mcq('q2', 'A fórmula de partida para o pm.max_children é a memória disponível para o PHP dividida por qual valor?', 'd', [
          'O número de núcleos do processador do servidor',
          'O tamanho em MB do banco de dados',
          'O valor de max_execution_time, em segundos',
          'A memória média que cada worker usa, medida em produção'
        ], 'Cada worker ocupa memória, e o número que cabe é a divisão da memória disponível pelo consumo de cada um. Núcleos, tamanho do banco e tempo máximo de execução não definem quantos processos cabem na RAM.'),
        mcq('q3', 'O pool está sempre no limite do max_children e as pessoas veem erros 502/504 nos horários de pico. Qual é a abordagem mais sensata?', 'b', [
          'Aumentar max_children para um número bem alto, sem olhar a memória, deixando o sistema operacional decidir o que fazer quando faltar RAM',
          'Medir onde o tempo vai e otimizar ou escalar; aumentar max_children só havendo memória',
          'Desligar o slow log para reduzir a carga do servidor',
          'Aumentar o fastcgi_read_timeout do nginx para uma hora, para que as requisições não sejam cortadas nos horários de pico'
        ], 'Primeiro diagnosticar; sem memória, mais workers causam swap e pioram a situação. Desligar logs esconde o problema e timeouts gigantes só fazem requisições presas ocuparem mais workers por mais tempo.'),
        fill('q4', 'Qual diretiva do FPM define o tempo após o qual uma requisição lenta tem o seu traço de pilha gravado no slow log? Complete o nome inteiro.', `___ = 5s`, ['request_slowlog_timeout'], 'request_slowlog_timeout define o limite: requisições que passarem dele têm a pilha de chamadas registrada em slowlog, mostrando em que função o script estava. Não confunda com request_terminate_timeout, que mata o worker.'),
        mcq('q5', 'O que faz o pm.max_requests = 500?', 'b', [
          'Limita o site a 500 requisições por dia, bloqueando as seguintes até a meia-noite',
          'Recicla cada worker depois de 500 requisições, limitando vazamentos de memória',
          'Define que o nginx aceite no máximo 500 conexões simultâneas',
          'Mata os workers que demoram mais de 500 milissegundos'
        ], 'Após N requisições o worker é encerrado e substituído por um novo, o que "zera" a memória acumulada. Não é limite diário, não controla conexões do nginx e não tem relação com tempo de resposta.'),
        mcq('q6', 'O nginx desiste após 30 s esperando o FPM, mas o max_execution_time do PHP é de 120 s. O que acontece com uma requisição que demora 60 s?', 'a', [
          'A pessoa recebe um erro 504, enquanto o script segue gastando um worker',
          'A pessoa recebe a resposta normalmente, pois o PHP tem tempo de sobra, já que o limite dele é maior que o do nginx',
          'O script é cancelado imediatamente pelo nginx, liberando o worker',
          'O nginx reinicia o PHP-FPM para aplicar o novo tempo limite'
        ], 'Timeouts desalinhados desperdiçam workers: o nginx já respondeu 504, mas o PHP continua. O nginx não cancela o script nem reinicia o FPM e a resposta não chega à pessoa porque o nginx já encerrou a espera.'),
        mcq('q7', 'Por que a raiz (root) do site deve apontar para a pasta public/ da aplicação, e não para a raiz do projeto?', 'b', [
          'Para que o PHP execute mais rápido, lendo menos arquivos a cada requisição e compilando menos código',
          'Para que .env, vendor e o código-fonte não fiquem acessíveis pela web',
          'Porque o nginx não consegue servir pastas com mais de um nível',
          'Para impedir que o navegador guarde cookies de sessão'
        ], 'A raiz pública só deve conter o que pode ser acessado de fora; expor a raiz do projeto permite baixar segredos e código. A mudança não altera a velocidade do PHP, o nginx serve pastas aninhadas normalmente e cookies não dependem dessa configuração.'),
        fill('q8', 'Qual valor da diretiva do php.ini impede que os erros sejam exibidos na tela da pessoa em produção?', `display_errors = ___`, ['Off', '0'], 'Com display_errors desligado, detalhes internos (caminhos, trechos de SQL) não vão para o navegador; os erros devem ir ao arquivo de log, onde a equipe os consulta.'),
      ]
    },
    {
      id: 'phi-39-docker-para-php',
      title: 'Docker para PHP',
      goal: 'Montar uma imagem Docker de produção para PHP com multi-stage, extensões, usuário não-root, .dockerignore e healthcheck.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que containers para PHP',
            'Um container empacota a aplicação com o PHP, as extensões e as configurações exatas de que ela precisa, de modo que ela roda do mesmo jeito no seu computador, no CI e em produção. Isso acaba com o "na minha máquina funciona" causado por versões ou extensões diferentes. Um Dockerfile é a receita para construir a IMAGEM; o container é a imagem em execução. Esta lição foca no que é específico do PHP; os fundamentos de imagens, camadas, redes e orquestração estão no curso de Containers. Ilustrativo, não executado aqui: não há Docker neste ambiente.'
          ),
          sl(
            'Imagens oficiais e extensões',
            'A imagem oficial do PHP existe em variantes: cli (para scripts, workers e comandos), fpm (para atender a web atrás de um servidor como o nginx) e apache. Também há versões enxutas baseadas em Alpine. Use uma TAG FIXA da versão desejada (e não "latest"), para que a imagem não mude sozinha entre builds; confira as tags na documentação. Extensões não incluídas (pdo_mysql, intl, gd) são instaladas com os scripts docker-php-ext-install e docker-php-ext-enable, que podem exigir bibliotecas do sistema. Instale só as extensões de que a aplicação precisa, para manter a imagem pequena e a superfície de ataque baixa.'
          ),
          sl(
            'Multi-stage com Composer',
            'Uma imagem de produção não precisa de Composer, Git nem compiladores. O build MULTI-STAGE usa um estágio para construir (instalar dependências com Composer) e outro, enxuto, para executar, copiando só o resultado. Assim a imagem final fica menor e sem ferramentas que um atacante poderia usar. Para aproveitar o cache de camadas, copie primeiro composer.json e composer.lock e rode composer install; só depois copie o código-fonte: enquanto as dependências não mudam, essa camada é reaproveitada. Em produção use --no-dev e --optimize-autoloader.'
          ),
          sl(
            'Segurança da imagem',
            'Por padrão, os processos num container rodam como root, e uma falha na aplicação daria ao atacante esse poder dentro do container. Crie e use um USUÁRIO NÃO-ROOT (a imagem do PHP já tem www-data) com a diretiva USER, e dê escrita apenas às pastas que realmente precisam (cache, uploads em volume). NÃO coloque segredos na imagem: o que entra por COPY, ENV ou ARG fica gravado nas camadas e no histórico; passe segredos em tempo de execução (variáveis de ambiente do orquestrador, segredos montados). Mantenha a base atualizada e escaneie a imagem em busca de vulnerabilidades no CI.'
          ),
          sl(
            '.dockerignore, healthcheck e logs',
            'O .dockerignore lista o que NÃO deve entrar no contexto de build: .git, .env (segredos locais!), vendor local, node_modules, tests e caches. Isso acelera o build e evita vazar arquivos sensíveis para dentro da imagem. O HEALTHCHECK diz ao Docker como saber se o container está saudável (por exemplo, uma consulta a um endpoint /health); o orquestrador usa isso para reiniciar ou tirar o container do tráfego. Logs devem ir para a saída padrão (stdout/stderr), onde a plataforma os coleta, e não para arquivos dentro do container. Um container deve ter um processo principal: nginx e PHP-FPM em containers separados é o desenho mais comum.'
          ),
          sl(
            'Dockerfile de produção em conceito',
            'Um Dockerfile em dois estágios para uma aplicação com FPM. Repare: tag fixa (indicada como <VERSAO>, escolha pela documentação), instalação de dependências antes de copiar o código, ausência de segredos, extensão instalada explicitamente, usuário não-root e healthcheck. Ilustrativo, não executado aqui; os detalhes mudam com versões e com a imagem base.',
            `# Ilustrativo, não executado aqui
FROM composer:<VERSAO> AS deps
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-interaction --prefer-dist

FROM php:<VERSAO>-fpm AS app
RUN docker-php-ext-install pdo_mysql opcache
WORKDIR /app
COPY --from=deps /app/vendor ./vendor
COPY . .
RUN chown -R www-data:www-data /app/storage
USER www-data
HEALTHCHECK --interval=30s --timeout=3s CMD php /app/bin/healthcheck.php || exit 1
EXPOSE 9000

# .dockerignore (ilustrativo)
# .git
# .env
# vendor
# tests`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual variante da imagem oficial do PHP é adequada para atender a web atrás de um servidor como o nginx?', 'a', [
          'fpm, que roda o PHP-FPM e recebe as requisições por FastCGI',
          'cli, que roda scripts na linha de comando e não atende a web',
          'latest, que escolhe automaticamente a variante certa em tempo de execução',
          'alpine, que é um servidor web completo e dispensa o nginx'
        ], 'A variante fpm é feita para ficar atrás do nginx. A cli serve a scripts e workers, "latest" é uma tag de versão (e não escolhe variantes) e Alpine é uma base de sistema enxuta, não um servidor web.'),
        mcq('q2', 'Por que usar uma tag fixa de versão na imagem base, e não latest?', 'd', [
          'Porque a tag latest não existe nas imagens oficiais, que só publicam versões numeradas',
          'Porque tags fixas fazem o container iniciar mais rápido',
          'Porque a tag latest bloqueia a instalação de extensões',
          'Para o build ser reproduzível e a versão não mudar sem aviso'
        ], 'A tag fixa torna o ambiente previsível; com latest, uma nova versão pode quebrar a aplicação sem ninguém ter mudado nada. O latest existe, a velocidade de inicialização não depende disso e extensões podem ser instaladas em qualquer tag.'),
        mcq('q3', 'Qual é a vantagem do build multi-stage com Composer no primeiro estágio?', 'a', [
          'A imagem final não carrega Composer nem ferramentas de build, ficando menor e mais segura',
          'O Composer passa a rodar dentro do container em produção, atualizando pacotes a cada requisição',
          'As dependências são instaladas sem usar o composer.lock, para ficarem atualizadas',
          'O código-fonte fica inacessível ao PHP, que lê só a pasta vendor'
        ], 'O estágio de build constrói e o final só copia o resultado, sem as ferramentas. O Composer não precisa (nem deve) rodar em produção, o lock continua sendo usado para reprodutibilidade e o PHP precisa do código-fonte para executar.'),
        fill('q4', 'Qual instrução do Dockerfile define que o processo da aplicação rode com um usuário comum (como www-data) em vez de root?', `___ www-data`, ['USER'], 'A instrução USER muda o usuário dos comandos seguintes e do processo principal do container. Rodar como não-root reduz o estrago de uma invasão, pois o atacante não herda privilégios de administrador no container.'),
        mcq('q5', 'Um desenvolvedor usa "ARG API_TOKEN" e "ENV API_TOKEN=<valor real>" no Dockerfile para facilitar o deploy. Qual é o problema?', 'b', [
          'O valor é apagado quando o container reinicia, o que quebra o deploy e obriga a refazer o build',
          'O valor fica gravado nas camadas e no histórico da imagem, legível por quem a obtiver',
          'O Docker proíbe variáveis em maiúsculas dentro do Dockerfile',
          'O token passa a valer só para o usuário root do container'
        ], 'Segredos em ARG/ENV/COPY ficam nas camadas da imagem. A solução é injetar em tempo de execução (variáveis do orquestrador, segredos montados). O valor não é apagado no reinício, maiúsculas são permitidas e o token não fica restrito ao root.'),
        mcq('q6', 'Por que o .dockerignore deve incluir .env e .git?', 'd', [
          'Fazer o Docker ignorar o composer.json durante a instalação das dependências no estágio de build',
          'Impedir que o PHP leia variáveis de ambiente em produção',
          'Evitar que o container receba tráfego da internet',
          'Evitar que segredos locais e o histórico do repositório entrem na imagem'
        ], 'O contexto de build é copiado para dentro da imagem (COPY . .); sem o ignore, arquivos sensíveis podem acabar publicados. O .dockerignore não afeta o composer.json (que é necessário), as variáveis de ambiente nem o tráfego de rede.'),
        mcq('q7', 'Qual destino de logs é recomendado para a aplicação em container?', 'a', [
          'A saída padrão (stdout/stderr), coletada pela plataforma',
          'Um arquivo dentro do container, sem rotação, para o histórico crescer livremente',
          'Um arquivo na pasta pública do site, para a equipe consultar pelo navegador',
          'Destino algum, já que containers dispensam logs'
        ], 'Containers são efêmeros, e a plataforma coleta o stdout. Arquivos internos se perdem e enchem o disco, logs numa pasta pública seriam uma exposição de dados e sem logs não há como diagnosticar problemas.'),
        fill('q8', 'Qual instrução do Dockerfile informa ao Docker como verificar se o container está saudável?', `___ --interval=30s CMD php /app/bin/healthcheck.php || exit 1`, ['HEALTHCHECK'], 'HEALTHCHECK executa um comando periodicamente: se ele falhar, o container é marcado como não saudável, e o orquestrador pode reiniciá-lo ou deixar de enviar tráfego a ele.'),
      ]
    },
    {
      id: 'phi-40-ci-cd-e-deploy-de-aplicacoes-php',
      title: 'CI/CD e deploy de aplicações PHP',
      goal: 'Montar um fluxo de entrega de PHP com build, testes, migrações compatíveis, troca sem indisponibilidade, rollback e segredos bem tratados.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'CI, entrega contínua e implantação contínua',
            'CI (integração contínua) é verificar cada alteração automaticamente: instalar, testar e analisar. A ENTREGA contínua leva além: toda alteração aprovada gera um artefato pronto para ir a produção (uma imagem, um pacote), e o deploy é um botão ou uma aprovação. A IMPLANTAÇÃO contínua vai até o fim: o que passa nos testes entra em produção sozinho. Escolha pelo apetite de risco e pela maturidade dos testes: sem uma boa suíte, automatizar a entrada em produção só automatiza o risco. Ilustrativo, não executado aqui: depende de servidor, CI e infraestrutura.'
          ),
          sl(
            'Passos de um deploy de PHP',
            'Um deploy típico: 1) construir o artefato uma única vez (composer install --no-dev --optimize-autoloader, e os assets do front-end); 2) rodar os testes sobre esse artefato; 3) publicar a imagem ou o pacote; 4) implantar em um ambiente de homologação (staging) e verificar; 5) em produção, aplicar as MIGRAÇÕES, trocar a versão, aquecer o cache de configuração e rotas do framework (comandos como config:cache no Laravel ou cache:warmup no Symfony, por nome), reiniciar workers de fila e renovar o OPcache; 6) conferir o health check e a taxa de erros. Construa uma vez e promova o MESMO artefato entre ambientes: reconstruir em cada ambiente produz resultados diferentes.'
          ),
          sl(
            'Migrações no deploy sem quebrar',
            'Durante um deploy, versões antigas e novas do código convivem por instantes, e ambas falam com o mesmo banco. Por isso as migrações precisam ser COMPATÍVEIS com as duas versões. A técnica expandir-e-contrair: 1) EXPANDIR: um deploy adiciona a coluna nova (permitindo nulos) sem remover nada; 2) o código novo passa a escrever e ler a coluna nova; 3) depois de estável, CONTRAIR: outro deploy remove a coluna antiga. Uma migração destrutiva (remover coluna, renomear) no mesmo passo do código novo derruba a versão antiga ainda em execução. Faça backup antes de migrações arriscadas e teste-as num banco com dados fictícios.'
          ),
          sl(
            'Deploy sem derrubar o serviço',
            'Estratégias (conceito): ROLLING, trocando as instâncias aos poucos, uma ou algumas por vez, sempre mantendo parte do serviço no ar; BLUE/GREEN, mantendo dois ambientes completos (azul no ar, verde com a versão nova), testando o verde e trocando o tráfego de uma vez, o que dá volta rápida; CANARY, enviando uma pequena fração do tráfego à nova versão para observar antes de ampliar. Sem containers, uma técnica clássica é o diretório de releases: cada versão vai para releases/<data>, e um link simbólico "current" aponta para a ativa; a troca do link é atômica (instantânea), e voltar é apontar para a release anterior. Antes de tirar a versão antiga, confira o health check da nova.',
            `# Ilustrativo, não executado aqui (release com link simbólico)
/app/releases/20250601-1200/    # versão antiga
/app/releases/20250602-0900/    # versão nova
/app/current -> releases/20250602-0900   # troca atômica
ln -sfn /app/releases/20250602-0900 /app/current
# rollback: ln -sfn /app/releases/20250601-1200 /app/current
# depois: recarregar o PHP-FPM para renovar o OPcache`
          ),
          sl(
            'Rollback e segredos',
            'Todo deploy precisa de um caminho de volta ensaiado: reimplantar a imagem ou a release anterior, em minutos. O rollback do CÓDIGO é fácil; o do BANCO é difícil (dados novos já foram gravados), e por isso a regra de migrações compatíveis: com ela, o código antigo ainda funciona com o banco novo e voltar não exige desfazer o esquema. Defina antes quem decide voltar e com que critério (taxa de erros, latência). SEGREDOS (senhas do banco, chaves de API) ficam em variáveis de ambiente ou num cofre de segredos, injetados em tempo de execução; o arquivo .env não vai para o repositório nem para a imagem; credenciais de deploy têm o mínimo de permissão e podem ser rotacionadas; e o log do deploy não imprime valores sensíveis.'
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre entrega contínua e implantação contínua?', 'c', [
          'Na entrega, só se roda lint e estilo; na implantação, rodam-se também testes e análise',
          'A entrega é só para front-end; a implantação, só para PHP',
          'Entrega: pronto para produção com decisão humana; implantação: vai sozinho',
          'Não há diferença: os dois termos significam rodar testes automaticamente'
        ], 'Entrega contínua deixa a publicação sob decisão humana, e implantação contínua automatiza também a publicação. Ambas passam por testes, não se dividem por tecnologia e os termos têm sentido distinto.'),
        mcq('q2', 'Por que construir o artefato (imagem ou pacote) uma única vez e promover o mesmo entre ambientes?', 'b', [
          'Reconstruir é proibido pelos serviços de CI, que bloqueiam builds repetidos do mesmo commit',
          'O que foi testado em homologação é exatamente o que vai para produção',
          'O artefato só funciona se for gerado na máquina do desenvolvedor',
          'Assim o composer.lock deixa de ser necessário'
        ], 'Promover o mesmo artefato elimina variações de build entre ambientes. Reconstruir não é proibido, o artefato é gerado pelo CI (não na máquina de ninguém) e o lock continua sendo a base do build.'),
        mcq('q3', 'Vai ser renomeada a coluna "nome" para "nome_completo". Qual abordagem de migração evita derrubar a versão antiga do código durante o deploy?', 'd', [
          'Renomear a coluna na mesma migração que publica o código novo e torcer para o deploy ser rápido',
          'Desligar o site durante a madrugada, para ninguém usar a versão antiga',
          'Remover a coluna "nome" antes e recriá-la depois com outro nome',
          'Expandir e contrair: criar a nova coluna, migrar código e dados e só depois remover a antiga'
        ], 'Expandir-e-contrair mantém as duas versões funcionando durante a transição. Renomear junto com o código quebra a versão antiga em execução, desligar o site é indisponibilidade desnecessária e remover antes perde os dados.'),
        fill('q4', 'Qual opção do composer install omite as dependências de desenvolvimento no artefato de produção?', `composer install ___ --optimize-autoloader`, ['--no-dev'], '--no-dev instala apenas o que está em require, deixando de fora require-dev (PHPUnit, ferramentas de análise), o que reduz o tamanho e a superfície de ataque do artefato.'),
        mcq('q5', 'Na estratégia blue/green, qual é a principal vantagem?', 'c', [
          'Usa metade dos servidores, pois os dois ambientes dividem o mesmo hardware e a mesma carga de usuários',
          'Dispensa health checks, porque o ambiente verde é correto por construção',
          'A nova versão é testada num ambiente completo e a volta é trocar o tráfego de novo',
          'Elimina a necessidade de migrações de banco de dados'
        ], 'Dois ambientes completos permitem validar o novo e reverter rapidamente. Isso custa mais capacidade (não menos), health checks continuam necessários e as migrações compartilham o mesmo banco, então precisam ser compatíveis.'),
        mcq('q6', 'Depois de trocar a release por link simbólico, o site continua executando o código antigo. Qual passo do deploy provavelmente faltou?', 'a', [
          'Renovar o OPcache (por exemplo, recarregando o PHP-FPM)',
          'Apagar o arquivo composer.lock do servidor para forçar um novo build na próxima publicação',
          'Reiniciar o navegador dos usuários',
          'Trocar a versão do PHP no servidor'
        ], 'Com a verificação de datas desligada, o OPcache só vê o código novo ao ser renovado. O lock não explica código antigo em execução, o navegador não guarda PHP e trocar a versão do PHP não é necessário.'),
        mcq('q7', 'Onde as credenciais do banco devem ficar no fluxo de deploy?', 'c', [
          'Em um arquivo .env versionado no repositório, para toda a equipe usar o mesmo',
          'Dentro do código-fonte, numa constante da classe de configuração',
          'Em variáveis de ambiente ou num cofre de segredos, injetadas ao executar',
          'Dentro da imagem, em uma instrução ENV do Dockerfile'
        ], 'Segredos fora do código e da imagem reduzem a exposição e permitem rotação. O .env versionado, constantes no código e ENV no Dockerfile deixam o segredo no repositório ou nas camadas da imagem.'),
        fill('q8', 'Complete o termo da estratégia em que uma pequena fração do tráfego é enviada à nova versão para observar antes de ampliar.', `Estratégia ___: enviar 5% do tráfego à versão nova e observar erros e latência.`, ['canary', 'canário'], 'No deploy canary, uma fração pequena do tráfego exercita a nova versão em produção real; se os indicadores ficarem saudáveis, a fração aumenta, e se não, volta-se atrás com pouco impacto.'),
      ]
    },
    {
      id: 'phi-41-seguranca-owasp-no-php',
      title: 'Segurança OWASP no PHP',
      goal: 'Mapear riscos da OWASP para o PHP, entendendo type juggling, deserialização insegura, include dinâmico, SSRF e mass assignment, com demonstrações inofensivas e correções.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Mapa OWASP para o PHP',
            'Esta lição não repete o curso de Segurança Web (OWASP): ela mostra onde cada risco aparece no PHP. Injeção (SQL, comandos) aparece quando você concatena entrada em consultas ou em exec/shell_exec: use PDO com consultas preparadas e nunca passe entrada a comandos. XSS aparece ao imprimir dados sem escapar: htmlspecialchars. CSRF aparece em formulários que mudam estado sem um token. Controle de acesso quebrado aparece em ids na URL sem checar o dono. Há também armadilhas MUITO específicas do PHP, que o resto da lição trata: comparações frouxas, unserialize, include dinâmico, SSRF em chamadas HTTP do servidor e mass assignment. Para a visão geral e os laboratórios, veja o curso de OWASP.'
          ),
          sl(
            'Type juggling: == x ===',
            'PHP converte tipos automaticamente (type juggling). Com ==, valores de tipos diferentes são convertidos antes de comparar; com ===, são comparados valor E tipo. Duas strings numéricas viram números: "1e3" == "1000" é verdadeiro e "0e123" == "0e456" também (ambas viram 0 em notação científica). Isso é perigoso ao comparar hashes, tokens ou códigos: dois valores diferentes podem ser considerados iguais. Desde o PHP 8, "abc" == 0 passou a ser falso (antes era verdadeiro), o que reduziu parte do risco. Regras: use === por padrão; para segredos e hashes, hash_equals; em in_array e array_search passe true no terceiro argumento; no match o PHP já compara de forma estrita; valide e converta entrada com filter_var.'
          ),
          sl(
            'Deserialização insegura',
            'unserialize() reconstrói objetos PHP a partir de texto. Se esse texto vem de um lugar que a pessoa controla (cookie, parâmetro, campo oculto), ela pode fazer o servidor criar objetos de classes da sua aplicação e disparar métodos mágicos (__wakeup, __destruct) com dados escolhidos por ela, abrindo caminho para execução de código, apagar arquivos ou outros efeitos. Prevenção: não use unserialize com entrada externa; use json_decode (que só produz dados, nunca objetos de classes), assine o conteúdo com HMAC se precisar guardá-lo no cliente e, quando inevitável, use a opção allowed_classes => false.',
            `// Vulnerável (não faça): objetos criados a partir de entrada do usuário
// $dados = unserialize($_COOKIE['preferencias']);

// Corrigido: formato de dados puro, validado
$dados = json_decode($_COOKIE['preferencias'] ?? '{}', true, 8, JSON_THROW_ON_ERROR);
$tema = in_array($dados['tema'] ?? '', ['claro', 'escuro'], true) ? $dados['tema'] : 'claro';`
          ),
          sl(
            'include dinâmico, upload e SSRF',
            'INCLUDE DINÂMICO: include $_GET[\'pagina\'] . \'.php\' deixa a pessoa escolher qual arquivo executar (inclusão local de arquivos; com allow_url_include ligado, até remoto, que está desligado por padrão e deve ficar assim). Correção: lista de permissão que mapeia nomes a arquivos. UPLOAD: valide pelo conteúdo, gere o nome, guarde fora da raiz pública e nunca execute o que foi enviado (visto na lição de armazenamento). SSRF (Server-Side Request Forgery): quando o servidor busca uma URL fornecida pela pessoa (pré-visualização de link, importação), ela pode apontar para serviços internos (um banco, um painel, o endereço de metadados da nuvem). Defesas: lista de permissão de hosts, aceitar só http/https, resolver o nome e bloquear IPs privados e de loopback, limitar redirecionamentos e tempo, e manter o serviço sem acesso à rede interna que ele não precisa.'
          ),
          sl(
            'Mass assignment e demais correções',
            'MASS ASSIGNMENT: preencher um objeto ou uma linha com todos os campos recebidos ($usuario->preencher($_POST)). Se a pessoa envia também e_admin=1, ela se promove. Defesa: aceitar apenas campos de uma lista de permissão (frameworks têm $fillable no Laravel ou DTOs e formulários tipados no Symfony). Os outros já vistos: SQL com PDO preparado e sem concatenação; saída escapada com htmlspecialchars($texto, ENT_QUOTES, \'UTF-8\'); token CSRF em ações que mudam estado; cookies com HttpOnly, Secure e SameSite; display_errors desligado em produção; e verificar que o usuário logado É o dono do recurso (id na URL não basta). Mensagens de erro ao usuário não devem revelar detalhes internos.'
          ),
          sl(
            'Demonstrações inofensivas, executadas',
            'Cada trecho mostra o problema com um valor inofensivo e logo a correção. Veja o type juggling (false/true/true/false), a correção com hash_equals e com in_array estrito, o escape de um texto com "<b>" e aspas, o include por lista de permissão e o filtro contra mass assignment. As linhas de var_dump aparecem na ordem do código: \'abc\' == 0; \'1e3\' == \'1000\'; \'0e123\' == \'0e456\'; === das mesmas; hash_equals; in_array frouxo; in_array estrito.',
            `<?php
declare(strict_types=1);

// 1) Type juggling: a comparação frouxa (==) converte tipos; a estrita (===) não
var_dump('abc' == 0);            // PHP 8: false (antes do 8 era true)
var_dump('1e3' == '1000');       // true: duas strings numéricas viram números
var_dump('0e123' == '0e456');    // true: ambas viram 0 em notação científica
var_dump('0e123' === '0e456');   // false

// Consequência: comparar hashes ou tokens com == é perigoso. Correção: hash_equals
$esperado = hash('sha256', 'segredo');
$recebido = hash('sha256', 'outro');
var_dump(hash_equals($esperado, $recebido));

// in_array frouxo x estrito
var_dump(in_array('1e1', ['10']));          // true (frouxo)
var_dump(in_array('1e1', ['10'], true));    // false (estrito)

// 2) XSS: escapar na saída
$comentario = "<b>oi</b> & 'aspas'";
echo htmlspecialchars($comentario, ENT_QUOTES, 'UTF-8') . "\\n";

// 3) Lista de permissão contra include dinâmico
$paginasPermitidas = ['inicio' => 'inicio.php', 'contato' => 'contato.php'];
$pedida = 'qualquer-coisa';
echo ($paginasPermitidas[$pedida] ?? 'pagina-404.php') . "\\n";

// 4) Mass assignment: aceitar só campos esperados
$entrada = ['nome' => 'Ana Fictícia', 'e_admin' => '1'];
$permitidos = ['nome'];
$dados = array_intersect_key($entrada, array_flip($permitidos));
echo json_encode($dados, JSON_UNESCAPED_UNICODE) . "\\n";

/* Saída (executado com o PHP instalado):
bool(false)
bool(true)
bool(true)
bool(false)
bool(false)
bool(true)
bool(false)
&lt;b&gt;oi&lt;/b&gt; &amp; &#039;aspas&#039;
pagina-404.php
{"nome":"Ana Fictícia"}
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Por que comparar um token de recuperação recebido com o valor esperado usando == pode ser perigoso?', 'c', [
          'O operador == compara só o primeiro caractere de cada texto, então tokens diferentes passam como iguais',
          'O operador == só funciona com números, então a comparação de textos falha',
          'Strings como "0e123" e "0e456" podem ser consideradas iguais pela conversão de tipos',
          'O PHP bloqueia o operador == em arquivos com declare(strict_types=1)'
        ], 'Com ==, duas strings no formato de notação científica viram o número 0 e são consideradas iguais. A correção é === e, para segredos, hash_equals. O == não compara só o primeiro caractere, funciona com textos e strict_types não bloqueia operadores de comparação. Para segredos use também hash_equals, que compara em tempo constante.'),
        mcq('q2', 'Um cookie "preferencias" é lido com unserialize($_COOKIE[\'preferencias\']). Qual é o risco e a alternativa segura?', 'c', [
          'O cookie fica grande demais; compactá-lo com gzip antes de gravar',
          'Os acentos são perdidos; trocar a codificação da página para ISO-8859-1, que preserva os caracteres do cookie',
          'Objetos da aplicação podem ser criados com dados da pessoa; usar json_decode e validar',
          'O cookie expira cedo; aumentar o tempo de vida dele'
        ], 'unserialize com entrada externa permite instanciar classes e disparar métodos mágicos; JSON só carrega dados e deve ser validado. Tamanho, acentos e expiração são questões sem relação com a segurança desse ponto.'),
        mcq('q3', 'A página carrega conteúdo com include $_GET[\'pagina\'] . \'.php\'. Qual é a correção?', 'd', [
          'Remover as barras e os pontos do valor recebido e incluir o arquivo restante',
          'Trocar include por require, que é mais seguro porque interrompe em caso de erro',
          'Converter o valor para minúsculas antes de incluir o arquivo',
          'Mapear nomes permitidos a arquivos fixos e responder 404 para o resto'
        ], 'Uma lista de permissão elimina a escolha livre do arquivo. Filtrar caracteres é frágil (há variações de codificação e caminhos), require apenas muda o comportamento na falha e converter para minúsculas não impede a escolha de outros arquivos.'),
        fill('q4', 'Qual função compara dois hashes em tempo constante, em vez do == frouxo?', `if (___($hashEsperado, $hashRecebido)) {
    // token válido
}`, ['hash_equals'], 'hash_equals compara as strings por inteiro, em tempo que não depende de onde ocorre a primeira diferença, e não faz conversão de tipos. Ela exige dois strings; passe o esperado primeiro e o recebido depois.'),
        mcq('q5', 'Uma funcionalidade de pré-visualização de link faz o servidor baixar a URL digitada pela pessoa. Qual é o risco principal?', 'a', [
          'SSRF: a pessoa pode apontar para serviços internos que só o servidor alcança',
          'XSS no navegador, pois a URL aparece na barra de endereços do navegador da pessoa que a digitou',
          'Perda de acentos, pois o servidor não decodifica a URL',
          'Falha de CSRF, pois a requisição não leva cookies'
        ], 'Em SSRF o servidor é usado como ponte para a rede interna. XSS, acentos e CSRF dizem respeito a outros mecanismos e não explicam o acesso a recursos internos por via do servidor.'),
        mcq('q6', 'O código faz $usuario->preencher($_POST). Qual é o risco e a defesa?', 'd', [
          'Overflow de inteiro; limitar o tamanho do POST em 1 KB para evitar valores muito grandes',
          'Cache envenenado; limpar o cache a cada requisição de usuário autenticado',
          'Uso de memória alto; trocar $_POST por $_REQUEST',
          'Mass assignment: campos extras como e_admin; aceitar só uma lista de campos permitidos'
        ], 'Sem lista de permissão, qualquer campo enviado pode alterar atributos sensíveis. Limitar tamanho, limpar cache ou trocar a superglobal não resolvem. Aliás, $_REQUEST mistura fontes e piora a clareza.'),
        mcq('q7', 'Por que in_array(\'1e1\', [\'10\']) devolve true, e como corrigir?', 'c', [
          'Porque \'1e1\' é igual a \'10\' como texto puro; trocar in_array por array_search resolveria',
          'Porque in_array ignora o tipo das chaves; usar array_flip antes',
          'Comparação frouxa iguala as duas strings numéricas; o 3º argumento true a torna estrita',
          'Porque a lista tem um item só; adicionar mais itens ao array'
        ], 'Com a comparação frouxa, \'1e1\' vira 10 e \'10\' também. O terceiro argumento true exige igualdade de valor e tipo. array_search tem a mesma opção, array_flip trata chaves (e não valores) e o número de itens não muda o resultado.'),
        fill('q8', 'Qual constante de flag faz o htmlspecialchars escapar também as aspas simples e duplas?', `echo htmlspecialchars($texto, ___, 'UTF-8');`, ['ENT_QUOTES'], 'ENT_QUOTES converte aspas simples e duplas em entidades, protegendo atributos HTML que usam qualquer tipo de aspas. Sem a flag, o comportamento depende da versão do PHP e do contexto, e o seguro é declará-la.'),
      ]
    },
    {
      id: 'phi-42-criptografia-e-hashing-em-php',
      title: 'Criptografia e hashing em PHP',
      goal: 'Distinguir codificação, hash e criptografia, usar password_hash, HMAC e AES-GCM corretamente, gerar aleatoriedade segura e tratar chaves com cuidado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Codificação, hash e criptografia não são a mesma coisa',
            'CODIFICAÇÃO muda a representação dos dados e é reversível por qualquer um, sem segredo: base64 e hexadecimal (bin2hex) só deixam bytes em formato de texto; não protegem nada. HASH é uma função de mão única: dado qualquer tamanho de entrada, devolve um resumo de tamanho fixo (SHA-256 sempre dá 64 caracteres em hexadecimal), e não existe operação de "desfazer". Serve para conferir integridade e para guardar senhas (com algoritmos próprios). CRIPTOGRAFIA transforma dados com uma CHAVE e é reversível por quem tem a chave: serve para manter confidencial o que precisa ser lido de volta (um campo sensível). Erro comum: chamar base64 de "criptografia".'
          ),
          sl(
            'Senhas: password_hash e password_verify',
            'Senhas não se criptografam nem se guardam com MD5 ou SHA-1/SHA-256 puros (rápidos demais, e atacantes testam bilhões por segundo). Use password_hash($senha, PASSWORD_DEFAULT): ele escolhe um algoritmo lento adequado (bcrypt ou argon2), gera um SALT aleatório por senha e grava tudo (algoritmo, custo, salt e hash) numa só string. Para conferir, password_verify($digitada, $hashGuardado). password_needs_rehash indica quando subir o custo ou trocar de algoritmo e regravar o hash no próximo login. Coloque a coluna com tamanho folgado (o formato pode crescer). Nunca crie seu próprio esquema de senha.',
            `$hash = password_hash($senhaDigitada, PASSWORD_DEFAULT);   // guarde $hash no banco

if (password_verify($senhaDigitada, $hash)) {
    if (password_needs_rehash($hash, PASSWORD_DEFAULT)) {
        $hash = password_hash($senhaDigitada, PASSWORD_DEFAULT);  // regravar
    } 
}`
          ),
          sl(
            'HMAC: integridade e autenticidade',
            'HMAC (hash_hmac) combina um hash com uma CHAVE secreta: só quem tem a chave consegue gerar ou conferir o código. Serve para assinar cookies, URLs temporárias, tokens de webhook e identificadores pseudonimizados: se alguém altera a mensagem, o HMAC deixa de bater. Ele NÃO esconde a mensagem (que continua legível). A comparação deve usar hash_equals (tempo constante). A chave tem que ser longa e imprevisível, e nunca ficar no código. Um hash simples (sem chave) não garante autenticidade: qualquer um recalcula o hash de uma mensagem adulterada.'
          ),
          sl(
            'Criptografia simétrica com AES-256-GCM',
            'Para cifrar dados que precisam ser lidos de volta, o PHP oferece o openssl. O modo recomendado é AES-256-GCM, que além de cifrar AUTENTICA: ele produz uma TAG, e se alguém alterar o texto cifrado ou usar a chave errada, a decifragem falha (em vez de devolver lixo). Regras: chave de 32 bytes aleatórios; um IV (nonce) de 12 bytes NOVO e aleatório a cada mensagem (reutilizar o IV com a mesma chave quebra a segurança); guarde IV + tag + dados juntos. Evite modos sem autenticação (ECB nunca; CBC sem MAC permite adulteração). A extensão sodium (libsodium: sodium_crypto_secretbox, por nome) oferece uma API mais difícil de usar errado, mas não está neste ambiente: ilustrativo.'
          ),
          sl(
            'Aleatoriedade segura',
            'Tokens, chaves, IVs e códigos de recuperação precisam ser imprevisíveis. Use random_bytes($n) (bytes aleatórios criptograficamente seguros) e random_int($min, $max) (inteiro uniforme). NÃO use rand(), mt_rand(), uniqid(), shuffle ou o horário: são previsíveis e adequados apenas a jogos e sorteios sem valor de segurança. Para transformar bytes em texto, use bin2hex ou base64_encode. Se random_bytes falhar (falta de fonte de entropia), ele lança exceção: não capture e continue com um valor fraco.'
          ),
          sl(
            'Gestão de chaves e o que não inventar',
            'A criptografia só é tão forte quanto a guarda da chave. Práticas: a chave NÃO fica no código nem no repositório (variável de ambiente ou cofre de segredos, com placeholders como <SEGREDO> nos exemplos); chaves diferentes para finalidades diferentes (uma para HMAC, outra para cifrar campos); rotação planejada (guardar o identificador da versão da chave junto do dado cifrado); e separar a chave dos dados (um vazamento do banco sozinho não deve entregar a chave). Regra de ouro: NÃO invente algoritmos, modos ou protocolos; use as funções padrão com os parâmetros recomendados e confira a documentação da versão do PHP em uso.'
          ),
          sl(
            'Hash, HMAC e AES-GCM, executados',
            'O código cifra e decifra com AES-256-GCM, mostra que dois cifrados do mesmo texto diferem (IV novo), que alterar 1 bit ou usar outra chave faz a decifragem falhar, que SHA-256 tem tamanho fixo, que HMAC repete com a mesma chave e que password_hash gera valor diferente a cada chamada, mas password_verify confirma a senha. As chaves e IVs são aleatórios e mudam a cada execução; os resultados mostrados são estáveis.',
            `<?php
declare(strict_types=1);

// Chave de 32 bytes (AES-256). Em produção vem de um cofre/variável de ambiente, nunca do código.
$chave = random_bytes(32);

function cifrar(string $texto, string $chave): string
{
    $iv = random_bytes(12);                         // nonce único por mensagem
    $tag = '';
    $cifrado = openssl_encrypt($texto, 'aes-256-gcm', $chave, OPENSSL_RAW_DATA, $iv, $tag);
    return $iv . $tag . $cifrado;                   // guarda tudo junto: iv(12) + tag(16) + dados
}
function decifrar(string $pacote, string $chave): ?string
{
    $iv = substr($pacote, 0, 12);
    $tag = substr($pacote, 12, 16);
    $dados = substr($pacote, 28);
    $texto = openssl_decrypt($dados, 'aes-256-gcm', $chave, OPENSSL_RAW_DATA, $iv, $tag);
    return $texto === false ? null : $texto;        // null = adulterado ou chave errada
}

$pacote = cifrar('dado sensível fictício', $chave);
echo "Decifrado: " . decifrar($pacote, $chave) . "\\n";
echo "Dois cifrados do mesmo texto são iguais? " . (cifrar('x', $chave) === cifrar('x', $chave) ? 'sim' : 'não') . "\\n";

$adulterado = $pacote;
$adulterado[30] = $adulterado[30] ^ "\\x01";         // altera 1 bit do conteúdo cifrado
echo "Adulterado detectado: " . (decifrar($adulterado, $chave) === null ? 'sim' : 'não') . "\\n";
echo "Chave errada detectada: " . (decifrar($pacote, random_bytes(32)) === null ? 'sim' : 'não') . "\\n";

// Hash x HMAC x senha
echo "SHA-256 tem tamanho fixo: " . strlen(hash('sha256', 'a')) . " e " . strlen(hash('sha256', str_repeat('a', 1000))) . "\\n";
$mac = hash_hmac('sha256', 'mensagem', 'segredo-<SEGREDO>');
echo "HMAC com mesma chave repete: " . (hash_equals($mac, hash_hmac('sha256', 'mensagem', 'segredo-<SEGREDO>')) ? 'sim' : 'não') . "\\n";
$hashSenha = password_hash('senha-fictícia', PASSWORD_DEFAULT);
echo "password_hash repete? " . ($hashSenha === password_hash('senha-fictícia', PASSWORD_DEFAULT) ? 'sim' : 'não') . "\\n";
echo "password_verify: " . var_export(password_verify('senha-fictícia', $hashSenha), true) . "\\n";
echo "Inteiro aleatório em [1,6]: " . (random_int(1, 6) >= 1 ? 'ok' : 'erro') . "\\n";
echo "sodium disponível: " . (function_exists('sodium_crypto_secretbox') ? 'sim' : 'não') . "\\n";

/* Saída (executado com o PHP instalado):
Decifrado: dado sensível fictício
Dois cifrados do mesmo texto são iguais? não
Adulterado detectado: sim
Chave errada detectada: sim
SHA-256 tem tamanho fixo: 64 e 64
HMAC com mesma chave repete: sim
password_hash repete? não
password_verify: true
Inteiro aleatório em [1,6]: ok
sodium disponível: não
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Um desenvolvedor guarda o CPF de teste de um usuário em base64 e diz que está "criptografado". O que está errado?', 'b', [
          'O base64 é seguro, mas o tamanho do campo no banco deve ser maior para comportar o texto codificado',
          'Base64 é codificação, reversível por qualquer pessoa sem chave, e não protege nada',
          'O base64 exige uma chave de 32 bytes, que não foi informada na coluna',
          'Base64 é um hash de mão única e por isso não pode ser lido de volta'
        ], 'Codificação só muda a forma de representar os bytes: qualquer um decodifica. Base64 não usa chave nem é hash; quem precisa de confidencialidade deve usar criptografia com chave (AES-GCM, por exemplo).'),
        mcq('q2', 'Qual é a forma correta de guardar a senha de um usuário no banco?', 'a', [
          'O resultado de password_hash, que inclui algoritmo lento, salt aleatório e custo',
          'O hash SHA-256 da senha, calculado uma vez e gravado em hexadecimal na coluna de senhas',
          'A senha cifrada com AES, para que o suporte possa recuperá-la quando precisar',
          'A senha em texto puro, protegida por permissões de acesso ao banco'
        ], 'password_hash usa um algoritmo lento projetado para senhas e um salt por usuário. SHA-256 simples é rápido demais, cifrar permite que quem tem a chave leia todas as senhas e texto puro expõe tudo num vazamento.'),
        mcq('q3', 'Para que serve o HMAC no cookie "uid=42.assinatura"?', 'd', [
          'Esconder o valor 42 para que o usuário não consiga ler o cookie',
          'Substituir o HTTPS, protegendo o cookie durante o trânsito pela rede',
          'Fazer o navegador remover o cookie automaticamente depois de uma hora de inatividade da pessoa',
          'Permitir ao servidor detectar se o valor do cookie foi alterado pelo usuário'
        ], 'O HMAC garante integridade e autenticidade com uma chave do servidor. Não cifra o conteúdo (continua legível), não substitui HTTPS e não define expiração.'),
        fill('q4', 'Qual função verifica se uma senha digitada corresponde ao hash gravado pelo password_hash?', `if (___($senhaDigitada, $hashGuardado)) {
    // login válido
}`, ['password_verify'], 'password_verify extrai algoritmo, custo e salt do próprio hash guardado e recalcula para comparar, com comparação segura. Não compare hashes de senha com == nem recalcule com password_hash (que gera um valor novo a cada chamada).'),
        mcq('q5', 'Por que, no AES-256-GCM, é obrigatório um IV novo e aleatório a cada mensagem cifrada com a mesma chave?', 'd', [
          'Porque o PHP recusa dois cifrados idênticos e lança uma exceção na segunda chamada',
          'Porque o IV é a chave de cifragem e precisa mudar depois de cada uso',
          'Porque o IV serve como senha do usuário, que deve ser diferente para cada pessoa',
          'Reutilizar o IV com a mesma chave compromete a segurança da cifragem'
        ], 'O nonce/IV repetido sob a mesma chave quebra as garantias do GCM. O PHP não recusa saídas idênticas, o IV não é a chave (a chave permanece) e nada tem a ver com senhas de usuários.'),
        mcq('q6', 'Na saída executada, alterar um bit do texto cifrado resultou em "Adulterado detectado: sim". O que isso demonstra?', 'b', [
          'O AES é um hash e não pode ser revertido depois de alterado, nem com a chave correta em mãos',
          'A tag de autenticação do GCM faz a decifragem falhar quando os dados foram alterados',
          'O PHP apagou a chave ao detectar a alteração do texto cifrado',
          'O IV foi regenerado automaticamente com o novo valor do bit alterado'
        ], 'O GCM é criptografia autenticada: qualquer modificação invalida a tag, e a decifragem devolve falha em vez de lixo. AES não é hash, a chave não é apagada e o IV só muda quando o código o gera.'),
        mcq('q7', 'Qual função deve gerar um token de recuperação de senha?', 'a', [
          'random_bytes, convertido para hexadecimal com bin2hex',
          'mt_rand, repetida até formar o tamanho desejado e convertida em texto',
          'uniqid, que usa o horário atual em microssegundos',
          'md5 do e-mail do usuário somado ao horário do pedido'
        ], 'random_bytes usa uma fonte criptograficamente segura. mt_rand e uniqid são previsíveis, e md5 do e-mail com o horário pode ser reproduzido por quem conhece esses valores.'),
        fill('q8', 'Qual função devolve um inteiro aleatório criptograficamente seguro entre dois limites?', `$codigo = ___(100000, 999999);   // código de verificação de 6 dígitos`, ['random_int'], 'random_int usa uma fonte segura e distribuição uniforme. rand e mt_rand são previsíveis e não servem para códigos de verificação ou tokens.'),
      ]
    },
    {
      id: 'phi-43-wordpress-visao-geral-e-hooks',
      title: 'WordPress: visão geral e hooks',
      goal: 'Entender a arquitetura do WordPress, a diferença entre temas e plugins, o sistema de hooks (actions e filters) e o Loop, e quando faz sentido usá-lo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é o WordPress e quando usar',
            'WordPress é um sistema de gerenciamento de conteúdo (CMS) escrito em PHP, que usa um banco MySQL/MariaDB. Pessoas não técnicas criam e editam páginas, posts e mídia por um painel administrativo, enquanto desenvolvedores estendem o sistema com temas e plugins. Faz sentido para sites de conteúdo (blogs, institucionais), lojas simples com plugins de comércio (como WooCommerce, citado só por nome) e quando a equipe de conteúdo precisa de autonomia. Faz menos sentido para sistemas com regras de negócio complexas, muitas integrações ou uma API pura: nesses casos um framework (Laravel, Symfony) dá mais controle e testabilidade. Ilustrativo, não executado aqui: não há WordPress neste ambiente.'
          ),
          sl(
            'Arquitetura de pastas e banco',
            'Um WordPress instalado tem: o NÚCLEO (wp-admin, wp-includes, que não se edita, pois atualizações o sobrescrevem), o arquivo wp-config.php (credenciais do banco, chaves de segurança, prefixo das tabelas e modos de depuração; guarde-o protegido e fora do controle de versão público) e a pasta wp-content, com themes, plugins e uploads. No banco, as tabelas principais (com o prefixo configurado, por padrão wp_) são: posts (conteúdo de posts, páginas e anexos, distinguidos por um tipo), postmeta (campos extras), users, usermeta, options (configurações do site) e comments. O acesso ao banco, quando necessário, passa pela classe global $wpdb.'
          ),
          sl(
            'Temas e plugins',
            'TEMA define a APARÊNCIA: templates (como a página inicial e um post individual são desenhados), folhas de estilo e o arquivo functions.php, que adiciona recursos do tema. PLUGIN define FUNCIONALIDADE: formulários, SEO, comércio, segurança; deve funcionar independentemente do tema. Regra prática: se a mudança do tema deve manter o recurso, ele pertence a um plugin; se é só visual, ao tema. Para personalizar um tema de terceiros sem perder as mudanças nas atualizações, usa-se um TEMA FILHO, que herda do tema pai e sobrepõe só o que muda. Cada plugin e tema é código PHP que roda com todos os poderes do site, então só instale de fontes confiáveis (veja a próxima lição).'
          ),
          sl(
            'Hooks: actions e filters',
            'O WordPress é extensível por HOOKS (ganchos): pontos do código onde você pode "pendurar" funções sem alterar o núcleo. Há dois tipos. ACTION: "quando isto acontecer, faça aquilo": o núcleo dispara do_action(\'nome\') e as funções registradas com add_action(\'nome\', $funcao) são executadas (por exemplo, ao salvar um post, ao carregar o rodapé). FILTER: "modifique este valor antes de usar": o núcleo chama apply_filters(\'nome\', $valor) e cada função registrada com add_filter recebe o valor, altera e DEVOLVE (por exemplo, o título de um post). A prioridade (padrão 10) define a ordem: números menores rodam antes. Erro comum: esquecer de devolver o valor em um filter, o que apaga o conteúdo.',
            `// Ilustrativo, não executado aqui (funções reais do WordPress)
add_action('save_post', 'limpar_cache_do_post', 5);          // action: reage a um evento
add_filter('the_title', fn(string $t) => mb_strtoupper($t));  // filter: devolve o valor modificado`
          ),
          sl(
            'O Loop e as consultas',
            'O LOOP é o laço central do WordPress para exibir conteúdo: o núcleo faz a consulta principal conforme a URL (a lista de posts, um post individual, uma busca) e o template percorre os resultados com have_posts() e the_post(), que prepara os dados do post atual para funções como the_title() e the_content(). Para listas próprias (os 5 últimos posts de uma categoria), usa-se a classe WP_Query, e é preciso chamar wp_reset_postdata() depois para restaurar o estado. Escolha de consulta importa para o desempenho: consultas pesadas e muitos campos extras são fontes comuns de lentidão (veja a lição de desempenho).',
            `// Ilustrativo, não executado aqui (template de um tema)
if (have_posts()) {
    while (have_posts()) {
        the_post();
        echo '<h2>' . esc_html(get_the_title()) . '</h2>';
    } 
}`
          ),
          sl(
            'Um mini sistema de hooks em PHP puro, executado',
            'Este código implementa a ideia (escrita aqui, sem copiar o WordPress): add_action/do_action e add_filter/apply_filters com prioridade. Veja: os filtros transformam o título em sequência (trim, maiúsculas e, por último, um "!" com prioridade 20); as ações rodam pela ordem de prioridade (a de prioridade 5 antes da de 10); e um filtro sem funções registradas devolve o valor intacto.',
            `<?php
declare(strict_types=1);

// Mini sistema de hooks no estilo do WordPress (ilustrativo, escrito aqui; não é o código do WordPress)
final class Hooks
{
    /** @var array<string, array<int, array<int, callable>>> */
    private static array $acoes = [];
    private static array $filtros = [];

    public static function addAction(string $nome, callable $cb, int $prioridade = 10): void
    { 
        self::$acoes[$nome][$prioridade][] = $cb;
    } 
    public static function doAction(string $nome, mixed ...$args): void
    { 
        $porPrioridade = self::$acoes[$nome] ?? [];
        ksort($porPrioridade);
        foreach ($porPrioridade as $cbs) {
            foreach ($cbs as $cb) { $cb(...$args); }
        }
    } 
    public static function addFilter(string $nome, callable $cb, int $prioridade = 10): void
    { 
        self::$filtros[$nome][$prioridade][] = $cb;
    } 
    public static function applyFilters(string $nome, mixed $valor, mixed ...$args): mixed
    { 
        $porPrioridade = self::$filtros[$nome] ?? [];
        ksort($porPrioridade);
        foreach ($porPrioridade as $cbs) {
            foreach ($cbs as $cb) { $valor = $cb($valor, ...$args); }   // cada filtro devolve o valor
        }
        return $valor;
    } 
}

// "Plugins" se penduram nos ganchos sem alterar o núcleo
Hooks::addAction('apos_salvar_post', fn(int $id) => print("log: post $id salvo\\n"));
Hooks::addAction('apos_salvar_post', fn(int $id) => print("cache: limpar post $id\\n"), 5); // roda antes (5 < 10)

Hooks::addFilter('titulo', fn(string $t) => trim($t));
Hooks::addFilter('titulo', fn(string $t) => mb_strtoupper($t));
Hooks::addFilter('titulo', fn(string $t) => $t . '!', 20);

// "Núcleo": dispara ações e aplica filtros nos pontos de extensão
echo Hooks::applyFilters('titulo', '  olá, mundo ') . "\\n";
Hooks::doAction('apos_salvar_post', 12);
echo "Sem ninguém no gancho, o valor passa igual: " . Hooks::applyFilters('inexistente', 'igual') . "\\n";

/* Saída (executado com o PHP instalado):
OLÁ, MUNDO!
cache: limpar post 12
log: post 12 salvo
Sem ninguém no gancho, o valor passa igual: igual
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual necessidade favorece escolher WordPress em vez de um framework como Laravel?', 'b', [
          'Uma API com regras de negócio complexas e muitos serviços integrados, com versões e contratos próprios',
          'Um site de conteúdo cuja equipe editorial precisa publicar e editar sem programar',
          'Um sistema bancário com requisitos rígidos de transação e auditoria',
          'Um serviço de processamento de filas com workers de longa duração'
        ], 'O ponto forte do WordPress é o gerenciamento de conteúdo com painel pronto. APIs complexas, sistemas transacionais críticos e workers de fila são cenários em que frameworks (ou outras ferramentas) dão mais controle.'),
        mcq('q2', 'Por que não se deve editar arquivos do núcleo do WordPress (wp-admin e wp-includes)?', 'b', [
          'O PHP bloqueia a edição de arquivos cujo nome começa com wp-, por segurança do próprio interpretador',
          'As alterações são perdidas na próxima atualização, que sobrescreve o núcleo',
          'O núcleo está criptografado e só o painel consegue abri-lo',
          'Isso desliga os plugins automaticamente até o próximo login'
        ], 'Atualizações substituem o núcleo; personalizações devem ficar em temas filhos, plugins e hooks. O PHP não bloqueia arquivos por nome, o núcleo não é cifrado e editar arquivos não desliga plugins.'),
        mcq('q3', 'Uma loja quer mostrar um selo de "frete grátis" em todos os temas que o site venha a usar no futuro. Onde esse recurso deve ficar?', 'a', [
          'Em um plugin, porque a funcionalidade deve sobreviver à troca de tema',
          'No functions.php do tema atual, já que ele é carregado em toda página',
          'Em wp-includes, onde ficam as funções compartilhadas pelos temas',
          'Em um arquivo CSS do tema, que controla o conteúdo do selo'
        ], 'Funcionalidade pertence a plugin; o functions.php do tema some quando o tema é trocado. wp-includes é núcleo (não se edita) e CSS controla aparência, não a lógica do recurso.'),
        fill('q4', 'Qual função do WordPress registra uma função para modificar um valor (por exemplo, o título de um post) antes de ele ser usado?', `___('the_title', fn(string $t) => trim($t));`, ['add_filter'], 'add_filter registra um filtro, que recebe o valor, o modifica e o devolve. add_action registra uma função para reagir a um evento, sem a obrigação de devolver valores.'),
        mcq('q5', 'Qual é a diferença entre action e filter?', 'c', [
          'Uma action só roda no painel administrativo; um filter só roda no site público, para visitantes',
          'Uma action é um plugin; um filter é um tema',
          'Uma action executa algo em um ponto do código; um filter recebe um valor, modifica e devolve',
          'Uma action altera o banco de dados; um filter só lê o banco de dados'
        ], 'Actions são ganchos de evento; filters transformam valores. Os dois funcionam em qualquer parte do site e não correspondem a plugin ou tema, nem se distinguem por acessar o banco.'),
        mcq('q6', 'Um filtro registrado com add_filter(\'the_content\', \'adicionar_aviso\') faz o conteúdo dos posts sumir. Qual é a causa mais provável?', 'b', [
          'O filtro foi registrado com prioridade 10, e só prioridades acima de 20 funcionam',
          'A função não devolve o valor recebido (falta o return)',
          'A função usa tipos declarados, o que o WordPress proíbe',
          'O Loop foi chamado duas vezes na mesma página'
        ], 'Em filters, a função precisa devolver o valor modificado; sem return, o valor vira vazio. A prioridade 10 é o padrão e não impede o funcionamento, tipos são permitidos e chamar o Loop duas vezes não apaga o conteúdo.'),
        mcq('q7', 'No executado, a action de prioridade 5 (limpar cache) rodou antes da de prioridade 10 (log). Qual regra isso demonstra?', 'c', [
          'Funções registradas depois executam antes das registradas primeiro',
          'A ordem é aleatória a cada execução',
          'Números de prioridade menores executam primeiro',
          'Só a última função registrada em um gancho é executada'
        ], 'A prioridade ordena por valor crescente: 5 antes de 10. Empates seguem a ordem de registro, a execução é determinística e todas as funções do gancho rodam, não só a última.'),
        fill('q8', 'Qual função do WordPress prepara os dados do post atual dentro do Loop, antes de usar the_title() e the_content()?', `while (have_posts()) {
    ___();
    echo esc_html(get_the_title());
}`, ['the_post'], 'the_post avança para o próximo post do resultado e configura os dados globais usados pelas template tags. Sem ela, o laço rodaria sem avançar e mostraria dados errados.'),
      ]
    },
    {
      id: 'phi-44-wordpress-seguranca-e-boas-praticas',
      title: 'WordPress: segurança e boas práticas',
      goal: 'Aplicar nonces, sanitização, escape, verificação de capabilities e $wpdb->prepare, escolher plugins com critério e endurecer a instalação.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Onde está o risco no WordPress',
            'O núcleo do WordPress é muito revisado; a maioria dos incidentes vem de PLUGINS e TEMAS desatualizados, abandonados ou mal escritos, e de senhas fracas. Cada plugin é código PHP com acesso total ao site e ao banco: um plugin vulnerável compromete tudo. Regras: instale só plugins e temas de fontes confiáveis, com manutenção ativa e boa reputação; evite versões "pirateadas" (frequentemente com código malicioso); remova o que não usa; e mantenha tudo atualizado. O desenvolvimento seguro dentro do WordPress segue as mesmas ideias do curso de OWASP, com funções próprias para cada defesa. Ilustrativo, não executado aqui.'
          ),
          sl(
            'Nonces: proteção contra CSRF',
            'CSRF é fazer o navegador de uma pessoa logada executar uma ação sem a intenção dela. No WordPress, a defesa é o NONCE: um valor ligado ao usuário, à ação e a uma janela de tempo, gerado pelo servidor (wp_create_nonce, wp_nonce_field para formulários, wp_nonce_url para links) e verificado antes de agir (wp_verify_nonce, check_admin_referer, check_ajax_referer). Apesar do nome, não é um valor de uso único estrito: ele vale por um período. IMPORTANTE: nonce prova que o pedido nasceu na sua página, NÃO que a pessoa tem permissão. Por isso nonce e verificação de capabilities andam juntos.'
          ),
          sl(
            'Sanitizar na entrada, escapar na saída',
            'SANITIZAR é limpar e restringir o que ENTRA: sanitize_text_field (texto de uma linha), sanitize_email, absint (inteiro positivo), esc_url_raw (URL para gravar), wp_kses (permite só tags HTML selecionadas). ESCAPAR é tornar seguro o que SAI para cada contexto: esc_html (texto dentro de HTML), esc_attr (valor de atributo), esc_url (URL em href ou src), esc_js e wp_kses_post. A regra de ouro: escape sempre na saída, tarde, no ponto em que imprime e conforme o contexto; sanitizar não dispensa escapar. É a mesma ideia de htmlspecialchars com ENT_QUOTES que você já usa em PHP puro, com funções adequadas ao WordPress.'
          ),
          sl(
            'Capabilities e $wpdb->prepare',
            'Capabilities (capacidades) são as permissões dos papéis (administrador, editor, autor...): current_user_can(\'edit_posts\'), current_user_can(\'manage_options\'). Antes de qualquer ação que muda dados ou expõe informação, verifique a capability adequada: esconder um botão não protege, porque a pessoa pode chamar o endereço diretamente. Para acesso a banco com $wpdb, nunca concatene entrada no SQL: use $wpdb->prepare com placeholders (%s texto, %d inteiro, %f decimal), que escapa corretamente. Prefira as APIs do WordPress (WP_Query, get_posts, update_option, $wpdb->insert) quando existirem, pois elas já tratam o escape.',
            `// Ilustrativo, não executado aqui: um manipulador seguro de formulário de administração
add_action('admin_post_salvar_meta', function () {
    check_admin_referer('salvar_meta');                       // nonce (CSRF)
    if (!current_user_can('edit_posts')) {                    // autorização
        wp_die('Sem permissão', '', ['response' => 403]);
    } 
    $id    = absint($_POST['post_id'] ?? 0);                  // sanitizar na entrada
    $texto = sanitize_text_field($_POST['texto'] ?? '');
    global $wpdb;
    $wpdb->query($wpdb->prepare(                              // consulta preparada
        "UPDATE {$wpdb->prefix}minha_tabela SET texto = %s WHERE post_id = %d",
        $texto, $id
    ));
});
// Na saída: echo esc_html($texto);`
          ),
          sl(
            'Hardening da instalação',
            'Boas práticas de endurecimento: manter núcleo, plugins e temas atualizados (com backup e teste em homologação antes de produção); senhas fortes e autenticação em dois fatores para administradores; limitar tentativas de login; desativar o editor de arquivos do painel (DISALLOW_FILE_EDIT em wp-config.php), para que um administrador invadido não grave código PHP pelo painel; permissões de arquivos mínimas, sem escrita onde não precisa; wp-config.php e backups fora do alcance da web; HTTPS em todo o site; display_errors desligado em produção; usuário do banco com os privilégios necessários, apenas; nada de contas "admin" óbvias; backups testados e guardados fora do servidor. Para vulnerabilidades web em profundidade, veja o curso de OWASP.'
          ),
          sl(
            'Nonce e escape em miniatura, executados',
            'Aqui está a ideia do nonce em PHP puro (conceito, escrito aqui, não é o código do WordPress): um HMAC de usuário + ação + janela de tempo, aceitando a janela atual e a anterior. Ele vale para a mesma ação e o mesmo usuário, e deixa de valer para outra ação, outro usuário ou depois de muito tempo. No fim, a dupla "sanitizar na entrada e escapar na saída" com equivalentes didáticos de sanitize_text_field e esc_html.',
            `<?php
declare(strict_types=1);

// Ideia do "nonce" do WordPress (conceito, escrito aqui; o real é wp_create_nonce/wp_verify_nonce):
// um valor ligado a usuário + ação + janela de tempo, assinado com um segredo do servidor.
function criarNonce(string $acao, int $usuarioId, int $agora, string $segredo, int $janela = 43200): string
{
    $tick = intdiv($agora, $janela);
    return substr(hash_hmac('sha256', "$tick|$usuarioId|$acao", $segredo), 0, 10);
}
function verificarNonce(string $nonce, string $acao, int $usuarioId, int $agora, string $segredo, int $janela = 43200): bool
{
    // aceita a janela atual e a anterior, como o WordPress faz com seus dois "ticks"
    foreach ([0, 1] as $atras) {
        $esperado = criarNonce($acao, $usuarioId, $agora - $atras * $janela, $segredo, $janela);
        if (hash_equals($esperado, $nonce)) { return true; }
    } 
    return false;
}

$segredo = '<SEGREDO>';
$n = criarNonce('excluir_post_5', 3, 1_000_000, $segredo);
echo "Nonce de 10 caracteres: " . strlen($n) . "\\n";
echo "Mesma ação e usuário: " . var_export(verificarNonce($n, 'excluir_post_5', 3, 1_000_100, $segredo), true) . "\\n";
echo "Outra ação: " . var_export(verificarNonce($n, 'excluir_post_6', 3, 1_000_100, $segredo), true) . "\\n";
echo "Outro usuário: " . var_export(verificarNonce($n, 'excluir_post_5', 4, 1_000_100, $segredo), true) . "\\n";
echo "Muito tempo depois: " . var_export(verificarNonce($n, 'excluir_post_5', 3, 1_000_000 + 3 * 43200, $segredo), true) . "\\n";

// Sanitizar na entrada, escapar na saída (equivalentes didáticos de sanitize_text_field / esc_html)
$entrada = "  <b>Maria</b>\\n  ";
$limpo = trim(strip_tags($entrada));
echo htmlspecialchars($limpo, ENT_QUOTES, 'UTF-8') . "\\n";

/* Saída (executado com o PHP instalado):
Nonce de 10 caracteres: 10
Mesma ação e usuário: true
Outra ação: false
Outro usuário: false
Muito tempo depois: false
Maria
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual é a origem mais comum de comprometimentos em sites WordPress?', 'a', [
          'Plugins e temas desatualizados, abandonados ou mal escritos, além de senhas fracas',
          'O núcleo do WordPress, que tem falhas de segurança graves em cada nova versão publicada pelos mantenedores',
          'O uso de HTTPS, que expõe o site a mais ataques de rede',
          'O número de posts publicados, que sobrecarrega o banco e abre brechas'
        ], 'Código de terceiros e credenciais fracas são os pontos mais explorados. O núcleo é muito revisado, HTTPS protege em vez de expor e quantidade de posts causa lentidão, não invasão.'),
        mcq('q2', 'Um formulário do painel altera dados do site. Qual verificação protege contra CSRF?', 'c', [
          'Um campo oculto com o valor "seguro=1" enviado pelo formulário',
          'Esconder o botão do formulário de quem não é administrador e do menu do painel',
          'Um nonce gerado para o usuário e a ação, verificado antes de processar o formulário',
          'Usar o método POST em vez de GET, o que impede qualquer ataque'
        ], 'O nonce prova que a requisição nasceu na página legítima. Campo fixo é forjável, esconder botão não impede a chamada direta e POST sozinho não impede CSRF (o navegador envia cookies também em POST).'),
        mcq('q3', 'O manipulador verifica o nonce, mas não chama current_user_can. Qual é o problema?', 'c', [
          'Nada: o nonce já confirma que a pessoa tem permissão para a ação, então basta ele',
          'O nonce expira imediatamente após ser gerado, e a ação falha',
          'Uma pessoa logada sem permissão pode executar a ação; nonce não prova autorização',
          'O WordPress impede o uso de nonces em formulários do painel'
        ], 'Nonce garante a origem do pedido; capability garante o direito de executar a ação, e as duas verificações são necessárias. O nonce não confere permissões, não expira na hora e é suportado no painel.'),
        fill('q4', 'Qual função do WordPress escapa um texto para ser impresso com segurança dentro de HTML?', `echo ___($titulo);`, ['esc_html'], 'esc_html converte caracteres especiais em entidades, evitando XSS ao imprimir texto no corpo da página. Para valores de atributos use esc_attr e, para endereços, esc_url.'),
        mcq('q5', 'Qual é a diferença entre sanitizar e escapar no WordPress?', 'b', [
          'Sanitizar e escapar são nomes diferentes para a mesma operação e podem ser usados no lugar um do outro',
          'Sanitizar limpa a entrada; escapar protege a saída conforme o contexto em que o dado será impresso',
          'Sanitizar é feito na saída e escapar é feito ao gravar no banco',
          'Sanitizar só vale para números, e escapar só vale para textos longos'
        ], 'São etapas complementares: sanitizar restringe o que entra e escapar adapta o que sai ao contexto (HTML, atributo, URL). Não são intercambiáveis nem se separam por tipo de dado.'),
        mcq('q6', 'Qual é a forma segura de montar uma consulta que usa o texto digitado pela pessoa com $wpdb?', 'c', [
          'Concatenar o texto na consulta depois de aplicar trim',
          'Usar addslashes no texto e concatenar no SQL',
          '$wpdb->prepare com placeholders como %s e %d',
          'Gravar o texto num arquivo e ler de volta antes de montar o SQL'
        ], 'prepare separa o SQL dos valores e escapa corretamente. Concatenar (mesmo com trim ou addslashes) deixa espaço para injeção e a viagem por arquivo não muda nada.'),
        mcq('q7', 'Para que serve definir DISALLOW_FILE_EDIT como true no wp-config.php?', 'a', [
          'Desativar o editor de arquivos do painel, para uma conta de admin invadida não gravar código por ele',
          'Impedir que os plugins sejam atualizados, para congelar as versões e evitar mudanças inesperadas',
          'Proibir uploads de imagens e outros arquivos pela biblioteca de mídia do painel',
          'Desativar o cache de páginas para evitar conteúdo desatualizado'
        ], 'A constante remove o editor de temas e plugins do painel, reduzindo o estrago de uma conta comprometida. Ela não bloqueia atualizações nem uploads e não tem relação com o cache.'),
        fill('q8', 'Qual função do WordPress verifica se o usuário atual tem uma permissão específica, como editar posts?', `if (!___('edit_posts')) {
    wp_die('Sem permissão', '', ['response' => 403]);
}`, ['current_user_can'], 'current_user_can(\'capability\') consulta as permissões do papel do usuário logado. Use-a antes de executar ações que mudam dados, e lembre que nonce não substitui essa verificação.'),
      ]
    },
    {
      id: 'phi-45-privacidade-e-lgpd-em-apis-php',
      title: 'Privacidade e LGPD em APIs PHP',
      goal: 'Projetar APIs que respeitam os direitos do titular, com minimização, retenção, pseudonimização, criptografia de campos, registro de consentimento e logs sem dados pessoais.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'LGPD em visão geral',
            'A LGPD (Lei 13.709/2018) é a lei brasileira de proteção de dados pessoais. Aqui ela aparece apenas em visão geral, como orientação de engenharia: ela NÃO substitui orientação jurídica, e a aplicação ao seu caso (bases legais, prazos, obrigações) deve ser definida com apoio jurídico e com o encarregado de dados da organização. Ideias centrais que viram requisitos técnicos: FINALIDADE (coletar para um propósito claro), NECESSIDADE ou MINIMIZAÇÃO (coletar e guardar só o indispensável), SEGURANÇA (proteger contra acessos indevidos), TRANSPARÊNCIA (a pessoa sabe o que se faz com seus dados) e a possibilidade de a pessoa exercer seus direitos. Dado pessoal é qualquer informação que identifique ou possa identificar uma pessoa (nome, e-mail, CPF, IP em certos contextos).'
          ),
          sl(
            'Direitos do titular em uma API',
            'O TITULAR é a pessoa a quem os dados se referem. A lei prevê direitos como confirmação de que há tratamento, acesso aos dados, correção, eliminação (em certas situações), portabilidade e informação sobre o uso. Em conceito, uma API pode oferecer endpoints para isso, sempre autenticados e restritos ao próprio titular: GET /me (ver os dados), PATCH /me (corrigir), GET /me/exportacao (entregar uma cópia em formato estruturado, como JSON) e DELETE /me ou um pedido de eliminação (apagar ou anonimizar, respeitando obrigações de guarda). Cuide da autorização (alguém não pode pedir os dados de outra pessoa) e da verificação de identidade em pedidos sensíveis. Os prazos e exceções são definidos pela lei e pela política da organização, com orientação jurídica.',
            `// Ilustrativo, não executado aqui: rotas dos direitos do titular
// GET    /api/me             -> dados do próprio usuário autenticado
// PATCH  /api/me             -> correção de dados (somente campos permitidos)
// GET    /api/me/exportacao  -> cópia dos dados em JSON, para portabilidade
// DELETE /api/me             -> solicitação de eliminação (apaga ou anonimiza)
// Em todas: o id vem do token/sessão, nunca de um parâmetro da URL`
          ),
          sl(
            'Retenção, eliminação e anonimização',
            'Dado guardado para sempre é risco para sempre. Defina uma POLÍTICA DE RETENÇÃO para cada tipo de dado (logs de acesso, pedidos cancelados, tentativas de login): por quanto tempo e por quê. Implemente a eliminação como rotina automática (um job agendado, idempotente) que apaga ou ANONIMIZA o que passou do prazo. Anonimizar é remover a ligação com a pessoa de forma que não seja possível reidentificá-la; o dado resultante deixa de ser pessoal e pode servir a estatísticas. Algumas informações precisam ser guardadas por obrigação legal (fiscal, por exemplo), e nesses casos o prazo é definido pela exigência, com apoio jurídico. Lembre-se dos backups e das réplicas: a eliminação precisa considerá-los.'
          ),
          sl(
            'Pseudonimização e criptografia de campos',
            'PSEUDONIMIZAR é substituir um identificador por outro valor que só pode ser ligado de volta à pessoa com uma informação adicional guardada à parte. Um jeito prático: HMAC do identificador (por exemplo, o e-mail normalizado em minúsculas) com um segredo guardado fora do banco: o valor é estável (permite agrupar e contar por usuário) e não revela o e-mail. Para campos que precisam ser lidos de volta e são sensíveis, use CRIPTOGRAFIA DE CAMPO (AES-256-GCM da lição anterior), com chaves fora do banco. Para buscar por um campo cifrado, guarde também um HMAC dele (índice cego) e procure por ele. Importante: dado pseudonimizado ainda é dado pessoal; só o anonimizado deixa de ser.'
          ),
          sl(
            'Consentimento e logs sem dados pessoais',
            'Quando o tratamento se baseia em consentimento, registre: quem (um identificador, não mais dados que o necessário), para qual FINALIDADE, qual VERSÃO do texto apresentado, quando e como foi dado e, se houver, quando foi REVOGADO. Revogar deve ser tão fácil quanto consentir, e o histórico é preservado como novos registros (o estado atual vem do mais recente). Nos logs, prefira ids e pseudônimos a e-mails e nomes, aplique redaction (lição de logs), mascare quando precisar de alguma pista (u***@example.com) e defina retenção também para os logs. Dados reais nunca devem ir para ambientes de teste: use dados fictícios.'
          ),
          sl(
            'Pseudônimo, retenção e consentimento, executados',
            'O código implementa um pseudônimo por HMAC (estável e dependente do segredo), mascara um e-mail, executa uma rotina de retenção num SQLite em memória com tempo simulado (apaga registros mais antigos que o prazo, que aqui é só ilustrativo, pois quem o define é a política da organização) e registra o consentimento e sua revogação como registros novos. Todos os dados são fictícios.',
            `<?php
declare(strict_types=1);

// 1) Pseudonimização: identificador estável sem expor o dado (HMAC com segredo guardado à parte)
function pseudonimo(string $identificador, string $segredo): string
{
    return substr(hash_hmac('sha256', mb_strtolower(trim($identificador)), $segredo), 0, 16);
}
$segredo = '<SEGREDO-PSEUDONIMIZACAO>';
echo pseudonimo('Usuario@Example.com ', $segredo) === pseudonimo('usuario@example.com', $segredo)
    ? "Mesmo e-mail (normalizado) gera o mesmo pseudônimo\\n" : "diferente\\n";
echo pseudonimo('usuario@example.com', $segredo) === pseudonimo('outro@example.com', $segredo)
    ? "mesmo\\n" : "E-mails diferentes geram pseudônimos diferentes\\n";
echo pseudonimo('usuario@example.com', 'outro-segredo') === pseudonimo('usuario@example.com', $segredo)
    ? "mesmo\\n" : "Sem o segredo não dá para recalcular\\n";

// 2) Mascarar para exibição/log
function mascararEmail(string $email): string
{
    [$local, $dominio] = explode('@', $email, 2);
    return mb_substr($local, 0, 1) . '***@' . $dominio;
}
echo mascararEmail('usuario@example.com') . "\\n";

// 3) Retenção: apagar o que passou do prazo definido pela política (tempo simulado)
$pdo = new PDO('sqlite::memory:', options: [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->exec('CREATE TABLE acessos (id INTEGER PRIMARY KEY, titular TEXT, criado_em INTEGER)');
$ins = $pdo->prepare('INSERT INTO acessos (titular, criado_em) VALUES (?, ?)');
foreach ([100, 200, 900, 950] as $t) { $ins->execute([pseudonimo("u$t@example.com", $segredo), $t]); }
$agora = 1000;
$retencaoSegundos = 300;   // valor ilustrativo: quem define é a política da organização
$del = $pdo->prepare('DELETE FROM acessos WHERE criado_em < ?');
$del->execute([$agora - $retencaoSegundos]);
echo "Registros removidos: " . $del->rowCount() . "\\n";
echo "Registros restantes: " . $pdo->query('SELECT COUNT(*) FROM acessos')->fetchColumn() . "\\n";

// 4) Registro de consentimento: o quê, quando, qual versão do texto (sem guardar dado a mais)
$pdo->exec('CREATE TABLE consentimentos (titular TEXT, finalidade TEXT, versao_texto TEXT, concedido INTEGER, em INTEGER)');
$pdo->prepare('INSERT INTO consentimentos VALUES (?, ?, ?, ?, ?)')
    ->execute([pseudonimo('usuario@example.com', $segredo), 'newsletter', 'v2', 1, 1000]);
$pdo->prepare('INSERT INTO consentimentos VALUES (?, ?, ?, ?, ?)')
    ->execute([pseudonimo('usuario@example.com', $segredo), 'newsletter', 'v2', 0, 1500]); // revogação vira novo registro
$ultimo = $pdo->query('SELECT concedido FROM consentimentos ORDER BY em DESC LIMIT 1')->fetchColumn();
echo "Consentimento atual para newsletter: " . ($ultimo ? 'ativo' : 'revogado') . "\\n";

/* Saída (executado com o PHP instalado):
Mesmo e-mail (normalizado) gera o mesmo pseudônimo
E-mails diferentes geram pseudônimos diferentes
Sem o segredo não dá para recalcular
u***@example.com
Registros removidos: 2
Registros restantes: 2
Consentimento atual para newsletter: revogado
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual afirmação sobre a LGPD, como tratada na lição, está correta?', 'c', [
          'Ela se resume a ter uma política de privacidade publicada no site e um aviso de cookies',
          'Ela só se aplica a dados sensíveis, como saúde e biometria',
          'Ela orienta decisões técnicas, mas não substitui orientação jurídica sobre o seu caso',
          'Basta criptografar o banco para a aplicação ficar em conformidade'
        ], 'A LGPD traz princípios que viram requisitos técnicos, mas a aplicação concreta exige apoio jurídico. Uma política publicada não basta, ela abrange dados pessoais em geral e a criptografia é apenas uma das medidas de segurança.'),
        mcq('q2', 'Um endpoint GET /api/me/exportacao entrega uma cópia dos dados da pessoa. Qual cuidado de segurança é essencial?', 'd', [
          'Aceitar um parâmetro ?usuario= para que o suporte consulte qualquer pessoa pelo mesmo endpoint',
          'Gerar o arquivo em uma pasta pública, com nome previsível, para facilitar o download',
          'Enviar a exportação por e-mail em texto puro, sem verificar quem pediu',
          'Identificar o titular pelo token ou sessão, e não por um id vindo da URL'
        ], 'A identidade do titular deve vir da autenticação; parâmetros de URL permitiriam ler dados de terceiros. Pasta pública com nome previsível e envio sem verificação também expõem dados pessoais.'),
        mcq('q3', 'Qual é a diferença entre dado pseudonimizado e dado anonimizado?', 'c', [
          'O pseudonimizado é cifrado com AES; o anonimizado é codificado em base64, o que o torna ilegível',
          'Os dois significam a mesma coisa e podem ser usados em qualquer contexto do projeto',
          'O pseudonimizado ainda pode ser ligado à pessoa com informação adicional; o anonimizado não',
          'O pseudonimizado deixa de ser dado pessoal; o anonimizado continua sendo, pois mantém o vínculo com a pessoa'
        ], 'Pseudonimização mantém a possibilidade de reidentificar com informação adicional, então continua sendo dado pessoal; anonimização remove essa possibilidade. Não se definem por cifragem ou base64, e as duas não são sinônimas.'),
        fill('q4', 'Qual função calcula um identificador pseudonimizado estável usando um segredo guardado fora do banco?', `$pseudonimo = ___('sha256', mb_strtolower(trim($email)), $segredo);`, ['hash_hmac'], 'hash_hmac produz um valor que só pode ser recalculado por quem tem o segredo, ao contrário de um hash simples, que qualquer um pode testar com e-mails conhecidos.'),
        mcq('q5', 'Um job apaga acessos mais antigos que o prazo da política de retenção. O que ele precisa ser, além de agendado?', 'a', [
          'Idempotente, para que repetir a execução não cause efeitos indesejados',
          'Executado só por um administrador, a cada vez, de forma manual',
          'Escrito para apagar também os registros recentes, por segurança dos dados',
          'Isento de logs, para que não sobrem registros da própria eliminação'
        ], 'Rotinas agendadas podem rodar mais de uma vez; idempotência garante o mesmo resultado. Rodar manualmente derrota a automação, apagar recentes viola a política e o registro da execução (sem dados pessoais) é útil para comprovar a rotina.'),
        mcq('q6', 'Como registrar a revogação de um consentimento dado antes?', 'a', [
          'Acrescentar um novo registro de revogação, mantendo o histórico, e usar o mais recente como estado atual',
          'Apagar o registro original, para que não pareça que a pessoa consentiu',
          'Alterar a data do consentimento para a data da revogação',
          'Ignorar a revogação até o próximo envio, e só então atualizar o registro'
        ], 'O histórico de eventos comprova o que ocorreu, e o estado atual vem do registro mais recente. Apagar ou adulterar datas destrói a comprovação, e adiar a revogação desrespeita a decisão da pessoa.'),
        mcq('q7', 'Qual prática para os logs da API está alinhada à minimização?', 'd', [
          'Registrar o corpo completo de cada requisição, para facilitar investigações futuras',
          'Guardar os logs sem prazo, pois podem ser úteis um dia',
          'Enviar os logs por e-mail à equipe, para a equipe acompanhar',
          'Registrar ids e pseudônimos, com redaction de campos sensíveis e prazo de retenção'
        ], 'Menos dados e menos tempo reduzem o risco. Registrar corpos completos, guardar sem prazo e espalhar logs por e-mail aumentam a exposição de dados pessoais.'),
        fill('q8', 'Qual método do PDOStatement executa a consulta preparada enviando o limite de tempo como parâmetro?', `$del = $pdo->prepare('DELETE FROM acessos WHERE criado_em < ?');
$del->___([$limite]);`, ['execute'], 'execute envia os valores da consulta preparada separadamente do SQL, evitando injeção. Depois dele, rowCount informa quantos registros foram removidos.'),
      ]
    },
    {
      id: 'phi-46-internacionalizacao-e-formatacao',
      title: 'Internacionalização e formatação',
      goal: 'Tratar idioma, números, dinheiro, datas, fusos e Unicode corretamente, usando mbstring, gettext e intl quando disponíveis.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Locale, i18n e l10n',
            'INTERNACIONALIZAÇÃO (i18n) é preparar o software para vários idiomas e regiões sem mudar o código; LOCALIZAÇÃO (l10n) é adaptar para um deles. LOCALE é o par idioma + região que define convenções: pt_BR (português do Brasil) escreve 1.234,56 e 01/07/2025; en_US escreve 1,234.56 e 7/1/2025. Regra de base: todo o texto da aplicação em UTF-8 (arquivos, banco, cabeçalho Content-Type, conexão do PDO), para acomodar qualquer idioma. Os textos da interface não ficam espalhados no código: vão para catálogos de tradução, e o código pede por uma chave.'
          ),
          sl(
            'gettext, intl e frameworks',
            'Para traduzir textos, o PHP tem a extensão gettext (a função _() ou gettext(), com arquivos .po editáveis e .mo compilados) e os frameworks têm camadas próprias (Symfony Translation; Laravel com __()), que também tratam plurais ("1 item", "2 itens") e variáveis nas frases. A extensão intl (ICU) oferece NumberFormatter (números e moedas por locale), IntlDateFormatter (datas por locale) e Collator (ordenação por idioma). A intl é uma extensão opcional: confira com class_exists(\'NumberFormatter\') se ela existe no servidor. Neste ambiente ela NÃO está instalada (o código executado abaixo mostra isso), então o uso de NumberFormatter é ilustrativo e o exemplo trata a formatação manualmente.',
            `// Ilustrativo, não executado aqui (requer a extensão intl)
$fmt = new NumberFormatter('pt_BR', NumberFormatter::CURRENCY);
echo $fmt->formatCurrency(1234.56, 'BRL');   // R$ 1.234,56

$datas = new IntlDateFormatter('pt_BR', IntlDateFormatter::MEDIUM, IntlDateFormatter::NONE);
echo $datas->format(new DateTimeImmutable('2025-07-01'));`
          ),
          sl(
            'Dinheiro em inteiros',
            'Números de ponto flutuante não representam exatamente a maioria das frações decimais: em PHP, 0.1 + 0.2 === 0.3 é falso. Por isso, para dinheiro, guarde o valor como INTEIRO na menor unidade (centavos: R$ 12,34 = 1234) e a MOEDA como um código separado (BRL, USD, seguindo a ISO 4217). Somas e comparações ficam exatas, e a formatação com vírgula e símbolo acontece só na borda, na hora de exibir. Para cálculos com casas decimais que não cabem em inteiros (taxas, câmbio), use a extensão BCMath (strings com precisão arbitrária) e defina a regra de arredondamento por escrito. Erro comum: guardar preço em float ou em texto formatado ("R$ 12,34").'
          ),
          sl(
            'Fusos e datas',
            'Já vimos a regra: guarde e processe instantes em UTC e converta para o fuso da pessoa só na exibição, com DateTimeImmutable e DateTimeZone (ex.: America/Sao_Paulo, Europe/Lisbon), usando os nomes de fuso (identificadores IANA), e não abreviações ambíguas. Há dois tipos de data diferentes: um INSTANTE (o momento exato em que algo aconteceu, vai em UTC) e uma DATA DE CALENDÁRIO sem hora (uma data de nascimento, um vencimento), que não deve ser convertida de fuso, pois "1º de julho" não muda. Formate para a pessoa com o locale dela (dia/mês/ano ou mês/dia/ano) e, na API, devolva um formato padronizado e sem ambiguidade, como ISO 8601 (2025-07-01T15:00:00Z).'
          ),
          sl(
            'Unicode: mbstring e ordenação',
            'Em UTF-8, um caractere pode ter vários bytes ("ç" e "ã" têm 2). As funções clássicas (strlen, substr, strtoupper, str_pad) trabalham com BYTES e podem cortar um caractere no meio ou não converter acentos; as funções mb_ (mbstring) trabalham com CARACTERES: mb_strlen, mb_substr, mb_strtoupper, mb_str_pad (apenas em versões recentes do PHP; confira a documentação), mb_strtolower. Ordenar com sort() compara bytes, e por isso "Álvaro" vai para depois de "Zeca" e letras maiúsculas vêm antes de minúsculas. Para ordenar por idioma o correto é o Collator da intl; sem ela, uma alternativa limitada é ordenar por uma chave normalizada (minúsculas, sem acento). Valide o tamanho de campos em caracteres (mb_strlen), não em bytes.'
          ),
          sl(
            'Formatação e Unicode, executados',
            'O código mostra que a extensão intl não existe aqui, formata dinheiro a partir de centavos, demonstra por que se usa inteiro (0.1 + 0.2 !== 0.3), compara strlen e mb_strlen em "ação", mostra o resultado de strtoupper (que não converte os caracteres acentuados) contra mb_strtoupper, ordena nomes por bytes e por chave normalizada, aplica uma tradução simples por catálogo e converte o mesmo instante para três fusos.',
            `<?php
declare(strict_types=1);

echo "Extensão intl (NumberFormatter) nesta CLI: " . (class_exists('NumberFormatter') ? 'sim' : 'não') . "\\n";

// Dinheiro: inteiro em centavos; formatar só na borda
$totalCentavos = 123456;
echo "R$ " . number_format($totalCentavos / 100, 2, ',', '.') . "\\n";
echo "0.1 + 0.2 === 0.3 ? " . (0.1 + 0.2 === 0.3 ? 'sim' : 'não') . "\\n";
echo "10 + 20 centavos === 30 ? " . (10 + 20 === 30 ? 'sim' : 'não') . "\\n";

// Unicode: strlen conta bytes; mb_strlen conta caracteres
$palavra = 'ação';
echo "strlen: " . strlen($palavra) . ", mb_strlen: " . mb_strlen($palavra, 'UTF-8') . "\\n";
echo "strtoupper: " . strtoupper($palavra) . " | mb_strtoupper: " . mb_strtoupper($palavra, 'UTF-8') . "\\n";
echo "substr(,0,2): " . bin2hex(substr($palavra, 0, 2)) . " | mb_substr(,0,2): " . mb_substr($palavra, 0, 2, 'UTF-8') . "\\n";

// Ordenação: sort() compara bytes; para pt-BR sem intl, normalize a chave de ordenação
$nomes = ['Zeca', 'Álvaro', 'Ana', 'bruno'];
$porBytes = $nomes; sort($porBytes);
echo "Por bytes: " . implode(', ', $porBytes) . "\\n";
$semAcento = fn(string $s) => mb_strtolower(strtr($s, ['Á' => 'A', 'á' => 'a']));
$porChave = $nomes; usort($porChave, fn($a, $b) => $semAcento($a) <=> $semAcento($b));
echo "Por chave normalizada: " . implode(', ', $porChave) . "\\n";

// Tradução simples por dicionário (gettext faz isso de forma padronizada)
$catalogo = ['pt_BR' => ['ola' => 'Olá, {nome}!'], 'en' => ['ola' => 'Hello, {nome}!']];
foreach (['pt_BR', 'en'] as $loc) {
    echo strtr($catalogo[$loc]['ola'], ['{nome}' => 'Ana']) . "\\n";
}

// Fusos
$evento = new DateTimeImmutable('2025-07-01 15:00:00', new DateTimeZone('UTC'));
foreach (['UTC', 'America/Sao_Paulo', 'Europe/Lisbon'] as $tz) {
    echo str_pad($tz, 18) . $evento->setTimezone(new DateTimeZone($tz))->format('d/m/Y H:i') . "\\n";
}

/* Saída (executado com o PHP instalado; sem a extensão intl):
Extensão intl (NumberFormatter) nesta CLI: não
R$ 1.234,56
0.1 + 0.2 === 0.3 ? não
10 + 20 centavos === 30 ? sim
strlen: 6, mb_strlen: 4
strtoupper: AçãO | mb_strtoupper: AÇÃO
substr(,0,2): 61c3 | mb_substr(,0,2): aç
Por bytes: Ana, Zeca, bruno, Álvaro
Por chave normalizada: Álvaro, Ana, bruno, Zeca
Olá, Ana!
Hello, Ana!
UTC               01/07/2025 15:00
America/Sao_Paulo 01/07/2025 12:00
Europe/Lisbon     01/07/2025 16:00
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Para guardar o preço R$ 19,90 de um produto, qual é a abordagem mais segura?', 'b', [
          'Número de ponto flutuante 19.9, que simplifica cálculos com porcentagem',
          'Inteiro em centavos (1990) com a moeda (BRL) em outra coluna',
          'Texto formatado "R$ 19,90", para exibir sem conversão',
          'Dois campos de texto, um com "19" e outro com "90", sem tipo numérico'
        ], 'Inteiros são exatos e a formatação fica só na exibição. Float introduz erros de representação, texto formatado dificulta somas e comparações e dividir em dois textos complica qualquer cálculo.'),
        mcq('q2', 'Em UTF-8, strlen(\'ação\') devolve 6 e mb_strlen(\'ação\', \'UTF-8\') devolve 4. Por quê?', 'd', [
          'strlen só conta letras sem acento e mb_strlen conta também as acentuadas e os símbolos',
          'strlen conta palavras e mb_strlen conta letras de cada palavra',
          'O PHP calcula o tamanho de forma aleatória quando há acentos na string',
          'strlen conta bytes e mb_strlen conta caracteres; "ç" e "ã" têm 2 bytes'
        ], 'A diferença vem de bytes versus caracteres em UTF-8. strlen não distingue acentos nem palavras e o resultado é determinístico.'),
        mcq('q3', 'Uma tela mostra a mesma data para pessoas em fusos diferentes e a data de vencimento de um boleto muda de dia para quem está em Lisboa. Qual é a causa mais provável?', 'b', [
          'O locale pt_BR não suporta datas no formato ano-mês-dia',
          'A data de calendário foi tratada como instante e convertida de fuso',
          'O banco de dados guarda as datas em texto, o que impede a conversão',
          'O mbstring está desativado, então o PHP troca o dia ao exibir o texto'
        ], 'Datas de calendário (sem hora) não devem passar por conversão de fuso; tratá-las como instantes desloca o dia. O formato, o tipo de coluna e o mbstring não têm relação com esse deslocamento.'),
        fill('q4', 'Qual função mbstring converte uma string UTF-8 para maiúsculas, tratando corretamente caracteres acentuados?', `echo ___('ação', 'UTF-8');   // AÇÃO`, ['mb_strtoupper'], 'mb_strtoupper trabalha com caracteres e codificação. Já strtoupper, no PHP 8, só converte letras ASCII, deixando "ç" e "ã" como estão (o executado mostra "AçãO").'),
        mcq('q5', 'Por que sort() colocou "bruno" depois de "Zeca" e "Álvaro" no fim da lista?', 'a', [
          'sort() compara bytes: maiúsculas vêm antes de minúsculas e acentuadas depois do ASCII',
          'sort() ordena pelo número de letras de cada nome, e não pelo alfabeto da língua do texto',
          'sort() foi desenhado para listas em inglês e falha para qualquer outro idioma',
          'sort() usa o fuso horário do servidor para decidir a ordem dos textos'
        ], 'A comparação é por valor de byte, por isso a ordem não segue o alfabeto da língua. Não se baseia no tamanho dos nomes, e o fuso não influencia ordenação de texto. Para ordenar por idioma use Collator (intl) ou uma chave normalizada.'),
        mcq('q6', 'Por que 0.1 + 0.2 === 0.3 é falso em PHP?', 'b', [
          'O operador + converte os números em texto antes de somar e depois os converte de volta',
          'Frações como 0.1 e 0.2 não têm representação exata em ponto flutuante binário',
          'O PHP arredonda para cima ao somar decimais, o que desloca o resultado',
          'A comparação === compara só o tipo e ignora o valor numérico'
        ], 'Float binário aproxima frações decimais, e a soma pode diferir por uma ínfima fração. O + não converte em texto, o PHP não arredonda dessa forma e === compara valor e tipo.'),
        mcq('q7', 'A extensão intl não está instalada no servidor. Qual atitude é adequada ao usar NumberFormatter?', 'a', [
          'Verificar com class_exists e ter alternativa, ou instalar a extensão no ambiente',
          'Chamar a classe mesmo assim, pois o PHP carrega a extensão sob demanda quando a classe é usada',
          'Substituir os valores monetários por texto, evitando formatadores',
          'Ignorar o erro, que só acontece em desenvolvimento'
        ], 'Extensão opcional precisa ser verificada ou instalada; usar a classe sem checar causa erro fatal (Class not found). O PHP não carrega extensões sob demanda, texto no lugar de números gera outros problemas e o erro ocorreria também em produção.'),
        fill('q8', 'Qual formato de data padronizado, sem ambiguidade de fuso, é recomendado para trocar instantes em APIs (por exemplo, 2025-07-01T15:00:00Z)?', `$instante->format(DateTimeInterface::___);   // 2025-07-01T15:00:00+00:00`, ['ATOM', 'ISO8601', 'RFC3339'], 'ATOM (equivalente a RFC 3339, perfil do ISO 8601) gera data, hora e deslocamento de fuso em formato padronizado e legível por máquinas e pessoas.'),
      ]
    },
    {
      id: 'phi-47-tempo-real-e-processos-longos-no-php',
      title: 'Tempo real e processos longos no PHP',
      goal: 'Comparar o modelo de requisição curta com processos persistentes, conhecer SSE, WebSocket e as bibliotecas do ecossistema e cuidar de memória e estado em processos longos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Requisição curta x processo persistente',
            'No modelo clássico do PHP (FPM), cada requisição nasce, executa e morre: o estado da memória é descartado ao final, e cada worker atende uma requisição por vez. Esse modelo é simples e seguro (um erro numa requisição não contamina a próxima), mas não serve bem para TEMPO REAL: notificações instantâneas, chat e painéis ao vivo exigem que o servidor ENVIE dados quando algo acontece, mantendo conexões abertas por minutos ou horas. Conexões longas num pool de workers do FPM ocupariam os workers (cada conexão aberta bloqueia um worker) e o pool se esgotaria rápido.'
          ),
          sl(
            'Opções para atualizações em tempo real',
            'Do mais simples ao mais complexo: POLLING (o cliente pergunta a cada poucos segundos: simples, mas gera tráfego inútil e atraso); LONG POLLING (o servidor segura a pergunta até ter novidade); SSE (Server-Sent Events: uma conexão HTTP em que o servidor envia eventos ao navegador em texto, usada com a API EventSource; só do servidor para o cliente, reconecta sozinha); e WEBSOCKET (conexão bidirecional contínua, para chat e jogos). Para muitas aplicações, SSE ou polling moderado bastam. A escolha depende de quem fala (só o servidor ou os dois), da escala e da infraestrutura disponível.'
          ),
          sl(
            'PHP com processos persistentes',
            'Para manter conexões, o PHP roda como um PROCESSO PERSISTENTE com um laço de eventos (event loop), que atende muitas conexões num só processo sem bloquear. Opções do ecossistema, citadas só por nome (ilustrativo, não executado aqui: exigem Composer ou extensões): ReactPHP (laço de eventos e rede assíncrona), Swoole (extensão com servidor assíncrono), Ratchet (WebSocket sobre ReactPHP) e servidores de aplicação como RoadRunner e FrankenPHP, que mantêm a aplicação carregada em workers. Outra via comum é deixar o tempo real para um serviço especializado (Mercure ou serviços de terceiros, por nome) e o PHP só publica os eventos nele, mantendo a aplicação no modelo curto.'
          ),
          sl(
            'SSE na prática',
            'O formato SSE é texto simples: cada evento é um bloco de linhas "campo: valor" terminado por uma LINHA EM BRANCO: id, event (o nome do evento), data (o conteúdo, geralmente JSON) e retry (tempo de reconexão). A resposta tem Content-Type: text/event-stream e Cache-Control: no-cache, e o script precisa descarregar a saída a cada evento (flush) para que ele chegue ao navegador. Quando a conexão cai, o navegador reconecta enviando o cabeçalho Last-Event-ID, para o servidor retomar do ponto certo. Segurança: autentique a conexão como qualquer requisição, não envie dados pessoais a quem não tem direito e limite o número de conexões por pessoa. Num pool FPM, cada conexão SSE aberta ocupa um worker: dimensione ou use um servidor persistente.',
            `// Ilustrativo, não executado aqui (um endpoint SSE simples)
header('Content-Type: text/event-stream');
header('Cache-Control: no-cache');
foreach (novosEventos($_SERVER['HTTP_LAST_EVENT_ID'] ?? null) as $e) {
    echo "id: {$e['id']}\\nevent: pedido\\ndata: " . json_encode($e['dados']) . "\\n\\n";
    @ob_flush(); flush();
}`
          ),
          sl(
            'Memória e estado em processos longos',
            'Em um processo que não termina, problemas que o FPM escondia aparecem. VAZAMENTOS de memória: arrays estáticos, caches em memória, listeners e logs acumulados crescem sem limite; use estruturas com limite (buffer circular, cache com tamanho máximo), libere o que não usa (unset) e reinicie o processo periodicamente (por número de eventos ou limite de memória) com um supervisor. ESTADO GLOBAL: propriedades estáticas e singletons mantêm valores entre "requisições", e o dado de um usuário pode vazar para o próximo; garanta que todo o estado por requisição seja recriado. CONEXÕES: o banco fecha conexões ociosas, então valide e reconecte. SINAIS: trate SIGTERM para encerrar com graça, terminando o trabalho em andamento antes de sair. E observe memória e conexões com métricas.'
          ),
          sl(
            'SSE e vazamento, executados',
            'O gerador produz eventos no formato SSE (você vê as linhas e a linha em branco que separa cada evento). Em seguida, dois buffers recebem 10000 itens: um cresce sem limite e outro descarta o mais antigo ao passar de 100 (o limite impede o vazamento). Por fim, uma propriedade estática mostra o estado persistindo entre duas "requisições": em um processo longo ele acumula; no FPM clássico recomeçaria do zero.',
            `<?php
declare(strict_types=1);

// SSE: o servidor envia eventos no formato "campo: valor\\n\\n" por uma conexão que fica aberta.
function eventos(int $quantidade): Generator
{
    for ($id = 1; $id <= $quantidade; $id++) {
        yield "id: $id\\nevent: tick\\ndata: " . json_encode(['contador' => $id]) . "\\n\\n";
        // num servidor real: flush() e sleep/espera assíncrona entre eventos
    } 
}
foreach (eventos(3) as $evento) {
    echo $evento;
}

// Vazamento em processo longo: cresce sem limite x buffer limitado
$semLimite = [];
$limitado = [];
for ($i = 0; $i < 10000; $i++) {
    $semLimite[] = "evento $i";
    $limitado[] = "evento $i";
    if (count($limitado) > 100) { array_shift($limitado); }   // descarta o mais antigo
}
echo "Sem limite: " . count($semLimite) . " itens | Limitado: " . count($limitado) . " itens\\n";

// Estado estático entre "requisições" de um worker persistente
final class Contador { public static int $total = 0; }
function tratar(): int { return ++Contador::$total; }
echo "1a requisição vê " . tratar() . ", 2a requisição vê " . tratar() . " (no FPM clássico seria 1 e 1)\\n";

/* Saída (executado com o PHP instalado):
id: 1
event: tick
data: {"contador":1}

id: 2
event: tick
data: {"contador":2}

id: 3
event: tick
data: {"contador":3}

Sem limite: 10000 itens | Limitado: 100 itens
1a requisição vê 1, 2a requisição vê 2 (no FPM clássico seria 1 e 1)
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Por que conexões abertas por muito tempo (como SSE) são um problema no modelo clássico PHP-FPM?', 'd', [
          'O PHP-FPM não consegue enviar texto, só arquivos binários',
          'O navegador fecha a conexão SSE em poucos segundos, qualquer que seja o servidor',
          'O OPcache impede que scripts rodem por mais de um segundo',
          'Cada conexão aberta ocupa um worker, e o pool pode se esgotar rapidamente'
        ], 'No FPM, um worker atende uma requisição do início ao fim; conexões longas o mantêm preso. O FPM envia texto normalmente, o navegador mantém SSE aberto e reconecta, e o OPcache não limita tempo de execução.'),
        mcq('q2', 'Um painel só precisa receber atualizações do servidor, sem enviar dados de volta. Qual opção é a mais simples e adequada?', 'b', [
          'WebSocket, que é obrigatório para qualquer atualização ao vivo, mesmo as de mão única',
          'SSE, uma conexão HTTP em que o servidor envia eventos ao navegador',
          'Reiniciar a página inteira a cada segundo com um meta refresh',
          'Gravar os dados em um cookie e esperar que o navegador os leia'
        ], 'SSE atende o fluxo unidirecional com pouca complexidade e reconexão automática. WebSocket é bidirecional e mais complexo do que o necessário, recarregar a página é ineficiente e cookies não servem de canal de eventos.'),
        mcq('q3', 'Qual é a função do cabeçalho Last-Event-ID em SSE?', 'd', [
          'O servidor informa ao navegador quantos eventos faltam para o fim da transmissão atual',
          'Ele identifica o usuário, dispensando a autenticação da conexão',
          'Ele faz o navegador guardar os eventos em cache por tempo indeterminado',
          'O navegador informa o último evento recebido ao reconectar, para o servidor retomar'
        ], 'Last-Event-ID permite a retomada sem perder eventos após uma queda. Não informa o total, não substitui autenticação e não define cache de eventos.'),
        fill('q4', 'Qual é o valor do cabeçalho Content-Type de uma resposta SSE?', `header('Content-Type: ___');`, ['text/event-stream'], 'text/event-stream avisa ao navegador que a resposta é um fluxo de eventos, que ele entrega ao EventSource à medida que chega, sem esperar o fim da resposta.'),
        mcq('q5', 'Um worker persistente atende pedidos de vários usuários e guarda o usuário atual em uma propriedade estática. O que pode dar errado?', 'b', [
          'A propriedade estática é apagada automaticamente após cada função terminar',
          'O dado de um usuário pode ser visto pelo pedido seguinte, de outra pessoa',
          'O PHP recusa executar o processo, pois propriedades estáticas são proibidas',
          'O OPcache duplica a propriedade em cada pedido, aumentando a memória'
        ], 'Em processos longos o estado estático sobrevive entre pedidos, podendo vazar dados entre usuários; é preciso recriar o estado por requisição. Propriedades estáticas não são apagadas após funções, são permitidas e o OPcache não as duplica.'),
        mcq('q6', 'Um serviço persistente em PHP usa um array estático para guardar eventos recentes e cresce a cada hora. Qual correção ataca a causa?', 'a', [
          'Usar um buffer de tamanho máximo, descartando os eventos antigos',
          'Aumentar o memory_limit para o dobro a cada vez que o processo falhar',
          'Desativar o log de erros para o processo gastar menos memória',
          'Trocar o array por uma string para ocupar menos espaço'
        ], 'Um limite no tamanho elimina o crescimento ilimitado. Aumentar memory_limit só adia a falha, desativar logs não resolve e uma string acumulando eventos cresce da mesma forma.'),
        mcq('q7', 'Qual é o papel de um supervisor (como Supervisor ou systemd) em um worker PHP de longa duração?', 'a', [
          'Reiniciar o processo quando ele cair ou for reciclado, e coletar seus logs',
          'Aumentar a velocidade de execução do código PHP pela compilação JIT, sem alterar o consumo de memória',
          'Trocar o worker por uma requisição curta a cada evento recebido',
          'Criptografar as mensagens trocadas com o navegador'
        ], 'Supervisor garante que o processo esteja de pé, inclusive após reciclagens por memória. Não acelera o código, não muda o modelo de execução e a criptografia de transporte é feita por TLS.'),
        fill('q8', 'Qual função faz o PHP enviar ao cliente o que já está no buffer de saída, necessária a cada evento SSE?', `echo "data: 1\\n\\n";
___();   // descarrega a saída para o cliente agora`, ['flush'], 'flush() pede ao PHP e ao servidor que entreguem a saída ao cliente imediatamente. Em muitos setups é preciso chamar também ob_flush() ou desativar buffers do servidor, caso contrário os eventos só chegam em lote.'),
      ]
    },
    {
      id: 'phi-48-atualizando-versoes-do-php-e-migrando',
      title: 'Atualizando versões do PHP e migrando',
      goal: 'Planejar atualizações de versão do PHP, ler depreciações e notas de versão, usar ferramentas de apoio e testes de compatibilidade e lidar com código legado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Ciclo de suporte das versões',
            'Cada versão do PHP passa por fases: um período de SUPORTE ATIVO (correção de defeitos e de segurança), depois um período em que recebe só CORREÇÕES DE SEGURANÇA e, por fim, o FIM DE VIDA: nenhuma correção, nem de segurança. Rodar uma versão sem suporte significa que falhas descobertas ficam sem correção, o que é um risco real e um problema de conformidade em ambientes que tratam dados pessoais. Os períodos exatos de cada versão ficam na página oficial do php.net, e mudam: consulte-a em vez de decorar datas. Plano saudável: acompanhar o calendário e atualizar com folga, sem esperar o fim de vida chegar.'
          ),
          sl(
            'Depreciações e notas de versão',
            'Antes de remover um recurso, o PHP o marca como DEPRECIADO: ele ainda funciona, mas emite um aviso E_DEPRECATED dizendo que será removido. Esse aviso é seu aliado: em desenvolvimento e testes, use error_reporting(E_ALL) e leia os avisos, para corrigir com calma. A cada versão há um guia de migração oficial (nas notas de versão, em "Migrating from ..." na documentação do php.net) listando mudanças que quebram compatibilidade, recursos novos, depreciações e funções removidas. Exemplos históricos de remoção: a extensão mysql_* (substituída por PDO/mysqli), each(), create_function() e magic_quotes. Leia o guia ANTES de atualizar, e não depois do primeiro erro.'
          ),
          sl(
            'Ferramentas de apoio',
            'Ferramentas ajudam a achar e corrigir incompatibilidades (ilustrativo, não executado aqui: exigem Composer). RECTOR (por nome) aplica transformações automáticas no código, como trocar sintaxes antigas por modernas e adaptar chamadas depreciadas. PHP_CodeSniffer com o conjunto PHPCompatibility aponta construções incompatíveis com a versão de destino. PHPStan e Psalm, configurados para a versão alvo, acusam usos errados de tipos e funções. No composer.json, a chave config.platform.php simula a versão alvo ao resolver dependências, e require.php declara as versões suportadas, evitando instalar pacotes incompatíveis. Revise sempre o que uma ferramenta automática alterou: ela acelera, mas não substitui os testes.'
          ),
          sl(
            'Testes de compatibilidade e atualização gradual',
            'O que torna uma atualização segura é a suíte de testes. Rode o CI numa MATRIZ de versões (a atual e a alvo), e então, quando a versão nova passar, troque a de produção, primeiro em homologação e depois por etapas (parte do tráfego, ou um servidor por vez). Atualize em passos pequenos, uma versão MENOR por vez em vez de pular várias, resolvendo as depreciações a cada passo; atualize antes as dependências que bloqueiam (pacotes sem suporte à versão nova) e deixe pacotes abandonados para substituição. Mantenha o plano de volta (rollback): a versão anterior da imagem ou do pacote, pronta para voltar.'
          ),
          sl(
            'Código legado e detecção de usos removidos',
            'Em sistemas antigos sem testes, o primeiro passo não é atualizar: é cercar o comportamento atual com TESTES DE CARACTERIZAÇÃO (testes que registram o que o sistema faz hoje, certo ou errado, para você notar quando algo mudar). Depois, refatore em pequenas partes, introduzindo tipos, e remova os usos depreciados. Código muito antigo costuma ter riscos de segurança que a atualização expõe e corrige: concatenação em SQL, mysql_*, senhas com MD5, register_globals e magic_quotes (recursos históricos, removidos e que nunca deveriam ser usados hoje). Priorize pelo risco: primeiro o que lida com autenticação, SQL e entrada de usuário.'
          ),
          sl(
            'Detectando funções removidas com tokens, executado',
            'O script lê um trecho de código legado como texto, tokeniza com token_get_all (sem executar nada) e avisa quando encontra chamadas de funções removidas (create_function, each, mysql_query). Só considera uma chamada quando o próximo token é um parêntese, e por isso o strlen comum, ou um nome de função citado em texto, não gera falso alerta. É a mesma técnica, em miniatura, usada por ferramentas de verificação de compatibilidade.',
            `<?php
declare(strict_types=1);

// Procurar chamadas a funções removidas ou obsoletas, lendo tokens (sem executar o código)
$removidas = [
    'create_function' => 'removida: use funções anônimas',
    'each' => 'removida: use foreach',
    'mysql_query' => 'extensão mysql_* removida: use PDO com consultas preparadas',
    'money_format' => 'removida: use number_format ou intl',
];

$legado = <<<'CODIGO'
<?php
$f = create_function('$a', 'return $a;');
while (list($k, $v) = each($lista)) { echo $k; }
$resultado = mysql_query('SELECT 1');
$ok = strlen('abc');
CODIGO;

$tokens = token_get_all($legado);
$n = count($tokens);
for ($i = 0; $i < $n; $i++) {
    $t = $tokens[$i];
    if (!is_array($t) || $t[0] !== T_STRING || !isset($removidas[$t[1]])) { continue; }
    // é chamada de função se o próximo token não-espaço for "("
    $k = $i + 1;
    while (is_array($tokens[$k] ?? null) && $tokens[$k][0] === T_WHITESPACE) { $k++; }
    if (($tokens[$k] ?? null) === '(') {
        echo "linha {$t[2]}: {$t[1]}() — {$removidas[$t[1]]}\\n";
    } 
}
echo "Versão do PHP em uso: família " . PHP_MAJOR_VERSION . ".x\\n";

/* Saída (executado com o PHP instalado):
linha 2: create_function() — removida: use funções anônimas
linha 3: each() — removida: use foreach
linha 4: mysql_query() — extensão mysql_* removida: use PDO com consultas preparadas
Versão do PHP em uso: família 8.x
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'Qual é o risco de manter em produção uma versão do PHP que chegou ao fim de vida?', 'c', [
          'O PHP deixa de executar scripts, bloqueando o servidor assim que a data de suporte termina',
          'O OPcache é desativado automaticamente e o desempenho cai pela metade',
          'Falhas descobertas deixam de receber correção, inclusive as de segurança',
          'O Composer recusa instalar qualquer pacote no projeto até a atualização'
        ], 'Sem suporte não há correções de segurança, e uma falha conhecida permanece explorável. A versão continua executando, o OPcache e o Composer continuam funcionando; o problema é a falta de correções.'),
        mcq('q2', 'Uma função usada pelo sistema emite um aviso E_DEPRECATED. Como tratar?', 'd', [
          'Ignorar, pois depreciado significa que o recurso já foi removido',
          'Desativar os avisos com error_reporting(0) em produção e em desenvolvimento',
          'Trocar a função por outra parecida escolhida aleatoriamente',
          'Corrigir o uso enquanto ainda funciona, seguindo o guia de migração'
        ], 'Depreciado ainda funciona e é o momento ideal para migrar com calma. Ignorar acumula dívida até a remoção, silenciar tudo esconde problemas (em produção, erros vão para o log, não para a tela) e escolher substituta ao acaso gera bugs.'),
        mcq('q3', 'Por que rodar o CI numa matriz com a versão atual e a versão alvo do PHP?', 'd', [
          'Para que o código seja compilado duas vezes e execute mais rápido em produção',
          'Para dispensar a leitura das notas de versão',
          'Para impedir que as dependências sejam atualizadas',
          'Para descobrir incompatibilidades antes de trocar a versão em produção'
        ], 'A matriz mostra o que quebra na versão nova sem arriscar produção. Não acelera o código, não substitui o guia de migração e não trava dependências.'),
        fill('q4', 'Qual chave do composer.json declara as versões do PHP com as quais o projeto é compatível?', `"require": {
    "___": ">=8.2"
}`, ['php'], 'A entrada "php" em require limita a instalação a ambientes com a versão declarada. O Composer recusa instalar o projeto numa versão fora da faixa, evitando surpresas em produção.'),
        mcq('q5', 'Um sistema legado grande, sem testes, precisa ser atualizado. Qual é o primeiro passo mais sensato?', 'b', [
          'Atualizar o PHP em produção direto e corrigir os erros conforme os usuários reclamarem',
          'Escrever testes de caracterização que registrem o comportamento atual antes de mudar',
          'Reescrever o sistema inteiro do zero, antes de qualquer outra mudança',
          'Desligar os avisos do PHP para o sistema parar de reclamar das depreciações'
        ], 'Testes de caracterização dão uma rede de segurança para as mudanças. Atualizar às cegas usa o usuário como teste, reescrever tudo é caro e arriscado e silenciar avisos esconde os problemas.'),
        mcq('q6', 'Qual ferramenta, citada na lição, aplica transformações automáticas de código ao migrar de versão?', 'b', [
          'Redis',
          'Rector',
          'Prometheus',
          'RabbitMQ'
        ], 'Rector reescreve código para sintaxes e APIs mais novas. Redis é cache, Prometheus é monitoramento e RabbitMQ é um broker de mensagens: nenhum deles transforma código.'),
        mcq('q7', 'O script executado não alertou o strlen(\'abc\'). Por que não?', 'a', [
          'Ele só alerta nomes da lista de funções removidas, e strlen é uma função atual',
          'Porque o token_get_all ignora funções com mais de três letras',
          'Porque o script só lê a primeira linha do código legado',
          'Porque o strlen foi removido e por isso não existe mais para ser alertado pelo script'
        ], 'A lista contém apenas funções removidas, e strlen é uma função atual. token_get_all lê todos os tokens, o script percorre todas as linhas e strlen não foi removida.'),
        fill('q8', 'Qual função do PHP quebra um código-fonte em tokens para análise, sem executá-lo?', `$tokens = ___($codigoLegado);`, ['token_get_all'], 'token_get_all (extensão tokenizer) devolve a lista de tokens do código. É a base de ferramentas de análise e de verificação de compatibilidade, e não executa o código lido.'),
      ]
    },
    {
      id: 'phi-49-projeto-integrador-intermediario',
      title: 'Projeto integrador: API de pedidos',
      goal: 'Integrar o que foi visto no nível intermediário, discutindo as decisões de arquitetura de uma API de pedidos: autenticação, autorização, banco, cache, fila, testes, logs, deploy e LGPD.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema e os requisitos',
            'Vamos arquitetar uma API de pedidos para uma loja: clientes se cadastram, consultam produtos, criam pedidos, acompanham e cancelam. Requisitos funcionais: cadastro e login; catálogo de produtos; criar, consultar e cancelar pedidos; notificação por e-mail. Requisitos de qualidade: segurança, privacidade (LGPD), desempenho em picos, facilidade de teste e de operação. A lição é uma revisão: para cada parte, discuta ALTERNATIVAS e o MOTIVO da escolha, porque em arquitetura não existe resposta única, e sim decisões coerentes com os requisitos. Tudo é conceitual, com os dados fictícios; o código executado no final é um recorte do núcleo (criar pedido).'
          ),
          sl(
            'Autenticação e autorização',
            'AUTENTICAÇÃO (quem é) com senhas guardadas por password_hash, rate limit no login e resposta genérica a erros. Para a sessão há duas escolhas: SESSÃO NO SERVIDOR (cookie HttpOnly/Secure/SameSite + armazenamento compartilhado como Redis: revogação imediata, bom para site com navegador) ou TOKENS (JWT de curta duração + refresh token: bom para clientes móveis e serviços, com revogação mais difícil). Para terceiros acessarem em nome do usuário, OAuth 2.0. AUTORIZAÇÃO (o que pode): papéis (cliente, atendente, administrador) e, principalmente, checagem de PROPRIEDADE: o cliente só vê e cancela os PRÓPRIOS pedidos, verificando no servidor a cada requisição (policy), nunca confiando em id vindo do cliente.'
          ),
          sl(
            'Banco e consistência',
            'Banco relacional (MySQL ou PostgreSQL) com migrations versionadas e compatíveis com o deploy. Dinheiro em INTEIROS (centavos) e moeda à parte. Criar um pedido envolve vários passos (pedido, itens, estoque), então ocorre dentro de uma TRANSAÇÃO: tudo ou nada. Restrições do banco (NOT NULL, CHECK, UNIQUE, chaves estrangeiras) como segunda linha de defesa. Consultas preparadas (PDO) ou ORM bem usado, índices nas colunas de busca e atenção ao N+1 nas listagens. IDEMPOTÊNCIA: o cliente envia uma chave de idempotência; se a requisição for repetida por falha de rede, a API devolve o mesmo pedido em vez de criar outro. Seu custo: uma coluna UNIQUE e uma checagem.'
          ),
          sl(
            'Cache, fila e eventos',
            'CACHE: o catálogo de produtos é lido muito e muda pouco, então cache-aside com TTL e invalidação explícita ao alterar o produto; o carrinho ou os pedidos de uma pessoa NÃO entram em cache compartilhado sem a chave do usuário. FILA: envio de e-mail, atualização de estoque em outros sistemas e cobrança são trabalhos que não precisam bloquear a resposta; um worker os executa com retentativas e backoff, dead letter e idempotência. O padrão OUTBOX garante que "pedido salvo" e "evento a publicar" fiquem consistentes: grava-se o evento numa tabela dentro da mesma transação do pedido, e um processo o envia à fila depois. Sem isso, o sistema poderia gravar o pedido e perder o evento (ou o inverso).'
          ),
          sl(
            'Testes, logs e observabilidade',
            'TESTES: unidade para regras (cálculo de total, desconto, cancelamento permitido), integração com banco de teste (repositórios, restrições), HTTP com cliente de teste (401, 403, 422, 201) e de contrato (forma do JSON); CI com lint, estilo, análise estática, testes e composer audit. LOGS: JSON, com request_id em todo registro, canais por área, níveis adequados e redaction de e-mails, tokens e senhas; ids em vez de dados pessoais. MÉTRICAS: taxa de erros, latência (percentis) e tamanho das filas; HEALTH CHECKS de liveness e readiness. Alertas para sintomas que afetam pessoas (pedidos falhando, fila crescendo), com pouco ruído.'
          ),
          sl(
            'Deploy, segurança e privacidade',
            'DEPLOY: imagem Docker multi-stage, usuário não-root, sem segredos na imagem, PHP-FPM atrás de nginx com raiz em public/, OPcache, composer install --no-dev; pipeline com promoção do mesmo artefato, migrações compatíveis (expandir e contrair), troca gradual (rolling ou blue/green) e rollback ensaiado; segredos em variáveis ou cofre. SEGURANÇA: validação de entrada com lista de permissão, saída escapada, CSRF onde há cookies, mass assignment evitado, HTTPS, cabeçalhos e CORS conscientes, dependências auditadas. PRIVACIDADE (LGPD, visão geral e sem substituir orientação jurídica): coletar só o necessário, política de retenção e eliminação, endpoints para os direitos do titular, criptografia de campos sensíveis, pseudonimização em logs e análises, registro de consentimento para o que exigir e dados fictícios em testes.'
          ),
          sl(
            'O núcleo "criar pedido", executado',
            'Este recorte junta várias decisões: validação de entrada (itens com quantidade e preço inteiros e positivos), IDEMPOTÊNCIA por chave única (a repetição devolve o mesmo pedido), TRANSAÇÃO (pedido e evento gravados juntos ou nenhum), OUTBOX (evento "pedido.criado" na tabela, só com o id, sem dados pessoais) e dinheiro em centavos (2 x 1500 + 1 x 990 = 3990). A entrada inválida é rejeitada com mensagem sem detalhes internos.',
            `<?php
declare(strict_types=1);

// Esqueleto de "criar pedido": idempotência + transação + outbox (fila transacional) + log sem PII
$pdo = new PDO('sqlite::memory:', options: [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->exec('CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, total_centavos INTEGER, chave_idem TEXT UNIQUE);
            CREATE TABLE outbox (id INTEGER PRIMARY KEY, evento TEXT, payload TEXT, enviado INTEGER DEFAULT 0);');

final class CriarPedido
{
    public function __construct(private PDO $pdo) {}

    /** @return array{id:int, repetido:bool} */
    public function executar(int $clienteId, array $itens, string $chaveIdem): array
    { 
        // Validação de entrada: quantidades e preços inteiros e positivos
        $total = 0;
        foreach ($itens as $item) {
            if (!is_int($item['qtd']) || $item['qtd'] < 1 || !is_int($item['preco_centavos']) || $item['preco_centavos'] < 0) {
                throw new InvalidArgumentException('item inválido');
            }
            $total += $item['qtd'] * $item['preco_centavos'];
        }
        $existente = $this->pdo->prepare('SELECT id FROM pedidos WHERE chave_idem = ?');
        $existente->execute([$chaveIdem]);
        if (($id = $existente->fetchColumn()) !== false) {
            return ['id' => (int) $id, 'repetido' => true];   // repetição do cliente: devolve o mesmo pedido
        }
        $this->pdo->beginTransaction();
        try {
            $this->pdo->prepare('INSERT INTO pedidos (cliente_id, total_centavos, chave_idem) VALUES (?, ?, ?)')
                ->execute([$clienteId, $total, $chaveIdem]);
            $id = (int) $this->pdo->lastInsertId();
            $this->pdo->prepare('INSERT INTO outbox (evento, payload) VALUES (?, ?)')
                ->execute(['pedido.criado', json_encode(['pedido_id' => $id])]);   // só o id, sem dados pessoais
            $this->pdo->commit();
            return ['id' => $id, 'repetido' => false];
        } catch (Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    } 
}

$caso = new CriarPedido($pdo);
$itens = [['qtd' => 2, 'preco_centavos' => 1500], ['qtd' => 1, 'preco_centavos' => 990]];
$r1 = $caso->executar(9, $itens, 'chave-abc');
$r2 = $caso->executar(9, $itens, 'chave-abc');   // o cliente repetiu por falha de rede
echo "1a chamada: pedido {$r1['id']}, repetido=" . var_export($r1['repetido'], true) . "\\n";
echo "2a chamada: pedido {$r2['id']}, repetido=" . var_export($r2['repetido'], true) . "\\n";
echo "Pedidos no banco: " . $pdo->query('SELECT COUNT(*) FROM pedidos')->fetchColumn() . "\\n";
echo "Eventos na outbox: " . $pdo->query('SELECT COUNT(*) FROM outbox')->fetchColumn() . "\\n";
echo "Total do pedido: " . $pdo->query('SELECT total_centavos FROM pedidos')->fetchColumn() . " centavos\\n";
try { $caso->executar(9, [['qtd' => 0, 'preco_centavos' => 100]], 'chave-x'); }
catch (InvalidArgumentException $e) { echo "Entrada inválida rejeitada: {$e->getMessage()}\\n"; }

/* Saída (executado com o PHP instalado):
1a chamada: pedido 1, repetido=false
2a chamada: pedido 1, repetido=true
Pedidos no banco: 1
Eventos na outbox: 1
Total do pedido: 3990 centavos
Entrada inválida rejeitada: item inválido
*/`
          ),
        ]
      },
      questions: [
        mcq('q1', 'O cliente envia a mesma requisição "criar pedido" duas vezes por falha de rede. Qual mecanismo evita dois pedidos?', 'd', [
          'Aumentar o timeout do nginx para que a requisição não seja repetida',
          'Colocar o pedido no cache do Redis por dez minutos, usando o corpo da requisição como chave',
          'Usar um cookie de sessão diferente para cada tentativa',
          'Chave de idempotência enviada pelo cliente, com restrição UNIQUE no banco'
        ], 'A chave de idempotência torna a repetição inofensiva e o UNIQUE garante isso no banco. Timeouts não impedem retentativas do cliente, cache não é garantia de unicidade e cookies diferentes não ligam as tentativas entre si.'),
        mcq('q2', 'Uma API é usada por aplicativos móveis e por serviços de terceiros. Qual escolha de autenticação é adequada, e qual é o seu custo?', 'a', [
          'Tokens de curta duração com refresh token; revogar na hora é mais difícil que com sessão no servidor',
          'Sessão em arquivo no disco de cada servidor, sem armazenamento compartilhado, pois é a opção mais simples',
          'Enviar usuário e senha a cada requisição, o que elimina o armazenamento de sessões',
          'Autenticação por IP de origem, pois os aplicativos têm IP fixo'
        ], 'Tokens servem bem a clientes não navegador e escalam sem estado no servidor, ao custo de revogação mais difícil. Sessão em arquivo local não escala, senha em toda requisição amplia a exposição e IP de origem não identifica pessoas.'),
        mcq('q3', 'O endpoint GET /api/pedidos/501 devolve o pedido a qualquer usuário autenticado. Qual é a falha e a correção?', 'b', [
          'Injeção de SQL; trocar o id numérico por um texto aleatório e manter a verificação ausente',
          'Controle de acesso quebrado; checar no servidor que o pedido é do usuário (ou que o papel permite)',
          'Excesso de dados na resposta; paginar o JSON e manter a regra de acesso como está, deixando qualquer usuário autenticado consultar pedidos',
          'Falta de cache; guardar o pedido por uma hora para as pessoas'
        ], 'Autenticado não significa autorizado: é preciso checar propriedade ou papel. Um id aleatório sozinho não é controle de acesso, paginar não resolve a permissão e cachear para todos agravaria o vazamento.'),
        fill('q4', 'Qual instrução do PDO inicia o bloco que torna "salvar pedido e salvar evento" uma operação tudo ou nada?', `$pdo->___();
// ... INSERT do pedido e INSERT do evento ...
$pdo->commit();`, ['beginTransaction'], 'beginTransaction abre a transação; commit a confirma e rollBack a desfaz em caso de erro. Assim, pedido e evento ficam consistentes entre si.'),
        mcq('q5', 'Por que gravar o evento "pedido.criado" numa tabela outbox, dentro da mesma transação do pedido?', 'b', [
          'Faz o e-mail chegar mais rápido, porque dispensa a fila e o worker',
          'Garante pedido e evento consistentes: ou os dois são gravados, ou nada ocorre',
          'Substitui o banco de dados, que passa a guardar só a tabela de eventos',
          'Impede que o evento seja processado mais de uma vez em qualquer circunstância'
        ], 'O outbox evita perder o evento (ou publicar sem pedido) quando algo falha entre as duas operações. Ele não dispensa a fila, não substitui o banco e a entrega continua "pelo menos uma vez", exigindo consumidores idempotentes.'),
        mcq('q6', 'O catálogo de produtos é muito lido e muda pouco. Qual estratégia de cache é adequada?', 'b', [
          'Cachear as respostas da API, inclusive os pedidos de cada pessoa, sob uma chave global',
          'Cache-aside com TTL e invalidação explícita ao alterar um produto',
          'Não usar cache, para evitar qualquer defasagem do preço mostrado',
          'Gravar o catálogo em cookies do navegador, para o servidor não ser consultado'
        ], 'Dados compartilhados e de leitura frequente são ótimos candidatos ao cache-aside com invalidação. Cachear pedidos sob chave global vaza dados pessoais, desistir do cache perde o ganho e cookies não substituem o servidor como fonte do preço.'),
        mcq('q7', 'Qual conjunto de práticas de LGPD (visão geral) combina com a API de pedidos?', 'c', [
          'Guardar os dados que possam ser úteis um dia e apagar só quando a pessoa pedir, mesmo sem finalidade definida',
          'Criptografar o banco inteiro e deixar de se preocupar com os logs e com a retenção dos dados',
          'Minimização, retenção e eliminação, direitos do titular, logs sem dados pessoais e orientação jurídica',
          'Copiar a base de produção para o ambiente de testes para ter dados realistas'
        ], 'As práticas listadas ligam princípios a requisitos técnicos. Guardar tudo viola a minimização, criptografia do banco não cobre logs nem os demais princípios e copiar produção para testes espalha dados pessoais.'),
        fill('q8', 'Qual modo do PDO faz erros de SQL virarem exceções, permitindo capturá-los e desfazer a transação?', `$pdo = new PDO('sqlite::memory:', options: [PDO::ATTR_ERRMODE => PDO::___]);`, ['ERRMODE_EXCEPTION'], 'ERRMODE_EXCEPTION lança PDOException em falhas de SQL, o que permite o bloco try/catch com rollBack e evita seguir adiante com dados inconsistentes. Nas mensagens ao usuário, não exponha o texto do erro.'),
      ]
    },
  ]
};

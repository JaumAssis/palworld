// Módulo "Fundamentos" do curso de PHP — nível iniciante, parte A (lições 01 a 20).
// Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes). Ver ../../index.js para o
// formato e a validação de boot. Público: sabe lógica de programação, nunca programou em PHP.
// O código PHP puro dos slides foi EXECUTADO de verdade com o PHP do XAMPP da máquina de autoria
// (família 8.2) e a saída colada é a real (marcada quando varia por versão ou execução); o que
// depende de Composer ou de serviços externos está marcado como ilustrativo. Nenhum dado pessoal
// real (usuario@example.com e valores fictícios), segredos só como <placeholder>. Não é
// aconselhamento jurídico (LGPD citada só em visão geral).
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
  id: 'fundamentos-php',
  levelKey: 'beginner',
  order: 1,
  title: 'Fundamentos',
  subtitle: 'Como a web e o PHP funcionam, sintaxe, tipos, arrays, funções, objetos, namespaces, Composer, erros, arquivos, datas, JSON, HTTP, formulários e sessões',
  accent: '#777bb4',
  lessons: [
    {
      id: 'phb-01-o-que-e-php',
      title: 'O que é PHP e como a web o usa',
      goal: 'Entender o que é PHP, em que parte do ciclo requisição/resposta ele roda, onde é usado e quais são suas vantagens e limites.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'PHP: uma linguagem que roda no servidor',
            'PHP é uma linguagem de programação de propósito geral, criada para gerar páginas web dinâmicas. A diferença central em relação ao JavaScript do navegador: o código PHP roda no SERVIDOR (o computador que hospeda o site), não no computador de quem visita. Quem abre a página nunca recebe o seu código PHP: recebe só o resultado, normalmente HTML. É por isso que PHP pode acessar banco de dados e arquivos do servidor, e também por isso que senhas e segredos ficam em PHP sem serem vistos pelo visitante. PHP é interpretado: um programa chamado interpretador lê o arquivo .php e executa as instruções, sem etapa de compilação manual.'
          ),
          sl(
            'O ciclo requisição/resposta',
            'A web funciona por pedidos e respostas. O navegador (cliente) envia uma REQUISIÇÃO HTTP: \'quero a página /produtos\'. O servidor web (como Apache ou Nginx) recebe o pedido e, se o arquivo é .php, entrega a execução ao interpretador PHP. O PHP roda o código, pode consultar um banco de dados e produz o conteúdo (HTML, JSON, texto). O servidor devolve esse conteúdo ao navegador numa RESPOSTA HTTP, e a conexão termina. A próxima página é um novo pedido, independente do anterior.',
            `Navegador --requisição--> Servidor web --> PHP --> (banco de dados, arquivos)
Navegador <--resposta HTML-- Servidor web <-- PHP gera o HTML`
          ),
          sl(
            'O navegador só vê o resultado',
            'Veja um script PHP mínimo. Ele mistura texto fixo e um cálculo feito no servidor. O que ele imprime com echo é exatamente o que o navegador recebe (aqui rodamos pelo terminal, mas pelo servidor web o conteúdo seria o mesmo). Se você pedir \'exibir código-fonte\' no navegador, verá só o HTML abaixo, nunca as linhas com <?php, nem o cálculo, nem variáveis. Erro comum de quem vem do front-end: achar que dá para esconder ou mostrar PHP com CSS ou JavaScript; PHP já terminou de rodar antes de a resposta sair.',
            `<?php
echo "<h1>Olá do servidor</h1>\\n";
echo "<p>2 + 3 = " . (2 + 3) . "</p>\\n";

// Saída (execução real):
// <h1>Olá do servidor</h1>
// <p>2 + 3 = 5</p>`
          ),
          sl(
            'Onde o PHP é usado',
            'PHP está por trás de uma grande parte dos sites do mundo: sites institucionais e lojas, sistemas de gestão internos e plataformas de conteúdo. Muitos sistemas de gerenciamento de conteúdo, como o WordPress, são escritos em PHP. Aplicações profissionais costumam usar frameworks como Laravel e Symfony, que trazem rotas, banco de dados, autenticação e organização de projeto prontos. PHP também serve para criar APIs (a resposta é JSON em vez de HTML, consumida por aplicativos e outros sistemas) e para scripts de linha de comando, como tarefas de manutenção. Neste curso você aprende PHP como linguagem e como back-end; frameworks vêm depois, em cima desta base.'
          ),
          sl(
            'PHP moderno x código antigo',
            'PHP existe há décadas e mudou muito. Tutoriais antigos ensinam práticas hoje consideradas perigosas: funções mysql_* para banco (removidas), \'register_globals\' e \'magic_quotes\' (recursos de configuração que causavam falhas de segurança e foram eliminados) e tags curtas <? sem \'php\'. O PHP moderno (família 8.x) tem tipagem opcional mas forte, enums, readonly, match, argumentos nomeados, atributos e boas ferramentas (Composer, PHPStan, PHPUnit). Regra prática para estudar: se um tutorial usa mysql_query ou depende de variáveis surgindo \'sozinhas\' do formulário, é material antigo. Confira sempre a documentação da versão que você usa.'
          ),
          sl(
            'Vantagens e limites',
            'Vantagens: hospedagem simples e barata em quase todo lugar, enorme ecossistema de pacotes, comunidade e documentação grandes, e um modelo de execução fácil de entender. Esse modelo é o principal limite a conhecer: PHP tradicional é \'shared-nothing\' (nada compartilhado). Cada requisição começa com memória vazia e, ao terminar, tudo some: variáveis NÃO sobrevivem de uma requisição para a próxima. Para guardar algo entre pedidos usa-se banco de dados, sessão, cache ou arquivos. Outros limites: nomes de funções históricos inconsistentes (strlen, str_replace, array_map misturam estilos) e a necessidade de disciplina para escrever código seguro, já que a linguagem aceita muito \'jeitinho\'.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Em um site feito com PHP, onde o código PHP é executado?', 'd', [
          'No navegador do visitante, depois que a página termina de carregar, assim como o JavaScript',
          'No navegador do visitante, mas só se ele tiver o interpretador PHP instalado no computador',
          'Metade no servidor e metade no navegador, dividido conforme o tamanho do script',
          'No servidor, antes de a resposta ser enviada; o navegador recebe só o resultado'
        ], 'O interpretador PHP roda no servidor e entrega ao navegador o conteúdo gerado. O navegador não executa PHP, não precisa instalar nada e não recebe o código.'),
        mcq('q2', 'Uma pessoa abre a página de um site em PHP e escolhe \'exibir código-fonte da página\'. O que ela vê?', 'b', [
          'O arquivo .php completo, com as tags <?php e comentários, porque o navegador só oculta o PHP ao desenhar a página',
          'O HTML gerado; o código PHP já foi executado e não é enviado',
          'O código PHP, mas com senhas e chaves substituídas por asteriscos pelo servidor antes de enviar',
          'Uma mensagem de erro, porque o navegador não consegue ler arquivos que contêm PHP'
        ], 'O servidor executa o PHP e envia só o produto final. O navegador nunca recebe as instruções, por isso segredos em PHP não aparecem para o visitante (mas continuam proibidos no código versionado).'),
        mcq('q3', 'Qual sequência descreve corretamente uma visita a uma página PHP?', 'a', [
          'Requisição do navegador, execução do PHP no servidor e resposta com o resultado',
          'O servidor web envia o arquivo PHP ao navegador, que o executa e mostra o HTML resultante',
          'O PHP gera a página no servidor e só depois o navegador envia a requisição pedindo o resultado pronto',
          'O navegador executa o PHP localmente e envia o HTML gerado ao servidor para ser publicado'
        ], 'O ciclo começa pelo pedido do cliente: servidor web, interpretador PHP, resposta. Nas outras opções o PHP é executado no lugar errado ou a ordem está invertida.'),
        fill('q4', 'Complete o fluxo com o nome do interpretador que gera o conteúdo.', `Navegador -> servidor web -> ___ -> HTML de volta ao navegador`, ['php'], 'Entre o servidor web e a resposta HTML está o interpretador PHP, que executa o código do arquivo .php.'),
        mcq('q5', 'Um script PHP define $visitas = 0 e soma 1. Depois de duas requisições seguidas a esse script, o que acontece com $visitas?', 'c', [
          'Ela acumula e vale 2, porque o servidor PHP mantém as variáveis na memória enquanto estiver ligado',
          'Ela vale 2 para o mesmo usuário, pois o navegador guarda as variáveis do PHP em cookies automaticamente',
          'Começa do zero em cada requisição; para guardar a contagem é preciso banco, arquivo ou cache',
          'Ela vale 1 na primeira requisição e dá erro na segunda, porque a variável já existe'
        ], 'No modelo tradicional do PHP cada requisição é independente e a memória é descartada ao final. Variáveis não viram estado entre pedidos; estado vai para banco, sessão, cache ou arquivos.'),
        mcq('q6', 'Um tutorial encontrado na internet usa mysql_query() e depende de register_globals. Como você deve encarar esse material?', 'a', [
          'Como material antigo e inseguro, baseado em recursos removidos; busque guias atuais com PDO e PHP 8.x',
          'Como material válido, pois funções antigas continuam suportadas por compatibilidade em qualquer versão do PHP',
          'Como material útil se você ativar manualmente as configurações antigas no php.ini do servidor de produção',
          'Como material equivalente ao moderno, com nomes diferentes de função e sem diferenças de segurança'
        ], 'Essas funções e configurações foram removidas por causa de falhas de segurança e não existem no PHP moderno. Usar guias atuais evita aprender práticas que já não funcionam e que eram vulneráveis.'),
        mcq('q7', 'A equipe precisa de um endereço que devolva dados em JSON para um aplicativo de celular. PHP serve para isso?', 'b', [
          'Não, PHP só sabe gerar páginas HTML e precisaria ser trocado por outra linguagem para APIs',
          'Sim: o PHP pode responder com JSON em vez de HTML',
          'Só se o aplicativo de celular tiver o PHP embutido para interpretar a resposta do servidor',
          'Só dentro do WordPress, que é o único ambiente PHP preparado para responder a aplicativos'
        ], 'A resposta HTTP é só um conteúdo com um tipo; PHP pode produzir HTML, JSON ou texto. Criar APIs é um dos usos mais comuns da linguagem.'),
        fill('q8', 'Complete: o navegador envia uma ___ HTTP e o servidor devolve uma resposta.', `// cliente -> ___ -> servidor -> resposta`, ['requisição', 'requisicao', 'request', 'pedido'], 'O cliente faz uma requisição (request) e o servidor responde. Cada par requisição/resposta é independente.')
      ]
    },
    {
      id: 'phb-02-instalando-e-ambiente',
      title: 'Instalando e montando o ambiente',
      goal: 'Instalar o PHP, rodar scripts pela linha de comando, usar o servidor embutido com segurança e entender php.ini, Composer, editor e estrutura de pastas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Formas de ter PHP na sua máquina',
            'Há três caminhos comuns. (1) Instalar o PHP sozinho: ele traz o programa de linha de comando \'php\' (CLI) e basta para estudar. (2) Pacotes tudo-em-um, como XAMPP e Laragon (Windows/macOS/Linux), que instalam PHP, um servidor web e um banco de dados com um clique: bons para começar. (3) Docker: o PHP roda em um contêiner com a versão exata do projeto, o que evita o \'na minha máquina funciona\'; o conceito de contêiner é visto no curso de Containers. Em todos os casos, o que importa é conseguir executar \'php\' no terminal e saber qual versão está em uso. Para produção, use a versão suportada atual da família 8.x e acompanhe as atualizações de segurança.'
          ),
          sl(
            'Verificando a instalação',
            'O comando php -v mostra a versão instalada. Rodar um arquivo é \'php arquivo.php\'. Abaixo estão o comando e a saída real da máquina de autoria; a sua mostrará outra versão e outros detalhes de compilação, e isso é esperado. Se o terminal disser que \'php\' não é reconhecido, o PHP não está no PATH (a lista de pastas onde o sistema procura programas): adicione a pasta do PHP ao PATH ou chame o executável pelo caminho completo.',
            `$ php -v
PHP 8.2.12 (cli) (built: Oct 24 2023 21:15:15) (ZTS Visual C++ 2019 x64)
Copyright (c) The PHP Group
Zend Engine v4.2.12, Copyright (c) Zend Technologies`
          ),
          sl(
            'Primeiro script pela CLI',
            'CLI (Command Line Interface) é a execução por terminal, sem navegador e sem servidor web. É o modo mais simples para estudar a linguagem e também é usado em produção para tarefas agendadas e ferramentas. Salve o código como ola.php e rode \'php ola.php\'. A saída aparece no próprio terminal.',
            `<?php
echo "Olá, mundo!\\n";
echo "Soma: ", 40 + 2, "\\n";

// Saída (execução real):
// Olá, mundo!
// Soma: 42`
          ),
          sl(
            'Servidor embutido (php -S) e o cuidado com ele',
            'Para ver uma página no navegador sem instalar Apache ou Nginx, o PHP traz um servidor de desenvolvimento: dentro da pasta do projeto, \'php -S 127.0.0.1:8000\' e acesse http://127.0.0.1:8000. A opção -t escolhe a pasta pública (por exemplo \'php -S 127.0.0.1:8000 -t public\'). Atenção de segurança: esse servidor é só para desenvolvimento. Ele não foi feito para tráfego real nem para ficar exposto na internet. Use o endereço 127.0.0.1 (só a sua máquina acessa); evite 0.0.0.0, que abre o servidor para toda a rede, inclusive Wi-Fi público. Em produção se usa um servidor web de verdade (Nginx ou Apache) com HTTPS.',
            `# ilustrativo, não executado aqui (a lição de HTTP roda um servidor local de verdade)
php -S 127.0.0.1:8000 -t public`
          ),
          sl(
            'php.ini e ini_set',
            'O php.ini é o arquivo de configuração do PHP: define limite de memória, exibição de erros, fuso horário, uploads e dezenas de outras opções. Cada máquina tem o seu (a CLI e o servidor web podem usar arquivos diferentes). Dentro do script, ini_get() lê uma opção e ini_set() muda algumas delas só durante a execução atual. Nem toda opção pode ser mudada em tempo de execução, e ini_set não substitui configurar o servidor corretamente. Opção inexistente em ini_get devolve false.',
            `<?php
var_dump(ini_get('opcao_que_nao_existe'));
echo M_PI, "\\n";
ini_set('precision', '5');
echo M_PI, "\\n";

// Saída (execução real):
// bool(false)
// 3.1415926535898
// 3.1416`
          ),
          sl(
            'Composer, editor e estrutura de pastas',
            'Composer é o gerenciador de pacotes do PHP: baixa bibliotecas, resolve versões e gera um autoload (veremos nas lições 12 e 13). Para editar, use um editor com suporte a PHP (VS Code com extensão, PhpStorm ou similar): ele avisa erros de sintaxe e completa nomes. Uma estrutura de pastas saudável separa o que é público do que é privado. Apenas a pasta public/ deve ser a raiz do servidor web; src/ (seu código), config/ e vendor/ (pacotes) ficam fora dela, de modo que ninguém consiga abrir seus arquivos de configuração pela URL. Segredos como senhas de banco vão em variáveis de ambiente, nunca no código versionado.',
            `meu-projeto/
  public/        <- raiz do servidor web (index.php)
  src/           <- seu código
  config/        <- configuração sem segredos
  composer.json
  vendor/        <- pacotes (gerado pelo Composer)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a forma mais simples de executar um arquivo PHP para estudar a linguagem, sem navegador nem servidor web?', 'c', [
          'Abrindo o arquivo .php com duplo clique no navegador, que interpreta o código localmente',
          'Instalando obrigatoriamente o Apache e colocando o arquivo na pasta pública antes de qualquer teste',
          'Pela linha de comando: php arquivo.php',
          'Compilando o arquivo para um executável com um compilador antes de rodar'
        ], 'A CLI do PHP interpreta o arquivo direto no terminal. O navegador não executa PHP e um servidor web é útil, mas não necessário para estudar.'),
        mcq('q2', 'Você quer testar uma página no navegador durante o desenvolvimento usando php -S. Qual endereço é o mais seguro para o servidor escutar?', 'd', [
          '0.0.0.0, pois assim os colegas e o celular também conseguem testar, e o servidor de dev tem proteção embutida',
          'O IP público da máquina, para que o servidor possa ser acessado de qualquer lugar durante os testes',
          'Qualquer endereço serve, porque o servidor embutido bloqueia sozinho tráfego malicioso',
          '127.0.0.1, que só aceita conexões da própria máquina'
        ], '127.0.0.1 limita o acesso à sua máquina. O servidor embutido não é endurecido para tráfego hostil; expô-lo na rede ou na internet é um risco desnecessário.'),
        mcq('q3', 'Em qual pasta do projeto deve ficar a raiz do servidor web, para que arquivos de configuração não possam ser abertos por URL?', 'b', [
          'Na raiz do projeto inteira, para que o servidor encontre qualquer arquivo necessário',
          'Em uma pasta public/ separada, com src/ e config/ fora dela',
          'Dentro de vendor/, pois os pacotes são os únicos arquivos que o servidor precisa servir',
          'Em uma pasta chamada config/, pois é ali que ficam os arquivos que o servidor lê primeiro'
        ], 'Só o que precisa ser acessado pelo navegador deve ficar dentro da raiz pública. Se a raiz fosse o projeto inteiro, arquivos de configuração e código poderiam ser baixados pela URL.'),
        fill('q4', 'Complete o comando que inicia o servidor embutido na porta 8000 apenas para a sua máquina.', `php -S ___:8000`, ['127.0.0.1', 'localhost'], '127.0.0.1 (localhost) aceita só conexões locais, o endereço indicado para o servidor de desenvolvimento.'),
        mcq('q5', 'O que faz ini_set(\'precision\', \'5\') dentro de um script?', 'a', [
          'Muda a opção de configuração durante a execução desse script; o php.ini não é alterado',
          'Altera o arquivo php.ini no disco, de modo que os scripts passam a usar o novo valor',
          'Cria uma variável PHP chamada precision que guarda o texto 5 para uso posterior',
          'Reinicia o servidor PHP com a nova configuração e mantém o valor após o fim do script'
        ], 'ini_set muda uma diretiva em memória, só para a execução atual. O arquivo php.ini continua igual e a mudança some quando o script termina.'),
        mcq('q6', 'Ao rodar \'php -v\' o terminal responde que o comando não foi reconhecido, mas o PHP está instalado. Qual a causa mais provável?', 'c', [
          'O PHP só pode ser executado dentro do navegador, por isso o terminal não reconhece o comando',
          'A versão instalada é antiga demais; php -v exige o Composer instalado para funcionar',
          'A pasta do PHP não está no PATH do sistema',
          'O arquivo php.ini está com erro de sintaxe e impede qualquer comando de existir'
        ], 'O sistema procura programas nas pastas do PATH. Se a do PHP não estiver lá, o comando não é encontrado, embora o PHP esteja instalado.'),
        mcq('q7', 'Qual prática de segurança do ambiente está correta?', 'd', [
          'Gravar a senha do banco direto no index.php dentro de public/ para simplificar a configuração',
          'Deixar o php -S aberto na internet para que o cliente acompanhe o andamento do projeto',
          'Versionar o arquivo com as senhas, já que o repositório é privado e ninguém mais o vê',
          'Guardar senhas de banco em variáveis de ambiente e manter o código de configuração fora da pasta pública'
        ], 'Segredos fora do código e fora da raiz pública reduzem vazamentos. Repositórios vazam, o servidor de dev não deve ser exposto e arquivos públicos podem ser baixados.'),
        fill('q8', 'Complete: o gerenciador de pacotes do PHP, usado para instalar bibliotecas, chama-se ___.', `// instale bibliotecas com o ___`, ['composer'], 'Composer baixa pacotes, resolve versões e gera o autoload do projeto.')
      ]
    },
    {
      id: 'phb-03-primeiro-script-e-sintaxe',
      title: 'Primeiro script e sintaxe básica',
      goal: 'Escrever um script PHP com tags, echo, comentários e ponto e vírgula, misturar HTML e PHP e adotar declare(strict_types=1).',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Arquivos .php e a tag <?php',
            'Um arquivo PHP normalmente termina em .php. Tudo o que está fora das tags <?php ... ?> é enviado como texto puro (por exemplo HTML); só o que está dentro das tags é executado. Num arquivo que contém SOMENTE PHP, omita a tag de fechamento ?>. Motivo: espaços ou linhas em branco acidentalmente deixados depois do ?> viram saída e causam o erro clássico \'headers already sent\' quando o código tenta enviar cabeçalhos HTTP depois. Evite também a tag curta <? (dependia de configuração e é considerada obsoleta); use sempre <?php. A forma <?= expressão ?> é a abreviação segura de \'echo\' dentro de HTML.'
          ),
          sl(
            'Saída: echo e print',
            'echo escreve texto e é a forma mais usada: aceita vários valores separados por vírgula (echo \'a\', \'b\';). print escreve um único valor e devolve 1, então pode estar dentro de expressões (raramente útil). Strings entre aspas simples são literais (\'Olá $nome\' imprime o cifrão e o nome da variável). Entre aspas duplas, variáveis são substituídas e sequências como \\n (quebra de linha) funcionam. O texto concatena-se com o ponto: \'Olá, \' . $nome. Comentários: // linha, # linha (menos usado) e /* bloco */; comentários explicam o PORQUÊ, não o óbvio.',
            `<?php
$nome = 'Ana';
echo 'Olá, ', $nome, "!\\n";
echo 'Aspas simples não trocam $nome', "\\n";
echo "Aspas duplas trocam: $nome\\n";
print "print devolve 1\\n";
// comentário de linha
/* comentário
   de bloco */`
          ),
          sl(
            'Ponto e vírgula e blocos',
            'Cada instrução termina com ponto e vírgula (;). Esquecer um ; costuma gerar \'Parse error: syntax error, unexpected ...\' apontando a linha SEGUINTE ao problema, então olhe também a linha anterior. Blocos usam chaves { } (if, laços, funções). Espaços e quebras de linha não importam para o PHP, mas importam para quem lê: use indentação consistente. Nomes de variáveis diferenciam maiúsculas de minúsculas ($nome e $Nome são variáveis diferentes), enquanto nomes de funções não (\'ECHO\' e \'echo\' funcionam igual, mas escreva sempre como na documentação).'
          ),
          sl(
            'Misturando HTML e PHP',
            'PHP nasceu para ser embutido em HTML. Fora das tags, o texto sai como está; dentro, o PHP decide o que escrever. A sintaxe alternativa (if: ... endif; foreach: ... endforeach;) deixa os templates mais legíveis. Ao imprimir qualquer valor em HTML use htmlspecialchars(), que converte caracteres como < e & em entidades inofensivas; a lição de formulários explica o porquê em detalhe. Note que uma quebra de linha logo depois de ?> é descartada pelo PHP.',
            `<?php
$nome = 'Ana';
$itens = ['Pão', 'Leite', 'Café'];
?>
<p>Olá, <?= htmlspecialchars($nome, ENT_QUOTES, 'UTF-8') ?>!</p>
<ul>
<?php foreach ($itens as $i => $item): ?>
  <li><?= $i + 1 ?>. <?= htmlspecialchars($item, ENT_QUOTES, 'UTF-8') ?></li>
<?php endforeach; ?>
</ul>

// Saída (execução real):
// <p>Olá, Ana!</p>
// <ul>
//   <li>1. Pão</li>
//   <li>2. Leite</li>
//   <li>3. Café</li>
// </ul>`
          ),
          sl(
            'Onde ficam os arquivos',
            'Há dois mundos: arquivos que o servidor web entrega ao navegador (dentro da raiz pública, como public/index.php) e arquivos que só o PHP lê (src/, config/, templates). Só o primeiro grupo deve ser acessível por URL. Quando alguém acessa /index.php o servidor executa aquele arquivo; os demais são carregados por ele com require ou, melhor, pelo autoload (lição 12). Nunca deixe arquivos de backup ou de configuração (.env, config.php.bak, dump.sql) dentro da pasta pública: eles podem ser baixados por qualquer pessoa que descubra o nome.'
          ),
          sl(
            'declare(strict_types=1): um hábito saudável',
            'Na primeira instrução do arquivo, declare(strict_types=1); liga a tipagem estrita para as chamadas feitas NESSE arquivo: se uma função espera int e recebe a string \'4\', o PHP lança um TypeError em vez de converter silenciosamente. Pegar o erro cedo evita bugs sutis. Sem a declaração, o PHP tenta converter (modo fraco, visto na próxima lição). Adote o hábito em todo arquivo novo. A declaração deve ser a primeira instrução do arquivo, logo após <?php.',
            `<?php declare(strict_types=1);

function dobro(int $n): int {
    return $n * 2;
}

echo dobro(4), "\\n";
try {
    echo dobro('4');
} catch (TypeError $e) {
    echo "TypeError: o texto '4' não foi aceito como int\\n";
}

// Saída (execução real):
// 8
// TypeError: o texto '4' não foi aceito como int`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um arquivo contém somente código PHP. O que é recomendado em relação à tag de fechamento ?>?', 'b', [
          'Incluí-la, pois sem ela o interpretador não sabe onde o script termina e gera erro',
          'Omiti-la, para que espaços ou quebras de linha após ela não virem saída acidental',
          'Incluí-la e deixar uma linha em branco depois, para separar o PHP do restante do arquivo',
          'Trocá-la por </php>, que é a forma moderna e mais segura de fechar o bloco'
        ], 'O fim do arquivo já encerra o script. Um espaço após ?> viraria saída e causaria \'headers already sent\' ao enviar cabeçalhos depois.'),
        mcq('q2', 'Dado $nome = \'Ana\', o que imprime echo \'Olá, $nome\';?', 'c', [
          'Olá, Ana, porque o PHP troca a variável pelo seu valor em qualquer tipo de aspas',
          'Um erro de sintaxe, pois variáveis só podem aparecer dentro de aspas duplas',
          'Olá, $nome, porque aspas simples não substituem variáveis',
          'Olá, , porque a variável fica vazia dentro de aspas simples'
        ], 'Com aspas simples o texto é literal. A interpolação de variáveis acontece em aspas duplas e heredoc.'),
        mcq('q3', 'Você recebe \'Parse error: syntax error, unexpected variable $total\' apontando a linha 8. Onde procurar a causa primeiro?', 'a', [
          'Na linha 7 ou anterior, provavelmente um ponto e vírgula esquecido',
          'Na linha 8, pois o interpretador indica exatamente a linha do erro',
          'No arquivo php.ini, que define quais linhas de código são permitidas',
          'No navegador, que deve estar enviando a variável de forma incorreta ao servidor'
        ], 'O parser só percebe o problema ao encontrar o token seguinte; por isso o erro aparece na linha seguinte à instrução sem ;.'),
        fill('q4', 'Complete a abreviação de echo dentro de HTML: <?___ $titulo ?>', `<h1><?___ $titulo ?></h1>`, ['='], '<?= expressão ?> é a forma curta de <?php echo expressão; ?> e é sempre habilitada.'),
        mcq('q5', 'O que faz declare(strict_types=1); no topo de um arquivo?', 'd', [
          'Impede que o arquivo use qualquer variável sem declarar o tipo antes, em todo o projeto',
          'Faz o PHP exibir os erros na tela, inclusive em produção, para facilitar a depuração',
          'Converte automaticamente os valores para o tipo esperado, evitando erros de execução',
          'Rejeita com TypeError tipos escalares errados nas chamadas, sem converter'
        ], 'A tipagem estrita vale para as chamadas feitas dentro do arquivo e troca a conversão silenciosa por um erro claro (TypeError).'),
        mcq('q6', 'Onde deve ficar um arquivo config.php com a senha do banco em relação à raiz pública do servidor web?', 'b', [
          'Dentro dela, em public/, porque o servidor precisa enxergá-lo para executar o PHP',
          'Fora dela, para que não possa ser baixado ou executado por uma URL',
          'Dentro dela, mas com um nome difícil de adivinhar, o que basta como proteção',
          'Em qualquer lugar, pois o servidor não entrega arquivos .php sem executá-los e isso impede vazamentos'
        ], 'Arquivos sensíveis fora da raiz pública não podem ser pedidos por URL. Esconder pelo nome ou confiar que nunca falhará a execução (por exemplo, numa configuração errada que exiba o código) não é proteção.'),
        mcq('q7', 'Em PHP, $nome e $Nome...', 'c', [
          'São a mesma variável, porque o PHP ignora maiúsculas e minúsculas em qualquer nome',
          'São a mesma variável, mas o PHP emite um aviso para lembrar o padrão de escrita',
          'São variáveis diferentes, porque nomes de variáveis diferenciam maiúsculas de minúsculas',
          'São variáveis diferentes dentro de funções; no escopo global são a mesma'
        ], 'Variáveis diferenciam maiúsculas de minúsculas em qualquer escopo. Já nomes de funções não diferenciam.'),
        fill('q8', 'Complete o símbolo que concatena (junta) dois textos em PHP.', `echo 'Olá, ' ___ 'Ana';`, ['.'], 'O ponto concatena strings em PHP (o + é só para números).')
      ]
    },
    {
      id: 'phb-04-variaveis-e-tipos',
      title: 'Variáveis e tipos',
      goal: 'Declarar variáveis, conhecer os tipos escalares e null, entender tipagem fraca x strict_types, conversões e as armadilhas da comparação == x ===.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Variáveis com $',
            'Uma variável guarda um valor e seu nome começa com $: $idade = 30; Não há palavra de declaração (como let ou var) nem tipo obrigatório: a variável nasce na primeira atribuição. Regras do nome: começa com letra ou _, depois letras, números ou _; diferencia maiúsculas de minúsculas. Usar uma variável que nunca recebeu valor gera o aviso \'Undefined variable\' (Warning). Constantes usam const NOME = valor; ou define(), por convenção em MAIÚSCULAS, e não mudam. Prefira nomes que dizem o conteúdo ($totalPedidos) e um estilo único (camelCase é o mais comum).'
          ),
          sl(
            'Os tipos básicos',
            'Tipos escalares: int (inteiro, 42), float (decimal, 3.14), string (texto, \'abc\') e bool (true ou false). Tipo especial: null, que significa \'sem valor\'. Há também array e object (próximas lições). Em PHP o tipo pertence ao VALOR, não à variável: $x = 5; e depois $x = \'cinco\'; é permitido (tipagem dinâmica). Para inspecionar: gettype($x) devolve o nome do tipo em texto e var_dump($x) mostra tipo e valor, o melhor aliado de depuração. Cuidado com floats: 0.1 + 0.2 não é exatamente 0.3 (representação binária), então nunca compare floats com ==; para dinheiro use inteiros (centavos).',
            `<?php
var_dump(42, 3.14, 'abc', true, null);
echo gettype(42), ' ', gettype(3.14), ' ', gettype('abc'), ' ', gettype(null), "\\n";
var_dump(0.1 + 0.2 == 0.3);
var_dump(PHP_INT_MAX + 1);`
          ),
          sl(
            'Tipagem fraca: o PHP converte para você',
            'Sem strict_types, o PHP está no modo fraco: quando uma função declara int e recebe a string \'5\', ele converte para 5 e segue, desde que o texto seja claramente numérico. Isso é cômodo e perigoso: erros de tipo passam despercebidos. Textos não numéricos ainda são recusados.',
            `<?php
function soma(int $a, int $b): int {
    return $a + $b;
}
echo soma(2, '3'), "\\n";
try {
    echo soma(2, 'três');
} catch (TypeError $e) {
    echo "recusado: 'três' não é numérico\\n";
}

// Saída (execução real):
// 5
// recusado: 'três' não é numérico`
          ),
          sl(
            'Tipagem estrita: o mesmo código, outro resultado',
            'Com declare(strict_types=1) no topo, o mesmo código passa a recusar \'3\' (string) onde se espera int. A única conversão permitida é de int para float. O modo estrito vale para as CHAMADAS feitas no arquivo com a declaração. É a escolha recomendada para código novo.',
            `<?php declare(strict_types=1);

function soma(int $a, int $b): int {
    return $a + $b;
}
echo soma(2, 3), "\\n";
try {
    echo soma(2, '3');
} catch (TypeError $e) {
    echo "TypeError: '3' é string, não int\\n";
}

// Saída (execução real):
// 5
// TypeError: '3' é string, não int`
          ),
          sl(
            'Conversões (casts) e is_numeric',
            'Converter explicitamente é fazer um cast: (int), (float), (string), (bool). (int)\'12abc\' dá 12 (lê o começo numérico), (int)\'abc\' dá 0 e (bool)\'0\' dá false, embora (bool)\'0.0\' seja true. Valores \'falsos\' ao converter para bool: false, 0, 0.0, \'\' (vazio), \'0\', array vazio e null. Por isso valide antes de converter: is_numeric() diz se o texto é um número de verdade, e o mesmo vale para dados que vêm de formulários, sempre texto.',
            `<?php
var_dump((int)'12abc', (int)'abc', (float)'3.5kg');
var_dump((bool)'0', (bool)'0.0', (bool)'', (bool)[], (bool)'false');
var_dump(is_numeric('12abc'), is_numeric('12.5'));

// Saída (execução real):
// int(12)
// int(0)
// float(3.5)
// bool(false)
// bool(true)
// bool(false)
// bool(false)
// bool(true)
// bool(false)
// bool(true)`
          ),
          sl(
            'Armadilhas de comparação: == x ===',
            '== compara o valor depois de converter os tipos; === compara valor E tipo. Por isso \'0\' == false, null == false e \'\' == null são todos true. No PHP 8 a comparação de número com texto não numérico mudou: 0 == \'a\' agora é false, mas textos numéricos ainda são comparados como números (\'10\' == \'1e1\' é true!). Regra de ouro: use === e !== por padrão e deixe == para os raros casos em que você quer a conversão. O mesmo vale para funções como in_array (terceiro parâmetro true).',
            `<?php
var_dump('0' == false, null == false, '' == null);
var_dump(0 == 'a', '10' == '1e1');
var_dump('0' === false, null === false, 10 === '10');
var_dump(1 <=> 2, 'b' <=> 'a');

// Saída (execução real):
// bool(true)
// bool(true)
// bool(true)
// bool(false)
// bool(true)
// bool(false)
// bool(false)
// bool(false)
// int(-1)
// int(1)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual nome de variável é válido em PHP?', 'a', [
          '$total_pedidos',
          'total_pedidos, pois o cifrão é opcional quando o nome tem mais de uma palavra',
          '$2pedidos, já que nomes de variáveis podem começar com número',
          '$total-pedidos, pois o hífen é aceito como separador de palavras'
        ], 'Variáveis começam com $ seguido de letra ou _, e só contêm letras, números e _. Hífen seria lido como subtração e começar com número não é permitido.'),
        mcq('q2', 'Qual é o resultado de var_dump(\'0\' == false) e var_dump(\'0\' === false), respectivamente?', 'd', [
          'bool(false) nos dois, pois um texto não é igual a um booleano',
          'bool(true) nos dois, pois \'0\' e false representam o mesmo valor',
          'bool(false) e bool(true), pois o === é mais permissivo que o ==',
          'bool(true) e bool(false), porque == converte tipos e === também compara o tipo'
        ], '\'0\' vira false ao converter para bool, então == dá true; === vê tipos diferentes (string e bool) e dá false.'),
        mcq('q3', 'O que acontece ao chamar soma(2, \'3\') quando a função declara int $b e o arquivo NÃO tem strict_types?', 'c', [
          'O PHP lança TypeError, pois uma string nunca é aceita onde se espera int',
          'O PHP trata \'3\' como texto e concatena, devolvendo \'23\'',
          'O PHP converte \'3\' para o inteiro 3 e a função funciona',
          'O PHP ignora o parâmetro e usa o valor padrão 0'
        ], 'No modo fraco o PHP converte valores escalares compatíveis (texto numérico para int). Com strict_types ativado o mesmo código lançaria TypeError.'),
        fill('q4', 'Complete o operador que compara valor E tipo.', `var_dump(10 ___ '10'); // bool(false)`, ['==='], '=== não converte tipos: 10 (int) e \'10\' (string) são diferentes.'),
        mcq('q5', 'Um formulário envia a idade \'25\' (sempre chega como texto). Qual cuidado antes de usar o valor como número?', 'b', [
          'Não é preciso cuidado: o PHP já entrega o valor como int quando o campo é do tipo number no HTML',
          'Validar com is_numeric ou filter_var e só então converter, em vez de confiar em (int) direto',
          'Converter com (int) sem validar, pois valores inválidos viram erro e o PHP interrompe o script',
          'Comparar com == contra o texto esperado, que já garante que o dado é seguro'
        ], 'Dados externos chegam como texto e podem ser qualquer coisa; (int)\'abc\' vira 0 sem avisar. Validar antes evita aceitar lixo como se fosse um número.'),
        mcq('q6', 'Por que não se deve comparar floats com ==, como em 0.1 + 0.2 == 0.3?', 'd', [
          'Porque o operador == só funciona com inteiros e textos, nunca com decimais',
          'Porque o PHP converte os floats para string antes de comparar e o ponto atrapalha',
          'Porque 0.1 e 0.2 são valores inválidos e geram erro de tipo no PHP 8',
          'Floats são aproximações binárias, e a soma pode diferir em frações minúsculas'
        ], 'A representação binária não guarda 0.1 e 0.2 exatamente. Compare com tolerância ou use inteiros (centavos) para dinheiro.'),
        mcq('q7', 'Qual destes valores vira false ao ser convertido para bool?', 'a', [
          'A string \'0\'',
          'A string \'0.0\'',
          'A string \'false\'',
          'O array [0]'
        ], '\'0\' é um dos valores falsos do PHP. \'0.0\' e \'false\' são textos não vazios e diferentes de \'0\', logo viram true; um array com elemento também é true.'),
        fill('q8', 'Complete a função que mostra tipo E valor de uma variável, usada para depurar.', `___($preco);`, ['var_dump'], 'var_dump exibe o tipo e o valor (gettype mostra só o tipo; echo perde a distinção entre false e \'\').')
      ]
    },
    {
      id: 'phb-05-operadores-e-strings',
      title: 'Operadores e strings',
      goal: 'Usar operadores aritméticos, de comparação, spaceship e ??; montar strings com concatenação, interpolação e heredoc; usar funções de string e mb_* com acentos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Operadores aritméticos e de comparação',
            'Aritméticos: + - * / (a divisão devolve float quando não é exata), % (resto), ** (potência) e intdiv() para divisão inteira. Comparação: == != === !== < > <= >=, e o operador spaceship <=>, que devolve -1, 0 ou 1 conforme o primeiro valor seja menor, igual ou maior; ele é a base das funções de ordenação. Atribuição composta: +=, -=, .=, ++ e --. Dividir por zero com / lança DivisionByZeroError no PHP 8.',
            `<?php
echo 7 + 2, ' ', 7 % 3, ' ', 2 ** 10, ' ', 7 / 2, ' ', intdiv(7, 2), "\\n";
$x = 10; $x += 5; $x++;
echo $x, "\\n";
var_dump(1 <=> 2, 2 <=> 2, 3 <=> 2);
var_dump('a' < 'b', 10 > 9);

// Saída (execução real):
// 9 1 1024 3.5 3
// 16
// int(-1)
// int(0)
// int(1)
// bool(true)
// bool(true)`
          ),
          sl(
            'Null coalescing (??) e ternário',
            'O operador ?? devolve o valor da esquerda se ele existir e não for null; senão, o da direita. Não emite aviso para chaves ou variáveis inexistentes, por isso é ideal para valores opcionais, como $_GET[\'pagina\'] ?? 1. O operador ??= atribui só se ainda for null. O ternário cond ? a : b escolhe entre dois valores, e a versão curta a ?: b usa a se for \'verdadeiro\' (cuidado: 0, \'\' e \'0\' são falsos, então ?: é diferente de ??).',
            `<?php
$config = ['tema' => 'escuro', 'itens' => 0];
echo $config['tema'] ?? 'claro', "\\n";
echo $config['idioma'] ?? 'pt-BR', "\\n";
echo $config['itens'] ?? 10, "\\n";
echo $config['itens'] ?: 10, "\\n";
$cache = null;
$cache ??= 'preenchido';
echo $cache, "\\n";

// Saída (execução real):
// escuro
// pt-BR
// 0
// 10
// preenchido`
          ),
          sl(
            'Concatenação, interpolação e heredoc',
            'Para montar texto: concatenação com o ponto (\'Olá, \' . $nome), interpolação dentro de aspas duplas (\'Olá, $nome\') e, para expressões ou chaves de array, as chaves (\'Total: {$pedido[\'total\']}\'). Aspas simples não interpolam. Textos longos de várias linhas usam heredoc (<<<TEXTO ... TEXTO;), que se comporta como aspas duplas, e nowdoc (<<<\'TEXTO\'), que se comporta como aspas simples (sem interpolar). O delimitador de fechamento define a indentação removida do bloco. Para formatar valores, sprintf() e number_format() são mais legíveis do que muitas concatenações.'
          ),
          sl(
            'Heredoc, sprintf e number_format',
            'O exemplo mostra interpolação com chaves, heredoc com indentação removida e formatação de números. number_format(valor, casas, separador decimal, separador de milhar) é para exibição: guarde dinheiro como inteiro de centavos e formate só ao mostrar.',
            `<?php
$pedido = ['cliente' => 'Ana', 'total' => 1234.5];
$total = number_format($pedido['total'], 2, ',', '.');
echo <<<TXT
    Cliente: {$pedido['cliente']}
    Total: R$ $total
    TXT;
echo "\\n", sprintf('%05.1f | %s | %d%%', 3.14159, 'ok', 50), "\\n";

// Saída (execução real):
// Cliente: Ana
// Total: R$ 1.234,50
// 003.1 | ok | 50%`
          ),
          sl(
            'Funções de string e o problema dos acentos',
            'Funções básicas: strlen (tamanho), trim, str_replace, str_contains, str_starts_with, substr, explode (texto para array) e implode (array para texto). ATENÇÃO: as funções clássicas contam BYTES, não caracteres. Em UTF-8 uma letra acentuada ocupa 2 bytes, então strlen(\'ação\') é 6 e substr pode cortar uma letra ao meio. Para texto com acentos use as funções multibyte da extensão mbstring: mb_strlen, mb_substr, mb_strtoupper, mb_str_split. Regra prática: texto de gente (nomes, mensagens) pede mb_*; protocolos e identificadores ASCII podem usar as clássicas. O resultado de strtoupper com acentos depende da versão do PHP, outro motivo para usar mb_strtoupper.',
            `<?php
$t = 'ação';
echo strlen($t), ' ', mb_strlen($t), "\\n";
echo mb_strtoupper($t), ' ', mb_substr($t, 0, 2), "\\n";
var_dump(str_contains('Programar em PHP', 'PHP'), str_starts_with('arquivo.php', 'arq'));
echo implode(' | ', explode(',', 'a,b,c')), "\\n";
echo trim('  espaços  '), '|', str_replace('PHP', 'Python', 'Amo PHP'), "\\n";

// Saída (execução real):
// 6 4
// AÇÃO aç
// bool(true)
// bool(true)
// a | b | c
// espaços|Amo Python`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual o valor de 7 % 3 e de intdiv(7, 2) em PHP, respectivamente?', 'b', [
          '2 e 3, porque o % devolve o quociente arredondado para cima',
          '1 e 3',
          '1 e 3.5, porque intdiv funciona como a divisão comum',
          '2.33 e 3, porque o % devolve o resultado decimal da divisão'
        ], '% devolve o resto (7 = 2*3 + 1) e intdiv devolve a parte inteira da divisão (3). A divisão com / daria 3.5.'),
        mcq('q2', 'O que devolve 3 <=> 2 e para que serve o operador?', 'c', [
          'true; ele só indica se o primeiro valor é maior que o segundo',
          '0; ele compara se os dois valores têm o mesmo tipo',
          '1; devolve -1, 0 ou 1 conforme a comparação, base da ordenação',
          '-1; ele devolve o valor menor entre os dois, para achar o mínimo'
        ], 'O spaceship devolve 1 quando o primeiro é maior, 0 quando iguais e -1 quando menor. O callback do usort usa exatamente essa convenção.'),
        mcq('q3', '$config = [\'itens\' => 0]; O que imprime echo $config[\'itens\'] ?? 10; e echo $config[\'itens\'] ?: 10;?', 'd', [
          '10 e 10, pois zero é considerado ausente em ambos os operadores',
          '0 e 0, pois os dois operadores só trocam o valor quando a chave não existe',
          '10 e 0, pois ?? troca valores falsos e ?: troca null',
          '0 e 10, pois ?? só troca quando é null e ?: troca para qualquer valor falso'
        ], '?? testa \'existe e não é null\' (0 existe), enquanto ?: testa \'verdadeiro\' (0 é falso). Para valores opcionais que podem ser 0, use ??.'),
        fill('q4', 'Complete o operador para usar \'pt-BR\' quando $idioma não existir ou for null.', `$lang = $idioma ___ 'pt-BR';`, ['??'], '?? (null coalescing) devolve o valor da direita quando a esquerda não existe ou é null, sem emitir aviso.'),
        mcq('q5', 'Qual a diferença entre strlen(\'ação\') e mb_strlen(\'ação\') em um arquivo UTF-8?', 'a', [
          'strlen conta bytes e devolve 6; mb_strlen conta caracteres e devolve 4',
          'Não há diferença: as duas devolvem 4, pois o PHP conta caracteres',
          'strlen devolve 4 e mb_strlen devolve 6, pois a versão multibyte conta bytes',
          'strlen dá erro com acentos e mb_strlen é a única que aceita letras fora do ASCII'
        ], 'As funções clássicas contam bytes; em UTF-8 \'ç\' e \'ã\' ocupam 2 bytes cada. mb_strlen conta caracteres.'),
        mcq('q6', 'Você precisa exibir os 3 primeiros caracteres de um nome que pode ter acento (por exemplo \'João\'). Qual função usar?', 'c', [
          'substr($nome, 0, 3), pois é a função padrão e resolve qualquer idioma',
          'strlen($nome), que corta o texto no terceiro caractere',
          'mb_substr($nome, 0, 3), porque respeita caracteres multibyte',
          'explode($nome, 3), que divide o nome em partes de tamanho igual'
        ], 'substr corta por bytes e pode partir \'ã\' ao meio, produzindo caractere inválido. mb_substr corta por caracteres.'),
        mcq('q7', 'Qual a diferença entre heredoc (<<<TXT) e nowdoc (<<<\'TXT\')?', 'd', [
          'O heredoc é só para HTML e o nowdoc só para SQL, por isso têm nomes diferentes',
          'O heredoc mantém o texto literal e o nowdoc interpola variáveis dentro das chaves',
          'Não há diferença, os dois são sinônimos e aceitam as mesmas variáveis',
          'O heredoc interpola variáveis e o nowdoc mantém o texto literal'
        ], 'Heredoc equivale a aspas duplas (interpola) e nowdoc equivale a aspas simples (literal), ambos para blocos de várias linhas.'),
        fill('q8', 'Complete a função que junta os itens de um array em um texto separado por vírgulas.', `echo ___(', ', ['a', 'b', 'c']); // a, b, c`, ['implode', 'join'], 'implode(separador, array) devolve a string; é o inverso de explode. join é um apelido de implode.')
      ]
    },
    {
      id: 'phb-06-controle-de-fluxo',
      title: 'Controle de fluxo',
      goal: 'Decidir e repetir com if/else, match, for, while, foreach, break, continue e o operador ternário, escolhendo match no lugar de switch quando possível.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'if, elseif e else',
            'O if executa um bloco quando a condição é verdadeira; elseif e else cobrem as demais opções, e só o PRIMEIRO bloco verdadeiro roda. Combine condições com && (e), || (ou) e ! (não). Em PHP existem também \'and\' e \'or\', mas eles têm precedência baixa e causam surpresas em atribuições; prefira && e ||. Lembre da lição de tipos: 0, \'\', \'0\', null e array vazio contam como falsos, então \'if ($nome)\' trata o texto vazio como falso, mas também o texto \'0\'. Quando a dúvida importa, compare de forma explícita ($nome === \'\').',
            `<?php declare(strict_types=1);
$nota = 7.5;
if ($nota >= 9) {
    echo "Excelente\\n";
} elseif ($nota >= 7) {
    echo "Aprovado\\n";
} else {
    echo "Recuperação\\n";
}
$nome = '0';
if (!$nome) {
    echo "o texto '0' conta como falso\\n";
}
if ($nome === '') {
    echo "vazio\\n";
} else {
    echo "não está vazio (comparação explícita)\\n";
}

// Saída (execução real):
// Aprovado
// o texto '0' conta como falso
// não está vazio (comparação explícita)`
          ),
          sl(
            'switch x match',
            'O switch compara com == (frouxo): \'1e1\' casa com o caso \'10\', porque os dois são números em notação diferente. Além disso, sem break o código \'cai\' para o caso seguinte (fall-through), um erro clássico. O match, do PHP 8, é uma EXPRESSÃO (devolve valor), compara com === (estrito), não tem fall-through e, se nenhum caso casa e não há default, lança UnhandledMatchError em vez de seguir em silêncio. Por isso é mais seguro: o valor inesperado vira erro visível, não bug escondido. Dá para agrupar valores (200, 201 => ...) e usar match (true) com condições.',
            `<?php declare(strict_types=1);
$entrada = '1e1';
switch ($entrada) {
    case '10':
        echo "switch: casou com '10' (comparação frouxa)\\n";
        break;
    default:
        echo "switch: nenhum caso\\n";
}
echo match ($entrada) {
    '10' => "match: casou com '10'\\n",
    default => "match: nenhum caso (usa ===)\\n",
};
$codigo = 404;
echo match (true) {
    $codigo >= 500 => 'erro do servidor',
    $codigo >= 400 => 'erro do cliente',
    default => 'sucesso',
}, "\\n";
try {
    echo match (500) { 200, 201 => 'ok', 404 => 'não encontrado' };
} catch (\\UnhandledMatchError $e) {
    echo 'sem caso: ', $e->getMessage(), "\\n";
}

// Saída (execução real):
// switch: casou com '10' (comparação frouxa)
// match: nenhum caso (usa ===)
// erro do cliente
// sem caso: Unhandled match case 500`
          ),
          sl(
            'Laços: for, while, do-while e foreach',
            'for é usado quando se sabe quantas voltas (inicialização; condição; passo). while repete enquanto a condição for verdadeira e pode nunca rodar; do-while roda o bloco ao menos uma vez e testa depois. foreach percorre arrays (e objetos iteráveis) sem índice manual e é o laço mais usado em PHP: foreach ($lista as $item) ou foreach ($lista as $chave => $valor). Cuide para o laço sempre terminar: em while, algo dentro do bloco precisa mudar a condição, senão o script fica preso até estourar o tempo limite.',
            `<?php
for ($i = 1; $i <= 3; $i++) {
    echo "for $i\\n";
}
$n = 3;
while ($n > 0) {
    echo "while $n\\n";
    $n--;
}
do {
    echo "do-while roda ao menos uma vez\\n";
} while (false);
$notas = ['Ana' => 8, 'Bia' => 6];
foreach ($notas as $nome => $nota) {
    echo "$nome: $nota\\n";
}

// Saída (execução real):
// for 1
// for 2
// for 3
// while 3
// while 2
// while 1
// do-while roda ao menos uma vez
// Ana: 8
// Bia: 6`
          ),
          sl(
            'break e continue',
            'break encerra o laço inteiro; continue pula para a próxima volta. Ambos aceitam um número para agir em laços aninhados: break 2 sai de dois níveis de uma vez, continue 2 volta ao próximo item do laço de fora. Use com moderação: muitos break e continue deixam o fluxo difícil de seguir; às vezes um if bem escrito ou uma função com return antecipado é mais claro.',
            `<?php
foreach (range(1, 10) as $n) {
    if ($n % 2 === 0) {
        continue;
    }
    if ($n > 7) {
        break;
    }
    echo $n, ' ';
}
echo "\\n";
for ($i = 1; $i <= 3; $i++) {
    for ($j = 1; $j <= 3; $j++) {
        if ($j === 2) {
            continue 2;
        }
        echo $i, $j, ' ';
    }
}
echo "\\n";

// Saída (execução real):
// 1 3 5 7
// 11 21 31`
          ),
          sl(
            'Ternário e retorno antecipado',
            'O ternário (condição ? valor_se_verdadeiro : valor_se_falso) escolhe entre dois valores em uma linha; é ótimo para casos simples. Encadear ternários sem parênteses é proibido no PHP 8; mesmo com parênteses fica ilegível: prefira match ou if. Outra técnica que reduz aninhamento: o retorno antecipado (early return), que trata os casos inválidos primeiro e sai da função, deixando o caminho feliz no final sem blocos else profundos. (Funções serão estudadas em detalhe na lição 8; aqui basta ver a ideia.)',
            `<?php declare(strict_types=1);
$idade = 20;
echo $idade >= 18 ? 'maior de idade' : 'menor de idade', "\\n";

function classificar(int $nota): string
{
    if ($nota < 0 || $nota > 10) {
        return 'inválida';
    }
    if ($nota >= 7) {
        return 'aprovado';
    }
    return 'reprovado';
}
echo classificar(11), ' ', classificar(8), ' ', classificar(4), "\\n";

// Saída (execução real):
// maior de idade
// inválida aprovado reprovado`
          )
        ]
      },
      questions: [
        mcq('q1', 'Dado $x = \'1e1\', o que acontece em switch ($x) { case \'10\': ... } e em match ($x) { \'10\' => ... }?', 'b', [
          'Os dois casam, pois \'1e1\' e \'10\' representam o mesmo valor numérico para o PHP',
          'O switch casa (comparação frouxa) e o match não casa (comparação estrita)',
          'Os dois deixam de casar, pois comparam o texto exatamente como foi escrito',
          'O match casa e o switch não casa, pois o match é a versão mais flexível do comando'
        ], 'switch usa == e converte textos numéricos; match usa === e exige o mesmo tipo e valor. Essa diferença é uma das razões de o match ser mais previsível.'),
        mcq('q2', 'Um match sem caso correspondente e sem default recebe o valor 500. O que acontece?', 'a', [
          'Lança UnhandledMatchError, tornando o valor inesperado visível',
          'Devolve null silenciosamente e o programa segue como se nada tivesse ocorrido',
          'Executa o primeiro caso da lista, como acontece num switch sem break',
          'Executa o último caso, porque o PHP assume que é o mais genérico'
        ], 'O match não deixa passar um valor sem tratamento: lança UnhandledMatchError. Isso é mais seguro que o switch, que simplesmente não faz nada.'),
        mcq('q3', 'Um programa tem dois laços aninhados e precisa voltar ao próximo item do laço de FORA quando uma condição ocorre no laço de dentro. Qual comando serve?', 'b', [
          'break 1, que encerra o laço de dentro e abandona de vez o laço de fora',
          'continue 2',
          'continue 1, que pula para o próximo item do laço de fora e ignora o de dentro',
          'break, que sai dos laços aninhados ao mesmo tempo, qualquer que seja o nível'
        ], 'continue 2 pula a volta atual dos DOIS níveis, indo ao próximo item do laço externo. break 2 sairia dos dois laços; continue sem número age só no laço mais interno.'),
        fill('q4', 'Complete a expressão que escolhe a mensagem pelo código, comparando com ===.', `$msg = ___ ($codigo) {
    200 => 'ok',
    default => 'erro',
};`, ['match'], 'match é uma expressão que devolve valor, compara estritamente e não precisa de break.'),
        mcq('q5', 'Qual laço executa o bloco pelo menos uma vez, mesmo que a condição seja falsa desde o início?', 'd', [
          'while, pois a condição é avaliada no fim de cada volta e o bloco já rodou uma vez',
          'for, pois executa a inicialização e o corpo antes de testar a condição',
          'foreach, pois percorre ao menos o primeiro elemento mesmo com o array vazio',
          'do-while, pois testa a condição só depois de executar o bloco'
        ], 'No do-while a condição vem depois do bloco. while e for testam antes, e foreach sobre array vazio não executa nada.'),
        mcq('q6', 'Qual a vantagem do retorno antecipado (early return) em uma função?', 'c', [
          'Faz a função executar mais rápido, pois o PHP pula automaticamente todo o restante do arquivo',
          'Permite que a função devolva vários tipos diferentes, como int e string ao mesmo tempo, sem declarar nada',
          'Trata casos inválidos primeiro e evita blocos else aninhados, deixando o caminho principal mais legível',
          'Dispensa a validação dos parâmetros, pois o retorno cobre qualquer entrada errada'
        ], 'Sair cedo nos casos inválidos reduz o aninhamento e mostra o fluxo normal no fim. Não muda o tipo de retorno nem substitui validação.'),
        mcq('q7', 'O que a expressão $idade >= 18 ? \'adulto\' : \'menor\' devolve quando $idade vale 15?', 'a', [
          '\'menor\', pois a condição é falsa e o ternário devolve o valor depois dos dois-pontos',
          '\'adulto\', pois o ternário devolve o primeiro valor quando a variável existe',
          'false, pois o ternário devolve o resultado booleano da condição, e não os textos',
          'Um erro, pois o ternário só aceita números como valores de retorno'
        ], 'O ternário escolhe o valor após ? se a condição for verdadeira e o valor após : se for falsa.'),
        fill('q8', 'Complete o comando que sai dos DOIS laços aninhados de uma vez.', `___ 2;`, ['break'], 'break com um número encerra esse número de laços aninhados; continue 2 só avança o laço externo.')
      ]
    },
    {
      id: 'phb-07-arrays',
      title: 'Arrays',
      goal: 'Criar e manipular arrays indexados e associativos, usar funções comuns, percorrer com foreach, desestruturar, usar spread e ordenar com sort e usort.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Indexados e associativos',
            'O array é a estrutura de dados central do PHP e serve como lista, dicionário, pilha e mais. Indexado: chaves numéricas automáticas a partir de 0 ([10, 20, 30]). Associativo: chaves escolhidas por você ([\'nome\' => \'Ana\']). Acrescentar no fim: $lista[] = valor. count() dá o tamanho, isset() testa se a chave existe e não é null, unset() remove. Arrays podem conter arrays (matrizes e registros). Acessar uma chave que não existe gera o aviso \'Undefined array key\', por isso se usa isset ou o operador ??. Chaves de texto numérico como \'1\' viram o inteiro 1.',
            `<?php
$cores = ['verde', 'azul'];
$cores[] = 'rosa';
echo count($cores), ' ', $cores[0], ' ', $cores[2], "\\n";

$pessoa = ['nome' => 'Ana', 'idade' => 30, 'tags' => ['dev', 'php']];
echo $pessoa['nome'], ' ', $pessoa['tags'][1], "\\n";
var_dump(isset($pessoa['email']), $pessoa['email'] ?? 'sem e-mail');
unset($pessoa['idade']);
echo implode(',', array_keys($pessoa)), "\\n";

// Saída (execução real):
// 3 verde rosa
// Ana php
// bool(false)
// string(10) "sem e-mail"
// nome,tags`
          ),
          sl(
            'Funções comuns de array',
            'in_array() procura um valor (use o terceiro parâmetro true para comparação estrita; sem ele vale a regra frouxa do ==). array_search() devolve a chave do valor. array_keys() e array_values() listam chaves e valores. array_key_exists() testa a chave mesmo quando o valor é null (isset devolveria false). array_merge() junta arrays; array_slice() recorta; array_unique() remove repetidos; array_sum() soma; array_reverse() inverte. A maioria devolve um array novo sem alterar o original.',
            `<?php
$n = [3, 1, '2', 3];
var_dump(in_array('1', $n), in_array('1e0', $n), in_array('1e0', $n, true));
echo array_search(3, $n), ' ', array_sum($n), "\\n";
echo implode(',', array_unique($n)), ' | ', implode(',', array_slice($n, 1, 2)), "\\n";
$dados = ['a' => null];
var_dump(isset($dados['a']), array_key_exists('a', $dados));
echo implode(',', array_merge([1, 2], [3, 4])), ' ', implode(',', array_reverse([1, 2, 3])), "\\n";

// Saída (execução real):
// bool(true)
// bool(true)
// bool(false)
// 0 9
// 3,1,2 | 1,2
// bool(false)
// bool(true)
// 1,2,3,4 3,2,1`
          ),
          sl(
            'foreach, desestruturação e spread',
            'foreach percorre valores ou pares chave => valor. A desestruturação extrai valores para variáveis: [$a, $b] = $lista; para arrays associativos use [\'nome\' => $nome] = $pessoa; funciona direto no foreach. O operador spread (...) espalha um array dentro de outro ou como argumentos: [...$a, ...$b] junta listas; desde o PHP 8.1 também aceita chaves de texto. Modificar o array dentro do foreach muda só a cópia, a menos que se use referência (&$valor), recurso que exige cuidado (a variável continua apontando para o último elemento depois do laço).',
            `<?php
$pedidos = [
    ['id' => 1, 'cliente' => 'Ana'],
    ['id' => 2, 'cliente' => 'Bia'],
];
foreach ($pedidos as ['id' => $id, 'cliente' => $cliente]) {
    echo "#$id $cliente\\n";
}
[$primeiro, , $terceiro] = ['a', 'b', 'c'];
echo $primeiro, $terceiro, "\\n";
$a = [1, 2]; $b = [3, 4];
echo implode(',', [...$a, ...$b, 5]), "\\n";
$padrao = ['cor' => 'azul', 'tam' => 'M'];
echo json_encode([...$padrao, 'tam' => 'G']), "\\n";

// Saída (execução real):
// #1 Ana
// #2 Bia
// ac
// 1,2,3,4,5
// {"cor":"azul","tam":"G"}`
          ),
          sl(
            'Ordenação: sort, ksort e usort',
            'sort() ordena valores e reindexa; rsort() inverte; asort() ordena por valor MANTENDO as chaves; ksort() ordena por chave. Atenção: essas funções alteram o array original (passado por referência) e devolvem true. Para critério próprio use usort() com uma função que devolve negativo, zero ou positivo, que é exatamente o que o operador <=> produz. Desde o PHP 8.0 a ordenação é estável (itens iguais mantêm a ordem original). Para ordenar por vários critérios, compare arrays com <=>.',
            `<?php
$n = [5, 3, 8, 1];
sort($n);
echo implode(',', $n), "\\n";
$preco = ['pão' => 5, 'café' => 12, 'leite' => 6];
asort($preco);
echo json_encode($preco, JSON_UNESCAPED_UNICODE), "\\n";
ksort($preco);
echo implode(',', array_keys($preco)), "\\n";
$pessoas = [['n' => 'Bia', 'i' => 25], ['n' => 'Ana', 'i' => 30], ['n' => 'Cid', 'i' => 25]];
usort($pessoas, fn($x, $y) => [$x['i'], $x['n']] <=> [$y['i'], $y['n']]);
echo implode(',', array_column($pessoas, 'n')), "\\n";

// Saída (execução real):
// 1,3,5,8
// {"pão":5,"leite":6,"café":12}
// café,leite,pão
// Bia,Cid,Ana`
          ),
          sl(
            'Boas práticas com arrays',
            '(1) Arrays são copiados por valor ao passar para funções ou atribuir: alterar a cópia não muda o original (o PHP só copia de fato quando necessário). (2) Prefira listas de registros com chaves nomeadas, mas, quando o formato é fixo e usado em vários lugares, uma classe (lição 10) documenta melhor que um array. (3) Teste existência com isset ou ?? antes de ler chaves que podem faltar, sobretudo dados vindos de fora. (4) Cuidado com in_array e array_search sem modo estrito: in_array(\'abc\', [0]) é false no PHP 8, mas in_array(\'1e1\', [\'10\']) é true. (5) Arrays grandes consomem memória: para processar milhões de itens, leia em partes. (6) Nunca confie na ordem de chaves vindas de entrada externa nem use chaves do usuário para montar nomes de arquivo ou consulta sem validar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Dado $a = [\'x\' => null]; o que devolvem isset($a[\'x\']) e array_key_exists(\'x\', $a)?', 'b', [
          'true e true, pois a chave existe e as duas funções só testam a existência',
          'false e true, pois isset descarta null e array_key_exists só olha a chave',
          'false e false, pois o valor é null e null significa ausência para as duas funções',
          'true e false, pois isset olha a chave e array_key_exists olha o valor'
        ], 'isset devolve false para null. array_key_exists confirma a chave mesmo que o valor seja null. Escolha conforme queira distinguir \'ausente\' de \'presente com null\'.'),
        mcq('q2', 'Como acrescentar o valor \'roxo\' ao fim do array $cores?', 'c', [
          '$cores->add(\'roxo\'); como em uma lista orientada a objetos',
          '$cores[count($cores) + 1] = \'roxo\'; pois o índice novo deve ser informado',
          '$cores[] = \'roxo\';',
          '$cores = \'roxo\'; pois a atribuição adiciona ao array existente'
        ], 'Os colchetes vazios acrescentam no próximo índice livre. Arrays comuns não têm métodos e atribuir um texto à variável substitui o array inteiro.'),
        mcq('q3', 'Qual a diferença entre sort() e asort() ao ordenar [\'b\' => 2, \'a\' => 1]?', 'a', [
          'sort descarta as chaves e reindexa; asort ordena por valor mantendo as chaves',
          'sort mantém as chaves e asort as descarta, reindexando o array de 0 em diante',
          'sort ordena pela chave e asort ordena pelo valor, e os dois preservam as chaves',
          'Não há diferença, asort é só o nome antigo de sort e funciona igual'
        ], 'sort reindexa e perde as chaves de texto; asort preserva a associação chave-valor, e ksort ordena pelas chaves.'),
        fill('q4', 'Complete a função que ordena com um critério escrito por você.', `___($lista, fn($a, $b) => $a <=> $b);`, ['usort'], 'usort recebe o array e uma função de comparação que devolve negativo, zero ou positivo, o que o <=> produz.'),
        mcq('q5', 'O que imprime echo implode(\',\', [...[1, 2], ...[3]]);?', 'd', [
          '1,2 e depois 3, pois o spread cria dois arrays separados em vez de um só',
          'Array,Array, pois o implode não aceita arrays espalhados por spread',
          'Um erro, pois o spread só funciona em chamadas de função, não dentro de colchetes',
          '1,2,3'
        ], 'O spread espalha os elementos dos arrays dentro do novo literal, resultando em [1, 2, 3].'),
        mcq('q6', 'O que o foreach ($pessoas as [\'id\' => $id]) { ... } faz?', 'a', [
          'Para cada elemento, extrai a chave \'id\' para a variável $id (desestruturação)',
          'Percorre a chave \'id\' do array externo, ignorando os demais elementos',
          'Cria um array novo contendo só os ids, sem executar o corpo do laço',
          'Lança erro, pois a desestruturação só é permitida em atribuições fora de laços'
        ], 'A desestruturação funciona no foreach e extrai valores de cada elemento para variáveis.'),
        mcq('q7', 'Em PHP 8, qual resultado esperar de in_array(\'1e1\', [\'10\']) sem o terceiro parâmetro?', 'b', [
          'false, pois os textos são diferentes caractere a caractere e o PHP compara texto com texto',
          'true, pois a comparação frouxa trata os dois textos como o número 10',
          'false, pois in_array usa comparação estrita no PHP 8',
          'Um aviso de tipo, pois \'1e1\' não é um valor válido para busca em array'
        ], 'Sem modo estrito vale o ==, e textos numéricos são comparados como números. Para evitar a surpresa, passe true como terceiro argumento.'),
        fill('q8', 'Complete o terceiro argumento que torna a busca estrita (valor E tipo).', `in_array('1', [1, 2, 3], ___); // false`, ['true'], 'Com true a comparação é estrita (===), então o texto \'1\' não é igual ao inteiro 1.')
      ]
    },
    {
      id: 'phb-08-funcoes',
      title: 'Funções',
      goal: 'Escrever funções com parâmetros e retornos tipados, nullable e union types, valores padrão, argumentos nomeados, arrow functions, escopo e passagem por valor x referência.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Funções com tipos',
            'Uma função agrupa um comportamento com nome: function nome(tipo $param): tipoRetorno { ... }. Declare o tipo de cada parâmetro e do retorno: o PHP valida (com strict_types, de forma estrita) e a leitura fica clara. void significa que a função não devolve nada. Funções devem fazer UMA coisa, ter nome de verbo e evitar efeitos escondidos (alterar variáveis globais, imprimir no meio de um cálculo). Para devolver mais de um valor, devolva um array e desestruture na chamada.',
            `<?php declare(strict_types=1);

function areaRetangulo(float $largura, float $altura): float
{
    return $largura * $altura;
}

function saudar(string $nome): void
{
    echo "Olá, $nome!\\n";
}

function minMax(array $n): array
{
    return [min($n), max($n)];
}

echo areaRetangulo(3, 4.5), "\\n";
saudar('Ana');
[$menor, $maior] = minMax([4, 9, 2]);
echo "$menor $maior\\n";

// Saída (execução real):
// 13.5
// Olá, Ana!
// 2 9`
          ),
          sl(
            'Nullable, union, padrão, nomeados e variádicos',
            '?int significa \'int ou null\' (nullable). int|string é um union type: aceita qualquer um dos dois. Um valor padrão (= valor) torna o parâmetro opcional; parâmetros opcionais vão por último. Argumentos nomeados (PHP 8) permitem chamar pelo nome, em qualquer ordem, o que deixa chamadas com muitos opcionais legíveis: criarUsuario(nome: \'Ana\', ativo: false). Um parâmetro variádico (...$itens) recebe quantos argumentos vierem, como array. Cuidado: ao renomear um parâmetro de uma função pública, quem usa argumentos nomeados quebra.',
            `<?php declare(strict_types=1);

function descrever(int|string $id, ?string $apelido = null, bool $ativo = true): string
{
    $a = $apelido ?? 'sem apelido';
    $s = $ativo ? 'ativo' : 'inativo';
    return "$id / $a / $s";
}

echo descrever(7), "\\n";
echo descrever('x9', 'Aninha'), "\\n";
echo descrever(id: 3, ativo: false), "\\n";

function somar(int ...$nums): int
{
    return array_sum($nums);
}
echo somar(1, 2, 3), ' ', somar(), "\\n";

// Saída (execução real):
// 7 / sem apelido / ativo
// x9 / Aninha / ativo
// 3 / sem apelido / inativo
// 6 0`
          ),
          sl(
            'Arrow functions e escopo',
            'Variáveis criadas dentro de uma função são locais: não enxergam as de fora, nem vice-versa. Isso é uma proteção, e o jeito certo de passar dados é por parâmetro e retorno (evite a palavra global). A arrow function (fn) é uma função curta de uma expressão que captura automaticamente, POR VALOR, as variáveis do escopo em que foi criada: fn($x) => $x * $fator. Já a função anônima completa (function () use ($fator) {...}) é vista na lição de callbacks. Uma variável static dentro da função mantém o valor entre chamadas da MESMA requisição.',
            `<?php declare(strict_types=1);
$fator = 10;

function semAcesso(): string
{
    return isset($fator) ? 'vê $fator' : 'não vê $fator';
}
echo semAcesso(), "\\n";

$multiplica = fn(int $x): int => $x * $fator;
echo $multiplica(4), "\\n";

function contador(): int
{
    static $n = 0;
    return ++$n;
}
echo contador(), contador(), contador(), "\\n";

// Saída (execução real):
// não vê $fator
// 40
// 123`
          ),
          sl(
            'Valor x referência',
            'Por padrão os argumentos são passados POR VALOR: a função recebe uma cópia e alterá-la não muda a variável de quem chamou (vale para int, string e arrays). Com & na declaração (array &$lista) o argumento é passado por referência e a alteração aparece fora. Referências funcionam, mas escondem efeitos colaterais; na maior parte dos casos é mais claro DEVOLVER o novo valor. Objetos são diferentes: a variável guarda um identificador do objeto, então alterar suas propriedades dentro da função afeta o objeto original (lição 10).',
            `<?php declare(strict_types=1);

function adicionaPorValor(array $lista): array
{
    $lista[] = 'novo';
    return $lista;
}

function adicionaPorReferencia(array &$lista): void
{
    $lista[] = 'novo';
}

$a = ['x'];
adicionaPorValor($a);
echo count($a), "\\n";
$a = adicionaPorValor($a);
echo count($a), "\\n";
adicionaPorReferencia($a);
echo count($a), "\\n";

// Saída (execução real):
// 1
// 2
// 3`
          ),
          sl(
            'Boas práticas e erro comum',
            '(1) Sempre declare tipos de parâmetros e retorno; com strict_types, chamadas erradas falham cedo com TypeError. (2) Um parâmetro não nullable recebendo null lança TypeError: se null é aceitável, escreva ?tipo explicitamente. (3) Prefira parâmetros pequenos e nomeados a longas listas posicionais; se passar de quatro ou cinco, considere um objeto. (4) Valide as entradas externas na borda do sistema e deixe as funções internas confiarem nos tipos. (5) Documente com um comentário curto o que a função faz e por quê, não como. (6) Funções que só calculam (mesma entrada, mesma saída, sem efeitos) são as mais fáceis de testar. Erro comum: alterar um parâmetro por referência sem perceber; revise sempre o & na assinatura.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa o tipo ?string em um parâmetro?', 'd', [
          'Aceita qualquer tipo de valor, pois o ponto de interrogação desliga a verificação',
          'Torna o parâmetro opcional, de modo que a chamada pode omiti-lo',
          'Aceita uma string ou um array de strings, como uma lista',
          'Aceita uma string ou null'
        ], '?T é a forma curta de T|null. Não deixa o parâmetro opcional (isso exige valor padrão) nem aceita outros tipos.'),
        mcq('q2', 'Uma função declara function f(int $a, int $b = 2) e a chamada é f(b: 5, a: 1). O que acontece?', 'c', [
          'Dá erro, pois os argumentos precisam seguir a ordem posicional da declaração',
          'Funciona, mas troca os valores, e $a recebe 5 e $b recebe 1',
          'Funciona: argumentos nomeados podem ser passados em qualquer ordem',
          'Dá erro, pois só parâmetros com valor padrão podem ser chamados pelo nome'
        ], 'Com argumentos nomeados a associação é pelo nome, não pela posição. Isso deixa chamadas com muitos opcionais mais legíveis.'),
        mcq('q3', '$fator = 10; function f() { return $fator; } O que ocorre ao chamar f()?', 'a', [
          'A função não enxerga $fator (escopo local): gera aviso de variável indefinida e devolve null',
          'Devolve 10, pois toda variável criada fora de funções fica visível para elas',
          'Devolve 10, mas só se o arquivo usar declare(strict_types=1)',
          'Lança um TypeError, pois a variável não foi passada com tipo'
        ], 'Funções têm escopo próprio. Dados externos entram por parâmetro (ou, em arrow functions, por captura automática). O correto é passar $fator como argumento.'),
        fill('q4', 'Complete o símbolo que faz o parâmetro ser passado por referência.', `function adicionar(array ___$lista): void { $lista[] = 1; }`, ['&'], 'O & antes do parâmetro faz a função alterar a variável original, e não uma cópia.'),
        mcq('q5', 'Qual a principal característica de uma arrow function (fn)?', 'b', [
          'Permite várias instruções e altera diretamente as variáveis do escopo externo, por referência',
          'Função curta de uma expressão que captura variáveis externas por valor',
          'Só pode ser usada dentro de classes, como método de um objeto',
          'Executa mais rápido que uma função comum porque dispensa tipos'
        ], 'fn() => expressão captura as variáveis que usa, por valor. Não altera as originais e comporta uma única expressão.'),
        mcq('q6', 'Com strict_types ligado, o que acontece em function f(int $n) {} f(null);?', 'c', [
          'Nada: o null é convertido em 0 e a função executa normalmente',
          'Um aviso (Warning) e a execução continua com $n igual a null',
          'TypeError, pois null não é int; para aceitar null o tipo deveria ser ?int',
          'O PHP ignora o tipo declarado quando o valor é null, em qualquer modo'
        ], 'Tipos não nullable rejeitam null. O null só é aceito com ?int ou int|null.'),
        mcq('q7', 'Uma função precisa \'aumentar\' uma lista e o código fica mais claro e fácil de testar. Qual abordagem é geralmente preferida?', 'd', [
          'Usar variáveis globais para guardar a lista, de modo que as funções a vejam',
          'Passar o array por referência em cada função, pois é mais rápido e mais explícito',
          'Declarar a lista com static dentro da função para que ela cresça a cada chamada',
          'Receber o array e devolver o novo array, em vez de alterar o original por referência'
        ], 'Devolver o resultado deixa o fluxo explícito, sem efeitos escondidos. Globais e referências espalham dependências ocultas; static mistura estado com a função.'),
        fill('q8', 'Complete o tipo de retorno de uma função que não devolve nada.', `function registrar(string $msg): ___ { echo $msg; }`, ['void'], 'void indica que a função não retorna valor; tentar usar o retorno dela é erro.')
      ]
    },
    {
      id: 'phb-09-funcoes-de-array-e-callbacks',
      title: 'Funções de array e callbacks',
      goal: 'Transformar dados com array_map, array_filter e array_reduce, usar closures com use, first-class callable e composição, comparando com loops.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Callbacks e array_map',
            'Um callback é uma função passada como argumento, para quem a recebe chamar. array_map($callback, $array) aplica o callback a cada elemento e devolve um array NOVO com os resultados, na mesma ordem e com as mesmas chaves (em listas). Ele transforma 1 para 1: se entram 5 elementos, saem 5. O callback pode ser uma arrow function, uma função anônima ou o nome de uma função existente. Com dois arrays, o callback recebe um elemento de cada.',
            `<?php declare(strict_types=1);
$precos = [1000, 2500, 399];
$comImposto = array_map(fn(int $c): int => (int) round($c * 1.1), $precos);
echo implode(',', $comImposto), "\\n";
echo implode(',', array_map('strtoupper', ['a', 'b'])), "\\n";
echo implode(',', array_map(fn($a, $b) => $a . $b, ['x', 'y'], [1, 2])), "\\n";

// Saída (execução real):
// 1100,2750,439
// A,B
// x1,y2`
          ),
          sl(
            'array_filter e a pegadinha das chaves',
            'array_filter($array, $callback) mantém só os elementos para os quais o callback devolve verdadeiro. Ele PRESERVA as chaves originais: filtrar [1, 2, 3, 4] pelos pares dá [1 => 2, 3 => 4], e isso surpreende quem espera uma lista nova. Para reindexar, envolva com array_values(). Sem callback, remove todos os valores \'falsos\' (0, \'\', null, []). O modo ARRAY_FILTER_USE_KEY passa a chave ao callback e ARRAY_FILTER_USE_BOTH passa valor e chave.',
            `<?php declare(strict_types=1);
$n = [1, 2, 3, 4, 5, 6];
$pares = array_filter($n, fn(int $x): bool => $x % 2 === 0);
echo json_encode($pares), "\\n";
echo json_encode(array_values($pares)), "\\n";
echo json_encode(array_filter([0, 'a', '', null, 5])), "\\n";
$preco = ['pão' => 5, 'café' => 12];
echo json_encode(array_filter($preco, fn($v, $k) => $v > 6 && $k !== 'x', ARRAY_FILTER_USE_BOTH), JSON_UNESCAPED_UNICODE), "\\n";

// Saída (execução real):
// {"1":2,"3":4,"5":6}
// [2,4,6]
// {"1":"a","4":5}
// {"café":12}`
          ),
          sl(
            'array_reduce e closures com use',
            'array_reduce($array, $callback, $inicial) reduz o array a UM valor: o callback recebe o acumulado e o elemento atual e devolve o novo acumulado. Serve para somas, contagens agrupadas, montagem de textos. O valor inicial importa: com array vazio é o que o reduce devolve. Uma função anônima (closure) NÃO enxerga as variáveis de fora sozinha: você as lista em use ($taxa) e elas são copiadas no momento da criação. Para alterar a variável externa de dentro da closure seria preciso use (&$x), recurso que complica o fluxo e deve ser evitado. Arrow functions capturam sozinhas, por valor.',
            `<?php declare(strict_types=1);
$itens = [['n' => 'pão', 'q' => 2, 'p' => 500], ['n' => 'café', 'q' => 1, 'p' => 1200]];
$total = array_reduce($itens, fn(int $acc, array $i): int => $acc + $i['q'] * $i['p'], 0);
echo $total, "\\n";
echo array_reduce([], fn($a, $b) => $a + $b, 0), "\\n";

$desconto = 10;
$aplica = function (int $v) use ($desconto): int {
    return intdiv($v * (100 - $desconto), 100);
};
$desconto = 50;
echo $aplica(1000), "\\n";

// Saída (execução real):
// 2200
// 0
// 900`
          ),
          sl(
            'First-class callable e callables em texto',
            'Desde o PHP 8.1, a sintaxe nome(...) cria uma função a partir de uma função existente, sem executá-la: strlen(...) é um objeto Closure. Funciona com métodos ($obj->metodo(...)) e métodos estáticos (Classe::metodo(...)). Substitui os callables antigos escritos como texto (\'strtoupper\') ou array ([$obj, \'metodo\']), que o editor e as ferramentas de análise não conseguem checar. Use a forma nova sempre que o ambiente suportar.',
            `<?php declare(strict_types=1);
$tamanho = strlen(...);
echo $tamanho('abcde'), "\\n";

final class Formatador
{
    public function __construct(private string $prefixo) {}
    public function aplicar(string $t): string { return $this->prefixo . $t; }
}
$f = new Formatador('> ');
echo implode(' ', array_map($f->aplicar(...), ['a', 'b'])), "\\n";
echo implode(',', array_map(trim(...), [' x ', ' y'])), "\\n";

// Saída (execução real):
// 5
// > a > b
// x,y`
          ),
          sl(
            'Composição e pipeline',
            'Compor funções é encadear pequenas funções onde a saída de uma vira a entrada da próxima. Em vez de um laço grande que filtra, transforma e soma tudo junto, você escreve passos nomeados e testáveis. Uma função compor() recebe funções e devolve uma nova função. Critério de escolha: use array_map/filter/reduce quando a intenção fica mais clara que o laço; use foreach quando precisar de break, de vários efeitos por passo ou de desempenho em grandes volumes, pois cada callback é uma chamada de função. Nada impede combinar os dois estilos.',
            `<?php declare(strict_types=1);
function compor(callable ...$fs): Closure
{
    return fn($x) => array_reduce($fs, fn($acc, $f) => $f($acc), $x);
}

$limpar = compor(trim(...), strtolower(...), fn(string $s): string => str_replace(' ', '-', $s));
echo $limpar('  Meu Primeiro Artigo '), "\\n";

$n = [1, 2, 3, 4, 5, 6];
$soma = array_sum(array_map(fn($x) => $x * $x, array_filter($n, fn($x) => $x % 2 === 0)));
echo $soma, "\\n";

$soma2 = 0;
foreach ($n as $x) {
    if ($x % 2 === 0) {
        $soma2 += $x * $x;
    }
}
echo $soma2, "\\n";

// Saída (execução real):
// meu-primeiro-artigo
// 56
// 56`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que faz array_map(fn($x) => $x * 2, [1, 2, 3])?', 'c', [
          'Altera o array original in-place e devolve true, como fazem as funções de ordenação',
          'Devolve só o último resultado, 6, pois reduz o array a um valor',
          'Devolve um novo array [2, 4, 6], sem alterar o original',
          'Devolve [2, 4, 6] e remove os elementos do array original'
        ], 'array_map transforma 1 para 1 e devolve um array novo. Quem reduz a um valor é array_reduce e quem altera in-place são funções como sort.'),
        mcq('q2', 'O que devolve array_filter([1, 2, 3, 4], fn($x) => $x % 2 === 0)?', 'd', [
          '[0 => 2, 1 => 4], pois o PHP reindexa a lista automaticamente depois de filtrar',
          '[2, 4] como lista, e os índices originais são perdidos sem qualquer rastro',
          'true, pois o filtro só diz se algum elemento passou na condição',
          '[1 => 2, 3 => 4], mantendo as chaves originais'
        ], 'array_filter preserva as chaves. Para obter uma lista reindexada, use array_values(array_filter(...)).'),
        mcq('q3', 'Uma closure function (int $v) { return $v - $desconto; } falha com variável indefinida. Qual a correção?', 'b', [
          'Adicionar a palavra global dentro do corpo da função anônima, que a deixa enxergar tudo',
          'Declarar use ($desconto) na closure, pois ela não captura o escopo externo sozinha',
          'Declarar $desconto com a palavra static fora da função, o que a torna visível dentro de qualquer função do arquivo',
          'Converter $desconto para string antes de usá-la dentro da função'
        ], 'Closures completas precisam de use para capturar variáveis do escopo externo. global é desencorajado por esconder dependências e static fora de função não altera o escopo das funções.'),
        fill('q4', 'Complete o argumento que passa o valor inicial 0 para a soma.', `$t = array_reduce($n, fn($acc, $x) => $acc + $x, ___);`, ['0'], 'O terceiro argumento do array_reduce é o acumulador inicial; com array vazio é o valor devolvido.'),
        mcq('q5', 'O que significa strlen(...) no PHP 8.1 ou superior?', 'a', [
          'Cria um Closure a partir da função strlen, sem chamá-la ainda',
          'Chama strlen sem argumentos e devolve 0, como atalho de função vazia',
          'Espalha os argumentos recebidos usando o operador spread dentro de strlen',
          'É sintaxe inválida: as reticências só existem na declaração de parâmetros variádicos'
        ], 'É a sintaxe first-class callable: transforma uma função existente em um objeto Closure reutilizável, checável por ferramentas.'),
        mcq('q6', 'Qual a vantagem principal de um pipeline com array_map/filter/reduce em relação a um laço único?', 'd', [
          'É mais rápido, porque o PHP otimiza cada callback em código nativo',
          'Permite usar break e continue entre os passos, algo que o foreach não oferece',
          'Elimina o uso de memória, pois o PHP não cria arrays intermediários',
          'Cada passo tem uma intenção clara, é pequeno e pode ser testado separadamente'
        ], 'A legibilidade e a testabilidade são o ganho. Não é automaticamente mais rápido, cria arrays intermediários e não oferece break entre os passos.'),
        mcq('q7', 'array_reduce([], fn($a, $b) => $a + $b, 100) devolve...', 'a', [
          '100, pois sem elementos o reduce devolve o valor inicial',
          '0, pois não há nada para somar e o inicial é ignorado em arrays vazios',
          'null, pois o callback não é chamado e não há resultado',
          'Um erro, pois array_reduce não aceita um array vazio'
        ], 'O acumulador começa no valor inicial e só muda se houver elementos; com array vazio ele é devolvido intacto.'),
        fill('q8', 'Complete a função que reindexa um array e descarta as chaves antigas.', `$lista = ___(array_filter($n, $cond));`, ['array_values'], 'array_values devolve só os valores, com índices 0, 1, 2..., resolvendo a pegadinha das chaves preservadas.')
      ]
    },
    {
      id: 'phb-10-orientacao-a-objetos-basica',
      title: 'Orientação a objetos: o básico',
      goal: 'Criar classes e objetos com propriedades tipadas, métodos, constructor promotion, $this, visibilidade, readonly e static.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Classes, objetos e propriedades tipadas',
            'Uma classe é o molde (quais dados e quais comportamentos); um objeto é uma instância criada com new. Propriedades são as variáveis do objeto e métodos são suas funções. Dentro de um método, $this é o próprio objeto que está sendo usado, e acessa-se com a seta: $this->nome. Declare o tipo das propriedades (public string $nome): o PHP recusa valores de outro tipo, e com strict_types a recusa é estrita. O método especial __construct roda ao criar o objeto e deve deixá-lo em um estado válido.',
            `<?php declare(strict_types=1);

class Produto
{
    public string $nome;
    public int $precoCentavos;

    public function __construct(string $nome, int $precoCentavos)
    {
        $this->nome = $nome;
        $this->precoCentavos = $precoCentavos;
    }

    public function precoFormatado(): string
    {
        return 'R$ ' . number_format($this->precoCentavos / 100, 2, ',', '.');
    }
}

$p = new Produto('Caneta', 350);
echo $p->nome, ' custa ', $p->precoFormatado(), "\\n";
var_dump($p instanceof Produto);
try {
    $p->precoCentavos = 'barato';
} catch (TypeError $e) {
    echo "a propriedade tipada recusou um texto\\n";
}

// Saída (execução real):
// Caneta custa R$ 3,50
// bool(true)
// a propriedade tipada recusou um texto`
          ),
          sl(
            'Constructor promotion e visibilidade',
            'A promoção de propriedades no construtor declara e atribui de uma vez: __construct(private string $titular) cria a propriedade e já a preenche, eliminando código repetitivo. Visibilidade controla quem acessa: public (qualquer código), protected (a classe e as que herdam dela) e private (só a própria classe). A regra de ouro é o ENCAPSULAMENTO: propriedades private, e alterações só por métodos que validam as regras (ex.: não aceitar depósito negativo). Assim o objeto nunca fica em estado inválido por descuido de quem o usa.',
            `<?php declare(strict_types=1);

class Conta
{
    public function __construct(
        private string $titular,
        private int $saldoCentavos = 0,
    ) {}

    public function depositar(int $centavos): void
    {
        if ($centavos <= 0) {
            throw new InvalidArgumentException('valor deve ser positivo');
        }
        $this->saldoCentavos += $centavos;
    }

    public function saldo(): int
    {
        return $this->saldoCentavos;
    }
}

$c = new Conta('Ana');
$c->depositar(500);
echo $c->saldo(), "\\n";
try {
    echo $c->saldoCentavos;
} catch (Error $e) {
    echo $e->getMessage(), "\\n";
}
try {
    $c->depositar(-1);
} catch (InvalidArgumentException $e) {
    echo $e->getMessage(), "\\n";
}

// Saída (execução real):
// 500
// Cannot access private property Conta::$saldoCentavos
// valor deve ser positivo`
          ),
          sl(
            'readonly: objetos imutáveis',
            'Uma propriedade readonly só pode ser atribuída UMA vez (normalmente no construtor) e depois não muda. Objetos imutáveis eliminam uma classe inteira de bugs, pois ninguém os altera sem querer, e são fáceis de compartilhar. Para \'mudar\', crie uma cópia modificada (padrão \'with\'). readonly exige propriedade tipada. Combine com constructor promotion: public function __construct(public readonly int $x). É a escolha padrão para valores como dinheiro, coordenadas e datas.',
            `<?php declare(strict_types=1);

final class Ponto
{
    public function __construct(
        public readonly int $x,
        public readonly int $y,
    ) {}

    public function comX(int $novoX): self
    {
        return new self($novoX, $this->y);
    }
}

$p = new Ponto(1, 2);
try {
    $p->x = 5;
} catch (Error $e) {
    echo $e->getMessage(), "\\n";
}
$q = $p->comX(9);
echo $p->x, ' ', $q->x, "\\n";

// Saída (execução real):
// Cannot modify readonly property Ponto::$x
// 1 9`
          ),
          sl(
            'static e constantes de classe',
            'Membros static pertencem à CLASSE, não a cada objeto: acessam-se com Classe::membro (ou self:: dentro da classe) e existem uma vez só. Constantes de classe (const NOME = valor;) também. Servem para valores fixos e para métodos auxiliares que não dependem de dados do objeto. Cuidado: propriedades static são estado global disfarçado (difícil de testar) e, em PHP tradicional, valem só dentro da requisição atual. Use poucas, e nunca para guardar dados de usuário.',
            `<?php declare(strict_types=1);

class Contador
{
    public const PREFIXO = 'ID-';
    private static int $total = 0;

    public static function proximo(): string
    {
        self::$total++;
        return self::PREFIXO . self::$total;
    }
}

echo Contador::proximo(), ' ', Contador::proximo(), ' ', Contador::PREFIXO, "\\n";

// Saída (execução real):
// ID-1 ID-2 ID-`
          ),
          sl(
            'Objetos são passados como identificadores',
            'Atribuir ou passar um objeto não o copia: as duas variáveis apontam para o MESMO objeto. Alterar uma propriedade por uma variável aparece na outra. Para obter uma cópia independente use clone (cópia rasa: objetos aninhados continuam compartilhados). Isso difere de arrays e valores simples, que são copiados. É a razão de preferir objetos imutáveis (readonly) quando o objeto é compartilhado entre partes do programa.',
            `<?php declare(strict_types=1);

class Caixa
{
    public function __construct(public int $itens = 0) {}
}

$a = new Caixa(1);
$b = $a;
$b->itens = 5;
echo $a->itens, "\\n";
$c = clone $a;
$c->itens = 9;
echo $a->itens, ' ', $c->itens, "\\n";

function adiciona(Caixa $x): void
{
    $x->itens++;
}
adiciona($a);
echo $a->itens, "\\n";

// Saída (execução real):
// 5
// 5 9
// 6`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a diferença entre uma classe e um objeto?', 'b', [
          'A classe é uma instância concreta com valores e o objeto é o molde que a descreve',
          'A classe é o molde; o objeto é uma instância criada com new',
          'Não há diferença: os dois termos significam a mesma coisa em PHP',
          'A classe existe só em tempo de compilação e o objeto só é criado quando o arquivo é salvo'
        ], 'A classe descreve a estrutura; cada new cria um objeto com seus próprios valores de propriedades.'),
        mcq('q2', 'Em class Conta { public function __construct(private int $saldo = 0) {} }, o que a palavra private faz ali?', 'c', [
          'Restringe o parâmetro $saldo ao construtor, e a propriedade não é criada na classe',
          'Torna a classe inteira privada, de modo que ninguém consegue criá-la com new',
          'Declara a propriedade $saldo e a atribui automaticamente, acessível só de dentro da classe',
          'Faz o valor $saldo ser guardado em um arquivo privado fora da memória'
        ], 'A promoção cria a propriedade e a inicializa com o parâmetro. A visibilidade private impede acesso externo direto.'),
        mcq('q3', 'Dado $a = new Caixa(1); $b = $a; $b->itens = 5; qual o valor de $a->itens?', 'b', [
          '1, porque $b recebeu uma cópia independente do objeto no momento da atribuição',
          '5, porque $a e $b apontam para o mesmo objeto',
          '0, porque a atribuição entre objetos reinicia as propriedades',
          'Um erro, pois não se pode atribuir um objeto a duas variáveis'
        ], 'Variáveis de objeto guardam o identificador do objeto. Para uma cópia independente use clone.'),
        fill('q4', 'Complete a palavra que faz a propriedade ser atribuída uma só vez e depois não mudar.', `public function __construct(public ___ int $x) {}`, ['readonly'], 'readonly impede nova atribuição depois da inicialização, base dos objetos imutáveis.'),
        mcq('q5', 'Por que tornar as propriedades private e alterá-las por métodos que validam (ex.: depositar)?', 'a', [
          'Para o objeto não ficar em estado inválido, centralizando as regras em um só lugar',
          'Porque propriedades public são mais lentas que private na leitura',
          'Porque o PHP só permite chamar métodos em classes com propriedades privadas',
          'Porque private criptografa os valores guardados na memória do servidor'
        ], 'Encapsulamento centraliza as regras (saldo não negativo, valor positivo). O ganho é de integridade, não de velocidade nem de criptografia.'),
        mcq('q6', 'Qual comando acessa a constante de classe PREFIXO de dentro de um método estático da própria classe?', 'd', [
          '$this->PREFIXO, pois toda constante é lida pelo objeto atual',
          'self->PREFIXO, usando a seta como nas propriedades comuns',
          'static.PREFIXO, usando ponto como separador de membro',
          'self::PREFIXO'
        ], 'Membros estáticos e constantes usam :: (self:: ou NomeDaClasse::). Métodos estáticos nem têm $this.'),
        mcq('q7', 'Qual risco existe em usar muitas propriedades static para guardar dados?', 'c', [
          'Elas desaparecem a cada chamada de método, e os dados nunca se mantêm na requisição',
          'O PHP proíbe tipos em propriedades static, o que gera erros de tipo',
          'Viram estado global escondido, difícil de testar',
          'Cada objeto passa a receber uma cópia diferente do valor sem avisar'
        ], 'Estado compartilhado por toda a classe acopla partes do código e dificulta testes. Elas persistem durante a requisição e têm tipos como as demais.'),
        fill('q8', 'Complete a palavra que cria uma cópia independente de um objeto.', `$copia = ___ $original;`, ['clone'], 'clone cria uma cópia rasa do objeto; sem ele, a atribuição só duplica o identificador.')
      ]
    },
    {
      id: 'phb-11-heranca-interfaces-traits-e-enums',
      title: 'Herança, interfaces, traits e enums',
      goal: 'Usar extends e abstract, interfaces, traits e enums (backed), entender polimorfismo e preferir composição sobre herança.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Herança e classes abstratas',
            'Herança (extends) cria uma classe filha que reaproveita dados e métodos da classe mãe. A filha chama o construtor da mãe com parent::__construct(...). Uma classe ABSTRATA é uma base que não pode ser instanciada: declara métodos abstratos (só a assinatura) que cada filha concreta é obrigada a implementar. Isso permite POLIMORFISMO: tratar objetos diferentes pela mesma interface (cada um calcula sua área do seu jeito). final impede que uma classe seja estendida ou um método sobrescrito. Use herança apenas quando a relação \'é um\' for verdadeira e estável (Círculo é uma Forma).',
            `<?php declare(strict_types=1);

abstract class Forma
{
    public function __construct(protected string $nome) {}

    abstract public function area(): float;

    public function descrever(): string
    {
        return sprintf('%s com área %.2F', $this->nome, $this->area());
    }
}

final class Circulo extends Forma
{
    public function __construct(private float $raio)
    {
        parent::__construct('Círculo');
    }
    public function area(): float { return M_PI * $this->raio ** 2; }
}

final class Retangulo extends Forma
{
    public function __construct(private float $largura, private float $altura)
    {
        parent::__construct('Retângulo');
    }
    public function area(): float { return $this->largura * $this->altura; }
}

foreach ([new Circulo(1.0), new Retangulo(2.0, 3.5)] as $forma) {
    echo $forma->descrever(), "\\n";
}
try {
    new Forma('x');
} catch (Error $e) {
    echo $e->getMessage(), "\\n";
}

// Saída (execução real):
// Círculo com área 3.14
// Retângulo com área 7.00
// Cannot instantiate abstract class Forma`
          ),
          sl(
            'Interfaces',
            'Uma interface é um CONTRATO: lista métodos que toda classe que a implemente (implements) precisa ter, sem código. Uma classe pode implementar várias interfaces, e classes sem parentesco podem cumprir o mesmo contrato. Funções que pedem a interface como tipo aceitam qualquer implementação, e é isso que torna o código flexível e testável (trocar um envio real por um falso nos testes). Diferença prática: classe abstrata compartilha código e estado; interface só promete comportamento. O exemplo usa classes \'falsas\' que apenas devolvem texto: nada é enviado de verdade.',
            `<?php declare(strict_types=1);

interface Notificador
{
    public function enviar(string $destino, string $mensagem): string;
}

final class EmailFalso implements Notificador
{
    public function enviar(string $destino, string $mensagem): string
    {
        return "e-mail para $destino: $mensagem";
    }
}

final class SmsFalso implements Notificador
{
    public function enviar(string $destino, string $mensagem): string
    {
        return "SMS para $destino: $mensagem";
    }
}

function avisar(Notificador $n, string $destino): void
{
    echo $n->enviar($destino, 'Pedido enviado'), "\\n";
}

avisar(new EmailFalso(), 'usuario@example.com');
avisar(new SmsFalso(), '(00) 90000-0000');
var_dump(new EmailFalso() instanceof Notificador);

// Saída (execução real):
// e-mail para usuario@example.com: Pedido enviado
// SMS para (00) 90000-0000: Pedido enviado
// bool(true)`
          ),
          sl(
            'Traits',
            'O PHP só permite UMA classe mãe. Um trait é um bloco de métodos e propriedades que pode ser \'colado\' em várias classes com use dentro da classe, para reaproveitar código sem herança. Um trait não pode ser instanciado nem é um tipo (não dá para usá-lo como tipo de parâmetro). É útil para comportamentos pequenos e transversais, como marcar datas de criação. Abuso comum: usar traits como depósito de código misturado, que cria dependências ocultas entre classes e dificulta o teste; quando o comportamento merece vida própria, prefira um objeto separado (composição).',
            `<?php declare(strict_types=1);

trait TemCriacao
{
    private ?string $criadoEm = null;

    public function marcarCriacao(string $quando): void
    {
        $this->criadoEm = $quando;
    }

    public function criadoEm(): ?string
    {
        return $this->criadoEm;
    }
}

final class Post
{
    use TemCriacao;

    public function __construct(public string $titulo) {}
}

$p = new Post('Meu primeiro post');
$p->marcarCriacao('2025-01-01');
echo $p->titulo, ' criado em ', $p->criadoEm(), "\\n";
try {
    new TemCriacao();
} catch (Error $e) {
    echo $e->getMessage(), "\\n";
}

// Saída (execução real):
// Meu primeiro post criado em 2025-01-01
// Cannot instantiate trait TemCriacao`
          ),
          sl(
            'Enums (backed enums)',
            'Um enum define um conjunto fechado de valores possíveis, como o status de um pedido. Em vez de textos soltos (\'pago\', \'Pago\', \'pagoo\') que podem ter erros de digitação, você usa Status::Pago, e o PHP garante que só existem os casos declarados. Um backed enum associa cada caso a um valor escalar (string ou int), útil para gravar em banco e ler de JSON: Status::from(\'pago\') converte o valor para o caso (lança ValueError se não existir) e Status::tryFrom(\'x\') devolve null. cases() lista todos. Enums aceitam métodos e interfaces, e combinam muito bem com match (que exige tratar todos os casos). O texto exato da mensagem de ValueError pode variar entre versões do PHP.',
            `<?php declare(strict_types=1);

enum Status: string
{
    case Rascunho = 'rascunho';
    case Publicado = 'publicado';

    public function rotulo(): string
    {
        return match ($this) {
            self::Rascunho => 'Em edição',
            self::Publicado => 'No ar',
        };
    }
}

echo Status::from('publicado')->rotulo(), "\\n";
var_dump(Status::tryFrom('apagado'));
try {
    Status::from('apagado');
} catch (ValueError $e) {
    echo 'ValueError: ', $e->getMessage(), "\\n";
}
foreach (Status::cases() as $caso) {
    echo $caso->name, '=', $caso->value, ' ';
}
echo "\\n";

// Saída (execução real):
// No ar
// NULL
// ValueError: "apagado" is not a valid backing value for enum Status
// Rascunho=rascunho Publicado=publicado`
          ),
          sl(
            'Composição sobre herança',
            'Herança acopla a filha à mãe e cresce mal: para três regras de desconto combinadas com dois tipos de cliente você acaba com seis subclasses. A alternativa é COMPOR: um objeto recebe, pelo construtor, outro objeto que faz parte do trabalho (e que implementa uma interface). Trocar o comportamento é trocar o objeto, sem tocar na classe principal. É o padrão \'estratégia\'. Regra prática: herança para \'é um\' estável e raso (um nível, raramente dois); composição para \'tem um\' e para comportamentos que variam. O código a seguir calcula o total de um pedido com regras de desconto intercambiáveis.',
            `<?php declare(strict_types=1);

interface RegraDesconto
{
    public function aplicar(int $centavos): int;
}

final class SemDesconto implements RegraDesconto
{
    public function aplicar(int $centavos): int { return $centavos; }
}

final class Percentual implements RegraDesconto
{
    public function __construct(private int $percentual) {}

    public function aplicar(int $centavos): int
    {
        return intdiv($centavos * (100 - $this->percentual), 100);
    }
}

final class Pedido
{
    public function __construct(private int $subtotal, private RegraDesconto $regra) {}

    public function total(): int
    {
        return $this->regra->aplicar($this->subtotal);
    }
}

echo (new Pedido(10000, new SemDesconto()))->total(), "\\n";
echo (new Pedido(10000, new Percentual(15)))->total(), "\\n";

// Saída (execução real):
// 10000
// 8500`
          ),
          sl(
            'Quando usar o quê',
            'Resumo para decidir. Classe abstrata: várias classes parecidas que compartilham código e estado, com partes que mudam. Interface: um contrato para classes que podem não ter nada em comum; é o que se pede em parâmetros para manter o código flexível. Trait: reaproveitar um pequeno trecho em classes diferentes quando composição seria exagero. Enum: conjunto fechado de valores conhecidos (status, tipos, perfis). Composição: quando o comportamento varia ou pode ser trocado. Erros comuns: hierarquias profundas (\'A extends B extends C extends D\'), subclasses que quebram o que a mãe promete (uma Pinguim que lança erro em voar()) e usar herança só para reaproveitar código. Princípio útil: um objeto de uma subclasse deve funcionar em qualquer lugar onde se espera a classe mãe.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que acontece ao executar new Forma(\'x\') quando Forma é uma classe abstrata?', 'b', [
          'Cria o objeto normalmente, mas os métodos abstratos ficam sem corpo e devolvem null ao serem chamados',
          'Lança Error: uma classe abstrata não pode ser instanciada, só estendida por uma classe concreta',
          'Cria o objeto, desde que as propriedades tenham valor padrão definido na declaração',
          'Emite só um aviso (Warning) e devolve um objeto vazio da classe, com as propriedades em branco'
        ], 'Classes abstratas existem para servir de base. A instanciação direta é proibida e lança Error; a filha concreta implementa os métodos abstratos.'),
        mcq('q2', 'Duas classes sem parentesco (EmailFalso e SmsFalso) precisam poder ser usadas pela mesma função avisar(). Qual recurso resolve sem forçar uma herança entre elas?', 'd', [
          'Uma classe abstrata Notificador, e as duas classes precisariam herdar dela, mesmo sem relação de \'é um\'',
          'Um trait Notificador usado como tipo do parâmetro, pois traits são tipos como as classes',
          'Duplicar a função avisar() para cada classe, com o tipo do parâmetro de cada uma',
          'Uma interface Notificador implementada pelas duas e usada como tipo do parâmetro'
        ], 'A interface define o contrato e permite polimorfismo entre classes sem parentesco. Traits não são tipos e a duplicação cria manutenção em dobro.'),
        mcq('q3', 'Qual é a característica de um trait?', 'a', [
          'Reúne métodos reutilizáveis em várias classes com use, e não pode ser instanciado',
          'É uma classe especial que pode ser instanciada e também estendida por outras',
          'É um contrato que lista métodos sem corpo, para as classes implementarem',
          'É um conjunto fechado de valores constantes, usado em lugar de um status em texto'
        ], 'O trait é um mecanismo de reaproveitamento de código. Quem lista métodos sem corpo é a interface e quem define valores fechados é o enum.'),
        fill('q4', 'Complete a palavra que usa o trait TemCriacao dentro da classe.', `final class Post {
    ___ TemCriacao;
}`, ['use'], 'Dentro do corpo da classe, use NomeDoTrait; incorpora os métodos e propriedades do trait.'),
        mcq('q5', 'Dado enum Status: string com o caso Publicado = \'publicado\', o que devolve Status::tryFrom(\'apagado\')?', 'c', [
          'Lança ValueError, pois tryFrom e from têm exatamente o mesmo comportamento com valores inválidos',
          'Devolve o primeiro caso do enum, que funciona como valor padrão',
          'null, pois o valor não corresponde a caso algum; já Status::from(\'apagado\') lançaria ValueError',
          'Devolve false, pois tryFrom sinaliza o resultado como um booleano'
        ], 'tryFrom é a versão tolerante: devolve null. from é a versão estrita: lança ValueError. Ambas conhecem só os casos declarados.'),
        mcq('q6', 'Um sistema tem 3 regras de desconto combinadas com 2 tipos de cliente, e a equipe pensa em criar 6 subclasses de Pedido. Qual alternativa tende a ser melhor?', 'd', [
          'Manter 6 subclasses, pois herança é sempre a maneira correta de variar comportamento em PHP',
          'Colocar as regras num único método com muitos if aninhados, para evitar novas classes',
          'Criar um trait por regra e usar os 3 no mesmo Pedido, escolhendo pelo cliente',
          'Um Pedido que recebe por construtor uma RegraDesconto (interface), compondo o comportamento'
        ], 'Composição com uma interface evita a explosão de subclasses e permite trocar a regra sem alterar o Pedido. Muitos if aninhados e traits misturados escondem dependências.'),
        mcq('q7', 'Depois de criar a classe PushFalso que implementa Notificador, o que é preciso mudar na função avisar(Notificador $n, ...)?', 'a', [
          'Nada: a função aceita qualquer objeto que cumpra o contrato, inclusive o novo',
          'Adicionar um if para reconhecer PushFalso e tratá-lo à parte dentro da função',
          'Alterar o tipo do parâmetro para PushFalso, para que a função o aceite sem erros',
          'Criar uma nova função avisarPush(), pois cada classe precisa de uma função própria'
        ], 'Esse é o benefício do polimorfismo: quem usa a interface não precisa conhecer as implementações, então novas classes entram sem mexer no código existente.'),
        fill('q8', 'Complete a palavra que faz a classe Circulo herdar de Forma.', `final class Circulo ___ Forma {}`, ['extends'], 'extends indica herança; implements é usado com interfaces.')
      ]
    },
    {
      id: 'phb-42-metodos-magicos-e-recursos-de-objetos',
      title: 'Métodos mágicos e recursos de objetos',
      goal: 'Usar __construct/__destruct, __toString, __get/__set, __call, __invoke, clone, ?-> e fábricas estáticas, e saber quando a mágica atrapalha.',
      xp: 20,
      intro: {
        slides: [
          sl(
            '__construct, __destruct e fábricas estáticas',
            'Métodos MÁGICOS são métodos cujo nome começa com dois sublinhados e que o PHP chama sozinho em certos momentos. Você já conhece __construct: roda quando o objeto nasce com new. O par dele é __destruct: roda quando não há mais nenhuma variável apontando para o objeto (por exemplo ao atribuir null) ou quando o script termina. Serve para liberar algo que o objeto abriu (um arquivo, uma conexão), mas evite depender dele para regras de negócio, porque o momento exato pode variar. Uma FÁBRICA ESTÁTICA (named constructor) é um método static que devolve uma instância com um nome que explica a intenção: Temporizador::curto() diz mais que new Temporizador(\'curto\', 30, true, false). Muitas vezes se deixa o construtor privado e só as fábricas criam o objeto, para impedir estados inválidos. Erro comum: colocar lógica pesada ou echo dentro do __destruct e se surpreender com a ordem em que ele aparece.',
            `<?php declare(strict_types=1);

final class Temporizador
{
    public function __construct(private string $nome)
    { 
        echo "abre {$this->nome}\\n";
    } 

    public function __destruct()
    { 
        echo "fecha {$this->nome}\\n";
    } 

    public static function curto(): self
    { 
        return new self('curto');
    } 
}

$t = Temporizador::curto();
echo "usando\\n";
$t = null;
echo "fim do script\\n";
$u = new Temporizador('final');
// abre curto
// usando
// fecha curto
// fim do script
// abre final
// fecha final
// (saída real, php 8.2; o último "fecha final" vem quando o script termina)`
          ),
          sl(
            '__toString e a interface Stringable',
            '__toString() diz como o objeto vira texto: o PHP o chama quando você usa o objeto onde se espera uma string (echo, interpolação em aspas duplas, concatenação com ponto, (string) $obj). Deve devolver uma string, e o ideal é uma representação curta e legível, como um valor em dinheiro formatado. Classes que declaram __toString passam a implementar automaticamente a interface Stringable, e você pode escrever o tipo string|Stringable em parâmetros para aceitar os dois. Erro comum: usar __toString para serializar o estado inteiro (isso é papel de JSON, visto em lição anterior) ou para montar HTML com dados sem escapar; ao exibir texto do usuário, escape com htmlspecialchars na saída.',
            `<?php declare(strict_types=1);

final class Dinheiro implements Stringable
{
    public function __construct(private int $centavos) {}

    public function __toString(): string
    { 
        return 'R$ ' . number_format($this->centavos / 100, 2, ',', '.');
    } 
}

$d = new Dinheiro(123456);
echo "Total: $d\\n";
echo strlen((string) $d), "\\n";
var_dump($d instanceof Stringable);
// Total: R$ 1.234,56
// 11
// bool(true)
// (saída real, php 8.2)`
          ),
          sl(
            '__get e __set: conveniência com riscos',
            '__get($nome) é chamado quando você LÊ uma propriedade que não existe ou não é acessível (privada, por exemplo); __set($nome, $valor) quando você ESCREVE nela; __isset e __unset acompanham isset() e unset(). Eles permitem objetos de configuração flexíveis, mas trazem riscos. 1) Erro de digitação some em silêncio: no exemplo, $c->temaa = \'escuro\' não dá erro, só cria uma chave nova, e o tema continua \'claro\'. 2) Ferramentas de análise estática e o autocompletar do editor não sabem quais propriedades existem. 3) Fica fácil deixar o chamador escrever o que não devia (como um campo de permissão) se __set aceitar qualquer nome. Se usar, valide o nome contra uma lista de permissão e prefira propriedades tipadas e métodos explícitos (getters/setters ou readonly) quando o conjunto de campos for conhecido.',
            `<?php declare(strict_types=1);

final class Config
{
    private array $dados = ['tema' => 'claro'];

    public function __get(string $nome): mixed
    { 
        return $this->dados[$nome] ?? null;
    } 

    public function __set(string $nome, mixed $valor): void
    { 
        $this->dados[$nome] = $valor;
    } 

    public function __isset(string $nome): bool
    { 
        return isset($this->dados[$nome]);
    } 
}

$c = new Config();
echo $c->tema, "\\n";
$c->temaa = 'escuro';
var_dump($c->tema, isset($c->temaa), $c->naoExiste);
// claro
// string(5) "claro"
// bool(true)
// NULL
// (saída real, php 8.2)`
          ),
          sl(
            '__call e __callStatic',
            '__call($metodo, $args) é chamado quando você invoca um método de instância que não existe; __callStatic faz o mesmo para métodos estáticos. Ambos recebem o nome tentado e o array de argumentos. É a base de "construtores de consulta" fluentes e de proxies. No exemplo, porCidade(\'Recife\') não existe como método: o __call guarda o filtro e devolve $this para encadear. Cuidado: se você não tratar nomes desconhecidos, um erro de digitação vira comportamento estranho em vez de erro claro; por isso o exemplo lança BadMethodCallException para tudo que não começa com "por". Outras desvantagens: o editor não sugere esses métodos e a análise estática não os enxerga. Muitos projetos documentam os métodos com anotações @method, ou evitam __call e declaram os métodos de verdade.',
            `<?php declare(strict_types=1);

final class Consulta
{
    private array $filtros = [];

    public function __call(string $metodo, array $args): static
    { 
        if (!str_starts_with($metodo, 'por')) {
            throw new BadMethodCallException("Método inexistente: $metodo");
        }
        $this->filtros[lcfirst(substr($metodo, 3))] = $args[0];
        return $this;
    } 

    public static function __callStatic(string $metodo, array $args): static
    { 
        return (new static())->$metodo(...$args);
    } 

    public function filtros(): array
    { 
        return $this->filtros;
    } 
}

$c = Consulta::porCidade('Recife')->porStatus('ativo');
print_r($c->filtros());
try {
    $c->apagar();
} catch (BadMethodCallException $e) {
    echo $e->getMessage(), "\\n";
}
// Array
// (
//     [cidade] => Recife
//     [status] => ativo
// )
// Método inexistente: apagar
// (saída real, php 8.2)`
          ),
          sl(
            '__invoke e o operador null-safe ?->',
            '__invoke torna o OBJETO CHAMÁVEL: se a classe define __invoke, você pode usar $objeto(argumentos) como se fosse função, passá-lo a array_map, e is_callable devolve true. É útil para pequenas ações com configuração guardada no objeto. Já o operador NULL-SAFE (?->) acessa propriedade ou método só se o lado esquerdo NÃO for null; se for null, a expressão inteira vira null, sem erro. Compare: $cliente->endereco->cidade quebra se endereco for null; $cliente->endereco?->cidade devolve null. Combine com ?? para um valor padrão. Atenção: ?-> só protege o ponto onde está; não use para esconder um null que, na verdade, é um bug (se endereco devia existir, valide antes ou deixe falhar).',
            `<?php declare(strict_types=1);

final class Dobro
{
    public function __invoke(int $n): int
    { 
        return $n * 2;
    } 
}

$f = new Dobro();
echo $f(4), "\\n";
print_r(array_map(new Dobro(), [1, 2, 3]));
var_dump(is_callable($f));

final class Endereco { public function __construct(public string $cidade) {} }
final class Cliente { public function __construct(public ?Endereco $endereco = null) {} }

$sem = new Cliente();
$com = new Cliente(new Endereco('Recife'));
var_dump($sem->endereco?->cidade);
var_dump($com->endereco?->cidade);
echo $sem->endereco?->cidade ?? 'sem cidade', "\\n";
// 8
// Array
// (
//     [0] => 2
//     [1] => 4
//     [2] => 6
// )
// bool(true)
// NULL
// string(6) "Recife"
// sem cidade
// (saída real, php 8.2)`
          ),
          sl(
            'clone, __clone e cópia rasa x profunda',
            'Atribuir um objeto a outra variável ($b = $a) NÃO copia: as duas variáveis apontam para o MESMO objeto. Para copiar use clone, que cria um objeto novo com as propriedades copiadas. Mas a cópia é RASA: propriedades que guardam outros objetos continuam apontando para os mesmos objetos. No exemplo, alterar $b->tag->nome muda também $a->tag->nome, porque o objeto Tag é compartilhado. Para uma cópia PROFUNDA, defina __clone(), método chamado no objeto já copiado, e dentro dele clone cada objeto interno ($this->tag = clone $this->tag). Propriedades readonly têm regras próprias dentro do __clone, que dependem da versão do PHP: confira a documentação da versão em uso. Erro comum: esquecer que arrays de objetos também precisam ser clonados item a item.',
            `<?php declare(strict_types=1);

final class Tag { public function __construct(public string $nome) {} }

final class Post
{
    public function __construct(public string $titulo, public Tag $tag) {}
}

final class PostProfundo
{
    public function __construct(public string $titulo, public Tag $tag) {}

    public function __clone()
    { 
        $this->tag = clone $this->tag;
    } 
}

$a = new Post('Ola', new Tag('php'));
$b = clone $a;
$b->titulo = 'Copia';
$b->tag->nome = 'mudou';
echo $a->titulo, ' / ', $a->tag->nome, "\\n";

$c = new PostProfundo('Ola', new Tag('php'));
$d = clone $c;
$d->tag->nome = 'mudou';
echo $c->tag->nome, "\\n";

$x = new Tag('a'); $y = new Tag('a'); $z = $x;
var_dump($x == $y, $x === $y, $x === $z);
// Ola / mudou
// php
// bool(true)
// bool(false)
// bool(true)
// (saída real, php 8.2; as 3 últimas linhas são do trecho == e ===)`
          ),
          sl(
            'Comparar objetos: == x === e quando a mágica atrapalha',
            'Com objetos, == compara classe e valores das propriedades (dois objetos distintos com os mesmos valores são ==), enquanto === pergunta se é a MESMA instância. Veja as três últimas saídas do slide anterior: $x == $y é true, $x === $y é false e $x === $z é true porque $z aponta para o mesmo objeto. Para identidade use ===; para igualdade de valor entre objetos de valor (como Dinheiro), prefira um método explícito como igualA(). Resumo sobre mágica: ela deixa o código curto, mas esconde de quem lê (e de ferramentas como PHPStan e Psalm) o que existe e o que pode falhar. Regra prática: use __construct, __toString e __invoke à vontade (comportamento óbvio); trate __get/__set/__call como último recurso, com validação e documentação; e prefira métodos e propriedades declarados, que são tipados, autocompletam e são verificados.'
          )
        ]
      },
      questions: [
        mcq(
          'q1',
          'Um desenvolvedor escreve $copia = $pedido; e depois altera $copia->status = \'pago\'. O que acontece com $pedido?',
          'b',
          [
            'Continua com o status antigo, porque o PHP copia o objeto inteiro a cada atribuição.',
            'Também mostra \'pago\', porque as duas variáveis apontam para o mesmo objeto.',
            'Continua com o status antigo, porque a propriedade é alterada só na variável que recebeu o valor.',
            'Gera um erro, pois um objeto não pode ser atribuído a duas variáveis ao mesmo tempo.'
          ],
          'Atribuir um objeto copia a referência para ele, não o objeto, então as duas variáveis enxergam a mesma instância e a mudança aparece nas duas. Quem quer uma cópia precisa usar clone. Dizer que o PHP copia tudo a cada atribuição vale para arrays, não para objetos; limitar a alteração à variável nova repete o mesmo engano; e atribuir a duas variáveis é permitido e comum.'
        ),
        mcq(
          'q2',
          'Qual é a diferença entre $a == $b e $a === $b quando os dois são objetos?',
          'd',
          [
            '== compara só se a classe é a mesma; === compara os valores das propriedades.',
            'Os dois comparam os valores das propriedades; === só acrescenta a checagem do tipo de cada valor.',
            '== compara os endereços na memória, enquanto === compara o conteúdo das propriedades.',
            '== compara classe e valores das propriedades; === só é true se for a mesma instância.'
          ],
          'Para objetos, == olha a classe e as propriedades (valores iguais, mesma classe, dá true) e === exige identidade: o mesmo objeto. As alternativas erradas trocam os papéis dos operadores ou dizem que são quase equivalentes, o que contradiz o resultado bool(true)/bool(false) do exemplo.'
        ),
        mcq(
          'q3',
          'Você precisa expor uma configuração com poucas chaves fixas (tema, idioma). Qual abordagem é mais segura e fácil de manter?',
          'a',
          [
            'Propriedades tipadas declaradas na classe (ou getters explícitos), porque o editor e a análise estática as conhecem e um erro de digitação vira erro.',
            '__get e __set aceitando qualquer nome, porque assim novas chaves aparecem sem alterar a classe.',
            '__call para criar um método por chave em tempo de execução, já que o autocompletar vai descobrir os nomes.',
            '__set sem validação, deixando o chamador gravar o que quiser para ganhar flexibilidade.'
          ],
          'Quando o conjunto de campos é conhecido, declarar propriedades tipadas é melhor: o erro de digitação aparece logo e as ferramentas entendem a classe. __get/__set livres engolem o erro de digitação, __call esconde os métodos do autocompletar e __set sem validação permite gravar campos que não deviam ser alterados.'
        ),
        fill('q4', 'Complete o nome do método mágico que define como o objeto vira texto.', `final class Dinheiro implements Stringable
{
    public function ___(): string
    { 
        return 'R$ ' . number_format($this->centavos / 100, 2, ',', '.');
    } 
}`, ['__toString'], '__toString é o método chamado quando o objeto é usado como texto (echo, interpolação, (string)). Classes que o declaram passam a ser Stringable.'),
        mcq(
          'q5',
          'Uma classe define __invoke(int $n): int. Qual uso é válido?',
          'c',
          [
            'Chamar Classe::__invoke(4) sem criar o objeto, pois __invoke é um método estático.',
            'Usar $f->4 para executar o método, já que o número vira o nome da propriedade.',
            'Criar $f = new Classe(); e chamar $f(4), ou passar o objeto a array_map.',
            'Chamar $f(4) só depois de registrar o objeto com uma função especial, senão o PHP rejeita.'
          ],
          '__invoke deixa a instância ser usada como função: $f(4) e também array_map($f, ...), e is_callable($f) é true. Não é estático, não há sintaxe $f->4 e nenhum registro prévio é necessário.'
        ),
        mcq(
          'q6',
          'Dado $cliente->endereco com valor null, o que $cliente->endereco?->cidade devolve?',
          'b',
          [
            'Um erro fatal, porque null não tem propriedade cidade, igual ao operador ->.',
            'null, sem lançar erro, porque o ?-> interrompe a cadeia quando o lado esquerdo é null.',
            'Uma string vazia, porque o PHP converte o null em texto antes de acessar a propriedade.',
            'false, indicando que a propriedade não foi encontrada no objeto.'
          ],
          'O operador null-safe curto-circuita: se o lado esquerdo é null, o resultado é null e o resto da cadeia nem é avaliado. Com -> simples haveria erro; não existe conversão para string vazia nem para false.'
        ),
        mcq(
          'q7',
          'Por que um objeto Post com um objeto Tag dentro, copiado com clone sem __clone, pode causar um bug?',
          'd',
          [
            'O clone falha em silêncio e devolve null quando a classe tem propriedades que são objetos.',
            'O clone copia as propriedades de tipo simples, mas descarta as que guardam objetos, deixando-as vazias.',
            'O PHP recusa clonar objetos com objetos dentro e exige serialize() para qualquer cópia.',
            'A cópia é rasa: o objeto Tag fica compartilhado, então mudar a tag da cópia muda também a do original.'
          ],
          'clone copia valores simples, mas para propriedades que guardam objetos copia a referência, por isso o Tag continua único. A saída "Ola / mudou" mostrou isso. Definir __clone com clone $this->tag torna a cópia profunda. O clone não devolve null, não descarta propriedades e não exige serialize.'
        ),
        fill('q8', 'Complete o operador que acessa a cidade só se o endereço não for null.', `echo $cliente->endereco___cidade ?? 'sem cidade';`, ['?->'], 'O operador null-safe ?-> devolve null quando o lado esquerdo é null; o ?? então fornece o texto padrão.')
      ]
    },
    {
      id: 'phb-12-namespaces-e-autoload',
      title: 'Namespaces e autoload',
      goal: 'Organizar classes com namespace e use, seguir PSR-4, usar spl_autoload_register e entender por que não carregar arquivos manualmente com require.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que namespaces',
            'Quando um projeto usa dezenas de bibliotecas, é comum que duas classes tenham o mesmo nome (duas classes Usuario, dois Logger). Um NAMESPACE é como um sobrenome que separa os nomes: App\\Modelo\\Usuario e Biblioteca\\Auth\\Usuario convivem sem colisão. Declara-se na primeira linha do arquivo (depois de declare): namespace App\\Modelo;. Para usar uma classe de outro namespace escreve-se o nome completo ou se importa com use App\\Modelo\\Usuario; e depois só \'Usuario\'. use também aceita apelido: use Biblioteca\\Auth\\Usuario as UsuarioAuth. Regra importante: um nome SEM barra é procurado no namespace atual. Dentro de namespace App\\Servico, new Exception() procura App\\Servico\\Exception; para classes nativas escreva \\Exception ou use Exception;.'
          ),
          sl(
            'PSR-4: nome da classe igual ao caminho do arquivo',
            'PSR-4 é o padrão que a comunidade PHP adotou para ligar nome de classe a arquivo: define um PREFIXO de namespace associado a uma pasta, e o resto do nome vira o caminho. Com o prefixo App\\ ligado à pasta src/, a classe App\\Servico\\Saudacao fica em src/Servico/Saudacao.php. Regras: um arquivo por classe, o nome do arquivo igual ao da classe (maiúsculas e minúsculas contam em servidores Linux, o que causa o clássico \'funciona no Windows e quebra no servidor\') e o namespace refletindo as pastas. Seguir o padrão permite que qualquer autoloader encontre suas classes sozinho.',
            `Prefixo: App\\  ->  pasta: src/

App\\Modelo\\Usuario     ->  src/Modelo/Usuario.php
App\\Servico\\Saudacao   ->  src/Servico/Saudacao.php`
          ),
          sl(
            'spl_autoload_register: um autoloader mínimo',
            'Um autoloader é uma função que o PHP chama automaticamente QUANDO você usa uma classe que ainda não foi carregada; ela descobre o arquivo e o carrega com require. Registra-se com spl_autoload_register(). O carregamento é preguiçoso: só se carrega o que é usado. O exemplo cria arquivos temporários em uma pasta própria, registra um autoloader PSR-4 de uma linha de lógica e usa duas classes. Observe as mensagens \'[autoload]\': aparecem só quando a classe é usada pela primeira vez, e a consulta a uma classe inexistente apenas devolve false. Atenção de segurança: o autoloader rejeita nomes com ponto ou barra para nunca montar um caminho fora de src/. No dia a dia você não escreve isso: o Composer gera um autoloader pronto (próxima lição).',
            `<?php declare(strict_types=1);

use App\\Modelo\\Usuario;
use App\\Servico\\Saudacao;

$raiz = sys_get_temp_dir() . '/phb12_' . bin2hex(random_bytes(4));
mkdir($raiz . '/src/Modelo', 0700, true);
mkdir($raiz . '/src/Servico', 0700, true);
file_put_contents($raiz . '/src/Modelo/Usuario.php', <<<'PHP'
<?php
declare(strict_types=1);
namespace App\\Modelo;

final class Usuario
{
    public function __construct(public readonly string $nome) {}
}
PHP);
file_put_contents($raiz . '/src/Servico/Saudacao.php', <<<'PHP'
<?php
declare(strict_types=1);
namespace App\\Servico;

use App\\Modelo\\Usuario;

final class Saudacao
{
    public static function para(Usuario $u): string
    {
        return 'Olá, ' . $u->nome . '!';
    }
}
PHP);

spl_autoload_register(function (string $classe) use ($raiz): void {
    $prefixo = 'App\\\\';
    if (!str_starts_with($classe, $prefixo)) {
        return;
    }
    $relativo = substr($classe, strlen($prefixo));
    if (strpbrk($relativo, './') !== false) {
        return;
    }
    $arquivo = $raiz . '/src/' . str_replace('\\\\', '/', $relativo) . '.php';
    echo "[autoload] $classe\\n";
    if (is_file($arquivo)) {
        require $arquivo;
    }
});

echo "antes de usar as classes\\n";
$u = new Usuario('Ana');
echo Saudacao::para($u), "\\n";
var_dump(class_exists('App\\Modelo\\Fantasma'));

$it = new RecursiveIteratorIterator(
    new RecursiveDirectoryIterator($raiz, FilesystemIterator::SKIP_DOTS),
    RecursiveIteratorIterator::CHILD_FIRST
);
foreach ($it as $item) {
    $item->isDir() ? rmdir($item->getPathname()) : unlink($item->getPathname());
}
rmdir($raiz);

// Saída (execução real):
// antes de usar as classes
// [autoload] App\\Modelo\\Usuario
// [autoload] App\\Servico\\Saudacao
// Olá, Ana!
// [autoload] App\\Modelo\\Fantasma
// bool(false)`
          ),
          sl(
            'Por que não usar require manual em tudo',
            'O jeito antigo era abrir cada arquivo com require \'src/Modelo/Usuario.php\'; em todo script. Problemas: (1) você precisa lembrar de cada dependência, e a ordem importa (classe filha antes da mãe dá erro); (2) um require duplicado quebra com \'cannot redeclare class\' (require_once evita, mas esconde o problema); (3) carrega arquivos que talvez nunca sejam usados; (4) trocar uma pasta de lugar obriga a editar dezenas de arquivos; (5) cada biblioteca de terceiros teria seu jeito de carregar. Com PSR-4 e autoload, você só escreve use e o resto acontece sozinho. Ainda existem usos legítimos de require: carregar o arquivo de autoload no início (index.php) e arquivos de configuração que devolvem um array, sempre com caminhos montados com __DIR__.'
          ),
          sl(
            'Nunca inclua arquivo escolhido pelo usuário',
            'Uma armadilha clássica: include $_GET[\'pagina\'] . \'.php\'; Se o nome do arquivo vem de entrada externa, quem controla a URL decide qual arquivo do servidor executa ou lê (vulnerabilidade de inclusão de arquivo, tema detalhado no curso de Segurança Web). A correção é uma LISTA DE PERMISSÃO: o usuário informa só uma chave (\'sobre\') e o código a traduz para um arquivo escolhido por você; chave desconhecida vira 404. O mesmo raciocínio vale para autoloaders (como o do slide anterior) e para qualquer caminho montado a partir de entrada.',
            `<?php declare(strict_types=1);

$paginas = [
    'inicio' => 'paginas/inicio.php',
    'sobre' => 'paginas/sobre.php',
];

foreach (['sobre', 'qualquer-coisa'] as $pedida) {
    $arquivo = $paginas[$pedida] ?? null;
    echo $pedida, ' -> ', $arquivo ?? '404 (não permitido)', "\\n";
}

// Saída (execução real):
// sobre -> paginas/sobre.php
// qualquer-coisa -> 404 (não permitido)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a função principal de um namespace?', 'b', [
          'Acelerar o carregamento das classes, pois o PHP guarda cada namespace em um cache separado',
          'Evitar colisão entre nomes iguais de classes de origens diferentes, funcionando como um sobrenome',
          'Tornar as classes privadas, de modo que só o próprio arquivo possa usá-las',
          'Substituir a necessidade de declarar tipos, pois o namespace identifica o tipo do objeto'
        ], 'Namespaces organizam e distinguem nomes (App\\Modelo\\Usuario x Outra\\Usuario). Não alteram visibilidade, desempenho nem tipos.'),
        mcq('q2', 'Pelo PSR-4 com o prefixo App\\ ligado à pasta src/, onde fica o arquivo da classe App\\Servico\\Saudacao?', 'c', [
          'src/App/Servico/Saudacao.php, pois o prefixo também vira uma pasta',
          'src/Servico.Saudacao.php, com os níveis do namespace separados por ponto',
          'src/Servico/Saudacao.php',
          'src/saudacao.php, pois o PSR-4 usa o nome da classe em minúsculas e ignora o namespace'
        ], 'O prefixo é substituído pela pasta base e o restante do nome vira o caminho, com o nome do arquivo igual ao da classe (maiúsculas contam em Linux).'),
        mcq('q3', 'Quando o PHP chama a função registrada com spl_autoload_register?', 'a', [
          'No momento em que o código usa uma classe que ainda não foi carregada',
          'Uma única vez, no início do script, para carregar de uma só vez as classes do projeto',
          'Toda vez que uma nova linha de código é executada, para verificar se faltam classes',
          'Quando ocorre um erro fatal, como última tentativa de achar a classe'
        ], 'O autoload é preguiçoso: dispara na primeira referência a uma classe desconhecida, o que carrega só o que é necessário.'),
        fill('q4', 'Complete a palavra que importa a classe para uso com o nome curto.', `___ App\\Modelo\\Usuario;`, ['use'], 'use importa um nome de outro namespace para o arquivo atual (e, com as, permite criar um apelido).'),
        mcq('q5', 'Dentro de namespace App\\Servico; o código faz throw new Exception(\'x\'); sem nenhum use. Por que dá erro de classe não encontrada?', 'b', [
          'Porque Exception foi removida do PHP moderno e agora só existe InvalidArgumentException',
          'Porque o nome sem barra é buscado no namespace atual e Exception fica no global',
          'Porque classes nativas só podem ser usadas em arquivos que não declaram namespace',
          'Porque o PSR-4 proíbe lançar exceções dentro do namespace App'
        ], 'Nomes não qualificados resolvem a partir do namespace atual. As classes nativas ficam no namespace global e exigem a barra inicial ou um use.'),
        mcq('q6', 'Qual é o problema de espalhar require \'caminho/arquivo.php\' por todo o projeto?', 'd', [
          'O require é proibido no PHP moderno e só funciona com uma configuração antiga ativada',
          'O require recarrega o arquivo a cada requisição do usuário, mesmo com cache ligado',
          'O require não aceita caminhos montados com __DIR__, e só funciona com caminhos absolutos fixos',
          'Exige lembrar a ordem e cada dependência, quebra ao mover pastas e pode carregar o que não será usado'
        ], 'O custo é de manutenção e acoplamento. O require continua existindo e funciona com __DIR__; o autoload só o substitui para classes.'),
        mcq('q7', 'Uma página usa include $_GET[\'p\'] . \'.php\'. Qual a abordagem correta?', 'c', [
          'Manter o include e trocar $_GET por $_POST, que é mais difícil de manipular',
          'Remover a extensão do nome e confiar que o servidor bloqueia nomes estranhos sozinho',
          'Mapear chaves permitidas para arquivos escolhidos pelo código e responder 404 para chaves desconhecidas',
          'Aplicar trim() ao valor e incluir o arquivo, pois espaços são a única fonte de problema'
        ], 'Entrada externa nunca deve escolher livremente o caminho de um include. Uma lista de permissão limita o que pode ser carregado. $_POST é igualmente controlável pelo cliente.'),
        fill('q8', 'Complete o nome da função que registra um autoloader.', `___(function (string $classe): void { /* carrega o arquivo */ });`, ['spl_autoload_register'], 'spl_autoload_register acrescenta uma função de autoload à fila que o PHP consulta quando uma classe não existe.')
      ]
    },
    {
      id: 'phb-13-composer-e-pacotes',
      title: 'Composer e pacotes',
      goal: 'Entender composer.json, require e require-dev, composer.lock, autoload do Composer, Packagist, versionamento semântico e a segurança das dependências.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é o Composer e o composer.json',
            'Composer é o gerenciador de dependências do PHP: você declara quais bibliotecas (pacotes) o projeto usa e ele baixa, resolve versões compatíveis entre si e gera o autoload. Os pacotes ficam no Packagist, o catálogo público, e são identificados por \'fornecedor/nome\' (por exemplo monolog/monolog). O arquivo composer.json, na raiz do projeto, descreve o projeto: require (o que a aplicação precisa para rodar), require-dev (o que só se usa no desenvolvimento, como PHPUnit e PHPStan) e autoload (como achar suas classes). Esta lição é ilustrativa: o Composer não está instalado no ambiente em que este curso foi preparado, então nenhum comando abaixo foi executado aqui.',
            `{
  "name": "minha-empresa/loja",
  "require": {
    "php": "^8.2",
    "monolog/monolog": "^3.0"
  },
  "require-dev": {
    "phpunit/phpunit": "^11.0"
  },
  "autoload": {
    "psr-4": { "App\\\\": "src/" }
  }
}
// ilustrativo, não executado aqui; confira as versões atuais no Packagist`
          ),
          sl(
            'Comandos do dia a dia',
            'composer require fornecedor/pacote adiciona uma dependência (edita o composer.json e instala). composer require --dev adiciona uma dependência de desenvolvimento. composer install instala exatamente o que o composer.lock manda e é o comando para outra pessoa ou o servidor montar o projeto. composer update recalcula as versões dentro das regras do composer.json e REESCREVE o composer.lock. composer dump-autoload regenera o autoload (útil após criar classes novas em certos modos). composer audit consulta bases públicas de vulnerabilidades conhecidas para os pacotes instalados. Em produção, instale sem as ferramentas de desenvolvimento com a opção --no-dev.',
            `# ilustrativo, não executado aqui (Composer não instalado)
composer require monolog/monolog
composer require --dev phpunit/phpunit
composer install --no-dev --optimize-autoloader
composer update
composer audit`
          ),
          sl(
            'Versionamento semântico (SemVer) e restrições',
            'Pacotes usam versões no formato MAIOR.MENOR.CORREÇÃO (3.2.1). Por convenção do SemVer: CORREÇÃO sobe em consertos sem mudar o uso; MENOR sobe ao acrescentar recursos compatíveis; MAIOR sobe quando algo quebra a compatibilidade. A restrição ^1.4.2 (circunflexo) significa \'qualquer versão compatível a partir de 1.4.2, abaixo de 2.0.0\'; ~1.4.2 aceita só correções (até 1.5.0, exclusive). Para 0.x o circunflexo é mais restrito. Compare versões com cuidado: 1.10.0 é MAIOR que 1.9.0 (compara-se número a número, não como texto). O PHP tem version_compare() para isso; abaixo uma versão simplificada da regra do circunflexo, só para fixar a ideia (o Composer faz isso por você).',
            `<?php declare(strict_types=1);
var_dump(version_compare('1.10.0', '1.9.0', '>'));
var_dump('1.10.0' > '1.9.0');

function aceitaCircunflexo(string $versao, string $base): bool
{
    $proximoMaior = ((int) explode('.', $base)[0] + 1) . '.0.0';
    return version_compare($versao, $base, '>=') && version_compare($versao, $proximoMaior, '<');
}
foreach (['1.4.1', '1.4.2', '1.9.0', '2.0.0'] as $v) {
    echo $v, ' com ^1.4.2: ', aceitaCircunflexo($v, '1.4.2') ? 'aceita' : 'recusa', "\\n";
}

// Saída (execução real):
// bool(true)
// bool(false)
// 1.4.1 com ^1.4.2: recusa
// 1.4.2 com ^1.4.2: aceita
// 1.9.0 com ^1.4.2: aceita
// 2.0.0 com ^1.4.2: recusa`
          ),
          sl(
            'composer.lock, vendor e o autoload',
            'O composer.lock registra as versões EXATAS (e os hashes) que foram instaladas. Versione-o (commit) em aplicações: assim todo o time e o servidor de produção usam as mesmas versões, e a instalação é reproduzível. A pasta vendor/ contém o código baixado e NÃO deve ser versionada: ela é gerada por composer install; coloque vendor/ no .gitignore. O Composer cria vendor/autoload.php, que registra o autoloader PSR-4 do seu projeto e de todas as bibliotecas. No index.php basta uma linha: require __DIR__ . \'/../vendor/autoload.php\'; e todas as classes passam a ser carregadas sozinhas. Em bibliotecas (pacotes que outros instalam) a prática difere: costuma-se não versionar o lock; em aplicações, versione.',
            `<?php
// public/index.php (ilustrativo, não executado aqui)
declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';

// .gitignore
// vendor/`
          ),
          sl(
            'Segurança das dependências',
            'Cada pacote que você instala é código de terceiros rodando com os mesmos privilégios da sua aplicação: isso é a cadeia de suprimentos de software. Cuidados: (1) instale só o necessário e prefira pacotes mantidos, com histórico e uso reconhecido; (2) confira o NOME com atenção, pois pacotes com nomes parecidos com os populares existem para enganar quem digita errado (typosquatting); (3) rode composer audit regularmente e em cada build para saber de vulnerabilidades conhecidas e atualize rápido as corrigidas; (4) revise o que muda em composer.lock nas atualizações; (5) desconfie de scripts que o Composer executa durante a instalação e de plugins; (6) mantenha o PHP e os pacotes em versões que ainda recebem correções de segurança. Essa preocupação com a cadeia de suprimentos é aprofundada no curso de Segurança Web (OWASP).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Para que serve o arquivo composer.lock?', 'd', [
          'Listar as dependências que o projeto deseja, com as faixas de versão aceitas, como um resumo editável',
          'Bloquear o acesso externo à pasta vendor para que só o PHP consiga ler os pacotes',
          'Guardar as senhas e chaves de acesso dos pacotes privados que o projeto usa',
          'Registrar as versões exatas instaladas, para reproduzir o mesmo conjunto de pacotes'
        ], 'O lock fixa versões e hashes. As faixas aceitas ficam no composer.json. Segredos nunca devem ir para esse arquivo.'),
        mcq('q2', 'O que fazer com a pasta vendor/ em relação ao controle de versão (Git)?', 'a', [
          'Não versionar: colocá-la no .gitignore e recriá-la com composer install',
          'Versionar sempre, pois sem ela outra pessoa não consegue rodar o projeto de forma alguma',
          'Versionar só o arquivo vendor/autoload.php e ignorar os demais arquivos da pasta',
          'Versionar e editar à mão os pacotes quando for preciso corrigir um erro, sem registrar nada'
        ], 'vendor/ é gerada a partir do composer.json e do composer.lock; versioná-la infla o repositório. Editar pacotes à mão se perde na próxima instalação.'),
        mcq('q3', 'O que significa a restrição de versão ^2.3.0?', 'b', [
          'Exatamente a versão 2.3.0, sem outras',
          'Versões de 2.3.0 até antes de 3.0.0',
          'Qualquer versão a partir de 2.3.0, inclusive a 5.0.0 e posteriores',
          'Versões de correção, de 2.3.0 até antes de 2.4.0'
        ], 'O circunflexo respeita o SemVer: aceita MENOR e CORREÇÃO novas, mas não troca de versão MAIOR. A forma que aceita só correções é o til (~).'),
        fill('q4', 'Complete o comando que adiciona o pacote monolog/monolog ao projeto.', `composer ___ monolog/monolog`, ['require'], 'composer require acrescenta a dependência ao composer.json e a instala.'),
        mcq('q5', 'Qual a diferença entre composer install e composer update?', 'c', [
          'install só funciona no servidor e update só funciona na máquina de desenvolvimento, sem outras diferenças',
          'install apaga os pacotes antigos antes de instalar e update acrescenta pacotes novos',
          'install instala as versões já fixadas no composer.lock; update recalcula as versões e reescreve o lock',
          'São sinônimos; os dois instalam as versões mais novas disponíveis no Packagist'
        ], 'install respeita o lock (reprodutível); update procura novas versões dentro das regras do composer.json e muda o lock.'),
        mcq('q6', 'Antes de adicionar um pacote desconhecido ao projeto, qual cuidado de segurança é mais importante?', 'b', [
          'Nenhum, pois o Packagist revisa todo o código publicado e garante que é seguro',
          'Conferir o nome exato e a manutenção do pacote, que roda com privilégios da aplicação',
          'Basta que o pacote tenha muitas estrelas, o que dispensa conferir o nome digitado',
          'Instalar direto no servidor de produção para ver se funciona antes de testar localmente'
        ], 'Pacotes são código de terceiros com acesso à sua aplicação. Nomes parecidos com os populares podem ser armadilhas e popularidade não é garantia; teste fora da produção.'),
        mcq('q7', 'Onde deve ficar o PHPUnit (framework de testes) no composer.json?', 'd', [
          'Em require, pois toda dependência precisa estar disponível no servidor de produção',
          'Em autoload, pois é por ali que o Composer carrega as classes do PHPUnit',
          'Fora do composer.json, copiado manualmente para a pasta vendor/',
          'Em require-dev, pois só é usado no desenvolvimento e pode ser excluído da produção com --no-dev'
        ], 'Ferramentas de desenvolvimento ficam em require-dev. Menos código instalado em produção significa menos superfície de ataque.'),
        fill('q8', 'Complete o nome do arquivo gerado pelo Composer que ativa o autoload.', `require __DIR__ . '/vendor/___.php';`, ['autoload'], 'vendor/autoload.php registra o autoloader do projeto e dos pacotes; é a única linha de carregamento necessária no index.php.')
      ]
    },
    {
      id: 'phb-14-erros-e-excecoes',
      title: 'Erros e exceções',
      goal: 'Distinguir avisos de exceções, tratar com try/catch/finally, criar exceções próprias e configurar a exibição de erros de forma segura.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Tipos de erro: aviso, erro e exceção',
            'O PHP tem dois mecanismos. Os erros \'clássicos\' (Notice, Warning, Deprecated) apenas avisam e o script continua: usar variável inexistente ou ler uma chave de array ausente gera Warning. Os erros graves e os problemas modernos são EXCEÇÕES (objetos lançados com throw) e interrompem o fluxo até que alguém os capture com try/catch; se ninguém captura, o script termina com erro fatal. Com set_error_handler() você intercepta os avisos clássicos (útil para registrá-los ou transformá-los em exceção). Tudo que pode ser lançado implementa Throwable, que tem dois ramos: Error (falhas da linguagem: TypeError, DivisionByZeroError, ArgumentCountError) e Exception (condições de aplicação, as suas).',
            `<?php declare(strict_types=1);

set_error_handler(function (int $nivel, string $mensagem): bool {
    echo "[aviso capturado] $mensagem\\n";
    return true;
});

echo $inexistente;
$lista = [1];
echo $lista[5];
trigger_error('algo suspeito', E_USER_WARNING);

try {
    echo intdiv(1, 0);
} catch (DivisionByZeroError $e) {
    echo 'exceção: ', $e->getMessage(), "\\n";
}
try {
    strlen([]);
} catch (TypeError $e) {
    echo "TypeError é um Error, não uma Exception\\n";
}
var_dump(new TypeError() instanceof Throwable, new TypeError() instanceof Exception);

// Saída (execução real):
// [aviso capturado] Undefined variable $inexistente
// [aviso capturado] Undefined array key 5
// [aviso capturado] algo suspeito
// exceção: Division by zero
// TypeError é um Error, não uma Exception
// bool(true)
// bool(false)`
          ),
          sl(
            'try, catch, finally e exceções próprias',
            'try envolve o código arriscado; catch trata um tipo de exceção (pode haver vários catch, do mais específico para o mais geral, e catch (A | B $e) trata dois tipos); finally roda SEMPRE, haja ou não exceção, até depois de um return: é o lugar de liberar recursos (fechar arquivo, soltar trava). Crie exceções próprias estendendo Exception: quem chama pode capturar exatamente aquele caso (SaldoInsuficiente) sem confundir com outros erros, e a exceção pode carregar dados úteis. O argumento previous encadeia a causa original. Regra: capture só o que você sabe tratar; não use catch vazio (engole o erro e esconde bugs).',
            `<?php declare(strict_types=1);

final class SaldoInsuficiente extends RuntimeException
{
    public function __construct(public readonly int $faltam, ?Throwable $anterior = null)
    {
        parent::__construct("faltam $faltam centavos", 0, $anterior);
    }
}

function sacar(int $saldo, int $valor): int
{
    if ($valor > $saldo) {
        throw new SaldoInsuficiente($valor - $saldo);
    }
    return $saldo - $valor;
}

foreach ([300, 900] as $valor) {
    try {
        $novo = sacar(500, $valor);
        echo 'novo saldo: ', $novo, "\\n";
    } catch (SaldoInsuficiente $e) {
        echo 'recusado: ', $e->getMessage(), ' (', $e->faltam, ")\\n";
    } finally {
        echo "operação registrada\\n";
    }
}

function comFinally(): string
{
    try {
        return 'do try';
    } finally {
        echo "finally roda antes do return sair\\n";
    }
}
echo comFinally(), "\\n";

// Saída (execução real):
// novo saldo: 200
// operação registrada
// recusado: faltam 400 centavos (400)
// operação registrada
// finally roda antes do return sair
// do try`
          ),
          sl(
            'error_reporting e display_errors: desenvolvimento x produção',
            'Duas opções do php.ini controlam o comportamento. error_reporting define QUAIS erros o PHP considera (em desenvolvimento use E_ALL, para ver tudo). display_errors define se a mensagem aparece NA TELA do visitante. Em desenvolvimento ligue; em PRODUÇÃO deixe DESLIGADO e ligue log_errors, mandando os detalhes para um arquivo de log protegido. Motivo de segurança: mensagens de erro revelam caminhos de arquivos, trechos de consulta SQL, nomes de tabelas e versões, informações que ajudam quem quer atacar o sistema. O visitante deve ver só uma mensagem genérica; os detalhes ficam no log, sem dados pessoais (não registre senhas, documentos nem corpo completo de formulários).',
            `; php.ini de desenvolvimento (ilustrativo, não executado aqui)
error_reporting = E_ALL
display_errors = On

; php.ini de produção
error_reporting = E_ALL
display_errors = Off
log_errors = On
error_log = /var/log/php/erros.log`
          ),
          sl(
            'Mensagem genérica para o usuário, detalhe só no log',
            'O padrão seguro: um tratador global (set_exception_handler) captura qualquer exceção não tratada, registra o detalhe interno em um log e mostra ao usuário uma mensagem genérica. Nunca devolva getMessage(), getTraceAsString() nem o texto de erros de banco ao usuário. O exemplo simula o log guardando só a classe da exceção em um array (em produção você usaria error_log() ou uma biblioteca como o Monolog). Depois do tratador global o script termina, por isso ele é a última rede de proteção, não o substituto dos try/catch locais.',
            `<?php declare(strict_types=1);

$log = [];

set_exception_handler(function (Throwable $e) use (&$log): void {
    $log[] = get_class($e) . ': ' . $e->getMessage();
    http_response_code(500);
    echo "Algo deu errado. Tente novamente mais tarde.\\n";
    echo 'registrado no log: ', count($log), ' entrada(s)', "\\n";
    echo 'detalhe interno (só no log): ', $log[0], "\\n";
});

throw new RuntimeException('falha ao consultar tabela clientes');

// Saída (execução real):
// Algo deu errado. Tente novamente mais tarde.
// registrado no log: 1 entrada(s)
// detalhe interno (só no log): RuntimeException: falha ao consultar tabela clientes`
          ),
          sl(
            'Boas práticas',
            '(1) Lance exceções para situações em que a função não consegue cumprir seu contrato; não as use como fluxo normal (para \'usuário não encontrado\' em busca comum, devolver null pode ser mais adequado). (2) Capture no nível que sabe agir: repetir a operação, devolver erro de validação, mostrar mensagem. (3) Nunca use o operador @ para silenciar erros: ele esconde o problema; trate a condição (is_file antes de ler, por exemplo). (4) Preserve a causa com o argumento previous ao relançar. (5) Use finally para liberar recursos. (6) Falhe cedo: valide a entrada na borda e deixe o resto confiar nos tipos. (7) Teste os caminhos de erro, não só o caminho feliz.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual a diferença entre um Warning (como \'Undefined array key\') e uma exceção lançada com throw?', 'a', [
          'O Warning só avisa e o script continua; a exceção interrompe o fluxo',
          'O Warning interrompe o script imediatamente, e a exceção registra uma mensagem de aviso no log',
          'Os dois funcionam exatamente igual e só mudam de nome conforme a versão do PHP',
          'O Warning só existe em desenvolvimento e a exceção só existe em produção, conforme o php.ini'
        ], 'Warnings são avisos não fatais; exceções alteram o fluxo de controle. Com set_error_handler é possível transformar warnings em exceções.'),
        mcq('q2', 'Um TypeError é lançado dentro de um bloco try com catch (Exception $e). O que acontece?', 'c', [
          'É capturado normalmente, pois todo erro do PHP é filho de Exception',
          'É capturado e convertido automaticamente em um Warning, sem interromper o script',
          'Não: TypeError é um Error e não uma Exception; use catch (Throwable)',
          'É ignorado pelo PHP, pois tipos só são verificados em ambiente de desenvolvimento'
        ], 'Throwable tem dois ramos: Error e Exception. catch (Exception) não captura Error; para ambos use Throwable.'),
        mcq('q3', 'Quando executa o bloco finally?', 'd', [
          'Quando uma exceção é lançada e ela não é capturada por um catch',
          'Quando o try termina sem exceção, como confirmação de sucesso',
          'Se o programador chamar finally() manualmente ao final do script',
          'Sempre ao sair do try, com ou sem exceção, inclusive antes de um return'
        ], 'O finally é para limpeza garantida (fechar arquivo, liberar trava) e roda em todos os caminhos de saída do try.'),
        fill('q4', 'Complete a palavra que lança uma exceção.', `___ new InvalidArgumentException('valor inválido');`, ['throw'], 'throw lança o objeto de exceção, interrompendo o fluxo até um catch compatível.'),
        mcq('q5', 'Por que criar uma exceção própria, como SaldoInsuficiente, em vez de lançar sempre Exception?', 'a', [
          'Quem chama pode capturar exatamente esse caso, e a exceção carrega dados úteis',
          'Porque a classe Exception foi removida do PHP 8 e não pode mais ser lançada diretamente',
          'Porque exceções próprias são executadas mais rápido que as nativas do PHP',
          'Porque só exceções próprias podem ser capturadas com try/catch'
        ], 'Tipos específicos permitem tratamentos diferentes para situações diferentes. Exception continua existindo e pode ser capturada como qualquer outra.'),
        mcq('q6', 'Qual configuração é a correta para o ambiente de produção?', 'b', [
          'display_errors ligado, para o usuário relatar com precisão a mensagem exibida na tela',
          'display_errors desligado e log_errors ligado, com erros gravados em um arquivo protegido',
          'error_reporting zerado, para que o PHP não detecte erros e não gere nada para registrar',
          'display_errors ligado para o endereço IP do administrador, sem registrar nada em log'
        ], 'Mensagens na tela vazam caminhos, consultas e versões. Em produção os detalhes vão para um log protegido e o usuário vê uma mensagem genérica; zerar o error_reporting esconde problemas de quem opera.'),
        mcq('q7', 'Um catch captura uma exceção de banco de dados e faz echo $e->getMessage() para o usuário. Qual o problema?', 'c', [
          'Não há problema, pois o usuário precisa saber exatamente o que falhou para corrigir a situação',
          'O getMessage() devolve texto vazio, e o usuário não vê nada',
          'A mensagem pode expor detalhes internos; registre no log e mostre um texto genérico',
          'O echo só funciona dentro do try e causa erro fatal dentro do catch'
        ], 'Mensagens técnicas ajudam atacantes e confundem usuários. A resposta correta é genérica, com o detalhe no log (sem dados pessoais).'),
        fill('q8', 'Complete a função que registra a mensagem no log de erros do PHP.', `___('falha ao conectar no banco');`, ['error_log'], 'error_log grava a mensagem no destino configurado (arquivo de log ou saída de erros do servidor).')
      ]
    },
    {
      id: 'phb-15-arquivos-e-diretorios',
      title: 'Arquivos e diretórios',
      goal: 'Ler e escrever arquivos e diretórios, usar caminhos com __DIR__, entender permissões, flock, e evitar path traversal com realpath.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Ler e escrever arquivos',
            'file_put_contents($caminho, $dados) grava (apaga o conteúdo anterior); com FILE_APPEND acrescenta ao final, e LOCK_EX pede uma trava exclusiva para duas requisições não escreverem ao mesmo tempo e misturarem o conteúdo (flock, travas de arquivo; veja o slide de permissões). file_get_contents() lê tudo de uma vez e file() lê em array de linhas. Para arquivos grandes, abra com fopen() e leia linha a linha com fgets(), gastando pouca memória; sempre fclose(). Todas devolvem false em caso de falha: confira o retorno em vez de silenciar com @. O exemplo usa uma pasta temporária própria e a apaga ao final.',
            `<?php declare(strict_types=1);

$dir = sys_get_temp_dir() . '/phb15_' . bin2hex(random_bytes(4));
mkdir($dir, 0700);
$arq = $dir . '/notas.txt';

file_put_contents($arq, "linha 1\\n");
file_put_contents($arq, "linha 2\\n", FILE_APPEND | LOCK_EX);
echo file_get_contents($arq);

$h = fopen($arq, 'r');
if ($h === false) {
    exit(1);
}
while (($linha = fgets($h)) !== false) {
    echo strlen(rtrim($linha)), ':', rtrim($linha), "\\n";
}
fclose($h);

echo count(file($arq, FILE_IGNORE_NEW_LINES)), " linhas\\n";
$ausente = $dir . '/nao-existe.txt';
var_dump(is_file($arq), is_file($ausente));
$conteudo = is_file($ausente) ? file_get_contents($ausente) : null;
var_dump($conteudo);

unlink($arq);
rmdir($dir);

// Saída (execução real):
// linha 1
// linha 2
// 7:linha 1
// 7:linha 2
// 2 linhas
// bool(true)
// bool(false)
// NULL`
          ),
          sl(
            'Diretórios',
            'mkdir($caminho, $permissao, true) cria pastas (o true cria os níveis intermediários); scandir() lista o conteúdo (inclui \'.\' e \'..\', que você descarta); glob() lista por padrão (*.txt); is_dir() e is_file() testam o tipo; unlink() apaga arquivos e rmdir() apaga pastas vazias. Para percorrer árvores inteiras use RecursiveDirectoryIterator. Cuidado ao apagar: nunca monte caminhos de remoção a partir de entrada do usuário sem validar (a próxima parte mostra como).',
            `<?php declare(strict_types=1);

$base = sys_get_temp_dir() . '/phb15_' . bin2hex(random_bytes(4));
mkdir($base . '/a/b', 0700, true);
file_put_contents($base . '/a/x.txt', '1');
file_put_contents($base . '/a/y.log', '2');

$itens = array_values(array_diff(scandir($base . '/a'), ['.', '..']));
echo implode(', ', $itens), "\\n";
echo count(glob($base . '/a/*.txt')), " arquivo(s) .txt\\n";
var_dump(is_dir($base . '/a/b'), is_file($base . '/a/b'));

unlink($base . '/a/x.txt');
unlink($base . '/a/y.log');
rmdir($base . '/a/b');
rmdir($base . '/a');
rmdir($base);

// Saída (execução real):
// b, x.txt, y.log
// 1 arquivo(s) .txt
// bool(true)
// bool(false)`
          ),
          sl(
            'Caminhos relativos x absolutos e __DIR__',
            'Um caminho ABSOLUTO começa da raiz do sistema (/var/www/app/dados.txt ou C:\\app\\dados.txt). Um caminho RELATIVO (\'dados.txt\', \'../config/app.php\') é resolvido a partir do DIRETÓRIO DE TRABALHO ATUAL do processo, que NÃO é necessariamente a pasta do script: rodar o mesmo script por outra pasta, por tarefa agendada ou pelo servidor web muda o resultado, e o arquivo \'some\'. A solução é montar o caminho a partir da constante __DIR__, que vale a pasta do arquivo atual, e (__FILE__ é o arquivo). Use / mesmo no Windows (o PHP entende) ou DIRECTORY_SEPARATOR. Exemplo: $config = require __DIR__ . \'/../config/app.php\'; e dirname(__DIR__) sobe um nível. Dados que o app grava (logs, uploads) devem ficar numa pasta FORA da raiz pública.',
            `<?php
// ilustrativo, não executado aqui
$config = require __DIR__ . '/../config/app.php';
$dados  = __DIR__ . '/dados/clientes.json';
$raiz   = dirname(__DIR__);  // um nível acima da pasta do arquivo`
          ),
          sl(
            'Permissões e travas (flock)',
            'Em Linux/macOS cada arquivo tem dono e permissões de leitura/escrita/execução para dono, grupo e outros, escritas em octal: 0600 (só o dono lê e escreve), 0644 (todos leem, só o dono escreve) e 0755 para pastas executáveis. Princípio do menor privilégio: dê o mínimo (0600 para arquivos com segredos, 0700 para pastas privadas) e nunca use 0777 para \'resolver\' erro de permissão, pois qualquer usuário do servidor passa a poder alterar o arquivo. O usuário que roda o PHP precisa de escrita só nas pastas em que realmente grava. No Windows os modos octais são em grande parte ignorados. Para evitar que dois processos gravem juntos no mesmo arquivo, existe flock(): fopen, flock($h, LOCK_EX), escrever, flock($h, LOCK_UN), fclose; a opção LOCK_EX de file_put_contents faz isso por você. É uma trava cooperativa: só vale entre quem a usa, e não substitui um banco de dados quando há muita concorrência.',
            `<?php
// ilustrativo, não executado aqui
$h = fopen($arquivo, 'c');
if ($h !== false && flock($h, LOCK_EX)) {
    fwrite($h, "registro\\n");
    fflush($h);
    flock($h, LOCK_UN);
}
if ($h !== false) { fclose($h); }`
          ),
          sl(
            'Path traversal: inseguro e corrigido',
            'Path traversal (travessia de diretório) acontece quando um caminho é montado com um nome vindo do usuário e o nome contém \'..\' para subir de pasta. Com a função INSEGURA abaixo, pedir \'../segredo.txt\' lê um arquivo FORA da pasta pública (aqui, um arquivo fictício que o próprio exemplo cria). A versão CORRIGIDA usa realpath(), que resolve \'..\', links e separadores, e confere que o caminho final continua DENTRO da pasta permitida; a comparação inclui o separador final para que \'/publico2\' não passe como se estivesse dentro de \'/publico\'. Se realpath devolve false (arquivo inexistente), recuse. Melhor ainda: use uma lista de nomes permitidos ou identificadores que você mapeia para arquivos.',
            `<?php declare(strict_types=1);

$raiz = sys_get_temp_dir() . '/phb15_' . bin2hex(random_bytes(4));
$base = $raiz . '/publico';
mkdir($base, 0700, true);
file_put_contents($base . '/ola.txt', 'conteúdo público');
file_put_contents($raiz . '/segredo.txt', 'conteúdo FORA da pasta pública (fictício)');

function lerInseguro(string $base, string $nome): string
{
    return file_get_contents($base . '/' . $nome);
}

function lerSeguro(string $base, string $nome): ?string
{
    $baseReal = realpath($base);
    $alvo = realpath($base . DIRECTORY_SEPARATOR . $nome);
    if ($baseReal === false || $alvo === false) {
        return null;
    }
    if (!str_starts_with($alvo, $baseReal . DIRECTORY_SEPARATOR)) {
        return null;
    }
    return file_get_contents($alvo);
}

foreach (['ola.txt', '../segredo.txt'] as $pedido) {
    echo "inseguro($pedido): ", lerInseguro($base, $pedido), "\\n";
    echo "seguro($pedido): ", lerSeguro($base, $pedido) ?? 'recusado', "\\n";
}

unlink($base . '/ola.txt');
unlink($raiz . '/segredo.txt');
rmdir($base);
rmdir($raiz);

// Saída (execução real):
// inseguro(ola.txt): conteúdo público
// seguro(ola.txt): conteúdo público
// inseguro(../segredo.txt): conteúdo FORA da pasta pública (fictício)
// seguro(../segredo.txt): recusado`
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que um script que lê \'dados.txt\' (caminho relativo) pode funcionar quando rodado de uma pasta e falhar quando agendado por outra ferramenta?', 'a', [
          'Porque o caminho relativo parte do diretório de trabalho do processo',
          'Porque o PHP guarda uma lista de arquivos recentes e só os encontra quando foram abertos antes',
          'Porque arquivos .txt só podem ser lidos pelo navegador e não por tarefas agendadas',
          'Porque o PHP converte caminhos relativos em absolutos uma única vez, na instalação'
        ], 'O diretório de trabalho depende de como o processo foi iniciado. __DIR__ dá a pasta do próprio arquivo e torna o caminho estável.'),
        mcq('q2', 'Qual a finalidade de usar FILE_APPEND | LOCK_EX em file_put_contents?', 'd', [
          'Sobrescrever o arquivo inteiro de forma criptografada para que ninguém o leia',
          'Criar uma cópia de segurança do arquivo antes de gravar e restaurar em caso de erro',
          'Impedir que qualquer outro programa do computador abra o arquivo, mesmo depois de a gravação terminar',
          'Acrescentar ao final do arquivo, com trava exclusiva para duas requisições não misturarem o conteúdo'
        ], 'FILE_APPEND soma ao conteúdo existente; LOCK_EX pede uma trava durante a escrita. A trava é cooperativa e dura só a gravação.'),
        mcq('q3', 'O que o código lerInseguro($base, \'../segredo.txt\') faz, ao concatenar $base . \'/\' . $nome?', 'b', [
          'Recusa a leitura, pois o PHP bloqueia nomes de arquivo que contenham pontos',
          'Lê um arquivo fora da pasta permitida, pois o \'..\' sobe um nível a partir de $base',
          'Lê o arquivo segredo.txt dentro de $base, pois o \'..\' é ignorado na montagem do caminho',
          'Devolve uma string vazia, pois o caminho final é inválido'
        ], 'O sistema de arquivos resolve \'..\' como a pasta pai, então a leitura sai da pasta pública. A correção é validar com realpath e conferir o prefixo.'),
        fill('q4', 'Complete a constante que vale a pasta do arquivo PHP atual.', `$config = require ___ . '/../config/app.php';`, ['__DIR__'], '__DIR__ é a pasta do arquivo atual e evita depender do diretório de trabalho do processo.'),
        mcq('q5', 'Um arquivo guarda uma chave de integração e o erro \'permissão negada\' aparece. Qual modo é o mais adequado, em Linux?', 'c', [
          '0777, pois libera tudo para qualquer usuário e resolve o erro de uma vez',
          '0666, pois libera leitura e escrita para os demais usuários, mas protege contra execução',
          '0600, só o dono lê e escreve, ajustando o dono do arquivo para o usuário que roda o PHP',
          '0000, pois sem permissões o arquivo fica protegido e o PHP o lê de qualquer jeito'
        ], 'Menor privilégio: só o dono acessa. 0777 e 0666 abrem o arquivo para todos os usuários do servidor e 0000 o torna ilegível até para o PHP.'),
        mcq('q6', 'Na checagem str_starts_with($alvo, $baseReal . DIRECTORY_SEPARATOR), por que incluir o separador no final do prefixo?', 'b', [
          'Para que o PHP converta automaticamente o caminho para minúsculas antes de comparar',
          'Para que /dados/publico2 não seja aceita por começar com /dados/publico',
          'Porque str_starts_with só funciona se o texto terminar com uma barra',
          'Para que o realpath consiga resolver links simbólicos que ele ignoraria sem a barra'
        ], 'Comparar só o texto do prefixo aceitaria pastas com nomes que começam igual. O separador garante que o alvo está realmente dentro da pasta.'),
        mcq('q7', 'Para processar um arquivo de log de vários gigabytes, qual abordagem é melhor?', 'c', [
          'file_get_contents para carregar tudo na memória e depois dividir em linhas',
          'file() para ler as linhas em um array antes de filtrar as desejadas',
          'fopen e fgets em laço, lendo uma linha de cada vez e mantendo pouca memória',
          'Chamar file_get_contents várias vezes ao mesmo tempo para acelerar a leitura'
        ], 'Ler em partes limita o uso de memória ao tamanho da linha. As demais opções carregam o arquivo inteiro, o que pode estourar o limite de memória.'),
        fill('q8', 'Complete a função que lê o arquivo inteiro e devolve o conteúdo como texto.', `$texto = ___($arquivo);`, ['file_get_contents'], 'file_get_contents devolve o conteúdo completo como string (ou false se falhar).')
      ]
    },
    {
      id: 'phb-16-datas-e-horas',
      title: 'Datas e horas',
      goal: 'Usar DateTimeImmutable, fusos horários, formatação e intervalos, evitar as armadilhas de mês e horário de verão e guardar datas em UTC.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'DateTimeImmutable, fusos e formatação',
            'Para datas use as classes DateTimeImmutable (preferida) e DateTime. Ambas guardam um instante e um fuso horário. A diferença: DateTime é mutável (modify() altera o próprio objeto, uma fonte de bugs quando o objeto é compartilhado); DateTimeImmutable devolve um objeto NOVO a cada operação e nunca muda o original. format() produz texto a partir de letras: d (dia), m (mês), Y (ano com 4 dígitos), H:i:s (hora, minuto, segundo), e constantes como DATE_ATOM (formato padronizado ISO 8601). Informe SEMPRE o fuso ao criar a data, em vez de depender do padrão do servidor, que pode ser diferente em cada máquina. setTimezone() converte o mesmo instante para outro fuso.',
            `<?php declare(strict_types=1);
$sp = new DateTimeZone('America/Sao_Paulo');
$d = new DateTimeImmutable('2025-03-15 14:30:00', $sp);
echo $d->format('d/m/Y H:i'), "\\n";
echo $d->format(DATE_ATOM), "\\n";

$utc = $d->setTimezone(new DateTimeZone('UTC'));
echo $utc->format('Y-m-d H:i T'), "\\n";
echo $d->getTimestamp() === $utc->getTimestamp() ? "mesmo instante\\n" : "instantes diferentes\\n";

$amanha = $d->modify('+1 day');
echo $d->format('d'), ' ', $amanha->format('d'), "\\n";

// Saída (execução real):
// 15/03/2025 14:30
// 2025-03-15T14:30:00-03:00
// 2025-03-15 17:30 UTC
// mesmo instante
// 15 16`
          ),
          sl(
            'Intervalos, diff e a armadilha do fim de mês',
            'Intervalos são descritos por DateInterval com o formato ISO 8601: P (período), depois partes: P1M2D é 1 mês e 2 dias; PT3H é 3 horas (o T separa a parte de horas). add() e sub() aplicam um intervalo; diff() devolve o intervalo entre duas datas: ->days é o TOTAL de dias, enquanto ->m e ->d são as partes (meses e dias restantes); confundir os dois é erro comum. ARMADILHA de mês: somar 1 mês a 31 de janeiro dá 31 de fevereiro, que não existe, e o PHP \'transborda\' para 3 de março. Para o último dia do mês seguinte use a expressão relativa \'last day of next month\'.',
            `<?php declare(strict_types=1);
$utc = new DateTimeZone('UTC');
$j = new DateTimeImmutable('2025-01-31', $utc);
echo $j->modify('+1 month')->format('Y-m-d'), "\\n";
echo $j->modify('last day of next month')->format('Y-m-d'), "\\n";

$a = new DateTimeImmutable('2025-01-01', $utc);
$b = new DateTimeImmutable('2025-03-15', $utc);
$diff = $a->diff($b);
echo $diff->m, ' meses e ', $diff->d, ' dias; total de dias: ', $diff->days, "\\n";
echo $a->add(new DateInterval('P1M2DT3H'))->format('Y-m-d H:i'), "\\n";

// Saída (execução real):
// 2025-03-03
// 2025-02-28
// 2 meses e 14 dias; total de dias: 73
// 2025-02-03 03:00`
          ),
          sl(
            'Horário de verão: P1D x PT24H',
            'Em fusos com horário de verão, um dia pode ter 23 ou 25 horas. Somar P1D (um dia de calendário) mantém o relógio na mesma hora local; somar PT24H (24 horas corridas) pode mudar a hora que aparece no relógio. Além disso, algumas horas locais NÃO EXISTEM (quando o relógio pula uma hora) e outras acontecem DUAS vezes (quando volta). As regras mudam por decisão de governos, e o PHP traz uma base de fusos que precisa ser atualizada com o PHP. Por isso: nunca faça contas de data como segundos fixos (86400 por dia), use DateInterval, e use nomes de fuso completos como \'America/Sao_Paulo\' (nunca siglas como BRT ou deslocamentos fixos para datas do usuário).',
            `<?php declare(strict_types=1);
$ny = new DateTimeZone('America/New_York');
$ini = new DateTimeImmutable('2025-03-08 12:00', $ny);
echo $ini->add(new DateInterval('P1D'))->format('Y-m-d H:i T'), "\\n";
echo $ini->add(new DateInterval('PT24H'))->format('Y-m-d H:i T'), "\\n";

$inexistente = new DateTimeImmutable('2025-03-09 02:30', $ny);
echo $inexistente->format('Y-m-d H:i T'), "\\n";

// Saída (execução real):
// 2025-03-09 12:00 EDT
// 2025-03-09 13:00 EDT
// 2025-03-09 03:30 EDT`
          ),
          sl(
            'Guardar em UTC, validar entrada e exibir no fuso do usuário',
            'Regra de ouro: GUARDE datas como instantes em UTC (ou como timestamp) e CONVERTA para o fuso da pessoa só na hora de exibir. Assim ordenações, comparações e relatórios não dependem de horário de verão nem de onde o servidor está. Entrada de usuário deve ser interpretada com createFromFormat(), informando o formato esperado e o fuso dele. Cuidado: createFromFormat aceita \'31/02/2025\' e \'transborda\' para março, sinalizando só um AVISO em getLastErrors(); confira os avisos para rejeitar datas inexistentes. getLastErrors() devolve false quando não há avisos nem erros, em versões recentes.',
            `<?php declare(strict_types=1);
$sp = new DateTimeZone('America/Sao_Paulo');

function lerData(string $texto, DateTimeZone $fuso): ?DateTimeImmutable
{
    $d = DateTimeImmutable::createFromFormat('!d/m/Y H:i', $texto, $fuso);
    $erros = DateTimeImmutable::getLastErrors();
    $problemas = $erros === false ? 0 : $erros['warning_count'] + $erros['error_count'];
    return ($d === false || $problemas > 0) ? null : $d;
}

$local = lerData('15/03/2025 09:00', $sp);
$guardar = $local->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d\\TH:i:s\\Z');
echo 'guardado: ', $guardar, "\\n";
$exibir = (new DateTimeImmutable($guardar))->setTimezone(new DateTimeZone('Asia/Tokyo'));
echo 'em Tóquio: ', $exibir->format('d/m/Y H:i'), "\\n";
var_dump(lerData('31/02/2025 10:00', $sp));

// Saída (execução real):
// guardado: 2025-03-15T12:00:00Z
// em Tóquio: 15/03/2025 21:00
// NULL`
          ),
          sl(
            'Boas práticas com datas',
            '(1) Prefira DateTimeImmutable. (2) Sempre informe o fuso ao criar e converter: não dependa do padrão do servidor (date_default_timezone_set é uma rede de segurança, não uma estratégia). (3) Guarde em UTC e exiba no fuso do usuário (guarde também o nome do fuso da pessoa, se precisar). (4) Não calcule com 86400 segundos nem com strtotime sobre texto vindo do usuário sem validar. (5) Para datas SEM hora (aniversário, vencimento), use formatos de data pura e evite horas ocultas que mudam o dia ao converter fusos. (6) Teste casos de borda: fim de mês, ano bissexto (29 de fevereiro) e viradas de horário de verão. (7) Datas podem ser dado pessoal (nascimento): colete só se necessário, o princípio da minimização da LGPD.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual a principal vantagem de DateTimeImmutable sobre DateTime?', 'a', [
          'Cada operação devolve um novo objeto e o original nunca muda, evitando alterações inesperadas',
          'Ele é mais rápido, pois dispensa a verificação de fusos horários em cada operação',
          'Ele aceita datas anteriores ao ano 1970, que DateTime não consegue representar',
          'Ele guarda a data como texto, o que evita problemas de conversão'
        ], 'A imutabilidade evita bugs quando o mesmo objeto é compartilhado. As duas classes usam fusos e representam datas fora de 1970.'),
        mcq('q2', 'Qual o resultado de somar 1 mês a 31 de janeiro de 2025 com modify(\'+1 month\')?', 'd', [
          '28 de fevereiro de 2025, pois o PHP ajusta para o último dia do mês válido',
          '31 de fevereiro de 2025, pois datas inválidas são aceitas e guardadas como estão',
          'Um erro de data inválida, pois o modify lança exceção quando o dia não existe',
          '3 de março de 2025, pois 31 de fevereiro não existe e o PHP transborda para o mês seguinte'
        ], 'O PHP calcula a data nominal (31/02) e a normaliza para 03/03. Para o último dia do mês seguinte use \'last day of next month\'.'),
        mcq('q3', 'Em um fuso com horário de verão, qual a diferença entre add(new DateInterval(\'P1D\')) e add(new DateInterval(\'PT24H\')) num dia de mudança do relógio?', 'a', [
          'P1D soma um dia de calendário; PT24H soma 24 horas corridas',
          'Não há diferença: os dois devolvem o mesmo instante, pois um dia tem 24 horas',
          'P1D avança 24 horas corridas e PT24H avança um dia de calendário, mantendo a hora local',
          'O PT24H lança uma exceção quando o dia tem 23 ou 25 horas, e o P1D funciona normalmente'
        ], 'Dias de mudança de horário de verão têm 23 ou 25 horas. P1D respeita o calendário e PT24H respeita o relógio corrido.'),
        fill('q4', 'Complete o nome do fuso para guardar o instante de forma padronizada.', `$d->setTimezone(new DateTimeZone('___'));`, ['UTC'], 'Guardar em UTC elimina a dependência de horário de verão e do fuso do servidor; converte-se para o fuso do usuário só na exibição.'),
        mcq('q5', 'Um sistema atende usuários em vários países e mostra horários de reuniões. Qual estratégia é a mais segura?', 'c', [
          'Guardar o texto digitado por cada usuário no fuso dele, sem registrar de qual fuso veio',
          'Guardar tudo no fuso do servidor e pedir que cada usuário faça a conta mentalmente',
          'Guardar os instantes em UTC e converter para o fuso de cada pessoa só na hora de exibir',
          'Guardar a hora de Brasília e subtrair um número fixo de horas conforme o país'
        ], 'UTC é um referencial único e sem horário de verão. Sem o fuso, o texto digitado fica ambíguo e deslocamentos fixos erram nas mudanças de horário.'),
        mcq('q6', 'O que acontece com DateTimeImmutable::createFromFormat(\'d/m/Y\', \'31/02/2025\')?', 'b', [
          'Devolve false imediatamente, pois datas inexistentes nunca são aceitas pelo PHP',
          'Devolve uma data de março, com aviso em getLastErrors()',
          'Devolve 31 de fevereiro de 2025 e o programa segue sem qualquer aviso',
          'Lança uma exceção DateMalformedStringException nesta versão'
        ], 'O PHP normaliza a data e sinaliza só um aviso. Por isso a validação deve olhar getLastErrors(). A mensagem de exceção é de versões recentes e não ocorre aqui.'),
        mcq('q7', 'Entre 1/jan e 15/mar de 2025, diff() devolve m=2 e d=14, e days=73. O que significa days?', 'd', [
          'Os dias que sobram depois de contar os meses completos',
          'O número de dias úteis, descontando sábados e domingos do intervalo',
          'O dia do mês final da diferença, que vale 14 neste exemplo',
          'O total de dias corridos entre as duas datas, independente da divisão em meses'
        ], 'days é o total corrido; d é só a parte de dias depois dos meses. Dias úteis exigem outro cálculo.'),
        fill('q8', 'Complete o nome da classe de data imutável do PHP.', `$d = new ___('2025-01-01', new DateTimeZone('UTC'));`, ['DateTimeImmutable'], 'DateTimeImmutable cria objetos de data que nunca são alterados no lugar; cada operação devolve um novo.')
      ]
    },
    {
      id: 'phb-17-json-e-serializacao',
      title: 'JSON e serialização',
      goal: 'Codificar e decodificar JSON com flags e exceções, controlar a saída com JsonSerializable e evitar unserialize com dados externos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'json_encode e flags',
            'JSON é o formato de texto mais usado para trocar dados entre sistemas (APIs, configuração). json_encode() converte arrays e objetos PHP em texto JSON: um array com chaves de texto vira objeto JSON {...}; um array de chaves 0, 1, 2... vira lista [...]. Por padrão, letras acentuadas saem como \\u00e7 (válido, mas ilegível); JSON_UNESCAPED_UNICODE mantém os acentos e JSON_PRETTY_PRINT identifica o texto para leitura humana. Combine flags com | (barra vertical). Em produção, o texto compacto é o normal.',
            `<?php declare(strict_types=1);
$dados = ['nome' => 'Ana Conceição', 'ativo' => true, 'tags' => ['php', 'json'], 'nota' => 9.5, 'extra' => null];
echo json_encode($dados), "\\n";
echo json_encode($dados, JSON_UNESCAPED_UNICODE), "\\n";
echo json_encode($dados, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), "\\n";
echo json_encode(['a', 'b']), ' ', json_encode([1 => 'a', 2 => 'b']), "\\n";

// Saída (execução real):
// {"nome":"Ana Concei\\u00e7\\u00e3o","ativo":true,"tags":["php","json"],"nota":9.5,"extra":null}
// {"nome":"Ana Conceição","ativo":true,"tags":["php","json"],"nota":9.5,"extra":null}
// {
//     "nome": "Ana Conceição",
//     "ativo": true,
//     "tags": [
//         "php",
//         "json"
//     ],
//     "nota": 9.5,
//     "extra": null
// }
// ["a","b"] {"1":"a","2":"b"}`
          ),
          sl(
            'json_decode e erros: JSON_THROW_ON_ERROR',
            'json_decode() converte texto JSON em PHP. Por padrão devolve OBJETOS (stdClass) e acessam-se com seta ($o->nome); com o segundo argumento true devolve ARRAYS associativos ($a[\'nome\']), a escolha mais comum. O perigo: com JSON inválido ele devolve null SEM lançar nada, e null também é um JSON válido (\'null\'), então não dá para distinguir erro de valor sem consultar json_last_error(). A solução moderna é a flag JSON_THROW_ON_ERROR (que se passa no quarto argumento): erro vira JsonException. Use sempre em dados externos e trate a exceção com uma resposta genérica de 400.',
            `<?php declare(strict_types=1);
$json = '{"nome":"Ana","idade":30,"endereco":{"cidade":"Recife"}}';
$o = json_decode($json);
echo get_class($o), ' ', $o->endereco->cidade, "\\n";
$a = json_decode($json, true);
echo $a['endereco']['cidade'], "\\n";

var_dump(json_decode('{quebrado'));
echo json_last_error_msg(), "\\n";
var_dump(json_decode('null'));

try {
    json_decode('{quebrado', true, 512, JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    echo 'JsonException: ', $e->getMessage(), "\\n";
}

// Saída (execução real):
// stdClass Recife
// Recife
// NULL
// Syntax error
// NULL
// JsonException: Syntax error`
          ),
          sl(
            'JsonSerializable: controlando o que sai',
            'json_encode() de um objeto inclui só as propriedades PÚBLICAS. Para decidir exatamente o que expor, implemente a interface JsonSerializable e devolva um array no método jsonSerialize(). É a prática correta para não vazar dados: hash de senha, tokens, documentos e e-mails completos nunca devem ir para a resposta de uma API sem necessidade (minimização, princípio da LGPD). O exemplo expõe o e-mail mascarado e nunca o hash da senha. Usamos dados fictícios.',
            `<?php declare(strict_types=1);

final class Usuario implements JsonSerializable
{
    public function __construct(
        private string $nome,
        private string $email,
        private string $senhaHash,
    ) {}

    public function jsonSerialize(): array
    {
        return ['nome' => $this->nome, 'email' => $this->mascarar($this->email)];
    }

    private function mascarar(string $e): string
    {
        [$usuario, $dominio] = explode('@', $e);
        return substr($usuario, 0, 1) . '***@' . $dominio;
    }
}

echo json_encode(new Usuario('Ana', 'usuario@example.com', '<hash>'), JSON_THROW_ON_ERROR), "\\n";

$anonimo = new class {
    public string $a = 'x';
    private string $b = 'privado';
};
echo json_encode($anonimo), "\\n";

// Saída (execução real):
// {"nome":"Ana","email":"u***@example.com"}
// {"a":"x"}`
          ),
          sl(
            'Armadilhas do JSON',
            '(1) Array vazio vira [] (lista), nunca {}: para um objeto vazio use new stdClass ou JSON_FORCE_OBJECT. (2) Números inteiros muito grandes viram float e perdem precisão (identificadores grandes devem trafegar como texto). (3) Floats têm a imprecisão de sempre (0.1 + 0.2). (4) Texto que não é UTF-8 válido faz o json_encode falhar: com JSON_THROW_ON_ERROR você descobre, sem ela, o resultado é false silencioso. (5) JSON não tem tipo de data: use texto ISO 8601 em UTC (lição anterior). (6) Nunca monte JSON concatenando texto à mão; use json_encode, que escapa aspas e caracteres especiais por você.',
            `<?php declare(strict_types=1);
echo json_encode([]), json_encode(new stdClass()), json_encode([], JSON_FORCE_OBJECT), "\\n";
var_dump(json_decode('12345678901234567890'));
echo json_encode(0.1 + 0.2), "\\n";
try {
    json_encode("\\xB1\\x31", JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    echo 'JsonException: ', $e->getMessage(), "\\n";
}

// Saída (execução real):
// []{}{}
// float(1.2345678901234567E+19)
// 0.30000000000000004
// JsonException: Malformed UTF-8 characters, possibly incorrectly encoded`
          ),
          sl(
            'serialize e por que não usar unserialize com dados externos',
            'serialize() converte QUALQUER valor PHP (incluindo objetos) em um texto próprio do PHP, e unserialize() faz o caminho de volta, RECRIANDO objetos das classes citadas no texto. Se o texto vem de fora (formulário, cookie, parâmetro, arquivo enviado), quem o controla escolhe quais classes serão instanciadas e com quais valores: isso é \'injeção de objetos\', uma família de vulnerabilidades graves. Regra: com dado que não é seu, use JSON (que só carrega valores simples). Se for inevitável usar unserialize, passe allowed_classes (false ou uma lista curta) para que classes não previstas virem um objeto inerte, como mostrado abaixo.',
            `<?php declare(strict_types=1);

final class Config
{
    public function __construct(public string $tema = 'claro') {}
}

$s = serialize(new Config('escuro'));
echo $s, "\\n";

$ok = unserialize($s, ['allowed_classes' => [Config::class]]);
echo get_class($ok), ' ', $ok->tema, "\\n";

$bloqueado = unserialize($s, ['allowed_classes' => false]);
echo get_class($bloqueado), "\\n";

// Saída (execução real):
// O:6:"Config":1:{s:4:"tema";s:6:"escuro";}
// Config escuro
// __PHP_Incomplete_Class`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual a diferença na saída de json_encode([\'a\', \'b\']) e json_encode([1 => \'a\', 2 => \'b\'])?', 'b', [
          'Não há diferença: os dois produzem exatamente a mesma lista JSON ["a","b"]',
          'O primeiro é uma lista JSON ["a","b"] e o segundo um objeto JSON com chaves numéricas',
          'O primeiro é um objeto JSON e o segundo uma lista, pois as chaves do segundo são explícitas',
          'O segundo lança erro, pois chaves de array não podem começar em 1 para virar JSON'
        ], 'Arrays com chaves sequenciais a partir de 0 viram lista; qualquer outro conjunto de chaves vira objeto.'),
        mcq('q2', 'json_decode(\'{quebrado\', true) é executado sem flags. O que acontece e qual a melhor prática?', 'c', [
          'Lança JsonException automaticamente, então a flag é dispensável em dados externos',
          'Devolve um array vazio, que já indica com clareza que o JSON era inválido',
          'Devolve null sem lançar nada; use JSON_THROW_ON_ERROR para que o erro vire JsonException',
          'Devolve false, valor que não aparece em JSON válido e que permite distinguir o erro'
        ], 'Sem a flag o PHP devolve null silenciosamente, e \'null\' também é JSON válido. A exceção torna a falha explícita.'),
        mcq('q3', 'Qual a diferença entre json_decode($j) e json_decode($j, true)?', 'a', [
          'Sem o true devolve objetos stdClass (acessados com ->); com true devolve arrays associativos',
          'Sem o true devolve um texto limpo e com true devolve a lista de chaves do JSON',
          'Com o true o PHP valida o JSON com mais rigor e sem ele aceita qualquer texto',
          'Com o true os números são convertidos para texto e sem ele permanecem como números'
        ], 'O segundo argumento (associative) escolhe entre objetos e arrays. A validação não muda: o que muda é a estrutura devolvida.'),
        fill('q4', 'Complete a flag que faz json_decode lançar JsonException em caso de erro.', `json_decode($texto, true, 512, ___);`, ['JSON_THROW_ON_ERROR'], 'JSON_THROW_ON_ERROR transforma falhas de codificação e decodificação em JsonException.'),
        mcq('q5', 'Uma API devolve um objeto Usuario que tem a propriedade senhaHash. Qual a forma mais segura de controlar a saída JSON?', 'd', [
          'Tornar a propriedade senhaHash public e confiar que o cliente a ignora',
          'Aplicar json_encode ao objeto inteiro e remover o campo no navegador com JavaScript',
          'Guardar o hash em uma propriedade static, pois json_encode não serializa membros estáticos e o dado fica seguro em memória',
          'Implementar JsonSerializable e devolver só os campos que podem ser expostos'
        ], 'jsonSerialize() define exatamente o que sai; o dado sensível nunca deixa o servidor. Remover no navegador é tarde demais e tornar público piora.'),
        mcq('q6', 'Por que unserialize() com texto vindo de um cookie ou formulário é perigoso?', 'a', [
          'Quem controla o texto escolhe quais classes serão recriadas e com quais valores',
          'Porque o unserialize é muito lento e pode travar o servidor com textos grandes',
          'Porque o texto serializado é criptografado e o PHP perde a chave ao decodificar',
          'Porque o unserialize só funciona com arrays e falha silenciosamente com qualquer outro tipo'
        ], 'O formato recria objetos das classes citadas, então a entrada decide o que existe na memória. Com dados externos use JSON.'),
        mcq('q7', 'Por que json_encode([]) devolve [] e não {}?', 'c', [
          'Porque os arrays vazios são removidos do JSON e o colchete é só um marcador visual',
          'Porque o PHP converte {} em [] nesta versão, sem opção de mudar o resultado',
          'Porque um array vazio vira lista; para {} use um objeto vazio ou JSON_FORCE_OBJECT',
          'Porque json_encode só gera objetos quando o array tem pelo menos um elemento de texto'
        ], 'O array vazio é indistinguível de uma lista vazia. new stdClass() ou JSON_FORCE_OBJECT produzem {}.'),
        fill('q8', 'Complete a interface que um objeto implementa para controlar seu json_encode.', `final class Usuario implements ___ { /* jsonSerialize */ }`, ['JsonSerializable'], 'JsonSerializable exige o método jsonSerialize(), cujo retorno é o que json_encode usa no lugar das propriedades públicas.')
      ]
    },
    {
      id: 'phb-18-http-no-php',
      title: 'HTTP no PHP',
      goal: 'Usar $_GET, $_POST, $_SERVER, header(), códigos de status, redirecionamento e php://input, sem confiar cegamente nos dados da requisição.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Superglobais e o que cada uma contém',
            'Superglobais são arrays que o PHP preenche a cada requisição e que existem em qualquer escopo. $_GET traz os parâmetros da URL depois do ? (/ola?nome=Ana). $_POST traz os campos de formulário enviados no corpo da requisição (tipos application/x-www-form-urlencoded e multipart/form-data). $_COOKIE traz os cookies enviados pelo navegador. $_FILES traz uploads. $_SERVER traz informações da requisição e do servidor (método, URI, cabeçalhos com prefixo HTTP_). $_REQUEST mistura GET, POST e COOKIE: evite, pois esconde de onde veio o dado. REGRA DE OURO: tudo isso é ENTRADA NÃO CONFIÁVEL: o cliente controla cada byte. Os valores são sempre texto ou array (?nome[]=x faz $_GET[\'nome\'] ser array): valide o tipo antes de usar (is_string).'
          ),
          sl(
            'Métodos HTTP e códigos de status',
            'O método diz a intenção. GET pede um recurso e NÃO deve alterar nada no servidor (é seguro): robôs, prefetch e links podem disparar GETs sem o usuário saber, por isso \'apagar\' por GET é erro grave. POST envia dados para processar (criar, alterar). PUT, PATCH e DELETE são usados em APIs. O código de status diz o resultado: 200 OK; 201 criado; 301 e 302/303 redirecionamentos; 400 requisição inválida; 401 sem autenticação; 403 sem permissão; 404 não encontrado; 405 método não permitido (deve vir com o cabeçalho Allow); 422 dados válidos como sintaxe mas rejeitados na validação; 500 erro interno do servidor. Use o código certo: clientes e ferramentas decidem pelo status, não pelo texto.'
          ),
          sl(
            'header(), http_response_code() e redirecionamento',
            'header(\'Nome: valor\') define um cabeçalho da resposta (Content-Type, Location, Cache-Control...). http_response_code(404) define o status. IMPORTANTE: cabeçalhos precisam ser enviados ANTES de qualquer saída (echo, HTML, até um espaço antes de <?php); senão o PHP avisa \'headers already sent\' e o cabeçalho é perdido. Redirecionar é responder com status 3xx e o cabeçalho Location; depois SEMPRE chame exit, porque o script continuaria executando o resto do código (e talvez alterando dados) mesmo com o navegador já indo embora. php://input é o corpo bruto da requisição, usado quando o cliente envia JSON (nesse caso $_POST fica vazio): json_decode(file_get_contents(\'php://input\'), true).',
            `<?php
// ilustrativo: padrão de redirecionamento
header('Location: /painel', true, 303);
exit;`
          ),
          sl(
            'O servidor de exemplo',
            'A seguir um pequeno \'roteador\' para o servidor embutido, só para localhost (127.0.0.1): ele implementa rotas que usam tudo o que vimos. Observe o cuidado com $_GET[\'nome\'] (valida tipo e tamanho), o 405 com Allow, a leitura de php://input com json_decode e o uso de REMOTE_ADDR junto com o cabeçalho X-Forwarded-For. O slide seguinte roda este servidor DE VERDADE (php -S em 127.0.0.1) e mostra as respostas reais de um cliente PHP.',
            `<?php declare(strict_types=1);
// router.php: servidor de exemplo, só para localhost
$metodo = $_SERVER['REQUEST_METHOD'];
$caminho = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

function texto(int $status, string $corpo): void
{
    http_response_code($status);
    header('Content-Type: text/plain; charset=UTF-8');
    header('X-Content-Type-Options: nosniff');
    echo $corpo, "\\n";
}

if ($caminho === '/ola' && $metodo === 'GET') {
    $nome = $_GET['nome'] ?? 'visitante';
    if (!is_string($nome) || mb_strlen($nome) > 30) {
        texto(400, 'nome inválido');
        exit;
    }
    texto(200, 'Olá, ' . $nome);
} elseif ($caminho === '/contato') {
    if ($metodo !== 'POST') {
        header('Allow: POST');
        texto(405, 'use POST');
        exit;
    }
    $msg = $_POST['mensagem'] ?? '';
    texto(200, 'recebi ' . (is_string($msg) ? mb_strlen($msg) : 0) . ' caracteres');
} elseif ($caminho === '/api/eco' && $metodo === 'POST') {
    $dados = json_decode(file_get_contents('php://input'), true);
    if (!is_array($dados)) {
        texto(400, 'JSON inválido');
        exit;
    }
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode(['campos' => array_keys($dados)]), "\\n";
} elseif ($caminho === '/antigo') {
    header('Location: /ola', true, 301);
} elseif ($caminho === '/ip') {
    $xff = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '-';
    texto(200, 'REMOTE_ADDR=' . $_SERVER['REMOTE_ADDR'] . ' | X-Forwarded-For (informado pelo cliente)=' . $xff);
} else {
    texto(404, 'não encontrado');
}`
          ),
          sl(
            'Requisições reais ao servidor local',
            'Este cliente PHP (usando stream context, sem curl) fez as chamadas abaixo ao servidor do slide anterior, e a saída é a real. Leia: o parâmetro nome[]=x virou 400 porque não é string; GET em /contato recebeu 405 com Allow; o JSON quebrado deu 400 e o válido foi lido de php://input; /antigo respondeu 301 com Location; e em /ip o REMOTE_ADDR é o par TCP real (127.0.0.1), enquanto o X-Forwarded-For é só o que o cliente declarou: qualquer um pode enviar esse cabeçalho com o valor que quiser. Atrás de um proxy ou balanceador legítimo, configure o proxy confiável e só então use esse cabeçalho. O mesmo vale para HTTP_HOST, HTTP_USER_AGENT e outros cabeçalhos HTTP_*: são texto do cliente.',
            `<?php declare(strict_types=1);
// Cliente PHP de teste: faz requisições ao servidor local e mostra a resposta
function pedir(string $metodo, string $url, array $cabecalhos = [], ?string $corpo = null): void
{
    $ctx = stream_context_create(['http' => [
        'method' => $metodo,
        'header' => implode("\\r\\n", $cabecalhos),
        'content' => $corpo ?? '',
        'ignore_errors' => true,
        'follow_location' => 0,
        'timeout' => 5,
    ]]);
    $resposta = file_get_contents('http://127.0.0.1:8090' . $url, false, $ctx);
    $linhas = $http_response_header ?? [];
    echo "$metodo $url -> ", $linhas[0] ?? '?', "\\n";
    foreach ($linhas as $h) {
        if (preg_match('/^(Content-Type|Location|Allow):/i', $h)) {
            echo '   ', $h, "\\n";
        }
    }
    echo '   corpo: ', trim((string) $resposta), "\\n";
}

$form = 'Content-Type: application/x-www-form-urlencoded';
pedir('GET', '/ola?nome=Ana');
pedir('GET', '/ola?nome[]=x');
pedir('POST', '/contato', [$form], 'mensagem=Oi+mundo');
pedir('GET', '/contato');
pedir('POST', '/api/eco', ['Content-Type: application/json'], '{"a":1,"b":2}');
pedir('POST', '/api/eco', ['Content-Type: application/json'], '{quebrado');
pedir('GET', '/antigo');
pedir('GET', '/ip', ['X-Forwarded-For: 203.0.113.9']);
pedir('GET', '/nada');

// Saída (execução real):
// GET /ola?nome=Ana -> HTTP/1.1 200 OK
//    Content-Type: text/plain; charset=UTF-8
//    corpo: Olá, Ana
// GET /ola?nome[]=x -> HTTP/1.1 400 Bad Request
//    Content-Type: text/plain; charset=UTF-8
//    corpo: nome inválido
// POST /contato -> HTTP/1.1 200 OK
//    Content-Type: text/plain; charset=UTF-8
//    corpo: recebi 8 caracteres
// GET /contato -> HTTP/1.1 405 Method Not Allowed
//    Allow: POST
//    Content-Type: text/plain; charset=UTF-8
//    corpo: use POST
// POST /api/eco -> HTTP/1.1 200 OK
//    Content-Type: application/json; charset=UTF-8
//    corpo: {"campos":["a","b"]}
// POST /api/eco -> HTTP/1.1 400 Bad Request
//    Content-Type: text/plain; charset=UTF-8
//    corpo: JSON inválido
// GET /antigo -> HTTP/1.1 301 Moved Permanently
//    Location: /ola
//    Content-type: text/html; charset=UTF-8
//    corpo:
// GET /ip -> HTTP/1.1 200 OK
//    Content-Type: text/plain; charset=UTF-8
//    corpo: REMOTE_ADDR=127.0.0.1 | X-Forwarded-For (informado pelo cliente)=203.0.113.9
// GET /nada -> HTTP/1.1 404 Not Found
//    Content-Type: text/plain; charset=UTF-8
//    corpo: não encontrado`
          ),
          sl(
            'Boas práticas na leitura da requisição',
            '(1) Valide tipo, tamanho e formato de cada parâmetro antes de usar (is_string, filter_var, listas de permissão). (2) Use o método certo: GET para leitura sem efeitos, POST para alterar, e proteja ações que alteram estado contra CSRF (lição de formulários). (3) Responda com o status adequado e mensagens curtas, sem detalhes internos. (4) Defina o Content-Type correto e, em respostas de texto, X-Content-Type-Options: nosniff. (5) Nunca confie em $_SERVER[\'HTTP_*\'] para decisões de segurança (IP, host, \'é uma chamada interna\'). (6) Limite o tamanho do corpo aceito (post_max_size) e responda 413 se necessário. (7) Não registre em log corpo de requisições com dados pessoais; registre só o necessário (método, caminho, status), respeitando a minimização da LGPD. (Para aprofundar protocolos, veja o curso de Redes; para ataques web, o de Segurança Web.)'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma requisição chega a /ola?nome=Ana. Onde o PHP coloca o valor \'Ana\'?', 'd', [
          'No array $_POST, pois todo parâmetro de formulário vai para lá',
          'No array $_COOKIE, pois o navegador guarda o parâmetro depois da requisição',
          'Em uma variável global $nome criada automaticamente pelo PHP',
          'No array $_GET, na chave \'nome\''
        ], 'Parâmetros da URL (query string) vão para $_GET. $_POST traz o corpo da requisição e variáveis globais automáticas (register_globals) foram removidas por serem inseguras.'),
        mcq('q2', 'Um endpoint aceita só POST e recebe um GET. Qual resposta é a mais adequada?', 'b', [
          '200 com uma mensagem de erro, pois o servidor entendeu a requisição',
          '405 (método não permitido) com o cabeçalho Allow: POST',
          '404, pois o endereço só existe para o método POST e para o GET não existe',
          '500, pois receber um método diferente é uma falha do servidor'
        ], '405 diz que o recurso existe mas o método não é aceito, e Allow informa os métodos válidos. 200 esconderia o erro dos clientes e 500 indicaria falha interna.'),
        mcq('q3', 'O código faz echo \'<p>Bem-vindo</p>\'; e depois header(\'Location: /painel\'); O que ocorre?', 'c', [
          'O redirecionamento funciona normalmente, pois o PHP bufferiza o echo até o fim do script',
          'O navegador recebe o redirecionamento e ignora a saída anterior',
          'O cabeçalho é perdido e o PHP avisa \'headers already sent\', pois a saída já começou',
          'O PHP lança uma exceção e interrompe o script antes do echo'
        ], 'Cabeçalhos HTTP vêm antes do corpo. Depois do primeiro byte de saída já não é possível alterá-los (a menos que haja buffer de saída ligado, o que não é o padrão).'),
        fill('q4', 'Complete o endereço especial que dá acesso ao corpo bruto (por exemplo JSON) da requisição.', `$corpo = file_get_contents('___');`, ['php://input'], 'php://input lê o corpo cru da requisição; com JSON o $_POST fica vazio.'),
        mcq('q5', 'Um sistema limita tentativas de login por IP usando $_SERVER[\'HTTP_X_FORWARDED_FOR\'] direto. Qual o problema?', 'b', [
          'Não há problema, pois cabeçalhos HTTP_* são preenchidos pelo servidor e não podem ser alterados',
          'O cabeçalho vem do cliente, que pode trocar o valor a cada tentativa',
          'O cabeçalho só existe em requisições POST, então GET não teria IP',
          'O PHP descarta o X-Forwarded-For se o IP estiver em formato IPv6'
        ], 'Todo cabeçalho HTTP_* é texto do cliente. O IP confiável é o do par TCP (REMOTE_ADDR) ou o informado por um proxy sob seu controle, configurado como confiável.'),
        mcq('q6', 'A requisição chega como /ola?nome[]=x e o código faz mb_strlen($_GET[\'nome\']). Qual o risco e a correção?', 'd', [
          'Não há risco, pois o PHP junta os itens do array em um texto automaticamente',
          'O risco é só estético; o PHP converte o array para o texto \'Array\' sem qualquer problema',
          'O risco existe quando o parâmetro tem mais de 30 caracteres',
          '$_GET[\'nome\'] é um array e causa erro de tipo; valide com is_string antes de usar'
        ], 'Colchetes no nome do parâmetro transformam o valor em array. Funções de texto lançam TypeError (ou convertem de forma inesperada) e a validação de tipo evita o problema.'),
        mcq('q7', 'Uma página \'excluir\' funciona por links GET (/excluir?id=7). Por que é uma má ideia?', 'a', [
          'GET deve ser seguro e repetível, e excluir altera dados',
          'Porque o PHP não consegue ler o parâmetro id quando ele vem por GET',
          'Porque GET exige HTTPS e a página poderia ficar sem criptografia',
          'Porque o código de status 200 não pode ser usado com exclusões'
        ], 'Operações que alteram dados devem usar POST/DELETE com proteção CSRF. Um GET é repetível e pode ser disparado por terceiros ou ferramentas automáticas.'),
        fill('q8', 'Complete o código de status para \'recurso não encontrado\'.', `http_response_code(___);`, ['404'], '404 indica que o recurso solicitado não existe no servidor.')
      ]
    },
    {
      id: 'phb-19-formularios-e-validacao',
      title: 'Formulários e validação',
      goal: 'Receber formulários com segurança: validar com filter_var e lista de permissão, escapar a saída com htmlspecialchars, usar token CSRF e o padrão PRG.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Enviando um formulário',
            'Um formulário HTML é uma tela para montar uma requisição: o atributo method escolhe o método (use post quando o envio altera algo), action indica o endereço que receberá os dados, e cada campo com o atributo name vira uma chave em $_POST. O navegador manda tudo como TEXTO, mesmo em <input type="number">. Atributos como required, maxlength e type="email" ajudam o usuário, mas NÃO são segurança: quem quiser envia a requisição sem o navegador (com um script ou ferramenta), ignorando qualquer regra do HTML ou do JavaScript. Toda validação que importa acontece de novo no SERVIDOR. Fluxo saudável: ler, validar, se houver erro mostrar mensagens com os valores preenchidos (escapados), se estiver certo processar e redirecionar.',
            `<form method="post" action="/cadastro">
  <label>Nome <input name="nome" maxlength="60" required></label>
  <label>E-mail <input name="email" type="email" required></label>
  <input type="hidden" name="csrf" value="<?= htmlspecialchars($token, ENT_QUOTES, 'UTF-8') ?>">
  <button>Enviar</button>
</form>
<!-- ilustrativo: HTML com PHP, não executado aqui -->`
          ),
          sl(
            'Validação com filter_var',
            'filter_var($valor, FILTER_VALIDATE_...) valida (e converte) um valor: FILTER_VALIDATE_EMAIL, FILTER_VALIDATE_INT (aceita faixa com options min_range e max_range), FILTER_VALIDATE_URL, FILTER_VALIDATE_BOOLEAN. Devolve o valor convertido se válido e false se inválido (null com a flag FILTER_NULL_ON_FAILURE). ARMADILHA: filter_var(\'0\', FILTER_VALIDATE_INT) devolve o inteiro 0, que é \'falsy\'; por isso compare SEMPRE com === false, nunca com if (!filter_var(...)). A validação de e-mail só confere o FORMATO; não prova que a caixa existe (para isso se envia uma confirmação).',
            `<?php declare(strict_types=1);
var_dump(filter_var('usuario@example.com', FILTER_VALIDATE_EMAIL));
var_dump(filter_var('isto-nao-e-email', FILTER_VALIDATE_EMAIL));
var_dump(filter_var('0', FILTER_VALIDATE_INT));
var_dump(filter_var('42', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 10]]));
var_dump(filter_var('abc', FILTER_VALIDATE_INT) === false);

// Saída (execução real):
// string(19) "usuario@example.com"
// bool(false)
// int(0)
// bool(false)
// bool(true)`
          ),
          sl(
            'Validação completa: tipo, tamanho e lista de permissão',
            'Uma boa validação confere três coisas: o TIPO (é texto? é número inteiro?), o TAMANHO ou faixa (1 a 60 caracteres, idade entre 0 e 120) e, para campos de escolha, uma LISTA DE PERMISSÃO (só os valores que você oferece, comparados com in_array estrito). Prefira aceitar o que é conhecido a tentar bloquear o que é perigoso. Acumule as mensagens de erro em um array e devolva todas de uma vez, em linguagem clara e SEM revelar detalhes internos. Colete somente os campos de que você realmente precisa (minimização de dados da LGPD) e guarde as validações em uma função reutilizável.',
            `<?php declare(strict_types=1);

function validarCadastro(array $in): array
{
    $erros = [];
    $nome = $in['nome'] ?? null;
    if (!is_string($nome) || trim($nome) === '' || mb_strlen($nome) > 60) {
        $erros['nome'] = 'informe um nome de 1 a 60 caracteres';
    }
    $email = $in['email'] ?? null;
    if (!is_string($email) || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        $erros['email'] = 'e-mail inválido';
    }
    $plano = $in['plano'] ?? null;
    if (!in_array($plano, ['basico', 'pro'], true)) {
        $erros['plano'] = 'escolha uma das opções oferecidas';
    }
    $idade = filter_var($in['idade'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 120]]);
    if ($idade === false) {
        $erros['idade'] = 'idade deve ser um número de 0 a 120';
    }
    return $erros;
}

echo json_encode(validarCadastro(['nome' => 'Ana', 'email' => 'usuario@example.com', 'plano' => 'pro', 'idade' => '30'])), "\\n";
echo json_encode(validarCadastro(['nome' => '', 'email' => 'x', 'plano' => 'ouro', 'idade' => '200']), JSON_UNESCAPED_UNICODE), "\\n";
echo json_encode(validarCadastro(['nome' => ['a'], 'email' => 5])), "\\n";

// Saída (execução real):
// []
// {"nome":"informe um nome de 1 a 60 caracteres","email":"e-mail inválido","plano":"escolha uma das opções oferecidas","idade":"idade deve ser um número de 0 a 120"}
// {"nome":"informe um nome de 1 a 60 caracteres","email":"e-mail inv\\u00e1lido","plano":"escolha uma das op\\u00e7\\u00f5es oferecidas","idade":"idade deve ser um n\\u00famero de 0 a 120"}`
          ),
          sl(
            'Escapar a saída: XSS inseguro e corrigido',
            'XSS (Cross-Site Scripting) acontece quando um texto digitado por alguém é escrito no HTML SEM escape: o navegador interpreta marcas como <b> ou <script> como código da página, e quem escreveu passa a controlar o que os outros veem ou executam (roubo de sessão, páginas falsas). Abaixo, o código INSEGURO imprime a entrada direto: com um \'<b>\' inofensivo já se vê que o HTML foi interpretado. A versão CORRIGIDA usa htmlspecialchars($texto, ENT_QUOTES, \'UTF-8\'), que troca < > & e aspas por entidades (&lt; etc.), exibindo o texto literalmente. Regras: escape na SAÍDA, de acordo com o contexto (HTML, atributo, URL, JavaScript têm escapes diferentes); validar a entrada ajuda mas não substitui o escape; motores de template como o Twig escapam por padrão. (O curso de Segurança Web aprofunda XSS.)',
            `<?php declare(strict_types=1);
$entrada = "<b>Ana</b> O'Neil";

echo "INSEGURO: <p>Olá, $entrada</p>\\n";

$seguro = htmlspecialchars($entrada, ENT_QUOTES, 'UTF-8');
echo "CORRIGIDO: <p>Olá, $seguro</p>\\n";

// Saída (execução real):
// INSEGURO: <p>Olá, <b>Ana</b> O'Neil</p>
// CORRIGIDO: <p>Olá, &lt;b&gt;Ana&lt;/b&gt; O&#039;Neil</p>`
          ),
          sl(
            'Token CSRF',
            'CSRF (Cross-Site Request Forgery) é quando outro site faz o navegador de uma pessoa logada enviar uma requisição POST ao seu sistema, aproveitando o cookie de sessão que o navegador anexa sozinho. Defesa: todo formulário que ALTERA estado leva um token secreto, aleatório e único por sessão, que o servidor compara ao receber. Gere com random_bytes (bytes criptograficamente aleatórios; bin2hex deixa em texto) e compare com hash_equals (comparação em tempo constante). O token fica na sessão (tema da próxima lição); o exemplo abaixo simula a sessão com um array. Complementos: cookie de sessão com SameSite e checar o método POST.',
            `<?php declare(strict_types=1);
$sessao = [];
$sessao['csrf'] = bin2hex(random_bytes(32));
echo 'tamanho do token: ', strlen($sessao['csrf']), "\\n";

function tokenValido(array $sessao, mixed $recebido): bool
{
    return isset($sessao['csrf']) && is_string($recebido) && hash_equals($sessao['csrf'], $recebido);
}

var_dump(tokenValido($sessao, $sessao['csrf']));
var_dump(tokenValido($sessao, 'token-forjado'));
var_dump(tokenValido($sessao, null));

// Saída (execução real):
// tamanho do token: 64
// bool(true)
// bool(false)
// bool(false)`
          ),
          sl(
            'Padrão PRG (Post-Redirect-Get) com servidor real',
            'Se a resposta a um POST bem-sucedido mostrar uma página direto, ao apertar F5 o navegador reenvia o formulário e o cadastro é duplicado. O padrão PRG resolve: depois de processar o POST, o servidor responde com um REDIRECIONAMENTO (303 See Other) para uma página GET, e é essa página que o usuário vê (F5 só repete o GET, inofensivo). Em caso de erro de validação NÃO se redireciona: devolve-se o formulário com status 422 e as mensagens. O servidor abaixo (php -S em 127.0.0.1, executado de verdade) valida, escapa as mensagens e aplica PRG; o cliente PHP mostra a saída real. Em produção some o CSRF e a gravação no banco com consultas preparadas (cursos seguintes).',
            `<?php declare(strict_types=1);
function postar(string $url, array $campos): void
{
    $ctx = stream_context_create(['http' => [
        'method' => 'POST',
        'header' => 'Content-Type: application/x-www-form-urlencoded',
        'content' => http_build_query($campos),
        'ignore_errors' => true,
        'follow_location' => 0,
        'timeout' => 5,
    ]]);
    $corpo = file_get_contents('http://127.0.0.1:8091' . $url, false, $ctx);
    echo 'POST ', $url, ' -> ', $http_response_header[0], "\\n";
    foreach ($http_response_header as $h) {
        if (stripos($h, 'Location:') === 0) {
            echo '   ', $h, "\\n";
        }
    }
    if ($corpo !== '') {
        echo '   corpo: ', trim((string) $corpo), "\\n";
    }
}

postar('/cadastro', ['nome' => '', 'email' => 'isto-nao-e-email']);
postar('/cadastro', ['nome' => 'Ana', 'email' => 'usuario@example.com']);
echo 'GET /obrigado -> ', trim((string) file_get_contents('http://127.0.0.1:8091/obrigado')), "\\n";

// Saída (execução real):
// POST /cadastro -> HTTP/1.1 422 Unknown Status Code
//    corpo: <ul><li>nome: informe de 1 a 60 caracteres</li><li>email: formato inválido</li></ul>
// POST /cadastro -> HTTP/1.1 303 See Other
//    Location: /obrigado
// GET /obrigado -> <p>Cadastro recebido.</p>`
          )
        ]
      },
      questions: [
        mcq('q1', 'Um campo <input type="email" required> garante que o e-mail enviado ao servidor é válido?', 'c', [
          'Sim: o navegador bloqueia o envio e o servidor recebe dados válidos',
          'Sim, mas só quando o JavaScript está ativado, o que cobre os visitantes',
          'Não: é conveniência do navegador, e o servidor precisa validar de novo',
          'Não, mas os atributos do HTML tornam a validação do servidor opcional na maioria dos casos'
        ], 'Validação de cliente melhora a experiência, não a segurança. Toda entrada deve ser validada no servidor, que é a única parte sob seu controle.'),
        mcq('q2', 'O código faz if (!filter_var($idade, FILTER_VALIDATE_INT)) { erro } e o usuário envia \'0\'. O que ocorre?', 'b', [
          'Funciona corretamente, pois 0 é um inteiro válido e filter_var devolve true',
          'A idade 0 é rejeitada por engano, pois filter_var devolve 0 (falso)',
          'O filter_var devolve null para \'0\' e o if aceita a entrada normalmente',
          'O PHP lança uma exceção, pois \'0\' é uma string e não um número'
        ], 'filter_var devolve o valor convertido (0), que é falsy. Use === false para distinguir inválido de válido com valor zero.'),
        mcq('q3', 'O campo \'plano\' deve aceitar só \'basico\' ou \'pro\'. Qual a melhor validação?', 'd', [
          'Verificar que o texto não está vazio e confiar que o navegador mostra só as opções do select',
          'Remover aspas e tags do texto recebido e aceitar o que sobrar',
          'Verificar se o texto tem menos de 10 caracteres, o que impede valores perigosos',
          'in_array($plano, [\'basico\', \'pro\'], true), uma lista de permissão com comparação estrita'
        ], 'Aceitar apenas valores conhecidos é mais seguro do que tentar limpar o que vem de fora. O select do navegador pode ser ignorado por quem monta a requisição.'),
        fill('q4', 'Complete a função que escapa o texto para ser exibido com segurança em HTML.', `echo ___($nome, ENT_QUOTES, 'UTF-8');`, ['htmlspecialchars'], 'htmlspecialchars converte <, >, & e aspas em entidades, impedindo que o navegador interprete o texto como HTML.'),
        mcq('q5', 'Onde deve acontecer o escape contra XSS?', 'a', [
          'Na saída, ao escrever o dado na página, conforme o contexto',
          'Só na entrada, e depois o dado pode ser impresso em qualquer lugar sem preocupação',
          'No banco de dados, antes de gravar, para que o dado já fique seguro nos usos futuros',
          'No JavaScript do navegador, depois que a página carrega, para limpar o que o servidor enviou'
        ], 'Cada contexto exige um escape próprio e só na saída se sabe qual é. Sanear na entrada ou no banco não cobre todos os destinos do dado.'),
        mcq('q6', 'Para que serve o token CSRF em um formulário que altera dados?', 'c', [
          'Criptografar os campos do formulário para que ninguém os leia durante o envio',
          'Impedir que o usuário envie o mesmo formulário duas vezes seguidas',
          'Provar que o envio partiu do próprio sistema',
          'Substituir a senha, autenticando o usuário pelo token'
        ], 'O ataque usa o cookie que o navegador anexa sozinho; o token precisa ser enviado no corpo, e o site atacante não o conhece. Não criptografa nem evita duplicidade.'),
        mcq('q7', 'Após cadastrar com sucesso via POST, por que responder com redirecionamento 303 para uma página GET?', 'a', [
          'Para que atualizar a página (F5) não reenvie o formulário e duplique o cadastro',
          'Para que o navegador guarde a senha do usuário com mais segurança',
          'Porque o PHP não consegue exibir HTML em uma resposta a um POST',
          'Para que os dados do formulário continuem aparecendo na barra de endereço'
        ], 'O padrão PRG troca o resultado do POST por um GET repetível, evitando reenvios. O PHP pode responder HTML a POST, mas isso reabre o risco de duplicidade.'),
        fill('q8', 'Complete o código de status usado no padrão PRG para redirecionar de POST para GET.', `header('Location: /obrigado', true, ___);`, ['303', '302'], '303 See Other manda o cliente buscar a nova URL por GET; o 302 também é amplamente usado e foi aceito.')
      ]
    },
    {
      id: 'phb-20-sessoes-e-cookies',
      title: 'Sessões e cookies',
      goal: 'Entender como funcionam sessões e cookies, configurar HttpOnly, Secure e SameSite, regenerar o ID no login, expirar sessões e saber o que não guardar.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como funcionam sessões e cookies',
            'HTTP não tem memória: cada requisição é independente (lição 1). Para \'lembrar\' quem está logado, o servidor usa um COOKIE: um pequeno texto que o servidor manda no cabeçalho Set-Cookie e que o navegador devolve automaticamente em toda requisição ao mesmo site. Com a SESSÃO, o cookie guarda só um identificador longo e aleatório (o ID da sessão) e os DADOS ficam no servidor (por padrão, em arquivos; em sistemas maiores, em Redis ou banco). session_start() lê o ID do cookie, abre os dados no array $_SESSION e, se o cookie não existe, cria uma sessão nova. O ID é como uma chave de hotel: quem o possui é tratado como o usuário. Por isso proteger o ID é proteger a conta. Cookies comuns (preferências, por exemplo) guardam o dado no próprio navegador, onde o usuário pode lê-lo e alterá-lo: nunca confie neles para decisões de segurança.'
          ),
          sl(
            'Funções de sessão na prática (CLI)',
            'Este exemplo usa a CLI, sem navegador, e uma pasta temporária para os dados, só para mostrar as funções (a próxima parte usa um servidor de verdade). Observe: session_start abre a sessão; o ID tem comprimento fixo (o tamanho exato depende da configuração do PHP); session_regenerate_id(true) troca o ID mantendo os dados e APAGA o arquivo da sessão antiga (o true); session_write_close grava e libera; session_destroy apaga os dados no servidor. session_set_cookie_params define os atributos do cookie, vistos adiante. use_strict_mode faz o PHP rejeitar IDs que não foram gerados por ele.',
            `<?php declare(strict_types=1);
ob_start();
$dir = sys_get_temp_dir() . '/phb20_' . bin2hex(random_bytes(4));
mkdir($dir, 0700);
ini_set('session.save_path', $dir);
ini_set('session.use_strict_mode', '1');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']);

session_start();
$_SESSION['usuario_id'] = 42;
$id1 = session_id();
echo 'tamanho do ID: ', strlen($id1), "\\n";
session_regenerate_id(true);
echo $id1 !== session_id() ? "ID trocado após regenerate\\n" : "ID igual\\n";
echo 'dados mantidos: ', $_SESSION['usuario_id'], "\\n";
$p = session_get_cookie_params();
echo 'httponly=', var_export($p['httponly'], true), ' secure=', var_export($p['secure'], true), ' samesite=', $p['samesite'], "\\n";
session_write_close();
echo 'arquivos de sessão no servidor: ', count(glob($dir . '/sess_*')), "\\n";

session_start();
$_SESSION = [];
session_destroy();
echo 'após destroy: ', count(glob($dir . '/sess_*')), "\\n";
rmdir($dir);
ob_end_flush();

// Saída (execução real):
// tamanho do ID: 26
// ID trocado após regenerate
// dados mantidos: 42
// httponly=true secure=true samesite=Lax
// arquivos de sessão no servidor: 1
// após destroy: 0`
          ),
          sl(
            'Atributos do cookie: HttpOnly, Secure e SameSite',
            'Três atributos tornam o cookie de sessão mais seguro. HttpOnly: o JavaScript da página NÃO consegue ler o cookie (document.cookie), o que reduz o estrago de um XSS, que não poderá roubar o ID. Secure: o navegador só envia o cookie por HTTPS, nunca em conexão aberta. SameSite (Lax ou Strict): o navegador não envia o cookie em requisições originadas em OUTROS sites (ou só em navegação segura, no Lax), o que ajuda contra CSRF. Também importam path e domain (restringem onde o cookie vale) e lifetime (0 = cookie de sessão, que some quando o navegador fecha). Ative HTTPS em produção e as três opções; o servidor de exemplo a seguir faz isso.',
            `<?php declare(strict_types=1);
ini_set('session.use_strict_mode', '1');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => true,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_name('SESSAO');
session_start();

$caminho = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
header('Content-Type: text/plain; charset=UTF-8');

if ($caminho === '/login') {
    // aqui você validaria usuário e senha com password_verify()
    session_regenerate_id(true);
    $_SESSION['usuario_id'] = 42;
    echo "login ok\\n";
} elseif ($caminho === '/perfil') {
    if (!isset($_SESSION['usuario_id'])) {
        http_response_code(401);
        echo "não autenticado\\n";
    } else {
        echo 'usuário ', (int) $_SESSION['usuario_id'], "\\n";
    }
} elseif ($caminho === '/logout') {
    $_SESSION = [];
    session_destroy();
    echo "logout ok\\n";
} else {
    http_response_code(404);
}`
          ),
          sl(
            'Sessão real: login, perfil, fixação e logout',
            'O servidor do slide anterior (php -S em 127.0.0.1) foi executado de verdade e este cliente PHP mostra as respostas reais. Veja o Set-Cookie do login: HttpOnly, Secure e SameSite=Lax presentes (o ID aparece mascarado como <ID>). Sem cookie o perfil dá 401; com o cookie do login dá 200. Quando o cliente apresenta um ID escolhido por ele mesmo, o modo estrito e o session_regenerate_id fazem o servidor emitir um ID novo: isso é a defesa contra FIXAÇÃO DE SESSÃO (o ataque em que alguém induz a vítima a usar um ID que o atacante já conhece, para depois herdar o login). Depois do logout, o mesmo cookie deixa de funcionar porque os dados foram destruídos NO SERVIDOR. Observação: o servidor roda em HTTP só para o teste; em produção use HTTPS.',
            `<?php declare(strict_types=1);
function pedir(string $caminho, ?string $cookie = null): array
{
    $ctx = stream_context_create(['http' => [
        'header' => $cookie === null ? '' : "Cookie: SESSAO=$cookie",
        'ignore_errors' => true,
        'timeout' => 5,
    ]]);
    $corpo = file_get_contents('http://127.0.0.1:8092' . $caminho, false, $ctx);
    $setCookie = null;
    $idNovo = null;
    foreach ($http_response_header as $h) {
        if (stripos($h, 'Set-Cookie:') === 0) {
            $setCookie = preg_replace('/SESSAO=[^;]+/', 'SESSAO=<ID>', $h);
            preg_match('/SESSAO=([^;]+)/', $h, $m);
            $idNovo = $m[1];
        }
    }
    return [$http_response_header[0], trim((string) $corpo), $setCookie, $idNovo];
}

[$st, $corpo] = pedir('/perfil');
echo "sem cookie: $st | $corpo\\n";

[$st, $corpo, $set, $id] = pedir('/login');
echo "login: $st | $corpo\\n$set\\n";

[$st, $corpo] = pedir('/perfil', $id);
echo "com o cookie do login: $st | $corpo\\n";

$fixo = 'abcdefabcdefabcdefabcdefabcdefab';
[$st, $corpo, , $idEmitido] = pedir('/login', $fixo);
echo 'login com id escolhido por outra pessoa: ', $idEmitido !== $fixo ? 'o servidor emitiu um ID novo' : 'ID reaproveitado (inseguro)', "\\n";

pedir('/logout', $id);
[$st, $corpo] = pedir('/perfil', $id);
echo "após logout, mesmo cookie: $st | $corpo\\n";

// Saída (execução real):
// sem cookie: HTTP/1.1 401 Unauthorized | não autenticado
// login: HTTP/1.1 200 OK | login ok
// Set-Cookie: SESSAO=<ID>; path=/; secure; HttpOnly; SameSite=Lax
// com o cookie do login: HTTP/1.1 200 OK | usuário 42
// login com id escolhido por outra pessoa: o servidor emitiu um ID novo
// após logout, mesmo cookie: HTTP/1.1 401 Unauthorized | não autenticado`
          ),
          sl(
            'Expiração, logout e fixação de sessão',
            'Boas práticas de ciclo de vida: (1) Chame session_regenerate_id(true) a cada mudança de privilégio, principalmente logo após o login: um ID conhecido antes do login deixa de valer. (2) Ative session.use_strict_mode para recusar IDs inventados. (3) Defina expiração: o cookie de sessão sem lifetime some ao fechar o navegador, mas o servidor também precisa expirar (session.gc_maxlifetime e, melhor, um controle seu: guarde o horário da última atividade em $_SESSION e destrua a sessão após um período de inatividade, além de um tempo máximo total). (4) Logout de verdade: limpe $_SESSION, chame session_destroy() e expire o cookie; apenas apagar o cookie no navegador deixaria a sessão válida no servidor para quem tivesse copiado o ID. (5) Nunca coloque o ID da sessão na URL (session.use_only_cookies ligado). (6) Em sistemas com vários servidores, guarde as sessões em um armazenamento compartilhado (Redis ou banco), não em arquivos locais.'
          ),
          sl(
            'O que NÃO guardar na sessão e a LGPD',
            'A sessão deve conter o mínimo: normalmente o identificador do usuário e poucos dados de contexto (perfil, token CSRF, horário da última atividade). Não guarde: senhas ou hashes de senha; documentos pessoais (CPF, RG) e dados de pagamento; listas grandes (carrinhos enormes, resultados de busca): elas pesam o servidor; objetos com recursos (conexões, arquivos); e qualquer dado que possa ser consultado de novo quando preciso. Cada dado pessoal guardado é mais um dado a proteger, retém por mais tempo e aumenta o impacto de um vazamento: aplique a minimização da LGPD (colete e mantenha só o necessário, pelo menor tempo). Se precisar mostrar o nome do usuário, guarde o ID e busque o nome no banco. Reavalie permissões no servidor a cada requisição sensível, em vez de gravar \'é admin\' na sessão para sempre. (Não substitui orientação jurídica.)'
          )
        ]
      },
      questions: [
        mcq('q1', 'Como a sessão do PHP identifica o usuário entre uma requisição e outra?', 'b', [
          'O cookie guarda os dados da sessão e o servidor os lê a cada requisição',
          'O cookie guarda só um ID aleatório e os dados ficam no servidor, ligados a esse ID',
          'O servidor guarda o IP do usuário e reconhece a pessoa por ele, sem usar cookies',
          'O navegador mantém a conexão aberta com o servidor entre as requisições'
        ], 'A sessão separa identificador (no cookie) de dados (no servidor). Por isso o ID precisa ser aleatório e protegido.'),
        mcq('q2', 'Qual o efeito do atributo HttpOnly no cookie de sessão?', 'd', [
          'O cookie só é enviado em conexões HTTPS, nunca em HTTP',
          'O cookie não é enviado quando a requisição vem de outro site',
          'O cookie é criptografado no navegador e só o servidor consegue ler o conteúdo',
          'O JavaScript não consegue ler o cookie, o que impede roubo do ID por XSS'
        ], 'HttpOnly bloqueia o acesso via document.cookie. Quem restringe a HTTPS é o Secure e quem limita o envio entre sites é o SameSite.'),
        mcq('q3', 'Por que chamar session_regenerate_id(true) logo depois do login?', 'b', [
          'Para que a sessão dure mais tempo do que o padrão do servidor',
          'Para que um ID conhecido antes do login deixe de valer',
          'Para criptografar os dados que já estão guardados na sessão',
          'Para que o usuário possa se logar em vários navegadores com o mesmo ID'
        ], 'Trocar o ID na mudança de privilégio descarta qualquer ID plantado antes. O true apaga a sessão antiga. Não altera duração, criptografia nem compartilhamento.'),
        fill('q4', 'Complete a função que inicia (ou retoma) a sessão no PHP.', `___();
$_SESSION['usuario_id'] = 42;`, ['session_start'], 'session_start lê o ID do cookie, carrega os dados em $_SESSION e cria a sessão se for nova.'),
        mcq('q5', 'Qual dos itens é o mais inadequado para guardar na sessão?', 'd', [
          'O identificador numérico do usuário autenticado',
          'O token CSRF gerado para o formulário',
          'O horário da última atividade, usado para expirar a sessão por inatividade',
          'O CPF completo e os dados do cartão do usuário'
        ], 'Dados pessoais sensíveis e de pagamento aumentam o impacto de qualquer vazamento e a retenção; guarde só o ID e consulte o resto quando preciso (minimização).'),
        mcq('q6', 'O logout apenas apaga o cookie no navegador, sem tocar nos dados do servidor. Qual o problema?', 'a', [
          'Quem tiver copiado o ID continua autenticado, pois a sessão segue válida no servidor',
          'Não há problema, pois sem o cookie o servidor esquece automaticamente os dados da sessão',
          'O navegador passa a bloquear novos logins no mesmo site, até que o cache seja limpo',
          'O PHP lança uma exceção na próxima requisição do mesmo usuário'
        ], 'A autenticação vive no servidor. O logout correto limpa $_SESSION, chama session_destroy() e expira o cookie.'),
        mcq('q7', 'Um site usa HTTPS e quer garantir que o cookie de sessão nunca seja enviado por uma conexão HTTP aberta. Qual atributo resolve?', 'c', [
          'HttpOnly, que obriga o navegador a só enviar o cookie por conexões criptografadas',
          'SameSite=Strict, que criptografa o cookie quando ele sai do navegador',
          'Secure, que faz o navegador enviar o cookie somente por HTTPS',
          'Path=/, que restringe o cookie às páginas que usam o protocolo seguro'
        ], 'Secure restringe o envio ao HTTPS. HttpOnly bloqueia a leitura por JavaScript, SameSite limita o envio entre sites e Path só define a parte do site em que o cookie vale.'),
        fill('q8', 'Complete o valor que apaga também os dados da sessão antiga ao regenerar o ID.', `session_regenerate_id(___);`, ['true'], 'Com true, o arquivo/registro da sessão antiga é removido, e o ID anterior deixa de funcionar.')
      ]
    },
    {
      id: 'phb-21-banco-de-dados-e-pdo',
      title: 'Banco de dados e PDO',
      goal: 'Entender o modelo relacional e conectar o PHP a um banco com PDO, com erros como exceções, fetch modes e credenciais fora do código.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que um banco de dados',
            'Até aqui você guardou dados em arquivos (lição de arquivos e JSON). Funciona para pouco volume, mas arquivos não resolvem bem três coisas: várias requisições escrevendo ao mesmo tempo (concorrência), buscar "só os contatos de Recife" sem ler tudo e garantir regras (e-mail único, telefone sempre ligado a um contato existente). Um BANCO DE DADOS RELACIONAL organiza os dados em TABELAS: cada tabela tem COLUNAS (nome, tipo) e LINHAS (os registros). Uma CHAVE PRIMÁRIA identifica cada linha de forma única (normalmente um id numérico). A linguagem para conversar com ele é o SQL: SELECT lê, INSERT cria, UPDATE altera, DELETE apaga. Servidores comuns: MySQL/MariaDB e PostgreSQL (rodam como serviço separado) e SQLite (um arquivo, ou memória — ótimo para estudar, pois não precisa instalar nada).'
          ),
          sl(
            'PDO: uma interface única de acesso',
            'PDO (PHP Data Objects) é a extensão que o PHP oferece para falar com bancos. Você escreve o código com a mesma API (classe PDO e PDOStatement) e troca o banco mudando o DRIVER (pdo_mysql, pdo_pgsql, pdo_sqlite) e a string de conexão. Essa string se chama DSN (Data Source Name) e tem o formato "driver:parametros". O DSN diz ONDE está o banco; usuário e senha vão como 2º e 3º argumentos do construtor. Há também as extensões antigas específicas (mysqli); aqui usamos PDO por ser portátil e por ter consultas preparadas de forma uniforme (lição seguinte). Código muito antigo usava as funções mysql_*, removidas do PHP há muito tempo e inseguras: só reconheça-as em código legado.',
            `<?php
// DSNs (o formato é "driver:parametros")
// 'sqlite::memory:'                          banco temporário, some ao fim do script
// 'sqlite:/caminho/fora/da/raiz/agenda.db'    arquivo SQLite
// 'mysql:host=127.0.0.1;dbname=agenda;charset=utf8mb4'   (ilustrativo, não executado aqui)
// 'pgsql:host=127.0.0.1;dbname=agenda'                   (ilustrativo, não executado aqui)`
          ),
          sl(
            'Conectando: opções que importam',
            'O construtor recebe um array de OPÇÕES. Três valem sempre a pena. PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION faz qualquer erro de banco virar uma PDOException (você trata com try/catch, em vez de o erro passar em silêncio e o código seguir como se nada tivesse acontecido). PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC define que cada linha vem como array associativo (coluna => valor). PDO::ATTR_EMULATE_PREPARES => false pede ao banco as consultas preparadas de verdade, em vez de o PHP simulá-las. Versões recentes do PHP já usam exceções por padrão, mas declarar explicitamente deixa o código claro e independente de versão. Coloque a criação da conexão em UMA função (ou classe), usada pelo resto do projeto: assim o DSN e as opções existem em um lugar só.',
            `<?php
declare(strict_types=1);

function conectar(): PDO
{
    $dsn = getenv('APP_DB_DSN') ?: 'sqlite::memory:';
    return new PDO($dsn, null, null, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
}
$pdo = conectar();`
          ),
          sl(
            'exec, query e fetch modes',
            'Dois métodos para SQL sem entrada do usuário. exec($sql) roda um comando que não devolve linhas (CREATE TABLE, INSERT fixo) e retorna o número de linhas afetadas. query($sql) roda um SELECT e devolve um PDOStatement, de onde você lê com fetch() (uma linha por vez; devolve false quando acaba) ou fetchAll() (todas, como array de linhas). O FETCH MODE decide o formato: FETCH_ASSOC (array com nomes das colunas), FETCH_NUM (array indexado por posição), FETCH_OBJ (objeto, acesso por ->coluna) e FETCH_COLUMN (só os valores da primeira coluna, ótimo para listas). Atenção: quando houver QUALQUER valor vindo do usuário na consulta, não use query() com concatenação — use consultas preparadas (próxima lição).',
            `<?php
$pdo = conectar();   // a função acima
$pdo->exec('CREATE TABLE contatos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
)');
$pdo->exec("INSERT INTO contatos (nome, email) VALUES
    ('Ana Teste', 'ana@example.com'),
    ('Bruno Teste', 'bruno@example.com')");

$todos = $pdo->query('SELECT id, nome, email FROM contatos')->fetchAll();
print_r($todos[0]);
echo count($todos), " linhas\\n";
var_dump($pdo->query('SELECT id, nome FROM contatos')->fetch(PDO::FETCH_NUM));
print_r($pdo->query('SELECT email FROM contatos')->fetchAll(PDO::FETCH_COLUMN));
// saída real (executado com php 8.2 + SQLite em memória):
// Array ( [id] => 1 [nome] => Ana Teste [email] => ana@example.com )
// 2 linhas
// array(2) { [0]=> int(1) [1]=> string(9) "Ana Teste" }
// Array ( [0] => ana@example.com [1] => bruno@example.com )   (print_r reformatado em uma linha)`
          ),
          sl(
            'Erros: capture, registre, não vaze',
            'Com ERRMODE_EXCEPTION, uma consulta inválida lança PDOException. Você pode capturá-la com try/catch. A mensagem da exceção costuma conter detalhes internos (nome de tabela, trecho do SQL, às vezes host do banco). Por isso o padrão correto é: REGISTRAR os detalhes no log do servidor e MOSTRAR ao usuário uma mensagem genérica ("Não foi possível concluir, tente novamente"). Mostrar $e->getMessage() na tela de produção entrega um mapa do seu banco para quem quiser explorá-lo. Na maior parte das páginas você nem captura no ponto da consulta: deixa a exceção subir até um tratador único (lição de erros) que registra e responde de forma segura.',
            `<?php
try {
    $pdo->query('SELECT * FROM tabela_inexistente');
} catch (PDOException $e) {
    error_log('Falha no banco: ' . $e->getMessage());   // detalhes só no log
    echo 'Capturado: ', get_class($e), "\\n";            // o usuário veria algo genérico
}
// saída real:
// Capturado: PDOException`
          ),
          sl(
            'Credenciais fora do código',
            'Usuário e senha do banco NUNCA ficam escritos no código-fonte nem no repositório: quem tem acesso ao código (ou ao histórico do git) passaria a ter acesso ao banco. Guarde-os em VARIÁVEIS DE AMBIENTE (lidas com getenv) ou em um arquivo de configuração FORA da pasta pública e fora do controle de versão (por exemplo um .env listado no .gitignore). Nos exemplos usamos placeholders como <SEGREDO>: você coloca o valor real só no ambiente de execução. Mais duas práticas: o usuário do banco da aplicação deve ter só os privilégios necessários (ler/escrever nas tabelas dela, nunca ser administrador do servidor) e, em produção, o banco não deve ficar aberto para a internet.',
            `<?php
// ilustrativo, não executado aqui (precisa de um servidor MySQL)
$dsn = sprintf(
    'mysql:host=%s;dbname=%s;charset=utf8mb4',
    getenv('APP_DB_HOST'),
    getenv('APP_DB_NAME')
);
$pdo = new PDO($dsn, getenv('APP_DB_USER'), getenv('APP_DB_PASS'), $opcoes);
// APP_DB_PASS=<SEGREDO>   definido no ambiente do servidor, não no código`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que o PDO oferece ao seu projeto PHP?', 'a', [
          'Uma API única de acesso a bancos, em que trocar o banco muda sobretudo o driver e o DSN',
          'Um banco de dados embutido no PHP que dispensa instalar MySQL ou PostgreSQL',
          'Um tradutor que converte automaticamente o SQL escrito para um banco no dialeto de outro banco',
          'Um validador que impede qualquer erro de SQL antes de a consulta chegar ao servidor'
        ], 'PDO é uma camada de acesso (não é um banco nem um tradutor de dialetos): a mesma API serve a vários drivers. Dialetos SQL ainda podem diferir, e erros só aparecem quando o banco responde.'),
        mcq('q2', 'Qual DSN cria um banco SQLite temporário, que desaparece quando o script termina?', 'a', [
          'sqlite::memory:',
          'sqlite:agenda.db',
          'mysql:host=memory;dbname=temp',
          'memory:sqlite'
        ], 'O DSN do SQLite em memória é sqlite::memory:. sqlite:agenda.db cria/usa um arquivo que persiste; o DSN com mysql: exigiria um servidor MySQL; "memory:sqlite" não segue o formato driver:parametros.'),
        mcq('q3', 'Um UPDATE falha por causa de uma coluna que não existe. Sem ERRMODE_EXCEPTION em versões antigas, o PDO seguia em silêncio. Qual vantagem a opção de exceções traz?', 'a', [
          'O erro interrompe o fluxo e pode ser capturado e registrado',
          'O PDO passa a corrigir sozinho o nome da coluna mais parecido com o digitado',
          'O banco passa a aceitar a consulta inválida e a aplicar um valor padrão',
          'O PHP exibe a mensagem completa na tela, o que ajuda o usuário final a reportar o problema'
        ], 'Exceções tornam a falha explícita e tratável. O PDO não corrige consultas nem faz o banco aceitar SQL inválido, e mostrar a mensagem completa ao usuário vaza detalhes internos.'),
        fill('q4', 'Complete o método que devolve todas as linhas do resultado de uma consulta como array.', `$linhas = $pdo->query('SELECT id FROM contatos')->___();`, ['fetchAll', 'fetchall'], 'fetchAll() lê todas as linhas restantes do resultado e devolve um array; fetch() leria uma por vez.'),
        mcq('q5', 'Você quer percorrer cada linha como array com chaves "id", "nome" e "email". Qual modo de busca escolher?', 'b', [
          'PDO::FETCH_NUM, que indexa pelas posições 0, 1 e 2',
          'PDO::FETCH_ASSOC',
          'PDO::FETCH_COLUMN, que devolve os nomes das colunas',
          'PDO::FETCH_OBJ, que devolve arrays prontos para foreach'
        ], 'FETCH_ASSOC mapeia nome da coluna para valor. FETCH_NUM usa posições, FETCH_COLUMN devolve só os valores de uma coluna e FETCH_OBJ devolve objetos (acesso por ->nome), não arrays.'),
        mcq('q6', 'Onde devem ficar o usuário e a senha do banco de uma aplicação em produção?', 'a', [
          'Em variáveis de ambiente ou em arquivo de configuração fora da raiz pública e do git',
          'Em uma constante no arquivo de conexão, já que o código-fonte fica protegido no servidor',
          'Em um comentário no topo do index.php, para a equipe achar rápido',
          'No JavaScript do front-end, para o navegador consultar o banco diretamente'
        ], 'Segredos no código acabam no repositório e em cópias do projeto. O ambiente ou um arquivo fora da raiz e ignorado pelo git mantém o segredo separado. O front-end nunca deve ter acesso direto ao banco.'),
        mcq('q7', 'Um formulário falha ao salvar e a tela de produção mostra a mensagem completa da PDOException, com nome de tabela e trecho de SQL. Qual a correção?', 'd', [
          'Manter a mensagem completa, para o suporte conseguir diagnosticar mais rápido pelo print do usuário',
          'Trocar a exceção por um simples return false, sem registrar nada',
          'Ocultar a mensagem com CSS para o texto não aparecer visualmente',
          'Registrar a exceção no log do servidor e mostrar ao usuário uma mensagem genérica'
        ], 'Os detalhes são úteis para quem opera o sistema, não para o visitante: vão para o log. Engolir o erro sem registrar esconde o problema, e ocultar com CSS ainda entrega o texto no HTML.'),
        fill('q8', 'Complete a constante que faz erros de banco virarem exceções.', `PDO::ATTR_ERRMODE => PDO::___`, ['ERRMODE_EXCEPTION', 'errmode_exception'], 'ERRMODE_EXCEPTION faz o PDO lançar PDOException em caso de erro.')
      ]
    },
    {
      id: 'phb-43-mysql-mariadb-e-postgresql-com-pdo',
      title: 'MySQL, MariaDB e PostgreSQL com PDO',
      goal: 'Saber o que muda ao sair do SQLite: DSN, charset, tipos, auto-incremento, aspas, paginação, usuário com privilégio mínimo e credenciais fora do código.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Mesma API, bancos diferentes',
            'Na lição de PDO você viu que o código PDO é o mesmo e o que muda é o DRIVER e o DSN. Em produção, aplicações costumam falar com um servidor de banco, como MySQL, MariaDB (derivado compatível do MySQL) ou PostgreSQL. Cada um precisa de sua extensão ativada no PHP: pdo_mysql serve MySQL e MariaDB, e pdo_pgsql serve PostgreSQL (pdo_sqlite é a do SQLite). Se a extensão não está instalada, new PDO falha dizendo que o driver não foi encontrado, e a solução é ativar a extensão no php.ini, não mudar o código. Importante: a API é igual, mas o SQL e o comportamento NÃO são totalmente iguais, e é isso que as próximas telas mostram. Os trechos sobre MySQL e PostgreSQL são ilustrativos, não executados aqui (não há servidor desses bancos neste ambiente); o que roda em SQLite e em PHP puro está marcado como saída real.'
          ),
          sl(
            'DSN e charset',
            'O DSN de servidor tem host, porta (opcional, com padrão do banco), nome do banco e, no MySQL/MariaDB, o charset. Use charset=utf8mb4 no MySQL/MariaDB: é a codificação UTF-8 completa (acentos, emojis); o antigo "utf8" do MySQL guarda só parte dos caracteres. No PostgreSQL a codificação é definida ao criar o banco e normalmente já é UTF-8. Usuário e senha vão no 2º e 3º argumentos do new PDO, nunca dentro do código-fonte: leia de variáveis de ambiente (ou de um arquivo de configuração fora da raiz pública e fora do repositório). Formatos: "mysql:host=...;port=3306;dbname=agenda;charset=utf8mb4" e "pgsql:host=...;port=5432;dbname=agenda". Erro comum: deixar o charset de fora e ver "?" no lugar dos acentos.',
            `// ilustrativo, não executado aqui
$dsn  = 'mysql:host=127.0.0.1;port=3306;dbname=agenda;charset=utf8mb4';
$user = getenv('APP_DB_USER');   // vem do ambiente, nunca do código
$pass = getenv('APP_DB_PASS');   // placeholder: <SEGREDO>
$pdo  = new PDO($dsn, $user ?: null, $pass ?: null, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
]);`
          ),
          sl(
            'Um mini adaptador de DSN (executado)',
            'Para centralizar a montagem do DSN a partir da configuração do ambiente, escreva uma função pequena. A função abaixo recebe um array (no uso real você passaria getenv() ou $_ENV; aqui usamos valores fictícios), aceita só drivers de uma lista de permissão, aplica portas padrão e acrescenta charset=utf8mb4 apenas no MySQL. Ela só monta a string e não conecta a servidor nenhum. Nenhuma senha passa por ela: credenciais ficam para o 2º e 3º argumentos do PDO. O trecho final usa SQLite em memória, o único que realmente abrimos aqui.',
            `<?php declare(strict_types=1);

function montarDsn(array $env): string
{
    $driver = $env['APP_DB_DRIVER'] ?? 'sqlite';
    $permitidos = ['mysql', 'pgsql', 'sqlite'];
    if (!in_array($driver, $permitidos, true)) {
        throw new InvalidArgumentException('Driver não suportado');
    } 
    if ($driver === 'sqlite') {
        return 'sqlite:' . ($env['APP_DB_PATH'] ?? ':memory:');
    } 
    $host = $env['APP_DB_HOST'] ?? '127.0.0.1';
    $nome = $env['APP_DB_NAME'] ?? '';
    $porta = $env['APP_DB_PORT'] ?? ($driver === 'mysql' ? '3306' : '5432');
    $dsn = "$driver:host=$host;port=$porta;dbname=$nome";
    return $driver === 'mysql' ? $dsn . ';charset=utf8mb4' : $dsn;
}

echo montarDsn(['APP_DB_DRIVER' => 'mysql', 'APP_DB_HOST' => 'db.exemplo.local', 'APP_DB_NAME' => 'agenda']), "\\n";
echo montarDsn(['APP_DB_DRIVER' => 'pgsql', 'APP_DB_NAME' => 'agenda']), "\\n";
echo montarDsn([]), "\\n";
echo montarDsn(['APP_DB_DRIVER' => 'sqlite', 'APP_DB_PATH' => '/var/dados/agenda.db']), "\\n";
try {
    montarDsn(['APP_DB_DRIVER' => 'oracle']);
} catch (InvalidArgumentException $e) {
    echo $e->getMessage(), "\\n";
}

$pdo = new PDO(montarDsn([]), null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->exec('CREATE TABLE itens (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL)');
$pdo->exec("INSERT INTO itens (nome) VALUES ('a'),('b'),('c'),('d'),('e')");
print_r($pdo->query('SELECT id, nome FROM itens ORDER BY id LIMIT 2 OFFSET 2')->fetchAll(PDO::FETCH_ASSOC));
try {
    $pdo->exec('SELECT * FROM tabela_que_nao_existe');
} catch (PDOException $e) {
    echo get_class($e), "\\n";
}
echo $pdo->getAttribute(PDO::ATTR_DRIVER_NAME), "\\n";
// mysql:host=db.exemplo.local;port=3306;dbname=agenda;charset=utf8mb4
// pgsql:host=127.0.0.1;port=5432;dbname=agenda
// sqlite::memory:
// sqlite:/var/dados/agenda.db
// Driver não suportado
// (depois vêm duas linhas de paginação, a classe da exceção e o nome do driver: PDOException e sqlite)
// (saída real, php 8.2 + SQLite em memória)`
          ),
          sl(
            'Auto-incremento, tipos e aspas',
            'O que muda no SQL. AUTO-INCREMENTO: SQLite usa INTEGER PRIMARY KEY AUTOINCREMENT; MySQL/MariaDB usam INT AUTO_INCREMENT PRIMARY KEY; PostgreSQL usa SERIAL (ou colunas IDENTITY), apoiadas em SEQUENCES, objetos que geram números. Por isso o último id inserido se obtém com $pdo->lastInsertId(), que no PostgreSQL pode precisar do nome da sequence. TIPOS: o SQLite é flexível (tipagem dinâmica) e aceita quase qualquer valor em qualquer coluna; MySQL e PostgreSQL são mais rígidos, e tipos como VARCHAR(n), DATETIME x TIMESTAMP e BOOLEAN variam. No MySQL as tabelas têm ENGINE: use InnoDB, que suporta transações e chaves estrangeiras. ASPAS DE IDENTIFICADORES (nomes de tabela/coluna): MySQL usa crase, PostgreSQL e o padrão SQL usam aspas duplas; o ideal é evitar nomes que coincidam com palavras reservadas (order, user, group) e assim nem precisar de aspas. Valores de texto vão entre aspas simples, ou melhor, via parâmetros (próxima lição).',
            `-- ilustrativo, não executado aqui
-- MySQL / MariaDB
CREATE TABLE contatos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- PostgreSQL
CREATE TABLE contatos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL
);`
          ),
          sl(
            'LIMIT/OFFSET e o modo de erro (executado em SQLite)',
            'Paginação: LIMIT n OFFSET m funciona em MySQL, MariaDB, PostgreSQL e SQLite (pule m linhas e traga n). Use ORDER BY junto; sem ele a ordem não é garantida e a página pode repetir ou perder linhas. Outros bancos, como SQL Server, usam outra sintaxe, então confira a do seu banco. MODO DE ERRO: com PDO::ERRMODE_EXCEPTION um SQL inválido vira PDOException em qualquer driver. Mas capture o erro sem mostrar a mensagem do banco ao usuário: ela pode revelar nomes de tabelas e de colunas; registre no log e mostre uma mensagem genérica. O trecho abaixo roda em SQLite em memória e usa só exec e query, que você já conhece.',
            `<?php declare(strict_types=1);

$pdo = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$pdo->exec('CREATE TABLE itens (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL)');
$pdo->exec("INSERT INTO itens (nome) VALUES ('a'),('b'),('c'),('d'),('e')");
print_r($pdo->query('SELECT id, nome FROM itens ORDER BY id LIMIT 2 OFFSET 2')->fetchAll(PDO::FETCH_ASSOC));
try {
    $pdo->exec('SELECT * FROM tabela_que_nao_existe');
} catch (PDOException $e) {
    echo get_class($e), "\\n";
}
// saída real (php 8.2 + SQLite em memória):
// Array ( [0] => Array ( [id] => 3 [nome] => c ) [1] => Array ( [id] => 4 [nome] => d ) )
// PDOException`
          ),
          sl(
            'Usuário de banco com privilégio mínimo',
            'A aplicação não deve conectar como root (MySQL/MariaDB) nem como superusuário (PostgreSQL). Essas contas podem tudo: apagar bancos, criar usuários, ler dados de outros sistemas. Se um erro de SQL injection ou um vazamento de credencial acontecer, o estrago seria total. Princípio do PRIVILÉGIO MÍNIMO: crie um usuário só para a aplicação, com permissão no banco dela e nas operações de que precisa (SELECT, INSERT, UPDATE, DELETE nas tabelas usadas). Mudanças de estrutura (CREATE, ALTER, DROP) ficam com outro usuário, usado em migrações. Boas práticas ligadas: senha longa e gerada, guardada em variável de ambiente ou cofre de segredos (fora do repositório), banco acessível pela rede interna e não pela internet, e uma conta diferente por ambiente (desenvolvimento, produção). Com dados pessoais, isso também apoia a segurança que a LGPD pede, em visão geral, sem substituir orientação jurídica.',
            `-- ilustrativo, não executado aqui (MySQL/MariaDB)
CREATE USER 'app_agenda'@'10.0.0.%' IDENTIFIED BY '<SEGREDO>';
GRANT SELECT, INSERT, UPDATE, DELETE ON agenda.* TO 'app_agenda'@'10.0.0.%';
-- sem GRANT ALL, sem acesso a outros bancos`
          ),
          sl(
            'Conexão persistente e resumo',
            'Abrir uma conexão com o banco custa tempo. A conexão PERSISTENTE (PDO::ATTR_PERSISTENT => true) mantém a conexão aberta depois do fim do script para ser reaproveitada por requisições seguintes do mesmo processo. Em conceito, reduz a latência, mas tem custos: pode acumular conexões, e estado deixado numa requisição (transação aberta, variáveis de sessão do banco) pode vazar para a próxima se você não limpar. Comece sem persistência e ative só se medir um ganho real e entender o ambiente. Resumo: 1) o código PDO é portátil, o SQL nem tanto; 2) confira as extensões pdo_mysql/pdo_pgsql; 3) use charset=utf8mb4 no MySQL/MariaDB; 4) ERRMODE_EXCEPTION, sem expor a mensagem ao usuário; 5) credenciais fora do código e usuário com privilégio mínimo; 6) teste no mesmo banco que usará em produção. A próxima lição ensina consultas preparadas, que valem para todos os drivers.'
          )
        ]
      },
      questions: [
        mcq(
          'q1',
          'Sua aplicação funcionou com SQLite e agora vai usar PostgreSQL. O new PDO falha dizendo que o driver não foi encontrado. O que corrigir?',
          'c',
          [
            'Trocar todas as chamadas de PDO por funções antigas do MySQL, que aceitam qualquer banco.',
            'Instalar o servidor PostgreSQL dentro da pasta do projeto, porque o PHP o carrega de lá.',
            'Ativar pdo_pgsql no php.ini: sem a extensão o PDO nunca acha o driver.',
            'Mudar o charset para utf8mb4 no DSN, pois esse parâmetro seleciona o driver.'
          ],
          'A mensagem indica que a extensão do driver não está carregada; pdo_pgsql é a do PostgreSQL e se ativa no php.ini. Funções mysql_* foram removidas e não falam com PostgreSQL, o servidor de banco é um processo à parte, e charset não escolhe driver (o driver é o prefixo do DSN).'
        ),
        mcq(
          'q2',
          'Qual DSN está correto para MySQL/MariaDB com suporte completo a acentos e emojis?',
          'a',
          [
            'mysql:host=127.0.0.1;port=3306;dbname=agenda;charset=utf8mb4',
            'mysql:host=127.0.0.1;dbname=agenda;usuario=app;senha=<SEGREDO>',
            'pgsql:host=127.0.0.1;dbname=agenda;charset=utf8mb4',
            'mysql://127.0.0.1/agenda?encoding=latin1'
          ],
          'O DSN do MySQL usa o prefixo mysql: com pares chave=valor separados por ponto e vírgula, e charset=utf8mb4 garante UTF-8 completo. Usuário e senha não vão no DSN do código: são argumentos separados vindos do ambiente. pgsql: seleciona outro driver, e o formato de URL com latin1 não é um DSN do PDO e perderia caracteres.'
        ),
        mcq(
          'q3',
          'Qual prática sobre a conta de banco usada pela aplicação está alinhada ao privilégio mínimo?',
          'd',
          [
            'Conectar como root em desenvolvimento e produção para evitar erros de permissão em migrações.',
            'Criar a conta com GRANT ALL em todos os bancos, já que o servidor fica atrás de um firewall.',
            'Gravar a senha do banco numa constante no código para que ela esteja disponível em qualquer servidor.',
            'Uma conta própria da aplicação, com SELECT/INSERT/UPDATE/DELETE só nas tabelas do banco dela, e a senha lida do ambiente.'
          ],
          'Privilégio mínimo significa dar à aplicação só o que ela precisa, num banco só, com a senha fora do código. Root ou GRANT ALL ampliam o dano de qualquer falha, mesmo com firewall, e senha em constante vai para o repositório e vaza.'
        ),
        fill('q4', 'Complete o parâmetro do DSN que ativa UTF-8 completo no MySQL/MariaDB.', `$dsn = 'mysql:host=127.0.0.1;dbname=agenda;___';`, ['charset=utf8mb4'], 'charset=utf8mb4 no DSN define a codificação UTF-8 completa da conexão, evitando acentos e emojis quebrados.'),
        mcq(
          'q5',
          'Ao migrar uma tabela do SQLite para MySQL, o que deve ser trocado na coluna de chave primária?',
          'b',
          [
            'Nada muda, pois o SQL de criação de tabelas é idêntico nos três bancos.',
            'INTEGER PRIMARY KEY AUTOINCREMENT vira INT AUTO_INCREMENT PRIMARY KEY, e a tabela deve usar o engine InnoDB.',
            'A chave deve virar SERIAL, que é a sintaxe de auto-incremento do MySQL.',
            'O auto-incremento deve ser removido, porque o MySQL gera os ids pela sequence do PDO.'
          ],
          'Cada banco tem sua sintaxe: o MySQL usa AUTO_INCREMENT, e InnoDB é o engine com transações e chaves estrangeiras. SERIAL é do PostgreSQL, o SQL de criação não é idêntico e o PDO não gera ids por conta própria.'
        ),
        mcq(
          'q6',
          'Um endpoint de listagem usa SELECT id, nome FROM itens LIMIT 10 OFFSET 20 sem ORDER BY. Qual é o problema?',
          'd',
          [
            'LIMIT e OFFSET funcionam só no SQLite e falham em MySQL e PostgreSQL.',
            'O OFFSET precisa vir antes do LIMIT, senão o banco ignora a paginação.',
            'Esse SQL executa em qualquer banco, mas devolve as linhas em ordem alfabética do nome.',
            'Sem ORDER BY a ordem não é garantida: páginas podem repetir ou pular linhas.'
          ],
          'Sem ORDER BY a ordem é indefinida, por isso a paginação fica instável; o correto é ordenar por uma coluna estável, como o id. LIMIT/OFFSET funcionam nos três bancos, a ordem das palavras é LIMIT depois OFFSET, e não existe ordem alfabética implícita.'
        ),
        mcq(
          'q7',
          'Quando faz sentido considerar a conexão persistente (PDO::ATTR_PERSISTENT)?',
          'a',
          [
            'Quando medir mostra que abrir conexão é gargalo e os riscos de estado são conhecidos.',
            'Em todo projeto, porque ela torna as consultas mais seguras contra injeção de SQL.',
            'Quando se quer que as transações sejam confirmadas automaticamente entre requisições.',
            'Quando a senha do banco precisa ser guardada no servidor para não ser lida do ambiente.'
          ],
          'A persistência reaproveita conexões e pode reduzir latência, mas traz riscos, então só deve ser ativada com ganho medido. Ela não protege contra injeção (isso é consulta preparada), não confirma transações por si e não tem relação com o armazenamento da senha.'
        ),
        fill('q8', 'Complete a palavra que pula linhas na paginação (resultado esperado: ids 3 e 4).', `SELECT id FROM itens ORDER BY id LIMIT 2 ___ 2`, ['OFFSET'], 'OFFSET 2 pula as duas primeiras linhas e LIMIT 2 traz as duas seguintes (ids 3 e 4), como na saída executada em SQLite.')
      ]
    },
    {
      id: 'phb-22-consultas-preparadas',
      title: 'Consultas preparadas e SQL injection',
      goal: 'Entender SQL injection, usar consultas preparadas (nomeadas e posicionais) e tratar LIKE, IN e ORDER BY com segurança.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: SQL montado com texto do usuário',
            'SQL INJECTION acontece quando a entrada do usuário é COLADA dentro do texto SQL: o banco não consegue distinguir o que é comando do que é dado, então o texto digitado pode mudar o significado da consulta. A forma mais simples de ver o problema não exige nenhum ataque: basta um nome com apóstrofo, como D\'Avila. O apóstrofo fecha a string do SQL antes da hora e a consulta quebra. Uma pessoa mal-intencionada explora exatamente esse mecanismo para ler ou alterar dados que não deveria. A regra que resolve a classe inteira do problema: NUNCA concatene nem interpole entrada em SQL. Veja o exemplo vulnerável e, em seguida, a correção.',
            `<?php
// VULNERÁVEL (contraexemplo): a entrada vira parte do SQL
$nome = "D'Avila Teste";      // entrada inofensiva, só tem um apóstrofo
try {
    $sql = "SELECT id, nome FROM contatos WHERE nome = '" . $nome . "'";
    $r = $pdo->query($sql)->fetchAll();
    echo "vulneravel: ", count($r), " linha(s)\\n";
} catch (PDOException $e) {
    echo "vulneravel: quebrou com ", get_class($e), "\\n";
}
// saída real:
// vulneravel: quebrou com PDOException`
          ),
          sl(
            'A correção: consultas preparadas',
            'Uma CONSULTA PREPARADA separa o SQL (a "forma") dos valores. Você escreve o SQL com MARCADORES no lugar dos valores, o banco compila a forma, e depois você envia os valores à parte: eles são sempre tratados como DADOS, nunca como SQL. Passos no PDO: $stmt = $pdo->prepare($sql); depois $stmt->execute([...valores]); e então fetch/fetchAll. O mesmo nome com apóstrofo agora funciona e a consulta não pode ser "reescrita" pela entrada. Consulta preparada é a defesa principal contra SQL injection; validar entrada é importante, mas é camada complementar.',
            `<?php
// CORRETO: marcador :nome + valor enviado à parte
$stmt = $pdo->prepare('SELECT id, nome FROM contatos WHERE nome = :nome');
$stmt->execute([':nome' => $nome]);
print_r($stmt->fetchAll());
// saída real:
// Array ( [0] => Array ( [id] => 3 [nome] => D'Avila Teste ) )   (reformatado em uma linha)`
          ),
          sl(
            'Parâmetros nomeados x posicionais',
            'Há dois estilos de marcador, e você não pode misturá-los na mesma consulta. NOMEADOS: ":nome", ":cidade" — legíveis, a ordem dos valores não importa (chave do array = nome do marcador). POSICIONAIS: "?" — curtos, os valores vão em ORDEM no array. Para consultas com muitos valores, nomeados evitam erro de ordem. Outra forma de enviar valores é bindValue(marcador, valor, tipo), que permite informar o tipo (PDO::PARAM_INT, PDO::PARAM_STR) e depois chamar execute() sem argumentos. Isso é útil, por exemplo, para LIMIT e OFFSET, que precisam ser inteiros.',
            `<?php
// posicional: a ordem do array importa
$stmt = $pdo->prepare('SELECT nome FROM contatos WHERE cidade = ? AND id > ?');
$stmt->execute(['Recife', 1]);

// bindValue com tipo explícito
$stmt = $pdo->prepare('SELECT nome FROM contatos WHERE id = :id');
$stmt->bindValue(':id', 2, PDO::PARAM_INT);
$stmt->execute();
echo $stmt->fetchColumn(), "\\n";
// saída real das duas consultas: D'Avila Teste  /  Bruno Teste`
          ),
          sl(
            'LIKE e IN com segurança',
            'LIKE: os curingas (% e _) pertencem ao VALOR, não ao SQL. Monte o valor em PHP (\'%\' . $busca . \'%\') e envie como parâmetro; o SQL fica fixo (WHERE nome LIKE :q). Se o usuário puder digitar % ou _, eles viram curingas; para tratá-los como texto comum, escape-os com addcslashes e declare ESCAPE na consulta. IN: o número de itens varia, então gere o número certo de "?" e passe a lista no execute — a lista de marcadores vem do COUNT dos itens, nunca dos valores. Em ambos os casos o valor do usuário continua indo só por parâmetro.',
            `<?php
$busca = '100%';
$escapada = addcslashes($busca, '%_\\\\');
$stmt = $pdo->prepare("SELECT nome FROM contatos WHERE nome LIKE :q ESCAPE '\\\\'");
$stmt->execute([':q' => '%' . $escapada . '%']);
print_r($stmt->fetchAll(PDO::FETCH_COLUMN));   // [Carla 100% Teste]

$cidades = ['Recife', 'Natal'];
$marcas = implode(',', array_fill(0, count($cidades), '?'));   // "?,?"
$stmt = $pdo->prepare("SELECT nome FROM contatos WHERE cidade IN ($marcas) ORDER BY nome");
$stmt->execute($cidades);
print_r($stmt->fetchAll(PDO::FETCH_COLUMN));   // [Ana Teste, Bruno Teste, D'Avila Teste]`
          ),
          sl(
            'ORDER BY e nomes de coluna: lista de permissão',
            'Marcadores só substituem VALORES. Nome de coluna, de tabela e a direção (ASC/DESC) não podem ser parâmetros. Quando o usuário escolhe "ordenar por", NÃO coloque o texto dele no SQL: use uma LISTA DE PERMISSÃO — um array que mapeia os valores aceitos para os nomes reais — e caia em um padrão se o valor não estiver nela. Assim só nomes que você escreveu chegam ao SQL. Resumo da lição: valores sempre por parâmetro; identificadores só vindos de lista de permissão; e use o usuário do banco com privilégios mínimos como segunda camada de defesa.',
            `<?php
function ordenar(PDO $pdo, string $coluna, string $sentido): array
{
    $colunas = ['nome' => 'nome', 'cidade' => 'cidade'];     // lista de permissão
    $col = $colunas[$coluna] ?? 'nome';                      // padrão se não estiver na lista
    $dir = strtolower($sentido) === 'desc' ? 'DESC' : 'ASC';
    return $pdo->query("SELECT nome FROM contatos ORDER BY $col $dir")->fetchAll(PDO::FETCH_COLUMN);
}
print_r(ordenar($pdo, 'cidade', 'desc'));
print_r(ordenar($pdo, 'coluna-inventada', 'asc'));   // cai no padrão: nome
// saída real da 2ª chamada: Ana Teste, Bruno Teste, Carla 100% Teste, D'Avila Teste`
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que concatenar a entrada do usuário no SQL é perigoso?', 'c', [
          'A concatenação deixa a consulta mais lenta e o banco acaba recusando textos longos',
          'O PHP converte automaticamente todo texto concatenado para maiúsculas e o SQL deixa de funcionar',
          'O banco não distingue o que é comando do que é dado, e o texto digitado pode alterar a consulta',
          'Só há risco se o banco estiver em outro servidor, porque o texto trafega pela rede'
        ], 'O problema é de significado: dado e comando se misturam. Não tem a ver com velocidade, com maiúsculas nem com a localização do banco.'),
        mcq('q2', 'O que a consulta preparada faz de diferente?', 'a', [
          'Envia o SQL com marcadores e os valores à parte, que são tratados como dados',
          'Remove do texto os apóstrofos e outros caracteres perigosos antes de colar no SQL',
          'Guarda o resultado em cache para que a consulta não precise ir de novo ao banco',
          'Executa a consulta em modo de leitura, o que impede qualquer alteração nos dados'
        ], 'A separação entre forma e valores é o mecanismo de defesa. Não é um filtro de caracteres, não é cache e não muda o modo de leitura/escrita.'),
        mcq('q3', 'Qual consulta está escrita com parâmetros posicionais?', 'b', [
          'SELECT nome FROM contatos WHERE cidade = :cidade AND id > :id',
          'SELECT nome FROM contatos WHERE cidade = ? AND id > ?',
          'SELECT nome FROM contatos WHERE cidade = $cidade AND id > $id',
          'SELECT nome FROM contatos WHERE cidade = {cidade} AND id > {id}'
        ], 'Marcadores "?" são posicionais; ":nome" são nomeados. $variavel em string de aspas duplas é interpolação (perigosa) e {chaves} não são marcadores do PDO.'),
        fill('q4', 'Complete o método que envia os valores e roda uma consulta preparada.', `$stmt = $pdo->prepare('SELECT id FROM contatos WHERE email = :email');
$stmt->___([':email' => $email]);`, ['execute'], 'execute() recebe os valores dos marcadores e roda a consulta já preparada.'),
        mcq('q5', 'Um campo de busca deve filtrar nomes que CONTÊM o texto digitado. Qual abordagem é segura?', 'c', [
          'Interpolar o texto no SQL entre aspas, já que o campo é apenas uma caixa de busca',
          'Montar o SQL com LIKE \'%$busca%\' e aplicar strtoupper antes',
          'SQL fixo com LIKE :q e o valor \'%\' . $busca . \'%\' enviado como parâmetro',
          'Usar LIKE sem curingas e comparar o resultado em PHP depois de carregar a tabela inteira'
        ], 'Os curingas pertencem ao valor, que vai como parâmetro. Interpolar (mesmo com strtoupper) continua misturando entrada e SQL, e carregar a tabela toda não é solução escalável.'),
        mcq('q6', 'O usuário escolhe por qual coluna ordenar a lista (nome ou cidade). Como tratar com segurança?', 'd', [
          'Enviar o nome da coluna como parâmetro "?" na cláusula ORDER BY',
          'Usar addslashes no texto recebido e inseri-lo direto na cláusula ORDER BY',
          'Aceitar o texto, desde que tenha no máximo 20 caracteres',
          'Mapear o valor recebido para o nome real da coluna usando um array de permitidos'
        ], 'Marcadores só substituem valores, não identificadores. Escapar ou limitar tamanho não torna um nome de coluna arbitrário seguro; a lista de permissão garante que só nomes escritos por você cheguem ao SQL.'),
        mcq('q7', 'Você precisa de WHERE cidade IN (...) com uma lista de tamanho variável vinda do formulário. Qual é a forma correta?', 'b', [
          'Juntar os valores com implode e colar o texto resultante dentro dos parênteses do IN',
          'Gerar tantos "?" quanto itens e passar a lista no execute()',
          'Executar uma consulta separada por item e unir os resultados, sem usar parâmetros',
          'Passar o array inteiro como um único marcador, porque o PDO expande a lista sozinho'
        ], 'Os marcadores são gerados pela contagem, e os valores seguem como parâmetros. Colar valores no SQL volta ao problema original; e o PDO não expande um array em um marcador único.'),
        fill('q8', 'Complete o marcador posicional da consulta preparada.', `$stmt = $pdo->prepare('SELECT nome FROM contatos WHERE id = ___');
$stmt->execute([$id]);`, ['?'], 'O marcador posicional é o ponto de interrogação; os valores vão em ordem no array do execute.')
      ]
    },
    {
      id: 'phb-23-crud-com-pdo',
      title: 'CRUD com PDO',
      goal: 'Implementar criar, ler, atualizar e apagar com PDO, usando lastInsertId, rowCount, tratamento de erros e paginação com LIMIT/OFFSET.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'CRUD: as quatro operações',
            'CRUD é a sigla de Create, Read, Update, Delete: as quatro operações básicas sobre dados, que correspondem a INSERT, SELECT, UPDATE e DELETE. Quase toda aplicação é, no fundo, CRUD com regras. Uma boa organização é criar UMA função (depois, um método de classe) para cada operação, todas recebendo a conexão PDO como parâmetro, com SQL preparado e tipos declarados. Assim o resto do código chama criar(), buscar(), atualizar(), apagar() sem saber nada de SQL. Nesta lição todas usam consultas preparadas (lição anterior) e SQLite em memória.',
            `<?php
declare(strict_types=1);
// tabela usada nos exemplos
$pdo->exec('CREATE TABLE contatos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
)');`
          ),
          sl(
            'Create e Read',
            'Create: prepare um INSERT, execute com os valores e use $pdo->lastInsertId() para obter o id gerado (ele devolve texto; converta com (int)). Read de UM registro: SELECT ... WHERE id = :id e fetch(). Atenção: quando não há linha, fetch() devolve FALSE; transforme isso em NULL tipado (?array) para o chamador tratar o "não encontrado" de forma clara — em uma página, isso vira um 404. Read de VÁRIOS registros usa fetchAll().',
            `<?php
function criar(PDO $pdo, string $nome, string $email): int
{
    $s = $pdo->prepare('INSERT INTO contatos (nome, email) VALUES (:nome, :email)');
    $s->execute([':nome' => $nome, ':email' => $email]);
    return (int) $pdo->lastInsertId();
}
function buscar(PDO $pdo, int $id): ?array
{
    $s = $pdo->prepare('SELECT id, nome, email FROM contatos WHERE id = :id');
    $s->execute([':id' => $id]);
    $linha = $s->fetch();
    return $linha === false ? null : $linha;
}
$id = criar($pdo, 'Ana Teste', 'ana@example.com');
echo "criado id=$id\\n";
print_r(buscar($pdo, $id));
var_dump(buscar($pdo, 999));
// saída real:
// criado id=1
// Array ( [id] => 1 [nome] => Ana Teste [email] => ana@example.com )   (reformatado)
// NULL`
          ),
          sl(
            'Update, Delete e rowCount',
            'Update e Delete usam prepare + execute e, depois, $stmt->rowCount() informa quantas linhas foram afetadas. Isso é como você sabe se o registro existia: 0 linhas significa que nenhum id bateu (responda "não encontrado"), 1 significa sucesso. Sempre inclua WHERE com a chave primária: um UPDATE ou DELETE sem WHERE age sobre a tabela inteira. Observação: em alguns bancos (MySQL), um UPDATE que não muda nenhum valor pode reportar 0 linhas; para a decisão "existe ou não" confirme o comportamento do banco que você usa.',
            `<?php
function atualizar(PDO $pdo, int $id, string $nome): int
{
    $s = $pdo->prepare('UPDATE contatos SET nome = :nome WHERE id = :id');
    $s->execute([':nome' => $nome, ':id' => $id]);
    return $s->rowCount();
}
function apagar(PDO $pdo, int $id): int
{
    $s = $pdo->prepare('DELETE FROM contatos WHERE id = :id');
    $s->execute([':id' => $id]);
    return $s->rowCount();
}
echo "atualizadas: ", atualizar($pdo, 1, 'Ana Souza Teste'), "\\n";
echo "atualizadas (id inexistente): ", atualizar($pdo, 999, 'X'), "\\n";
echo "apagadas: ", apagar($pdo, 2), "\\n";
echo "apagadas de novo: ", apagar($pdo, 2), "\\n";
// saída real:
// atualizadas: 1
// atualizadas (id inexistente): 0
// apagadas: 1
// apagadas de novo: 0`
          ),
          sl(
            'Tratando erros esperados',
            'Nem todo erro de banco é bug: um e-mail duplicado em uma coluna UNIQUE é uma situação ESPERADA do usuário e deve virar mensagem amigável ("e-mail já cadastrado"), não uma página de erro. A PDOException carrega um código: $e->getCode() devolve o SQLSTATE; 23000 indica violação de integridade (único, chave estrangeira, NOT NULL). Capture, trate o caso conhecido e relance (throw) todo o resto, para que erros inesperados continuem sendo registrados. Os códigos exatos e o detalhamento variam entre bancos: consulte a documentação do que você usa.',
            `<?php
try {
    criar($pdo, 'Outra Ana', 'ana@example.com');   // e-mail já existe
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        echo "duplicado: violacao de integridade (23000)\\n";   // mensagem amigável ao usuário
    } else {
        throw $e;   // erro inesperado: segue para o log\n    }
}
// saída real:
// duplicado: violacao de integridade (23000)`
          ),
          sl(
            'Paginação simples com LIMIT e OFFSET',
            'Listar tudo de uma vez não escala. A PAGINAÇÃO devolve uma página por vez: LIMIT define quantas linhas por página e OFFSET quantas pular. Para a página p com n itens: OFFSET = (p - 1) * n. Sempre use ORDER BY (sem ordem definida, as páginas podem repetir ou pular linhas) e valide a página recebida (inteiro, mínimo 1). LIMIT e OFFSET devem ser inteiros: use bindValue com PDO::PARAM_INT. Para tabelas muito grandes, OFFSET fica lento e existem alternativas (paginação por cursor, filtrando pelo último id visto), mas para começar OFFSET basta.',
            `<?php
function listar(PDO $pdo, int $pagina, int $porPagina = 3): array
{
    $pagina = max(1, $pagina);
    $s = $pdo->prepare('SELECT id, nome FROM contatos ORDER BY id LIMIT :lim OFFSET :off');
    $s->bindValue(':lim', $porPagina, PDO::PARAM_INT);
    $s->bindValue(':off', ($pagina - 1) * $porPagina, PDO::PARAM_INT);
    $s->execute();
    return $s->fetchAll();
}
echo json_encode(listar($pdo, 1)), "\\n";
echo json_encode(listar($pdo, 2)), "\\n";
echo json_encode(listar($pdo, 3)), "\\n";
// saída real (com 5 contatos cadastrados, o de id 2 já apagado):
// [{"id":1,"nome":"Ana Souza Teste"},{"id":3,"nome":"Carla Teste"},{"id":4,"nome":"Diego Teste"}]
// [{"id":5,"nome":"Elisa Teste"}]
// []`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual método do PDO devolve o id da linha que acabou de ser inserida?', 'd', [
          'rowCount()',
          'fetchColumn()',
          'insertedKey()',
          'lastInsertId()'
        ], 'lastInsertId() devolve o último id gerado na conexão. rowCount() informa quantas linhas foram afetadas, fetchColumn() lê uma coluna de um resultado e insertedKey() não existe no PDO.'),
        mcq('q2', 'Uma função buscar() precisa distinguir "encontrei" de "não existe". O fetch() não achou linha. O que ele devolve?', 'a', [
          'false, que convém converter em null para o chamador tratar como não encontrado',
          'Um array vazio, que o chamador pode testar com count()',
          'Lança uma exceção PDOException com o texto "não encontrado"',
          'null, que já pode ser usado direto como valor de retorno ?array'
        ], 'fetch() devolve false quando não há linha; converter para null (retorno ?array) deixa o contrato claro. Ele não devolve array vazio nem lança exceção só por falta de linha.'),
        mcq('q3', 'Depois de um DELETE ... WHERE id = :id, rowCount() devolve 0. O que isso indica na maioria dos casos?', 'a', [
          'Nenhuma linha tinha esse id, então o registro não existia',
          'A exclusão foi feita, mas o banco não soube contar as linhas',
          'A tabela inteira foi apagada, por isso não sobrou contagem',
          'A conexão caiu durante a execução da consulta'
        ], 'rowCount() conta linhas afetadas: zero em um DELETE por chave significa que nada casou. Conexão caída geraria exceção, e apagar a tabela toda afetaria muitas linhas.'),
        fill('q4', 'Complete o método que informa quantas linhas o UPDATE alterou.', `$s->execute([':nome' => $nome, ':id' => $id]);
return $s->___();`, ['rowCount', 'rowcount'], 'rowCount() devolve o número de linhas afetadas pela última execução.'),
        mcq('q5', 'Ao cadastrar um e-mail que já existe em uma coluna UNIQUE, a PDOException traz o código 23000. Qual a melhor reação da aplicação?', 'b', [
          'Capturar qualquer PDOException e exibir o getMessage() na tela para o usuário entender',
          'Tratar o caso conhecido com mensagem amigável e relançar os demais',
          'Ignorar o erro e seguir como se o cadastro tivesse funcionado',
          'Remover a restrição UNIQUE do banco para o erro deixar de acontecer'
        ], 'Duplicidade é um erro esperado do usuário: mensagem amigável. Os inesperados devem continuar subindo para o log. Ignorar ou remover a restrição quebra a integridade dos dados.'),
        mcq('q6', 'Qual OFFSET usar para exibir a página 4 com 10 itens por página?', 'a', [
          '30',
          '40',
          '10',
          '4'
        ], 'OFFSET = (página - 1) * itens por página = 3 * 10 = 30. Usar 40 pularia a página 4 inteira, 10 mostraria a página 2 e 4 pularia apenas 4 linhas.'),
        mcq('q7', 'Uma listagem paginada mostra o mesmo contato em duas páginas diferentes e outro nunca aparece. Qual é a causa mais provável?', 'b', [
          'O LIMIT foi escrito antes do OFFSET na consulta preparada',
          'Falta um ORDER BY, então a ordem das linhas não é garantida',
          'O PDO guarda a página anterior em cache e a reutiliza',
          'O ID do SQLite é reaproveitado a cada nova consulta'
        ], 'Sem ORDER BY o banco pode devolver as linhas em qualquer ordem, e as páginas deixam de ser consistentes. A ordem LIMIT/OFFSET é fixa pela sintaxe, e o PDO não faz esse cache.'),
        fill('q8', 'Complete a cláusula que evita que um UPDATE altere a tabela inteira.', `UPDATE contatos SET nome = :nome ___ id = :id`, ['WHERE', 'where'], 'WHERE restringe a operação às linhas que casam; sem ele, UPDATE e DELETE atingem todas as linhas da tabela.')
      ]
    },
    {
      id: 'phb-24-relacionamentos-e-joins',
      title: 'Relacionamentos e JOINs',
      goal: 'Modelar tabelas relacionadas (1:N e N:N) com chaves estrangeiras, consultar com JOIN, evitar o problema N+1 e entender índices.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que separar em várias tabelas',
            'Um contato pode ter vários telefones. Guardar "telefone1, telefone2, telefone3" em colunas na mesma tabela limita e bagunça os dados; guardar vários números em um texto só impede buscar. A solução relacional é uma tabela para cada coisa e uma LIGAÇÃO entre elas. A CHAVE ESTRANGEIRA (foreign key) é uma coluna que guarda o id de uma linha de OUTRA tabela: telefones.contato_id aponta para contatos.id. Isso é um relacionamento 1:N (um contato, muitos telefones). O banco pode FISCALIZAR a ligação: com a restrição REFERENCES, ele recusa um telefone cujo contato não existe (um registro "órfão"). Atenção: no SQLite é preciso ligar a fiscalização com PRAGMA foreign_keys = ON em cada conexão; no MySQL com InnoDB e no PostgreSQL ela já vem ativa.',
            `<?php
$pdo->exec('PRAGMA foreign_keys = ON');   // específico do SQLite
$pdo->exec('CREATE TABLE contatos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)');
$pdo->exec('CREATE TABLE telefones (
  id INTEGER PRIMARY KEY,
  contato_id INTEGER NOT NULL REFERENCES contatos(id),
  numero TEXT NOT NULL)');
try {
    $pdo->exec("INSERT INTO telefones (contato_id, numero) VALUES (99, '(00) 90000-0009')");
} catch (PDOException $e) {
    echo "FK recusou o telefone orfao\\n";
}
// saída real: FK recusou o telefone orfao`
          ),
          sl(
            'Relacionamento N:N e tabela de ligação',
            'Um contato pode estar em vários grupos (Trabalho, Família) e um grupo tem vários contatos: é um relacionamento N:N (muitos para muitos). Ele NÃO cabe em uma coluna só; precisa de uma TABELA DE LIGAÇÃO (também chamada pivô ou associativa) com duas chaves estrangeiras, uma para cada lado. A chave primária da ligação costuma ser o PAR (contato_id, grupo_id), o que impede o mesmo contato de entrar duas vezes no mesmo grupo. Regra de bolso: 1:N = chave estrangeira no lado "muitos"; N:N = tabela de ligação.',
            `<?php
$pdo->exec('CREATE TABLE grupos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)');
$pdo->exec('CREATE TABLE contato_grupo (
  contato_id INTEGER NOT NULL REFERENCES contatos(id),
  grupo_id   INTEGER NOT NULL REFERENCES grupos(id),
  PRIMARY KEY (contato_id, grupo_id))');`
          ),
          sl(
            'JOIN: juntando tabelas na consulta',
            'JOIN combina linhas de tabelas relacionadas em UMA consulta, ligando as colunas com ON. INNER JOIN (ou só JOIN) devolve apenas linhas que têm correspondência nos dois lados. LEFT JOIN mantém todas as linhas da tabela da esquerda, preenchendo com NULL quando não há correspondência (um contato sem telefone ainda aparece). Aliases (contatos c, telefones t) encurtam o texto. Para N:N, encadeie dois JOINs passando pela tabela de ligação. Como cada telefone gera uma linha, o resultado repete o nome do contato: no PHP você pode agrupar as linhas por contato.',
            `<?php
$linhas = $pdo->query('SELECT c.nome, t.numero
  FROM contatos c LEFT JOIN telefones t ON t.contato_id = c.id
  ORDER BY c.id, t.id')->fetchAll();
foreach ($linhas as $l) { echo $l['nome'], ' | ', $l['numero'] ?? '(sem telefone)', "\\n"; }
// saída real (dados fictícios):
// Ana Teste | (00) 90000-0001
// Ana Teste | (00) 90000-0002
// Bruno Teste | (00) 90000-0003
// Carla Teste | (sem telefone)

$s = $pdo->query('SELECT c.nome, g.nome AS grupo
  FROM contatos c
  JOIN contato_grupo cg ON cg.contato_id = c.id
  JOIN grupos g ON g.id = cg.grupo_id
  ORDER BY c.nome, g.nome');
// saída real: Ana Teste -> Familia / Ana Teste -> Trabalho / Bruno Teste -> Trabalho`
          ),
          sl(
            'O problema N+1',
            'N+1 é o erro de desempenho mais comum com bancos: você faz UMA consulta para listar N itens e depois, dentro de um foreach, UMA consulta por item para buscar os dados relacionados — no total N+1 idas ao banco. Com 3 contatos são 4 consultas; com 1.000 são 1.001, e cada ida ao banco tem custo de comunicação. A correção é trazer tudo de uma vez com um JOIN (como no slide anterior) ou com uma consulta IN (...) para os ids da lista, e montar a estrutura no PHP. Frameworks e ORMs chamam isso de "eager loading". Hábito útil: se há consulta dentro de um laço, desconfie.',
            `<?php
// N+1 (evitar): 1 consulta + 1 por contato
$contatos = $pdo->query('SELECT id, nome FROM contatos')->fetchAll();
$stmt = $pdo->prepare('SELECT numero FROM telefones WHERE contato_id = ?');
foreach ($contatos as $c) {
    $stmt->execute([$c['id']]);     // uma consulta POR contato
    $numeros = $stmt->fetchAll();
}
// com 3 contatos: 4 consultas. O JOIN do slide anterior faz o mesmo em 1.

// agrupando o resultado do JOIN no PHP
$porContato = [];
foreach ($linhas as $l) { $porContato[$l['nome']][] = $l['numero']; }
echo json_encode($porContato, JSON_UNESCAPED_UNICODE), "\\n";
// saída real: {"Ana Teste":["(00) 90000-0001","(00) 90000-0002"],"Bruno Teste":["(00) 90000-0003"],"Carla Teste":[null]}`
          ),
          sl(
            'Índices em conceito',
            'Um ÍNDICE é uma estrutura auxiliar (como o índice remissivo de um livro) que permite ao banco achar linhas por uma coluna sem ler a tabela inteira. Sem índice, um WHERE contato_id = 1 percorre todas as linhas; com índice, vai direto às certas. Chaves primárias e colunas UNIQUE já têm índice. Vale criar índices em colunas usadas em WHERE, JOIN (chaves estrangeiras, em muitos bancos) e ORDER BY frequentes. O custo: índices ocupam espaço e deixam INSERT/UPDATE um pouco mais lentos, então não se indexa tudo. O comando EXPLAIN (a forma varia por banco) mostra se uma consulta usa o índice.',
            `<?php
$pdo->exec('CREATE INDEX idx_telefones_contato ON telefones(contato_id)');
foreach ($pdo->query('EXPLAIN QUERY PLAN SELECT numero FROM telefones WHERE contato_id = 1') as $l) {
    echo $l['detail'], "\\n";
}
// saída real (SQLite; o texto muda entre bancos e versões):
// SEARCH telefones USING INDEX idx_telefones_contato (contato_id=?)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Cada contato tem vários telefones. Como modelar esse relacionamento 1:N?', 'd', [
          'Uma coluna telefones na tabela contatos, guardando os números separados por vírgula em um texto',
          'Uma tabela de ligação com duas chaves estrangeiras, uma para contatos e outra para telefones',
          'Três colunas fixas (telefone1, telefone2, telefone3) na tabela contatos',
          'Uma tabela telefones com a coluna contato_id referenciando contatos'
        ], 'No 1:N a chave estrangeira fica no lado "muitos". Números separados por vírgula impedem busca e integridade, colunas fixas limitam a quantidade e a tabela de ligação é para N:N.'),
        mcq('q2', 'Contatos e grupos têm relação N:N. Qual estrutura é necessária?', 'a', [
          'Uma tabela de ligação com contato_id e grupo_id',
          'Uma coluna grupo_id na tabela contatos, que aceite vários valores',
          'Uma tabela grupos que repita o nome do contato em cada linha de grupo a que ele pertence, sem ligação',
          'Nenhuma estrutura extra: o JOIN cria a relação durante a consulta, sem modelagem prévia'
        ], 'N:N exige uma tabela intermediária. Uma coluna única não guarda vários grupos, repetir nomes duplica dados e o JOIN apenas consulta uma relação que precisa existir no modelo.'),
        mcq('q3', 'Qual a diferença prática entre JOIN (INNER) e LEFT JOIN em contatos x telefones?', 'b', [
          'LEFT JOIN descarta os contatos sem telefone, e o JOIN comum traz todos os contatos do banco',
          'LEFT JOIN também traz os contatos sem telefone, com NULL',
          'LEFT JOIN apaga os contatos que não têm telefone depois de consultar',
          'Não há diferença no resultado; LEFT JOIN é o nome antigo do JOIN comum, mantido por compatibilidade'
        ], 'LEFT JOIN preserva todas as linhas da esquerda. INNER JOIN exige correspondência nos dois lados; nenhum dos dois apaga dados.'),
        fill('q4', 'Complete a palavra que liga as colunas das duas tabelas em um JOIN.', `SELECT c.nome, t.numero
FROM contatos c JOIN telefones t ___ t.contato_id = c.id`, ['ON', 'on'], 'ON define a condição que relaciona as linhas das duas tabelas no JOIN.'),
        mcq('q5', 'Uma página lista 50 contatos e, dentro do foreach, executa uma consulta para buscar os telefones de cada um. Quantas consultas ocorrem e como corrigir?', 'b', [
          '50 consultas; basta aumentar o tempo limite do PHP',
          '51 consultas; usar um JOIN (ou IN) e agrupar no PHP',
          '51 consultas; basta trocar o foreach por um while',
          '1 consulta; o PDO junta as chamadas do laço automaticamente'
        ], 'É o padrão N+1: 1 + 50. A cura é reduzir as idas ao banco com JOIN/IN. Trocar o tipo de laço não altera o número de consultas, e o PDO não agrupa chamadas sozinho.'),
        mcq('q6', 'Qual coluna é candidata natural a ganhar um índice em telefones?', 'd', [
          'numero, porque é o dado que o usuário mais enxerga, mesmo sem ser usado em filtros',
          'Nenhuma: índices ajudam em tabelas grandes isoladas, mas não quando há relacionamento entre tabelas',
          'As colunas de todos os tipos, para que cada consulta fique rápida, sem custo para as gravações',
          'contato_id, porque aparece em JOINs e filtros frequentes'
        ], 'Indexe colunas usadas em WHERE, JOIN e ORDER BY. Indexar tudo custa espaço e deixa gravações mais lentas, e índices ajudam bastante justamente em chaves estrangeiras.'),
        mcq('q7', 'No SQLite, um INSERT em telefones com contato_id inexistente foi aceito. O que provavelmente faltou?', 'b', [
          'Trocar INSERT por REPLACE, que valida as referências por conta própria',
          'Ligar PRAGMA foreign_keys = ON na conexão',
          'Criar um índice em telefones.numero',
          'Converter o id do contato para texto antes de gravar'
        ], 'No SQLite a verificação de FK vem desligada por conexão. REPLACE, índice em outra coluna e conversão de tipo não ativam a fiscalização.'),
        fill('q8', 'Complete o tipo de JOIN que mantém todos os contatos mesmo sem telefone.', `SELECT c.nome, t.numero FROM contatos c ___ JOIN telefones t ON t.contato_id = c.id`, ['LEFT', 'left'], 'LEFT JOIN mantém todas as linhas da tabela à esquerda, usando NULL quando não há correspondência.')
      ]
    },
    {
      id: 'phb-25-transacoes-com-pdo',
      title: 'Transações com PDO',
      goal: 'Agrupar operações em transações atômicas com beginTransaction, commit e rollBack, e entender idempotência.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema: operações que precisam andar juntas',
            'Transferir R$ 30,00 da conta A para a conta B são DUAS operações: debitar A e creditar B. Se o servidor cair, ou uma exceção ocorrer, entre as duas, o dinheiro some (debitou e não creditou). Uma TRANSAÇÃO agrupa várias operações em um bloco "tudo ou nada". Ela segue as propriedades ACID, das quais a que mais importa agora é a ATOMICIDADE: ou todas as operações do bloco valem, ou nenhuma vale. As outras: Consistência (o banco passa de um estado válido para outro válido), Isolamento (transações simultâneas não se atrapalham) e Durabilidade (o que foi confirmado não se perde). Os valores de dinheiro aqui são fictícios e guardados em CENTAVOS inteiros, para evitar erros de arredondamento de números decimais.'
          ),
          sl(
            'beginTransaction, commit e rollBack',
            'No PDO: $pdo->beginTransaction() abre a transação; $pdo->commit() CONFIRMA todas as mudanças feitas desde então; $pdo->rollBack() DESFAZ tudo. O padrão é sempre o mesmo: begin, try { operações; commit } catch { rollBack; relançar o erro }. Dentro da transação nada fica definitivo até o commit. $pdo->inTransaction() informa se há transação aberta (útil no catch, pois um erro pode já ter encerrado a transação em alguns bancos). Importante: sem transação explícita, cada comando é confirmado sozinho (autocommit). Nem todo mecanismo de armazenamento aceita transações; em MySQL use InnoDB.',
            `<?php
function transferir(PDO $pdo, int $de, int $para, int $valor, bool $falharNoMeio = false): void
{
    $pdo->beginTransaction();
    try {
        $deb = $pdo->prepare('UPDATE contas SET saldo_centavos = saldo_centavos - :v WHERE id = :id');
        $deb->execute([':v' => $valor, ':id' => $de]);
        if ($falharNoMeio) {
            throw new RuntimeException('falha simulada entre o debito e o credito');
        }
        $cred = $pdo->prepare('UPDATE contas SET saldo_centavos = saldo_centavos + :v WHERE id = :id');
        $cred->execute([':v' => $valor, ':id' => $para]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) { $pdo->rollBack(); }
        throw $e;   // quem chamou decide como responder\n    }
}`
          ),
          sl(
            'Vendo o rollback funcionar',
            'A tabela de contas tem uma regra CHECK (saldo_centavos >= 0), uma segunda barreira no próprio banco. Veja três cenários com saldos iniciais fictícios de 10000 e 5000 centavos: uma transferência normal (commit), uma com falha entre débito e crédito (rollback: o débito é desfeito) e uma que violaria a regra do saldo (o banco recusa e o rollback desfaz). Repare que após a falha os saldos continuam exatamente como antes: nenhum centavo se perdeu.',
            `<?php
echo "inicio:      ", saldos($pdo), "\\n";
transferir($pdo, 1, 2, 3000);
echo "apos ok:     ", saldos($pdo), "\\n";
try { transferir($pdo, 1, 2, 2000, true); } catch (RuntimeException $e) { echo "erro: ", $e->getMessage(), "\\n"; }
echo "apos falha:  ", saldos($pdo), "\\n";
try { transferir($pdo, 1, 2, 999999); } catch (PDOException $e) { echo "recusado pela regra CHECK\\n"; }
echo "apos CHECK:  ", saldos($pdo), "\\n";
// saída real:
// inicio:      {"1":10000,"2":5000}
// apos ok:     {"1":7000,"2":8000}
// erro: falha simulada entre o debito e o credito
// apos falha:  {"1":7000,"2":8000}
// recusado pela regra CHECK
// apos CHECK:  {"1":7000,"2":8000}`
          ),
          sl(
            'Boas práticas com transações',
            'Mantenha a transação CURTA: ela pode travar linhas que outras requisições querem, então não faça chamadas de rede lentas (enviar e-mail, chamar API externa) dentro dela; faça isso depois do commit. Faça o cálculo da regra de negócio de forma que o próprio banco ajude (UPDATE com saldo = saldo - v em vez de ler, calcular no PHP e gravar, que abre espaço para corrida entre requisições). Sempre trate o erro com rollback e relance. E lembre que comandos que alteram a estrutura (CREATE TABLE, ALTER TABLE) em alguns bancos confirmam a transação implicitamente: não conte com rollback para eles.'
          ),
          sl(
            'Idempotência em conceito',
            'Uma operação é IDEMPOTENTE quando executá-la uma ou várias vezes produz o mesmo resultado. Isso importa na web: o usuário clica duas vezes em "Pagar", a rede falha e o navegador reenvia, o cliente repete a chamada por timeout. Uma transferência não idempotente seria feita duas vezes. A defesa clássica é uma CHAVE DE IDEMPOTÊNCIA: um identificador único gerado para a intenção (por exemplo, um token no formulário) gravado junto com a operação em uma coluna UNIQUE. Se o mesmo identificador chegar de novo, o banco recusa a repetição e você devolve o resultado da primeira vez. Combina muito bem com transações: gravar a chave e aplicar a operação no mesmo bloco.',
            `<?php
// conceito (ilustrativo): chave única impede repetir a mesma operação
// CREATE TABLE operacoes (chave TEXT PRIMARY KEY, resultado TEXT);
// 1) dentro da transação: INSERT INTO operacoes (chave, ...) VALUES (:chave, ...)
// 2) se violar a chave única (23000): a operação já foi feita -> devolva o resultado anterior
// 3) senão: aplique a transferência e faça commit`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que a atomicidade de uma transação garante?', 'a', [
          'Todas as operações do bloco são aplicadas, ou então nenhuma delas',
          'Que as operações do bloco rodam mais rápido do que se fossem avulsas',
          'Que outras requisições ficam impedidas de ler a tabela inteira enquanto o bloco roda',
          'Que o banco dispensa backup depois de um commit bem-sucedido'
        ], 'Atomicidade é "tudo ou nada". Transações não são para velocidade, o isolamento é outra propriedade (e não bloqueia toda leitura) e commit não substitui backup.'),
        mcq('q2', 'Qual é a sequência correta do padrão de transação em PDO?', 'a', [
          'beginTransaction, operações, commit; no catch, rollBack e relançar',
          'commit, operações, beginTransaction; no catch, exibir a mensagem de erro ao usuário',
          'beginTransaction, operações, rollBack no sucesso e commit no erro',
          'Operações, beginTransaction e fechar a conexão para confirmar'
        ], 'Abre, executa, confirma; se falhar, desfaz e relança. Inverter commit e rollBack ou fechar a conexão não implementa o padrão.'),
        mcq('q3', 'Em uma transferência, o débito foi executado e então ocorreu uma exceção antes do crédito. Com transação e rollBack, qual é o estado final?', 'a', [
          'Os dois saldos voltam ao valor anterior',
          'A conta de origem fica debitada e a de destino sem crédito até o próximo acesso',
          'O débito é mantido porque já foi executado, e o crédito é refeito na próxima requisição',
          'As duas contas ficam bloqueadas permanentemente até alguém intervir'
        ], 'O rollBack desfaz tudo o que ocorreu desde o beginTransaction, inclusive o débito já executado. Não há bloqueio permanente nem estado parcial.'),
        fill('q4', 'Complete o método que confirma definitivamente as mudanças da transação.', `$pdo->beginTransaction();
// ... operações ...
$pdo->___();`, ['commit'], 'commit() torna definitivas as mudanças feitas desde o beginTransaction().'),
        mcq('q5', 'Por que guardar dinheiro em centavos inteiros no banco?', 'c', [
          'Porque o PDO não aceita números com vírgula decimal em consultas preparadas',
          'Porque centavos ocupam menos espaço que qualquer texto formatado como moeda',
          'Inteiros não sofrem os erros de arredondamento do ponto flutuante',
          'Porque o banco só faz soma de números inteiros'
        ], 'Ponto flutuante representa mal valores como 0,1; inteiros em centavos são exatos. O PDO aceita decimais e bancos somam outros tipos; o motivo é a precisão.'),
        mcq('q6', 'Um colega coloca o envio de e-mail de confirmação (chamada de rede lenta) dentro da transação. Qual o problema?', 'a', [
          'A transação fica aberta por mais tempo e pode travar linhas',
          'O e-mail só será enviado depois do rollBack, o que gera mensagens erradas',
          'O PDO proíbe qualquer chamada de rede entre beginTransaction e commit',
          'O commit passa a ser executado duas vezes automaticamente'
        ], 'Transações devem ser curtas: o trabalho lento vai depois do commit. O PDO não proíbe nem duplica o commit; o risco é de espera e bloqueio.'),
        mcq('q7', 'O usuário clica duas vezes em "Pagar" e a requisição chega duas vezes. Qual técnica evita cobrar duas vezes?', 'd', [
          'Aumentar o tempo limite do PHP para a segunda requisição esperar',
          'Trocar o método POST por GET no formulário de pagamento',
          'Mostrar uma mensagem pedindo ao usuário que clique só uma vez',
          'Gravar uma chave de idempotência única e recusar a repetição'
        ], 'A chave única no banco torna a repetição detectável e inofensiva. Mudar para GET piora (ações que alteram estado em GET são arriscadas) e pedir ao usuário não é garantia.'),
        fill('q8', 'Complete o método que desfaz as mudanças da transação em caso de erro.', `} catch (Throwable $e) {
    $pdo->___();
    throw $e;
}`, ['rollBack', 'rollback'], 'rollBack() desfaz tudo desde o beginTransaction(); depois o erro é relançado para quem chamou.')
      ]
    },
    {
      id: 'phb-26-senhas-com-password-hash',
      title: 'Senhas com password_hash',
      goal: 'Guardar senhas de forma segura com password_hash e password_verify, entender por que MD5/SHA simples não servem e definir uma política de senhas razoável.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que não guardar a senha como ela é',
            'Bancos de dados vazam: por falha da aplicação, backup esquecido, funcionário mal-intencionado. Se a tabela guarda a senha em TEXTO PURO, o vazamento entrega a senha de todo mundo, e como muita gente reaproveita a mesma senha em outros sites, o estrago passa dos limites da sua aplicação. A saída é guardar uma IMPRESSÃO da senha, um HASH: uma função de mão única que transforma a senha em um texto de tamanho fixo e que não pode ser desfeita. No login, você calcula o hash do que a pessoa digitou e compara com o guardado. Mas nem todo hash serve: MD5, SHA-1 e SHA-256 "simples" são projetados para serem RÁPIDOS, e rapidez é o contrário do que se quer para senhas, pois permite testar bilhões de palpites por segundo. Além disso, a mesma senha sempre gera o mesmo hash, o que revela quem tem senhas iguais e permite usar tabelas prontas de hashes de senhas comuns.',
            `<?php
echo "md5 de '123456': ", md5('123456'), "\\n";
echo "md5 de '123456' de novo: ", md5('123456'), "\\n";
// saída real:
// md5 de '123456': e10adc3949ba59abbe56e057f20f883e
// md5 de '123456' de novo: e10adc3949ba59abbe56e057f20f883e
// Mesmo resultado sempre, e rápido de calcular: não use para senhas.`
          ),
          sl(
            'password_hash: lento, com salt e atualizável',
            'O PHP traz a função certa pronta: password_hash($senha, PASSWORD_DEFAULT). Ela usa um algoritmo de hash LENTO de propósito (hoje bcrypt por padrão; PASSWORD_ARGON2ID existe quando o PHP foi compilado com suporte; PASSWORD_DEFAULT pode mudar em versões futuras), gera um SALT aleatório (um valor único misturado à senha, para que duas senhas iguais produzam hashes diferentes) e devolve um texto que já contém o algoritmo, o custo e o salt. Você guarda esse texto inteiro em uma coluna (planeje espaço folgado: 255 caracteres) e nunca mexe nele. Não escreva o seu próprio salt nem invente combinações como md5(sha1(...)): isso quase sempre enfraquece.',
            `<?php
$senha = 'correto cavalo bateria grampo';   // senha de exemplo, fictícia
$hash = password_hash($senha, PASSWORD_DEFAULT);
echo "prefixo: ", substr($hash, 0, 4), " | tamanho: ", strlen($hash), "\\n";
echo "dois hashes da mesma senha sao iguais? ",
     var_export($hash === password_hash($senha, PASSWORD_DEFAULT), true), "\\n";
echo password_get_info($hash)['algoName'], "\\n";
// saída real (os caracteres do hash mudam a cada execução; o formato não):
// prefixo: $2y$ | tamanho: 60
// dois hashes da mesma senha sao iguais? false
// bcrypt`
          ),
          sl(
            'password_verify no login',
            'Para conferir uma senha digitada use password_verify($digitada, $hashGuardado): devolve true ou false. Ela lê o algoritmo, o custo e o salt de dentro do próprio hash, então você não precisa guardar mais nada. Nunca compare com === ou ==: não dá certo (o hash muda a cada cálculo) e abriria brechas. A comparação interna de password_verify é feita de modo seguro contra ataques de medição de tempo. Atenção ao fluxo: busque o usuário pelo login, pegue o hash da linha dele e verifique. Se o login não existe, o ideal é verificar contra um hash falso para gastar um tempo parecido (lição de login).',
            `<?php
var_dump(password_verify($senha, $hash));
var_dump(password_verify('senha errada', $hash));
// saída real:
// bool(true)
// bool(false)`
          ),
          sl(
            'password_needs_rehash e a evolução do custo',
            'Computadores ficam mais rápidos, então o custo recomendado aumenta com os anos, e o algoritmo padrão do PHP pode mudar. Para não ficar preso a hashes antigos, use password_needs_rehash($hash, $algoritmo, $opcoes): ele diz se o hash guardado foi gerado com parâmetros mais fracos que os atuais. Você só consegue gerar o novo hash quando tem a senha em mãos, ou seja, DENTRO DO LOGIN, logo depois de password_verify retornar true. Receita: verificou com sucesso, perguntou needs_rehash, se true gera password_hash de novo e grava no lugar. Assim a base se atualiza sozinha, conforme as pessoas entram.',
            `<?php
$fraco = password_hash($senha, PASSWORD_BCRYPT, ['cost' => 4]);   // custo baixo, só para o teste
var_dump(password_needs_rehash($fraco, PASSWORD_BCRYPT, ['cost' => 12]));
var_dump(password_needs_rehash($hash, PASSWORD_DEFAULT));
// saída real:
// bool(true)    <- o hash antigo deve ser regerado
// bool(false)   <- o hash atual já está nos parâmetros desejados

// no login:
// if (password_verify($digitada, $linha['hash']) && password_needs_rehash($linha['hash'], PASSWORD_DEFAULT)) {
//     // gravar password_hash($digitada, PASSWORD_DEFAULT) no lugar do hash antigo
// }`
          ),
          sl(
            'hash_equals: comparação em tempo constante',
            'Quando você compara um segredo com ===, o PHP pode parar no primeiro caractere diferente; quem mede o tempo de muitas respostas consegue, em teoria, descobrir o valor aos poucos (ataque de temporização). hash_equals($conhecido, $enviado) compara em TEMPO CONSTANTE. Use para tokens, assinaturas e chaves de API (o token CSRF da lição de login). O primeiro argumento deve ser o valor conhecido (o seu), o segundo o que veio do usuário, e os dois precisam ser strings. Para senhas você não precisa dele: password_verify já cuida disso.',
            `<?php
$a = hash('sha256', 'token-ficticio');
var_dump(hash_equals($a, hash('sha256', 'token-ficticio')));
var_dump(hash_equals($a, hash('sha256', 'outro')));
// saída real:
// bool(true)
// bool(false)`
          ),
          sl(
            'Política de senhas e armadilhas',
            'Recomendações atuais (por exemplo do NIST) favorecem COMPRIMENTO e senhas difíceis de adivinhar, não regras de composição ("uma maiúscula, um símbolo") nem trocas forçadas a cada 90 dias, que levam a "Senha@2024". Boas práticas: mínimo de 12 caracteres (ou mais), aceitar espaços e qualquer caractere, permitir colar (para gerenciadores de senha), recusar senhas muito comuns (lista de senhas vazadas) e não limitar o máximo de forma curta. Cuidado com o bcrypt: ele considera só os primeiros 72 bytes da senha, então um limite máximo razoável (como 128 caracteres) evita surpresas e também evita que alguém envie uma senha gigante só para gastar CPU do servidor. Nunca envie a senha por e-mail, nunca a coloque em log e para "esqueci a senha" use um token temporário de uso único, nunca devolva a senha antiga. Considere autenticação em dois fatores para áreas sensíveis.',
            `<?php
function validarSenha(string $s): array
{
    $erros = [];
    if (mb_strlen($s) < 12)  { $erros[] = 'minimo de 12 caracteres'; }
    if (mb_strlen($s) > 128) { $erros[] = 'maximo de 128 caracteres'; }
    if (in_array(mb_strtolower($s), ['123456789012', 'password1234', 'senha1234567'], true)) {
        $erros[] = 'senha comum demais';   // na vida real: lista bem maior\n    }
    return $erros;
}
echo json_encode(validarSenha('curta')), "\\n";
echo json_encode(validarSenha('Senha1234567')), "\\n";
echo json_encode(validarSenha('correto cavalo bateria grampo')), "\\n";
// saída real:
// ["minimo de 12 caracteres"]
// ["senha comum demais"]
// []`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o problema de guardar a senha com md5() na tabela de usuários?', 'b', [
          'O MD5 gera hashes longos demais para caber em uma coluna comum de texto do banco',
          'É rápido e sempre repete o resultado para a mesma senha, facilitando testar palpites',
          'O MD5 é lento demais, o que atrapalha o login quando há muitos usuários ao mesmo tempo',
          'O MD5 só funciona com senhas numéricas e corrompe senhas com letras acentuadas'
        ], 'Para senhas, rapidez e resultado repetível são defeitos: permitem testar bilhões de palpites e usar tabelas prontas. O MD5 tem 32 caracteres, é rápido (não lento) e aceita qualquer texto.'),
        mcq('q2', 'O que o salt gerado por password_hash faz?', 'a', [
          'Faz com que senhas iguais resultem em hashes diferentes',
          'Criptografa a senha de modo que o servidor possa recuperá-la depois',
          'Acelera a verificação da senha no login',
          'Impede que o banco guarde senhas com menos de 12 caracteres'
        ], 'O salt aleatório garante hashes distintos mesmo para senhas idênticas, quebrando tabelas prontas. Hash não é criptografia reversível, não acelera nada de propósito e a política de tamanho é outra coisa.'),
        mcq('q3', 'Como verificar no login se a senha digitada confere com o hash guardado?', 'b', [
          'password_hash($digitada) === $hashGuardado',
          'password_verify($digitada, $hashGuardado)',
          'md5($digitada) == $hashGuardado',
          'strcmp($digitada, $hashGuardado) === 0'
        ], 'password_verify lê algoritmo e salt do próprio hash. Gerar um novo hash a cada comparação nunca coincide (o salt muda), e md5/strcmp comparam coisas que não são equivalentes.'),
        fill('q4', 'Complete a função que verifica a senha digitada contra o hash.', `if (___($digitada, $linha['hash'])) {
    // login ok
}`, ['password_verify'], 'password_verify() confere a senha digitada com o hash produzido por password_hash().'),
        mcq('q5', 'Você aumentou o custo do hash e quer migrar os usuários antigos sem pedir nova senha a ninguém. Qual é o caminho?', 'd', [
          'Rodar um script que lê os hashes e gera hashes mais fortes a partir deles',
          'Apagar os hashes antigos e enviar a senha atual de cada usuário por e-mail',
          'Trocar password_verify por uma comparação simples enquanto durar a migração',
          'No login, após password_verify, checar password_needs_rehash e regravar o hash'
        ], 'Só no login você tem a senha em texto, e então pode gerar o novo hash. Hash de hash não fortalece e a senha original não deve ser recuperável nem enviada por e-mail.'),
        mcq('q6', 'Para que serve hash_equals?', 'b', [
          'Gerar um hash de comprimento fixo a partir de um texto qualquer',
          'Comparar tokens e segredos em tempo constante',
          'Comparar dois arrays e dizer quais chaves são diferentes',
          'Verificar se um hash foi gerado com bcrypt ou com argon2'
        ], 'hash_equals compara strings sem parar no primeiro caractere diferente. Gerar hash é função de outra família (hash(), password_hash), comparar arrays é outra tarefa e identificar o algoritmo é de password_get_info.'),
        mcq('q7', 'Qual política de senha está mais alinhada às recomendações atuais?', 'c', [
          'Exigir 8 caracteres com maiúscula, número e símbolo, trocando a cada 90 dias',
          'Aceitar no máximo 10 caracteres para a senha caber no hash',
          'Mínimo de 12 caracteres, aceitar colagem e recusar senhas comuns',
          'Permitir qualquer senha, inclusive "123456", se o usuário tiver confirmado o e-mail'
        ], 'Comprimento e bloqueio de senhas comuns pesam mais do que regras de composição e trocas forçadas; limite máximo de 10 é baixo demais e confirmar o e-mail não torna uma senha fraca aceitável.'),
        fill('q8', 'Complete a função que gera o hash seguro de uma senha.', `$hash = ___($senha, PASSWORD_DEFAULT);`, ['password_hash'], 'password_hash() gera o hash lento com salt; PASSWORD_DEFAULT escolhe o algoritmo recomendado pelo PHP em uso.')
      ]
    },
    {
      id: 'phb-27-login-e-controle-de-acesso',
      title: 'Login e controle de acesso',
      goal: 'Montar o fluxo de login com sessão, regenerar o id, sair com segurança, autorizar por papel e proteger formulários com token CSRF.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O fluxo de login',
            'AUTENTICAR é provar quem você é (login e senha); AUTORIZAR é decidir o que você pode fazer. O fluxo clássico: (1) a pessoa envia login e senha por POST; (2) a aplicação busca o usuário e confere com password_verify; (3) se confere, REGENERA o id da sessão (session_regenerate_id(true)) e grava na sessão o id do usuário; (4) a partir daí, cada página protegida olha a sessão para saber quem é. Regenerar o id no login evita a FIXAÇÃO DE SESSÃO: um atacante que plantou um id de sessão conhecido na vítima deixaria de ter acesso, pois o id muda quando ela se autentica. Guarde na sessão o mínimo (id do usuário e talvez o papel), nunca a senha nem o hash. Lembre das opções de cookie da lição de sessões: HttpOnly, Secure e SameSite.',
            `<?php
// esqueleto do login (em HTTP real; ilustrativo, o trecho executado vem a seguir)
session_start();
$u = buscarUsuarioPorLogin($pdo, $_POST['login'] ?? '');   // consulta preparada
if ($u && password_verify($_POST['senha'] ?? '', $u['hash'])) {
    session_regenerate_id(true);          // novo id de sessão após autenticar
    $_SESSION['usuario_id'] = $u['id'];
    header('Location: /painel');
    exit;
}
// falhou: mensagem genérica (próximos slides)`
          ),
          sl(
            'Mensagens genéricas e tempo parecido',
            'Se a tela diz "usuário não encontrado" para um caso e "senha incorreta" para outro, você ajuda quem tenta descobrir quais logins existem (ENUMERAÇÃO DE USUÁRIOS). Responda sempre a mesma coisa: "Login ou senha inválidos". O tempo também denuncia: se um login inexistente responde instantaneamente (não há hash para verificar) e um existente demora (password_verify é lento), a diferença de tempo revela a existência. A contramedida é verificar contra um hash falso quando o usuário não existe. A função abaixo devolve null nos dois casos de falha. O mesmo cuidado vale em "esqueci minha senha": responda "se o e-mail existir, enviaremos instruções".',
            `<?php
$usuarios = [   // "banco" fictício
    'ana' => ['hash' => password_hash('senha-de-teste-123', PASSWORD_DEFAULT), 'papel' => 'admin'],
    'bia' => ['hash' => password_hash('outra-senha-teste-456', PASSWORD_DEFAULT), 'papel' => 'usuario'],
];
$hashFalso = password_hash('valor-qualquer', PASSWORD_DEFAULT);

function autenticar(array $usuarios, string $hashFalso, string $login, string $senha): ?array
{
    $u = $usuarios[$login] ?? null;
    $hash = $u['hash'] ?? $hashFalso;          // sempre gasta uma verificação
    $ok = password_verify($senha, $hash);
    return ($u !== null && $ok) ? ['login' => $login, 'papel' => $u['papel']] : null;
}
$sessao = [];
$r = autenticar($usuarios, $hashFalso, 'ana', 'senha-de-teste-123');
if ($r !== null) { $sessao['usuario'] = $r; }
echo json_encode($sessao), "\\n";
var_dump(autenticar($usuarios, $hashFalso, 'ana', 'errada'));
var_dump(autenticar($usuarios, $hashFalso, 'naoexiste', 'qualquer'));
// saída real:
// {"usuario":{"login":"ana","papel":"admin"}}
// NULL
// NULL`
          ),
          sl(
            'Logout e limite de tentativas',
            'Sair de verdade significa encerrar a sessão no SERVIDOR: esvaziar $_SESSION, apagar o cookie de sessão e chamar session_destroy(). Só "esconder" o botão não basta. Faça o logout por POST com token CSRF (para que um site qualquer não consiga deslogar a pessoa com uma imagem ou link). Contra adivinhação de senha por tentativa e erro (ataque de força bruta), o conceito é LIMITAR TENTATIVAS: contar falhas por conta e por origem em uma janela de tempo, e a partir de um limite atrasar as respostas, exigir um desafio (CAPTCHA) ou bloquear temporariamente. Cuidado para o bloqueio não virar arma contra o usuário legítimo (alguém poderia travar a conta de outra pessoa de propósito): prefira atrasos progressivos e bloqueios curtos. Registre as falhas no log, sem a senha digitada.',
            `<?php
// logout (ilustrativo, em HTTP real)
$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $p = session_get_cookie_params();
    setcookie(session_name(), '', time() - 3600, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
}
session_destroy();`
          ),
          sl(
            'Autorização por papel (401 x 403)',
            'Depois de saber QUEM é, decida O QUE pode. Um modelo simples: cada usuário tem um PAPEL (admin, usuario) e cada área exige um papel. A checagem deve acontecer NO SERVIDOR, a cada requisição, em cada ação protegida: esconder um botão no HTML não protege nada, pois qualquer um pode digitar a URL ou enviar a requisição diretamente. Também confira se o RECURSO pertence a quem pede (o usuário 5 pode abrir o contato 12 só se o contato 12 for dele), senão um usuário vê os dados de outro apenas mudando o número na URL. Códigos HTTP: 401 = não autenticado (faça login); 403 = autenticado, mas sem permissão. Negar por padrão e liberar explicitamente é mais seguro que o contrário.',
            `<?php
function exigirPapel(array $sessao, string $papel): void
{
    $atual = $sessao['usuario']['papel'] ?? null;
    if ($atual === null)   { throw new RuntimeException('401 - nao autenticado'); }
    if ($atual !== $papel) { throw new RuntimeException('403 - sem permissao'); }
}
foreach ([[[], 'admin'], [['usuario' => ['papel' => 'usuario']], 'admin'], [['usuario' => ['papel' => 'admin']], 'admin']] as [$s, $p]) {
    try { exigirPapel($s, $p); echo "acesso liberado\\n"; }
    catch (RuntimeException $e) { echo $e->getMessage(), "\\n"; }
}
// saída real:
// 401 - nao autenticado
// 403 - sem permissao
// acesso liberado`
          ),
          sl(
            'CSRF: o que é e o token',
            'CSRF (Cross-Site Request Forgery) é o ataque em que OUTRO site faz o navegador da vítima, já logada no seu, enviar uma requisição que altera algo (apagar contato, mudar e-mail), porque o navegador anexa os cookies automaticamente. A defesa principal é o TOKEN CSRF: um valor aleatório e imprevisível, gerado por sessão, colocado em um campo oculto de cada formulário que altera estado e conferido no servidor. Um site de fora não consegue ler o token e portanto não consegue forjar um envio válido. Gere com random_bytes (aleatoriedade segura), guarde na sessão, compare com hash_equals. Reforço: cookie com SameSite (Lax ou Strict) e ações que alteram estado nunca em GET. Aprofunde no curso de Segurança Web (OWASP).',
            `<?php
function gerarToken(array &$sessao): string
{
    return $sessao['csrf'] ??= bin2hex(random_bytes(32));
}
function tokenValido(array $sessao, ?string $enviado): bool
{
    return isset($sessao['csrf']) && is_string($enviado) && hash_equals($sessao['csrf'], $enviado);
}
$token = gerarToken($sessao);
echo "tamanho do token: ", strlen($token), " caracteres hex\\n";
echo "mesmo token na segunda chamada: ", var_export($token === gerarToken($sessao), true), "\\n";
var_dump(tokenValido($sessao, $token));
var_dump(tokenValido($sessao, 'token-forjado'));
var_dump(tokenValido($sessao, null));
// no formulário HTML: um campo hidden chamado csrf, com o valor do token escapado por e()
// saída real (o token muda a cada execução, o formato não):
// tamanho do token: 64 caracteres hex
// mesmo token na segunda chamada: true
// bool(true)  bool(false)  bool(false)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual a diferença entre autenticação e autorização?', 'c', [
          'Autenticar é decidir o que a pessoa pode fazer; autorizar é provar quem ela é',
          'Autenticar é guardar a senha no banco; autorizar é apagá-la ao sair',
          'Autenticar é provar quem se é; autorizar é decidir o que essa pessoa pode fazer',
          'São dois nomes para o mesmo passo, usados conforme o framework escolhido'
        ], 'Autenticação responde "quem é você?" e autorização responde "o que você pode?". Trocar as definições inverte o conceito, e os dois passos são distintos em qualquer sistema.'),
        mcq('q2', 'Por que chamar session_regenerate_id(true) logo após um login bem-sucedido?', 'c', [
          'Para o cookie de sessão durar mais tempo no navegador do usuário',
          'Para o PHP criptografar o conteúdo de $_SESSION a partir desse momento',
          'Para invalidar um id de sessão plantado antes do login (fixação de sessão)',
          'Para liberar memória da sessão anônima que o visitante usava antes'
        ], 'Trocar o id invalida qualquer id conhecido por um atacante. Não altera a duração do cookie, não criptografa os dados e o motivo não é memória.'),
        mcq('q3', 'A tela de login mostra "usuário não existe" quando o login é desconhecido e "senha errada" quando a senha falha. Qual o risco?', 'a', [
          'Permite descobrir quais logins existem (enumeração de usuários)',
          'Sobrecarrega o banco com consultas repetidas a cada tentativa',
          'Faz o PHP perder a sessão do usuário legítimo que errou a senha',
          'Impede o uso de password_verify, que exige a mesma mensagem'
        ], 'Mensagens diferentes revelam a existência do login. Não sobrecarrega o banco por isso, não afeta a sessão e password_verify não depende da mensagem exibida.'),
        fill('q4', 'Complete a função que encerra a sessão no servidor ao fazer logout.', `$_SESSION = [];
___();`, ['session_destroy'], 'session_destroy() destrói os dados da sessão no servidor; convém também esvaziar $_SESSION e apagar o cookie.'),
        mcq('q5', 'Um usuário comum digita /admin/usuarios na barra de endereço, mas o menu esconde o link. A página abre normalmente. Qual o erro de projeto?', 'd', [
          'O navegador deveria ter bloqueado a URL por conter a palavra admin',
          'O PHP não consegue verificar papéis em páginas acessadas diretamente',
          'O token CSRF estava ausente do formulário de login',
          'A checagem só existia na interface; faltou validar no servidor'
        ], 'Esconder o link não é controle de acesso: a autorização tem de ser verificada no servidor. Navegadores não bloqueiam URLs por nome, o PHP verifica papéis sem problema e CSRF é outro assunto.'),
        mcq('q6', 'Qual código HTTP indica que a pessoa está logada, mas não tem permissão para o recurso?', 'c', [
          '401',
          '404',
          '403',
          '200'
        ], '403 é "proibido": autenticado sem permissão. 401 é "não autenticado"; 404 é "não encontrado" (às vezes usado para ocultar a existência, mas não é o padrão semântico) e 200 é sucesso.'),
        mcq('q7', 'Como o token CSRF protege um formulário que apaga um contato?', 'd', [
          'O token impede que o navegador envie cookies para o servidor',
          'O token criptografa o corpo do formulário durante o trajeto pela rede',
          'O token guarda a senha do usuário para reconferi-la antes de apagar',
          'O servidor exige um valor aleatório que outro site não consegue ler'
        ], 'O site atacante faz o navegador enviar cookies, mas não consegue conhecer o token da sessão. O token não bloqueia cookies, não é criptografia de transporte (isso é HTTPS) e não carrega a senha.'),
        fill('q8', 'Complete a função que gera bytes aleatórios seguros para o token CSRF.', `$token = bin2hex(___(32));`, ['random_bytes'], 'random_bytes() usa uma fonte de aleatoriedade criptograficamente segura; bin2hex() converte para texto.')
      ]
    },
    {
      id: 'phb-28-seguranca-basica-xss-csrf-e-sqli',
      title: 'Segurança básica: XSS, CSRF e SQL injection',
      goal: 'Consolidar as defesas essenciais em PHP: escape de saída, token CSRF, consultas preparadas, validação por lista de permissão, cabeçalhos de segurança e armadilhas como include dinâmico e unserialize.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O mapa: entrada, processamento, saída',
            'Quase toda falha web vem de tratar dado de fora como confiável. Pense em três momentos. ENTRADA: tudo o que vem do navegador ($_GET, $_POST, $_COOKIE, $_FILES, cabeçalhos, corpo JSON) é controlado por quem envia: valide formato, tamanho e valores permitidos. PROCESSAMENTO: ao falar com o banco, com o sistema de arquivos ou com outros programas, mantenha o dado separado do comando (consultas preparadas, caminhos por lista de permissão). SAÍDA: ao escrever HTML, escape para o contexto. Cada falha tem uma defesa principal: SQL injection → consulta preparada; XSS → escape na saída; CSRF → token e SameSite; acesso indevido → autorização no servidor. Aqui está o resumo prático; o curso de Segurança Web (OWASP) aprofunda cada uma.'
          ),
          sl(
            'XSS: escape na saída',
            'XSS (Cross-Site Scripting) acontece quando um texto digitado por uma pessoa é escrito na página SEM escape e o navegador o interpreta como HTML/JavaScript da sua página, rodando código no navegador de outras pessoas (roubo de ações, defacement). A defesa é ESCAPAR NA SAÍDA, trocando os caracteres especiais (<, >, &, aspas) por entidades HTML. Em PHP: htmlspecialchars($texto, ENT_QUOTES | ENT_SUBSTITUTE, \'UTF-8\'). Crie uma função curta (e()) e use em TODA variável impressa em HTML. O escape depende do contexto: o do HTML não serve dentro de um bloco <script> nem em URLs (use json_encode e urlencode, respectivamente). Exemplo com entrada inofensiva:',
            `<?php
function e(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
$comentario = '<b>oi</b> & "aspas" e apóstrofo\\'';
echo "sem escape: ", $comentario, "\\n";
echo "com escape: ", e($comentario), "\\n";
// saída real:
// sem escape: <b>oi</b> & "aspas" e apóstrofo'
// com escape: &lt;b&gt;oi&lt;/b&gt; &amp; &quot;aspas&quot; e apóstrofo&#039;`
          ),
          sl(
            'SQL injection e CSRF em resumo',
            'SQL injection: nunca monte SQL com entrada concatenada; use prepare/execute com parâmetros, lista de permissão para nomes de coluna e um usuário de banco com privilégios mínimos (lição 22). CSRF: todo formulário que altera estado leva um token por sessão conferido com hash_equals, cookies de sessão com SameSite, e nada que altere dados por GET (lição 27). Uma regra vale para as duas: a defesa deve estar no SERVIDOR; validar no JavaScript do navegador melhora a experiência, mas qualquer pessoa pode contorná-lo enviando a requisição por fora. E mensagens de erro: mostre algo genérico ao usuário e registre o detalhe em log (lição 21).'
          ),
          sl(
            'Validação de entrada por lista de permissão',
            'Validar é conferir se o dado tem o formato esperado ANTES de usá-lo. Prefira LISTA DE PERMISSÃO (aceitar só o que é conhecido como bom) a lista de bloqueio (tentar prever tudo que é ruim, sempre incompleta). O PHP traz filter_var com filtros prontos (FILTER_VALIDATE_INT com faixa, FILTER_VALIDATE_EMAIL, FILTER_VALIDATE_URL). Para escolhas fixas (ordenação, página, papel) use um array de valores permitidos. Valide tipo, tamanho máximo, faixa e formato. Validar não substitui escapar nem usar consulta preparada: são camadas diferentes (validação reduz dados ruins; escape e parâmetros impedem que dados viram código).',
            `<?php
var_dump(filter_var('42', FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 130]]));
var_dump(filter_var('abc', FILTER_VALIDATE_INT));
var_dump(filter_var('usuario@example.com', FILTER_VALIDATE_EMAIL));
var_dump(filter_var('isto nao e e-mail', FILTER_VALIDATE_EMAIL));
// saída real:
// int(42)
// bool(false)
// string(19) "usuario@example.com"
// bool(false)`
          ),
          sl(
            'Cabeçalhos de segurança básicos',
            'Cabeçalhos HTTP de resposta ajudam o navegador a se defender. X-Content-Type-Options: nosniff impede que o navegador "adivinhe" que um arquivo é script. Content-Security-Policy (CSP) restringe de onde a página pode carregar scripts e estilos, reduzindo o estrago de um XSS que escape às defesas (configure com cuidado e teste). Para impedir que seu site seja embutido em um iframe de outro (clickjacking), use a diretiva frame-ancestors do CSP (ou o antigo X-Frame-Options). Referrer-Policy controla quanto da URL anterior é enviada a outros sites. Strict-Transport-Security (HSTS) manda o navegador usar sempre HTTPS depois da primeira visita. Em PHP você os envia com header() antes de qualquer saída; muitas vezes é mais simples configurá-los no servidor web. São camadas extras, não substituem o escape.',
            `<?php
// ilustrativo: valores de exemplo; ajuste para a sua aplicação e teste
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'self'; frame-ancestors 'none'");
header('Referrer-Policy: strict-origin-when-cross-origin');
// HSTS só em HTTPS de verdade:
// header('Strict-Transport-Security: max-age=31536000');`
          ),
          sl(
            'Armadilhas clássicas do PHP',
            'INCLUDE DINÂMICO: include $_GET[\'pagina\'] . \'.php\' deixa a pessoa escolher qual arquivo do servidor é executado (e, com configurações antigas, até baixar código de fora). Use uma lista de permissão que mapeia nomes aceitos para arquivos fixos. UNSERIALIZE: unserialize() em dado de fora pode instanciar objetos arbitrários e disparar métodos mágicos (__wakeup, __destruct) com efeitos perigosos; para dados que vêm de fora use JSON (json_decode). EVAL e comandos de sistema (eval, exec, shell_exec, system) com entrada do usuário permitem executar código ou comandos: evite totalmente; se for inevitável chamar um programa, use escapeshellarg e argumentos fixos. Também evite extract($_POST) e variáveis dinâmicas a partir de entrada (era o problema do antigo register_globals, hoje removido).',
            `<?php
$paginas = ['inicio' => 'inicio.php', 'sobre' => 'sobre.php'];   // lista de permissão
$pedida = 'qualquer-coisa';
$arquivo = $paginas[$pedida] ?? 'inicio.php';
echo "incluiria: $arquivo\\n";

$json = '{"nome":"Ana Teste","idade":30}';
var_dump(json_decode($json, true, 512, JSON_THROW_ON_ERROR));   // em vez de unserialize
// saída real:
// incluiria: inicio.php
// array(2) { ["nome"]=> string(9) "Ana Teste" ["idade"]=> int(30) }   (reformatado)`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual defesa é a principal contra XSS em uma página PHP que exibe o comentário de um usuário?', 'c', [
          'Validar no JavaScript do formulário que o campo não contenha o sinal de menor',
          'Guardar o comentário no banco com consulta preparada',
          'Escapar o texto na saída com htmlspecialchars antes de escrevê-lo no HTML',
          'Proteger o formulário com um token CSRF'
        ], 'XSS é resolvido ao escapar na saída. Validação só no navegador é contornável, consulta preparada protege o SQL (não o HTML) e o token CSRF impede requisições forjadas.'),
        mcq('q2', 'Por que a validação apenas no JavaScript do navegador não protege a aplicação?', 'd', [
          'Porque o JavaScript do navegador não consegue testar tamanho de campos',
          'Porque o PHP ignora campos de formulário que foram validados no navegador',
          'Porque navegadores diferentes executam o JavaScript de modos incompatíveis',
          'Quem quiser pode enviar a requisição direto ao servidor, sem passar pela página'
        ], 'O cliente é controlado por quem envia: a requisição pode ser feita sem a sua página. O JavaScript testa tamanhos, o PHP recebe tudo e a divergência entre navegadores não é o ponto.'),
        mcq('q3', 'O que é preferível ao validar uma entrada que só pode assumir alguns valores (por exemplo, a coluna de ordenação)?', 'c', [
          'Uma lista de bloqueio com os textos perigosos conhecidos',
          'Remover aspas e ponto e vírgula do texto recebido e usá-lo como veio',
          'Uma lista de permissão com os valores aceitos e um padrão',
          'Aceitar qualquer texto de até 50 caracteres'
        ], 'Aceitar só o conhecido é robusto; listas de bloqueio são sempre incompletas e limpar caracteres ou limitar tamanho não garante que o valor seja um identificador seguro.'),
        fill('q4', 'Complete a função que escapa caracteres especiais de HTML na saída.', `echo ___($nome, ENT_QUOTES, 'UTF-8');`, ['htmlspecialchars'], 'htmlspecialchars() converte <, >, &, aspas em entidades, evitando que o navegador as interprete como HTML.'),
        mcq('q5', 'Qual código é a armadilha de include dinâmico?', 'd', [
          'include __DIR__ . \'/inicio.php\';',
          '$arquivo = $paginas[$pedida] ?? \'inicio.php\'; include $arquivo;',
          'require_once \'config.php\';',
          'include $_GET[\'pagina\'] . \'.php\';'
        ], 'O primeiro deixa o visitante escolher o arquivo executado. O segundo usa lista de permissão (seguro), e os demais incluem caminhos fixos.'),
        mcq('q6', 'Os dados chegam de fora em formato serializado pelo PHP. Qual a recomendação?', 'a', [
          'Evitar unserialize() e preferir JSON com json_decode',
          'Usar unserialize() normalmente, porque ele valida os tipos dos objetos',
          'Usar eval() sobre o texto para reconstruir o valor original',
          'Aplicar htmlspecialchars antes de chamar unserialize()'
        ], 'unserialize() em entrada externa pode instanciar objetos e acionar métodos mágicos. JSON só descreve dados. eval é pior ainda, e o escape de HTML não torna a desserialização segura.'),
        mcq('q7', 'Qual cabeçalho instrui o navegador a não "adivinhar" o tipo de um arquivo e respeitar o Content-Type enviado?', 'c', [
          'Referrer-Policy: no-referrer',
          'Strict-Transport-Security: max-age=31536000',
          'X-Content-Type-Options: nosniff',
          'Content-Length: 0'
        ], 'nosniff impede a adivinhação do tipo. Referrer-Policy controla o referenciador, HSTS força HTTPS e Content-Length só informa o tamanho do corpo.'),
        fill('q8', 'Complete o filtro que valida se um texto é um endereço de e-mail.', `$ok = filter_var($texto, ___);`, ['FILTER_VALIDATE_EMAIL'], 'FILTER_VALIDATE_EMAIL confere o formato de e-mail; devolve o valor ou false.')
      ]
    },
    {
      id: 'phb-29-upload-seguro-de-arquivos',
      title: 'Upload seguro de arquivos',
      goal: 'Receber arquivos enviados com $_FILES validando erro, tamanho e tipo por conteúdo, gerando o nome, guardando fora da raiz pública e sem nunca executar o que foi enviado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como o upload chega ao PHP',
            'Para enviar arquivos o formulário precisa de method="post" e enctype="multipart/form-data" e de um campo <input type="file" name="foto">. O PHP salva o arquivo recebido em uma pasta TEMPORÁRIA e preenche $_FILES[\'foto\'] com cinco chaves: name (nome original, controlado pelo usuário: NÃO confie), type (tipo informado pelo navegador: também controlado pelo usuário), tmp_name (caminho do arquivo temporário), error (código de erro) e size (tamanho em bytes). O arquivo temporário é apagado ao fim da requisição, a menos que você o mova com move_uploaded_file($tmp, $destino), função que também confirma que o arquivo veio mesmo de um upload HTTP. Tudo o que o cliente informa (nome, tipo) pode ser mentira; só o CONTEÚDO e o tamanho reais merecem confiança.',
            `<form method="post" enctype="multipart/form-data" action="/foto">
  <input type="hidden" name="csrf" value="...">
  <input type="file" name="foto" accept="image/png,image/jpeg">
  <button>Enviar</button>
</form>`
          ),
          sl(
            'Códigos de erro do upload',
            '$_FILES[\'foto\'][\'error\'] vale UPLOAD_ERR_OK (0) quando deu certo. Outros valores comuns: UPLOAD_ERR_INI_SIZE (excedeu upload_max_filesize do php.ini), UPLOAD_ERR_FORM_SIZE (excedeu o limite do formulário), UPLOAD_ERR_PARTIAL (envio interrompido), UPLOAD_ERR_NO_FILE (nenhum arquivo escolhido) e erros de pasta temporária ou de escrita no servidor. SEMPRE confira o erro antes de olhar o resto. Se o tamanho total do pedido passar de post_max_size, o PHP descarta $_POST e $_FILES inteiros e tudo chega vazio: por isso, se o formulário parece "perder" os campos, desconfie dos limites. Limites do php.ini relevantes: file_uploads (liga/desliga), upload_max_filesize, post_max_size e max_file_uploads. Defina valores razoáveis para o que a sua aplicação precisa, não "o maior possível".'
          ),
          sl(
            'Validar tamanho e TIPO POR CONTEÚDO',
            'Conferir só a extensão do nome ("foto.png") ou o campo type do navegador não vale: ambos são texto que o cliente escolhe. Um arquivo PHP renomeado para .png continua sendo código. O correto é olhar o CONTEÚDO real com a classe finfo (extensão fileinfo), que lê os primeiros bytes do arquivo (os "números mágicos") e informa o tipo MIME verdadeiro. Depois compare com uma LISTA DE PERMISSÃO de tipos aceitos (por exemplo image/png e image/jpeg) e use a extensão que VOCÊ associa ao tipo, nunca a do nome original. Também limite o tamanho no seu código (além do php.ini). A função abaixo foi testada com um PNG minúsculo gerado localmente e com um "arquivo PHP disfarçado de .png", ambos criados em um diretório temporário.',
            `<?php
const TAMANHO_MAXIMO = 1_048_576;                 // 1 MiB
const TIPOS_PERMITIDOS = ['image/png' => 'png', 'image/jpeg' => 'jpg'];

function validarUpload(array $arquivo): array     // [ok, nome-ou-mensagem]
{
    if (($arquivo['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        return [false, 'falha no envio (codigo ' . ($arquivo['error'] ?? '?') . ')'];\n    }
    if ($arquivo['size'] > TAMANHO_MAXIMO) {
        return [false, 'arquivo grande demais'];\n    }
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($arquivo['tmp_name']);   // conteúdo real
    if (!isset(TIPOS_PERMITIDOS[$mime])) {
        return [false, 'tipo nao permitido: ' . $mime];\n    }
    return [true, bin2hex(random_bytes(16)) . '.' . TIPOS_PERMITIDOS[$mime]];   // nome gerado
}
// saída real dos 5 casos de teste:
// foto.png (de verdade)          => ACEITO, salvar como <32 hex>.png (tamanho do nome: 36)
// script.php renomeado .png      => tipo nao permitido: text/x-php
// excedeu o limite do php.ini    => falha no envio (codigo 1)
// nenhum arquivo enviado         => falha no envio (codigo 4)
// tamanho acima do nosso limite  => arquivo grande demais`
          ),
          sl(
            'Nome gerado e pasta fora da raiz pública',
            'O nome original pode conter "../" (tentar sair da pasta), caracteres estranhos, nomes duplicados ou extensões perigosas. Por isso NÃO use name para gravar: gere um nome aleatório com random_bytes (como no slide anterior) e guarde o nome original, se precisar exibi-lo, apenas como texto no banco (e escapado na saída). Grave os arquivos em uma pasta FORA da raiz pública (fora do document root): assim ninguém consegue abri-los digitando a URL e você controla o acesso, entregando-os por um script PHP que confere a permissão e envia o arquivo com o Content-Type correto (readfile). Se precisar servir arquivos direto pelo servidor web (imagens de perfil públicas), garanta que a pasta não execute scripts e que só tipos permitidos estejam lá.',
            `<?php
// ilustrativo, não executado aqui (depende de um upload HTTP real)
$destino = '/var/app/armazenamento/uploads/' . $nomeGerado;   // fora do document root
if (!move_uploaded_file($_FILES['foto']['tmp_name'], $destino)) {
    http_response_code(500);
    exit('Falha ao salvar o arquivo.');
}
chmod($destino, 0640);   // leitura só para o dono e o grupo`
          ),
          sl(
            'Nunca execute o que foi enviado',
            'A regra de ouro: arquivo enviado é DADO, nunca código. Nunca use include/require em arquivo enviado, nunca grave em pasta onde o servidor execute .php, e nunca confie em "extensão segura" para decidir. Se uma pasta de uploads estiver dentro da raiz pública e aceitar um .php, o atacante envia o script, abre a URL e executa código no seu servidor (o caminho clássico para tomada de controle). Camadas: (1) tipo por conteúdo + lista de permissão; (2) nome gerado, extensão decidida pelo servidor; (3) pasta fora da raiz; (4) se for pública, configuração do servidor web que impeça a execução de scripts ali; (5) limites de tamanho e de quantidade; (6) para imagens, reprocessar com a biblioteca de imagens (redimensionar e regravar) descarta conteúdo escondido; (7) para arquivos que outros usuários baixam, considere varredura por antivírus. Dados pessoais enviados (documentos, fotos de pessoas) pedem finalidade, acesso restrito e prazo de guarda definidos (lição de LGPD).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual atributo o formulário precisa ter para que o navegador envie arquivos?', 'd', [
          'enctype="application/json" com method="get"',
          'method="upload" no elemento form',
          'accept="*/*" no campo de arquivo',
          'multipart/form-data com method="post"'
        ], 'O envio de arquivos exige POST com codificação multipart/form-data. GET não carrega arquivos, "upload" não é um método HTTP e accept apenas sugere tipos no seletor.'),
        mcq('q2', 'Antes de usar qualquer outro campo de $_FILES, o que deve ser conferido?', 'd', [
          'Se o campo type é igual a image/png',
          'Se o nome termina com a extensão esperada',
          'Se tmp_name começa com a pasta public',
          'Se o campo error vale UPLOAD_ERR_OK'
        ], 'O código de erro diz se o envio funcionou. type e o nome vêm do cliente e não provam nada, e o arquivo temporário não fica na pasta pública.'),
        mcq('q3', 'Um usuário envia "perfil.php" renomeado para "perfil.png". Como detectar o problema com segurança?', 'a', [
          'Verificar o tipo real do conteúdo com finfo e uma lista de permitidos',
          'Confiar no campo type do navegador, que já reflete o conteúdo do arquivo',
          'Conferir se o nome termina em .png, que é a extensão aceita pelo sistema',
          'Mover o arquivo para a pasta pública e abrir a URL para ver se funciona'
        ], 'finfo lê os bytes do arquivo, que o usuário não consegue disfarçar com o nome. O campo type e a extensão são informados pelo cliente, e abrir a URL pode executar o código.'),
        fill('q4', 'Complete a função que move com segurança um arquivo de upload do diretório temporário para o destino.', `if (___($_FILES['foto']['tmp_name'], $destino)) { /* salvou */ }`, ['move_uploaded_file'], 'move_uploaded_file() só move arquivos que de fato vieram de um upload HTTP, o que reduz o risco de manipular caminhos arbitrários.'),
        mcq('q5', 'Por que gerar o nome do arquivo no servidor em vez de usar $_FILES[\'foto\'][\'name\']?', 'd', [
          'O nome original é descartado pelo PHP antes de a requisição terminar, então não existe',
          'O sistema de arquivos recusa nomes com acentos e espaços',
          'Nomes gerados fazem o arquivo ocupar menos espaço em disco',
          'O nome original é controlado pelo usuário e pode ter caminhos ou colidir'
        ], 'O nome vem do cliente e pode tentar sair da pasta, duplicar nomes ou carregar extensões perigosas. Ele não é apagado antes da hora, acentos geralmente funcionam e o espaço ocupado não depende do nome.'),
        mcq('q6', 'Onde é mais seguro guardar arquivos enviados que não devem ser públicos?', 'c', [
          'Na pasta public/uploads, com o nome original',
          'No mesmo diretório do index.php, para facilitar o include',
          'Fora do document root, entregues por um script que confere a permissão',
          'Em uma pasta pública protegida por um arquivo index.html vazio, que esconde a listagem e os nomes dos arquivos'
        ], 'Fora da raiz pública não existe URL direta para o arquivo, e o script decide quem baixa. Pastas públicas e o index.html vazio não impedem acesso a nomes conhecidos, e incluir upload é perigoso.'),
        mcq('q7', 'O formulário envia um arquivo de 12 MB, mas post_max_size está em 8 MB. O que costuma acontecer?', 'd', [
          'O PHP recorta o arquivo nos primeiros 8 MB e segue normalmente',
          'O PHP aumenta o limite automaticamente até caber o arquivo',
          'O arquivo é salvo na pasta pública para o administrador revisar depois',
          'O PHP descarta $_POST e $_FILES, e o script recebe os arrays vazios'
        ], 'Ao estourar post_max_size os dados do pedido são descartados e chegam vazios; não há recorte, ajuste automático nem salvamento na pasta pública.'),
        fill('q8', 'Complete a classe que descobre o tipo MIME real de um arquivo pelo conteúdo.', `$mime = (new ___(FILEINFO_MIME_TYPE))->file($tmp);`, ['finfo'], 'A classe finfo (extensão fileinfo) identifica o tipo pelo conteúdo do arquivo, não pela extensão.')
      ]
    },
    {
      id: 'phb-30-organizacao-de-projeto-e-mvc',
      title: 'Organização de projeto e MVC',
      goal: 'Estruturar um projeto PHP separando o público do código, usando front controller, camadas (controlador, modelo, visão) e configuração por ambiente.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Do script solto ao projeto organizado',
            'Em um script iniciante, a mesma página lê $_POST, faz SQL, calcula regras e imprime HTML. Funciona para um exemplo, mas cresce mal: para mudar o visual você mexe em SQL, para trocar o banco mexe em HTML, não dá para testar a regra sem abrir um navegador, e cada página repete validação e segurança (e esquece alguma). Organizar um projeto é separar responsabilidades: cada parte faz uma coisa. Isso facilita testar, reutilizar e revisar segurança (poucos lugares para conferir). Também separa o que é PÚBLICO (acessível por URL) do que é código interno.'
          ),
          sl(
            'Separar público de código',
            'O servidor web só deve expor uma pasta: a RAIZ PÚBLICA (document root), geralmente chamada public/. Nela ficam o index.php (único ponto de entrada) e arquivos estáticos (css, js, imagens). Todo o resto (src/ com classes, templates/ com HTML, config/, vendor/ do Composer, storage/ com logs e uploads, .env) fica FORA dela. Assim, mesmo que o PHP do servidor falhe e entregue um arquivo como texto, ele não está sob uma URL; e é impossível alguém abrir .env ou um backup digitando o endereço. Esta é uma das medidas de segurança mais baratas e mais eficazes. Estrutura típica:',
            `projeto/
├── public/            <- único diretório exposto pelo servidor web
│   ├── index.php      <- front controller
│   └── css/ js/ img/
├── src/               <- classes (Controladores, Modelos, Serviços)
├── templates/         <- arquivos de visão (HTML + PHP mínimo)
├── config/            <- configuração (sem segredos)
├── storage/           <- logs, cache, uploads privados (fora da raiz pública)
├── tests/
├── vendor/            <- pacotes do Composer
├── composer.json
└── .env               <- segredos locais (não versionar; fora de public/)`
          ),
          sl(
            'Front controller e camadas MVC',
            'O FRONT CONTROLLER é o padrão em que TODA requisição passa por um único arquivo (public/index.php). Ele inicia o ambiente (autoload, configuração, sessão, tratador de erros), decide qual código atende a URL (roteamento, próxima lição) e devolve a resposta. Ter um ponto único significa que as proteções comuns (sessão segura, cabeçalhos, tratamento de erros, verificação de CSRF) ficam em um lugar só. O padrão MVC divide a aplicação em três camadas: MODELO (dados e regras de negócio: classes que falam com o banco), VISÃO (a apresentação: templates HTML) e CONTROLADOR (recebe a requisição, valida a entrada, chama o modelo e escolhe a visão). Fluxo: requisição → front controller → controlador → modelo → controlador → visão → resposta. Não é uma lei: muitos projetos têm uma camada de "serviços" no meio, mas a ideia de separar apresentação, regras e acesso a dados é a mesma.'
          ),
          sl(
            'MVC em miniatura (executado)',
            'Um exemplo mínimo com as três camadas em um arquivo só, para você ver as responsabilidades (num projeto real cada classe ficaria no seu arquivo, carregada pelo autoload). O modelo devolve dados (aqui um array no lugar do PDO), a visão só formata e ESCAPA, e o controlador liga os dois. A configuração varia por ambiente: em desenvolvimento mostra-se erro na tela, em produção nunca. O ambiente vem de uma variável de ambiente, não de um valor escrito no código.',
            `<?php
declare(strict_types=1);

final class ContatoRepositorio                     // MODELO
{
    public function todos(): array\n    {
        return [['id' => 1, 'nome' => 'Ana Teste'], ['id' => 2, 'nome' => '<b>Bruno</b>']];\n    }
}
function visaoLista(array $contatos): string       // VISÃO
{
    $h = fn(string $s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
    $itens = '';
    foreach ($contatos as $c) { $itens .= '<li>' . $h($c['nome']) . '</li>'; }
    return "<ul>$itens</ul>";
}
final class ContatoController                      // CONTROLADOR
{
    public function __construct(private ContatoRepositorio $repo) {}
    public function lista(): string { return visaoLista($this->repo->todos()); }
}
$ambiente = getenv('APP_ENV') ?: 'desenvolvimento';
$config = match ($ambiente) {
    'producao' => ['exibir_erros' => false],
    default    => ['exibir_erros' => true],
};
echo "ambiente: $ambiente | exibir_erros: ", var_export($config['exibir_erros'], true), "\\n";
echo (new ContatoController(new ContatoRepositorio()))->lista(), "\\n";
// saída real:
// ambiente: desenvolvimento | exibir_erros: true
// <ul><li>Ana Teste</li><li>&lt;b&gt;Bruno&lt;/b&gt;</li></ul>
// com APP_ENV=producao a 1ª linha mostra: ambiente: producao | exibir_erros: false`
          ),
          sl(
            'Por que não misturar SQL com HTML',
            'Quando a mesma página tem SQL e HTML misturados, três coisas pioram. SEGURANÇA: o escape da saída e as consultas preparadas ficam espalhados; é fácil esquecer um echo sem escape. MANUTENÇÃO: um designer mexe no HTML e quebra uma consulta, e uma mudança no banco exige procurar SQL dentro de dezenas de páginas. TESTES: não dá para testar a regra de negócio sem renderizar HTML. A regra prática: a visão não conhece o banco (só recebe arrays e objetos prontos); o modelo não conhece HTML; o controlador é fino. Repare no exemplo anterior: a visão recebeu dados prontos e escapou cada valor.'
          ),
          sl(
            'Configuração por ambiente e segredos',
            'Uma mesma aplicação roda em ambientes diferentes: desenvolvimento (seu computador), testes e produção. O que muda (banco, exibir erros, chaves de API, domínio) NÃO deve estar misturado ao código; fica em CONFIGURAÇÃO lida de variáveis de ambiente ou de um arquivo .env fora da raiz pública e fora do git, com um arquivo de exemplo (.env.example, com placeholders como <SEGREDO>) versionado para documentar quais variáveis existem. Em produção: erros não aparecem na tela (display_errors desligado), vão para o log; em desenvolvimento aparecem. Nunca coloque segredos em arquivos versionados ou em public/. Pacotes como vlucas/phpdotenv ou o componente Dotenv do Symfony leem .env, mas o princípio é o mesmo sem eles. Convenções como PSR-4 (autoload por namespace, lição 10) ligam a estrutura de pastas ao nome das classes.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual deve ser a única pasta exposta pelo servidor web em um projeto organizado?', 'a', [
          'public/, contendo index.php e os arquivos estáticos',
          'A raiz do projeto, para o servidor achar composer.json e .env',
          'src/, porque ali ficam as classes que atendem as requisições',
          'storage/, onde ficam logs e uploads'
        ], 'Apenas a pasta pública deve ser acessível por URL. Expor a raiz entregaria .env e código; src/ e storage/ são internos.'),
        mcq('q2', 'O que caracteriza um front controller?', 'c', [
          'Cada página tem seu próprio arquivo PHP, com a mesma lógica copiada',
          'Um arquivo que só serve imagens e arquivos estáticos',
          'Todas as requisições entram por um único arquivo que despacha para o código',
          'Um controlador que guarda os dados de cada requisição em variáveis globais compartilhadas'
        ], 'O ponto único de entrada concentra inicialização, proteções e roteamento. Um arquivo por página é o modelo oposto.'),
        mcq('q3', 'Qual é o papel do controlador no MVC?', 'b', [
          'Guardar o HTML final das páginas e os arquivos estáticos do site',
          'Receber a requisição, validar, chamar o modelo e escolher a visão',
          'Executar o SQL diretamente dentro do template',
          'Escrever os arquivos de configuração do servidor web'
        ], 'O controlador coordena. O HTML está na visão, o SQL no modelo e a configuração do servidor está fora da aplicação.'),
        fill('q4', 'Complete o nome da camada que cuida dos dados e das regras de negócio.', `M = ___ (dados e regras)  |  V = Visão  |  C = Controlador`, ['Modelo', 'model'], 'No MVC, M é o Modelo: dados e regras de negócio, incluindo o acesso ao banco.'),
        mcq('q5', 'Um template mostra o nome do contato vindo do banco. Em qual camada o escape com htmlspecialchars deve estar garantido?', 'b', [
          'No modelo, antes de gravar o dado no banco',
          'Na visão, ao imprimir o valor no HTML',
          'No controlador, para os campos vindos de formulário',
          'No arquivo .env, junto às variáveis de ambiente'
        ], 'O escape é feito na saída, para o contexto HTML, ou seja, na visão. Escapar antes de gravar corrompe os dados e serve a um único contexto.'),
        mcq('q6', 'Por que o arquivo .env deve ficar fora de public/ e do controle de versão?', 'b', [
          'Porque o PHP não consegue ler arquivos dentro de public/',
          'Para ninguém o baixar por URL e os segredos não irem ao repositório',
          'Porque o git recusa arquivos que começam com ponto',
          'Porque assim o .env carrega mais rápido quando a página é aberta'
        ], 'Em public/ o arquivo teria uma URL; no git os segredos viram parte do histórico. O PHP lê arquivos de qualquer pasta, o git aceita arquivos com ponto e o desempenho não é a razão.'),
        mcq('q7', 'Em desenvolvimento os erros aparecem na tela; em produção, não. Onde deve ficar essa diferença?', 'b', [
          'No código de cada página, com um if que compara o domínio digitado',
          'Na configuração por ambiente, lida do ambiente ou de arquivo fora da raiz pública',
          'Em um comentário no index.php que a equipe lembra de trocar no deploy',
          'Em um campo oculto do formulário enviado pelo navegador'
        ], 'A configuração por ambiente separa o que muda do que é código. Condicionais por domínio e trocas manuais são frágeis, e nada vindo do navegador deve decidir isso.'),
        fill('q8', 'Complete o nome do padrão em que toda requisição passa por um único arquivo, como public/index.php.', `public/index.php  ->  padrão ___ controller`, ['front', 'Front'], 'O padrão front controller centraliza a entrada das requisições em um só arquivo.')
      ]
    },
    {
      id: 'phb-31-roteamento-e-front-controller',
      title: 'Roteamento e front controller',
      goal: 'Montar um roteador simples por método e caminho, com parâmetros, respostas 404 e 405 e URLs amigáveis.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Um único ponto de entrada',
            'No início do curso, cada URL apontava para um arquivo (contatos.php, novo.php). Em aplicações maiores, o servidor web é configurado para mandar TODAS as requisições que não sejam arquivos estáticos para public/index.php (o front controller da lição anterior). Dali o código decide, olhando o MÉTODO (GET, POST...) e o CAMINHO da URL, qual função atende. Esse decisor se chama ROTEADOR e cada regra "método + padrão de caminho → ação" é uma ROTA. A configuração do servidor que faz o redirecionamento depende dele (try_files no Nginx, regras de reescrita no Apache; não executados aqui). Para estudar em casa, o servidor embutido do PHP aceita um script roteador: php -S 127.0.0.1:8000 -t public public/index.php. Use o servidor embutido só em desenvolvimento, nunca em produção.',
            `# desenvolvimento (somente na sua máquina): todas as requisições vão para index.php
php -S 127.0.0.1:8000 -t public public/index.php

# Nginx (ilustrativo, não executado aqui):
#   location / { try_files $uri /index.php$is_args$args; }`
          ),
          sl(
            'Um roteador mínimo',
            'A ideia: cadastrar rotas com adicionar(método, padrão, ação) e despachar(método, uri). Um padrão como /contatos/{id} vira uma expressão regular com um grupo nomeado; o preg_match extrai os parâmetros. Cuidados: use parse_url(..., PHP_URL_PATH) para ignorar a query string (?x=1); ancore a regex com ^ e $; e converta os parâmetros ao tipo certo ((int) no id) antes de usar. Código para executar em linha de comando, sem servidor, passando método e URL de teste:',
            `<?php
declare(strict_types=1);

final class Roteador
{
    private array $rotas = [];

    public function adicionar(string $metodo, string $padrao, callable $acao): void\n    {
        // '/contatos/{id}' vira '#^/contatos/(?P<id>[^/]+)$#'
        $regex = '#^' . preg_replace('#\\{(\\w+)\\}#', '(?P<$1>[^/]+)', $padrao) . '$#';
        $this->rotas[$metodo][] = [$regex, $acao];\n    }

    public function despachar(string $metodo, string $uri): array\n    {
        $caminho = parse_url($uri, PHP_URL_PATH) ?: '/';
        foreach ($this->rotas[$metodo] ?? [] as [$regex, $acao]) {
            if (preg_match($regex, $caminho, $m)) {
                $params = array_filter($m, 'is_string', ARRAY_FILTER_USE_KEY);
                return [200, $acao($params)];
            }
        }
        foreach ($this->rotas as $outroMetodo => $lista) {      // existe com outro método?
            foreach ($lista as [$regex]) {
                if (preg_match($regex, $caminho)) { return [405, 'metodo nao permitido (use ' . $outroMetodo . ')']; }
            }
        }
        return [404, 'nao encontrado'];\n    }
}`
          ),
          sl(
            'Usando o roteador e vendo 404 e 405',
            'Registramos quatro rotas e testamos cinco pedidos. Observe: o caminho com ?x=1 casa com a rota /contatos/{id}; o parâmetro chega como texto e a ação converte com (int); DELETE em /contatos existe como caminho mas não como método, então a resposta é 405 (Method Not Allowed); um caminho que não existe é 404 (Not Found). Em uma resposta HTTP real de 405 inclua o cabeçalho Allow listando os métodos aceitos. O mesmo caminho pode ter ações diferentes por método: GET /contatos lista, POST /contatos cria.',
            `<?php
$r = new Roteador();
$r->adicionar('GET', '/', fn() => 'pagina inicial');
$r->adicionar('GET', '/contatos', fn() => 'lista de contatos');
$r->adicionar('GET', '/contatos/{id}', fn(array $p) => 'contato ' . (int) $p['id']);
$r->adicionar('POST', '/contatos', fn() => 'contato criado');

foreach ([['GET', '/'], ['GET', '/contatos/42?x=1'], ['POST', '/contatos'], ['DELETE', '/contatos'], ['GET', '/nada']] as [$m, $u]) {
    [$status, $corpo] = $r->despachar($m, $u);
    echo str_pad("$m $u", 22), " -> $status $corpo\\n";
}
// saída real:
// GET /                  -> 200 pagina inicial
// GET /contatos/42?x=1   -> 200 contato 42
// POST /contatos         -> 200 contato criado
// DELETE /contatos       -> 405 metodo nao permitido (use GET)
// GET /nada              -> 404 nao encontrado`
          ),
          sl(
            'URLs amigáveis',
            'Compare /contato.php?id=42 com /contatos/42. A segunda é uma URL AMIGÁVEL: curta, legível, independente da tecnologia e estável. Boas práticas: use substantivos no plural para recursos (/contatos), o identificador no caminho (/contatos/42), filtros e paginação na query string (/contatos?pagina=2&cidade=Recife), letras minúsculas e hífens, e não mude URLs publicadas sem um redirecionamento (301). Em páginas com "slug" (/artigos/como-usar-pdo) o texto é só para leitura humana: a busca real deve usar um identificador único. Em segurança, lembre que o caminho é ENTRADA: valide o formato dos parâmetros (um id é inteiro positivo), nunca o use para montar nomes de arquivo ou SQL sem tratamento, e escape se for impresso no HTML.'
          ),
          sl(
            'Roteamento e segurança',
            'Regras que o roteador ajuda a aplicar em um só lugar: (1) ações que ALTERAM dados respondem só a POST, PUT, PATCH ou DELETE, nunca a GET (GET deve ser seguro: pode ser repetido, pré-carregado ou clicado por engano sem efeito colateral); (2) formulários HTML só enviam GET e POST, então para "apagar" usa-se POST com um campo oculto _method ou uma chamada JavaScript, sempre com token CSRF; (3) rotas administrativas passam por uma checagem de papel antes de chegar à ação (um "middleware": função que roda antes da ação e pode interromper); (4) um tratador de exceções global devolve 500 com mensagem genérica e registra o detalhe no log. Frameworks como Laravel, Symfony e Slim trazem roteadores completos com tudo isso; entender o mínimo ajuda a usá-los bem.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a função de um roteador em uma aplicação com front controller?', 'd', [
          'Converter o HTML de cada página em JSON antes de enviá-lo ao navegador',
          'Guardar a lista de usuários logados e seus papéis na memória do servidor',
          'Compilar os arquivos PHP para que rodem mais rápido nas próximas requisições',
          'Decidir, com base no método e no caminho da requisição, qual ação deve atendê-la'
        ], 'O roteador liga método + caminho a uma ação. Ele não converte HTML, não gerencia sessões e não é um compilador.'),
        mcq('q2', 'Um cliente envia DELETE /contatos, e só existem rotas GET e POST para esse caminho. Qual resposta é a mais adequada?', 'b', [
          '404, porque o roteador não tem rota para a combinação DELETE com esse caminho',
          '405, porque o caminho existe, mas não aceita esse método',
          '200, com uma mensagem informando que nada foi apagado',
          '500, porque a ausência de rota é um erro interno do servidor'
        ], '405 distingue "caminho existe, método não" de "caminho não existe" (404). 200 enganaria o cliente e 500 indica falha do servidor, não do pedido.'),
        mcq('q3', 'Qual das opções é uma URL amigável para exibir o contato de id 42?', 'd', [
          '/index.php?pagina=contato&id=42',
          '/contato.php?id=42&acao=exibir',
          '/?c=42',
          '/contatos/42'
        ], 'O identificador no caminho é legível e estável. As demais expõem tecnologia ou usam parâmetros opacos em query string.'),
        fill('q4', 'Complete a função que extrai só o caminho de uma URI, ignorando a query string.', `$caminho = parse_url($uri, ___);`, ['PHP_URL_PATH'], 'parse_url com PHP_URL_PATH devolve apenas o caminho, sem ?x=1.'),
        mcq('q5', 'A rota GET /contatos/{id} recebe o texto "42" em $p[\'id\']. O que fazer antes de usá-lo em uma consulta?', 'b', [
          'Nada: o roteador já garante que é número',
          'Converter para inteiro, validar e usar consulta preparada',
          'Concatená-lo no SQL entre aspas, já que veio de uma rota',
          'Gravá-lo no log e usá-lo depois, sem validar'
        ], 'Parâmetros de rota são entrada do usuário e chegam como texto. A regex [^/]+ aceita qualquer coisa, então valide e use consulta preparada.'),
        mcq('q6', 'Por que uma ação "apagar contato" não deve responder a requisições GET?', 'd', [
          'Porque o PHP ignora o corpo das requisições GET',
          'Porque requisições GET não podem ter parâmetros na URL',
          'Porque o servidor web bloqueia o GET em páginas que acessam o banco',
          'GET deve ser seguro: um link ou um robô poderia apagar dados'
        ], 'GET pode ser disparado por links, robôs e pré-carregamento; ações que alteram estado usam outros métodos (com CSRF). Parâmetros em GET são aceitos, e servidor não bloqueia GET por usar banco.'),
        mcq('q7', 'Qual é o papel do cabeçalho Allow em uma resposta 405?', 'd', [
          'Informar quais origens podem chamar a API de outro domínio',
          'Informar quanto tempo a resposta pode ficar em cache',
          'Informar qual formato (JSON ou HTML) o cliente prefere',
          'Informar quais métodos HTTP o caminho aceita'
        ], 'Allow lista os métodos permitidos. CORS usa Access-Control-*, cache usa Cache-Control e a preferência de formato vem do cabeçalho Accept do cliente.'),
        fill('q8', 'Complete o código de status do caminho que não existe.', `return [___, 'nao encontrado'];`, ['404'], '404 (Not Found) indica que a rota ou o recurso não existe.')
      ]
    },
    {
      id: 'phb-32-templates-e-separacao-de-visao',
      title: 'Templates e separação de visão',
      goal: 'Separar HTML de lógica com templates, aplicar escape na saída e conhecer layouts, parciais e motores como Twig e Blade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que usar templates',
            'Um TEMPLATE é um arquivo de apresentação: mostra dados que já chegaram prontos, sem consultar banco nem decidir regras. Vantagens: quem cuida do visual não mexe em lógica, a mesma visão serve a várias ações, o escape fica padronizado e a lógica pode ser testada sem HTML. O PHP nasceu como linguagem de template, então ele mesmo serve: um arquivo .php com HTML e poucas instruções (foreach, if) usando a sintaxe alternativa (foreach: ... endforeach;) e a tag curta de eco <?= ... ?>, que é sempre disponível (não confunda com as antigas "short open tags" <? sem o =, desaconselhadas). Regra: no template, só laços, condicionais simples e eco de variáveis.'
          ),
          sl(
            'Escape automático na saída',
            'Todo valor impresso no HTML precisa passar por htmlspecialchars (lição de segurança): é o escape que impede XSS. Em um template feito à mão, o risco é esquecer. A prática é criar a função e() e usar em TODO eco de variável: <?= e($nome) ?>. Motores de template como Twig e Blade fazem isso por padrão: {{ nome }} já escapa, e a saída "crua" exige um marcador explícito (|raw no Twig, {!! !!} no Blade), o que torna o perigo visível na revisão. O escape depende do contexto: HTML comum usa htmlspecialchars; dentro de atributo use aspas e o mesmo escape; dentro de <script> use json_encode; em URL use urlencode ou rawurlencode.',
            `<?php
function e(mixed $v): string
{
    return htmlspecialchars((string) $v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
// no template:  <h1><?= e($titulo) ?></h1>
//               <script>const dados = <?= json_encode($dados, JSON_HEX_TAG | JSON_HEX_AMP) ?>;</script>`
          ),
          sl(
            'Um renderizador mínimo (executado)',
            'Um renderizador faz três coisas: isola as variáveis do template (uma função própria, para o template não enxergar variáveis do restante do programa), captura a saída com ob_start/ob_get_clean e devolve como texto. Os dados são entregues em um array (extract cria variáveis locais a partir dele; use EXTR_SKIP para não sobrescrever nada, e só com arrays que VOCÊ montou, nunca com $_GET ou $_POST). O resultado do template da lista entra no layout. Repare no escape automático dos dados com < e &.',
            `<?php
function renderizar(string $arquivo, array $dados): string
{
    return (function () use ($arquivo, $dados): string {
        extract($dados, EXTR_SKIP);
        ob_start();
        try {
            require $arquivo;
            return (string) ob_get_clean();
        } catch (Throwable $t) {
            ob_end_clean();
            throw $t;
        }
    })();
}`
          ),
          sl(
            'Layouts e parciais',
            'Um LAYOUT é o template-moldura (cabeçalho, menu, rodapé) com um lugar para o conteúdo da página; cada página renderiza o seu miolo e o entrega ao layout. Um PARCIAL é um pedaço reutilizável (um cartão de contato, um formulário) incluído em vários templates. Assim o menu existe em um arquivo só. No nosso renderizador, o layout recebe o miolo já renderizado em uma variável ($conteudo) e o imprime SEM escape, porque é HTML que nós mesmos geramos; todo dado de usuário já foi escapado dentro do miolo. Motores de template trazem isso pronto (herança de layout, blocos). Templates ficam fora da raiz pública, em templates/.',
            `<?php
// templates criados em um diretório temporário para o teste (lista.php e layout.php)
$miolo = renderizar("$dir/lista.php", [
    'titulo' => 'Contatos <novo>',
    'contatos' => [['nome' => 'Ana Teste'], ['nome' => '<b>Bruno</b> & Cia']],
]);
echo renderizar("$dir/layout.php", ['conteudo' => $miolo]), "\\n";
// saída real:
// <html><body>
// <h1>Contatos &lt;novo&gt;</h1>
// <ul>
//   <li>Ana Teste</li>
//   <li>&lt;b&gt;Bruno&lt;/b&gt; &amp; Cia</li>
// </ul><footer>agenda</footer>
// </body></html>`
          ),
          sl(
            'Twig, Blade e quando usar',
            'Dois motores muito usados: TWIG (do ecossistema Symfony) e BLADE (do Laravel). Ambos oferecem sintaxe curta ({{ variavel }}), escape automático, herança de layouts e blocos, laços e condicionais, compilam o template para PHP e o guardam em cache. Instalam-se com o Composer e não rodam neste ambiente (ilustrativo, não executado aqui). Para um projeto pequeno, templates PHP com e() bastam; para equipes e projetos médios, um motor reduz erros (escape por padrão) e padroniza. Em qualquer opção valem as mesmas regras: sem consulta ao banco no template, sem cálculo de regra de negócio, dados escapados na saída e templates fora da raiz pública.',
            `{# Twig (ilustrativo, não executado aqui): escape automático #}
<h1>{{ titulo }}</h1>
<ul>
{% for c in contatos %}
  <li>{{ c.nome }}</li>
{% endfor %}
</ul>`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que deve haver dentro de um template bem separado da lógica?', 'a', [
          'Laços, condicionais simples e eco de variáveis',
          'Consultas ao banco e validação das entradas do formulário',
          'Cálculos da regra de negócio e envio de e-mails',
          'Leitura de $_POST e gravação de arquivos de upload'
        ], 'Template apresenta dados prontos. Acesso a dados, regras, entrada e arquivos pertencem a outras camadas.'),
        mcq('q2', 'No template, qual forma imprime o nome do contato com segurança?', 'c', [
          '<?= $c[\'nome\'] ?>',
          '<?php echo $_GET[\'nome\']; ?>',
          '<?= e($c[\'nome\']) ?>',
          '<?= strip_tags($c[\'nome\']) ?>'
        ], 'e() aplica htmlspecialchars. Imprimir direto permite XSS, ecoar $_GET é pior ainda, e strip_tags não cobre aspas em atributos nem é o escape correto.'),
        mcq('q3', 'O que Twig e Blade fazem por padrão que ajuda a evitar XSS?', 'd', [
          'Validam o formato de e-mail dos campos do formulário que tiverem esse nome',
          'Removem as tags HTML dos dados quando elas são gravadas',
          'Gravam os dados do formulário já criptografados no banco',
          'Escapam as variáveis impressas, com marcador explícito para saída crua'
        ], 'Escape automático na saída com exceção explícita. Eles não validam entradas, não removem tags como regra e não cuidam de criptografia no banco.'),
        fill('q4', 'Complete a função que escapa os caracteres especiais de HTML no template.', `<h1><?= ___($titulo, ENT_QUOTES, 'UTF-8') ?></h1>`, ['htmlspecialchars'], 'htmlspecialchars converte <, >, & e aspas em entidades antes da impressão.'),
        mcq('q5', 'Para que servem ob_start() e ob_get_clean() no renderizador de templates?', 'a', [
          'Capturar a saída do template e devolvê-la como texto',
          'Acelerar a leitura de arquivos grandes do disco',
          'Impedir que o template acesse variáveis do programa',
          'Criptografar o HTML antes de enviar ao navegador'
        ], 'O buffer de saída guarda o que o template imprime e permite devolver como string. O isolamento de variáveis vem da função própria, e não há criptografia.'),
        mcq('q6', 'Em um layout, a variável $conteudo é impressa sem e(). Por que isso é aceitável?', 'b', [
          'Porque variáveis de nome $conteudo são escapadas automaticamente pelo PHP',
          'Ela é HTML gerado por nossos templates, que já escaparam cada dado',
          'Porque o layout roda depois do navegador, que remove scripts',
          'Porque HTML guardado dentro de uma variável não é interpretado como código'
        ], 'O miolo foi montado por nós, e o escape ocorreu em cada valor. O PHP não escapa por nome de variável, o navegador não remove scripts e HTML mal escapado pode, sim, causar XSS.'),
        mcq('q7', 'Qual cuidado é essencial ao usar extract() para criar as variáveis do template?', 'b', [
          'Usá-lo com $_POST para o template enxergar os campos do formulário diretamente',
          'Usá-lo só com arrays montados por você e com EXTR_SKIP',
          'Chamá-lo depois do require, para as variáveis aparecerem no próximo template',
          'Evitá-lo com arrays que tenham mais de três chaves'
        ], 'extract com entrada do usuário pode sobrescrever variáveis do programa (o problema do antigo register_globals). O momento da chamada e a quantidade de chaves não resolvem isso.'),
        fill('q8', 'Complete a sintaxe alternativa de laço usada em templates PHP.', `<?php foreach ($contatos as $c): ?>
  <li><?= e($c['nome']) ?></li>
<?php ___; ?>`, ['endforeach'], 'A sintaxe alternativa fecha o foreach com endforeach;, o que deixa o template mais legível.')
      ]
    },
    {
      id: 'phb-33-apis-rest-com-php-puro',
      title: 'APIs REST com PHP puro',
      goal: 'Construir um endpoint JSON com PHP puro: verbos, códigos de status, Content-Type, validação, erros padronizados, CORS em conceito e idempotência.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é uma API REST',
            'Uma API (interface de programação) HTTP permite que programas (um aplicativo móvel, um front-end em JavaScript, outro servidor) conversem com o seu back-end sem páginas HTML: a entrada e a saída são DADOS, quase sempre em JSON. O estilo REST organiza isso em RECURSOS identificados por URLs (substantivos no plural: /contatos, /contatos/42) e usa os VERBOS HTTP para a ação: GET lê, POST cria, PUT substitui, PATCH altera parcialmente, DELETE apaga. A resposta informa o resultado pelo CÓDIGO DE STATUS (e não só pelo texto): 200 OK, 201 Created (com cabeçalho Location apontando o novo recurso), 204 No Content (sucesso sem corpo, típico do DELETE), 400 requisição malformada, 401 não autenticado, 403 sem permissão, 404 não encontrado, 405 método não permitido, 415 tipo de mídia não suportado, 422 dados inválidos, 500 erro do servidor. Cada requisição é independente: a API não guarda "estado de conversa" no servidor (por isso se usa token em cada chamada, em vez de depender de páginas anteriores).'
          ),
          sl(
            'JSON na entrada e na saída',
            'Na SAÍDA: envie o cabeçalho Content-Type: application/json; charset=utf-8, defina o status com http_response_code(), e imprima json_encode($dados). Adicione X-Content-Type-Options: nosniff. Na ENTRADA: o corpo de um POST em JSON NÃO aparece em $_POST; leia com file_get_contents(\'php://input\') e decodifique com json_decode(..., true, profundidade, JSON_THROW_ON_ERROR), capturando JsonException para responder 400. Confira também o Content-Type da requisição (responda 415 se não for JSON). Cuidado: o JSON recebido pode ter qualquer formato (um número, um array, campos faltando); trate o resultado como entrada não confiável.',
            `<?php
function responder(int $status, array $dados, array $cabecalhos = []): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    foreach ($cabecalhos as $k => $v) { header("$k: $v"); }
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}
function erro(int $status, string $codigo, string $mensagem, array $extra = []): never
{
    responder($status, ['erro' => ['codigo' => $codigo, 'mensagem' => $mensagem] + $extra]);
}`
          ),
          sl(
            'Validação e erros padronizados',
            'Uma API previsível devolve os erros SEMPRE no mesmo formato, para o cliente conseguir tratar: por exemplo {"erro": {"codigo": "validacao", "mensagem": "Dados inválidos.", "campos": {...}}}. Para erros de validação use 422 e liste os campos com problema; para JSON quebrado, 400; para tipo errado de conteúdo, 415. Nunca devolva rastros de pilha, mensagens de banco ou caminhos do servidor: o detalhe vai para o log. No endpoint, valide tipo e tamanho de cada campo (lição de segurança básica) e grave com consulta preparada. O exemplo a seguir é o trecho de POST /contatos do servidor de teste.',
            `<?php
if ($metodo === 'POST') {
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
        erro(415, 'tipo_nao_suportado', 'Envie application/json.');\n    }
    try {
        $entrada = json_decode((string) file_get_contents('php://input'), true, 16, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        erro(400, 'json_invalido', 'O corpo nao e um JSON valido.');\n    }
    $problemas = [];
    $nome  = is_array($entrada) ? trim((string) ($entrada['nome'] ?? '')) : '';
    $email = is_array($entrada) ? (string) ($entrada['email'] ?? '') : '';
    if ($nome === '' || mb_strlen($nome) > 100) { $problemas['nome'] = 'obrigatorio, ate 100 caracteres'; }
    if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) { $problemas['email'] = 'e-mail invalido'; }
    if ($problemas) { erro(422, 'validacao', 'Dados invalidos.', ['campos' => $problemas]); }
    // ... gravar (consulta preparada) e responder 201 com Location
}`
          ),
          sl(
            'Testando de verdade (servidor embutido + cURL)',
            'Rodamos o servidor embutido do PHP em 127.0.0.1 (somente localhost) com esse endpoint e um cliente cURL em outro processo. O armazenamento era um arquivo temporário só para a demonstração (no mundo real, PDO). O DELETE responde 204 sem corpo; a segunda leitura do mesmo contato dá 404. Os ids e o conteúdo são fictícios. A saída abaixo foi resumida a status, tipo de conteúdo e corpo.',
            `# terminal 1: php -S 127.0.0.1:8765 api.php      (só localhost)
# terminal 2: cliente com curl_init (código omitido; ver lição seguinte)
# saída real (resumida):
POST /contatos {"nome":"Ana Teste","email":"ana@example.com"}
  -> 201 | Content-Type: application/json; charset=utf-8 | Location: /contatos/1
  corpo: {"dados":{"id":1,"nome":"Ana Teste","email":"ana@example.com"}}
POST /contatos {"nome":"","email":"xyz"}
  -> 422  {"erro":{"codigo":"validacao","mensagem":"Dados invalidos.","campos":{"nome":"obrigatorio, ate 100 caracteres","email":"e-mail invalido"}}}
POST /contatos {quebrado
  -> 400  {"erro":{"codigo":"json_invalido","mensagem":"O corpo nao e um JSON valido."}}
POST /contatos (Content-Type: application/x-www-form-urlencoded)
  -> 415  {"erro":{"codigo":"tipo_nao_suportado","mensagem":"Envie application\\/json."}}
GET /contatos/99      -> 404  {"erro":{"codigo":"nao_encontrado","mensagem":"Contato nao encontrado."}}
PUT /contatos         -> 405  {"erro":{"codigo":"metodo_nao_permitido","mensagem":"Metodo nao permitido."}}
DELETE /contatos/1    -> 204  (sem corpo)
GET /contatos/1       -> 404`
          ),
          sl(
            'CORS em conceito',
            'Por segurança, o navegador impede que o JavaScript de uma página em https://site-a.example leia respostas de uma API em https://api-b.example (política de mesma origem). Para permitir, o servidor da API envia o cabeçalho Access-Control-Allow-Origin com a ORIGEM autorizada. Em requisições "não simples" (por exemplo, JSON com cabeçalho Authorization ou métodos PUT/DELETE) o navegador faz antes uma consulta de PRÉ-VOO com o método OPTIONS, e a API deve responder com Access-Control-Allow-Methods e Access-Control-Allow-Headers. Boas práticas: liste as origens que você conhece e devolva só a que casou, em vez de liberar tudo com *; nunca combine origem curinga com cookies/credenciais; e lembre que CORS é uma proteção DO NAVEGADOR, não substitui autenticação: quem chama a API fora de um navegador ignora o CORS.',
            `<?php
// ilustrativo, não executado aqui
$permitidas = ['https://app.example'];
$origem = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origem, $permitidas, true)) {
    header('Access-Control-Allow-Origin: ' . $origem);
    header('Vary: Origin');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {      // pré-voo
    header('Access-Control-Allow-Methods: GET, POST, DELETE');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    http_response_code(204);
    exit;
}`
          ),
          sl(
            'Idempotência e autenticação em APIs',
            'GET, PUT e DELETE são IDEMPOTENTES por definição: repetir a chamada deixa o sistema no mesmo estado (apagar duas vezes o mesmo contato: o resultado final é o mesmo, mesmo que a segunda resposta seja 404). POST normalmente não é: repetir cria dois recursos. Quando o cliente pode repetir um POST por falha de rede (pagamento, pedido), aceite uma CHAVE DE IDEMPOTÊNCIA em um cabeçalho (Idempotency-Key) e a grave com unicidade (lição de transações). Autenticação em APIs costuma usar um token no cabeçalho Authorization: Bearer <TOKEN>, verificado a cada requisição; o token é segredo (nunca na URL, nunca em log) e deve poder expirar e ser revogado. Use HTTPS sempre, valide autorização por recurso e limite a taxa de requisições (rate limiting) para conter abuso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual verbo HTTP e qual status são os mais apropriados para criar um recurso com sucesso?', 'c', [
          'GET, respondendo 200 com os dados enviados na query string',
          'DELETE, respondendo 204 sem corpo e sem cabeçalhos',
          'POST, respondendo 201 com o cabeçalho Location',
          'PUT, respondendo 301 para a página da lista'
        ], 'Criação usa POST e 201 (com Location). GET não deve alterar estado, DELETE apaga e 301 é redirecionamento permanente.'),
        mcq('q2', 'Um POST chega com o corpo {"nome":"Ana"} em JSON. Onde o PHP puro disponibiliza esse corpo?', 'a', [
          'Em php://input, lido com file_get_contents',
          'No array $_POST, já decodificado como array associativo',
          'No array $_GET, sob a chave nome',
          'No array $_FILES, como se fosse um arquivo enviado'
        ], '$_POST só é preenchido para formulários tradicionais; o corpo JSON precisa ser lido de php://input. $_GET e $_FILES são para outras partes do pedido.'),
        mcq('q3', 'O corpo da requisição não é um JSON válido. Qual resposta é adequada?', 'a', [
          '400, com mensagem padronizada de JSON inválido',
          '500, porque o servidor falhou ao processar o texto',
          '200, devolvendo um objeto vazio para o cliente tentar de novo',
          '404, porque o recurso não foi encontrado'
        ], '400 aponta erro do cliente na formulação do pedido. 500 seria falha do servidor, 200 esconderia o erro e 404 trata de recurso inexistente.'),
        fill('q4', 'Complete o cabeçalho que informa que o corpo da resposta é JSON.', `header('___: application/json; charset=utf-8');`, ['Content-Type'], 'Content-Type informa o formato do corpo da resposta ao cliente.'),
        mcq('q5', 'Os dados do POST passam pelo JSON, mas o e-mail enviado não tem formato válido. Qual resposta?', 'b', [
          '201, gravando o contato e avisando por e-mail depois',
          '422, listando os campos inválidos',
          '415, porque o formato do conteúdo é diferente do esperado',
          '401, porque o usuário não provou quem é'
        ], '422 indica que o conteúdo é compreensível, mas inválido. 415 é para tipo de mídia, 401 para falta de autenticação e 201 só deve vir após uma criação válida.'),
        mcq('q6', 'Uma página em https://app.example chama sua API em outro domínio e o navegador bloqueia a resposta. O que a API deve fazer?', 'd', [
          'Enviar Access-Control-Allow-Origin: * junto com cookies de sessão para qualquer site',
          'Desligar o HTTPS da API para o navegador não bloquear',
          'Responder 200 nos métodos, inclusive OPTIONS, com corpo vazio',
          'Enviar Access-Control-Allow-Origin com a origem autorizada'
        ], 'CORS se resolve com o cabeçalho da origem autorizada. Curinga com credenciais é perigoso e inválido; desligar HTTPS enfraquece a segurança e responder 200 não define as permissões.'),
        mcq('q7', 'O cliente repete um POST de pagamento por causa de timeout. Como evitar cobrar duas vezes?', 'c', [
          'Trocar o POST por GET para a repetição ser segura',
          'Responder 200 para qualquer repetição, sem consultar o banco',
          'Aceitar uma chave de idempotência e recusar a repetição',
          'Confiar que o navegador não envia a mesma requisição duas vezes'
        ], 'A chave única torna a repetição detectável. GET não deve alterar estado, e ignorar o problema ou supor que não ocorre não protege nada.'),
        fill('q8', 'Complete o código de status de sucesso sem corpo, típico de uma exclusão.', `http_response_code(___);   // DELETE concluído, sem corpo`, ['204'], '204 No Content indica sucesso sem corpo na resposta.')
      ]
    },
    {
      id: 'phb-34-consumindo-apis-com-curl-e-streams',
      title: 'Consumindo APIs com cURL e streams',
      goal: 'Chamar APIs externas com cURL e file_get_contents com timeouts, tratando erros de rede e de HTTP e sem desligar a verificação TLS, com noções de SSRF.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Seu PHP como cliente HTTP',
            'Seu servidor também faz requisições: consultar uma API de CEP, enviar uma mensagem a um serviço, buscar dados de outro sistema. O PHP oferece duas formas nativas. A extensão cURL (curl_init, curl_setopt_array, curl_exec) é completa e a mais usada. As STREAMS (file_get_contents com um CONTEXTO criado por stream_context_create) são mais curtas e servem para casos simples. Bibliotecas como Guzzle (instalada com o Composer) ou o cliente HTTP do Symfony simplificam, mas por baixo fazem o mesmo. Duas ideias valem para qualquer uma: TODA chamada de rede precisa de TIMEOUT e TODO resultado precisa de tratamento de erro, pois a rede falha, o outro lado demora e a resposta pode vir quebrada.'
          ),
          sl(
            'cURL com timeouts e TLS',
            'Opções que fazem diferença: CURLOPT_RETURNTRANSFER (devolve o corpo em vez de imprimir), CURLOPT_CONNECTTIMEOUT (quanto esperar para conectar) e CURLOPT_TIMEOUT (tempo total). Sem timeout, uma API lenta prende o seu processo PHP e, com muitas requisições, esgota o servidor. A VERIFICAÇÃO TLS (CURLOPT_SSL_VERIFYPEER e CURLOPT_SSL_VERIFYHOST) confere o certificado do servidor: já vem ligada, e você NÃO deve desligá-la nem "só para testar" (os exemplos de internet com VERIFYPEER = false deixam sua aplicação aberta a interceptação). Se aparecer erro de certificado, o correto é configurar o pacote de autoridades certificadoras (CURLOPT_CAINFO) ou corrigir o certificado do servidor. CURLOPT_FOLLOWLOCATION controla se redirecionamentos são seguidos: deixe desligado, a menos que precise.',
            `<?php
function getJson(string $url, int $timeout = 3): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 2,
        CURLOPT_TIMEOUT        => $timeout,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_SSL_VERIFYPEER => true,   // padrão: nunca desligar
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER     => ['Accept: application/json'],
    ]);
    $corpo = curl_exec($ch);
    if ($corpo === false) {                // erro de REDE (timeout, DNS, TLS...)
        $msg = curl_error($ch);
        $cod = curl_errno($ch);
        curl_close($ch);
        throw new RuntimeException("falha de rede (curl $cod): $msg");\n    }
    $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    return [$status, json_decode((string) $corpo, true)];
}`
          ),
          sl(
            'Erro de rede x erro HTTP (executado)',
            'Dois tipos diferentes de falha: erro de REDE (a conversa nem aconteceu: curl_exec devolve false e curl_error explica) e erro de HTTP (a conversa aconteceu e o servidor respondeu 404 ou 500: curl_exec devolve o corpo normalmente e o erro está no STATUS). Tratar só o primeiro deixa passar respostas de erro como se fossem dados bons. Rodamos a função acima contra um servidor local embutido em 127.0.0.1 (somente a própria máquina), com rotas de teste que retornam 200, 500, 302 e uma resposta lenta (3 s). O timeout de 1 s foi tratado como erro de rede.',
            `<?php
[$s, $d] = getJson("$base/contatos");
echo "GET /contatos -> $s ", json_encode($d), "\\n";
[$s, $d] = getJson("$base/falha");
echo "GET /falha -> $s ", json_encode($d), "\\n";
[$s] = getJson("$base/redireciona");
echo "GET /redireciona -> $s (nao seguimos o redirecionamento)\\n";
try { getJson("$base/lento", 1); } catch (RuntimeException $e) { echo "timeout tratado: ", $e->getMessage(), "\\n"; }
// saída real:
// GET /contatos -> 200 {"dados":[]}
// GET /falha -> 500 {"erro":{"codigo":"erro_interno","mensagem":"Algo deu errado. Tente novamente."}}
// GET /redireciona -> 302 (nao seguimos o redirecionamento)
// timeout tratado: falha de rede (curl 28): Operation timed out after 1000 milliseconds with 0 bytes received
// (a mensagem exata do curl varia entre versões e sistemas)`
          ),
          sl(
            'file_get_contents com contexto',
            'Para casos simples, file_get_contents($url, false, $contexto) funciona. O contexto (stream_context_create) define método, cabeçalhos e timeout. Por padrão, uma resposta 4xx/5xx faz a função devolver false com um aviso; a opção ignore_errors => true devolve o corpo mesmo em erro. Depois da chamada, a variável especial $http_response_header traz as linhas de cabeçalho, e a primeira contém o status. Requer allow_url_fopen ligado no php.ini. Mesmos cuidados: timeout, verificação TLS ativa (padrão) e tratamento de falhas. Para algo além de uma chamada simples (corpo JSON, autenticação, tentativas), cURL é mais conveniente.',
            `<?php
$ctx = stream_context_create(['http' => [
    'method'        => 'GET',
    'timeout'       => 3,
    'ignore_errors' => true,            // devolve o corpo mesmo em 4xx/5xx
    'header'        => "Accept: application/json\\r\\n",
]]);
$corpo = file_get_contents("$base/contatos/99", false, $ctx);
preg_match('#HTTP/\\S+ (\\d{3})#', $http_response_header[0], $m);
echo "file_get_contents -> status ", $m[1], " corpo ", $corpo, "\\n";
// saída real:
// file_get_contents -> status 404 corpo {"erro":{"codigo":"nao_encontrado","mensagem":"Contato nao encontrado."}}`
          ),
          sl(
            'SSRF em visão geral',
            'SSRF (Server-Side Request Forgery) é a falha em que a pessoa faz o SEU servidor chamar um endereço que ela escolheu. Se a aplicação tem uma função "importar imagem por URL" e usa a URL recebida sem cuidado, alguém pode apontá-la para serviços internos que só o servidor alcança (painéis, bancos, o serviço de metadados do provedor de nuvem) e ler o que não devia. Defesas: (1) sempre que possível, nada de URL arbitrária do usuário; (2) lista de permissão de hosts e esquemas (só https, só domínios conhecidos); (3) resolver o nome e recusar endereços internos/privados; (4) não seguir redirecionamentos às cegas (um host permitido pode redirecionar para um interno); (5) timeouts e limite de tamanho da resposta; (6) rede do servidor com saída restrita. Aprofunde no curso de Segurança Web (OWASP). Também: nunca registre tokens de API nos logs de chamadas e nunca coloque segredos na URL.',
            `<?php
// ilustrativo: lista de permissão de destinos
function urlPermitida(string $url): bool
{
    $p = parse_url($url);
    return ($p['scheme'] ?? '') === 'https'
        && in_array($p['host'] ?? '', ['api.exemplo-parceiro.example'], true);
}`
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que toda chamada de rede feita pelo PHP deve ter timeout?', 'c', [
          'Porque o PHP encerra sozinho as chamadas demoradas após um segundo',
          'Porque o cURL não funciona sem um valor de timeout definido',
          'Um serviço lento prende o processo PHP e esgota o servidor',
          'Porque o timeout criptografa a conexão com o servidor remoto'
        ], 'O timeout limita a espera e protege seus recursos. O PHP não encerra chamadas em 1 s, o cURL funciona sem timeout (o que é o perigo) e timeout não tem a ver com criptografia.'),
        mcq('q2', 'O cURL devolve o corpo normalmente, e o status é 500. O que isso significa?', 'b', [
          'Houve uma falha de rede, e curl_exec devolveu false',
          'A conversa aconteceu e o erro está no status HTTP',
          'O timeout foi atingido durante a conexão',
          'O certificado TLS do servidor não passou na verificação'
        ], 'Erro HTTP é diferente de erro de rede: curl_exec só devolve false quando a conversa falha. Timeout e erro de certificado produziriam false com curl_error preenchido.'),
        mcq('q3', 'Ao chamar uma API HTTPS, aparece um erro de certificado. Qual a atitude correta?', 'd', [
          'Definir CURLOPT_SSL_VERIFYPEER como false e seguir em frente',
          'Trocar https por http na URL para evitar o erro',
          'Capturar a exceção e ignorar a falha para o usuário não ver erro',
          'Corrigir a causa (pacote de CAs ou certificado), mantendo o TLS ativo'
        ], 'Desligar a verificação ou usar http abre a porta para interceptação. O erro deve ser resolvido na origem, não escondido.'),
        fill('q4', 'Complete a opção do cURL que devolve o corpo como texto em vez de imprimi-lo.', `curl_setopt($ch, ___, true);`, ['CURLOPT_RETURNTRANSFER'], 'CURLOPT_RETURNTRANSFER faz curl_exec devolver o corpo da resposta como string.'),
        mcq('q5', 'Em file_get_contents com contexto, o que faz a opção ignore_errors?', 'b', [
          'Ignora erros de certificado TLS, aceitando qualquer servidor',
          'Devolve o corpo mesmo em respostas 4xx ou 5xx',
          'Desliga o registro de erros do PHP durante a chamada',
          'Repete a requisição automaticamente até receber status 200'
        ], 'Com ignore_errors o PHP devolve o corpo de respostas de erro. Não relaxa o TLS, não mexe nos logs e não repete requisições.'),
        mcq('q6', 'Uma função recebe uma URL digitada pelo usuário e a busca no servidor. Qual risco é o mais característico?', 'b', [
          'XSS armazenado: a URL é gravada sem escape no banco de dados',
          'SSRF: o servidor pode ser levado a acessar serviços internos',
          'CSRF: a URL força o navegador de outra pessoa a enviar um formulário',
          'Fixação de sessão: a URL define o id de sessão da vítima'
        ], 'Quando o servidor faz a requisição a um destino escolhido pelo usuário, o risco é SSRF. Os outros nomes descrevem falhas diferentes.'),
        mcq('q7', 'Qual medida reduz o SSRF em um recurso de importar arquivo por URL?', 'c', [
          'Aceitar qualquer host que termine em .com',
          'Remover do texto da URL as barras e os dois-pontos',
          'Aceitar só hosts de uma lista de permissão e não seguir redirecionamentos às cegas',
          'Mostrar ao usuário o conteúdo exato da resposta para ele conferir'
        ], 'A lista de permissão restringe os destinos, e redirecionamentos podem levar a hosts internos. Verificar o sufixo, limpar caracteres ou exibir a resposta não protege.'),
        fill('q8', 'Complete a função que cria o contexto de stream para file_get_contents.', `$ctx = ___(['http' => ['timeout' => 3]]);
$corpo = file_get_contents($url, false, $ctx);`, ['stream_context_create'], 'stream_context_create define opções como método, cabeçalhos e timeout para a chamada.')
      ]
    },
    {
      id: 'phb-35-qualidade-composer-scripts-e-ferramentas',
      title: 'Qualidade: Composer scripts e ferramentas',
      goal: 'Conhecer as ferramentas que mantêm a qualidade do código PHP: análise estática, padrão de estilo, scripts do Composer, editorconfig e git hooks.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é qualidade de código e por que automatizar',
            'Qualidade de código não é gosto: é código que outras pessoas (e você, daqui a seis meses) entendem, testam e alteram sem medo. Muita coisa pode ser verificada por máquina, e verificar por máquina vale mais do que combinar de boca: não cansa, não discute, roda em toda alteração. Três famílias de ferramentas: (1) PADRÃO DE ESTILO (indentação, nomes, chaves) — PHP_CodeSniffer verifica, PHP-CS-Fixer e o phpcbf corrigem; o padrão comunitário é o PSR-12; (2) ANÁLISE ESTÁTICA (achar bugs sem executar: tipo errado, variável inexistente, método que não existe, null não tratado) — PHPStan e Psalm; (3) TESTES (próxima lição) — PHPUnit e Pest. Todas se instalam como dependências de desenvolvimento no Composer (composer require --dev ...). Nesta lição, os comandos dessas ferramentas são ilustrativos (não executados aqui; precisam do Composer).'
          ),
          sl(
            'Verificação de sintaxe e tipos estritos (executado)',
            'A ferramenta mais simples já vem com o PHP: php -l arquivo.php (lint) confere se o arquivo tem erro de sintaxe SEM executá-lo. Útil em hooks e na integração contínua. Outra proteção embutida: declare(strict_types=1) no topo do arquivo faz o PHP recusar tipos errados em chamadas de função (passar "5" onde se espera int vira TypeError em vez de ser convertido em silêncio). Testamos os dois na hora, com php 8.2.',
            `$ php -l ok.php
No syntax errors detected in ok.php

$ php -l ruim.php        # faltou o ; na linha 2
PHP Parse error:  syntax error, unexpected variable "$x", expecting "," or ";" in ruim.php on line 3
Errors parsing ruim.php
(a mensagem aparece duas vezes quando display_errors e o log de erros estão ligados)

<?php
declare(strict_types=1);
function f(int $x) { return $x; }
try { echo f("5"); } catch (TypeError $e) { echo "TypeError\\n"; }
// saída real: TypeError`
          ),
          sl(
            'PHPStan e Psalm: análise estática',
            'Um ANALISADOR ESTÁTICO lê o código sem rodá-lo e aponta defeitos prováveis: chamar método que não existe, retornar o tipo errado, usar uma variável que pode ser null, comparação que nunca é verdadeira. PHPStan e Psalm têm NÍVEIS de rigor (do mais permissivo ao mais estrito): comece em um nível baixo, zere os erros e vá subindo. Eles dependem de tipos: quanto mais você declara (parâmetros, retornos, propriedades), mais eles descobrem, e em arrays é comum usar comentários de tipo (@param list<string> $nomes). Ficam em um arquivo de configuração (phpstan.neon, psalm.xml). Um erro típico apontado: "Cannot call method format() on DateTimeImmutable|null". Em projetos novos, ative desde o início; em projetos antigos, use um "baseline" para ignorar o passado e impedir erros novos.',
            `# ilustrativo, não executado aqui
composer require --dev phpstan/phpstan
vendor/bin/phpstan analyse src --level=5

# phpstan.neon
parameters:
    level: 5
    paths: [src]`
          ),
          sl(
            'PSR-12, PHP_CodeSniffer e PHP-CS-Fixer',
            'PSR são recomendações de padronização da comunidade PHP-FIG: PSR-1 e PSR-12 (estilo de código: 4 espaços, chaves de classes em linha própria, um comando por linha, nomes de classe em PascalCase, métodos em camelCase), PSR-4 (autoload, lição de Composer). PHP_CodeSniffer (phpcs) APONTA violações do padrão e phpcbf corrige as que pode; PHP-CS-Fixer APLICA o estilo, com um arquivo de regras (.php-cs-fixer.dist.php). Resultado: ninguém discute espaços em revisão de código. Combine com um arquivo .editorconfig na raiz (reconhecido por editores): define indentação, fim de linha (LF) e codificação UTF-8, para todos na equipe terem o mesmo comportamento no editor.',
            `# ilustrativo, não executado aqui
composer require --dev squizlabs/php_codesniffer
vendor/bin/phpcs --standard=PSR12 src/
vendor/bin/phpcbf --standard=PSR12 src/      # corrige o que for possível

# .editorconfig
root = true
[*.php]
indent_style = space
indent_size = 4
end_of_line = lf
charset = utf-8
insert_final_newline = true`
          ),
          sl(
            'Scripts do Composer e git hooks',
            'O composer.json aceita uma seção "scripts": apelidos para comandos, executados com composer nome. Isso padroniza para a equipe: composer test, composer lint, composer analyse, e um composer qa que roda tudo em sequência. Os mesmos comandos rodam no computador de cada pessoa e na integração contínua (CI, o servidor que verifica cada alteração enviada ao repositório). Um GIT HOOK é um script que o git roda em eventos: o hook pre-commit roda antes de cada commit e pode impedi-lo se os testes ou o lint falharem. Hooks ficam na pasta .git/hooks (que não é versionada), então equipes costumam usar uma ferramenta que os instala (por exemplo, um pacote de dev no Composer) ou apenas confiar na CI como barreira obrigatória. Hooks locais ajudam, mas podem ser pulados; a CI é a verificação que vale.',
            `// composer.json (ilustrativo, não executado aqui)
{
    "scripts": {
        "lint": "phpcs --standard=PSR12 src/ tests/",
        "analyse": "phpstan analyse src --level=5",
        "test": "phpunit",
        "qa": ["@lint", "@analyse", "@test"]\n    }
}
// uso: composer qa

# .git/hooks/pre-commit (ilustrativo)
#!/bin/sh
composer lint || exit 1`
          )
        ]
      },
      questions: [
        mcq('q1', 'O que faz uma ferramenta de análise estática como o PHPStan?', 'c', [
          'Executa a aplicação com dados aleatórios para procurar falhas em produção',
          'Reformata automaticamente o código seguindo o PSR-12',
          'Lê o código sem executá-lo e aponta defeitos prováveis',
          'Mede quantas requisições por segundo o servidor consegue atender'
        ], 'A análise estática examina o código sem rodá-lo. Reformatar é papel do PHP-CS-Fixer/phpcbf e medir desempenho é outro tipo de ferramenta.'),
        mcq('q2', 'Qual comando do próprio PHP confere a sintaxe de um arquivo sem executá-lo?', 'a', [
          'php -l arquivo.php',
          'php -v arquivo.php',
          'php -r arquivo.php',
          'php -S arquivo.php'
        ], '-l (lint) verifica a sintaxe. -v mostra a versão, -r executa código na linha de comando e -S inicia o servidor embutido.'),
        mcq('q3', 'Qual é a principal vantagem de usar PHP-CS-Fixer ou phpcs no projeto?', 'c', [
          'Impedir que qualquer falha de segurança chegue à produção',
          'Acelerar a execução dos scripts PHP em até duas vezes',
          'Padronizar o estilo e evitar discussões sobre formatação',
          'Substituir a necessidade de escrever testes'
        ], 'Ferramentas de estilo padronizam o código. Elas não garantem segurança, não aceleram a execução e não substituem os testes.'),
        fill('q4', 'Complete o padrão de estilo recomendado pela comunidade PHP (PSR).', `vendor/bin/phpcs --standard=PSR___ src/`, ['12'], 'PSR-12 é o padrão de estilo de código ampliado a partir do PSR-1, adotado pela comunidade PHP.'),
        mcq('q5', 'Qual é o papel da seção "scripts" do composer.json?', 'c', [
          'Executar os scripts automaticamente a cada requisição ao servidor',
          'Armazenar as senhas usadas pelas ferramentas de qualidade',
          'Criar apelidos para comandos (como composer test) usados por equipe e CI',
          'Listar os arquivos que o navegador deve baixar'
        ], 'Os scripts do Composer padronizam comandos de desenvolvimento. Não rodam por requisição, não guardam segredos e não têm relação com o navegador.'),
        mcq('q6', 'O que impede um commit se os testes falham, quando configurado?', 'a', [
          'Um git hook pre-commit que roda os testes e termina com erro',
          'O arquivo .editorconfig, que lê o resultado dos testes',
          'O autoload do Composer, que bloqueia classes com erro',
          'O servidor embutido do PHP, que recusa arquivos com falha'
        ], 'O hook pre-commit roda antes do commit e pode cancelá-lo. O editorconfig só define estilo de editor, e o autoload e o servidor embutido não controlam o git.'),
        mcq('q7', 'Por que a integração contínua (CI) é uma barreira mais confiável do que um hook local?', 'c', [
          'Porque a CI torna o código mais rápido que os hooks locais',
          'Porque hooks locais não conseguem rodar comandos do PHP',
          'Porque roda em ambiente padronizado e não pode ser pulada por quem comita',
          'Porque a CI dispensa a configuração de qualquer ferramenta'
        ], 'Hooks locais podem ser ignorados e variam por máquina; a CI verifica sempre. Velocidade não é o ponto, hooks rodam PHP sem problema e a CI precisa configurar as ferramentas.'),
        fill('q8', 'Complete o recurso do PHP que faz o interpretador recusar tipos errados em chamadas de função.', `<?php
declare(___=1);`, ['strict_types'], 'declare(strict_types=1) ativa a tipagem estrita no arquivo: tipos escalares errados lançam TypeError.')
      ]
    },
    {
      id: 'phb-36-testes-com-phpunit',
      title: 'Testes com PHPUnit',
      goal: 'Entender por que e o que testar, o padrão Arrange-Act-Assert, o PHPUnit por nome e a mesma ideia com asserções manuais executáveis.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que testar',
            'Um TESTE AUTOMATIZADO é um código que executa outro código com entradas conhecidas e confere se o resultado é o esperado. Sem testes, toda mudança vira aposta: você altera uma validação e só descobre que quebrou o cadastro quando um usuário reclama. Com testes, você muda, roda a suíte em segundos e sabe. Eles também documentam o comportamento esperado e dão coragem para refatorar. Os principais tipos: teste UNITÁRIO (uma função ou classe isolada, rápido), teste de INTEGRAÇÃO (várias partes juntas, como o serviço com o banco) e teste de PONTA A PONTA (o sistema inteiro, por exemplo simulando um navegador, mais lento). A maioria dos testes deve ser unitária, com poucos de integração e menos ainda de ponta a ponta.'
          ),
          sl(
            'PHPUnit e Pest (ilustrativo)',
            'PHPUnit é a ferramenta de testes mais usada em PHP; Pest é outra, com sintaxe mais enxuta, construída sobre ela. Instala-se com o Composer como dependência de desenvolvimento e roda com vendor/bin/phpunit. Cada teste é um método de uma classe que herda de TestCase, e as ASSERÇÕES (assertSame, assertTrue, assertCount, expectException) comparam esperado e obtido. assertSame compara valor E tipo (===), preferível a assertEquals, que compara de forma frouxa. Neste ambiente não há Composer, então o código abaixo é ilustrativo, não executado aqui; no slide seguinte a mesma ideia roda com asserções que nós mesmos escrevemos.',
            `<?php
// ilustrativo, não executado aqui (precisa do PHPUnit via Composer)
use PHPUnit\\Framework\\TestCase;

final class ValidarEmailTest extends TestCase
{
    public function testAceitaEmailValido(): void\n    {
        $this->assertTrue(validarEmail('usuario@example.com'));\n    }

    public function testRecusaTextoSemArroba(): void\n    {
        $this->assertFalse(validarEmail('sem-arroba'));\n    }
}`
          ),
          sl(
            'A mesma ideia, executável',
            'Para ver o mecanismo, escrevemos duas funções de asserção e um relatório simples. O padrão de cada teste é AAA: ARRANGE (preparar os dados), ACT (executar o que está sendo testado) e ASSERT (conferir o resultado). Mantenha um comportamento por teste e nomes que descrevem o caso. Teste também os LIMITES e os caminhos de erro (vazio, formato inválido, valor máximo), onde os bugs moram, e exceções esperadas. Executamos com php 8.2 e incluímos um teste que falha de propósito, para você ver como um relatório de falha ajuda: ele diz o que era esperado e o que veio.',
            `<?php
declare(strict_types=1);
function validarEmail(string $email): bool
{
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}
function afirmar(bool $condicao, string $nome): void
{
    echo ($condicao ? 'OK     ' : 'FALHOU ') . $nome . "\\n";
}
function afirmarIgual(mixed $esperado, mixed $obtido, string $nome): void
{
    $ok = $esperado === $obtido;
    echo ($ok ? 'OK     ' : 'FALHOU ') . $nome;
    if (!$ok) { echo ' (esperado ' . var_export($esperado, true) . ', obtido ' . var_export($obtido, true) . ')'; }
    echo "\\n";
}
afirmar(validarEmail('usuario@example.com'), 'aceita e-mail valido');
afirmar(!validarEmail('sem-arroba'), 'recusa texto sem arroba');
afirmar(!validarEmail(''), 'recusa vazio');
try {
    json_decode('{quebrado', false, 512, JSON_THROW_ON_ERROR);
    afirmar(false, 'deveria lancar JsonException');
} catch (JsonException) {
    afirmar(true, 'lanca JsonException para JSON invalido');
}
afirmarIgual(4, 2 + 3, 'soma errada de proposito');
// saída real:
// OK     aceita e-mail valido
// OK     recusa texto sem arroba
// OK     recusa vazio
// OK     lanca JsonException para JSON invalido
// FALHOU soma errada de proposito (esperado 4, obtido 5)`
          ),
          sl(
            'Data providers: mesmos passos, vários casos',
            'Quando o mesmo teste deve valer para muitos valores, repetir o método dá trabalho. Um DATA PROVIDER (provedor de dados) é um método que devolve uma lista de casos (entrada e resultado esperado), e o PHPUnit executa o teste uma vez para cada caso, com a anotação ou atributo #[DataProvider]. No código executável, o equivalente é um array percorrido por foreach, como abaixo. Casos bons para a lista: valor típico, valor vazio, valor no limite, valor inválido de cada tipo. Cada caso deve ter um rótulo legível para o relatório indicar qual falhou.',
            `<?php
$casos = [
    'a@b.co'          => true,
    '@example.com'    => false,
    'x y@example.com' => false,
];
foreach ($casos as $entrada => $esperado) {
    afirmarIgual($esperado, validarEmail($entrada), "validarEmail('$entrada')");
}
// saída real:
// OK     validarEmail('a@b.co')
// OK     validarEmail('@example.com')
// OK     validarEmail('x y@example.com')`
          ),
          sl(
            'O que testar e o que não testar',
            'Teste o que tem LÓGICA e o que seria caro quebrar: regras de negócio (cálculos, validações, permissões), transformações de dados, limites e erros. Não vale a pena testar código trivial (getters e setters sem regra), nem o funcionamento do PHP, do PDO ou do framework (eles têm os próprios testes). Testes devem ser INDEPENDENTES (um não depende do outro nem da ordem), REPETÍVEIS (mesmo resultado sempre: nada de depender da hora atual ou de números aleatórios sem controle) e RÁPIDOS. Para testar código com banco, use um banco temporário (SQLite em memória, como nas lições de PDO), criado do zero em cada teste. Para código que chama serviços externos, substitua a chamada por um objeto falso (um "mock" ou "fake"), nunca chame a internet no teste. Testes de segurança também valem: confirme que um usuário comum recebe 403 em uma área admin, que um token CSRF ausente é recusado e que a saída vem escapada.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é o principal benefício de ter uma suíte de testes automatizados?', 'a', [
          'Detectar rápido quando uma mudança quebra algo que funcionava',
          'Garantir que o programa não terá erros em produção, inclusive nos casos que ninguém testou',
          'Dispensar a revisão de código feita por outras pessoas da equipe',
          'Fazer o código PHP executar mais rápido nas requisições dos usuários'
        ], 'Testes dão feedback rápido sobre regressões. Eles não provam ausência de erros, não substituem revisão e não aceleram a execução.'),
        mcq('q2', 'Em um teste no padrão AAA, o que acontece na etapa Act?', 'b', [
          'Preparam-se os dados e objetos necessários',
          'Executa-se o código que está sendo testado',
          'Confere-se o resultado com o valor esperado',
          'Apaga-se o banco de dados de testes'
        ], 'Arrange prepara, Act executa e Assert confere. Limpar o banco é outra tarefa de preparação/finalização.'),
        mcq('q3', 'Qual método do PHPUnit compara valor e tipo usando ===, sendo preferível ao mais frouxo assertEquals?', 'c', [
          'assertTrue',
          'assertCount',
          'assertSame',
          'assertNotNull'
        ], 'assertSame usa comparação idêntica. assertTrue confere um booleano, assertCount a quantidade de itens e assertNotNull só exclui null.'),
        fill('q4', 'Complete a sigla do padrão de organização de um teste (preparar, executar, conferir).', `Padrão ___: Arrange, Act, Assert`, ['AAA'], 'AAA resume Arrange, Act, Assert: preparar, agir e verificar.'),
        mcq('q5', 'Para testar o serviço que grava contatos no banco, qual abordagem é adequada?', 'd', [
          'Usar o banco de produção, pois os dados são os mais realistas',
          'Compartilhar um único banco entre os testes, fixando a ordem para um preparar os dados do outro',
          'Evitar testar, porque código com banco não pode ser verificado automaticamente',
          'Usar um banco temporário, como SQLite em memória, criado do zero em cada teste'
        ], 'Banco temporário isolado dá testes repetíveis e seguros. Produção nunca deve ser tocada, e dependência de ordem torna os testes frágeis.'),
        mcq('q6', 'Qual teste tem melhor custo-benefício?', 'd', [
          'O método getNome(), que devolve a propriedade nome da classe sem nenhuma regra',
          'Se o PDO consegue abrir uma conexão com SQLite',
          'Se o echo imprime a string na tela',
          'Os limites da validação de e-mail: vazio, sem arroba e inválido'
        ], 'Regras de validação e limites concentram bugs. Getters triviais e comportamento do PDO/PHP já são cobertos por outros testes.'),
        mcq('q7', 'Um serviço envia e-mails por uma API externa. Como testar sem enviar mensagens reais?', 'b', [
          'Chamar a API real com e-mails fictícios a cada execução',
          'Trocar o cliente da API por um objeto falso nos testes',
          'Comentar o código de envio durante os testes',
          'Aumentar o timeout da chamada até a API responder'
        ], 'Um objeto falso isola o teste da rede e torna o resultado previsível. Chamar a API real é lento e arriscado, e comentar código deixa de testar o que importa.'),
        fill('q8', 'Complete a asserção que confere se o valor é verdadeiro.', `$this->___(validarEmail('usuario@example.com'));`, ['assertTrue'], 'assertTrue confere que a expressão é true; assertFalse confere false.')
      ]
    },
    {
      id: 'phb-37-depuracao-e-logs',
      title: 'Depuração e logs',
      goal: 'Depurar com var_dump/print_r/error_log, entender Xdebug e níveis de log, e saber o que NÃO deve ser registrado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Inspecionando valores',
            'Quando o resultado não é o esperado, a primeira ferramenta é olhar o valor. var_dump($x) mostra tipo e valor (útil para distinguir 1, "1" e true). print_r($x) mostra arrays e objetos de forma legível; com o segundo argumento true devolve o texto em vez de imprimir. var_export($x) mostra o valor como código PHP válido. Cuidados: em páginas web, a saída vai para o navegador, o que em produção seria vazar dados; por isso depure em ambiente de desenvolvimento ou escreva no log. Remova esses comandos antes de publicar (a análise estática e a revisão ajudam a achá-los). Nunca despeje $_SESSION, $_POST ou variáveis com senhas e tokens nem mesmo em desenvolvimento compartilhado.',
            `<?php
$dados = ['id' => 7, 'tags' => ['a', 'b']];
echo "print_r:\\n", print_r($dados, true);
echo "var_export: ", var_export($dados, true), "\\n";
var_dump(1 === 1.0);
// saída real:
// print_r:
// Array ( [id] => 7 [tags] => Array ( [0] => a [1] => b ) )   (reformatado)
// var_export: array ( 'id' => 7, 'tags' => array ( 0 => 'a', 1 => 'b', ), )   (reformatado)
// bool(false)`
          ),
          sl(
            'error_log e a configuração de erros',
            'Em vez de imprimir, registre. error_log($mensagem) grava no destino configurado em error_log do php.ini (um arquivo, ou o log do servidor web). Três configurações centrais: display_errors (mostrar erros na saída: ligado em desenvolvimento, DESLIGADO em produção), log_errors (gravar erros no log: ligado sempre) e error_reporting (quais tipos de erro: em desenvolvimento, todos). Em produção a mensagem de erro na tela revela caminhos, nomes de tabelas e trechos de código. O arquivo de log fica fora da raiz pública e com permissão restrita. Na linha de comando, você pode mudar em tempo de execução com ini_set, como no teste abaixo.',
            `<?php
$arquivo = tempnam(sys_get_temp_dir(), 'log');
ini_set('log_errors', '1');
ini_set('error_log', $arquivo);

function registrar(string $nivel, string $mensagem, array $contexto = []): void
{
    // nunca registrar senha, token ou dados pessoais: só ids e fatos técnicos
    error_log(sprintf('[%s] %s %s', strtoupper($nivel), $mensagem, json_encode($contexto, JSON_UNESCAPED_UNICODE)));
}
registrar('info', 'login ok', ['usuario_id' => 7]);
registrar('warning', 'tentativa de login falhou', ['usuario_id' => 7, 'tentativa' => 3]);
registrar('error', 'falha ao salvar contato', ['contato_id' => 12, 'causa' => 'PDOException']);
// conteúdo real do arquivo (cada linha tem antes um carimbo de data e hora, omitido aqui):
// [INFO] login ok {"usuario_id":7}
// [WARNING] tentativa de login falhou {"usuario_id":7,"tentativa":3}
// [ERROR] falha ao salvar contato {"contato_id":12,"causa":"PDOException"}`
          ),
          sl(
            'Níveis de log e Monolog',
            'Nem toda mensagem tem a mesma gravidade. Os NÍVEIS de log, padronizados pela PSR-3, vão do mais verboso ao mais grave: debug (detalhe para desenvolvedores), info (eventos normais: login ok), notice (algo notável, mas normal), warning (algo estranho que não é erro: tentativa de login falha), error (falha em uma operação), critical, alert e emergency (falhas graves do sistema). Em produção costuma-se registrar de info (ou warning) para cima, e em desenvolvimento, debug. A biblioteca MONOLOG (instalada pelo Composer; ilustrativo, não executado aqui) implementa a PSR-3 e envia os registros a arquivos, ao sistema, a serviços de monitoramento, com formatadores (por exemplo JSON, que facilita busca) e "processadores" que adicionam contexto (como um id de requisição para ligar todas as mensagens de um mesmo pedido).',
            `<?php
// ilustrativo, não executado aqui (Monolog via Composer)
use Monolog\\Logger;
use Monolog\\Handler\\StreamHandler;

$log = new Logger('app');
$log->pushHandler(new StreamHandler('/var/app/storage/logs/app.log', Logger::INFO));
$log->info('login ok', ['usuario_id' => 7]);
$log->error('falha ao salvar contato', ['contato_id' => 12]);`
          ),
          sl(
            'O que NÃO logar',
            'Log é um banco de dados paralelo, quase sempre menos protegido que o principal: muitas pessoas leem, é copiado para ferramentas externas e guardado por muito tempo. Por isso NÃO registre: senhas (nem erradas: quem errou a senha muitas vezes costuma ter digitado outra senha real), hashes, tokens de sessão, tokens CSRF, chaves de API, números de cartão, corpo completo de requisições de login, cabeçalho Authorization, e dados pessoais (CPF, e-mail, telefone, endereço) sem necessidade. Registre identificadores internos (usuario_id), códigos de evento e causas técnicas. Quando precisar do e-mail para investigar, mascare-o (lição de LGPD). Cuidado com mensagens de exceção que podem conter valores da consulta. Controle quem lê os logs e por quanto tempo eles são guardados (retenção).'
          ),
          sl(
            'Logs rotacionados, Xdebug e depuração de verdade',
            'Um arquivo de log cresce sem parar; ROTAÇÃO é trocar o arquivo por um novo periodicamente (diário, por tamanho) e manter só os últimos N: no Linux a ferramenta logrotate faz isso, e o Monolog tem um handler com rotação por dia. Isso evita encher o disco e atende à política de retenção. Para depuração mais profunda, o XDEBUG é uma extensão que permite parar a execução em um ponto (PONTO DE PARADA, breakpoint), executar passo a passo e inspecionar variáveis no editor (VS Code, PhpStorm). Ele não deve ficar ativo em produção (deixa tudo lento e abre uma porta de depuração). Fluxo prático: reproduza o problema, olhe o log, formule uma hipótese, confirme com um ponto de parada ou um var_dump temporário, corrija, escreva um teste que cobre o caso e remova a depuração.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual função mostra tipo e valor, distinguindo 1, "1" e true?', 'a', [
          'var_dump()',
          'print_r(), pois exibe o valor e o tipo de cada variável',
          'echo, que mostra o texto da variável com formatação',
          'error_log(), que mostra o valor na tela do navegador'
        ], 'var_dump exibe tipo e valor. print_r não mostra o tipo escalar (1 e "1" aparecem iguais), echo converte para texto e error_log escreve no log, não na tela.'),
        mcq('q2', 'Qual configuração é adequada em produção?', 'd', [
          'display_errors ligado e log_errors desligado, para ver os erros ao navegar',
          'Os dois desligados, para o servidor não gerar mensagens que poluam o ambiente',
          'display_errors ligado só quando o acesso vem do IP do administrador, definido no mesmo php.ini',
          'display_errors desligado e log_errors ligado'
        ], 'Em produção, o erro vai para o log e não para a tela. Desligar o log perde a informação, e o php.ini não distingue o administrador.'),
        mcq('q3', 'Qual nível PSR-3 é mais apropriado para a falha ao salvar um contato por exceção do banco?', 'c', [
          'debug',
          'info',
          'error',
          'notice'
        ], 'Uma operação que falhou é error. debug é detalhe de desenvolvimento, info é evento normal e notice é uma situação notável sem falha.'),
        fill('q4', 'Complete a função que grava uma mensagem no log de erros configurado.', `___('[ERROR] falha ao salvar contato');`, ['error_log'], 'error_log() envia a mensagem para o destino definido pela configuração error_log.'),
        mcq('q5', 'Qual item NÃO deve aparecer em um registro de log?', 'b', [
          'O id interno do usuário que tentou entrar',
          'A senha digitada em um login que falhou',
          'O código do evento ("login_falhou")',
          'O número da tentativa dentro da janela de tempo'
        ], 'Senhas não vão para o log, nem as erradas. Id, código de evento e contagem são dados técnicos úteis e de baixo risco.'),
        mcq('q6', 'Por que o log precisa de rotação?', 'd', [
          'Para que o PHP execute mais rápido ao gravar mensagens',
          'Para criptografar as mensagens antigas automaticamente',
          'Para que os logs apareçam na tela do usuário',
          'Para não crescer sem limite e seguir a retenção'
        ], 'Rotação troca o arquivo periodicamente e descarta os antigos. Não acelera o PHP, não criptografa e logs não devem ser exibidos ao usuário.'),
        mcq('q7', 'Qual cuidado vale para o Xdebug?', 'c', [
          'Ativá-lo em produção para investigar problemas de usuários em tempo real',
          'Usá-lo para criptografar variáveis de sessão',
          'Mantê-lo desativado em produção, pelo custo de desempenho e pela porta aberta',
          'Instalá-lo como extensão do navegador do usuário, para ele enviar a pilha de chamadas'
        ], 'O Xdebug é ferramenta de desenvolvimento. Em produção traz custo de desempenho e risco; ele não criptografa nada e roda no servidor, não no navegador.'),
        fill('q8', 'Complete o argumento que faz print_r devolver o texto em vez de imprimi-lo.', `$texto = print_r($dados, ___);`, ['true'], 'print_r($x, true) retorna a string em vez de imprimir, útil para enviar ao log.')
      ]
    },
    {
      id: 'phb-38-lgpd-e-dados-pessoais-em-aplicacoes-php',
      title: 'LGPD e dados pessoais em aplicações PHP',
      goal: 'Entender, em visão geral, conceitos da LGPD e traduzi-los em práticas técnicas: minimização, finalidade, retenção, exclusão, mascaramento, logs e backups.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é dado pessoal e o que a LGPD pede (visão geral)',
            'A LGPD (Lei Geral de Proteção de Dados, Lei 13.709/2018) regula o tratamento de dados pessoais no Brasil. DADO PESSOAL é toda informação relacionada a uma pessoa natural identificada ou identificável: nome, e-mail, CPF, telefone, endereço, IP em certos contextos, localização, e também combinações de dados que permitam identificar alguém. Há categorias que pedem atenção redobrada (dados sensíveis, como saúde e origem racial ou étnica). O TITULAR é a pessoa a quem os dados se referem; o CONTROLADOR decide como e para que os dados são tratados. Em geral a lei exige que o tratamento tenha uma FINALIDADE legítima e informada, use só os dados NECESSÁRIOS, seja transparente e adote medidas de segurança, além de assegurar direitos ao titular (como acesso, correção e eliminação, nas hipóteses previstas). Este curso dá a visão técnica de desenvolvedor; a lei tem detalhes, exceções e bases legais que dependem do caso e NÃO substitui orientação jurídica: consulte o jurídico ou um encarregado de dados da sua organização.'
          ),
          sl(
            'Minimização e finalidade no código',
            'Os dois princípios mais práticos para quem programa. FINALIDADE: antes de pedir um dado, saiba para que ele serve. MINIMIZAÇÃO: colete e guarde só o que a finalidade exige. Uma agenda de contatos precisa de nome e e-mail; pedir CPF e data de nascimento "por via das dúvidas" aumenta o risco sem benefício (cada dado guardado é um dado que pode vazar). Na prática: formulários com os campos mínimos; no servidor, ignore campos extras (aceite só uma lista de campos); no banco, não crie colunas "por precaução". Isso reduz custo de segurança e de adequação à lei.',
            `<?php
$formulario = ['nome' => 'Ana Teste', 'email' => 'ana@example.com',
               'data_nascimento' => '1990-01-01', 'cpf' => '000.000.000-00'];   // CPF claramente fictício
$necessarios = ['nome', 'email'];
$gravar = array_intersect_key($formulario, array_flip($necessarios));
echo json_encode($gravar), "\\n";
// saída real: {"nome":"Ana Teste","email":"ana@example.com"}`
          ),
          sl(
            'Mascaramento de dados',
            'MASCARAR é mostrar o dado de forma parcial, suficiente para a pessoa se reconhecer e insuficiente para quem não deveria vê-lo inteiro. É útil em telas de suporte, relatórios e principalmente em LOGS ("usuario@example.com" vira "u******@example.com"). Cuidado: mascarar não é anonimizar nem criptografar; o dado original continua no banco. As funções abaixo mascaram e-mails e CPFs fictícios; observe que entradas inválidas devolvem "***" em vez de vazar o texto recebido. A ANONIMIZAÇÃO (remover a possibilidade de identificar a pessoa de forma irreversível) tira os dados do alcance da lei, mas é difícil de fazer bem; a PSEUDONIMIZAÇÃO (trocar identificadores por códigos, guardando a chave separada) reduz o risco, mas os dados ainda são pessoais.',
            `<?php
function mascararEmail(string $email): string
{
    $partes = explode('@', $email, 2);
    if (count($partes) !== 2 || $partes[0] === '') { return '***'; }
    return mb_substr($partes[0], 0, 1) . str_repeat('*', max(1, mb_strlen($partes[0]) - 1)) . '@' . $partes[1];
}
function mascararCpf(string $cpf): string
{
    $d = preg_replace('/\\D/', '', $cpf) ?? '';
    if (strlen($d) !== 11) { return '***'; }
    return '***.' . substr($d, 3, 3) . '.***-**';
}
echo mascararEmail('usuario@example.com'), "\\n";
echo mascararEmail('a@example.com'), "\\n";
echo mascararEmail('invalido'), "\\n";
echo mascararCpf('000.000.000-00'), "\\n";
echo mascararCpf('123'), "\\n";
// saída real:
// u******@example.com
// a*@example.com
// ***
// ***.000.***-**
// ***`
          ),
          sl(
            'Retenção, exclusão e backups',
            'Dados não devem ser guardados para sempre: defina um PRAZO DE RETENÇÃO para cada tipo de dado, ligado à finalidade (ou a uma obrigação legal que exija guardar), e tenha um processo para eliminar ou anonimizar quando vencer. Em código, isso vira uma tarefa agendada (cron, ilustrativo) que seleciona registros fora do prazo. O exemplo mostra a lógica de seleção com datas fictícias (o prazo de 365 dias é só um número de exemplo; o real é definido pela sua organização com apoio jurídico). Também planeje o atendimento do pedido do titular: localizar todos os lugares onde o dado está (tabelas, arquivos enviados, logs, e-mails enviados, ferramentas externas) e poder exportar, corrigir e excluir. E BACKUPS: um backup antigo ainda contém o dado que você "apagou"; por isso defina por quanto tempo backups são mantidos, proteja-os com criptografia e acesso restrito, e saiba como evitar restaurar dados já excluídos.',
            `<?php
$limite = new DateTimeImmutable('2026-01-31');
$contatos = [['id' => 1, 'ultimo_uso' => '2024-05-10'], ['id' => 2, 'ultimo_uso' => '2026-01-20']];
foreach ($contatos as $c) {
    $dias = $limite->diff(new DateTimeImmutable($c['ultimo_uso']))->days;
    echo "contato {$c['id']}: $dias dias sem uso -> ", $dias > 365 ? 'revisar para exclusao' : 'manter', "\\n";
}
// saída real:
// contato 1: 631 dias sem uso -> revisar para exclusao
// contato 2: 11 dias sem uso -> manter`
          ),
          sl(
            'Consentimento, transparência e segurança',
            'CONSENTIMENTO é uma das possíveis bases legais para tratar dados (existem outras, como cumprimento de obrigação legal ou execução de contrato; a escolha da base correta é decisão jurídica). Quando o consentimento é a base, ele precisa ser livre, informado e para finalidade determinada: nada de caixa pré-marcada, de texto vago ou de obrigar o aceite de tudo para usar o serviço; registre quando e a que versão do aviso a pessoa consentiu, e permita revogar com a mesma facilidade. TRANSPARÊNCIA: tenha um aviso de privacidade claro, em linguagem simples, dizendo quais dados são coletados, para quê, por quanto tempo e com quem são compartilhados (inclusive serviços de terceiros como analytics, e-mail e hospedagem). SEGURANÇA é o que você já aprendeu: senhas com hash, HTTPS, consultas preparadas, autorização por recurso, logs sem dados pessoais, upload restrito, atualizações. Em caso de incidente de segurança com dados pessoais, existe a obrigação de agir e comunicar nos termos da lei e da autoridade (ANPD): tenha um plano e procure o jurídico, sem confiar em prazos de memória. Mais uma vez: este é um panorama técnico, não aconselhamento jurídico.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual conjunto abaixo contém apenas dados pessoais?', 'd', [
          'O nome da tabela de contatos, a versão do PHP e o horário do servidor',
          'A quantidade total de requisições do dia e o tamanho do banco',
          'O nome do framework e a versão do Composer',
          'Nome, e-mail e telefone de uma pessoa'
        ], 'Dado pessoal é o relacionado a pessoa identificada ou identificável. As demais opções descrevem sistema e infraestrutura.'),
        mcq('q2', 'O que significa o princípio da minimização na prática de uma agenda de contatos?', 'c', [
          'Guardar os dados que o formulário permitir, para usar depois em novas funções do sistema',
          'Criptografar o banco inteiro e então guardar quaisquer dados',
          'Coletar só os dados que a finalidade exige, como nome e e-mail',
          'Pedir o CPF no cadastro e deixar o campo opcional por precaução'
        ], 'Minimização é limitar a coleta ao necessário. Guardar tudo ou pedir dados extras aumenta o risco; criptografia protege, mas não substitui a minimização.'),
        mcq('q3', 'Mascarar o e-mail no log (u******@example.com) resolve qual problema?', 'c', [
          'Anonimiza o dado de forma irreversível, saindo do alcance da lei',
          'Criptografa o e-mail no banco de dados principal',
          'Permite identificar o registro sem expor o endereço completo',
          'Impede que o log seja lido por qualquer pessoa'
        ], 'O mascaramento reduz a exposição, mas não anonimiza (o dado original segue guardado), não criptografa e não controla o acesso ao log.'),
        fill('q4', 'Complete o nome da lei brasileira de proteção de dados pessoais (sigla).', `Lei 13.709/2018 = ___`, ['LGPD'], 'LGPD é a Lei Geral de Proteção de Dados Pessoais.'),
        mcq('q5', 'Um usuário pede a exclusão da conta. Qual cuidado técnico vai além de apagar a linha da tabela principal?', 'a', [
          'Localizar o dado em outras tabelas, arquivos, logs, serviços externos e backups',
          'Apagar a linha da tabela principal e considerar o pedido atendido',
          'Trocar o nome por "excluído" e manter o e-mail para fins de contato',
          'Pedir ao usuário que apague os dados pelo navegador'
        ], 'O dado costuma estar espalhado, e os backups ainda o guardam até vencerem. Manter e-mail ou outros dados identificáveis não é exclusão, e o usuário não consegue apagar o que está no servidor.'),
        mcq('q6', 'Qual formulário de consentimento está mais adequado?', 'b', [
          'Caixa pré-marcada, para o usuário não esquecer de aceitar',
          'Caixa desmarcada, texto claro sobre a finalidade e revogação',
          'Texto longo e vago que aceite qualquer uso futuro dos dados',
          'Aceite obrigatório de um conjunto de finalidades para o cadastro ser concluído'
        ], 'Consentimento deve ser livre, informado e específico. Pré-marcação, texto vago e aceite em bloco comprometem isso.'),
        mcq('q7', 'Por que um backup antigo é uma questão de privacidade?', 'a', [
          'Ele guarda dados já excluídos da base principal e precisa de retenção e proteção',
          'Porque backups ficam abertos a qualquer máquina da rede interna por padrão',
          'Porque backups não podem ser criptografados sem corromper os dados',
          'Porque o PHP lê backups automaticamente a cada requisição'
        ], 'Backups mantêm cópias de dados antigos e exigem prazo de guarda, criptografia e acesso restrito. Eles não são públicos por natureza, podem ser criptografados e o PHP não os lê sozinho.'),
        fill('q8', 'Complete a função que mantém só as chaves permitidas do formulário (minimização).', `$gravar = ___($formulario, array_flip($necessarios));`, ['array_intersect_key'], 'array_intersect_key mantém apenas as chaves presentes na lista de campos necessários.')
      ]
    },
    {
      id: 'phb-39-hospedagem-e-deploy-basico',
      title: 'Hospedagem e deploy básico',
      goal: 'Conhecer como uma aplicação PHP vai ao ar: PHP-FPM com Nginx ou Apache, document root público, variáveis de ambiente, php.ini de produção, permissões, HTTPS e deploy.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como o PHP roda em um servidor',
            'No computador de estudo você usou o servidor embutido (php -S), que NÃO serve para produção. Em produção há um servidor web (Nginx ou Apache) na frente. O servidor entrega arquivos estáticos direto e, para arquivos .php, repassa o pedido ao PHP. A forma mais comum hoje é o PHP-FPM (FastCGI Process Manager): um serviço que mantém um grupo de processos PHP prontos; o Nginx conversa com ele por um socket. O Apache também pode usar o PHP-FPM, ou carregar o PHP como módulo. O servidor é configurado para: usar a pasta public/ como DOCUMENT ROOT, mandar tudo que não for arquivo para public/index.php (front controller), servir só HTTPS e esconder versões. Esta lição é conceitual: os arquivos de configuração são ilustrativos, não executados aqui. Docker facilita reproduzir esse ambiente (veja o curso de Containers).',
            `# Nginx (ilustrativo, não executado aqui)
server {
    listen 443 ssl;
    server_name agenda.example;
    root /var/app/public;                 # document root = apenas public/
    index index.php;

    location / {
        try_files $uri /index.php$is_args$args;\n    }
    location ~ \\.php$ {
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        fastcgi_pass unix:/run/php/php-fpm.sock;\n    }
    location ~ /\\.(?!well-known) { deny all; }   # bloqueia .env, .git etc.
}`
          ),
          sl(
            'Configuração: .env e variáveis de ambiente',
            'Segredos e opções que mudam por ambiente (senha do banco, chave de API, modo de depuração) saem do código e vão para VARIÁVEIS DE AMBIENTE. Elas podem ser definidas no serviço (PHP-FPM, systemd, painel do provedor, orquestrador) ou, em projetos pequenos, lidas de um arquivo .env que fica FORA do document root e FORA do git, com um .env.example documentando os nomes. No PHP, getenv(\'NOME\') ou $_ENV. Regras: nunca versionar segredos; usar valores diferentes em desenvolvimento e produção; trocar os segredos se houver suspeita de vazamento; e dar ao usuário do banco só os privilégios necessários. O PHP-FPM limpa o ambiente por padrão, então variáveis precisam ser declaradas na configuração do pool (clear_env) ou injetadas pelo serviço.',
            `# .env.example (versionado, só com placeholders)
APP_ENV=producao
APP_DB_DSN=mysql:host=127.0.0.1;dbname=agenda;charset=utf8mb4
APP_DB_USER=<USUARIO>
APP_DB_PASS=<SEGREDO>
# o .env real NÃO vai para o git e fica fora de public/`
          ),
          sl(
            'php.ini de produção',
            'O php.ini controla o comportamento do PHP, e o PHP distribui modelos de desenvolvimento e de produção. Configurações importantes de PRODUÇÃO: display_errors = Off (erros não aparecem para o visitante); log_errors = On com error_log apontando para um arquivo fora da raiz pública; expose_php = Off (não anuncia a versão do PHP em um cabeçalho); session.cookie_httponly, session.cookie_secure (somente HTTPS) e session.cookie_samesite; session.use_strict_mode = 1; limites razoáveis (memory_limit, upload_max_filesize, post_max_size, max_execution_time); allow_url_include = Off; OPcache ligado (cache de código compilado, melhora o desempenho). Em desenvolvimento acontece o contrário em display_errors e error_reporting. Nomes e valores padrão podem variar entre versões: confira a documentação da versão em uso.',
            `; php.ini de produção (ilustrativo, não executado aqui)
display_errors = Off
log_errors = On
error_log = /var/app/storage/logs/php-error.log
expose_php = Off
session.use_strict_mode = 1
session.cookie_httponly = 1
session.cookie_secure = 1
session.cookie_samesite = Lax
allow_url_include = Off
opcache.enable = 1`
          ),
          sl(
            'Permissões de arquivo e usuário do serviço',
            'Em servidores Linux, cada arquivo tem dono, grupo e permissões. O PHP-FPM roda com um usuário próprio (por exemplo www-data); dê a esse usuário só o que precisa: ler o código e escrever apenas em storage/ (logs, cache, uploads). O código NÃO deve ser gravável pelo usuário do servidor web: se uma falha permitir gravar arquivos, o atacante não consegue alterar seu código nem plantar um script. Permissões típicas: diretórios 750, arquivos 640, pastas gravíveis 770 só para o dono e grupo do serviço. Nunca use 777 (todos podem tudo) "para resolver" um erro de permissão: descubra qual usuário precisa de qual acesso. Rode o serviço sem privilégios de administrador (root), mantenha o banco acessível só pela rede interna e use firewall para expor somente as portas necessárias (80 e 443).'
          ),
          sl(
            'HTTPS, deploy e atualizações',
            'HTTPS é obrigatório em qualquer aplicação com login ou dados pessoais: cifra o tráfego, impede alterações no caminho e é pré-requisito para cookies Secure e para o HSTS. Certificados gratuitos de autoridades como a Let\'s Encrypt são emitidos e renovados automaticamente por ferramentas como o Certbot (ilustrativo). DEPLOY é publicar uma nova versão. O caminho mais simples e controlado: o código está no git; no servidor (ou em um pipeline de CI/CD, que roda testes e publica automaticamente) você atualiza para uma versão marcada (tag), roda composer install --no-dev --optimize-autoloader (sem pacotes de desenvolvimento), aplica migrações de banco, limpa o cache e recarrega o PHP-FPM. Tenha como VOLTAR atrás (rollback) para a versão anterior, faça backup do banco antes de migrar e não edite código direto no servidor. ATUALIZAÇÕES DE SEGURANÇA: mantenha o sistema operacional, o PHP (use versão com suporte de segurança ativo) e as dependências do Composer atualizados; composer audit lista avisos conhecidos nos pacotes. Monitore o disco, os logs e a disponibilidade.',
            `# roteiro de deploy (ilustrativo, não executado aqui)
git fetch --tags && git checkout v1.4.0
composer install --no-dev --optimize-autoloader
php bin/migrar.php               # migrações de banco (faça backup antes)
sudo systemctl reload php-fpm
# se algo der errado: git checkout v1.3.2 && recarregar`
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual deve ser o document root do servidor web em uma aplicação organizada?', 'd', [
          'A raiz do projeto, para o servidor enxergar o composer.json e achar as dependências',
          'A pasta src/, onde ficam as classes',
          'A pasta storage/, onde ficam os logs',
          'A pasta public/, com o front controller'
        ], 'Só public/ deve estar sob uma URL. A raiz expõe segredos e código, src/ e storage/ são internos.'),
        mcq('q2', 'Qual é o papel do PHP-FPM com o Nginx?', 'a', [
          'Executar os scripts PHP em processos próprios',
          'Servir os arquivos estáticos do site mais rápido do que o Nginx consegue servir',
          'Substituir o HTTPS na proteção do tráfego',
          'Guardar o código-fonte em um repositório remoto'
        ], 'O Nginx repassa os pedidos .php ao PHP-FPM, que os executa. Não serve estáticos no lugar do Nginx, não é HTTPS e não é repositório.'),
        mcq('q3', 'Qual combinação do php.ini é indicada para produção?', 'a', [
          'display_errors = Off, log_errors = On, expose_php = Off',
          'display_errors = On e log_errors = Off, para ver os erros ao navegar',
          'display_errors = On e expose_php = On, para ajudar no diagnóstico',
          'log_errors = Off e expose_php = Off, para reduzir ruído e vazamentos'
        ], 'Erros no log e fora da tela, sem anunciar a versão do PHP. Mostrar erros ou desligar o log são práticas de desenvolvimento ou erradas.'),
        fill('q4', 'Complete o valor que impede exibir erros na tela do visitante em produção.', `display_errors = ___`, ['Off', 'off', '0'], 'Com display_errors desligado, os erros vão para o log e não para o navegador.'),
        mcq('q5', 'O upload falha por permissão negada na pasta storage/uploads. Qual solução é adequada?', 'a', [
          'Dar ao usuário do PHP-FPM permissão de escrita só nessa pasta',
          'Aplicar chmod 777 em todo o projeto para resolver de vez',
          'Executar o PHP-FPM como root',
          'Mover os uploads para dentro de public/ e abrir as permissões'
        ], 'Permita escrita apenas onde necessário, ao usuário do serviço. 777, root e pastas públicas com permissões abertas ampliam muito o risco.'),
        mcq('q6', 'Onde devem ficar a senha do banco e a chave de uma API em produção?', 'c', [
          'Em um arquivo config.php versionado no repositório, que todos da equipe clonam',
          'Em um comentário no topo do index.php, para a equipe achar rápido',
          'Em variáveis de ambiente ou em um .env fora de public/ e do git',
          'No JavaScript carregado pelo navegador'
        ], 'Segredos ficam no ambiente de execução. No repositório ou no JavaScript ficam expostos.'),
        mcq('q7', 'No deploy, qual passo evita instalar ferramentas de teste e análise no servidor?', 'b', [
          'composer update, que atualiza os pacotes automaticamente no servidor',
          'composer install --no-dev, só dependências de produção',
          'git push, que envia o código para o repositório remoto',
          'php -S, que inicia o servidor embutido para publicar'
        ], '--no-dev ignora as dependências de desenvolvimento. update muda versões sem teste, push envia código (não instala) e o servidor embutido não é para produção.'),
        fill('q8', 'Complete o protocolo que cifra o tráfego e é pré-requisito para cookies com a opção Secure.', `Acesso à aplicação somente por ___ (certificado TLS)`, ['HTTPS', 'https'], 'HTTPS cifra o tráfego com TLS e permite cookies Secure e HSTS.')
      ]
    },
    {
      id: 'phb-40-revisao-projeto-agenda-de-contatos',
      title: 'Revisão: projeto agenda de contatos',
      goal: 'Integrar o nível iniciante projetando uma agenda de contatos em PHP: rotas, PDO, validação, autenticação, escape, CSRF, LGPD e testes.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O projeto e os requisitos',
            'Para fechar o nível, projetamos (não construímos linha a linha) uma AGENDA DE CONTATOS multiusuário. Requisitos: cada pessoa cria uma conta com login e senha, entra, cadastra, edita, lista (com paginação) e apaga os SEUS contatos (nome e e-mail, telefones opcionais). Requisitos não funcionais: segurança (nenhum usuário vê dados de outro), privacidade (só os dados necessários, exclusão de conta), qualidade (testes) e operação (logs sem dados pessoais, configuração por ambiente). Pense primeiro em requisitos, só depois em código: ele orienta cada decisão a seguir. O que está nos próximos slides junta as lições 21 a 39.'
          ),
          sl(
            'Modelo de dados e rotas',
            'Três tabelas: usuarios (id, login único, hash da senha, criado_em), contatos (id, dono_id → usuarios, nome, email, criado_em) e telefones (id, contato_id → contatos, numero). Chaves estrangeiras com índice em dono_id e contato_id; e-mail único POR DONO (restrição composta). Nada de dados desnecessários (sem CPF, sem data de nascimento). Rotas: GET /entrar e POST /entrar; POST /sair; GET /contatos (lista paginada do dono), GET /contatos/novo, POST /contatos, GET /contatos/{id}, POST /contatos/{id}/editar, POST /contatos/{id}/apagar. Todas as rotas que alteram dados são POST com token CSRF. Toda rota de contatos exige sessão e filtra por dono_id (autorização por recurso): um usuário que digita o id de outro recebe 404.',
            `-- esquema (ilustrativo; a ideia foi executada no SQLite nas lições anteriores)
CREATE TABLE usuarios (id INTEGER PRIMARY KEY, login TEXT NOT NULL UNIQUE, hash TEXT NOT NULL, criado_em TEXT NOT NULL);
CREATE TABLE contatos (
  id INTEGER PRIMARY KEY,
  dono_id INTEGER NOT NULL REFERENCES usuarios(id),
  nome TEXT NOT NULL, email TEXT NOT NULL,
  UNIQUE (dono_id, email));
CREATE INDEX idx_contatos_dono ON contatos(dono_id);`
          ),
          sl(
            'Camadas e fluxo de uma requisição',
            'Estrutura: public/index.php (front controller) inicia autoload, configuração do ambiente, sessão segura e tratador de erros; o roteador escolhe o controlador; o controlador valida a entrada (filter_var, lista de campos permitidos), confere sessão, papel e CSRF, chama o serviço/repositório (PDO com consultas preparadas) e entrega os dados prontos à visão (template com e() em toda saída). Fluxo do POST /contatos: (1) sessão ativa? senão 401/redirecionamento; (2) token CSRF confere (hash_equals)? senão 403; (3) validar nome (obrigatório, até 100) e e-mail (filter_var); erros voltam como mensagens por campo; (4) INSERT preparado com dono_id da SESSÃO, nunca de um campo do formulário; (5) redirecionar para a lista (padrão post-redirect-get, que evita reenvio do formulário). A falha inesperada vai para o log, e o usuário vê uma mensagem genérica.'
          ),
          sl(
            'O núcleo executado: validar, gravar, isolar, escapar',
            'Este trecho junta as peças centrais num script de linha de comando (sem HTTP): token CSRF recusa o envio sem token, validação com mensagens por campo, INSERT preparado com o dono, listagem filtrada por dono (um segundo usuário não vê os contatos do primeiro) e escape na saída com um nome contendo "<b>". Dados fictícios.',
            `<?php
final class ContatoServico
{
    public function __construct(private PDO $pdo) {}

    public function criar(int $donoId, array $entrada): array\n    {
        $nome  = trim((string) ($entrada['nome'] ?? ''));
        $email = trim((string) ($entrada['email'] ?? ''));
        $erros = [];
        if ($nome === '' || mb_strlen($nome) > 100) { $erros['nome'] = 'obrigatorio, ate 100 caracteres'; }
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) { $erros['email'] = 'e-mail invalido'; }
        if ($erros) { return ['ok' => false, 'erros' => $erros]; }

        $s = $this->pdo->prepare('INSERT INTO contatos (dono_id, nome, email) VALUES (:d, :n, :e)');
        $s->execute([':d' => $donoId, ':n' => $nome, ':e' => $email]);
        return ['ok' => true, 'id' => (int) $this->pdo->lastInsertId()];\n    }
    public function listar(int $donoId): array     // só contatos do dono\n    {
        $s = $this->pdo->prepare('SELECT id, nome FROM contatos WHERE dono_id = :d ORDER BY nome');
        $s->execute([':d' => $donoId]);
        return $s->fetchAll();\n    }
}
// (CSRF: tokenValido() com hash_equals, e(): htmlspecialchars; ver lições 27 e 28)
// saída real da execução de teste:
// 403 - token CSRF ausente
// {"ok":false,"erros":{"nome":"obrigatorio, ate 100 caracteres","email":"e-mail invalido"}}
// {"ok":true,"id":1}
// {"ok":true,"id":2}
// <li>&lt;b&gt;Ana&lt;/b&gt; Teste</li>
// dono 2 ve 1 contato(s)`
          ),
          sl(
            'Autenticação, privacidade, testes e operação',
            'AUTENTICAÇÃO: cadastro com password_hash (política de senha de pelo menos 12 caracteres), login com password_verify e mensagem genérica, session_regenerate_id(true) ao entrar, cookies HttpOnly/Secure/SameSite, logout por POST com CSRF, limite de tentativas. PRIVACIDADE (LGPD): coletar só login, nome e e-mail do contato; aviso de privacidade claro; função de exportar e de excluir a conta (apagando também contatos e telefones, em uma transação); retenção definida; logs com usuario_id e nunca e-mail, senha ou token; backups com prazo e proteção. TESTES: unitários da validação e do mascaramento, integração do serviço com SQLite em memória (criar, listar isolado por dono, apagar só o próprio), teste de que o usuário B recebe 404 ao pedir contato do usuário A e de que POST sem CSRF dá 403. OPERAÇÃO: configuração por variáveis de ambiente, display_errors desligado, HTTPS, document root em public/, deploy versionado com possibilidade de rollback, dependências auditadas (composer audit) e atualizadas.'
          ),
          sl(
            'Checklist de decisões e armadilhas comuns',
            'Antes de considerar o projeto pronto, passe por esta lista. (1) Alguma consulta concatena entrada? (2) Todo eco em HTML usa e()? (3) Todo POST que altera dados confere CSRF? (4) Todo acesso a contato filtra por dono? (5) Senhas só com password_hash? (6) Há segredos no código ou no git? (7) Uploads (se existirem) são validados por conteúdo, com nome gerado e fora da raiz? (8) Erros aparecem na tela em produção? (9) Os logs têm dados pessoais? (10) Há testes das regras e das barreiras de segurança? (11) O que acontece se o usuário clicar duas vezes em salvar? (idempotência/unicidade). (12) Cada dado coletado tem finalidade e prazo? Erros típicos de iniciantes nesta etapa: confiar no JavaScript para validar, usar o id vindo da URL sem checar o dono, esquecer o CSRF no "apagar", guardar o dono em um campo oculto do formulário e mostrar a mensagem de exceção ao usuário.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um usuário autenticado edita a URL de /contatos/12 para /contatos/13, que pertence a outra pessoa. O que a aplicação deve fazer?', 'c', [
          'Mostrar o contato, pois o usuário está logado e isso basta',
          'Confiar no menu da interface, que só exibe os contatos do próprio usuário',
          'Consultar com dono_id da sessão e responder 404 se não casar',
          'Pedir que o usuário digite a senha novamente e então liberar a página'
        ], 'A autorização por recurso filtra pelo dono vindo da sessão. Estar logado ou esconder links na interface não impede acesso direto pela URL.'),
        mcq('q2', 'Onde obter o dono_id ao inserir um contato?', 'a', [
          'Da sessão do usuário, nunca de um campo do formulário',
          'De um campo oculto do formulário, que o navegador preenche',
          'Do parâmetro dono na query string, para facilitar testes',
          'Do cabeçalho HTTP User-Agent enviado pelo navegador'
        ], 'Campos do formulário, query string e cabeçalhos são controlados por quem envia e podem ser forjados; a sessão é a fonte confiável.'),
        mcq('q3', 'Em qual ordem a requisição POST /contatos deve ser tratada?', 'c', [
          'Gravação no banco, depois a validação, o CSRF, a sessão e o redirecionamento',
          'Validação, gravação, redirecionamento e só depois a checagem do CSRF e da sessão',
          'Sessão, CSRF, validação, gravação e redirecionamento',
          'Redirecionamento, depois sessão, gravação no banco e por último a validação'
        ], 'Barreiras de identidade e de CSRF vêm antes de validar e gravar. Redirecionar por último evita reenvio do formulário.'),
        fill('q4', 'Complete a função que compara o token CSRF enviado com o da sessão de forma segura.', `$ok = ___($_SESSION['csrf'], $enviado);`, ['hash_equals'], 'hash_equals compara em tempo constante, sem vazar informação pela duração da comparação.'),
        mcq('q5', 'Qual escolha de dados está mais alinhada à minimização na agenda?', 'c', [
          'Guardar também CPF e data de nascimento, pois podem ser úteis depois',
          'Guardar o endereço completo dos contatos como campo obrigatório do cadastro',
          'Guardar nome e e-mail do contato, sem CPF nem data de nascimento',
          'Guardar o IP e o navegador de cada contato cadastrado, sem finalidade'
        ], 'Os dados devem corresponder à finalidade: uma agenda precisa de nome e e-mail. Os demais aumentam o risco sem necessidade.'),
        mcq('q6', 'O que o usuário deve ver quando uma PDOException inesperada ocorre ao salvar?', 'b', [
          'A mensagem completa da exceção, para ele copiar e relatar o problema ao suporte técnico',
          'Uma mensagem genérica, com o detalhe no log',
          'Uma página em branco, sem registrar nada',
          'O trecho de SQL que falhou, para conferência'
        ], 'Detalhes técnicos vão para o log e o usuário recebe mensagem genérica. Silenciar ou exibir o SQL são ambas más práticas.'),
        mcq('q7', 'Qual teste verifica uma barreira de segurança da agenda?', 'b', [
          'Conferir que o método getNome() devolve o nome',
          'Pedir o contato de A logado como B e esperar 404',
          'Conferir que a lista tem fundo azul',
          'Conferir que o PHP consegue somar dois números'
        ], 'O teste de isolamento por dono protege contra acesso indevido. Os demais testam trivialidades.'),
        fill('q8', 'Complete a função que gera o hash da senha no cadastro.', `$hash = ___($senha, PASSWORD_DEFAULT);`, ['password_hash'], 'password_hash gera hash lento com salt; a senha em texto nunca é guardada.')
      ]
    },
    {
      id: 'phb-41-como-continuar-estudando',
      title: 'Como continuar estudando',
      goal: 'Planejar os próximos passos: trilhas intermediária e avançada deste curso, frameworks, projetos práticos, documentação oficial e como acompanhar versões do PHP.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que você já domina',
            'Ao chegar aqui você percorreu o caminho de quem escreve PHP moderno para a web: a linguagem (tipos, funções, orientação a objetos, namespaces, Composer), o modelo requisição/resposta (HTTP, formulários, sessões), o banco com PDO (consultas preparadas, CRUD, relacionamentos, transações), a segurança de base (senhas, login, XSS, CSRF, SQL injection, upload), a organização (MVC, roteamento, templates), as APIs (REST, cURL), a qualidade (ferramentas, testes, logs) e noções de privacidade (LGPD) e de publicação. Isso é o suficiente para construir e manter uma aplicação pequena com segurança. O restante do aprendizado é aprofundar, construir coisas reais e ler código de outras pessoas.'
          ),
          sl(
            'Trilhas deste curso',
            'No nível INTERMEDIÁRIO você aprofunda a orientação a objetos (interfaces, traits, enums, injeção de dependência), padrões e arquitetura, camada de dados com mais rigor (migrações, repositórios, noções de ORM), autenticação e autorização maduras, APIs mais completas (versionamento, paginação, autenticação por token), testes mais sérios, desempenho e cache. No nível AVANÇADO entram internos e desempenho do PHP, concorrência e filas, arquitetura de sistemas maiores, segurança em profundidade, observabilidade e operação em produção. Cursos complementares do catálogo ajudam: Segurança Web (OWASP) para as vulnerabilidades em profundidade, Containers (Docker) para ambientes reproduzíveis, Redes para HTTP e TLS, Linux para servidores e Node.js para comparar com outro ecossistema de back-end.'
          ),
          sl(
            'Frameworks: Laravel e Symfony',
            'Um FRAMEWORK é um conjunto de peças prontas (roteamento, templates, acesso a dados, autenticação, validação, testes) com uma estrutura de projeto definida. Em PHP os mais usados são o Laravel e o Symfony; há também opções mais enxutas como o Slim, para APIs pequenas. O Laravel é conhecido pela produtividade e pela convenção (ORM Eloquent, templates Blade, filas, comando artisan); o Symfony, pela modularidade (componentes reutilizáveis, inclusive por outros frameworks) e pela robustez em projetos grandes (Doctrine como ORM comum, templates Twig). Ambos aplicam o que você aprendeu: front controller, MVC, injeção de dependência, consultas preparadas, escape automático, proteção CSRF, hash de senha. Por isso a base deste nível é o que torna o framework compreensível, em vez de mágica. Conselho: aprenda UM framework com a documentação oficial e construa algo completo antes de comparar com outro. Frameworks também têm falhas de segurança: acompanhe os avisos e atualize.'
          ),
          sl(
            'Projetos práticos para consolidar',
            'Aprende-se programando algo que você usaria. Ideias em ordem crescente: (1) a agenda de contatos da lição anterior, completa e com testes; (2) um encurtador de links (rotas, validação de URL, SSRF, estatísticas sem dados pessoais); (3) um blog com painel administrativo (autenticação, papéis, upload de imagem, paginação); (4) uma API REST de tarefas consumida por um front-end em JavaScript (JSON, CORS, token, testes); (5) um sistema de reservas ou estoque (transações, idempotência, relatórios); (6) um pequeno e-commerce de teste, sem pagamento real. Em cada um: repositório no git com commits pequenos, README claro, .env.example sem segredos, testes, ferramenta de análise estática e um deploy de verdade em um ambiente gratuito ou barato. Revisão de código de outras pessoas e contribuições a projetos abertos aceleram muito o aprendizado. Use sempre dados fictícios nos projetos de estudo.'
          ),
          sl(
            'Documentação, versões e tutoriais desatualizados',
            'A fonte principal é o manual oficial do PHP (php.net), que mostra, em cada função, as versões em que mudou, exemplos e notas de segurança; leia também o guia de migração entre versões. O PHP evolui: novas versões trazem recursos (e removem coisas); cada versão tem um período de suporte, depois do qual não recebe correções de segurança, então acompanhe o calendário de suporte no site oficial e planeje atualizações com regularidade. Declare a versão mínima no composer.json e teste em mais de uma. Cuidado com TUTORIAIS DESATUALIZADOS: se o texto usa mysql_connect, magic_quotes, register_globals, short tags <?, md5 para senha, concatenação em SQL ou "PHP 5", feche a página. Sinais de bom material: usa PDO com consultas preparadas, password_hash, declare(strict_types=1), tipos em parâmetros e retornos, htmlspecialchars na saída e Composer. Confira a data, a versão do PHP citada e se há tratamento de segurança. Outras fontes confiáveis: documentação oficial de cada framework, os padrões PSR do PHP-FIG, o PHP The Right Way e os avisos de segurança dos projetos que você usa. Boa jornada!'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual projeto de estudo exercita autenticação, papéis, upload de imagem e paginação?', 'b', [
          'Um script que imprime a tabuada no terminal',
          'Um blog com painel administrativo',
          'Uma página estática sem formulários',
          'Uma função que soma dois números'
        ], 'O blog com painel combina vários conceitos de back-end. Os outros exemplos não envolvem usuários, arquivos ou persistência.'),
        mcq('q2', 'Por que entender front controller, MVC e consultas preparadas ajuda a aprender Laravel ou Symfony?', 'd', [
          'Porque os frameworks exigem escrever tudo isso manualmente em cada projeto',
          'Porque os frameworks não usam banco de dados nem rotas',
          'Porque só quem conhece PHP puro consegue instalar o Composer',
          'Os frameworks automatizam essas ideias, e conhecê-las evita a mágica'
        ], 'Frameworks aplicam esses conceitos por você; conhecê-los facilita entender e depurar. Eles não exigem refazê-los, usam banco e rotas e não dependem de saber instalar Composer.'),
        mcq('q3', 'Qual sinal indica que um tutorial de PHP está desatualizado e perigoso?', 'b', [
          'Usa PDO e consultas preparadas com parâmetros nomeados, e trata os erros com exceções',
          'Usa mysql_connect e concatena variáveis no SQL',
          'Declara declare(strict_types=1) e usa tipos de parâmetros e de retorno nas funções',
          'Usa password_hash e password_verify para guardar e conferir as senhas'
        ], 'mysql_* e SQL concatenado são práticas antigas e inseguras. As demais são práticas modernas recomendadas.'),
        fill('q4', 'Complete o endereço do manual oficial do PHP, principal fonte de consulta.', `Manual oficial: https://www.___.net`, ['php'], 'O manual do PHP está em php.net, com exemplos, notas de versão e avisos de segurança.'),
        mcq('q5', 'O que fazer sobre a versão do PHP usada em produção ao longo do tempo?', 'd', [
          'Escolher uma versão estável e mantê-la, já que mudar de versão costuma quebrar a aplicação',
          'Atualizar quando um usuário reclamar de lentidão ou de falhas visíveis',
          'Atualizar o PHP, mas manter as dependências do Composer fixas, pois já foram testadas',
          'Acompanhar o calendário de suporte e planejar a atualização'
        ], 'Versões sem suporte não recebem correções de segurança. Atualizar com planejamento é a prática segura, incluindo as dependências.'),
        mcq('q6', 'Qual hábito mais acelera o aprendizado depois deste nível?', 'c', [
          'Decorar a lista das funções nativas do PHP e seus argumentos',
          'Ler tutoriais sem executar o código',
          'Construir projetos completos, com testes e deploy, e ler código alheio',
          'Trocar de framework a cada semana'
        ], 'Prática com projetos reais e leitura crítica de código geram experiência. Decorar, só ler ou trocar o tempo todo de ferramenta rendem pouco.'),
        mcq('q7', 'Em um projeto de estudo com cadastro de pessoas, qual cuidado de privacidade se aplica?', 'd', [
          'Usar dados de conhecidos, pois é mais realista',
          'Coletar o máximo de campos para testar o banco',
          'Publicar o banco no repositório para outros estudarem',
          'Usar dados fictícios, coletar o mínimo e não publicar dados reais'
        ], 'Dados fictícios e mínimos evitam riscos à privacidade. Dados reais de terceiros e bancos publicados no repositório não são adequados.'),
        fill('q8', 'Complete o nome do framework PHP, conhecido por Eloquent e Blade.', `Framework: ___ (Eloquent, Blade, artisan)`, ['Laravel', 'laravel'], 'Laravel traz o ORM Eloquent, o motor de templates Blade e a linha de comando artisan.')
      ]
    },
  ]
};

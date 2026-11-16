export default {
  title: 'Caça-bug em PHP',
  summary: 'Ache a linha com defeito em scripts PHP e escolha a correção segura: escape, sessão, PDO, hash e include.',
  phases: [
    {
      title: 'Saída sem escape',
      intro: 'Tudo que vem do usuário (`$_GET`, `$_POST`) pode conter HTML. Se for impresso direto na página, o navegador o interpreta como marcação. Por isso a saída deve ser escapada com `htmlspecialchars`.',
      prompt: 'Clique na linha que imprime dados do usuário de forma insegura e escolha a correção.',
      language: 'php',
      code: `<?php
declare(strict_types=1);
$nome = $_GET['nome'] ?? 'visitante';
echo '<h1>Olá, ' . $nome . '</h1>';
echo '<p>Bem-vindo ao portal.</p>';`,
      bugLine: 4,
      options: [
        { text: "echo '<h1>Olá, ' . htmlspecialchars($nome) . '</h1>';", correct: true },
        { text: "echo '<h1>Olá, ' . addslashes(trim($nome)) . '</h1>';", correct: false },
        { text: "echo '<h1>Olá, ' . ucwords(strtolower(trim($nome))) . '</h1>';", correct: false },
        { text: "echo '<h1>Olá, ' . strtoupper(substr($nome, 0, 50)) . '</h1>';", correct: false },
      ],
      hint: 'O problema está em como o valor chega ao HTML, não no valor em si.',
      explanation: '`htmlspecialchars` troca `<`, `>`, `&` e aspas por entidades, de modo que o texto aparece como texto e não vira marcação. `addslashes` serve a outro propósito, e `trim` e `strtoupper` não removem nenhum caractere perigoso.',
    },
    {
      title: 'Sessão que nunca existe',
      intro: '`$_SESSION` só é preenchida depois que `session_start()` realmente executa. Uma condição que impede essa chamada deixa a variável vazia a cada requisição. `session_status()` vale `PHP_SESSION_NONE` quando a sessão ainda não foi iniciada.',
      prompt: 'Este painel sempre redireciona para o login, mesmo após entrar. Qual linha está com o problema?',
      language: 'php',
      code: `<?php
declare(strict_types=1);
// painel.php: o login.php já gravou $_SESSION['usuario_id']
if (session_status() === PHP_SESSION_ACTIVE) { session_start(); }
if (!isset($_SESSION['usuario_id'])) {
    header('Location: /login.php');
    exit;
}
echo 'Bem-vindo ao painel';`,
      bugLine: 4,
      options: [
        { text: "if (!isset($_SESSION)) { session_destroy(); }", correct: false },
        { text: 'if (session_status() === PHP_SESSION_NONE) { session_start(); }', correct: true },
        { text: 'if (session_status() === PHP_SESSION_DISABLED) { session_start(); }', correct: false },
        { text: 'if (session_status() !== PHP_SESSION_NONE) { session_start(); }', correct: false },
      ],
      hint: 'Quando o script começa, a sessão ainda está ativa ou ainda não foi iniciada?',
      explanation: 'No início do script a sessão ainda não foi iniciada, então `session_status()` vale `PHP_SESSION_NONE`. A condição `=== PHP_SESSION_ACTIVE` nunca é verdadeira nesse momento, `session_start()` não roda e `$_SESSION` fica vazia. Testar `!== PHP_SESSION_NONE` repete o erro, `PHP_SESSION_DISABLED` só vale quando as sessões estão desligadas e `session_destroy()` não inicia nada.',
    },
    {
      title: 'SQL concatenado',
      intro: 'Montar SQL juntando texto com dados do usuário deixa o valor virar parte do comando. A defesa é a consulta preparada: o SQL leva marcadores e os valores são enviados à parte.',
      prompt: 'Clique na linha que monta a consulta de forma insegura e escolha a correção.',
      language: 'php',
      code: `<?php
$email = $_POST['email'] ?? '';
$pdo = new PDO('sqlite:app.db');
$stmt = $pdo->query("SELECT id, nome FROM usuarios WHERE email = '" . $email . "'");
$linhas = $stmt->fetchAll(PDO::FETCH_ASSOC);`,
      bugLine: 4,
      options: [
        { text: "Usar prepare('... WHERE email = :email') e execute([':email' => $email])", correct: true },
        { text: 'Aplicar addslashes($email) antes de concatenar e manter o query() como está', correct: false },
        { text: 'Trocar as aspas simples por aspas duplas na consulta e manter a concatenação', correct: false },
        { text: 'Aplicar trim($email) e strtolower($email) antes de concatenar na consulta', correct: false },
      ],
      hint: 'A solução separa o comando SQL dos valores, em vez de limpar o texto.',
      explanation: 'Na consulta preparada o banco recebe o SQL e os valores por canais distintos, então o dado nunca é interpretado como comando. Funções que tentam escapar ou limpar a string deixam a construção por concatenação, que é a raiz do problema.',
    },
    {
      title: 'Senha comparada com ==',
      intro: 'O banco guarda o hash da senha, nunca o texto digitado. Comparar a senha com o hash usando `==` não faz sentido. A função certa é `password_verify`, que calcula e compara com segurança.',
      prompt: 'Qual linha confere a senha de forma errada, e qual é a correção?',
      language: 'php',
      code: `<?php
$senha = $_POST['senha'] ?? '';
$usuario = ['senha_hash' => password_hash('exemplo', PASSWORD_DEFAULT)];
if ($senha == $usuario['senha_hash']) {
    echo 'Acesso liberado';
}`,
      bugLine: 4,
      options: [
        { text: "if ($senha === md5($usuario['senha_hash'])) {", correct: false },
        { text: "if (hash('sha256', $senha) == $usuario['senha_hash']) {", correct: false },
        { text: "if (password_verify($senha, $usuario['senha_hash'])) {", correct: true },
        { text: "if ($senha === $usuario['senha_hash']) {", correct: false },
      ],
      hint: 'Texto digitado e hash nunca são iguais; é preciso uma função própria.',
      explanation: '`password_hash` gera um hash com sal e custo embutidos, então só `password_verify` sabe conferi-lo. Trocar `==` por `===` ou aplicar outros hashes não faz a senha digitada coincidir com o valor guardado.',
    },
    {
      title: 'Include controlado pelo usuário',
      intro: 'Se o caminho de um `include` vem da URL, quem acessa escolhe qual arquivo o servidor carrega. O correto é só incluir arquivos de uma lista fixa de páginas permitidas.',
      prompt: 'Qual linha permite que o usuário escolha o arquivo a ser incluído? Escolha a correção.',
      language: 'php',
      code: `<?php
declare(strict_types=1);
$pagina = $_GET['pagina'] ?? 'inicio';
include __DIR__ . '/paginas/' . $pagina . '.php';`,
      bugLine: 4,
      options: [
        { text: 'Trocar include por require_once e manter o caminho montado a partir do valor recebido', correct: false },
        { text: "Remover '../' do valor com str_replace e incluir o resultado em seguida, sem outra lista", correct: false },
        { text: "Usar uma lista fixa ['inicio', 'contato'] e incluir só se in_array($pagina, $lista, true)", correct: true },
        { text: "Retirar a extensão '.php' do final do caminho e incluir o valor recebido direto", correct: false },
      ],
      hint: 'A defesa é restringir as escolhas, não tentar adivinhar o que é perigoso.',
      explanation: 'Uma lista de permitidos garante que só arquivos conhecidos sejam carregados. Filtrar trechos de texto com `str_replace` é frágil, e trocar `include` por `require` apenas muda o comportamento em caso de erro, sem tirar o controle do usuário.',
    },
    {
      title: 'Chefe: cadastro com senha',
      intro: 'Neste cadastro a validação, a consulta preparada e o escape da saída estão corretos. Resta conferir como a senha é guardada: o banco deve receber somente o hash, gerado com `password_hash`.',
      prompt: 'Há um único defeito neste cadastro. Clique na linha e escolha a correção.',
      language: 'php',
      code: `<?php
declare(strict_types=1);
$email = filter_var($_POST['email'] ?? '', FILTER_VALIDATE_EMAIL);
$senha = $_POST['senha'] ?? '';
if ($email === false || strlen($senha) < 8) {
    exit('Dados inválidos');
}
$pdo = new PDO('sqlite:app.db');
$stmt = $pdo->prepare('INSERT INTO usuarios (email, senha) VALUES (:e, :s)');
$stmt->execute([':e' => $email, ':s' => $senha]);
echo 'Conta criada para ' . htmlspecialchars($email, ENT_QUOTES, 'UTF-8');`,
      bugLine: 10,
      options: [
        { text: "$stmt->execute([':e' => $email, ':s' => md5(trim($senha . $email . 'sal'))]);", correct: false },
        { text: "$stmt->execute([':e' => $email, ':s' => base64_encode(strrev($senha . $email))]);", correct: false },
        { text: "$stmt->execute([':e' => $email, ':s' => hash('sha256', trim($senha) . '|' . $email)]);", correct: false },
        { text: "$stmt->execute([':e' => $email, ':s' => password_hash($senha, PASSWORD_DEFAULT)]);", correct: true },
      ],
      hint: 'Veja o que realmente vai para a coluna senha.',
      explanation: 'A senha estava indo ao banco em texto puro. `password_hash` usa um algoritmo feito para senhas, com sal e custo embutidos. `md5` e `sha256` simples são rápidos demais e sem sal, e `base64_encode` é só codificação, não protege nada.',
    },
    {
      title: 'Chefe final: o token do e-mail',
      intro: 'Comparar valores com `==` no PHP faz conversões automáticas: textos que parecem número em notação científica, como "0e123" e "0e999", são considerados iguais. Para comparar segredos, use funções feitas para isso.',
      prompt: 'Este script confere um código de confirmação. Clique na linha com o defeito.',
      language: 'php',
      code: `<?php
declare(strict_types=1);
$esperado = '0e12345';
$recebido = $_GET['codigo'] ?? '';
if ($recebido == $esperado) {
    echo 'Código aceito';
} else {
    echo 'Código inválido';
}`,
      bugLine: 5,
      options: [
        { text: 'if (hash_equals($esperado, $recebido)) {', correct: true },
        { text: "if (strlen($recebido) === strlen($esperado) && $recebido !== '') {", correct: false },
        { text: 'if (!empty($recebido) && $recebido <= $esperado) {', correct: false },
        { text: "if (($recebido <=> $esperado) === 0 && $recebido !== '') {", correct: false },
      ],
      hint: 'Pense no que o `==` faz quando os dois lados parecem números.',
      explanation: 'No PHP, "0e12345" == "0e99999" é verdadeiro, porque as duas strings são lidas como o número zero. `hash_equals` compara string com string, sem conversão, e em tempo constante, o que também evita vazamento por diferença de tempo.',
    },
  ],
};

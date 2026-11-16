export default {
  title: 'Caça-bug de segurança web',
  summary: 'Ache a linha vulnerável em trechos de código web e escolha a correção defensiva certa.',
  phases: [
    {
      title: 'Consulta montada com texto',
      intro: 'Quando o código monta o SQL juntando texto com a entrada do usuário, a entrada pode virar parte do comando. A defesa é a consulta parametrizada: o SQL é fixo e os valores vão separados.',
      prompt: 'Clique na linha que torna a consulta vulnerável e escolha a correção.',
      language: 'python',
      code: `def buscar_usuario(conn, nome):
    cursor = conn.cursor()
    cursor.execute("SELECT id, nome FROM usuarios WHERE nome = '" + nome + "'")
    return cursor.fetchone()`,
      bugLine: 3,
      options: [
        { text: 'cursor.execute("SELECT id, nome FROM usuarios WHERE nome = ?", (nome,))', correct: true },
        { text: 'cursor.execute("SELECT id, nome FROM usuarios WHERE nome = \'" + nome.replace("\'", "") + "\'")', correct: false },
        { text: 'cursor.execute(f"SELECT id, nome FROM usuarios WHERE nome = \'{nome}\'")', correct: false },
        { text: 'cursor.execute("SELECT id, nome FROM usuarios WHERE nome = \'%s\'" % nome)', correct: false },
      ],
      hint: 'Procure a linha em que o dado do usuário entra dentro do texto do comando.',
      explanation: 'Concatenar, usar f-string ou formatar com % são formas de colocar a entrada dentro do comando SQL. Remover aspas à mão é frágil e não cobre todos os casos. Com o parâmetro `?`, o banco recebe o comando e os valores separadamente, e o valor nunca é interpretado como SQL.',
    },
    {
      title: 'Saída sem escape',
      intro: 'Inserir um dado do usuário direto no HTML deixa o navegador interpretá-lo como marcação. A defesa é codificar a saída conforme o contexto, transformando caracteres especiais em texto.',
      prompt: 'Clique na linha que devolve o dado sem tratamento e escolha a correção.',
      language: 'javascript',
      code: `const express = require('express');
const escapeHtml = require('escape-html');
const app = express();
app.get('/ola', (req, res) => {
  const nome = req.query.nome || 'visitante';
  res.send(\`<h1>Olá, \${nome}</h1>\`);
});`,
      bugLine: 6,
      options: [
        { text: 'res.send(`<h1>Olá, ${nome.toUpperCase()}</h1>`);', correct: false },
        { text: 'res.send(`<h1>Olá, ${nome.slice(0, 20)}</h1>`);', correct: false },
        { text: 'res.send(`<h1>Olá, ${escapeHtml(nome)}</h1>`);', correct: true },
      ],
      hint: 'A biblioteca de escape já foi importada, mas ainda não está sendo usada.',
      explanation: 'Mudar a caixa ou limitar o tamanho não impede que o texto contenha marcação HTML. A função de escape converte caracteres como o sinal de menor em entidades, e o navegador mostra o texto em vez de executá-lo. É o princípio da codificação de saída contra XSS.',
    },
    {
      title: 'Cadastro com hash fraco',
      intro: 'Senhas devem ser guardadas com uma função de hash feita para isso, lenta e com sal. Funções rápidas, como MD5 e SHA-1, permitem testar um número enorme de palpites por segundo.',
      prompt: 'Clique na linha que guarda a senha de forma insegura e escolha a correção.',
      language: 'php',
      code: `<?php
function cadastrar(PDO $pdo, string $email, string $senha): void {
    $hash = md5($senha);
    $stmt = $pdo->prepare('INSERT INTO usuarios (email, senha_hash) VALUES (?, ?)');
    $stmt->execute([$email, $hash]);
}`,
      bugLine: 3,
      options: [
        { text: '$hash = sha1($senha); // outro hash rápido, sem sal por usuário', correct: false },
        { text: '$hash = md5($senha . "sal-fixo-no-codigo"); // sal igual para todos os usuários', correct: false },
        { text: '$hash = base64_encode($senha); // codifica, mas qualquer pessoa decodifica', correct: false },
        { text: '$hash = password_hash($senha, PASSWORD_DEFAULT);', correct: true },
      ],
      hint: 'O banco só deve receber o resultado de uma função própria para senhas.',
      explanation: 'MD5 e SHA-1 são rápidos e sem sal por usuário; um sal fixo igual para todos não resolve. Base64 nem é hash, é só outra representação reversível. `password_hash` usa um algoritmo lento com sal aleatório embutido, e depois a conferência é feita com `password_verify`.',
    },
    {
      title: 'Segredo no código',
      intro: 'Chaves e senhas dentro do código vão parar no repositório, nos backups e nos logs de quem tiver acesso. Segredos devem vir do ambiente ou de um cofre, e o que vazou deve ser trocado.',
      prompt: 'Clique na linha que expõe o segredo e escolha a correção.',
      language: 'python',
      code: `from os import environ
from requests import post

API_KEY = "sk_live_<SEGREDO>"
URL = "https://api.pagamentos.example.com/v1/cobrancas"

def criar_cobranca(valor):
    cabecalho = {"Authorization": "Bearer " + API_KEY}
    return post(URL, json={"valor": valor}, headers=cabecalho, timeout=10)`,
      bugLine: 4,
      options: [
        { text: 'API_KEY = "sk_live_<SEGREDO>"  # TODO: remover depois', correct: false },
        { text: 'API_KEY = environ["PAGAMENTOS_API_KEY"]', correct: true },
        { text: 'API_KEY = "sk_live_" + "<SEGREDO>"', correct: false },
        { text: 'API_KEY = "<SEGREDO>"[::-1]', correct: false },
      ],
      hint: 'O objeto environ já foi importado e ainda não é usado no trecho.',
      explanation: 'Comentar, dividir o texto ou inverter a string não tira o segredo do código-fonte, e ele continua no histórico do repositório. Ler de uma variável de ambiente (ou de um cofre) separa o segredo do código. Se uma chave já foi publicada, ela também precisa ser rotacionada.',
    },
    {
      title: 'Cookie de sessão sem flags',
      intro: 'O cookie de sessão é a chave da conta. HttpOnly impede leitura por scripts da página, Secure só o envia por HTTPS e SameSite limita o envio em requisições vindas de outros sites.',
      prompt: 'Clique na linha que cria o cookie de sessão sem proteções e escolha a correção.',
      language: 'javascript',
      code: `app.post('/login', async (req, res) => {
  const usuario = await autenticar(req.body.email, req.body.senha);
  if (!usuario) {
    return res.status(401).json({ erro: 'Credenciais inválidas' });
  }
  const sessaoId = await criarSessao(usuario.id);
  res.cookie('sid', sessaoId);
  res.json({ ok: true });
});`,
      bugLine: 7,
      options: [
        { text: "res.cookie('sid', sessaoId, { path: '/', domain: 'app.example.com', maxAge: 3600000 });", correct: false },
        { text: "res.cookie('sid', sessaoId, { httpOnly: true, secure: true, sameSite: 'lax' });", correct: true },
        { text: "res.cookie('sid', sessaoId, { maxAge: 31536000000, path: '/', domain: 'app.example.com' });", correct: false },
        { text: "res.cookie('sid', sessaoId, { httpOnly: false, sameSite: 'none', maxAge: 3600000, path: '/' });", correct: false },
      ],
      hint: 'Veja quais opções são passadas ao criar o cookie: no código atual, nenhuma.',
      explanation: 'Definir o caminho ou uma validade longa não protege o cookie, e uma validade longa até piora o risco. O correto é combinar HttpOnly, Secure e SameSite, reduzindo o roubo por scripts, o envio em conexão sem HTTPS e o uso em requisições forjadas por outros sites.',
    },
    {
      title: 'Chefe: de quem é o pedido',
      intro: 'Estar logado não significa poder ver qualquer registro. O servidor precisa conferir se o recurso pertence à pessoa que pediu; sem isso, trocar o número na URL expõe dados de outros usuários.',
      prompt: 'Clique na linha em que falta a checagem de dono do recurso e escolha a correção.',
      language: 'python',
      code: `@app.route("/pedidos/<int:pedido_id>")
@login_required
def ver_pedido(pedido_id):
    # usuário já está autenticado neste ponto
    pedido = Pedido.query.get_or_404(pedido_id)
    return jsonify(pedido.to_dict())`,
      bugLine: 5,
      options: [
        { text: 'pedido = Pedido.query.get_or_404(int(str(pedido_id)))  # converte o número, mas continua sem dono', correct: false },
        { text: 'pedido = Pedido.query.filter_by(id=pedido_id, usuario_id=current_user.id).first_or_404()', correct: true },
        { text: 'pedido = Pedido.query.get_or_404(hash(pedido_id))  # só embaralha o número do pedido', correct: false },
        { text: 'pedido = Pedido.query.order_by(Pedido.id.desc()).first_or_404()  # devolve sempre o mais recente de todos', correct: false },
      ],
      hint: 'Autenticado não quer dizer autorizado: falta ligar o pedido ao usuário logado.',
      explanation: 'A rota autentica mas não autoriza: qualquer usuário logado consegue ler qualquer pedido trocando o número. Filtrar também pelo `usuario_id` do usuário atual garante que só o dono encontre o registro. As outras opções não relacionam o pedido ao usuário.',
    },
  ],
}

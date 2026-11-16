export default {
  title: "Caça-bug em Node.js",
  summary: "Ache defeitos clássicos de JavaScript e Node: ==, await esquecido, callback duplo, segredos e erros.",
  phases: [
    {
      title: "O vazio que parece zero",
      intro: "O operador `==` converte tipos antes de comparar, e isso gera surpresas: `\"\" == 0` é verdadeiro. Por isso se prefere `===` e conversões explícitas.",
      prompt: "A função diz que há estoque zerado mesmo quando o campo veio vazio. Clique na linha com o defeito.",
      language: "javascript",
      code: `function semEstoque(campo) {
  return campo == 0;
}
console.log(semEstoque("0"));  // true, correto
console.log(semEstoque(""));   // true, mas o campo está apenas vazio`,
      bugLine: 2,
      options: [
        { text: "return campo === 0;", correct: false },
        { text: "return !campo;", correct: false },
        { text: "return campo.trim() !== \"\" && Number(campo) === 0;", correct: true },
        { text: "return campo == \"0\" || campo == \"0.0\" || campo == 0.0;", correct: false }
      ],
      hint: "Texto vazio e o número zero são coisas diferentes, mas `==` as trata como iguais.",
      explanation: "Com `==`, a string vazia é convertida para o número 0 e a comparação dá verdadeiro. A correção verifica que há texto e converte explicitamente com `Number`, comparando com `===`. Comparar `campo === 0` nunca seria verdadeiro, pois o campo é texto."
    },
    {
      title: "A Promise que virou NaN",
      intro: "Uma função `async` devolve uma Promise. Sem `await`, a variável guarda a Promise e não o valor que ela vai produzir.",
      prompt: "O total sai como `NaN`. Clique na linha com o defeito.",
      language: "javascript",
      code: `function buscarPreco(produto) {
  return new Promise((resolve) => setTimeout(() => resolve(19.9), 10));
}
async function total(produto, qtd) {
  const preco = buscarPreco(produto);
  return preco * qtd;
}
total("caneta", 3).then(console.log);`,
      bugLine: 5,
      options: [
        { text: "const preco = buscarPreco(produto).then();", correct: false },
        { text: "const preco = await buscarPreco(produto);", correct: true },
        { text: "const preco = Promise.resolve(buscarPreco(produto));", correct: false }
      ],
      hint: "O que `preco` guarda nessa linha: um número ou algo que ainda vai virar número?",
      explanation: "`buscarPreco` devolve uma Promise. Multiplicar uma Promise por um número resulta em `NaN`. Com `await`, a função espera a Promise resolver e `preco` recebe o valor 19.9. As outras opções continuam entregando uma Promise, não o número."
    },
    {
      title: "Duas respostas para uma pergunta",
      intro: "Num callback no estilo Node, `callback(erro, resultado)` deve ser chamado uma única vez. Chamar de novo causa execuções duplicadas e bugs difíceis de achar.",
      prompt: "Com idade inválida, o callback roda duas vezes. Clique na linha com o defeito.",
      language: "javascript",
      code: `function validar(idade, callback) {
  if (idade < 0) {
    callback(new Error("idade inválida"));
  }
  callback(null, idade);
}
validar(-1, (erro, valor) => console.log(erro ? "erro" : "ok " + valor));`,
      bugLine: 3,
      options: [
        { text: "callback(new Error(\"idade inválida\"), null);", correct: false },
        { text: "return callback(new Error(\"idade inválida\"));", correct: true },
        { text: "callback(new Error(\"idade inválida\")); callback = null;", correct: false },
        { text: "else callback(new Error(\"idade inválida\"));", correct: false }
      ],
      hint: "Depois de chamar o callback de erro, a função continua executando as linhas seguintes.",
      explanation: "Sem `return`, a execução segue e chega ao `callback(null, idade)`, que roda de novo. Usar `return callback(...)` encerra a função logo após avisar o erro. Atribuir `null` ao callback ainda deixaria a chamada seguinte quebrar, e `else` solto nessa posição nem é sintaxe válida."
    },
    {
      title: "Corpo que derruba o servidor",
      intro: "Dados que vêm de fora, como o corpo de uma requisição, podem estar malformados. `JSON.parse` lança uma exceção com JSON inválido, e uma exceção não tratada pode derrubar o processo.",
      prompt: "Um JSON inválido enviado por qualquer cliente derruba o servidor. Clique na linha com o defeito.",
      language: "javascript",
      code: `const http = require("http");
const servidor = http.createServer((req, res) => {
  let corpo = "";
  req.on("data", (parte) => { corpo += parte; });
  req.on("end", () => {
    const dados = JSON.parse(corpo);
    res.end("ok " + dados.nome);
  });
});
servidor.listen(3000);`,
      bugLine: 6,
      options: [
        { text: "const dados = JSON.parse(corpo || \"{}\");", correct: false },
        { text: "let dados; try { dados = JSON.parse(corpo); } catch { return res.writeHead(400).end(\"JSON inválido\"); }", correct: true },
        { text: "const dados = JSON.parse(String(corpo).trim());", correct: false }
      ],
      hint: "Pense no que acontece quando o texto recebido não é um JSON bem formado.",
      explanation: "Corpo inválido faz `JSON.parse` lançar `SyntaxError` dentro de um callback, e a exceção não tratada encerra o processo. Envolver o parse em `try/catch` e responder 400 trata a entrada ruim. As outras opções só mudam o texto, mas um JSON quebrado continua lançando o erro."
    },
    {
      title: "A chave que mora no código",
      intro: "Segredos, como chaves de assinatura, não devem ficar escritos no código: quem tem acesso ao repositório passa a ter a chave. O recomendado é lê-los de variáveis de ambiente.",
      prompt: "Há um segredo exposto no código-fonte. Clique na linha com o defeito.",
      language: "javascript",
      code: `const crypto = require("crypto");
const CHAVE = "chave-fixa-no-codigo";
function assinar(texto) {
  return crypto.createHmac("sha256", CHAVE).update(texto).digest("hex");
}
console.log(assinar("pedido-123"));`,
      bugLine: 2,
      options: [
        { text: "const CHAVE = Buffer.from(\"chave-fixa-no-codigo\").toString(\"base64\");", correct: false },
        { text: "const CHAVE = \"chave-fixa-no-codigo\".toUpperCase();", correct: false },
        { text: "const CHAVE = process.env.CHAVE_ASSINATURA;", correct: true },
        { text: "const CHAVE = \"chave-fixa-no-codigo\"; // não divulgar", correct: false }
      ],
      hint: "Qual correção tira o valor do arquivo de código?",
      explanation: "Transformar o texto (base64, maiúsculas) ou comentar não esconde nada: o segredo continua no repositório. Lendo de `process.env`, o valor fica no ambiente de execução e pode ser trocado sem alterar o código. Em desenvolvimento, usa-se um arquivo `.env` fora do controle de versão."
    },
    {
      title: "Chefe: o forEach que não espera",
      intro: "`forEach` não espera funções `async`: ele dispara todas e segue em frente. Para aguardar várias tarefas assíncronas, use `await Promise.all(...)` com `map`, ou um laço `for...of` com `await`.",
      prompt: "Ele imprime \"todos salvos\" antes de os itens serem salvos. Clique na linha com o defeito.",
      language: "javascript",
      code: `const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
async function salvar(item) { await esperar(5); console.log("salvo", item); }
async function salvarTodos(itens) {
  itens.forEach(async (item) => { await salvar(item); });
  console.log("todos salvos");
}
salvarTodos(["a", "b"]);`,
      bugLine: 4,
      options: [
        { text: "itens.forEach(async (item) => { salvar(item); });", correct: false },
        { text: "await itens.forEach(async (item) => { await salvar(item); });", correct: false },
        { text: "await Promise.all(itens.map((item) => salvar(item)));", correct: true },
        { text: "itens.map(async (item) => { await salvar(item); });", correct: false }
      ],
      hint: "Quem está esperando as Promises criadas dentro do laço terminarem?",
      explanation: "`forEach` ignora o retorno do callback, então as Promises ficam soltas e a próxima linha roda de imediato. `await` sobre `forEach` não ajuda, pois ele devolve `undefined`. Com `Promise.all(itens.map(...))` obtém-se uma Promise única que só resolve quando todas terminam, e o `await` aguarda por ela."
    }
  ]
};

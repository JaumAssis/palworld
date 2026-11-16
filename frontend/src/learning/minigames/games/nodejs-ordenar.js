export default {
  title: "A jornada no Node.js",
  summary: "Ordene projetos npm, requisições, event loop, middlewares e encerramento de um servidor Node.",
  phases: [
    {
      title: "Do zero ao primeiro script",
      intro: "Um projeto Node começa numa pasta com um `package.json`, que registra o nome do projeto e suas dependências. O `npm install` baixa pacotes para essa pasta, e o `node` executa o arquivo.",
      prompt: "Coloque na ordem os passos para criar um projeto que usa um pacote do npm e executá-lo.",
      items: [
        "Criar a pasta do projeto",
        "Rodar `npm init -y` dentro da pasta para gerar o `package.json`",
        "Instalar a dependência com `npm install nome-do-pacote`",
        "Importar o pacote no código com `require` e escrever a lógica",
        "Executar o arquivo com `node index.js`"
      ],
      hint: "O código só consegue importar um pacote depois que ele foi instalado.",
      explanation: "Primeiro existe a pasta, depois o `package.json` que descreve o projeto. A dependência precisa estar instalada em `node_modules` antes de o código dar `require` nela, senão o Node reclama que não encontra o módulo. Só no fim se executa o arquivo."
    },
    {
      title: "A vida de uma requisição",
      intro: "Um servidor HTTP em Node fica esperando conexões. Quando uma requisição chega, o Node chama a sua função de tratamento (handler), que deve montar e enviar uma resposta.",
      prompt: "Ordene o ciclo de uma requisição HTTP dentro de um servidor Node.",
      items: [
        "O cliente envia a requisição (método, caminho e cabeçalhos)",
        "O servidor Node recebe a requisição e chama o handler",
        "O handler lê a rota e os dados da requisição",
        "O handler executa a lógica (por exemplo, consulta o banco)",
        "O handler monta a resposta com status e corpo",
        "O servidor envia a resposta ao cliente"
      ],
      hint: "A resposta só pode ser montada depois que a lógica terminou.",
      explanation: "Tudo começa no cliente. O servidor recebe e aciona o handler, que primeiro entende o que foi pedido, depois executa a lógica necessária e só então sabe qual status e corpo devolver. O envio da resposta encerra o ciclo."
    },
    {
      title: "Quem imprime primeiro?",
      intro: "O Node roda o código síncrono até o fim. Depois, as microtarefas (como `.then` de uma Promise) rodam antes dos timers, mesmo com `setTimeout` de 0 ms.",
      prompt: "Considere: `console.log(\"1\"); setTimeout(() => console.log(\"2\"), 0); Promise.resolve().then(() => console.log(\"3\")); console.log(\"4\");`. Ordene as saídas, da primeira à última impressa.",
      items: [
        "Imprime 1 (código síncrono)",
        "Imprime 4 (código síncrono)",
        "Imprime 3 (microtarefa da Promise)",
        "Imprime 2 (callback do `setTimeout`)"
      ],
      hint: "Todo o código síncrono vem antes de qualquer callback agendado.",
      explanation: "As linhas síncronas (1 e 4) ocupam a pilha primeiro. Quando ela esvazia, o event loop executa as microtarefas, como o `.then`, que imprime 3. Só depois o callback do timer roda, mesmo com 0 ms, e imprime 2."
    },
    {
      title: "Fila de middlewares",
      intro: "Em frameworks como o Express, cada requisição passa pelos middlewares na ordem em que foram registrados. Um middleware pode responder ou chamar `next()` para passar adiante.",
      prompt: "Coloque os middlewares de um servidor Express na ordem em que devem ser registrados.",
      items: [
        "Leitura do corpo JSON (`express.json()`)",
        "Autenticação (confere o token)",
        "Rotas da API",
        "Tratador de rota não encontrada (404)",
        "Tratador de erros (recebe `err, req, res, next`)"
      ],
      hint: "O que atende o caso geral (404 e erros) fica depois das rotas.",
      explanation: "O corpo precisa ser lido antes de qualquer coisa que o use, e a autenticação deve barrar a requisição antes de chegar às rotas. O 404 vem depois das rotas, pois só deve responder se nenhuma casou, e o tratador de erros fica por último para capturar falhas de todos os anteriores."
    },
    {
      title: "Desligando sem perder nada",
      intro: "Quando o sistema pede para o processo terminar (sinal `SIGTERM`), um servidor bem feito faz um encerramento gracioso: termina o que está em andamento antes de sair.",
      prompt: "Ordene os passos de um encerramento gracioso de um servidor Node.",
      items: [
        "Receber o sinal `SIGTERM`",
        "Parar de aceitar novas conexões com `server.close()`",
        "Esperar as requisições em andamento terminarem",
        "Fechar as conexões com o banco de dados",
        "Encerrar o processo com `process.exit(0)`"
      ],
      hint: "Recursos como o banco só podem ser fechados quando ninguém mais os usa.",
      explanation: "Primeiro o servidor deixa de aceitar trabalho novo, para a fila não crescer. Depois espera o que já começou terminar. Só então fecha o banco, que essas requisições ainda poderiam usar, e por fim encerra o processo."
    },
    {
      title: "Chefe: o login completo",
      intro: "Um login seguro valida a entrada, nunca compara senhas em texto puro (guarda-se um hash) e devolve um token. Cada passo depende do anterior.",
      prompt: "Ordene o fluxo de uma rota de login no servidor.",
      items: [
        "Receber o e-mail e a senha no corpo da requisição",
        "Validar o formato dos dados recebidos",
        "Buscar a pessoa no banco pelo e-mail",
        "Comparar a senha informada com o hash armazenado",
        "Gerar o token de acesso",
        "Responder com o token e status 200"
      ],
      hint: "Só dá para comparar a senha depois de ter o registro da pessoa.",
      explanation: "Os dados chegam e são validados antes de qualquer consulta, para não processar lixo. Com o registro encontrado, compara-se a senha com o hash guardado. Somente após a comparação bem-sucedida o token é gerado e enviado na resposta."
    }
  ]
};

export default {
  title: "Organizando o mundo Node",
  summary: "Classifique conceitos de Node.js: síncrono, módulos, package.json, tipos e boas práticas de segurança.",
  phases: [
    {
      title: "Trava ou não trava?",
      intro: "Operações síncronas seguram a execução até terminarem, bloqueando o event loop. As assíncronas começam o trabalho e avisam depois (callback, Promise ou `await`), deixando o Node livre para outras tarefas.",
      prompt: "Coloque cada operação na caixa certa.",
      buckets: ["Síncrono (bloqueia)", "Assíncrono (não bloqueia)"],
      items: [
        { text: "`fs.readFileSync(\"dados.txt\")`", bucket: 0, why: "O sufixo Sync indica que o programa espera a leitura terminar." },
        { text: "`fs.promises.readFile(\"dados.txt\")`", bucket: 1, why: "Devolve uma Promise e libera o event loop enquanto lê." },
        { text: "`setTimeout(callback, 1000)`", bucket: 1, why: "Agenda o callback e segue em frente sem esperar." },
        { text: "`JSON.parse(texto)`", bucket: 0, why: "Roda por inteiro na hora, sem agendar nada." },
        { text: "`await consultarBanco()`", bucket: 1, why: "Espera o resultado sem travar as outras tarefas do Node." },
        { text: "Um laço `for` que soma 1 bilhão de números", bucket: 0, why: "Ocupa a pilha até acabar e nada mais roda nesse tempo." },
        { text: "`fs.writeFileSync(\"log.txt\", linha)`", bucket: 0, why: "A gravação bloqueia até concluir." }
      ],
      hint: "Procure o sufixo Sync e as palavras await, Promise ou callback.",
      explanation: "Código síncrono executa até o fim antes de o programa seguir, então uma operação longa congela o servidor inteiro. As formas assíncronas delegam a espera e retomam depois, por isso um servidor Node as prefere para disco e rede."
    },
    {
      title: "De casa ou de fora",
      intro: "Módulos nativos vêm junto com o Node e não precisam de instalação. Pacotes do npm são código de terceiros que você baixa com `npm install` e passam a constar no `package.json`.",
      prompt: "Separe o que já vem no Node do que precisa ser instalado.",
      buckets: ["Módulo nativo", "Pacote do npm"],
      items: [
        { text: "`fs`", bucket: 0, why: "Módulo nativo para trabalhar com arquivos." },
        { text: "`path`", bucket: 0, why: "Módulo nativo para montar caminhos de arquivos." },
        { text: "`http`", bucket: 0, why: "Módulo nativo que cria servidores e clientes HTTP." },
        { text: "`crypto`", bucket: 0, why: "Módulo nativo com funções de criptografia." },
        { text: "`express`", bucket: 1, why: "Framework de terceiros, instalado com `npm install`." },
        { text: "`lodash`", bucket: 1, why: "Biblioteca de utilidades publicada no npm." },
        { text: "`axios`", bucket: 1, why: "Cliente HTTP de terceiros, instalado pelo npm." },
        { text: "`dotenv`", bucket: 1, why: "Pacote do npm que carrega variáveis de um arquivo `.env`." }
      ],
      hint: "Se aparece em `dependencies` depois de instalar, não é nativo.",
      explanation: "Módulos nativos fazem parte do Node e são importados direto. Pacotes do npm precisam ser baixados, ficam em `node_modules` e são registrados no `package.json`, de modo que outra pessoa consiga reinstalá-los."
    },
    {
      title: "CommonJS ou ESM",
      intro: "O Node tem dois sistemas de módulos. O CommonJS usa `require` e `module.exports`; o ESM (módulos do JavaScript moderno) usa `import` e `export`.",
      prompt: "Em qual sistema de módulos cada trecho é escrito?",
      buckets: ["CommonJS", "ESM"],
      items: [
        { text: "`const fs = require(\"fs\");`", bucket: 0, why: "`require` é a forma de importar do CommonJS." },
        { text: "`module.exports = soma;`", bucket: 0, why: "`module.exports` exporta no CommonJS." },
        { text: "`exports.dobro = (n) => n * 2;`", bucket: 0, why: "Atribuir a `exports` também é CommonJS." },
        { text: "`import fs from \"fs\";`", bucket: 1, why: "`import ... from` é a sintaxe do ESM." },
        { text: "`export default soma;`", bucket: 1, why: "`export default` é exportação do ESM." },
        { text: "`export const PI = 3.14;`", bucket: 1, why: "`export` nomeado pertence ao ESM." },
        { text: "`import.meta.url`", bucket: 1, why: "`import.meta` só existe em módulos ESM." },
        { text: "`__dirname`", bucket: 0, why: "Variável disponível no CommonJS; não existe em ESM." }
      ],
      hint: "`require` e `module` são do CommonJS; `import` e `export` são do ESM.",
      explanation: "Cada sistema tem sua sintaxe própria. Variáveis como `__dirname` e `module` fazem parte do CommonJS, enquanto `import.meta` e `import`/`export` são do ESM. Misturar as duas sintaxes no mesmo arquivo gera erro."
    },
    {
      title: "Cada coisa no seu lugar",
      intro: "No `package.json`, `dependencies` lista o que o programa precisa para rodar em produção e `devDependencies` o que só serve no desenvolvimento. Arquivos que não devem ir para o repositório entram no `.gitignore`.",
      prompt: "Para onde vai cada item?",
      buckets: ["dependencies", "devDependencies", ".gitignore"],
      items: [
        { text: "`express`, que o servidor usa em produção", bucket: 0, why: "O código em produção importa o pacote, então é dependência." },
        { text: "Driver do banco usado pela aplicação", bucket: 0, why: "A aplicação precisa dele para funcionar em produção." },
        { text: "`jest`, usado só para rodar testes", bucket: 1, why: "Só é necessário durante o desenvolvimento." },
        { text: "`nodemon`, que reinicia o servidor ao salvar", bucket: 1, why: "Ferramenta de conforto no desenvolvimento." },
        { text: "`eslint`, que revisa o estilo do código", bucket: 1, why: "Ferramenta de desenvolvimento, não roda em produção." },
        { text: "A pasta `node_modules/`", bucket: 2, why: "Pode ser recriada com `npm install`; não se versiona." },
        { text: "O arquivo `.env` com as senhas", bucket: 2, why: "Contém segredos que nunca devem ir para o repositório." },
        { text: "Arquivos de log `*.log`", bucket: 2, why: "São gerados na execução e não fazem parte do código." }
      ],
      hint: "Pergunte: o servidor em produção precisa disso, só quem programa usa, ou nem deve ser versionado?",
      explanation: "Dependências de produção ficam em `dependencies`; ferramentas de teste e formatação ficam em `devDependencies`. Pastas recriáveis e arquivos com segredos ou gerados na execução vão para o `.gitignore`."
    },
    {
      title: "Valor ou referência",
      intro: "Em JavaScript, tipos primitivos (texto, número, booleano, `undefined`) guardam o valor em si. Objetos, arrays e funções são referências: duas variáveis podem apontar para o mesmo objeto.",
      prompt: "Classifique cada valor.",
      buckets: ["Primitivo", "Objeto (referência)"],
      items: [
        { text: "`\"olá\"`", bucket: 0, why: "Texto (string) é primitivo." },
        { text: "`42`", bucket: 0, why: "Número é primitivo." },
        { text: "`true`", bucket: 0, why: "Booleano é primitivo." },
        { text: "`undefined`", bucket: 0, why: "É um valor primitivo." },
        { text: "`[1, 2, 3]`", bucket: 1, why: "Arrays são objetos." },
        { text: "`{ nome: \"Maria Exemplo\" }`", bucket: 1, why: "Um objeto literal é referência." },
        { text: "`new Map()`", bucket: 1, why: "Map é um objeto." },
        { text: "`new Date()`", bucket: 1, why: "Date é um objeto." }
      ],
      hint: "Se foi criado com `new`, colchetes ou chaves, é um objeto.",
      explanation: "Primitivos são copiados por valor: alterar a cópia não muda o original. Objetos são passados por referência, então mudar o conteúdo por uma variável aparece em todas as que apontam para ele, o que explica muitos bugs de mutação."
    },
    {
      title: "Chefe: segura ou arriscada?",
      intro: "Aplicações Node seguras mantêm segredos fora do código, validam toda entrada e tratam erros. Atalhos comuns abrem brechas de segurança ou derrubam o processo.",
      prompt: "Classifique cada prática.",
      buckets: ["Prática segura", "Prática arriscada"],
      items: [
        { text: "Ler a chave de `process.env.CHAVE_API`", bucket: 0, why: "O segredo fica fora do código-fonte." },
        { text: "Escrever a senha do banco direto no `index.js`", bucket: 1, why: "O segredo vai para o repositório e para quem ler o código." },
        { text: "Usar `eval()` no texto enviado por quem usa o sistema", bucket: 1, why: "Executa como código o que veio de fora." },
        { text: "Usar consulta parametrizada no banco", bucket: 0, why: "Separa os dados do comando e evita injeção de SQL." },
        { text: "Montar o SQL concatenando a entrada da pessoa", bucket: 1, why: "Permite injeção de SQL." },
        { text: "Envolver `JSON.parse` de entrada externa em `try/catch`", bucket: 0, why: "Entrada inválida não derruba o processo." },
        { text: "Versionar o arquivo `.env` com segredos", bucket: 1, why: "Expõe os segredos a todo o histórico do repositório." },
        { text: "Validar o corpo da requisição antes de usá-lo", bucket: 0, why: "Rejeita dados malformados logo na entrada." }
      ],
      hint: "Segredo, entrada externa e consulta ao banco merecem cuidado.",
      explanation: "A regra de ouro é nunca confiar em dados externos: valide, trate erros e use consultas parametrizadas. Segredos pertencem ao ambiente (variáveis de ambiente), nunca ao código nem ao repositório."
    }
  ]
};

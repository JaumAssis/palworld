export default {
  title: "Caça-bug em C#",
  summary: "Ache erros clássicos: null, = x ==, string imutável, off-by-one, using e await.",
  phases: [
    {
      title: "Referência nula",
      intro: "Uma variável `string` pode guardar `null`. Chamar um membro dela, como `.Length`, lança `NullReferenceException` em tempo de execução.",
      prompt: "Este programa quebra ao rodar. Clique na linha com o problema e escolha a correção.",
      language: "csharp",
      code: `using System;
class Program
{
    static void Main()
    {
        string? nome = null;
        Console.WriteLine("Calculando o tamanho do nome");
        Console.WriteLine(nome.Length);
    }
}`,
      bugLine: 8,
      options: [
        { text: "Console.WriteLine(nome!.Length);", correct: false },
        { text: "Console.WriteLine(nome.Length ?? 0);", correct: false },
        { text: "Console.WriteLine((nome == null).Length);", correct: false },
        { text: "Console.WriteLine(nome?.Length ?? 0);", correct: true }
      ],
      hint: "A variável vale `null` quando `.Length` é chamado.",
      explanation: "`nome` é `null`, então `nome.Length` lança `NullReferenceException`. O operador `?.` só acessa `Length` se `nome` não for nulo e `?? 0` fornece um valor padrão. O `!` apenas silencia o aviso do compilador, sem evitar o erro."
    },
    {
      title: "Atribuição no lugar de comparação",
      intro: "Em C#, `=` atribui um valor e `==` compara dois valores. Em um `if`, a condição precisa ser `bool`.",
      prompt: "Este código não compila. Clique na linha com o problema e escolha a correção.",
      language: "csharp",
      code: `using System;
class Program
{
    static void Main()
    {
        int idade = 18;
        if (idade = 18)
        {
            Console.WriteLine("Tem exatamente 18 anos");
        }
    }
}`,
      bugLine: 7,
      options: [
        { text: "if (idade != 18)", correct: false },
        { text: "if (idade == 18)", correct: true },
        { text: "if (idade === 18)", correct: false },
        { text: "if (idade := 18)", correct: false }
      ],
      hint: "O `if` precisa de uma comparação, não de uma atribuição.",
      explanation: "`idade = 18` é uma atribuição e resulta em `int`, mas o `if` exige `bool`, então o compilador recusa. Para comparar igualdade usa-se `==`. `!=` inverteria a lógica e `===` e `:=` não existem em C#."
    },
    {
      title: "String é imutável",
      intro: "Strings em C# são imutáveis: métodos como `Trim()` não alteram a string original, eles devolvem uma nova. É preciso guardar o retorno.",
      prompt: "O programa imprime o texto com os espaços de antes. Clique na linha com o problema e escolha a correção.",
      language: "csharp",
      code: `using System;
class Program
{
    static void Main()
    {
        string texto = "  Olá Mundo  ";
        texto.Trim();
        Console.WriteLine($"[{texto}]");
    }
}`,
      bugLine: 7,
      options: [
        { text: "texto.Trim;", correct: false },
        { text: "texto.TrimAll();", correct: false },
        { text: "texto = texto.Trim();", correct: true },
        { text: "texto.Trim().ToString();", correct: false }
      ],
      hint: "O resultado de `Trim()` está sendo jogado fora.",
      explanation: "Como `string` é imutável, `Trim()` devolve uma nova string e deixa `texto` intacto. A linha ignora esse retorno. Atribuir `texto = texto.Trim();` faz a variável passar a apontar para a string já aparada."
    },
    {
      title: "Off-by-one no for",
      intro: "Um array de tamanho `n` tem índices de `0` até `n - 1`. Acessar o índice `n` lança `IndexOutOfRangeException`.",
      prompt: "O programa quebra ao somar as notas. Clique na linha com o problema e escolha a correção.",
      language: "csharp",
      code: `using System;
class Program
{
    static void Main()
    {
        int[] notas = { 7, 8, 9 };
        int soma = 0;
        for (int i = 0; i <= notas.Length; i++)
        {
            soma += notas[i];
        }
        Console.WriteLine(soma);
    }
}`,
      bugLine: 8,
      options: [
        { text: "for (int i = 0; i < notas.Length - 1; i++)", correct: false },
        { text: "for (int i = 0; i <= notas.Length - 2; i++)", correct: false },
        { text: "for (int i = 0; i < notas.Length; i++)", correct: true },
        { text: "for (int i = 0; i <= notas.Length(); i++)", correct: false }
      ],
      hint: "Quantos índices válidos tem um array de 3 elementos?",
      explanation: "Com `<=`, `i` chega a `notas.Length` (3), que não é um índice válido, pois os índices vão de 0 a 2. O correto é `i < notas.Length`. As opções com `- 1` ou `- 2` deixariam de somar o último elemento."
    },
    {
      title: "IDisposable sem using",
      intro: "Tipos como `StreamReader` seguram recursos externos (arquivos). Eles implementam `IDisposable`, e o `using` garante que `Dispose()` seja chamado ao fim do escopo.",
      prompt: "O arquivo fica aberto depois de ser lido. Clique na linha com o problema e escolha a correção.",
      language: "csharp",
      code: `using System;
using System.IO;
class Program
{
    static void Main()
    {
        var leitor = new StreamReader("dados.txt");
        string conteudo = leitor.ReadToEnd();
        Console.WriteLine(conteudo.Length);
    }
}`,
      bugLine: 7,
      options: [
        { text: "var leitor = new StreamReader(\"dados.txt\", true);", correct: false },
        { text: "var leitor = StreamReader.Create(\"dados.txt\");", correct: false },
        { text: "using var leitor = new StreamReader(\"dados.txt\");", correct: true },
        { text: "var leitor = new StreamReader(\"dados.txt\"); leitor = null;", correct: false }
      ],
      hint: "Quem abre o recurso precisa garantir que ele seja liberado.",
      explanation: "`StreamReader` é `IDisposable`: sem `Dispose()`, o arquivo pode ficar aberto até o GC agir. Declarar com `using var` chama `Dispose()` automaticamente ao fim do escopo. Atribuir `null` não libera o recurso."
    },
    {
      title: "async sem await",
      intro: "Chamar um método assíncrono sem `await` apenas inicia a `Task`: o código seguinte roda sem esperar o término da operação.",
      prompt: "A mensagem final aparece imediatamente, sem esperar 1 segundo. Clique na linha com o problema e escolha a correção.",
      language: "csharp",
      code: `using System;
using System.Threading.Tasks;
class Program
{
    static async Task Main()
    {
        Console.WriteLine("Início");
        Task.Delay(1000);
        Console.WriteLine("Fim, após 1 segundo");
    }
}`,
      bugLine: 8,
      options: [
        { text: "Task.Delay(1000).ContinueWith(_ => { });", correct: false },
        { text: "await Task.Delay(1000);", correct: true },
        { text: "return Task.Delay(1000);", correct: false },
        { text: "async Task.Delay(1000);", correct: false }
      ],
      hint: "Nada está aguardando o término da `Task` criada.",
      explanation: "`Task.Delay(1000)` cria uma tarefa, mas sem `await` o método segue em frente na hora. Com `await Task.Delay(1000);`, o método só continua após o atraso, sem bloquear a thread. `ContinueWith` também não faz o método esperar."
    }
  ]
};

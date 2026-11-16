export default {
  title: "C# e .NET passo a passo",
  summary: "Ordene compilação, projetos, vida de objetos, LINQ, async e exceções em C#.",
  phases: [
    {
      title: "Do código à execução",
      intro: "O C# não vira código de máquina direto. O compilador gera uma linguagem intermediária (IL), e o runtime do .NET a converte em código de máquina na hora de executar.",
      prompt: "Ordene o caminho de um programa C# até rodar.",
      items: [
        "Escrever o código-fonte em C#",
        "O compilador traduz o código para IL",
        "O IL é empacotado em um assembly (.dll ou .exe)",
        "O runtime do .NET carrega o assembly",
        "O compilador JIT converte o IL em código de máquina",
        "O programa executa"
      ],
      hint: "A conversão para código de máquina acontece só no momento da execução.",
      explanation: "O compilador produz IL e o guarda em um assembly. Ao rodar, o runtime carrega esse assembly e o JIT compila o IL para código de máquina do processador atual. Só então o programa de fato executa."
    },
    {
      title: "Criando um projeto console",
      intro: "A CLI `dotnet` cria, compila e executa projetos. Um projeto console tem um arquivo `Program.cs` com o ponto de entrada.",
      prompt: "Ordene os passos para criar e executar um projeto de console.",
      items: [
        "Rodar `dotnet new console -n Ola` para criar o projeto",
        "Entrar na pasta com `cd Ola`",
        "Editar o código em `Program.cs`",
        "Rodar `dotnet build` para compilar",
        "Rodar `dotnet run` para executar"
      ],
      hint: "O projeto precisa existir e você precisa estar dentro da pasta dele.",
      explanation: "Primeiro o projeto é criado com `dotnet new`, depois você entra na pasta, escreve o código, compila para checar erros e por fim executa com `dotnet run`."
    },
    {
      title: "Vida de um objeto",
      intro: "Objetos de classe são criados com `new` e ficam no heap. Você não os libera manualmente: o coletor de lixo (GC) recupera a memória quando ninguém mais consegue alcançá-los.",
      prompt: "Ordene o ciclo de vida de um objeto `Cliente` até a memória ser recuperada.",
      items: [
        "`new Cliente()` aloca o objeto no heap",
        "O construtor inicializa o objeto",
        "Uma variável de referência passa a apontar para ele",
        "O código usa o objeto",
        "A última referência some (sai de escopo)",
        "O GC percebe que o objeto é inalcançável",
        "O GC recupera a memória"
      ],
      hint: "O GC só age depois que não resta nenhuma referência ao objeto.",
      explanation: "O objeto é alocado, construído e referenciado. Enquanto há referência, ele vive. Quando a última some, ele fica inalcançável, e o GC, em algum momento, libera a memória dele."
    },
    {
      title: "Uma consulta LINQ",
      intro: "Em LINQ, `Where` e `Select` só descrevem a consulta (execução adiada). Ela de fato roda quando você materializa o resultado, por exemplo com `ToList()` ou um `foreach`.",
      prompt: "Ordene o que acontece ao escrever e executar uma consulta LINQ.",
      items: [
        "Criar a coleção de origem, como uma `List<int>`",
        "Escrever a consulta com `Where` e `Select` (nada executa ainda)",
        "Chamar `ToList()` sobre a consulta",
        "A origem é percorrida aplicando `Where` e `Select`",
        "O resultado fica guardado em uma nova lista"
      ],
      hint: "A consulta só roda quando algo pede o resultado.",
      explanation: "Montar a consulta apenas registra o que deve ser feito. Ao chamar `ToList()`, a execução adiada dispara: a origem é percorrida, cada item passa pelos operadores e o resultado é guardado na lista."
    },
    {
      title: "Fluxo do async/await",
      intro: "`await` aguarda uma operação assíncrona sem bloquear a thread: o método pausa, devolve o controle ao chamador e continua quando a operação termina.",
      prompt: "Ordene o que acontece em um método `async` que usa `await`.",
      items: [
        "O método `async` chama a operação e chega ao `await`",
        "A operação começa a executar e ainda não terminou",
        "Como ela não terminou, o `await` devolve o controle ao chamador e a thread fica livre",
        "A operação termina",
        "O método continua a partir da linha após o `await`",
        "A `Task` do método é concluída com o resultado"
      ],
      hint: "A thread fica livre enquanto a operação ainda não terminou.",
      explanation: "O `await` não bloqueia: ele suspende o método e libera a thread. Quando a operação conclui, a execução retoma logo após o `await` e, no fim, a `Task` do método é marcada como concluída."
    },
    {
      title: "try, catch e finally",
      intro: "Em C#, o bloco `try` executa o código que pode falhar. Se uma exceção ocorre, o `catch` compatível a trata, e o `finally` roda sempre, com ou sem erro.",
      prompt: "Ordene a execução de um `try/catch/finally` em que uma exceção é lançada.",
      items: [
        "O bloco `try` começa a executar",
        "Uma exceção é lançada em uma linha do `try`",
        "O restante do `try` é ignorado e o runtime procura um `catch` compatível",
        "O `catch` correspondente executa",
        "O `finally` executa",
        "A execução segue com o código depois do bloco"
      ],
      hint: "O `finally` é o último bloco a rodar antes de a execução seguir.",
      explanation: "Ao lançar a exceção, o restante do `try` é abandonado e o runtime busca o `catch` que trate aquele tipo. Depois do `catch`, o `finally` sempre roda, útil para liberar recursos, e só então o fluxo normal continua."
    }
  ]
};

export default {
  title: "Classifique conceitos de C#",
  summary: "Separe tipos valor x referência, acesso, coleções, LINQ e stack x heap.",
  phases: [
    {
      title: "Valor ou referência",
      intro: "Tipos valor (como `int` e `struct`) guardam o dado diretamente na variável, e a atribuição copia. Tipos referência (como `class`) guardam um endereço para o objeto, e a atribuição copia só o endereço.",
      prompt: "Classifique cada tipo.",
      buckets: ["Tipo valor", "Tipo referência"],
      items: [
        { text: "int", bucket: 0, why: "Tipos numéricos básicos são tipos valor." },
        { text: "bool", bucket: 0, why: "`bool` é um tipo valor." },
        { text: "struct Ponto", bucket: 0, why: "`struct` define um tipo valor." },
        { text: "enum Cor", bucket: 0, why: "Enums são tipos valor." },
        { text: "class Cliente", bucket: 1, why: "`class` define um tipo referência." },
        { text: "string", bucket: 1, why: "`string` é um tipo referência (imutável)." },
        { text: "int[]", bucket: 1, why: "Arrays são sempre tipos referência." },
        { text: "List<int>", bucket: 1, why: "`List<T>` é uma classe, portanto referência." }
      ],
      hint: "`struct` e `enum` copiam o dado; `class`, arrays e `string` guardam um endereço.",
      explanation: "A diferença aparece na atribuição: tipos valor são copiados por inteiro, tipos referência compartilham o mesmo objeto. Arrays e `string` são referências, mesmo guardando valores simples."
    },
    {
      title: "Modificadores de acesso",
      intro: "Modificadores de acesso controlam quem enxerga um membro: `public` é visível a todos, `private` só dentro da própria classe e `protected` na classe e nas derivadas.",
      prompt: "Qual modificador descreve cada visibilidade?",
      buckets: ["public", "private", "protected"],
      items: [
        { text: "Visível para qualquer código que use a classe", bucket: 0, why: "Esse é o alcance de `public`." },
        { text: "Um método que `Program` chama em um objeto `Cliente`, sem restrição", bucket: 0, why: "`public` não restringe o acesso." },
        { text: "Visível somente dentro da própria classe", bucket: 1, why: "Esse é o alcance de `private`." },
        { text: "Padrão dos campos de uma classe quando nada é escrito", bucket: 1, why: "Membros de classe sem modificador são `private`." },
        { text: "Visível na classe e nas classes derivadas", bucket: 2, why: "Esse é o alcance de `protected`." },
        { text: "`Cachorro : Animal` acessa o membro de `Animal`, mas `Program` não", bucket: 2, why: "É exatamente o papel de `protected`." }
      ],
      hint: "Pergunte quem precisa enxergar: todos, só a classe ou também as filhas.",
      explanation: "Encapsular é esconder o que não precisa ser exposto. Use `private` por padrão, `protected` para o que as classes filhas precisam e `public` apenas para a interface oferecida a todos."
    },
    {
      title: "Qual coleção usar",
      intro: "`List<T>` guarda itens em sequência e permite acesso por posição. `Dictionary<TKey,TValue>` associa chaves a valores. `HashSet<T>` guarda itens sem repetição.",
      prompt: "Escolha a coleção ideal para cada necessidade.",
      buckets: ["List<T>", "Dictionary<TKey,TValue>", "HashSet<T>"],
      items: [
        { text: "Acessar o terceiro item por `lista[2]`", bucket: 0, why: "`List<T>` oferece acesso por índice." },
        { text: "Guardar itens em sequência, aceitando repetidos", bucket: 0, why: "`List<T>` mantém a ordem e permite duplicatas." },
        { text: "Consultar o preço de um produto pelo código", bucket: 1, why: "Chave (código) associada a valor (preço) é um `Dictionary`." },
        { text: "Associar o nome de cada usuário ao seu identificador", bucket: 1, why: "Pares chave e valor pedem `Dictionary`." },
        { text: "Descobrir se um e-mail já foi visto, sem duplicatas", bucket: 2, why: "`HashSet<T>` não aceita repetidos e verifica presença rapidamente." },
        { text: "Remover repetidos de uma sequência de números", bucket: 2, why: "Um `HashSet<T>` mantém só valores distintos." }
      ],
      hint: "Índice, chave e valor ou unicidade: cada necessidade aponta para uma coleção.",
      explanation: "A escolha da coleção depende de como você vai usar os dados: posição (`List`), busca por chave (`Dictionary`) ou unicidade (`HashSet`)."
    },
    {
      title: "class, struct ou interface",
      intro: "`class` define tipos referência. `struct` define tipos valor, copiados na atribuição. `interface` define um contrato: quem implementa precisa fornecer os membros.",
      prompt: "A que construção cada descrição se refere?",
      buckets: ["class", "struct", "interface"],
      items: [
        { text: "Tipo referência: a variável guarda um endereço para o objeto", bucket: 0, why: "É a característica de `class`." },
        { text: "Pode ter uma classe base da qual herda campos e métodos", bucket: 0, why: "Herança de classe é recurso de `class`; `struct` não herda de classe." },
        { text: "Tipo valor: `Ponto b = a;` copia todos os dados", bucket: 1, why: "É a característica de `struct`." },
        { text: "O valor `default` é um objeto zerado, não `null`", bucket: 1, why: "Um tipo valor nunca é `null` por padrão: `default` devolve o valor zerado." },
        { text: "Define um contrato: quem implementa fornece os membros", bucket: 2, why: "É o papel de uma `interface`." },
        { text: "Convenção de nome com prefixo `I`, como `IDisposable`", bucket: 2, why: "Interfaces em C# começam por `I` por convenção." }
      ],
      hint: "Pense em endereço (class), cópia (struct) e contrato (interface).",
      explanation: "Cada construção tem um papel: `class` para objetos com identidade, `struct` para valores pequenos copiados, `interface` para descrever o que um tipo sabe fazer sem dizer como."
    },
    {
      title: "Execução adiada ou imediata",
      intro: "Operadores LINQ de consulta, como `Where` e `Select`, só descrevem o trabalho e rodam depois (execução adiada). Operadores que produzem um resultado concreto, como `ToList()` ou `Count()`, executam na hora.",
      prompt: "Classifique cada operador LINQ.",
      buckets: ["Execução adiada", "Execução imediata"],
      items: [
        { text: "Where", bucket: 0, why: "`Where` só descreve o filtro; roda quando a consulta é consumida." },
        { text: "Select", bucket: 0, why: "`Select` é adiado até a enumeração." },
        { text: "OrderBy", bucket: 0, why: "A ordenação é descrita e só executa quando enumerada." },
        { text: "Skip", bucket: 0, why: "`Skip` devolve uma consulta que roda depois." },
        { text: "ToList", bucket: 1, why: "`ToList()` percorre a origem e cria a lista imediatamente." },
        { text: "ToArray", bucket: 1, why: "`ToArray()` materializa o resultado na hora." },
        { text: "Count", bucket: 1, why: "`Count()` precisa percorrer os itens para devolver o número." },
        { text: "Sum", bucket: 1, why: "`Sum()` calcula e devolve o valor imediatamente." }
      ],
      hint: "Se o resultado é uma sequência ainda por consumir, é adiada; se é uma lista ou um número, é imediata.",
      explanation: "Operadores que devolvem outra sequência (`IEnumerable<T>`) são adiados. Os que devolvem coleção concreta ou valor único forçam a execução da consulta."
    },
    {
      title: "Desafio: stack ou heap",
      intro: "Variáveis locais de tipos valor ficam na stack. Objetos criados com `new` (classes e arrays) ficam no heap, e a variável de referência fica na stack apontando para eles.",
      prompt: "Onde fica cada item em um método comum?",
      buckets: ["Stack", "Heap"],
      items: [
        { text: "Variável local `int idade = 30;` dentro de um método", bucket: 0, why: "Um valor local simples vive na stack." },
        { text: "A variável local `Cliente c` (a referência em si)", bucket: 0, why: "A referência fica na stack, mesmo que o objeto esteja no heap." },
        { text: "Variável local `bool ativo = true;`", bucket: 0, why: "Valor local simples, guardado na stack." },
        { text: "O objeto criado por `new Cliente()`", bucket: 1, why: "Objetos de classe são alocados no heap." },
        { text: "O array criado por `new int[100]`", bucket: 1, why: "Arrays são objetos de referência, alocados no heap." },
        { text: "Um `int` convertido para `object` (boxing)", bucket: 1, why: "O boxing cria um objeto no heap para guardar o valor." }
      ],
      hint: "A referência fica na stack, mas o objeto para o qual ela aponta fica no heap.",
      explanation: "Valores locais simples e as referências ficam na stack. Os objetos em si, incluindo arrays e valores convertidos por boxing, ficam no heap e são liberados pelo GC."
    }
  ]
};

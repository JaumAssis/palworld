export default {
  title: "Classifique conceitos de Rust",
  summary: "Separe mutabilidade, Copy x move, empréstimos, stack x heap e Option x Result.",
  phases: [
    {
      title: "Imutável, mutável ou constante",
      intro: "Em Rust, `let` cria uma variável imutável por padrão, `let mut` permite alterar o valor e `const` define um valor fixo que exige tipo explícito.",
      prompt: "Coloque cada declaração na caixa certa.",
      buckets: ["Variável imutável", "Variável mutável", "Constante"],
      items: [
        { text: "let x = 5;", bucket: 0, why: "`let` sem `mut` cria uma variável que não pode ser alterada." },
        { text: "let nome = \"Ana\";", bucket: 0, why: "Sem `mut`, o valor não pode ser reatribuído." },
        { text: "let mut total = 0;", bucket: 1, why: "O `mut` permite alterar o valor depois." },
        { text: "let mut contador = 1;", bucket: 1, why: "Com `mut`, `contador += 1` é permitido." },
        { text: "const MAX: u32 = 100;", bucket: 2, why: "`const` define um valor fixo, com tipo obrigatório." },
        { text: "const PI: f64 = 3.14;", bucket: 2, why: "Constantes usam `const` e o tipo é declarado." }
      ],
      hint: "Procure as palavras `mut` e `const` na declaração.",
      explanation: "Rust prefere imutabilidade: sem `mut`, a variável não muda. Com `mut`, você declara a intenção de alterar. Já `const` é um valor fixo, sempre com tipo declarado."
    },
    {
      title: "Copy ou move",
      intro: "Tipos simples e de tamanho fixo na stack implementam `Copy`: atribuir cria uma cópia. Tipos que gerenciam heap, como `String` e `Vec`, são movidos, e a variável antiga deixa de valer.",
      prompt: "O que acontece ao fazer `let b = a;` com cada tipo?",
      buckets: ["Copy (cópia)", "Move (movimento)"],
      items: [
        { text: "i32", bucket: 0, why: "Inteiros implementam `Copy`." },
        { text: "bool", bucket: 0, why: "Booleano é simples e `Copy`." },
        { text: "char", bucket: 0, why: "`char` implementa `Copy`." },
        { text: "(i32, i32)", bucket: 0, why: "Tupla só com tipos `Copy` também é `Copy`." },
        { text: "String", bucket: 1, why: "Gerencia memória no heap, então é movida." },
        { text: "Vec<i32>", bucket: 1, why: "Possui buffer no heap e não é `Copy`." },
        { text: "Box<i32>", bucket: 1, why: "É dono de um valor no heap e é movido." }
      ],
      hint: "Quem aponta para o heap com posse não é copiado de graça.",
      explanation: "Copiar um tipo que é dono de heap geraria dois donos para a mesma memória. Por isso esses tipos são movidos. Tipos pequenos da stack são copiados bit a bit sem problema."
    },
    {
      title: "Posse e empréstimos",
      intro: "Passar um valor direto transfere a posse. Emprestar com `&` dá acesso só de leitura, e `&mut` dá acesso para alterar, mas apenas um `&mut` por vez.",
      prompt: "Classifique cada trecho ou assinatura de código.",
      buckets: ["Posse (move)", "Empréstimo imutável", "Empréstimo mutável"],
      items: [
        { text: "`f(nome)` onde `f` recebe `String`", bucket: 0, why: "Passar sem `&` move a posse para a função." },
        { text: "`let b = a;` com `a: String`", bucket: 0, why: "A atribuição move a `String` para `b`." },
        { text: "`&texto`", bucket: 1, why: "`&` cria uma referência de leitura." },
        { text: "`fn tamanho(s: &String)`", bucket: 1, why: "O parâmetro `&String` só empresta para leitura." },
        { text: "`&mut lista`", bucket: 2, why: "`&mut` cria uma referência que permite alterar." },
        { text: "`fn adiciona(v: &mut Vec<i32>)`", bucket: 2, why: "O parâmetro `&mut` permite modificar o vetor emprestado." }
      ],
      hint: "Sem `&` é posse; `&` é leitura; `&mut` é alteração.",
      explanation: "O Rust diferencia quem é dono, quem só lê e quem pode alterar. Isso evita acessos conflitantes à mesma memória e é verificado em tempo de compilação."
    },
    {
      title: "Option, Result ou valor direto",
      intro: "`Option` representa a presença (`Some`) ou ausência (`None`) de um valor. `Result` representa sucesso (`Ok`) ou erro (`Err`). Um valor comum não carrega essa incerteza.",
      prompt: "Classifique cada expressão pelo tipo que ela produz.",
      buckets: ["Option", "Result", "Valor direto"],
      items: [
        { text: "Some(3)", bucket: 0, why: "`Some` é uma variante de `Option`." },
        { text: "None", bucket: 0, why: "`None` indica ausência, variante de `Option`." },
        { text: "vetor.first()", bucket: 0, why: "Um vetor vazio não tem primeiro item, então devolve `Option`." },
        { text: "Ok(42)", bucket: 1, why: "`Ok` é a variante de sucesso de `Result`." },
        { text: "Err(\"falha\")", bucket: 1, why: "`Err` é a variante de erro de `Result`." },
        { text: "\"42\".parse::<i32>()", bucket: 1, why: "A conversão pode falhar, então devolve `Result`." },
        { text: "42", bucket: 2, why: "Um literal inteiro é um valor comum." },
        { text: "String::from(\"olá\")", bucket: 2, why: "Cria uma `String` diretamente, sem incerteza." }
      ],
      hint: "Ausência é `Option`; possível erro é `Result`.",
      explanation: "Rust não tem `null`: a ausência de valor vira `Option`, e operações que podem falhar devolvem `Result`. Assim o compilador obriga você a tratar os dois casos."
    },
    {
      title: "Stack e heap",
      intro: "A stack guarda valores de tamanho conhecido e fixo, de forma rápida. O heap guarda dados cujo tamanho pode crescer ou só é conhecido em execução.",
      prompt: "Onde fica cada dado?",
      buckets: ["Stack", "Heap"],
      items: [
        { text: "Um `i32`", bucket: 0, why: "Tamanho fixo e conhecido, guardado na stack." },
        { text: "Um `bool`", bucket: 0, why: "Valor pequeno e fixo, guardado na stack." },
        { text: "Um array `[i32; 4]`", bucket: 0, why: "Tamanho fixo no tipo, então fica na stack." },
        { text: "Uma tupla `(i32, i32)`", bucket: 0, why: "Composta de tipos fixos, fica na stack." },
        { text: "Os caracteres de uma `String`", bucket: 1, why: "O texto pode crescer, por isso vai para o heap." },
        { text: "Os elementos de um `Vec<i32>`", bucket: 1, why: "O vetor cresce em tempo de execução, no heap." },
        { text: "O valor dentro de um `Box<i32>`", bucket: 1, why: "`Box` coloca o valor no heap." }
      ],
      hint: "Tamanho fixo e conhecido vai para a stack; o que pode crescer vai para o heap.",
      explanation: "A stack é rápida porque os tamanhos são conhecidos de antemão. Dados dinâmicos precisam do heap. Variáveis como `String` e `Vec` mantêm na stack só o ponteiro, o tamanho e a capacidade."
    },
    {
      title: "Desafio: compila ou não",
      intro: "O compilador do Rust rejeita código que quebra as regras de posse, empréstimo e mutabilidade. Reconhecer o que compila é parte de pensar como o compilador.",
      prompt: "Para cada trecho, diga se ele compila ou se o compilador recusa.",
      buckets: ["Compila", "Erro de compilação"],
      items: [
        { text: "let x = 5; x = 6;", bucket: 1, why: "`x` é imutável e não pode ser reatribuída." },
        { text: "let mut n = 5; n = n + 1; println!(\"{}\", n);", bucket: 0, why: "Com `mut`, a reatribuição é permitida." },
        { text: "let a = String::from(\"oi\"); let b = a; println!(\"{}\", a);", bucket: 1, why: "`a` foi movida para `b` e não pode mais ser usada." },
        { text: "let a = 5; let b = a; println!(\"{}\", a);", bucket: 0, why: "`i32` é `Copy`, então `a` continua válida." },
        { text: "let mut v = vec![1]; let a = &mut v; let b = &mut v; a.push(2); b.push(3);", bucket: 1, why: "Dois `&mut` simultâneos para o mesmo valor são proibidos." },
        { text: "let s = String::from(\"oi\"); let r = &s; println!(\"{} {}\", s, r);", bucket: 0, why: "Ler pelo dono e por uma referência imutável ao mesmo tempo é permitido." }
      ],
      hint: "Confira quem é dono, quem tem `mut` e se o tipo é `Copy`.",
      explanation: "As regras são consistentes: um valor tem um dono, mover invalida o antigo (exceto em tipos `Copy`), e `&mut` é exclusivo. Seguindo essas regras o código compila."
    }
  ]
};

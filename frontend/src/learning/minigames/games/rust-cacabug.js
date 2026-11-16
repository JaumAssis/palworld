export default {
  title: "Caça-bug em Rust",
  summary: "Ache erros clássicos de mutabilidade, posse, empréstimo e lifetimes.",
  phases: [
    {
      title: "Variável imutável",
      intro: "Em Rust, uma variável declarada com `let` não pode ser alterada. Para mudar o valor depois, a declaração precisa de `mut`.",
      prompt: "Este programa não compila. Clique na linha com o problema e escolha a correção.",
      language: "rust",
      code: `fn main() {
    let contador = 0;
    for _ in 0..3 {
        contador += 1;
    }
    println!("{}", contador);
}`,
      bugLine: 2,
      options: [
        { text: "let contador: mut i32 = 0;", correct: false },
        { text: "let mut contador = 0;", correct: true },
        { text: "const contador = 0;", correct: false },
        { text: "let contador = mut 0;", correct: false }
      ],
      hint: "Quem declara a variável precisa avisar que ela será alterada.",
      explanation: "`contador += 1` altera o valor, mas `let contador` cria uma variável imutável. A correção é `let mut contador = 0;`. O `mut` vem logo depois de `let`, não no tipo nem no valor."
    },
    {
      title: "Ponto e vírgula a mais",
      intro: "Em Rust, a última expressão de uma função, sem `;`, é o valor retornado. Com `;`, ela vira uma instrução e a função devolve `()`.",
      prompt: "A função promete devolver `i32`, mas não compila. Onde está o problema?",
      language: "rust",
      code: `fn dobro(n: i32) -> i32 {
    n * 2;
}

fn main() {
    println!("{}", dobro(4));
}`,
      bugLine: 2,
      options: [
        { text: "n * 2,", correct: false },
        { text: "return;", correct: false },
        { text: "n * 2", correct: true },
        { text: "{ n * 2 };", correct: false }
      ],
      hint: "Olhe o último caractere da linha que calcula o resultado.",
      explanation: "O `;` transforma `n * 2` em instrução, então o corpo da função não produz valor e o tipo devolvido seria `()`, diferente de `i32`. Sem o `;`, a expressão é o valor de retorno."
    },
    {
      title: "Uso após move",
      intro: "Passar uma `String` para uma função sem `&` move a posse. Depois disso, a variável original não pode mais ser usada.",
      prompt: "Este código não compila porque `texto` é usada depois de movida. Clique na linha em que ocorre o move e escolha a correção.",
      language: "rust",
      code: `fn tamanho(s: String) -> usize {
    s.len()
}

fn main() {
    let texto = String::from("rust");
    let n = tamanho(texto);
    println!("{} tem {} letras", texto, n);
}`,
      bugLine: 7,
      options: [
        { text: "let n = tamanho(texto.as_str().clone());", correct: false },
        { text: "let n = tamanho(*texto);", correct: false },
        { text: "let n = tamanho(&texto);", correct: false },
        { text: "let n = tamanho(texto.clone());", correct: true }
      ],
      hint: "Quem passa a `String` por valor perde a posse dela.",
      explanation: "A função `tamanho` recebe `String` por valor, então `texto` é movida e deixa de valer. Passar `texto.clone()` entrega uma cópia e preserva o original. `&texto` não serviria, pois o parâmetro é `String` e não `&String`."
    },
    {
      title: "Dois empréstimos mutáveis",
      intro: "Só pode existir uma referência `&mut` para um valor por vez enquanto ela estiver em uso. Isso evita que duas partes do código alterem o mesmo dado ao mesmo tempo.",
      prompt: "O compilador recusa este código. Qual linha infringe a regra?",
      language: "rust",
      code: `fn main() {
    let mut v = vec![1, 2, 3];
    let a = &mut v;
    let b = &mut v;
    a.push(4);
    println!("{:?}", v);
}`,
      bugLine: 4,
      options: [
        { text: "let b = &v;", correct: false },
        { text: "a.push(5);", correct: true },
        { text: "let b = v;", correct: false },
        { text: "let b = &mut v[0];", correct: false }
      ],
      hint: "Enquanto `a` ainda será usada, ninguém mais pode pegar `&mut v`.",
      explanation: "`a` continua em uso na linha 5, então criar `b = &mut v` na linha 4 gera dois empréstimos mutáveis simultâneos. Trocar a linha por uma chamada em `a` resolve, pois só um `&mut` fica ativo. Um `&v` ou `&mut v[0]` também conflitam com `a`, e `let b = v;` tentaria mover `v` enquanto está emprestado."
    },
    {
      title: "Lifetime ausente",
      intro: "Quando uma função devolve uma referência vinda de vários parâmetros, o compilador precisa saber a qual deles o resultado está ligado. Isso se declara com um parâmetro de lifetime, como `'a`.",
      prompt: "A função abaixo não compila. Clique na linha com o problema e escolha a correção.",
      language: "rust",
      code: `fn mais_longa(a: &str, b: &str) -> &str {
    if a.len() > b.len() {
        a
    } else {
        b
    }
}

fn main() {
    println!("{}", mais_longa("rust", "go"));
}`,
      bugLine: 1,
      options: [
        { text: "fn mais_longa(a: &str, b: &str) -> &'static str {", correct: false },
        { text: "fn mais_longa<'a, 'b>(a: &'a str, b: &'b str) -> &'a str {", correct: false },
        { text: "fn mais_longa(a: &str, b: &str) -> str {", correct: false },
        { text: "fn mais_longa<'a>(a: &'a str, b: &'a str) -> &'a str {", correct: true }
      ],
      hint: "O compilador não sabe se o retorno vive tanto quanto `a` ou quanto `b`.",
      explanation: "Com duas referências de entrada e uma de saída, a regra de elisão não consegue decidir o lifetime do retorno. Anotar `'a` nos dois parâmetros e no retorno diz que o resultado vale enquanto ambos valerem. `'static` seria uma promessa falsa e `str` sozinho não tem tamanho conhecido."
    },
    {
      title: "Referência para valor que morreu",
      intro: "Uma referência não pode viver mais do que o valor que ela aponta. Quando o valor sai de escopo, ele é descartado e qualquer referência a ele se torna inválida.",
      prompt: "O compilador diz que `x` não vive o bastante. Clique na linha problemática e escolha a correção.",
      language: "rust",
      code: `fn main() {
    let r;
    {
        let x = String::from("oi");
        r = &x;
    }
    println!("{}", r);
}`,
      bugLine: 5,
      options: [
        { text: "r = &mut x;", correct: false },
        { text: "r = x;", correct: true },
        { text: "r = x.as_str();", correct: false },
        { text: "r = &x.clone();", correct: false }
      ],
      hint: "Depois da chave que fecha, `x` já foi descartada.",
      explanation: "`x` morre no fim do bloco interno, mas `r` guarda uma referência a ela e é usada depois: seria uma referência pendente. Mover a `String` com `r = x;` faz `r` ser a nova dona do texto, que então vive tanto quanto `r`. Já `as_str()`, `&mut x` e `&x.clone()` continuam emprestando de algo que morre antes do `println!`."
    }
  ]
};

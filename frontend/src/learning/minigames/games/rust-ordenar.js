export default {
  title: "Rust passo a passo",
  summary: "Ordene projetos com cargo, compilação, posse e empréstimos em Rust.",
  phases: [
    {
      title: "Criando um projeto",
      intro: "O `cargo` é o gerenciador de projetos do Rust: ele cria a estrutura de pastas, compila e executa o programa.",
      prompt: "Coloque na ordem os passos para criar e compilar um projeto novo.",
      items: [
        "Rodar `cargo new ola` para criar o projeto",
        "Entrar na pasta com `cd ola`",
        "Editar o código em `src/main.rs`",
        "Rodar `cargo build` para compilar",
        "Executar o binário gerado em `target/debug`"
      ],
      hint: "Só dá para compilar depois que o projeto existe e o código foi escrito.",
      explanation: "O projeto precisa existir antes de qualquer outra coisa, e você precisa estar dentro da pasta dele para editar e compilar. O `cargo build` transforma o código em um executável, que só então pode ser rodado a partir de `target/debug`."
    },
    {
      title: "Vida de um valor",
      intro: "Em Rust, todo valor tem um único dono. Quando o dono sai de escopo, o valor é descartado automaticamente, sem garbage collector.",
      prompt: "Ordene o ciclo de vida de um valor dentro de um bloco `{ ... }`.",
      items: [
        "Um valor é criado e atribuído a uma variável (o dono)",
        "O dono usa o valor dentro do escopo",
        "O escopo termina e o dono sai de escopo",
        "Rust chama `drop` automaticamente no valor",
        "A memória do valor é liberada"
      ],
      hint: "A liberação acontece por causa do fim do escopo, não antes.",
      explanation: "O valor nasce com um dono e é usado enquanto o dono estiver vivo. Ao fim do escopo, o compilador insere a chamada a `drop`, que libera a memória. Isso acontece de forma determinística, sem coletor de lixo."
    },
    {
      title: "O que faz o cargo build",
      intro: "Compilar não é um passo único: o compilador lê o código, verifica regras e só depois gera o executável. Por isso muitos erros aparecem antes de o programa rodar.",
      prompt: "Ordene as etapas que acontecem ao rodar `cargo build`.",
      items: [
        "Ler o código-fonte e analisar a sintaxe",
        "Verificar os tipos",
        "Com os tipos conferidos, verificar posse e empréstimos (borrow checker)",
        "Gerar o código de máquina",
        "Produzir o executável na pasta `target`"
      ],
      hint: "Código de máquina só é gerado depois que todas as verificações passam.",
      explanation: "Primeiro o compilador entende o código (sintaxe), depois confere tipos e as regras de posse e empréstimo. Se algo falhar, ele para e mostra o erro. Só com tudo certo é gerado o código de máquina e o executável final."
    },
    {
      title: "Vida de um empréstimo",
      intro: "Emprestar com `&` deixa outra parte do código usar um valor sem tomar a posse dele. O dono continua sendo o mesmo.",
      prompt: "Ordene as etapas de um empréstimo imutável.",
      items: [
        "O dono cria o valor, por exemplo uma `String`",
        "Uma referência `&` ao valor é criada (o empréstimo começa)",
        "A referência lê o valor sem tomar a posse",
        "A última utilização da referência encerra o empréstimo",
        "O dono volta a poder mover ou alterar o valor"
      ],
      hint: "O dono só recupera liberdade total quando a referência não é mais usada.",
      explanation: "O empréstimo começa quando a referência é criada e vale até o último uso dela. Enquanto existir, o dono não pode mover nem alterar o valor. Terminado o empréstimo, o dono volta a ter acesso livre."
    },
    {
      title: "Mover uma String",
      intro: "Uma `String` guarda o texto no heap e, na stack, apenas um ponteiro, o tamanho e a capacidade. Atribuir a outra variável move esses metadados.",
      prompt: "Ordene o que acontece em `let a = String::from(\"oi\"); let b = a;`.",
      items: [
        "Aloca espaço no heap para o texto",
        "Copia os bytes de \"oi\" para esse espaço",
        "Com o texto já copiado, guarda ponteiro, tamanho e capacidade na stack, em `a`",
        "`let b = a;` copia ponteiro, tamanho e capacidade para `b`",
        "`a` é invalidada, e só `b` poderá liberar o heap"
      ],
      hint: "A variável antiga só é invalidada depois da cópia dos metadados.",
      explanation: "O texto é criado no heap e `a` guarda o ponteiro para ele. Ao mover para `b`, apenas os metadados são copiados, não o texto. Para evitar dupla liberação de memória, o Rust invalida `a`: só um dono pode liberar o heap."
    },
    {
      title: "Ciclo com o compilador",
      intro: "No dia a dia com Rust, o compilador é um parceiro: ele aponta o problema, você corrige e compila de novo até passar.",
      prompt: "Ordene o ciclo de desenvolvimento ao corrigir um erro de posse.",
      items: [
        "Escrever o código",
        "Rodar `cargo build` e receber um erro do borrow checker",
        "Ler a mensagem do compilador, que indica a linha e o motivo",
        "Ajustar o código, por exemplo emprestando com `&` em vez de mover",
        "Rodar `cargo build` de novo e compilar com sucesso",
        "Rodar `cargo run` para executar o programa"
      ],
      hint: "O ajuste só faz sentido depois de ler o que o compilador disse.",
      explanation: "O compilador do Rust detalha o erro e muitas vezes sugere a correção. O fluxo natural é escrever, compilar, ler a mensagem, corrigir e compilar de novo. Só quando a compilação passa é que faz sentido executar o programa."
    }
  ]
};

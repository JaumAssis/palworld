export default {
  title: "Por dentro dos componentes",
  summary: "Ordene fluxos de dados, ciclo de vida, buscas de dados e renderização em React, Vue e Angular.",
  phases: [
    {
      title: "Do clique à tela",
      intro: "Em React, a tela é uma função do estado. Quando algo muda, você não mexe na tela à mão: chama o setter do estado, e o React renderiza o componente de novo com o valor novo.",
      prompt: "Ordene o caminho de um clique que incrementa um contador.",
      items: [
        "A pessoa clica no botão",
        "O handler do clique chama o setter (`setContador`)",
        "O React agenda uma nova renderização",
        "O componente roda de novo com o estado atualizado",
        "A tela é atualizada com o novo valor"
      ],
      hint: "O padrão é sempre evento, depois estado, depois renderização.",
      explanation: "O evento aciona o handler, que altera o estado pelo setter. A mudança de estado faz o React agendar e executar uma nova renderização, e só então a interface reflete o valor novo. Nunca se altera a tela diretamente."
    },
    {
      title: "Nascer, mudar e morrer",
      intro: "Todo componente tem um ciclo de vida: é criado e montado na tela, atualizado quando estado ou props mudam e, por fim, desmontado. Tarefas como timers e listeners precisam ser limpas na desmontagem.",
      prompt: "Coloque as etapas do ciclo de vida de um componente em ordem.",
      items: [
        "O componente é criado",
        "Ele é inserido na tela (montagem)",
        "Estado ou props mudam e ele é atualizado",
        "Ele é removido da tela (desmontagem)",
        "A limpeza libera timers e listeners que ele criou"
      ],
      hint: "A limpeza só acontece quando o componente deixa a tela.",
      explanation: "O componente nasce, entra na tela, pode se atualizar várias vezes e finalmente sai. É na saída que a limpeza roda, para que timers e listeners não continuem vivos, consumindo memória e mexendo em algo que já não existe."
    },
    {
      title: "Buscar e mostrar",
      intro: "Telas que dependem de uma API passam por estados: começam sem dados e carregando, e só depois mostram o resultado. O estado guarda cada momento dessa história.",
      prompt: "Ordene os passos de um componente que busca uma lista na API e a exibe.",
      items: [
        "Estado inicial: `carregando` verdadeiro e lista vazia",
        "O componente monta e dispara a requisição à API",
        "A resposta chega e é guardada no estado",
        "A mudança de estado faz o componente renderizar de novo",
        "A lista aparece e o \"Carregando...\" some"
      ],
      hint: "Antes de chegar qualquer dado, a tela precisa de um estado inicial.",
      explanation: "Começa-se com um estado que representa a espera. A requisição parte na montagem, e quando a resposta chega ela é guardada no estado. Essa mudança provoca nova renderização, que troca o aviso de carregamento pela lista."
    },
    {
      title: "Reatividade no Vue",
      intro: "No Vue, o estado reativo (por exemplo, criado com `ref`) é observado pelo framework. Ao mudar o valor, o Vue descobre sozinho quais partes do template dependem dele e as atualiza.",
      prompt: "Ordene o que acontece num contador feito com `ref` no Vue.",
      items: [
        "Declarar o estado com `const contador = ref(0)`",
        "Usar `{{ contador }}` no template",
        "O clique executa `contador.value++`",
        "O Vue detecta que o valor reativo mudou",
        "O DOM é atualizado só onde o contador aparece"
      ],
      hint: "O estado precisa existir e ser usado no template antes de poder mudar.",
      explanation: "O estado é declarado e referenciado no template, o que cria a dependência. Quando o clique altera `contador.value`, o sistema de reatividade percebe a mudança e atualiza apenas o trecho do DOM que usa esse valor."
    },
    {
      title: "Dentro de uma renderização",
      intro: "Na renderização, o React executa a função do componente, compara o resultado com o anterior e só então mexe no DOM. Os efeitos (`useEffect`) rodam depois que o DOM foi atualizado, e a limpeza do efeito antigo roda antes do novo.",
      prompt: "Ordene o que acontece quando o estado de um componente muda e ele tem um `useEffect` dependente desse estado.",
      items: [
        "A função do componente roda e devolve o JSX novo",
        "O React compara o JSX novo com o anterior (reconciliação)",
        "O React aplica só as diferenças no DOM",
        "A limpeza do efeito anterior roda",
        "O novo `useEffect` executa"
      ],
      hint: "Efeitos observam o resultado já aplicado: eles vêm depois do DOM atualizado.",
      explanation: "Primeiro o componente é calculado, depois o React reconcilia e atualiza o DOM com o mínimo necessário. Com a tela atualizada, ele executa a limpeza do efeito antigo e então o novo efeito, que já enxerga o DOM final."
    },
    {
      title: "Chefe: do formulário à API",
      intro: "Um formulário combina eventos, estado e comunicação com o servidor. Cada digitação atualiza o estado, e o envio só deve acontecer depois da validação.",
      prompt: "Ordene o fluxo de um formulário de cadastro, da digitação ao aviso de sucesso.",
      items: [
        "Cada tecla digitada atualiza o estado do campo",
        "A pessoa envia e o handler de submit roda",
        "O handler valida os dados",
        "Se estiverem válidos, a requisição é enviada à API",
        "A resposta chega e o estado guarda o resultado",
        "A tela mostra a mensagem de sucesso"
      ],
      hint: "A API só é chamada depois que os dados passaram pela validação.",
      explanation: "O estado acompanha o que a pessoa digita. No envio, o handler valida antes de gastar uma requisição com dados inválidos. A resposta é guardada no estado, e é essa mudança de estado que faz a mensagem de sucesso aparecer."
    }
  ]
};

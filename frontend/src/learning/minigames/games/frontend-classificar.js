export default {
  title: "Organizando o front-end",
  summary: "Classifique props e estado, React/Vue/Angular, onde guardar dados, efeitos e boas práticas de segurança.",
  phases: [
    {
      title: "Props ou estado?",
      intro: "Props são dados que o componente recebe do pai e que ele não deve alterar. Estado é o dado que o próprio componente guarda e pode mudar ao longo do tempo.",
      prompt: "Coloque cada item na caixa certa.",
      buckets: ["Props", "Estado"],
      items: [
        { text: "O nome recebido do componente pai", bucket: 0, why: "Vem de fora e é somente leitura." },
        { text: "O contador que sobe a cada clique", bucket: 1, why: "É um valor do próprio componente que muda." },
        { text: "O texto digitado num campo controlado", bucket: 1, why: "O componente guarda e atualiza o valor." },
        { text: "A função `onSalvar` passada pelo pai", bucket: 0, why: "É um dado (uma função) entregue pelo pai." },
        { text: "Se o menu está aberto ou fechado", bucket: 1, why: "É uma informação interna que muda com a interação." },
        { text: "O atributo `titulo` em `Cartao titulo=\"Oi\"`", bucket: 0, why: "Atributos de um componente são props." },
        { text: "A lista de itens recebida do pai", bucket: 0, why: "Chega pronta de fora do componente." },
        { text: "A resposta da API guardada no componente", bucket: 1, why: "O próprio componente a armazena e a atualiza." }
      ],
      hint: "Quem é o dono do dado: o pai, que o entrega, ou o próprio componente?",
      explanation: "Props fluem do pai para o filho e são somente leitura. Estado pertence ao componente e é alterado por ele (pelo setter, em React). Essa divisão deixa o fluxo de dados previsível: dados descem, eventos sobem."
    },
    {
      title: "Quem é quem?",
      intro: "React, Vue e Angular resolvem o mesmo problema: construir interfaces com componentes. Cada um tem sua própria sintaxe e seus termos para ideias parecidas.",
      prompt: "A qual ferramenta pertence cada elemento?",
      buckets: ["React", "Vue", "Angular"],
      items: [
        { text: "JSX (HTML dentro do JavaScript)", bucket: 0, why: "JSX é a sintaxe característica do React." },
        { text: "O hook `useState`", bucket: 0, why: "Hooks como `useState` são do React." },
        { text: "O hook `useEffect`", bucket: 0, why: "Serve para efeitos colaterais em componentes React." },
        { text: "A diretiva `v-model`", bucket: 1, why: "Diretivas com prefixo `v-` são do Vue." },
        { text: "A diretiva `v-for`", bucket: 1, why: "É a repetição de listas do Vue." },
        { text: "`reactive()` para criar um objeto reativo", bucket: 1, why: "`reactive` e `ref` formam a reatividade da API de composição do Vue." },
        { text: "O decorator `@Component`", bucket: 2, why: "Componentes Angular são classes TypeScript decoradas." },
        { text: "Serviços com `@Injectable` e injeção de dependência", bucket: 2, why: "A injeção de dependência faz parte do núcleo do Angular." },
        { text: "O decorator `@Input()` para receber dados do componente pai", bucket: 2, why: "`@Input()` é a forma do Angular de declarar uma entrada do componente." }
      ],
      hint: "Prefixo `v-` lembra o Vue; decorators e injeção lembram o Angular; hooks, o React.",
      explanation: "O conceito de componente existe nos três, mas cada um o expressa de modo próprio: React com JSX e hooks, Vue com diretivas `v-` e `ref`, Angular com decorators, serviços injetáveis e pipes."
    },
    {
      title: "Onde guardar o estado",
      intro: "Nem todo estado vive no mesmo lugar. Estado local pertence a um componente. Estado compartilhado é usado por várias partes da aplicação. Dados persistentes moram no servidor.",
      prompt: "Em que lugar cada informação deve ficar?",
      buckets: ["Local (componente)", "Compartilhado (app)", "Servidor"],
      items: [
        { text: "Se um modal está aberto", bucket: 0, why: "Só aquele componente se importa com isso." },
        { text: "O texto de um campo de busca", bucket: 0, why: "É usado apenas pelo próprio campo." },
        { text: "Se um acordeão está expandido", bucket: 0, why: "Interessa só àquele pedaço da interface." },
        { text: "Os filtros escolhidos, lidos pela lista e pelo contador de resultados", bucket: 1, why: "Componentes diferentes precisam do mesmo valor ao mesmo tempo." },
        { text: "O tema claro/escuro usado em todo o app", bucket: 1, why: "É consultado por muitos componentes diferentes." },
        { text: "A lista de pedidos já gravados", bucket: 2, why: "É um dado persistente, fonte da verdade no servidor." },
        { text: "O perfil cadastrado da pessoa", bucket: 2, why: "Precisa sobreviver a recarregamentos e a outros aparelhos." },
        { text: "O catálogo de produtos da loja", bucket: 2, why: "É mantido no banco de dados do servidor." }
      ],
      hint: "Quantos componentes precisam do dado, e ele deve sobreviver ao fechar a página?",
      explanation: "Mantenha o estado o mais perto possível de quem o usa. Suba-o para o compartilhado só quando várias partes precisarem dele, e deixe no servidor o que precisa persistir e ser a fonte da verdade."
    },
    {
      title: "Cálculo ou efeito?",
      intro: "A renderização deve ser pura: com as mesmas props e estado, devolve sempre a mesma interface, sem mexer em nada fora. Tudo que interage com o mundo externo é um efeito colateral e fica em `useEffect` (ou equivalente).",
      prompt: "O que pertence à renderização pura e o que é efeito colateral?",
      buckets: ["Renderização (pura)", "Efeito colateral"],
      items: [
        { text: "Calcular o total multiplicando preço por quantidade", bucket: 0, why: "É um cálculo que só depende dos dados recebidos." },
        { text: "Montar o JSX a partir das props", bucket: 0, why: "É a função básica da renderização." },
        { text: "Filtrar uma lista recebida por props", bucket: 0, why: "Gera um resultado sem alterar nada fora." },
        { text: "Formatar um nome em maiúsculas para exibir", bucket: 0, why: "Transformação pura de um valor." },
        { text: "Buscar dados numa API", bucket: 1, why: "Comunica-se com o mundo externo." },
        { text: "Registrar um listener de `resize` na janela", bucket: 1, why: "Altera algo fora do componente e exige limpeza." },
        { text: "Iniciar um `setInterval`", bucket: 1, why: "Cria um timer externo que precisa ser cancelado." },
        { text: "Alterar `document.title`", bucket: 1, why: "Modifica algo fora da árvore do componente." }
      ],
      hint: "Se o componente precisa tocar em algo fora dele (rede, janela, timer), é efeito.",
      explanation: "Renderizar só calcula a interface a partir dos dados. Rede, timers, listeners e alterações no documento mudam algo fora do componente e devem ficar em efeitos, que rodam no momento certo e podem ser desfeitos na limpeza."
    },
    {
      title: "Texto de fora, com cuidado",
      intro: "Quando se insere na página um texto digitado por alguém como se fosse HTML, ele pode conter marcação que o navegador executa (XSS). Inserir como texto simples ou deixar o framework escapar evita o problema.",
      prompt: "Qual prática é segura e qual é arriscada ao exibir conteúdo vindo de pessoas?",
      buckets: ["Segura", "Arriscada"],
      items: [
        { text: "`elemento.textContent = comentario`", bucket: 0, why: "Insere como texto, sem interpretar HTML." },
        { text: "`elemento.innerHTML = comentario`", bucket: 1, why: "O navegador interpreta qualquer HTML contido no texto." },
        { text: "`{comentario}` no JSX do React", bucket: 0, why: "O React escapa o conteúdo automaticamente." },
        { text: "A propriedade do React que injeta HTML cru (`__html`) com o comentário", bucket: 1, why: "Desliga a proteção de escape do React." },
        { text: "`{{ comentario }}` num template Vue ou Angular", bucket: 0, why: "A interpolação escapa o texto." },
        { text: "`v-html` com texto escrito por usuários", bucket: 1, why: "Insere HTML sem escape." },
        { text: "Usar `eval` no texto digitado", bucket: 1, why: "Executa como código algo que veio de fora." },
        { text: "`document.createTextNode(comentario)`", bucket: 0, why: "Cria um nó de texto puro, sem interpretar HTML." }
      ],
      hint: "Procure o que insere HTML sem escapar ou executa texto como código.",
      explanation: "Os frameworks escapam o texto por padrão; os atalhos que inserem HTML cru (`innerHTML`, a propriedade `__html` do React, `v-html`) desligam essa proteção. Use sempre texto simples (`textContent`, `createTextNode`, interpolação) para conteúdo de usuários."
    },
    {
      title: "Chefe: props, estado ou efeito",
      intro: "Resumo das ideias: props chegam do pai, estado é guardado e alterado pelo componente, e efeito é a ação que acessa o mundo externo, como rede e listeners.",
      prompt: "Classifique cada item.",
      buckets: ["Props", "Estado", "Efeito"],
      items: [
        { text: "O nome do usuário recebido do pai", bucket: 0, why: "Chega de fora, somente leitura." },
        { text: "A função `onClick` recebida do pai", bucket: 0, why: "Callbacks entregues pelo pai são props." },
        { text: "O valor digitado no campo de e-mail", bucket: 1, why: "É guardado e atualizado pelo componente." },
        { text: "A aba selecionada no momento", bucket: 1, why: "É um dado interno que muda com o clique." },
        { text: "Buscar os dados ao montar o componente", bucket: 2, why: "Comunicação com a rede é efeito colateral." },
        { text: "Assinar um WebSocket e cancelar na saída", bucket: 2, why: "Conexão externa que precisa de limpeza." },
        { text: "O ícone que o pai decide mostrar no botão", bucket: 0, why: "Quem define o valor é o pai, então é prop." },
        { text: "Se a requisição ainda está carregando", bucket: 1, why: "Indicador interno guardado e atualizado pelo componente." }
      ],
      hint: "Quem define o valor, quem o guarda e quem fala com o mundo externo?",
      explanation: "Props descem do pai, estado é do componente e efeitos conversam com o exterior. Separar bem esses três papéis é a base para escrever componentes simples de entender e de depurar."
    }
  ]
};

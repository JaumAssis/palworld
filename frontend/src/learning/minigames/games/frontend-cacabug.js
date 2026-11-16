export default {
  title: "Caça-bug no front-end",
  summary: "Ache defeitos clássicos em React, Vue e JavaScript no navegador: estado, key, efeitos e innerHTML.",
  phases: [
    {
      title: "Estado mutado na mão",
      intro: "Em React, o estado não pode ser alterado diretamente. O React só re-renderiza quando o setter recebe um valor novo (uma nova referência). Mudar o array e devolvê-lo ao setter passa a mesma referência.",
      prompt: "Clicar no botão não atualiza a contagem na tela. Clique na linha com o defeito.",
      language: "javascript",
      code: `function Lista() {
  const [itens, setItens] = useState([]);
  function adicionar(novo) {
    itens.push(novo); setItens(itens);
  }
  return (
    <button onClick={() => adicionar("x")}>Adicionar ({itens.length})</button>
  );
}`,
      bugLine: 4,
      options: [
        { text: "setItens([...itens, novo]);", correct: true },
        { text: "setItens(itens.push(novo));", correct: false },
        { text: "itens.concat(novo); setItens(itens);", correct: false }
      ],
      hint: "O setter recebe a mesma referência de array que já estava no estado.",
      explanation: "`push` altera o array existente e `setItens(itens)` entrega a mesma referência, então o React considera que nada mudou. Criar um array novo com spread (`[...itens, novo]`) resolve. `itens.concat` devolve outro array que é descartado, e `setItens(itens.push(novo))` guarda o tamanho do array (um número) como estado."
    },
    {
      title: "A lista sem key",
      intro: "Ao renderizar listas, cada item precisa de uma chave única e estável (`key` no React, `:key` no Vue). Ela permite ao framework saber qual item é qual quando a lista muda.",
      prompt: "A lista mistura os dados dos itens ao reordenar ou remover, e o console avisa sobre key. Clique na linha com o defeito.",
      language: "html",
      code: `<template>
  <ul>
    <li v-for="t in tarefas">{{ t.texto }}</li>
  </ul>
</template>`,
      bugLine: 3,
      options: [
        { text: "<li v-for=\"t in tarefas\" :key=\"t.id\">{{ t.texto }}</li>", correct: true },
        { text: "<li v-for=\"t in tarefas\" :key=\"Date.now()\">{{ t.texto }}</li>", correct: false },
        { text: "<li v-for=\"t in tarefas\" :id=\"t.id\">{{ t.texto }}</li>", correct: false },
        { text: "<li v-for=\"t in tarefas\" :key=\"t.texto.length\">{{ t.texto }}</li>", correct: false }
      ],
      hint: "Falta um identificador único e estável para cada item repetido.",
      explanation: "Sem `:key`, o Vue reaproveita elementos pela posição e pode misturar o estado de itens diferentes. A chave deve ser única e estável, como o `id`. Um valor como `Date.now()` muda a cada renderização e recria tudo, `:id` não é chave, e o tamanho do texto se repete entre itens."
    },
    {
      title: "O efeito que não reage",
      intro: "O array de dependências do `useEffect` diz quando o efeito deve rodar de novo. Todo valor de props ou estado usado dentro do efeito precisa estar nele; com `[]`, o efeito roda só na montagem.",
      prompt: "Ao trocar a prop `id`, o perfil na tela continua o do usuário anterior. Clique na linha com o defeito.",
      language: "javascript",
      code: `function Perfil({ id }) {
  const [usuario, setUsuario] = useState(null);
  useEffect(() => {
    buscarUsuario(id).then(setUsuario);
  }, []);
  return <h1>{usuario ? usuario.nome : "..."}</h1>;
}`,
      bugLine: 5,
      options: [
        { text: "});", correct: false },
        { text: "}, [usuario]);", correct: false },
        { text: "}, [id]);", correct: true },
        { text: "}, [setUsuario]);", correct: false }
      ],
      hint: "O efeito usa `id` lá dentro, mas a lista de dependências não o menciona.",
      explanation: "Com `[]` o efeito roda só uma vez, então um `id` novo nunca dispara outra busca. Colocar `id` nas dependências refaz a busca exatamente quando ele muda. Sem array, o efeito roda a cada renderização e entra em laço; com `[usuario]`, cada resposta nova dispara outra busca; `setUsuario` é estável e não resolve."
    },
    {
      title: "Estado durante a renderização",
      intro: "Em um evento como `onClick`, o React espera uma função para chamar depois. Se você escreve a chamada com parênteses, ela é executada durante a renderização, não no clique.",
      prompt: "O componente entra em laço de renderizações e o React acusa atualizações demais. Clique na linha com o defeito.",
      language: "javascript",
      code: `function Contador() {
  const [n, setN] = useState(0);
  return (
    <button onClick={setN(n + 1)}>
      Cliques: {n}
    </button>
  );
}`,
      bugLine: 4,
      options: [
        { text: "<button onClick={setN(n + 1)()} type=\"button\">", correct: false },
        { text: "<button onClick={() => setN(n + 1)}>", correct: true },
        { text: "<button onClick={setN}>", correct: false },
        { text: "<button onClick={setN(() => n + 1)} type=\"button\">", correct: false }
      ],
      hint: "Quando `setN(n + 1)` é executado: ao clicar ou ao desenhar o botão?",
      explanation: "`onClick={setN(n + 1)}` chama o setter na hora da renderização, que muda o estado e dispara outra renderização, num ciclo sem fim. Com `() => setN(n + 1)` o React guarda a função e só a chama no clique. Passar `setN` direto faria o evento virar o novo valor do contador."
    },
    {
      title: "O listener que ficou para trás",
      intro: "Efeitos que registram listeners, timers ou assinaturas devem devolver uma função de limpeza. Para remover um listener, é preciso passar a mesma função (a mesma referência) que foi adicionada; uma função nova, mesmo idêntica, não remove nada.",
      prompt: "Depois que o componente é desmontado, o listener de `resize` continua rodando, apesar da função de limpeza. Clique na linha com o defeito.",
      language: "javascript",
      code: `function Largura() {
  const [w, setW] = useState(window.innerWidth);
  useEffect(() => {
    const aoRedimensionar = () => setW(window.innerWidth);
    window.addEventListener("resize", aoRedimensionar);
    return () => window.removeEventListener("resize", () => setW(window.innerWidth));
  }, []);
  return <p>{w}px</p>;
}`,
      bugLine: 6,
      options: [
        { text: "return () => window.removeEventListener(\"resize\");", correct: false },
        { text: "return window.removeEventListener(\"resize\", aoRedimensionar);", correct: false },
        { text: "return () => window.removeEventListener(\"resize\", aoRedimensionar);", correct: true },
        { text: "return () => window.removeEventListener(\"scroll\", aoRedimensionar);", correct: false }
      ],
      hint: "A função passada para remover o listener é a mesma que foi adicionada?",
      explanation: "`removeEventListener` só remove o listener se receber a mesma referência de função usada em `addEventListener`. A seta nova criada na limpeza é outra função, então nada é removido e o listener segue chamando `setW` após a desmontagem. Passar `aoRedimensionar` resolve. Sem a função, o remover falha; retornar a chamada (sem seta) remove na hora e devolve `undefined` como limpeza; e `scroll` é outro evento."
    },
    {
      title: "Chefe: comentário vira código",
      intro: "Texto digitado por alguém não deve ser inserido como HTML. `innerHTML` interpreta marcação, o que abre espaço para XSS; `textContent` insere apenas texto.",
      prompt: "Um comentário com marcação HTML é interpretado pelo navegador em vez de ser mostrado como texto. Clique na linha com o defeito.",
      language: "javascript",
      code: `const lista = document.querySelector("#comentarios");
function mostrarComentario(texto) {
  const item = document.createElement("li");
  item.innerHTML = texto;
  lista.appendChild(item);
}
formulario.addEventListener("submit", (e) => {
  e.preventDefault();
  mostrarComentario(campo.value);
});`,
      bugLine: 4,
      options: [
        { text: "item.innerHTML = texto.trim();", correct: false },
        { text: "item.outerHTML = texto;", correct: false },
        { text: "item.innerHTML = texto.replace(\"<\", \"\");", correct: false },
        { text: "item.textContent = texto;", correct: true }
      ],
      hint: "Qual propriedade coloca o conteúdo como texto, sem interpretar marcação?",
      explanation: "`innerHTML` faz o navegador interpretar o que veio de fora como HTML, o que permite injeção de código (XSS). `textContent` exibe o conteúdo literalmente, de forma segura. Remover um caractere ou aparar espaços não neutraliza a marcação, e `outerHTML` é igualmente interpretado como HTML."
    }
  ]
};

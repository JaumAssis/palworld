export default {
  intro: 'Frameworks como React, Vue e Angular montam a interface do navegador a partir de muitos arquivos pequenos. Para isso você usa uma **ferramenta de projeto**: ela cria a estrutura de pastas, roda um servidor de desenvolvimento que atualiza a página sozinha quando você salva (o "hot reload") e gera os arquivos finais para publicar. React e Vue usam o **Vite**; o Angular usa o seu próprio **Angular CLI**.\n\nTudo isso roda sobre o Node.js e o npm. Antes de começar, veja o guia de Node.js e deixe o `node` e o `npm` funcionando. Aqui você cria um projeto, o abre no navegador e aprende o essencial do dia a dia.',
  requirements: [
    'Node.js e npm instalados: veja o guia de Node.js. Os projetos Vite e o Angular CLI pedem uma versão suportada do Node (a documentação de cada um avisa se a sua for antiga).',
    'Um editor de código; o guia usa o VS Code.',
    'Um navegador com ferramentas de desenvolvedor (Chrome, Edge ou Firefox).',
    'Conexão com a internet para baixar os pacotes do projeto.'
  ],
  os: {
    todos: {
      note: 'Os comandos são iguais em Windows, macOS e Linux. Escolha UM framework por pasta de estudo (React, Vue ou Angular).',
      steps: [
        {
          title: 'Confirmar o Node.js e o npm',
          body: 'Se o guia de Node.js já foi concluído, os dois comandos abaixo mostram um número de versão. Se der "comando não encontrado", volte ao guia de Node.js.',
          code: 'node --version\nnpm --version'
        },
        {
          title: 'React: criar o projeto com o Vite',
          body: 'O comando abaixo cria a pasta `meu-app-react` com o modelo de React. A forma com dois traços (`--`) é exigida pelo npm 7 ou superior. Sem o nome e o modelo, o Vite pergunta tudo em um menu. O nome `@latest` pega a versão mais recente do criador de projetos.',
          code: 'npm create vite@latest meu-app-react -- --template react'
        },
        {
          title: 'Vue: criar o projeto com o Vite',
          body: 'O mesmo comando com o modelo de Vue cria a pasta `meu-app-vue`. (A documentação do Vue também indica o criador oficial `npm create vue@latest`, que pergunta quais recursos incluir.)',
          code: 'npm create vite@latest meu-app-vue -- --template vue'
        },
        {
          title: 'Angular: instalar o Angular CLI e criar o projeto',
          body: 'A documentação do Angular indica instalar o CLI globalmente (`-g`, para o seu usuário) e criar o workspace com `ng new`; o assistente faz perguntas sobre recursos. No Linux e no macOS, se der erro de permissão, a página do Angular cita o `sudo` e avisa das implicações; não use por reflexo: leia a documentação do npm sobre permissões e prefira configurar uma pasta de pacotes no seu usuário.',
          code: 'npm install -g @angular/cli\nng new meu-app-angular'
        },
        {
          title: 'Entrar na pasta e instalar as dependências (React e Vue)',
          body: 'Entre na pasta do projeto e rode `npm install`: ele baixa as bibliotecas que o projeto precisa para a pasta `node_modules` (pode demorar e usa bastante espaço; não a edite nem a envie ao repositório). O Angular já instala isso no `ng new`.',
          code: 'cd meu-app-react\nnpm install'
        },
        {
          title: 'Iniciar o servidor de desenvolvimento',
          body: 'No React e no Vue, `npm run dev` inicia o servidor do Vite e mostra um endereço local no terminal; abra-o no navegador (copie o endereço que o terminal mostrar). No Angular, `ng serve --open` compila, abre o navegador em http://localhost:4200/ e recarrega a página quando você salva os arquivos.',
          code: 'npm run dev\n\n# Angular, dentro da pasta do projeto:\nng serve --open'
        },
        {
          title: 'Ver o hot reload funcionando',
          body: 'Com o servidor ligado, edite um texto no componente principal do projeto (por exemplo, `src/App.jsx` ou `src/App.vue`; no Angular, o arquivo de template do componente principal dentro de `src/app/`; o nome exato pode variar), salve e veja a página mudar sozinha, sem recarregar à mão. Para parar o servidor, use Ctrl+C no terminal.'
        },
        {
          title: 'Entender a estrutura de pastas',
          body: 'Em geral: `index.html` (página base, no Vite fica na raiz), `src/` (seu código e seus componentes), `public/` (arquivos copiados como estão), `package.json` (nome, scripts e dependências) e `node_modules/` (bibliotecas baixadas). No Angular, existem também `angular.json` (configuração do workspace) e `src/app/` (componentes).'
        },
        {
          title: 'Gerar a versão de produção',
          body: 'No React e no Vue, `npm run build` gera os arquivos finais para publicação. O Angular usa `ng build`, e a saída costuma ir para uma pasta dentro de `dist/` (o terminal mostra o caminho exato). Esses arquivos são estáticos e podem ser publicados em qualquer hospedagem estática.',
          code: 'npm run build\n\n# Angular:\nng build'
        },
        {
          title: 'Extensões do VS Code e DevTools do navegador',
          body: 'Abra o painel de extensões do VS Code (Ctrl+Shift+X; no macOS, Cmd+Shift+X). Para Vue, a documentação recomenda "Vue - Official"; para Angular, "Angular Language Service". Antes de instalar, confira o nome e o publicador. Para depurar no navegador, instale React Developer Tools (documentação do React) ou Vue DevTools (documentação do Vue) apenas pelos links das páginas oficiais, e confira o publicador na loja. O Angular depura com as ferramentas de desenvolvedor do próprio navegador.'
        }
      ]
    }
  },
  verify: {
    body: 'Dentro da pasta do projeto, inicie o servidor de desenvolvimento e abra o endereço local que o terminal mostrar. No Angular, use `ng serve`.',
    code: 'npm run dev',
    expected: 'O terminal mostra que o servidor está pronto e exibe um endereço local (localhost). Ao abri-lo no navegador, aparece a página inicial do modelo do projeto.'
  },
  firstSteps: [
    {
      title: 'Editar e ver o resultado na hora',
      body: 'Deixe `npm run dev` (ou `ng serve`) rodando, abra o arquivo do componente principal, mude um título e salve. A página atualiza sozinha. Isso é o hot reload, e é o ciclo que você usará em todo o curso.'
    },
    {
      title: 'Variáveis de ambiente no Vite (nunca segredos)',
      body: 'No Vite, só variáveis que começam com `VITE_` chegam ao código do navegador, e elas ficam **públicas** dentro do pacote final. Crie um arquivo `.env.local` na raiz com um valor de exemplo, sem segredos, e leia-o no código com `import.meta.env.VITE_TITULO`. Arquivos `*.local` não devem ser enviados ao repositório.',
      code: 'VITE_TITULO=Meu app de estudo'
    },
    {
      title: 'Abrir as ferramentas de desenvolvedor',
      body: 'No navegador, aperte F12 (ou clique com o botão direito e escolha "Inspecionar"). Veja a aba Console (mensagens e erros) e a aba Rede (requisições). Com as extensões do React ou do Vue instaladas, aparecem abas para inspecionar os componentes.'
    }
  ],
  troubleshooting: [
    {
      problem: 'npm não é reconhecido, ou o Node.js é muito antigo para o Vite ou para o Angular.',
      fix: 'Volte ao guia de Node.js: instale a versão LTS atual e abra um terminal novo. A documentação do Vite e a do Angular dizem qual versão do Node cada uma exige.'
    },
    {
      problem: 'No Windows, o PowerShell recusa rodar o comando `ng` (scripts bloqueados).',
      fix: 'A documentação do Angular explica que scripts do PowerShell podem estar bloqueados e sugere ajustar a política só para o seu usuário. Leia a explicação e entenda o efeito antes de mudar. Se preferir, use o Prompt de Comando (cmd), que não tem essa restrição.'
    },
    {
      problem: 'A porta do servidor de desenvolvimento já está em uso.',
      fix: 'Outro programa (ou outro servidor seu) usa a porta. Feche o outro servidor com Ctrl+C ou use outra porta, conforme a documentação do Vite (`--port`) ou do Angular (`ng serve --port`).'
    },
    {
      problem: 'Erro de permissão ao instalar o Angular CLI globalmente.',
      fix: 'Não rode com administrador ou `sudo` como solução padrão. Siga a documentação do npm para configurar uma pasta de pacotes globais no seu usuário, ou veja na documentação do Angular se há alternativa sem instalação global.'
    },
    {
      problem: 'Uma mudança no `.env` não aparece na página.',
      fix: 'Reinicie o servidor de desenvolvimento (Ctrl+C e `npm run dev` de novo) e confirme que o nome da variável começa com `VITE_`.'
    }
  ],
  safety: [
    'Variáveis `VITE_*` são PÚBLICAS: o Vite as grava no código enviado ao navegador, e qualquer visitante pode lê-las. Nunca coloque senhas, chaves de API, tokens ou dados pessoais nelas; segredos ficam em um servidor (back-end).',
    'Mantenha o servidor de desenvolvimento só no seu computador (localhost). Não o exponha à internet nem à rede de outras pessoas, e não publique a pasta do projeto com `node_modules` ou arquivos `.env`.',
    'Pacotes npm rodam código no seu computador ao instalar e ao compilar. Antes de instalar um, confira o nome exato (atenção a nomes parecidos), o publicador, os downloads e o repositório. Para modelos de projeto da comunidade, leia o código e as dependências antes de usar.',
    'Instale as extensões do VS Code e as DevTools do navegador apenas pelas lojas e links oficiais, e confira o publicador. O estado de componentes pode conter dados: use dados fictícios (por exemplo, usuario@example.com) e não compartilhe a tela com dados reais.',
    'No Angular, a documentação diz que a coleta de estatísticas de uso é opcional e só ocorre se você aceitar no prompt; se tiver dúvida, recuse. Rode `ng analytics disable` para desativar, e leia a documentação do comando.'
  ],
  links: [
    { label: 'Vite: primeiros passos', url: 'https://vite.dev/guide/' },
    { label: 'Vite: variáveis de ambiente e modos', url: 'https://vite.dev/guide/env-and-mode' },
    { label: 'Vite: build de produção', url: 'https://vite.dev/guide/build' },
    { label: 'Angular: configurar o ambiente local', url: 'https://angular.dev/tools/cli/setup-local' },
    { label: 'React Developer Tools (documentação do React)', url: 'https://react.dev/learn/react-developer-tools' },
    { label: 'Vue DevTools (documentação)', url: 'https://devtools.vuejs.org/guide/browser-extension' }
  ]
}

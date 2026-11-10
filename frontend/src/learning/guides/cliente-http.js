export default {
  intro: 'Quase tudo na web conversa por **HTTP**: o navegador (ou um programa) envia uma **requisição** ("me dê esta página", "salve estes dados") e o servidor devolve uma **resposta**. Uma **API HTTP** é um servidor feito para ser usado por programas, normalmente trocando dados em formato **JSON**. Para entender e depurar uma API, você precisa conseguir enviar requisições "na mão" e ver o que volta.\n\nEste guia apresenta três ferramentas complementares: o **curl** (linha de comando, já vem em muitos sistemas), um **cliente gráfico** (usaremos o **Bruno**; o **Postman** é outra opção conhecida) e as **DevTools do navegador** (aba Rede), que mostram as requisições que o próprio site faz. Os cursos de Node.js, PHP, Frameworks Frontend e Nuvem usam isso o tempo todo.\n\nPara praticar com segurança, use apenas a página de exemplo `https://example.com` (domínio reservado para documentação) ou um servidor LOCAL que você mesmo rodou (`127.0.0.1`). Não teste contra APIs de terceiros com dados reais.',
  requirements: [
    'Windows, macOS ou Linux com um terminal',
    'Um navegador moderno (Chrome, Edge, Firefox etc.)',
    'Para o Bruno: baixar o aplicativo no site oficial; confira os termos atuais na página oficial',
    'Opcional: Node.js instalado, para rodar o servidor local de exemplo (veja o guia de Node.js)'
  ],
  os: {
    todos: {
      note: 'Os passos valem para os três sistemas, com diferenças indicadas no texto.',
      steps: [
        {
          title: 'Conferir se o curl já está instalado',
          body: 'O `curl` costuma vir no Windows 10/11 recentes, no macOS e na maioria das distribuições Linux. Confira com o comando abaixo; se aparecer uma versão, está pronto. Se o comando não existir, instale pelo gerenciador de pacotes do seu sistema ou pelo site oficial do curl.',
          code: 'curl --version'
        },
        {
          title: 'No Windows PowerShell: use curl.exe',
          body: 'No Windows PowerShell clássico, `curl` é um **alias** (apelido) do comando `Invoke-WebRequest`, que tem outras opções e não entende os parâmetros do curl de verdade. Para chamar o programa curl, digite `curl.exe`, com a extensão. Nos exemplos deste guia, use `curl.exe` no PowerShell e `curl` no macOS/Linux.',
          code: 'curl.exe --version'
        },
        {
          title: 'Baixar o Bruno (cliente gráfico)',
          body: 'Baixe o instalador somente pelo site oficial do Bruno (veja Links). Há versões para Windows, macOS e Linux. A documentação do Bruno também lista gerenciadores de pacotes (winget, Homebrew, entre outros), mas o download direto do site oficial é o caminho mais simples. O Postman é uma alternativa conhecida: veja a página de downloads oficial e confira os termos e a necessidade de conta.'
        },
        {
          title: 'Instalar e abrir o Bruno',
          body: 'Execute o instalador (no macOS, arraste para Aplicativos; no Linux, use o pacote que o site oferece para a sua distribuição). Ao abrir, você verá a tela inicial, de onde se criam coleções e requisições. Se o sistema avisar que o publicador é desconhecido, confira se o arquivo veio mesmo do site oficial antes de continuar.'
        },
        {
          title: 'Abrir as DevTools do navegador',
          body: 'Nada para instalar: elas já vêm no navegador. No Chrome, pressione Ctrl+Shift+J (Windows/Linux) ou Command+Option+J (macOS) e clique na aba **Network** ("Rede"). O atalho exato pode variar entre navegadores. O painel só registra enquanto está aberto, então recarregue a página para ver a lista.'
        }
      ]
    }
  },
  verify: {
    body: 'Faça a sua primeira requisição com o curl e peça para ver também os cabeçalhos da resposta (`-i`). No PowerShell, use `curl.exe`.',
    code: 'curl -i https://example.com',
    expected: 'Mostra primeiro a linha de status da resposta e os cabeçalhos, e depois o conteúdo HTML da página de exemplo.'
  },
  firstSteps: [
    {
      title: 'GET com curl e cabeçalhos',
      body: 'Um **GET** pede dados. A opção `-i` inclui os cabeçalhos da resposta na saída (como o código de status, por exemplo 200 = deu certo). Use sempre endereços `https://`.',
      code: 'curl -i https://example.com'
    },
    {
      title: 'POST com JSON em um servidor local',
      body: 'Um **POST** envia dados. Para treinar sem tocar em serviços de terceiros, rode um servidor seu: salve o código abaixo como `servidor.js` e execute `node servidor.js` em um terminal (precisa do Node.js). Ele escuta só em 127.0.0.1 (seu computador) e devolve o que recebeu. É um exemplo ilustrativo. Em OUTRO terminal, envie o JSON com a opção `--json`, que define os cabeçalhos de JSON por você (ela existe no curl 7.82.0 ou mais novo). No PowerShell, troque `curl` por `curl.exe` e use aspas simples por fora; se o PowerShell estragar as aspas internas, escreva o JSON num arquivo e use `--json @dados.json`.',
      code: 'const http = require("node:http");\n\nconst servidor = http.createServer((req, res) => {\n  let corpo = "";\n  req.on("data", (parte) => { corpo += parte; });\n  req.on("end", () => {\n    res.setHeader("Content-Type", "application/json");\n    res.end(JSON.stringify({ metodo: req.method, recebido: corpo }));\n  });\n});\n\nservidor.listen(3000, "127.0.0.1", () => {\n  console.log("Servidor de teste em http://127.0.0.1:3000");\n});\n\n// Em outro terminal:\n// curl -i --json \'{"nome": "Maria Exemplo"}\' http://127.0.0.1:3000'
    },
    {
      title: 'Fazer a mesma coisa no Bruno',
      body: 'No Bruno, crie uma requisição pelo botão de mais (+) da tela inicial (a documentação do Bruno descreve esse caminho e como salvá-la numa coleção); defina o método (GET ou POST), a URL (`http://127.0.0.1:3000` ou `https://example.com`) e, no POST, o corpo em JSON; depois envie e veja o status, os cabeçalhos e o corpo da resposta. Os nomes exatos dos botões podem variar conforme a versão.'
    },
    {
      title: 'Inspecionar requisições nas DevTools',
      body: 'Com a aba **Network** aberta, recarregue uma página. Clique em uma linha da lista e abra a aba **Headers** para ver os cabeçalhos da requisição e da resposta; há também abas para ver a resposta (Preview/Response) e o tempo gasto (Timing). Isso mostra o que o site realmente envia e recebe.'
    }
  ],
  troubleshooting: [
    {
      problem: 'No PowerShell, `curl -i ...` dá erro de parâmetro ou comporta-se de forma estranha.',
      fix: 'Nesse shell, `curl` é alias de `Invoke-WebRequest`. Use `curl.exe` para chamar o curl de verdade.'
    },
    {
      problem: 'O curl responde "Connection refused" ao chamar 127.0.0.1.',
      fix: 'O servidor local não está rodando, ou usa outra porta. Confirme que o `node servidor.js` está ativo em outro terminal e que a porta da URL é a mesma do código.'
    },
    {
      problem: 'O JSON do POST chega quebrado ou dá erro de formato no servidor.',
      fix: 'As aspas dependem do terminal. No macOS/Linux use aspas simples por fora e duplas por dentro. No PowerShell, o jeito mais seguro é gravar o JSON em um arquivo e usar `--json @dados.json`. Confirme também que o JSON é válido.'
    },
    {
      problem: 'O curl diz que a opção `--json` é desconhecida.',
      fix: 'Seu curl é antigo (a opção `--json` entrou no curl 7.82.0). Atualize o curl, ou use `-H "Content-Type: application/json"` junto com `-d` e o corpo.'
    },
    {
      problem: 'A aba Network está vazia.',
      fix: 'As DevTools só registram enquanto estão abertas. Deixe-as abertas e recarregue a página.'
    }
  ],
  safety: [
    'Tokens e chaves de API nunca devem ficar em coleções compartilhadas, no Git ou em capturas de tela. Use variáveis de ambiente do cliente (no Bruno, os ambientes da coleção) com valores como `<SEU-TOKEN>` no que for compartilhado, e confira se arquivos de ambiente com segredos estão no `.gitignore`.',
    'Não envie dados pessoais reais em testes. Use dados fictícios, como `usuario@example.com` e "Maria Exemplo". Dados pessoais reais em ferramentas de teste podem violar a LGPD.',
    'Cuidado ao colar comandos `curl` copiados de sites, fóruns ou de "Copiar como cURL": eles podem trazer cabeçalhos com cookies e tokens (seus ou de outras pessoas) ou apontar para um destino malicioso. Leia o comando inteiro, confira o domínio e remova segredos antes de executar ou compartilhar.',
    'Cabeçalhos como `Authorization` e `Cookie` aparecem nas DevTools e na saída detalhada do curl (`-v`). Não publique essa saída sem apagar os segredos, e use sempre `https://` fora do seu computador.',
    'Teste apenas servidores seus ou serviços de exemplo feitos para isso; não dispare requisições em massa contra sistemas de terceiros.'
  ],
  links: [
    { label: 'curl: manual oficial (opções)', url: 'https://curl.se/docs/manpage.html' },
    { label: 'Bruno: como baixar e instalar (documentação oficial)', url: 'https://docs.usebruno.com/get-started/bruno-basics/download' },
    { label: 'Bruno: criar e enviar uma requisição', url: 'https://docs.usebruno.com/get-started/bruno-basics/create-a-request' },
    { label: 'Bruno: variáveis e ambientes', url: 'https://docs.usebruno.com/variables/overview' },
    { label: 'Postman: página oficial de downloads (alternativa)', url: 'https://www.postman.com/downloads/' },
    { label: 'Chrome DevTools: painel Network', url: 'https://developer.chrome.com/docs/devtools/network' }
  ]
}

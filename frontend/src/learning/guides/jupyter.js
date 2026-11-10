export default {
  intro: 'O Jupyter é um caderno interativo no navegador: você mistura **células de código** (que rodam na hora e mostram o resultado logo abaixo) com **células de texto** (explicações). É como um caderno de laboratório que executa. Por isso é muito usado para estudar Python e para explorar dados nos cursos de Big Data.\n\nO **JupyterLab** é a interface mais completa e recomendada; o **Jupyter Notebook** é a versão clássica, mais simples. Aqui vamos instalar o JupyterLab dentro de um ambiente virtual, como mostrado no guia de Python. Quem prefere o editor VS Code pode usar a extensão Jupyter dele como alternativa.\n\nO Jupyter roda um pequeno servidor no seu próprio computador e abre a interface no navegador. Os arquivos de caderno têm a extensão `.ipynb`.',
  requirements: [
    'Python instalado e funcionando (veja o guia de instalação do Python)',
    'Um ambiente virtual `venv` criado e ativo, como ensinado no guia de Python',
    'Conexão com a internet para baixar o pacote',
    'Um navegador atual (o Jupyter abre sozinho nele)'
  ],
  os: {
    todos: {
      note: 'Os comandos de instalação são iguais nos três sistemas. A diferença está em como ativar o ambiente virtual e em chamar `py` (Windows) ou `python3` (macOS/Linux) para criá-lo.',
      steps: [
        { title: 'Abrir o terminal na pasta do projeto', body: 'No Windows, use o PowerShell; no macOS e no Linux, o Terminal. Entre na pasta onde ficarão seus estudos (por exemplo `meu-projeto`).', code: 'cd meu-projeto' },
        { title: 'Criar o ambiente virtual (se ainda não existe)', body: 'Se já criou o `.venv` no guia de Python, pule este passo. No Windows troque `python3` por `py`.', code: 'python3 -m venv .venv' },
        { title: 'Ativar o ambiente virtual', body: 'macOS e Linux usam o primeiro comando. No PowerShell do Windows use o segundo; se ele reclamar da política de execução de scripts, use o Prompt de Comando (cmd) com o terceiro (detalhes no guia de Python). Você deve ver `(.venv)` no começo da linha.', code: `source .venv/bin/activate
.venv\\Scripts\\Activate.ps1
.venv\\Scripts\\activate.bat` },
        { title: 'Instalar o JupyterLab', body: 'É o comando indicado no site oficial do Jupyter. Pode demorar um pouco e baixar vários pacotes, o que é normal. Se preferir a interface clássica, o pacote é `notebook`.', code: 'python -m pip install jupyterlab' },
        { title: 'Iniciar o JupyterLab', body: 'O terminal mostra mensagens e algumas URLs, e o navegador abre sozinho com a interface. Deixe esse terminal aberto: ele é o servidor. Se o navegador não abrir, copie a URL que começa com `http://localhost` ou `http://127.0.0.1` da saída e cole no navegador.', code: 'jupyter lab' },
        { title: 'Criar um notebook', body: 'Na tela inicial (Launcher), clique no ícone de Notebook com o Python em "Notebook". Abre um arquivo `Untitled.ipynb`. Para dar um nome, clique com o botão direito na aba ou no arquivo na lista à esquerda e escolha renomear (o nome exato do menu pode variar).' },
        { title: 'Escrever e executar uma célula de código', body: 'Clique na célula, digite `print("Olá, Jupyter!")` e aperte Shift + Enter. O resultado aparece logo abaixo e o cursor passa para a próxima célula. Ctrl + Enter executa e fica na mesma célula.' },
        { title: 'Criar uma célula de texto', body: 'Na barra de ferramentas do notebook há um seletor com o tipo da célula (Code, Markdown...). Troque para Markdown, escreva por exemplo `# Meu primeiro caderno` e execute com Shift + Enter para ver o texto formatado.' },
        { title: 'Salvar', body: 'Aperte Ctrl + S (Command + S no macOS) ou use o menu File e a opção de salvar. O JupyterLab também salva automaticamente de tempos em tempos.' },
        { title: 'Desligar o servidor', body: 'Salve o trabalho e feche a aba. Depois volte ao terminal onde rodou `jupyter lab`, aperte Ctrl + C e confirme se ele perguntar (a documentação do Jupyter diz que apertar duas vezes pula a confirmação). Isso encerra o servidor e os kernels. Se ele aceitar, o menu File também tem uma opção de desligar (Shut Down); o nome exato pode variar.' }
      ]
    }
  },
  verify: {
    body: 'Com o ambiente virtual ativo, inicie o JupyterLab, crie um notebook, execute uma célula com um `print` e confirme que o resultado aparece abaixo dela. Para só checar a instalação sem abrir nada, peça ao pip os dados do pacote.',
    code: 'python -m pip show jupyterlab',
    expected: 'o terminal mostra o nome do pacote (jupyterlab) e uma linha com o número da versão; ao iniciar com jupyter lab, o navegador abre a interface do JupyterLab'
  },
  firstSteps: [
    { title: 'Seu primeiro notebook', body: 'Crie um notebook, escreva o código abaixo numa célula e aperte Shift + Enter. A segunda linha mostra que uma célula usa o que a anterior definiu: o notebook guarda o estado enquanto estiver aberto.', code: `nome = "Maria Exemplo"
print("Olá,", nome)` },
    { title: 'Usar o Jupyter no VS Code (alternativa)', body: 'Instale o VS Code pelo site oficial e a extensão **Jupyter** (da Microsoft) no painel de extensões. Abra uma pasta, crie um arquivo com a extensão `.ipynb` (ou use o comando **Create: New Jupyter Notebook** na paleta de comandos, Ctrl + Shift + P). Clique em selecionar kernel no canto superior direito e escolha o Python do seu `.venv`; ele precisa ter o pacote `ipykernel`. Se a extensão avisar que falta, aceite instalar. O botão de executar fica à esquerda de cada célula.' }
  ],
  troubleshooting: [
    { problem: 'O comando `jupyter` não é encontrado.', fix: 'O ambiente virtual provavelmente não está ativo (não aparece `(.venv)` no começo da linha) ou o JupyterLab foi instalado em outro lugar. Ative o ambiente e rode `python -m pip install jupyterlab`. Dá para iniciar também com `python -m jupyterlab`.' },
    { problem: 'O navegador não abre sozinho.', fix: 'Olhe a saída do terminal, copie a URL que começa com `http://localhost` ou `http://127.0.0.1` (ela inclui um token) e cole no navegador. Para listar os servidores ativos use `jupyter server list`.' },
    { problem: 'A página pede token ou senha.', fix: 'Copie o token que aparece na saída do terminal ao iniciar (ou rode `jupyter server list`). Depois do primeiro acesso o navegador guarda um cookie, mas ao trocar de navegador, limpar cookies ou mudar a porta será preciso informar de novo.' },
    { problem: 'O notebook usa o Python errado ou não enxerga os pacotes instalados.', fix: 'Instale os pacotes com o ambiente ativo e inicie o `jupyter lab` a partir dele. No VS Code, escolha o kernel do seu `.venv`. Dentro de uma célula, `import sys; print(sys.executable)` mostra qual Python está rodando.' },
    { problem: 'A célula mostra `In [*]` e nunca termina.', fix: 'O código ainda está rodando ou travou (por exemplo, um `input()` esperando você digitar). Use o botão de parar na barra de ferramentas ou o menu Kernel para interromper ou reiniciar.' },
    { problem: 'A porta está ocupada ou o terminal indica outra porta.', fix: 'Pode ser outro Jupyter aberto. O JupyterLab tenta a próxima porta livre sozinho; use a URL que o terminal mostrou, e feche servidores antigos com Ctrl + C.' }
  ],
  safety: [
    'Quem acessa o servidor Jupyter pode executar qualquer código e terminal na sua máquina. Use só no seu computador, com a URL `localhost`/`127.0.0.1`. Não exponha o servidor na rede, na internet nem em redes Wi-Fi públicas e não mude o endereço de escuta para `0.0.0.0` sem saber o que está fazendo.',
    'Não desligue o token nem a senha do Jupyter. Não compartilhe a URL com token (ela dá acesso ao servidor) e feche o servidor com Ctrl + C ao terminar.',
    'Abra só notebooks de fontes em que você confia: um `.ipynb` pode conter código malicioso. No VS Code, mantenha o Modo Restrito para pastas desconhecidas.',
    'As saídas das células ficam gravadas dentro do arquivo `.ipynb`. Antes de compartilhar ou enviar ao Git, limpe as saídas (menu Edit ou Kernel, opção de limpar todas as saídas; o nome exato pode variar) e confira que não há dados pessoais, senhas ou tokens. Use sempre dados fictícios.',
    'Não escreva segredos (senhas, chaves de API) diretamente nas células. Use variáveis de ambiente.'
  ],
  links: [
    { label: 'Instalação do Jupyter (site oficial)', url: 'https://jupyter.org/install' },
    { label: 'Documentação do JupyterLab', url: 'https://jupyterlab.readthedocs.io/en/stable/' },
    { label: 'Como iniciar o JupyterLab', url: 'https://jupyterlab.readthedocs.io/en/stable/getting_started/starting.html' },
    { label: 'Segurança no Jupyter Server', url: 'https://jupyter-server.readthedocs.io/en/latest/operators/security.html' },
    { label: 'Notebooks Jupyter no VS Code', url: 'https://code.visualstudio.com/docs/datascience/jupyter-notebooks' }
  ]
}

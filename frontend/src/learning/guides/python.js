export default {
  intro: 'Python é uma linguagem de programação muito usada para aprender a programar, analisar dados, automatizar tarefas e escrever scripts de segurança e de infraestrutura. Para o computador entender um arquivo `.py`, ele precisa de um **interpretador**: um programa que lê o seu código e o executa. É esse programa que você vai instalar aqui.\n\nOs cursos de Python, Big Data, Cibersegurança e Nuvem/Infraestrutura como Código usam Python nos exercícios. Além do interpretador, você vai aprender a usar o `pip` (a "loja" de bibliotecas de Python) e os **ambientes virtuais** (`venv`), que são pastas isoladas onde cada projeto guarda as próprias bibliotecas, sem bagunçar o resto do computador.\n\nUsaremos o **terminal**: uma janela em que você digita comandos em vez de clicar. No Windows vamos usar o PowerShell; no macOS, o app Terminal; no Linux, o terminal da sua distribuição.',
  requirements: [
    'Computador com Windows, macOS ou Linux (confira os sistemas suportados na página oficial de download)',
    'Conexão com a internet para baixar o instalador e as bibliotecas',
    'Algumas centenas de megabytes livres em disco (confira o tamanho na página oficial)',
    'Permissão para instalar programas no seu usuário (no macOS e no Linux, a senha de administrador pode ser pedida)'
  ],
  os: {
    windows: {
      note: 'A documentação oficial atual recomenda o "Python install manager" no Windows. O instalador completo antigo ainda existe, mas está marcado como descontinuado.',
      steps: [
        { title: 'Abrir o site oficial', body: 'No navegador, digite você mesmo o endereço `python.org/downloads`. Confira o domínio `python.org` e o cadeado de https antes de baixar qualquer coisa. Não baixe de sites que prometem "Python grátis turbo" ou de links de anúncios.' },
        { title: 'Baixar o Python install manager', body: 'Na seção do Windows, clique no botão para baixar o "Python install manager". O nome exato do botão e do arquivo pode variar. Também é possível obter o mesmo programa na Microsoft Store, pelo link da documentação oficial.' },
        { title: 'Instalar o gerenciador', body: 'Dê dois cliques no arquivo baixado e escolha **Install** (instalar). Não é preciso ser administrador. Ao terminar, os comandos `python`, `py` e `pymanager` passam a existir.' },
        { title: 'Abrir o PowerShell', body: 'Aperte a tecla Windows, digite `PowerShell` e abra o **Windows PowerShell**. Essa é a janela de comandos onde você vai trabalhar.' },
        { title: 'Instalar o Python em si', body: 'Digite o comando abaixo e aperte Enter. Segundo a documentação oficial, se nenhum Python estiver instalado ainda, o gerenciador instala sozinho a versão estável mais recente; acompanhe as mensagens na tela e, se ele perguntar algo, leia antes de confirmar. Para ver as opções disponíveis, use `py list --online`.', code: 'python' },
        { title: 'Sobre o PATH (opcional)', body: 'O **PATH** é a lista de pastas onde o Windows procura programas quando você digita um comando. Na primeira instalação, o gerenciador pode perguntar se quer adicionar uma pasta ao PATH. Isso é opcional: se recusar, basta usar `py` no lugar de `python3`. Se o comando `python` ou `py` não for encontrado, veja a solução de problemas.' },
        { title: 'Se precisar do instalador completo (alternativa)', body: 'Se o gerenciador não funcionar no seu computador, a página oficial ainda oferece o instalador completo (arquivo `.exe`). Na primeira tela dele, marque **Add python.exe to PATH**: sem isso o Windows não acha o comando `python`. Use a opção **Install Now**, que instala só para o seu usuário.' }
      ]
    },
    macos: {
      note: 'O macOS traz um `python3` da Apple para uso interno das ferramentas do sistema. Não apague nem altere esse arquivo; o instalador do python.org foi feito para conviver com ele.',
      steps: [
        { title: 'Abrir a página oficial do macOS', body: 'No navegador, digite você mesmo `python.org/downloads/macos`. Confira o domínio `python.org` e o https.' },
        { title: 'Baixar o instalador', body: 'Baixe o instalador `.pkg` mais recente (versão estável). Ele funciona em Macs com chip Apple e com chip Intel. Segundo a documentação oficial, a página de download de cada versão traz informações de integridade (tamanho, checksum e assinatura Sigstore), e o instalador é assinado e notarizado pela Python Software Foundation, para quem quiser conferir.' },
        { title: 'Executar o instalador', body: 'Abra o `.pkg` e siga o assistente: Introdução, Leia-me, Licença (aceitar), Tipo de instalação e Instalar. O macOS vai pedir a senha de uma conta de administrador, porque o Python é instalado para todos os usuários do Mac.' },
        { title: 'Instalar os certificados', body: 'Ao final, abra a pasta do Python em **Aplicativos** (Applications) e dê dois cliques em `Install Certificates.command`. Ele abre o Terminal e roda um script curto. Sem esse passo, o Python pode não conseguir baixar bibliotecas por conexões seguras. Quando terminar, a saída deve indicar que a atualização foi concluída.' },
        { title: 'Abrir o Terminal', body: 'Aperte Command + Espaço, digite `Terminal` e aperte Enter. Nele, o comando do Python é `python3` (com o 3).' },
        { title: 'Alternativa: Homebrew', body: 'A documentação oficial do Python menciona o Homebrew como outra forma de obter o Python, mantida por terceiros e que pode não ter a versão mais recente. Se você já usa o Homebrew, siga a documentação dele; evite misturar as duas instalações sem saber qual `python3` o terminal usa (confira com `which python3`).' }
      ]
    },
    linux: {
      note: 'Muitas distribuições já trazem o Python. Outras distribuições (Fedora, openSUSE, Arch...) usam outro gerenciador de pacotes: consulte a documentação oficial do Python e da sua distribuição.',
      steps: [
        { title: 'Abrir o terminal', body: 'Procure por "Terminal" no menu de aplicativos. Os passos abaixo são para Debian e Ubuntu (e derivados).' },
        { title: 'Ver se o Python já existe', body: 'Muitas vezes ele já vem instalado. Rode o comando abaixo; se mostrar um número de versão, pode ir para o passo dos extras.', code: 'python3 --version' },
        { title: 'Atualizar a lista de pacotes', body: 'O `sudo` executa o comando com poderes de administrador e pede a sua senha (ela não aparece enquanto você digita). Aqui ele é necessário porque instalar programas do sistema exige administrador.', code: 'sudo apt update' },
        { title: 'Instalar Python, pip e venv', body: 'Esses pacotes da própria distribuição incluem o interpretador, o `pip` e o suporte a ambientes virtuais. Se o Python já estava instalado, só os extras serão adicionados.', code: 'sudo apt install python3 python3-pip python3-venv' },
        { title: 'Versão mais nova que a da distribuição', body: 'A versão do Python da sua distribuição serve para os cursos. Se um dia precisar de outra, a documentação oficial do Python explica como compilar a partir do código-fonte (use `make altinstall` para não sobrescrever o `python3` do sistema) e aponta guias das distribuições.' }
      ]
    }
  },
  verify: {
    body: 'Abra um terminal novo (feche e abra de novo, para o PATH atualizar) e peça a versão. No Windows use `py --version`; no macOS e no Linux use `python3 --version`. Se você instalou o Python com a opção de PATH no Windows, `python --version` também funciona.',
    code: 'python3 --version',
    expected: 'o terminal mostra a palavra Python seguida de um número de versão, sem mensagem de erro'
  },
  firstSteps: [
    { title: 'Criar uma pasta e um ambiente virtual', body: 'Um **ambiente virtual** é uma pasta (aqui chamada `.venv`) com uma cópia isolada do Python para este projeto. Crie uma pasta, entre nela e crie o ambiente. No Windows troque `python3` por `py`.', code: `mkdir meu-projeto
cd meu-projeto
python3 -m venv .venv` },
    { title: 'Ativar o ambiente virtual', body: 'Ativar faz o terminal usar o Python e o pip do projeto. Quando funciona, o início da linha mostra `(.venv)`. No macOS e no Linux use o primeiro comando. No PowerShell do Windows use o segundo. No Prompt de Comando (cmd) use o terceiro. Para sair do ambiente, digite `deactivate`.', code: `source .venv/bin/activate
.venv\\Scripts\\Activate.ps1
.venv\\Scripts\\activate.bat` },
    { title: 'Instalar um pacote e salvar a lista', body: 'Com o ambiente ativo, `python -m pip` usa o pip do projeto. Instale a biblioteca de exemplo `requests`, depois grave as dependências em `requirements.txt` para recriar tudo em outro computador com `python -m pip install -r requirements.txt`.', code: `python -m pip install requests
python -m pip freeze > requirements.txt` },
    { title: 'Seu primeiro programa', body: 'Crie um arquivo chamado `ola.py` com o conteúdo abaixo (pode ser no Bloco de Notas ou no editor do curso) e rode `python ola.py`. Para experimentar linha a linha, digite só `python` para abrir o **REPL** (modo interativo, com o prompt `>>>`) e saia com `exit()`.', code: `nome = input("Qual é o seu nome? ")
print("Olá,", nome)` }
  ],
  troubleshooting: [
    { problem: 'No Windows, "python" ou "py" não é reconhecido, ou abre a Microsoft Store.', fix: 'Feche e reabra o PowerShell. Procure "Gerenciar aliases de execução de aplicativo" no menu Iniciar e deixe ligados os aliases do Python. Se usou o instalador completo, rode-o de novo e marque a opção de adicionar ao PATH. Os nomes exatos das telas podem variar.' },
    { problem: 'No PowerShell, ativar o ambiente dá erro dizendo que a execução de scripts está desabilitada.', fix: 'É a política de execução do Windows bloqueando o `Activate.ps1`. A solução segura é usar o Prompt de Comando (cmd) e o comando `.venv\\Scripts\\activate.bat`. A documentação oficial do Python também cita liberar só para o seu usuário com `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`. Não use `Bypass` nem `Unrestricted`, e não é preciso rodar o PowerShell como administrador.' },
    { problem: 'No Linux aparece "externally-managed-environment" ao rodar pip.', fix: 'A distribuição está protegendo o Python do sistema. Não force a instalação nem use `sudo pip`. Crie um ambiente virtual (`python3 -m venv .venv`), ative-o e instale lá.' },
    { problem: 'Erro ao criar o ambiente virtual no Debian/Ubuntu dizendo que falta o `ensurepip` ou o `venv`.', fix: 'Instale o pacote que falta com `sudo apt install python3-venv` e tente criar o ambiente de novo.' },
    { problem: 'O comando pip não é encontrado.', fix: 'Chame o pip pelo Python: `python -m pip --version` (no Windows `py -m pip --version`). Dentro do ambiente virtual ativo, use `python -m pip`.' },
    { problem: 'O ambiente virtual parou de funcionar depois que movi ou renomeei a pasta do projeto.', fix: 'Ambientes virtuais não são portáteis. Apague a pasta `.venv`, crie outro e reinstale com `python -m pip install -r requirements.txt`.' }
  ],
  safety: [
    'Baixe o Python só do site oficial (`python.org`) ou da loja/repositório oficial do seu sistema. No macOS, a documentação oficial diz que a página de cada versão publica checksum e assinatura do instalador, se você quiser conferir.',
    'Nunca use `sudo pip install` nem `pip install` fora de um ambiente virtual: você pode quebrar ferramentas do sistema e dar poderes de administrador a código de terceiros.',
    'Cuidado com **typosquatting**: pacotes maliciosos com nome quase igual ao de um famoso (por exemplo `reqeusts` no lugar de `requests`). Confira a grafia do nome, a página do pacote no PyPI e o publicador antes de instalar, e não instale pacote que você não conhece só porque alguém mandou.',
    'Instalar um pacote pode executar código do autor na sua máquina. Use `--index-url` e `--extra-index-url` só com fontes que você conhece e confia.',
    'Não coloque senhas, tokens ou dados pessoais reais em scripts, em `requirements.txt` ou no repositório; use dados fictícios nos exercícios (como "Maria Exemplo" e usuario@example.com). Não envie a pasta `.venv` ao Git (ela é descartável).'
  ],
  links: [
    { label: 'Página oficial de download do Python', url: 'https://www.python.org/downloads/' },
    { label: 'Python no Windows (documentação oficial)', url: 'https://docs.python.org/3/using/windows.html' },
    { label: 'Python no macOS (documentação oficial)', url: 'https://docs.python.org/3/using/mac.html' },
    { label: 'Python no Linux/Unix (documentação oficial)', url: 'https://docs.python.org/3/using/unix.html' },
    { label: 'Ambientes virtuais: módulo venv', url: 'https://docs.python.org/3/library/venv.html' },
    { label: 'Instalando pacotes com pip (guia oficial)', url: 'https://packaging.python.org/en/latest/tutorials/installing-packages/' }
  ]
}

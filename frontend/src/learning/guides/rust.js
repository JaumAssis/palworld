export default {
  intro: 'Rust é uma linguagem de programação compilada: você escreve o código em arquivos de texto e uma ferramenta chamada **compilador** (`rustc`) o transforma em um programa que o computador executa. O curso usa Rust para ensinar programação com segurança de memória e bom desempenho.\n\nVocê não instala o compilador "solto": o método oficial usa o **rustup**, um instalador e gerenciador de versões. Junto vêm o **cargo** (a ferramenta que cria projetos, compila, roda testes e baixa bibliotecas), o `rustfmt` (formata o código) e o `clippy` (aponta más práticas). Pense no rustup como a "loja" e no cargo como o seu "assistente de obra".',
  requirements: [
    'Windows, macOS ou Linux, com internet para baixar o instalador e, depois, as bibliotecas dos projetos.',
    'Espaço livre em disco: o Rust sozinho ocupa algumas centenas de MB; no Windows, as ferramentas de compilação C++ ocupam bem mais (alguns GB).',
    'Um terminal (no Windows, o PowerShell ou o Prompt de Comando) e um editor de texto; neste guia usamos o VS Code.',
    'No macOS e no Linux, um compilador C/linker instalado (o guia mostra como).'
  ],
  os: {
    windows: {
      note: 'No Windows o Rust precisa de um "linker" (parte das ferramentas de compilação C++ da Microsoft). Sem ele, a compilação falha.',
      steps: [
        {
          title: 'Entender o terminal e o PATH',
          body: 'O **terminal** (PowerShell) é a janela onde você digita comandos. O **PATH** é a lista de pastas onde o sistema procura programas; o instalador do Rust adiciona a pasta do `cargo` a essa lista, por isso você precisará abrir um terminal novo depois de instalar.'
        },
        {
          title: 'Instalar as ferramentas de compilação C++ (se ainda não tiver)',
          body: 'A documentação do rustup pede o Visual Studio com a carga de trabalho "Desktop development with C++" (ou, de forma mínima, o compilador MSVC e o Windows SDK). Você pode instalar antes pelo "Build Tools for Visual Studio" no site da Microsoft, ou deixar o instalador do Rust oferecer isso no próximo passo. Confira os termos de licença atuais do Visual Studio Community na página da Microsoft. Os nomes exatos dos menus podem variar.'
        },
        {
          title: 'Baixar o rustup-init.exe do site oficial',
          body: 'Abra a página oficial de instalação do Rust (link ao final) e baixe o `rustup-init.exe` da sua arquitetura (a maioria dos PCs é 64 bits). Confira que o endereço começa com `https://` e pertence ao domínio `rust-lang.org`. Desconfie de sites que apenas se pareçam com esse.'
        },
        {
          title: 'Executar o instalador',
          body: 'Dê dois cliques no arquivo e siga as instruções na tela. Um terminal abre e mostra opções; a opção padrão ("proceed with standard installation", instalação padrão) serve para o curso. Se faltarem as ferramentas C++, o instalador avisa e oferece instalá-las.'
        },
        {
          title: 'Abrir um terminal novo',
          body: 'Feche o terminal e abra outro (PowerShell). Isso recarrega o PATH. Se o comando `rustc` ainda não for encontrado, reinicie a sessão do Windows (sair e entrar de novo).'
        },
        {
          title: 'Conferir as ferramentas instaladas',
          body: 'Rode os dois comandos abaixo. Cada um deve mostrar um número de versão. O perfil padrão do rustup inclui `rustc`, `cargo`, `rustfmt` e `clippy`.',
          code: 'rustc --version\ncargo --version'
        }
      ]
    },
    macos: {
      note: 'O método oficial é um script baixado com curl. Por segurança, vamos baixar para um arquivo, ler e só depois executar.',
      steps: [
        {
          title: 'Instalar as ferramentas de linha de comando da Apple',
          body: 'O Rust precisa de um linker. Rode o comando abaixo no app Terminal; uma janela do sistema pede confirmação e baixa as ferramentas. Se já estiverem instaladas, o comando avisa.',
          code: 'xcode-select --install'
        },
        {
          title: 'Baixar o script do rustup para um arquivo',
          body: 'O comando abaixo baixa o script do site oficial sem executá-lo. As opções exigem conexão HTTPS (TLS 1.2 ou superior).',
          code: "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs -o rustup-init.sh"
        },
        {
          title: 'Ler o script antes de rodar',
          body: 'Abra o arquivo e leia: é texto simples. Você deve ver que ele só baixa e prepara o rustup. Para sair do leitor, aperte `q`.',
          code: 'less rustup-init.sh'
        },
        {
          title: 'Executar o script',
          body: 'Rode o script e siga as instruções. Quando aparecer o menu, a opção padrão (instalação padrão) serve para o curso. No fim, deve aparecer uma mensagem dizendo que o Rust foi instalado.',
          code: 'sh rustup-init.sh'
        },
        {
          title: 'Abrir um terminal novo e conferir',
          body: 'O instalador coloca o `cargo` na pasta `~/.cargo/bin` e ajusta o PATH (a lista de pastas de programas) nos arquivos do seu shell. Feche e abra o Terminal para valer, e confira as versões.',
          code: 'rustc --version\ncargo --version'
        }
      ]
    },
    linux: {
      note: 'Aqui o exemplo é Debian/Ubuntu. Outras distribuições usam outro gerenciador de pacotes (dnf, pacman...) para o compilador C; veja a documentação da sua distribuição.',
      steps: [
        {
          title: 'Instalar um compilador C e o linker',
          body: 'Segundo o livro oficial, o Rust precisa de um linker, e no Ubuntu isso vem no pacote `build-essential`. O comando `sudo` executa como administrador: use-o só para instalar pacotes e confirme sua senha quando pedir.',
          code: 'sudo apt update\nsudo apt install build-essential curl'
        },
        {
          title: 'Baixar o script do rustup para um arquivo',
          body: 'O método oficial é um script do site `sh.rustup.rs`. Baixe para um arquivo em vez de executar direto; as opções exigem HTTPS (TLS 1.2 ou superior).',
          code: "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs -o rustup-init.sh"
        },
        {
          title: 'Ler o script antes de rodar',
          body: 'Abra o arquivo e leia o que ele faz (aperte `q` para sair). Ele não precisa de `sudo`: o Rust é instalado na sua pasta pessoal.',
          code: 'less rustup-init.sh'
        },
        {
          title: 'Executar o script',
          body: 'Rode o script e siga as instruções. A opção padrão (instalação padrão) serve para o curso. No fim aparece uma mensagem de que o Rust foi instalado.',
          code: 'sh rustup-init.sh'
        },
        {
          title: 'Abrir um terminal novo e conferir',
          body: 'O cargo fica em `~/.cargo/bin`, que o instalador adiciona ao PATH. Abra um terminal novo e confira as versões.',
          code: 'rustc --version\ncargo --version'
        }
      ]
    }
  },
  verify: {
    body: 'Em um terminal novo, peça a versão do compilador e do cargo. Se o comando não for encontrado, o problema mais provável é o PATH (veja a seção de problemas).',
    code: 'rustc --version\ncargo --version',
    expected: 'Cada comando mostra o nome da ferramenta seguido de um número de versão e uma data, sem mensagens de erro.'
  },
  firstSteps: [
    {
      title: 'Criar e rodar seu primeiro projeto',
      body: 'O `cargo new` cria uma pasta com tudo pronto: `Cargo.toml` (nome, versão e dependências do projeto), `src/main.rs` (seu código) e um `.gitignore`. O `cargo run` compila e executa. Você deve ver "Hello, world!" no terminal.',
      code: 'cargo new ola_rust\ncd ola_rust\ncargo run'
    },
    {
      title: 'Compilar, checar e rodar testes',
      body: '`cargo build` só compila (o programa vai para `target/debug/`); `cargo check` verifica erros sem gerar o programa e é mais rápido; `cargo build --release` gera a versão otimizada em `target/release/`. A pasta `target/` é gerada automaticamente: não a edite nem a envie ao repositório.',
      code: 'cargo check\ncargo build\ncargo build --release'
    },
    {
      title: 'Seu primeiro teste automatizado',
      body: 'Acrescente ao final de `src/main.rs` a função de teste abaixo e rode `cargo test`. O cargo compila e executa as funções marcadas com `#[test]` e informa se passaram.',
      code: '#[test]\nfn soma_funciona() {\n    assert_eq!(2 + 2, 4);\n}'
    },
    {
      title: 'Editor com rust-analyzer; formatar, analisar e atualizar',
      body: 'No VS Code, abra o painel de extensões (Ctrl+Shift+X), procure "rust-analyzer" e confira que o publicador é "The Rust Programming Language" (rust-lang) antes de instalar; a extensão já traz o programa, e ele dá sugestões e mostra erros enquanto você digita (abra a pasta do projeto). No terminal: `cargo fmt` arruma a formatação, `cargo clippy` sugere melhorias e `rustup update` atualiza o Rust para a versão estável mais recente.',
      code: 'cargo fmt\ncargo clippy\nrustup update'
    }
  ],
  troubleshooting: [
    {
      problem: 'Aparece "command not found" ou "não é reconhecido como nome de cmdlet" para rustc ou cargo.',
      fix: 'Feche o terminal e abra outro; se continuar, saia e entre de novo na sessão do sistema. O cargo fica em `%USERPROFILE%\\.cargo\\bin` (Windows) ou `~/.cargo/bin` (macOS/Linux) e essa pasta precisa estar no PATH.'
    },
    {
      problem: 'No Windows, a compilação falha com "linker `link.exe` not found" ou erro semelhante.',
      fix: 'Faltam as ferramentas de compilação C++. Abra o instalador do Visual Studio (ou Build Tools) e adicione a carga de trabalho de desenvolvimento para desktop com C++, que inclui o que o Rust precisa. Depois abra um terminal novo e rode `cargo build` de novo.'
    },
    {
      problem: 'No Linux ou macOS, aparece "linker `cc` not found" ao compilar.',
      fix: 'Instale um compilador C: no Ubuntu, `sudo apt install build-essential`; no macOS, `xcode-select --install`.'
    },
    {
      problem: 'O antivírus ou a rede da empresa bloqueia o download do instalador ou das bibliotecas.',
      fix: 'Não desative o antivírus nem o firewall. Peça à equipe de TI para liberar os domínios oficiais do Rust, ou tente em outra rede. Em redes com proxy, configure o proxy conforme a documentação do cargo.'
    },
    {
      problem: 'O VS Code não mostra sugestões de código nem erros em arquivos .rs.',
      fix: 'Confirme que a extensão rust-analyzer está instalada e habilitada, e abra a pasta do projeto (a que contém o `Cargo.toml`), não só um arquivo solto.'
    }
  ],
  safety: [
    'Baixe o Rust somente do site oficial (`rust-lang.org`) ou do endereço de `sh.rustup.rs`. Instaladores de "espelhos" ou de links recebidos por mensagem podem conter código malicioso.',
    'Scripts que são baixados e executados (`curl ... | sh`) rodam com os seus privilégios. Por isso este guia baixa o script para um arquivo e manda ler antes de executar; nunca rode com `sudo` um script que você não leu.',
    'Bibliotecas de terceiros (crates) rodam código na sua máquina ao compilar. Antes de adicionar uma ao `Cargo.toml`, confira no crates.io o nome exato (cuidado com nomes parecidos, os chamados "typosquatting"), quem publica, o número de downloads, o repositório e a data da última atualização.',
    'Há ferramentas da comunidade para procurar vulnerabilidades conhecidas nas dependências; se usar alguma, instale-a só do crates.io ou do repositório oficial dela, e trate o resultado como um apoio, não como garantia.',
    'Nunca coloque senhas, chaves ou tokens no código nem no `Cargo.toml`, e não os envie a repositórios. Use dados fictícios (por exemplo, usuario@example.com) nos exemplos e testes.'
  ],
  links: [
    { label: 'Página oficial de instalação do Rust', url: 'https://www.rust-lang.org/tools/install' },
    { label: 'Livro oficial: instalação', url: 'https://doc.rust-lang.org/book/ch01-01-installation.html' },
    { label: 'Livro oficial: primeiros passos com o Cargo', url: 'https://doc.rust-lang.org/book/ch01-03-hello-cargo.html' },
    { label: 'rustup no Windows (ferramentas C++)', url: 'https://rust-lang.github.io/rustup/installation/windows-msvc.html' },
    { label: 'Instalação do rust-analyzer', url: 'https://rust-analyzer.github.io/book/installation.html' },
    { label: 'Extensão rust-analyzer no VS Code Marketplace', url: 'https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer' }
  ]
}

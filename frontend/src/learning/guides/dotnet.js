export default {
  intro: 'C# é uma linguagem de programação e **.NET** é a plataforma que roda e constrói programas escritos nela. Para estudar, você precisa do **SDK do .NET** (SDK significa "kit de desenvolvimento"): ele traz o compilador, o ambiente que executa o programa e o comando `dotnet`, que cria projetos, compila e roda tudo pelo terminal.\n\nO curso de C#/.NET usa o SDK em todas as lições. Você também precisa de um editor: este guia mostra o **VS Code** com a extensão C# Dev Kit (Windows, macOS e Linux) e o **Visual Studio Community** (somente Windows). Escolha um; o SDK é o mesmo.',
  requirements: [
    'Windows, macOS ou Linux em uma versão que a página oficial do .NET liste como compatível.',
    'Conexão com a internet para baixar o instalador e os pacotes dos projetos.',
    'Espaço livre em disco: o SDK é pequeno perto do Visual Studio, que pode ocupar vários GB.',
    'Um terminal: PowerShell no Windows, Terminal no macOS e no Linux.',
    'Para usar o C# Dev Kit no VS Code, a documentação oficial pede entrar com uma conta de assinatura do Visual Studio; confira os termos atuais de licença e de uso.'
  ],
  os: {
    windows: {
      note: 'O jeito mais simples é o instalador do site oficial. A documentação da Microsoft também lista o winget e o Visual Studio como alternativas.',
      steps: [
        {
          title: 'Abrir a página oficial de download',
          body: 'Acesse dotnet.microsoft.com/download (link ao final). Confira que o endereço é do domínio `dotnet.microsoft.com` e que a conexão é `https://`.'
        },
        {
          title: 'Escolher o SDK (não só o runtime)',
          body: 'Baixe o **SDK** da versão marcada como recomendada ou LTS (suporte de longo prazo). O runtime sozinho só executa programas prontos; o SDK também constrói, e inclui os runtimes. Na linha do Windows, escolha a sua arquitetura; se não souber, x64 é a mais comum.'
        },
        {
          title: 'Conferir o checksum (opcional, recomendado)',
          body: 'A página de download mostra o checksum do arquivo. No PowerShell, na pasta Downloads, calcule o seu e compare com o da página (substitua pelo nome do arquivo que você baixou). Se os valores forem diferentes, não instale.',
          code: 'Get-FileHash .\\<NOME-DO-INSTALADOR>.exe -Algorithm SHA512'
        },
        {
          title: 'Executar o instalador',
          body: 'Dê dois cliques no arquivo baixado, escolha "Install" e siga as instruções. A documentação avisa que a instalação para todo o sistema pede privilégios de administrador: aceite o aviso do Windows (UAC) apenas para este instalador que você baixou.'
        },
        {
          title: 'Abrir um terminal novo',
          body: 'Feche e abra o PowerShell para que o sistema reconheça o comando `dotnet`. O instalador coloca o SDK em `Program Files\\dotnet` e ajusta o **PATH** (a lista de pastas onde o sistema procura programas).'
        },
        {
          title: 'Alternativa: winget',
          body: 'A documentação oficial também lista o gerenciador de pacotes do Windows. Procure o identificador do SDK e instale a versão mais recente; o comando `winget search` mostra os identificadores disponíveis (o número da versão faz parte do nome).',
          code: 'winget search Microsoft.DotNet.SDK'
        },
        {
          title: 'Alternativa: Visual Studio Community',
          body: 'Baixe o instalador na página oficial do Visual Studio e marque a carga de trabalho de desenvolvimento .NET para desktop (o nome exato pode variar). Ela instala o SDK junto. Confira os termos de licença atuais da edição Community na página da Microsoft.'
        },
        {
          title: 'Alternativa: VS Code com C# Dev Kit',
          body: 'Instale o VS Code do site oficial. Abra o painel de extensões (Ctrl+Shift+X), procure por "C# Dev Kit" e confira que o publicador é a Microsoft antes de instalar. Se o SDK estiver faltando, a extensão guia a instalação.'
        }
      ]
    },
    macos: {
      steps: [
        {
          title: 'Abrir a página oficial de download',
          body: 'Acesse dotnet.microsoft.com/download (link ao final) e confira o domínio e o `https://`.'
        },
        {
          title: 'Escolher o SDK para o seu processador',
          body: 'Baixe o **SDK** da versão recomendada ou LTS. Na linha do macOS, escolha **Arm64** se o seu Mac tem chip Apple (M1, M2...) ou **x64** se tem processador Intel.'
        },
        {
          title: 'Conferir o checksum (opcional, recomendado)',
          body: 'Compare o checksum que a página mostra com o do arquivo baixado. Substitua pelo nome do arquivo e rode na pasta de Downloads.',
          code: 'shasum -a 512 <NOME-DO-ARQUIVO-BAIXADO>'
        },
        {
          title: 'Abrir o instalador e seguir as etapas',
          body: 'Abra o arquivo baixado e siga o assistente. O instalador de pacote do macOS ajusta o sistema para você encontrar o comando `dotnet`.'
        },
        {
          title: 'Abrir um terminal novo',
          body: 'Feche e reabra o app Terminal e siga para a verificação. Se `dotnet` não for encontrado, a documentação oficial explica como ajustar o PATH no arquivo de perfil do seu shell.'
        },
        {
          title: 'Opcional: VS Code com C# Dev Kit',
          body: 'Instale o VS Code do site oficial, abra o painel de extensões (Cmd+Shift+X), procure "C# Dev Kit" e confira que o publicador é a Microsoft. Confira os termos atuais de licença da extensão.'
        }
      ]
    },
    linux: {
      note: 'O exemplo usa Ubuntu/Debian. Outras distribuições usam outro gerenciador de pacotes; a documentação oficial da Microsoft tem uma página por distribuição.',
      steps: [
        {
          title: 'Abrir a documentação oficial do seu sistema',
          body: 'Na página "Install .NET on Linux" (link ao final), escolha a sua distribuição. Ela mostra de qual repositório o pacote vem e qual versão está disponível; isso muda conforme a versão do Ubuntu.'
        },
        {
          title: 'Instalar o SDK pelo gerenciador de pacotes',
          body: 'No Ubuntu, a documentação indica instalar com o `apt`. O nome do pacote segue o padrão `dotnet-sdk-<versão>`; troque pelo número da versão estável mais recente que a sua página de distribuição listar. O `sudo` roda o comando como administrador; use-o só para instalar pacotes.',
          code: 'sudo apt-get update\nsudo apt-get install -y dotnet-sdk-<VERSÃO-DA-DOCUMENTAÇÃO>'
        },
        {
          title: 'Atenção a repositórios misturados',
          body: 'Use só uma fonte de pacotes para o .NET (a do Ubuntu ou a da Microsoft, conforme a sua página). A documentação alerta que misturar fontes causa problemas.'
        },
        {
          title: 'Alternativa: instalação manual ou por script',
          body: 'Se a sua distribuição não tiver o pacote, a documentação oficial descreve a instalação manual por arquivo. Baixe somente de `dotnet.microsoft.com` e confira o checksum publicado na página antes de extrair.'
        },
        {
          title: 'Opcional: VS Code com C# Dev Kit',
          body: 'Instale o VS Code do site oficial, abra o painel de extensões (Ctrl+Shift+X), procure "C# Dev Kit" e confira que o publicador é a Microsoft. Confira os termos atuais da extensão.'
        }
      ]
    }
  },
  verify: {
    body: 'Em um terminal novo, peça a versão do SDK. O comando `dotnet --info` mostra mais detalhes (SDKs, runtimes e sistema).',
    code: 'dotnet --version\ndotnet --info',
    expected: 'O primeiro comando mostra um número de versão do SDK; o segundo lista informações do SDK instalado, dos runtimes e do sistema operacional, sem erro de comando não encontrado.'
  },
  firstSteps: [
    {
      title: 'Criar, rodar e compilar um programa de console',
      body: 'O comando `dotnet new console` cria um projeto com um arquivo `.csproj` (configuração do projeto) e o `Program.cs` (seu código). O `dotnet run` compila e executa; você deve ver "Hello, World!" no terminal. O `dotnet build` apenas compila, e a primeira execução baixa o que for necessário.',
      code: 'mkdir OlaDotnet\ncd OlaDotnet\ndotnet new console\ndotnet run\ndotnet build'
    },
    {
      title: 'Editar o programa',
      body: 'Abra o `Program.cs` no editor e troque o texto. Salve (no VS Code é preciso salvar explicitamente) e rode `dotnet run` de novo. As pastas `bin/` e `obj/` são geradas automaticamente: não as edite nem as envie ao repositório.',
      code: 'Console.WriteLine("Olá, C#!");'
    },
    {
      title: 'Adicionar um pacote NuGet',
      body: 'Pacotes NuGet são bibliotecas prontas. Dentro da pasta do projeto, o comando abaixo registra o pacote no `.csproj` e o baixa. O exemplo é um pacote conhecido; confira o publicador no nuget.org antes de usar qualquer outro.',
      code: 'dotnet add package Newtonsoft.Json\ndotnet list package'
    }
  ],
  troubleshooting: [
    {
      problem: 'Aparece "dotnet: command not found" ou "não é reconhecido como nome de cmdlet".',
      fix: 'Feche e abra o terminal para recarregar o PATH. No Windows, confira com `where.exe dotnet`. No macOS e no Linux, se instalou manualmente, siga na documentação oficial como definir `DOTNET_ROOT` e o PATH.'
    },
    {
      problem: 'Aparece "No .NET SDKs were found" ou o `dotnet` usa a versão errada no Windows.',
      fix: 'É comum quando as versões x86 e x64 estão instaladas e a de 32 bits vem primeiro no PATH. Rode `where.exe dotnet` e, se a pasta "Program Files (x86)" aparecer antes, ajuste a ordem das entradas do PATH conforme a documentação oficial.'
    },
    {
      problem: 'O build demora mais que o esperado no Windows.',
      fix: 'A documentação da Microsoft cita o recurso "Smart App Control" do Windows como causa de lentidão em máquinas de desenvolvimento. Leia o aviso da documentação antes de decidir mexer em qualquer configuração de segurança do sistema.'
    },
    {
      problem: 'Aparece um erro de arquivo faltando, como `hostfxr.dll`, ao rodar o dotnet.',
      fix: 'A documentação oficial indica instalar o Microsoft Visual C++ Redistributable pelo site da Microsoft e depois repetir o comando.'
    },
    {
      problem: 'O VS Code não mostra IntelliSense nem o botão de criar projeto.',
      fix: 'Confirme que o C# Dev Kit está instalado e habilitado, que o SDK foi detectado e que você abriu a pasta do projeto. Reinicie o VS Code depois de instalar o SDK.'
    }
  ],
  safety: [
    'Baixe o SDK somente de `dotnet.microsoft.com` e confira o checksum que a página publica. Nunca use "ativadores", instaladores piratas ou espelhos não oficiais do Visual Studio.',
    'Telemetria: o CLI do .NET envia dados de uso à Microsoft por padrão. A documentação oficial diz que, para desativar, defina a variável de ambiente `DOTNET_CLI_TELEMETRY_OPTOUT` com o valor `1` ou `true` (antes de instalar, se quiser incluir o envio da própria instalação). Leia a política atual na documentação.',
    'Pacotes NuGet executam código no seu build. Antes de adicionar um, confira no nuget.org o nome exato (atenção a nomes parecidos), o publicador, os downloads e o repositório.',
    'Não coloque senhas, chaves de API nem strings de conexão reais no código nem no repositório. Em exemplos, use dados fictícios (por exemplo, usuario@example.com e "Maria Exemplo").',
    'Para a extensão C# Dev Kit e o Visual Studio, confira os termos de licença atuais e o que cada ferramenta coleta; instale apenas pelas páginas oficiais.'
  ],
  links: [
    { label: 'Página oficial de download do .NET', url: 'https://dotnet.microsoft.com/download' },
    { label: 'Instalar o .NET no Windows (Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/core/install/windows' },
    { label: 'Instalar o .NET no macOS (Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/core/install/macos' },
    { label: 'Instalar o .NET no Ubuntu (Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/dotnet/core/install/linux-ubuntu-install' },
    { label: 'Primeiros passos com C# no VS Code', url: 'https://code.visualstudio.com/docs/csharp/get-started' },
    { label: 'Telemetria do SDK e CLI do .NET', url: 'https://learn.microsoft.com/en-us/dotnet/core/tools/telemetry' }
  ]
}

export default {
  intro: '**Terraform** e **OpenTofu** são ferramentas de **Infraestrutura como Código** (IaC): em vez de clicar em telas para criar servidores, redes e arquivos, você descreve o que quer em arquivos de texto e a ferramenta faz o trabalho. Pense numa receita de bolo: você escreve a receita (os arquivos `.tf`) e a ferramenta executa, sempre do mesmo jeito.\n\nAs duas têm a mesma ideia e comandos parecidos. Conforme a documentação, escolha **uma** delas e instale só ela; o curso de Infraestrutura como Código funciona com qualquer uma. Neste guia, onde o comando muda, mostramos `terraform` e `tofu` lado a lado.\n\nPara estudar sem risco e sem custo, vamos usar um projeto **100% local**: o "recurso" será apenas um arquivo de texto na sua pasta de estudo, criado por um provedor local. Nada é criado na nuvem.',
  requirements: [
    'Windows, macOS ou Linux com acesso à internet para baixar a ferramenta e o provedor local',
    'Um terminal (PowerShell no Windows, Terminal no macOS e no Linux)',
    'Permissão para criar uma pasta de estudo e, no Linux, `sudo` apenas para instalar pacotes',
    'Nenhuma conta de nuvem é necessária neste guia'
  ],
  os: {
    windows: {
      note: 'Escolha UMA ferramenta (Terraform OU OpenTofu). O **PATH** é a lista de pastas onde o Windows procura programas quando você digita um comando.',
      steps: [
        {
          title: 'Opção A (Terraform): baixar o zip oficial',
          body: 'Abra a página oficial de instalação do Terraform (veja Links), confira que o endereço é do domínio da HashiCorp e baixe o arquivo zip para Windows (AMD64 na maioria dos computadores atuais). A página oficial lista apenas o download do zip para Windows.'
        },
        {
          title: 'Conferir a integridade do download (recomendado)',
          body: 'A página oficial publica um arquivo de somas SHA256 assinado. Baixe-o da mesma página e compare o hash do zip com o valor listado para o seu arquivo. O hash calculado deve ser igual ao publicado.',
          code: 'Get-FileHash -Algorithm SHA256 .\\NOME-DO-ARQUIVO.zip'
        },
        {
          title: 'Extrair e colocar no PATH',
          body: 'Extraia o zip: o Terraform é um único executável, `terraform.exe`. Mova-o para uma pasta que você já tenha no PATH, ou crie uma pasta sua (por exemplo, `C:\\ferramentas`) e adicione-a ao PATH nas configurações de variáveis de ambiente do usuário. Feche e abra um terminal novo depois.'
        },
        {
          title: 'Opção B (OpenTofu): winget',
          body: 'A documentação do OpenTofu lista o `winget`, o gerenciador de pacotes do Windows. Se der erro, confira se a pasta de links do winget (em `%LOCALAPPDATA%\\Microsoft\\WinGet\\Links`) está no PATH.',
          code: 'winget install --exact --id=OpenTofu.Tofu'
        },
        {
          title: 'Opção B (alternativa): Scoop',
          body: 'A documentação do OpenTofu também lista o Scoop, se você já o usa. Se preferir não usar gerenciador de pacotes, a página de instalação "standalone" do OpenTofu explica o zip manual e como conferir os checksums.',
          code: 'scoop bucket add main\nscoop install main/opentofu'
        },
        {
          title: 'Terraform via Chocolatey (opcional)',
          body: 'Você pode encontrar tutoriais que usam o Chocolatey, mas a página oficial de instalação do Terraform lista apenas o zip para Windows, então um pacote de gerenciador de terceiros não é mantido pela HashiCorp. Prefira o zip oficial.'
        }
      ]
    },
    macos: {
      note: 'Escolha UMA ferramenta. O **Homebrew** é um gerenciador de pacotes para macOS; se você não o tem, instale-o pelo site oficial do Homebrew ou use o download direto do zip.',
      steps: [
        {
          title: 'Terraform com Homebrew',
          body: 'Comandos listados na página oficial de instalação do Terraform. Eles adicionam o repositório da HashiCorp e instalam o Terraform.',
          code: 'brew tap hashicorp/tap\nbrew install hashicorp/tap/terraform'
        },
        {
          title: 'OpenTofu com Homebrew',
          body: 'Segundo a documentação do OpenTofu, o pacote está no repositório principal do Homebrew, então não precisa de `tap`.',
          code: 'brew update\nbrew install opentofu'
        },
        {
          title: 'Alternativa: zip oficial',
          body: 'Ambos os projetos oferecem binários zip nas páginas oficiais, com arquivos de checksum para conferência. Para Apple Silicon escolha ARM64; para Mac Intel, AMD64. Extraia e coloque o executável numa pasta do PATH.'
        }
      ]
    },
    linux: {
      note: 'Abaixo, o caminho para Debian/Ubuntu. Outras distribuições (Fedora, RHEL, Alpine, Arch...) usam outro gerenciador de pacotes: siga a página oficial de instalação da ferramenta escolhida.',
      steps: [
        {
          title: 'Terraform: repositório oficial APT',
          body: 'Comandos da página oficial do Terraform. O primeiro baixa a chave de assinatura da HashiCorp, o segundo registra o repositório (que só vale com essa chave) e o terceiro instala. O `sudo` é necessário aqui porque o pacote vai para pastas do sistema.',
          code: 'wget -O - https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg\necho "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(grep -oP \'(?<=UBUNTU_CODENAME=).*\' /etc/os-release || lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list\nsudo apt update && sudo apt install terraform'
        },
        {
          title: 'OpenTofu: baixar o script instalador (sem executar ainda)',
          body: 'A documentação do OpenTofu oferece um script instalador. Baixe-o para um arquivo e LEIA antes de executar; não envie o conteúdo direto para o shell.',
          code: 'curl --proto \'=https\' --tlsv1.2 -fsSL https://get.opentofu.org/install-opentofu.sh -o install-opentofu.sh\nless install-opentofu.sh'
        },
        {
          title: 'OpenTofu: executar o script depois de ler',
          body: 'Com o conteúdo conferido, execute com o método de pacote `deb` e apague o script. Não use a opção que desativa a verificação de integridade do script.',
          code: 'chmod +x install-opentofu.sh\n./install-opentofu.sh --install-method deb\nrm -f install-opentofu.sh'
        },
        {
          title: 'OpenTofu: alternativa pelo Homebrew',
          body: 'A documentação do OpenTofu também lista o Homebrew para Linux. A mesma página oficial descreve a configuração manual do repositório APT assinado, se você preferir não usar o script.'
        }
      ]
    }
  },
  verify: {
    body: 'Abra um terminal NOVO (para o PATH atualizar) e peça a versão da ferramenta que você instalou.',
    code: 'terraform version\n# ou, se você instalou o OpenTofu:\ntofu -version',
    expected: 'Mostra o nome da ferramenta, um número de versão e a plataforma do seu computador.'
  },
  firstSteps: [
    {
      title: 'Criar a pasta de estudo e o main.tf',
      body: 'Crie uma pasta vazia só para este exercício e, dentro dela, o arquivo `main.tf` com o conteúdo abaixo. Ele declara o provedor local e um recurso `local_file` que cria um arquivo de texto. É um exemplo ilustrativo baseado na documentação do provedor. Funciona nas duas ferramentas.',
      code: 'terraform {\n  required_providers {\n    local = {\n      source = "hashicorp/local"\n    }\n  }\n}\n\nresource "local_file" "ola" {\n  content  = "Ola, infraestrutura como codigo!"\n  filename = "saida/ola.txt"\n}'
    },
    {
      title: 'init e plan: preparar e ler o plano',
      body: 'O `init` baixa o provedor local para a pasta do projeto. O `plan` mostra o que SERIA criado, sem criar nada: leia o plano com calma (linhas com `+` serão criadas). Use `tofu` no lugar de `terraform` se for o seu caso.',
      code: 'terraform init\nterraform plan'
    },
    {
      title: 'apply e destroy: criar e desfazer',
      body: 'O `apply` mostra o plano de novo e pede que você digite `yes` para confirmar; depois, o arquivo `saida/ola.txt` aparece na pasta. O `destroy` mostra o que será removido, pede confirmação e apaga o arquivo. Esse é o ciclo completo: init, plan, apply, destroy.',
      code: 'terraform apply\nterraform destroy'
    },
    {
      title: 'Formatar e validar',
      body: 'O `fmt` arruma o estilo dos arquivos `.tf` e o `validate` confere se a configuração está coerente, sem criar nada. Repare no arquivo de estado (`terraform.tfstate`, ou o equivalente do OpenTofu) criado na pasta: ele é o "caderno" onde a ferramenta anota o que já criou.',
      code: 'terraform fmt\nterraform validate'
    }
  ],
  troubleshooting: [
    {
      problem: 'O terminal diz que `terraform` ou `tofu` não é reconhecido / comando não encontrado.',
      fix: 'O executável não está numa pasta do PATH. Confira onde ele foi instalado, adicione essa pasta ao PATH (ou mova o executável para uma pasta que já esteja nele) e abra um terminal novo. No winget, confira o PATH da pasta de links do winget.'
    },
    {
      problem: '`init` falha ao baixar o provedor (erro de rede ou de certificado).',
      fix: 'Confira sua internet e se a rede da empresa/escola exige proxy; peça ao suporte as configurações corretas. Nunca desative a verificação de certificado para contornar o erro.'
    },
    {
      problem: 'O `plan` diz que não encontrou arquivos de configuração.',
      fix: 'Você está na pasta errada. Entre na pasta onde está o `main.tf` e rode o comando de novo.'
    },
    {
      problem: '`validate` aponta erro de sintaxe.',
      fix: 'Leia a linha indicada na mensagem; geralmente é uma aspa ou chave `}` faltando. Rode `fmt` para ajudar a enxergar a estrutura.'
    },
    {
      problem: 'Aparece erro de permissão ao instalar no Linux.',
      fix: 'Use `sudo` apenas nos comandos de instalação de pacotes (apt). Não rode o Terraform/OpenTofu inteiro como administrador para estudar.'
    }
  ],
  safety: [
    'Baixe somente dos sites oficiais (HashiCorp e OpenTofu) e confira checksum/assinatura conforme a documentação. Evite espelhos e "versões modificadas".',
    'Leia SEMPRE o plano antes de aplicar: o `apply` pode criar, alterar e apagar coisas. Durante o estudo, não aplique em contas de nuvem de produção.',
    'O arquivo de estado pode conter segredos em texto puro. Não o envie ao Git: ponha `terraform.tfstate`, `*.tfstate.*` e a pasta `.terraform/` no `.gitignore`.',
    'Nunca escreva senhas, chaves ou tokens dentro dos arquivos `.tf`. Quando for usar uma nuvem, entregue credenciais por variáveis de ambiente ou perfil da CLI do provedor, nunca no código.',
    'Use só dados fictícios nos exemplos; evite gravar dados pessoais em arquivos locais de estudo. Em contas de nuvem de estudo, ative alertas de custo e 2FA e rode `destroy` ao terminar.'
  ],
  links: [
    { label: 'Terraform: página oficial de instalação (HashiCorp)', url: 'https://developer.hashicorp.com/terraform/install' },
    { label: 'Terraform: dados sensíveis no arquivo de estado', url: 'https://developer.hashicorp.com/terraform/language/state/sensitive-data' },
    { label: 'OpenTofu: instalação', url: 'https://opentofu.org/docs/intro/install/' },
    { label: 'OpenTofu: instalação standalone e verificação de integridade', url: 'https://opentofu.org/docs/intro/install/standalone/' },
    { label: 'OpenTofu: comandos da CLI', url: 'https://opentofu.org/docs/cli/commands/' }
  ]
}

export default {
  intro: 'PHP é uma linguagem que roda em um servidor: o navegador pede uma página, o PHP executa o código e devolve o resultado em HTML. Para estudar no seu computador, você precisa do interpretador `php` e, se quiser, de um servidor. O PHP já traz um **servidor embutido** simples, suficiente para o curso.\n\nHá dois caminhos. (a) Instalar só o PHP e usar o servidor embutido: leve e igual em qualquer sistema. (b) No Windows, instalar um pacote tudo-em-um como o **XAMPP** (Apache, banco MariaDB e PHP juntos). Também há o **Composer**, o gerenciador de bibliotecas do PHP, usado em partes do curso.',
  requirements: [
    'Windows, macOS ou Linux, com internet para baixar os instaladores.',
    'Um terminal (PowerShell no Windows) e um editor de texto, como o VS Code.',
    'Para o caminho (b), Windows e alguns GB livres em disco.',
    'Uma rede doméstica ou de estudo em que você controle o acesso: o servidor de estudo nunca deve ficar acessível pela internet.'
  ],
  os: {
    windows: {
      note: 'Escolha UM caminho: (a) PHP oficial + servidor embutido, ou (b) pacote XAMPP. O caminho (a) é mais leve e é o usado nos exemplos de "Primeiros passos".',
      steps: [
        {
          title: 'Caminho (a): baixar o PHP do site oficial para Windows',
          body: 'Acesse a página de downloads do PHP para Windows (link ao final, no site oficial php.net) e baixe o arquivo **zip** da versão estável mais recente, da sua arquitetura (x64 na maioria dos PCs). Para linha de comando e servidor embutido, a documentação indica a variante **Non Thread Safe (NTS)**; o nome exato pode variar. Compare o checksum SHA-256 que a página mostra com o do arquivo (`Get-FileHash -Algorithm SHA256 arquivo.zip`). Confira o endereço e o `https://`. Se o PHP reclamar de uma DLL faltando (como `VCRUNTIME`), a página indica instalar o pacote Visual C++ Redistributable da Microsoft.'
        },
        {
          title: 'Extrair para uma pasta simples',
          body: 'Extraia o zip para uma pasta sem espaços no caminho, por exemplo `C:\\php`. Dentro estará o `php.exe`.'
        },
        {
          title: 'Adicionar a pasta ao PATH',
          body: 'O **PATH** é a lista de pastas onde o sistema procura programas. Pesquise "Editar as variáveis de ambiente do sistema" no menu Iniciar, abra "Variáveis de Ambiente", edite `Path` do usuário e adicione `C:\\php`. Os nomes exatos dos menus podem variar. Abra um terminal novo depois.'
        },
        {
          title: 'Criar o php.ini de estudo',
          body: 'O `php.ini` é o arquivo de configuração do PHP. Na pasta do PHP, copie o modelo de desenvolvimento para o nome `php.ini`. Para produção real, o projeto oferece outro modelo com padrões mais seguros; nunca publique um site com o modelo de desenvolvimento.',
          code: 'Copy-Item C:\\php\\php.ini-development C:\\php\\php.ini'
        },
        {
          title: 'Caminho (b): pacote XAMPP',
          body: 'Se preferir o tudo-em-um, baixe o instalador do XAMPP na página oficial da Apache Friends (link ao final) e siga o instalador. Ele traz o Painel de Controle do XAMPP para ligar e desligar o Apache e o banco MariaDB. O Laragon é outra opção popular para Windows; consulte os termos de licença no site dele.'
        },
        {
          title: 'XAMPP: avisos de segurança antes de usar',
          body: 'A documentação do XAMPP diz que ele serve para desenvolvimento, não para produção, e que o administrador do MySQL/MariaDB (usuário `root`) vem sem senha. Use apenas no seu computador, não exponha à rede nem à internet, defina uma senha para o `root` e não coloque dados pessoais reais.'
        },
        {
          title: 'Instalar o Composer',
          body: 'No Windows, a documentação oficial indica o instalador `Composer-Setup.exe`, baixado da página getcomposer.org/download (link ao final). Ele ajusta o PATH por você. Feche e abra o terminal depois.'
        }
      ]
    },
    macos: {
      note: 'O site do PHP não oferece instalador para macOS; o caminho comum é o gerenciador de pacotes Homebrew (pressupõe que ele já esteja instalado, conforme brew.sh).',
      steps: [
        {
          title: 'Instalar o PHP com o Homebrew',
          body: 'No Terminal, rode o comando abaixo. O Homebrew instala o PHP na versão estável mais recente que ele oferece. Se você ainda não tem o Homebrew, siga as instruções do site oficial dele e leia o script antes de executar.',
          code: 'brew install php'
        },
        {
          title: 'Instalar o Composer',
          body: 'Siga a página oficial getcomposer.org/download (link ao final). Ela traz os comandos que baixam o instalador, conferem a assinatura (hash) dele e o executam; copie sempre da página, porque o hash muda a cada versão. Para deixar `composer` disponível em qualquer pasta, a documentação mostra mover o arquivo `composer.phar` para uma pasta do PATH.',
          code: "php -r \"copy('https://getcomposer.org/installer', 'composer-setup.php');\"\n# Copie da página oficial o comando que compara o hash, substituindo pelo hash atual:\n# php -r \"if (hash_file('sha384', 'composer-setup.php') === '<HASH-DA-PÁGINA-OFICIAL>') { echo 'Installer verified'.PHP_EOL; } else { echo 'Installer corrupt'.PHP_EOL; unlink('composer-setup.php'); exit(1); }\"\nphp composer-setup.php\nphp -r \"unlink('composer-setup.php');\""
        },
        {
          title: 'Colocar o Composer no PATH',
          body: 'A documentação do Composer indica mover o arquivo para uma pasta do PATH; use `~/.local/bin` se não quiser usar privilégios de administrador. Se a pasta não existir, crie-a primeiro.',
          code: 'mkdir -p ~/.local/bin\nmv composer.phar ~/.local/bin/composer'
        }
      ]
    },
    linux: {
      note: 'O exemplo é Debian/Ubuntu. Outras distribuições usam outro gerenciador de pacotes; veja a página oficial de downloads do PHP e a documentação da sua distribuição.',
      steps: [
        {
          title: 'Instalar o PHP pelos pacotes da distribuição',
          body: 'A página oficial do PHP recomenda os pacotes da sua distribuição. No Debian/Ubuntu, o pacote `php-cli` traz só o interpretador de linha de comando (sem instalar um servidor web). O `sudo` roda como administrador; use-o só para instalar pacotes.',
          code: 'sudo apt update\nsudo apt install -y php-cli'
        },
        {
          title: 'Instalar extensões comuns',
          body: 'No Debian/Ubuntu, as extensões costumam ser pacotes separados (por exemplo, `php-sqlite3` e `php-mbstring`). Depois de instalar, confira com `php -m` (veja "Verificar").',
          code: 'sudo apt install -y php-sqlite3 php-mbstring'
        },
        {
          title: 'Instalar o Composer',
          body: 'Instale o Composer só pelas instruções de getcomposer.org/download: baixe o instalador, confira o hash que a página publica e então execute. Copie o comando da página, porque o hash muda a cada versão.',
          code: "php -r \"copy('https://getcomposer.org/installer', 'composer-setup.php');\"\n# Copie da página oficial o comando que compara o hash, substituindo pelo hash atual:\n# php -r \"if (hash_file('sha384', 'composer-setup.php') === '<HASH-DA-PÁGINA-OFICIAL>') { echo 'Installer verified'.PHP_EOL; } else { echo 'Installer corrupt'.PHP_EOL; unlink('composer-setup.php'); exit(1); }\"\nphp composer-setup.php\nphp -r \"unlink('composer-setup.php');\""
        },
        {
          title: 'Colocar o Composer no PATH',
          body: 'A documentação indica mover o arquivo para uma pasta do PATH. Para evitar `sudo`, use `~/.local/bin` (em muitas distribuições ela já está no PATH; se não estiver, abra um terminal novo ou adicione-a ao PATH).',
          code: 'mkdir -p ~/.local/bin\nmv composer.phar ~/.local/bin/composer'
        }
      ]
    }
  },
  verify: {
    body: 'Em um terminal novo, confira o PHP e o Composer. Para listar as extensões carregadas, use `php -m`.',
    code: 'php -v\ncomposer --version\nphp -m',
    expected: 'O primeiro comando mostra a versão do PHP; o segundo mostra o nome Composer e um número de versão; o terceiro lista as extensões carregadas (procure por `mbstring` e `pdo_sqlite`).'
  },
  firstSteps: [
    {
      title: 'Criar o index.php',
      body: 'Crie uma pasta de estudo, entre nela e crie o arquivo `index.php` com o código abaixo. O trecho `<?php` marca o início do código PHP.',
      code: '<?php\necho "Olá, PHP!";'
    },
    {
      title: 'Rodar o servidor embutido só no seu computador',
      body: 'Na pasta do `index.php`, rode o comando abaixo. O endereço `127.0.0.1` significa "esta máquina": só você acessa. Não use `0.0.0.0`, que abre o servidor para toda a rede. Abra http://127.0.0.1:8000 no navegador e você deve ver "Olá, PHP!". Para parar o servidor, use Ctrl+C no terminal.',
      code: 'php -S 127.0.0.1:8000'
    },
    {
      title: 'Habilitar extensões no php.ini',
      body: 'Descubra qual `php.ini` está em uso com o comando abaixo. No Windows, abra o arquivo, procure a linha da extensão (por exemplo, `;extension=mbstring`), retire o ponto e vírgula do início e salve; a documentação mostra que o nome simples da extensão é a forma recomendada. Confira com `php -m`. Habilite só o que precisar.',
      code: 'php --ini\nphp -m'
    },
    {
      title: 'Mostrar erros só em estudo',
      body: 'Durante o estudo, é útil ver os erros na tela: o modelo `php.ini-development` já faz isso. Em um site real, deixe `display_errors` desligado e registre os erros em um arquivo protegido, porque mensagens de erro podem revelar caminhos, consultas e dados pessoais.',
      code: 'display_errors = On\nerror_reporting = E_ALL'
    }
  ],
  troubleshooting: [
    {
      problem: '"php" não é reconhecido como nome de cmdlet, ou "command not found".',
      fix: 'A pasta do PHP não está no PATH ou o terminal foi aberto antes de você mudar o PATH. Feche e abra o terminal; no Windows confirme que `C:\\php` (ou a sua pasta) está em `Path`.'
    },
    {
      problem: 'No Windows, o PHP não abre por causa de uma DLL faltando (como VCRUNTIME).',
      fix: 'Instale o pacote Visual C++ Redistributable correspondente, indicado na página de downloads do PHP para Windows, pelo site da Microsoft.'
    },
    {
      problem: 'A porta 8000 já está em uso.',
      fix: 'Outro programa usa a porta. Troque o número (por exemplo, `php -S 127.0.0.1:8080`) e acesse o novo endereço no navegador.'
    },
    {
      problem: 'Uma extensão aparece como não carregada em `php -m` mesmo depois de editar o php.ini.',
      fix: 'Você pode ter editado outro arquivo: rode `php --ini` e confira a linha do arquivo carregado. Verifique também o nome da extensão e, no Windows, se `extension_dir` aponta para a pasta `ext` do PHP. Reinicie o servidor depois de salvar.'
    },
    {
      problem: 'No XAMPP, o Apache não inicia.',
      fix: 'Muitas vezes outra aplicação já usa a mesma porta. Veja a mensagem no Painel de Controle e troque a porta do Apache, ou feche o outro programa. Não desative o firewall para resolver.'
    }
  ],
  safety: [
    'O servidor embutido do PHP é só para estudo. A documentação do PHP diz para não usá-lo em rede pública nem em produção. Use `127.0.0.1` e nunca `0.0.0.0` em rede que você não controla; não faça redirecionamento de porta no roteador para ele.',
    'XAMPP e pacotes parecidos são para desenvolvimento. O administrador do MySQL/MariaDB (`root`) vem sem senha no XAMPP: defina uma senha, não abra o banco para a rede e não coloque dados pessoais reais. Use dados fictícios (por exemplo, "Maria Exemplo" e usuario@example.com).',
    'Baixe PHP, XAMPP e Composer apenas dos sites oficiais. No Composer, confira o hash do instalador conforme a página oficial antes de executar; se o resultado for "corrupt", apague o arquivo e não o execute.',
    'Pacotes do Composer (do Packagist) rodam código no seu projeto. Antes de instalar, confira o nome exato, o publicador, o repositório e a data da última atualização, e desconfie de nomes parecidos com os de pacotes conhecidos.',
    'Apague arquivos de teste como `phpinfo()` depois de usar: eles mostram caminhos e configurações. Nunca deixe `display_errors` ligado em um site real.'
  ],
  links: [
    { label: 'Onde baixar o PHP (php.net)', url: 'https://www.php.net/downloads.php' },
    { label: 'PHP para Windows (downloads oficiais)', url: 'https://www.php.net/downloads.php?os=windows' },
    { label: 'Servidor web embutido (manual do PHP)', url: 'https://www.php.net/manual/en/features.commandline.webserver.php' },
    { label: 'XAMPP (Apache Friends)', url: 'https://www.apachefriends.org/download.html' },
    { label: 'Notas de segurança do XAMPP para Windows', url: 'https://www.apachefriends.org/faq_windows.html' },
    { label: 'Download e instalação do Composer', url: 'https://getcomposer.org/download/' }
  ]
}

export default {
  intro: 'SQL é a linguagem usada para conversar com bancos de dados: criar tabelas, guardar linhas e fazer perguntas ("quais clientes moram em tal cidade?"). Para praticar, você não precisa instalar um servidor de banco de dados. O **SQLite** guarda tudo em um único arquivo (por exemplo `estudo.db`), como se fosse uma planilha muito poderosa.\n\nO SQLite já vem com o Python (módulo `sqlite3` da biblioteca padrão), então você pode praticar só com o Python que instalou. Aqui você também vai conhecer uma interface gráfica gratuita, o **DB Browser for SQLite**, que mostra tabelas e dados em uma tela de planilha e deixa rodar comandos SQL. Se um dia precisar de uma ferramenta mais ampla para vários tipos de banco, o **DBeaver Community** é outra opção gratuita; neste guia seguimos com o DB Browser porque é feito especificamente para SQLite.\n\nOs cursos de Python e de Big Data usam SQL nos exercícios. Em tudo aqui use apenas dados **fictícios**.',
  requirements: [
    'Python instalado, se for usar o módulo `sqlite3` (veja o guia de Python)',
    'Windows, macOS ou Linux (confira os sistemas suportados nas páginas oficiais)',
    'Conexão com a internet para baixar a interface gráfica (opcional)',
    'Permissão para instalar programas (no Linux a senha de administrador pode ser pedida)'
  ],
  os: {
    windows: {
      steps: [
        { title: 'Praticar com o Python (já pronto)', body: 'O módulo `sqlite3` já está instalado junto com o Python, sem nada a mais. Você vai usá-lo no "primeiro uso". Os próximos passos instalam a interface gráfica.' },
        { title: 'Abrir o site oficial', body: 'No navegador digite você mesmo `sqlitebrowser.org` e abra a página de downloads. Confira o domínio e o https. Evite sites de "download grátis" que revendem instaladores.' },
        { title: 'Baixar o instalador', body: 'Na seção do Windows, escolha o instalador **MSI** da sua arquitetura (a maioria dos PCs é 64 bits; em Windows no processador ARM, escolha a opção ARM64). Há também uma versão `.zip` sem instalador.' },
        { title: 'Instalar', body: 'Abra o `.msi` e siga o assistente com as opções padrão. Se o Windows exibir um aviso do SmartScreen, confira que o arquivo veio do site oficial antes de continuar.' },
        { title: 'Abrir o programa', body: 'Procure por "DB Browser for SQLite" no menu Iniciar. Abre uma janela em branco com botões como "New Database" e "Open Database" (os nomes exatos podem variar).' },
        { title: 'Ferramenta de linha de comando (opcional)', body: 'A página de downloads do SQLite (`sqlite.org/download.html`) oferece um pacote **sqlite-tools** para Windows com o programa `sqlite3.exe`. Baixe o `.zip`, extraia numa pasta sua e rode `sqlite3.exe` a partir dessa pasta. A página lista um checksum SHA3-256 do arquivo para conferência.' }
      ]
    },
    macos: {
      steps: [
        { title: 'Praticar com o Python (já pronto)', body: 'O módulo `sqlite3` vem com o Python do python.org, sem instalar nada a mais.' },
        { title: 'Baixar a interface gráfica', body: 'Em `sqlitebrowser.org`, abra a página de downloads e baixe o **DMG** para macOS (ele é universal). Confira o domínio e o https.' },
        { title: 'Instalar', body: 'Abra o `.dmg` e arraste o aplicativo para a pasta Aplicativos. Na primeira vez, o macOS pode pedir confirmação para abrir um app baixado da internet; confirme só se o arquivo veio do site oficial.' },
        { title: 'Alternativa: Homebrew', body: 'A página oficial de downloads lista o Homebrew para quem já o usa.', code: 'brew install db-browser-for-sqlite' },
        { title: 'Ferramenta de linha de comando (opcional)', body: 'Pelo Terminal, digite `sqlite3 --version`: em muitos Macs o programa já existe. Se não existir, a página `sqlite.org/download.html` oferece o pacote **sqlite-tools** para macOS. Esses binários não são assinados: confira o checksum SHA3-256 listado na página antes de usar, e siga a orientação da própria página sobre a quarentena do macOS.' }
      ]
    },
    linux: {
      note: 'Os comandos abaixo valem para Debian e Ubuntu. Outras distribuições usam outro gerenciador (por exemplo `dnf` no Fedora); veja a página oficial de downloads do DB Browser.',
      steps: [
        { title: 'Praticar com o Python (já pronto)', body: 'O módulo `sqlite3` vem com o Python da distribuição, sem instalar nada a mais.' },
        { title: 'Atualizar a lista de pacotes', body: 'O `sudo` executa o comando como administrador e pede sua senha, o que é necessário para instalar programas do sistema.', code: 'sudo apt-get update' },
        { title: 'Instalar a interface gráfica', body: 'No Debian, a página oficial indica o pacote abaixo (pode ser mais antigo que o do site). No Ubuntu e derivados, a página explica como adicionar o PPA do projeto; leia e use apenas as instruções do site oficial. Há também AppImage e Snap.', code: 'sudo apt-get install sqlitebrowser' },
        { title: 'Instalar a linha de comando (opcional)', body: 'A ferramenta `sqlite3` costuma estar nos repositórios da distribuição; no Debian e no Ubuntu o pacote se chama `sqlite3`.', code: 'sudo apt-get install sqlite3' },
        { title: 'Abrir o programa', body: 'Procure por "DB Browser for SQLite" no menu de aplicativos, ou digite `sqlitebrowser` no terminal.' }
      ]
    }
  },
  verify: {
    body: 'A forma mais simples é pelo Python: este comando cria um banco na memória e pede a versão do SQLite embutida. No Windows troque `python3` por `py`. Para a interface gráfica, basta abrir o programa e ver a janela inicial.',
    code: 'python3 -c "import sqlite3; print(sqlite3.sqlite_version)"',
    expected: 'o terminal mostra um número de versão do SQLite, sem erro'
  },
  firstSteps: [
    { title: 'Criar banco, tabela e dados fictícios com o Python', body: 'Salve como `banco.py` e rode `python banco.py`. O arquivo `estudo.db` é criado na pasta. Os pontos de interrogação (`?`) são **placeholders**: o Python troca pelos valores com segurança, o que evita a falha chamada SQL injection. Nunca monte SQL juntando texto com `+` ou f-strings.', code: `import sqlite3

con = sqlite3.connect("estudo.db")
cur = con.cursor()
cur.execute("CREATE TABLE IF NOT EXISTS aluno(nome TEXT, cidade TEXT, nota REAL)")
dados = [
    ("Maria Exemplo", "Cidade Exemplo", 8.5),
    ("Joao Exemplo", "Cidade Exemplo", 7.0),
]
cur.executemany("INSERT INTO aluno VALUES(?, ?, ?)", dados)
con.commit()
for linha in cur.execute("SELECT nome, nota FROM aluno ORDER BY nota DESC"):
    print(linha)
con.close()` },
    { title: 'Abrir e explorar no DB Browser', body: 'No DB Browser, use "Open Database" e escolha `estudo.db` (ou "New Database" para criar outro arquivo). Veja a tabela na aba de dados (Browse Data). Na aba de comandos (Execute SQL), digite uma consulta, execute e veja o resultado. Alterações só são gravadas quando você usa o botão de gravar mudanças (Write Changes); os nomes exatos podem variar.', code: 'SELECT nome, cidade FROM aluno WHERE nota >= 8;' },
    { title: 'Fazer um backup do banco', body: 'Como o banco é um arquivo, o backup é uma cópia dele. Feche o programa e copie o arquivo `estudo.db` para outra pasta, com a data no nome. Faça isso antes de testar comandos que apagam ou alteram muitos dados.' },
    { title: 'Linha de comando (se instalada)', body: 'Abra o banco com `sqlite3 estudo.db`. Dentro dele, comandos que começam com ponto são do programa: `.tables` lista as tabelas, `.schema` mostra como foram criadas, `.help` lista os demais e `.quit` sai. Os comandos SQL terminam com ponto e vírgula.', code: `sqlite3 estudo.db
.tables
SELECT * FROM aluno;
.quit` }
  ],
  troubleshooting: [
    { problem: '`sqlite3` não é reconhecido no terminal.', fix: 'A linha de comando é opcional e pode não estar instalada. Use o módulo `sqlite3` do Python, a interface gráfica, ou instale o pacote conforme o seu sistema (veja os passos acima). No Windows, rode `sqlite3.exe` a partir da pasta onde extraiu o zip.' },
    { problem: 'Mudei dados no DB Browser mas, ao reabrir, nada foi salvo.', fix: 'As alterações ficam pendentes até você gravá-las com o botão de Write Changes (ou Ctrl + S). Faça isso antes de fechar.' },
    { problem: 'Em Python, os dados que inseri não aparecem depois.', fix: 'Faltou `con.commit()` depois do INSERT; sem ele, a alteração não é gravada no arquivo.' },
    { problem: 'Erro "database is locked".', fix: 'Outro programa está com o arquivo aberto (por exemplo, o DB Browser com mudanças pendentes e o script Python ao mesmo tempo). Grave ou descarte as mudanças, feche um dos dois e tente de novo.' },
    { problem: 'Erro "table already exists" ao rodar o script de novo.', fix: 'A tabela já foi criada na execução anterior. Use `CREATE TABLE IF NOT EXISTS`, como no exemplo, ou apague o arquivo `.db` de estudo e recomece.' }
  ],
  safety: [
    'Nunca abra, na ferramenta de estudo, bancos de produção ou arquivos `.db` com dados reais de clientes, funcionários ou outras pessoas. Isso traz risco de alteração acidental e de vazamento de dados pessoais, com implicações da LGPD. Nos exercícios use sempre dados fictícios (como "Maria Exemplo").',
    'Faça backup do arquivo `.db` antes de experimentar comandos como UPDATE e DELETE sem WHERE, ou DROP TABLE. Não existe botão de desfazer depois que as mudanças são gravadas.',
    'Em Python, use placeholders (`?`) para colocar valores em comandos SQL; nunca monte comandos juntando texto digitado por alguém, para evitar SQL injection.',
    'Baixe as ferramentas só dos sites oficiais (`sqlitebrowser.org`, `sqlite.org`, `python.org`) e, quando a página publicar checksum, confira o arquivo. Rode scripts SQL de terceiros só se confiar neles; a documentação do SQLite indica a opção `--safe` da linha de comando para scripts não confiáveis.',
    'Cuidado ao compartilhar arquivos `.db` ou a saída de `.dump`: eles carregam todos os dados e podem expor informações pessoais.'
  ],
  links: [
    { label: 'DB Browser for SQLite (site oficial)', url: 'https://sqlitebrowser.org/' },
    { label: 'DB Browser for SQLite: downloads', url: 'https://sqlitebrowser.org/dl/' },
    { label: 'Download do SQLite e das ferramentas de linha de comando', url: 'https://www.sqlite.org/download.html' },
    { label: 'Linha de comando do SQLite (documentação oficial)', url: 'https://www.sqlite.org/cli.html' },
    { label: 'Módulo sqlite3 do Python (documentação oficial)', url: 'https://docs.python.org/3/library/sqlite3.html' }
  ]
}

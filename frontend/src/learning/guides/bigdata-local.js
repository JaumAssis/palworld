export default {
  intro: 'Big Data é trabalhar com volumes de dados grandes demais para uma planilha comum. O **Apache Spark** é uma ferramenta que divide esse trabalho em partes e processa tudo em paralelo; o **Apache Kafka** transporta fluxos de eventos (mensagens) entre sistemas em tempo real. No curso, você vai praticar tudo isso **no seu próprio computador**, em modo local, sem precisar de um cluster.\n\nO Spark roda sobre a **JVM** (máquina virtual Java), por isso você precisa de um **JDK** (kit de desenvolvimento Java) instalado. Você vai usar o Spark pelo Python, com o pacote **PySpark**, dentro de um **venv** (um ambiente Python isolado só para este projeto). Opcionalmente, verá o Kafka em um container Docker e o **DuckDB**, uma alternativa leve para analisar dados localmente.\n\nO laboratório consome memória e disco. Use sempre dados **fictícios** ou públicos de licença livre.',
  requirements: [
    'Computador de 64 bits com memória e disco livres para os exercícios (o Spark usa bastante memória; feche programas pesados)',
    'Python instalado, com a versão mínima que a página de instalação do PySpark indicar (veja o guia de Python)',
    'Java (JDK) em versão igual ou superior à exigida pela documentação oficial do PySpark',
    'Internet para baixar os pacotes',
    'Opcional (Kafka): Docker instalado (veja o guia de Docker)',
    'Windows: recomendado usar o WSL2, um Linux dentro do Windows (veja o guia de WSL2)'
  ],
  os: {
    windows: {
      note: 'No Windows nativo, algumas operações do Spark com arquivos podem depender de utilitários do Hadoop. Se algo falhar, ou para evitar o problema, use o WSL2 e siga os passos da aba Linux (veja o guia de WSL2).',
      steps: [
        { title: '1. Instale o Python e crie um venv', body: 'Siga o guia de Python. Depois, em uma pasta de estudo sua, crie o ambiente isolado e ative-o. O prompt passa a mostrar (.venv) no começo. Se o PowerShell bloquear o script de ativação, veja a explicação sobre a política de execução no guia de Python; não use Bypass nem Unrestricted.', code: 'python -m venv .venv\n.venv\\Scripts\\Activate.ps1' },
        { title: '2. Baixe o JDK (Eclipse Temurin)', body: 'Acesse o site oficial adoptium.net, abra a página de releases do Temurin e baixe o instalador MSI de uma versão igual ou superior à exigida pela página de instalação do PySpark (prefira a versão LTS, de suporte longo). Confira o domínio adoptium.net e https antes de baixar.' },
        { title: '3. Execute o instalador', body: 'Siga o assistente. Se houver uma opção para definir a variável JAVA_HOME ou adicionar o Java ao PATH, marque-a: o Spark procura o Java por ali. O nome exato das opções pode variar.' },
        { title: '4. Confira o Java e o JAVA_HOME', body: 'JAVA_HOME é uma variável de ambiente, um valor guardado pelo sistema que aponta para a pasta onde o Java está. Abra um NOVO PowerShell e rode os comandos. Se JAVA_HOME vier vazio, defina-o para a pasta do JDK que você instalou (o caminho exato depende da versão).', code: 'java -version\necho $env:JAVA_HOME' },
        { title: '5. Defina o JAVA_HOME se faltar', body: 'A documentação do PySpark mostra como definir. Troque o caminho pelo da sua instalação. O primeiro comando vale só para a sessão atual; o segundo grava para os próximos terminais.', code: '$env:JAVA_HOME = "C:\\Program Files\\Eclipse Adoptium\\SUA-PASTA-DO-JDK"\nsetx JAVA_HOME "C:\\Program Files\\Eclipse Adoptium\\SUA-PASTA-DO-JDK"' },
        { title: '6. Instale o PySpark no venv', body: 'Com o venv ativo, instale pelo pip, o instalador de pacotes do Python. É o método descrito na documentação oficial do Apache Spark.', code: 'pip install pyspark' },
        { title: '7. Utilitários do Hadoop no Windows', body: 'A página de instalação do PySpark que consultamos não traz instruções de winutils para Windows. Se ao gravar arquivos aparecerem erros citando winutils ou HADOOP_HOME, não baixe binários de fontes desconhecidas: use o WSL2 (veja o guia de WSL2) ou consulte a documentação oficial do Spark e do Hadoop.' }
      ]
    },
    macos: {
      steps: [
        { title: '1. Instale o Python e crie um venv', body: 'Siga o guia de Python. Depois, em uma pasta de estudo sua, crie o ambiente isolado e ative-o. O prompt passa a mostrar (.venv) no começo.', code: 'python3 -m venv .venv\nsource .venv/bin/activate' },
        { title: '2. Baixe o JDK (Eclipse Temurin)', body: 'Acesse o site oficial adoptium.net e use a página de instalação para macOS (pacote PKG) do Temurin, escolhendo uma versão igual ou superior à exigida pela página de instalação do PySpark (prefira a LTS). Confira o domínio adoptium.net e https.' },
        { title: '3. Execute o instalador', body: 'Abra o arquivo PKG e siga o assistente do macOS. O nome exato das telas pode variar.' },
        { title: '4. Confira o Java', body: 'Abra um NOVO terminal e rode o comando. Ele deve mostrar a versão do Java instalada e o nome do fornecedor.', code: 'java -version' },
        { title: '5. Defina o JAVA_HOME', body: 'JAVA_HOME é uma variável de ambiente que aponta para a pasta do Java. A documentação do PySpark mostra este comando para o macOS; troque o número pela versão principal do JDK que você instalou. Para valer em todos os terminais, acrescente essas linhas ao arquivo de configuração do seu shell (por exemplo, o .zshrc).', code: 'export JAVA_HOME=$(/usr/libexec/java_home -v SUA-VERSAO)\nexport PATH="$JAVA_HOME/bin:$PATH"' },
        { title: '6. Instale o PySpark no venv', body: 'Com o venv ativo, instale pelo pip. É o método descrito na documentação oficial do Apache Spark.', code: 'pip install pyspark' }
      ]
    },
    linux: {
      note: 'Passos para Debian/Ubuntu (e para o WSL2 no Windows). Outras distribuições usam outro gerenciador de pacotes; veja a página de instalação do Temurin no site oficial da Adoptium.',
      steps: [
        { title: '1. Instale o Python e crie um venv', body: 'Siga o guia de Python. Depois, em uma pasta de estudo sua, crie o ambiente isolado e ative-o. O prompt passa a mostrar (.venv) no começo.', code: 'python3 -m venv .venv\nsource .venv/bin/activate' },
        { title: '2. Prepare o repositório oficial do Temurin (chave e fonte)', body: 'Estes comandos, da documentação da Adoptium, instalam ferramentas, baixam a chave GPG que garante a autenticidade dos pacotes e registram o repositório. O sudo executa como administrador porque altera o sistema. No Linux Mint, troque VERSION_CODENAME por UBUNTU_CODENAME.', code: 'sudo apt install -y wget apt-transport-https gpg\nwget -qO - https://packages.adoptium.net/artifactory/api/gpg/key/public | gpg --dearmor | sudo tee /etc/apt/trusted.gpg.d/adoptium.gpg > /dev/null\necho "deb https://packages.adoptium.net/artifactory/deb $(awk -F= \'/^VERSION_CODENAME/{print$2}\' /etc/os-release) main" | sudo tee /etc/apt/sources.list.d/adoptium.list' },
        { title: '3. Instale o JDK', body: 'O pacote tem o formato temurin-NUMERO-jdk. Troque NUMERO por uma versão igual ou superior à exigida pela página de instalação do PySpark (prefira a LTS).', code: 'sudo apt update\nsudo apt install temurin-NUMERO-jdk' },
        { title: '4. Confira o Java', body: 'Rode o comando. Ele deve mostrar a versão do Java instalada.', code: 'java -version' },
        { title: '5. Defina o JAVA_HOME', body: 'JAVA_HOME é uma variável de ambiente que aponta para a pasta do Java. Veja onde o JDK foi instalado e defina a variável; para valer em novos terminais, acrescente as linhas ao seu .bashrc.', code: 'ls /usr/lib/jvm\nexport JAVA_HOME=/usr/lib/jvm/PASTA-DO-SEU-JDK\nexport PATH="$JAVA_HOME/bin:$PATH"' },
        { title: '6. Instale o PySpark no venv', body: 'Com o venv ativo, instale pelo pip. É o método descrito na documentação oficial do Apache Spark.', code: 'pip install pyspark' }
      ]
    }
  },
  verify: {
    body: 'Crie um arquivo chamado teste_spark.py com o programa abaixo e rode-o com o venv ativo. Ele cria uma sessão local do Spark, monta uma tabela (DataFrame) de dados FICTÍCIOS, calcula médias por cor, mostra o resultado e encerra a sessão. A primeira execução pode demorar alguns segundos.',
    code: 'from pyspark.sql import SparkSession\nfrom pyspark.sql import functions as F\n\nspark = SparkSession.builder.master("local[*]").getOrCreate()\n\ndf = spark.createDataFrame(\n    [["vermelho", "banana", 1, 10], ["azul", "banana", 2, 20],\n     ["vermelho", "cenoura", 3, 30], ["azul", "uva", 4, 40]],\n    schema=["cor", "fruta", "v1", "v2"],\n)\ndf.show()\n\ndf.groupBy("cor").agg(\n    F.avg("v1").alias("media_v1"),\n    F.avg("v2").alias("media_v2"),\n).show()\n\nspark.stop()',
    expected: 'O terminal mostra duas tabelas em texto: a primeira com as quatro linhas fictícias e a segunda com as médias por cor, e o programa termina sem erro. Podem aparecer mensagens de log do Spark (INFO ou WARN); isso é normal.'
  },
  firstSteps: [
    { title: 'Rode o programa de verificação', body: 'Com o venv ativo, execute o arquivo. Para sair, o programa já encerra a sessão com spark.stop(), liberando memória.', code: 'python teste_spark.py' },
    { title: 'Olhe a interface web do Spark (só no seu computador)', body: 'Enquanto uma sessão está viva, o Spark costuma oferecer uma página de acompanhamento em localhost, na porta 4040. Acesse apenas pelo seu próprio navegador e não a exponha na rede: ela mostra detalhes dos seus dados e da configuração.' },
    { title: 'DuckDB: análise local leve (opcional)', body: 'O DuckDB é um mecanismo de análise que roda dentro do Python, sem servidor e sem Java. Para arquivos que cabem na memória do computador, costuma ser a opção mais simples. Instale no venv com o comando abaixo (a documentação exige uma versão mínima do Python; confira) e teste a consulta.', code: 'pip install duckdb\npython -c "import duckdb; duckdb.sql(\'SELECT 42 AS resposta\').show()"' },
    { title: 'Kafka local (opcional, via Docker)', body: 'Com Docker instalado, inicie o Kafka em um container publicando a porta SOMENTE em 127.0.0.1 (o -p 127.0.0.1:... impede o acesso pela rede). A documentação do Kafka mostra a imagem oficial apache/kafka. Depois, abra um shell no container e crie um tópico de teste. Ao terminar, remova o container.', code: 'docker run -d --name broker -p 127.0.0.1:9092:9092 apache/kafka:latest\ndocker exec --workdir /opt/kafka/bin/ -it broker sh\n./kafka-topics.sh --bootstrap-server localhost:9092 --create --topic test-topic\nexit\ndocker rm -f broker' }
  ],
  troubleshooting: [
    { problem: 'JAVA_HOME is not set / Java gateway process exited / "java" não é reconhecido', fix: 'O Spark não achou o Java. Confira java -version em um terminal NOVO e defina o JAVA_HOME apontando para a pasta do JDK, como mostrado nos passos do seu sistema.' },
    { problem: 'Erro de versão de Java (versão não suportada)', fix: 'Instale um JDK de versão igual ou superior à exigida pela página de instalação do PySpark e ajuste o JAVA_HOME para ele. Se houver vários Java instalados, confira qual o java -version mostra.' },
    { problem: 'No Windows: erros citando winutils, HADOOP_HOME ou falha ao gravar arquivos', fix: 'Use o WSL2 (veja o guia de WSL2) e rode o laboratório lá. Evite baixar binários de winutils de sites não oficiais; se precisar, consulte a documentação oficial do Spark e do Hadoop.' },
    { problem: 'OutOfMemoryError ou o computador fica lento', fix: 'Feche outros programas, use conjuntos de dados menores e encerre a sessão com spark.stop(). Para exercícios maiores, considere limitar os recursos do Docker/WSL2 e usar o DuckDB.' },
    { problem: 'pip: comando não encontrado ou pacote instalado fora do venv', fix: 'Confira se o venv está ativo (o prompt mostra .venv) e use python -m pip install pyspark. Veja o guia de Python.' },
    { problem: 'Porta 9092 ou 4040 já em uso', fix: 'Outra aplicação (ou uma sessão antiga) usa a porta. Encerre-a, ou remova o container com docker rm -f broker. O Spark tenta sozinho a próxima porta livre quando a 4040 está ocupada.' }
  ],
  safety: [
    'Use somente dados fictícios ou públicos de licença livre. Não baixe nem processe conjuntos de dados com dados pessoais reais (LGPD: coletar o mínimo e só com finalidade e base legal).',
    'Não exponha a interface do Spark, o Kafka ou o Jupyter fora do localhost: publique portas só em 127.0.0.1. O Kafka do laboratório não tem autenticação nem criptografia; não envie dados pessoais por tópicos de teste.',
    'Baixe o JDK apenas do site oficial (domínio e https conferidos) e instale o PySpark apenas pelo PyPI oficial dentro do venv. Não use binários de espelhos desconhecidos nem ferramentas crackeadas.',
    'Cuide da memória e do disco: o Spark grava arquivos temporários e usa bastante RAM. Apague arquivos e saídas de teste ao terminar e limite os recursos do Docker/WSL2 se o computador ficar lento.',
    'Não coloque senhas, chaves ou tokens no código dos exercícios nem em repositórios; use variáveis de ambiente. O grupo docker equivale a acesso de administrador na máquina.'
  ],
  links: [
    { label: 'PySpark: guia oficial de instalação', url: 'https://spark.apache.org/docs/latest/api/python/getting_started/install.html' },
    { label: 'PySpark: início rápido com DataFrames', url: 'https://spark.apache.org/docs/latest/api/python/getting_started/quickstart_df.html' },
    { label: 'Eclipse Temurin (Adoptium): instalação', url: 'https://adoptium.net/installation/' },
    { label: 'Apache Kafka: início rápido', url: 'https://kafka.apache.org/quickstart' },
    { label: 'DuckDB: cliente Python', url: 'https://duckdb.org/docs/stable/clients/python/overview.html' }
  ]
}

export default {
  title: 'Caça-bug no Dockerfile e no Compose',
  summary: 'Ache o defeito em Dockerfiles e arquivos Compose e escolha a correção.',
  phases: [
    {
      title: 'O cache que nunca ajuda',
      intro: 'O Docker reaproveita camadas em cache enquanto nada acima delas mudou. Se o código inteiro é copiado antes de instalar as dependências, qualquer alteração em qualquer arquivo invalida a instalação.',
      prompt: 'Este Dockerfile reinstala todas as dependências a cada pequena mudança no código. Clique na linha problemática.',
      language: 'bash',
      code: `FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm ci
CMD ["node", "server.js"]`,
      bugLine: 3,
      options: [
        { text: 'Trocar o COPY . . por ADD . . para o Docker copiar de modo mais eficiente', correct: false },
        { text: 'Copiar só package*.json antes do npm ci e deixar COPY . . para depois', correct: true },
        { text: 'Mover o RUN npm ci para antes do WORKDIR, assim a instalação roda primeiro', correct: false },
        { text: 'Apagar o WORKDIR /app e copiar tudo direto para a raiz da imagem', correct: false },
      ],
      hint: 'O arquivo de dependências muda bem menos que o código.',
      explanation: 'Com `COPY . .` antes do `npm ci`, qualquer edição de código muda a camada do COPY e invalida o cache da instalação. Copiando antes só o `package*.json`, a camada do `npm ci` continua em cache enquanto as dependências não mudam. Só depois se copia o restante do código.',
    },
    {
      title: 'Rodando como administrador',
      intro: 'Por padrão, processos em contêineres rodam como root. Se a aplicação for comprometida, o invasor herda esse poder dentro do contêiner e facilita ataques ao host. O ideal é usar um usuário sem privilégios.',
      prompt: 'Este Dockerfile executa a aplicação com privilégios excessivos. Clique na linha problemática.',
      language: 'bash',
      code: `FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd -r app
COPY . .
USER root
CMD ["python", "app.py"]`,
      bugLine: 6,
      options: [
        { text: 'USER app', correct: true },
        { text: 'USER 0, que seleciona o usuário pelo número', correct: false },
        { text: 'Remover o CMD e iniciar a aplicação depois com docker exec', correct: false },
        { text: 'USER root:root, indicando também o grupo', correct: false },
      ],
      hint: 'A linha 4 já criou um usuário comum, mas ele não está sendo usado.',
      explanation: 'O `USER root` mantém a aplicação com o máximo de privilégio. Trocar para o usuário `app`, criado antes, aplica o princípio do menor privilégio. `USER 0` e `USER root:root` continuam sendo root, apenas escritos de outra forma.',
    },
    {
      title: 'A senha dentro da imagem',
      intro: 'Tudo o que é gravado em uma imagem fica visível para quem a obtiver, inclusive em variáveis `ENV` e no histórico de camadas. Segredos devem entrar apenas na execução, vindos de fora da imagem.',
      prompt: 'Este Dockerfile deixa uma credencial embutida na imagem. Clique na linha problemática.',
      language: 'bash',
      code: `FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
ENV API_TOKEN=<SEGREDO>
CMD ["python", "app.py"]`,
      bugLine: 6,
      options: [
        { text: 'Trocar ENV por ARG, que não aparece na imagem', correct: false },
        { text: 'Mover o ENV para antes do FROM, no início do arquivo', correct: false },
        { text: 'Codificar o valor em base64 dentro do próprio ENV', correct: false },
        { text: 'Passar o valor na execução com --env-file', correct: true },
      ],
      hint: 'O segredo deve chegar quando o contêiner roda, não quando a imagem é construída.',
      explanation: 'O valor do `ENV` fica gravado na imagem e pode ser lido por qualquer pessoa que a baixe. `ARG` também aparece no histórico de build, e base64 não é proteção, apenas codificação. A prática correta é injetar o segredo na execução, com um arquivo de ambiente fora do repositório ou um mecanismo de segredos.',
    },
    {
      title: 'O banco aberto para o mundo',
      intro: 'No Compose, `ports` publica a porta do contêiner na máquina anfitriã, para toda a rede. Serviços que só falam entre si pela rede do Compose, como o banco de dados, não precisam disso.',
      prompt: 'Neste arquivo Compose, o banco de dados está exposto sem necessidade. Clique na linha problemática.',
      language: 'yaml',
      code: `services:
  app:
    image: meuapp:1.0
    ports: ["8080:80"]
    depends_on: [db]
  db:
    image: postgres:16
    env_file: .env
    ports: ["5432:5432"]
    volumes: ["dados:/var/lib/postgresql/data"]
volumes:
  dados:`,
      bugLine: 9,
      options: [
        { text: 'Trocar a linha por ports: ["5433:5432"], usando outra porta', correct: false },
        { text: 'Trocar a linha por network_mode: host', correct: false },
        { text: 'Apagar a linha; o app usa a rede interna', correct: true },
        { text: 'Trocar a linha por ports: ["5432:5433"], invertendo o mapeamento', correct: false },
      ],
      hint: 'Quem precisa falar com o banco já está dentro da mesma rede do Compose.',
      explanation: 'O app e o db compartilham a rede criada pelo Compose, e o app alcança o banco pelo nome `db`. Publicar `5432` expõe o banco a qualquer pessoa que alcance a máquina. Mudar o número da porta não resolve, e `network_mode: host` aumentaria a exposição.',
    },
    {
      title: 'Instalar sem atualizar o índice',
      intro: 'O `apt-get install` consulta uma lista local de pacotes, que o `apt-get update` baixa. Uma imagem base nova vem sem essa lista, e se o `update` ficasse em um `RUN` separado, o cache dessa camada poderia envelhecer.',
      prompt: 'Neste Dockerfile a instalação do pacote vai falhar ou usar uma lista inadequada. Clique na linha problemática.',
      language: 'bash',
      code: `FROM ubuntu:22.04
RUN apt-get install -y --no-install-recommends curl
COPY backup.sh /usr/local/bin/backup.sh
RUN chmod +x /usr/local/bin/backup.sh
CMD ["backup.sh"]`,
      bugLine: 2,
      options: [
        { text: 'Trocar a linha por RUN apt-get upgrade -y --no-install-recommends curl', correct: false },
        { text: 'Trocar a linha por RUN apt-get update && apt-get install -y --no-install-recommends curl', correct: true },
        { text: 'Trocar a linha por RUN sudo apt-get install -y --no-install-recommends curl', correct: false },
        { text: 'Trocar a linha por RUN apt-get install -y --no-install-recommends curl && apt-get update && apt-get clean', correct: false },
      ],
      hint: 'O install precisa de uma lista de pacotes fresca, baixada no mesmo RUN.',
      explanation: 'Uma imagem base nova não traz o índice de pacotes, então o `apt-get install` sozinho falha. Com o `update` em outro `RUN`, o Docker poderia reaproveitar uma camada antiga e o install usaria índices velhos. Juntar os dois com `&&` no mesmo `RUN` garante a lista atualizada junto com a instalação; o `update` depois do install não ajuda em nada.',
    },
    {
      title: 'A tag que muda sozinha',
      intro: 'A tag `latest` aponta para o que for mais recente no momento. Um build feito hoje e outro feito amanhã podem usar imagens diferentes, e isso torna os resultados imprevisíveis e difíceis de auditar.',
      prompt: 'Este Compose usa uma imagem de forma imprevisível. Clique na linha problemática.',
      language: 'yaml',
      code: `services:
  web:
    image: nginx:latest
    ports:
      - "127.0.0.1:8080:80"
    restart: unless-stopped
    read_only: true
    volumes:
      - ./site:/usr/share/nginx/html:ro`,
      bugLine: 3,
      options: [
        { text: 'Trocar nginx:latest por nginx:newest, que parece mais novo', correct: false },
        { text: 'Remover a tag e deixar só nginx, sem nada depois', correct: false },
        { text: 'Adicionar pull_policy: always para baixar sempre', correct: false },
        { text: 'Fixar uma tag de versão exata', correct: true },
      ],
      hint: 'Uma tag fixa descreve sempre a mesma imagem.',
      explanation: 'Sem tag, ou com `latest`, a imagem pode mudar entre dois deploys sem que ninguém decida isso. Fixar uma versão exata torna o ambiente repetível e permite atualizar de propósito, após testar. `pull_policy: always` só garantiria baixar o `latest` mais novo todas as vezes.',
    },
    {
      title: 'A chave do host dentro do contêiner',
      intro: 'O socket do Docker é a porta de comando do daemon. Quem consegue falar com ele pode criar contêineres privilegiados e, na prática, controlar o host inteiro. Montá-lo dentro de um contêiner entrega esse poder ao processo.',
      prompt: 'Este serviço roda sem privilégios, mas uma linha devolve o controle do host. Clique nela.',
      language: 'yaml',
      code: `services:
  painel:
    image: meupainel:1.0
    user: "1000:1000"
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    restart: unless-stopped`,
      bugLine: 8,
      options: [
        { text: 'Acrescentar :ro ao final da linha da montagem', correct: false },
        { text: 'Trocar o user por root para a montagem funcionar melhor', correct: false },
        { text: 'Remover a montagem do socket', correct: true },
        { text: 'Mover o socket para /tmp/docker.sock dentro do contêiner', correct: false },
      ],
      hint: 'Quem controla o daemon do Docker controla a máquina onde ele roda.',
      explanation: 'Com o socket montado, o processo do contêiner pode pedir ao daemon que crie outro contêiner com acesso total ao host, anulando o isolamento e o `user` sem privilégios. O `:ro` não ajuda, porque proteger o arquivo não limita os comandos enviados por ele. A correção é não montar o socket.',
    },
  ],
};

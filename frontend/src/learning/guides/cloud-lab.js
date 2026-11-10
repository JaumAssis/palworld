export default {
  intro: 'Os cursos de Modelos de Nuvem, Computação em Nuvem e Infraestrutura como Código ensinam conceitos que valem para qualquer provedor. Para **praticar**, porém, é preciso um lugar onde criar recursos de verdade: uma conta de estudo em um provedor de nuvem (você escolhe UM) ou um emulador local que imita parte da nuvem no seu computador.\n\nA "nuvem" é alugar computadores, armazenamento e redes de outra empresa pela internet e pagar pelo que usa. Isso é ótimo para aprender, mas tem um risco que um laboratório local não tem: **recurso esquecido ligado pode gerar cobrança, e chave vazada pode ser usada por terceiros**. Por isso este guia coloca as ações de segurança ANTES de criar qualquer coisa.\n\nComo exemplo prático usamos a **AWS CLI** (a linha de comando da Amazon Web Services). Se você escolher outro provedor, a ideia é a mesma: a **Azure CLI** (Microsoft Azure) e a **Google Cloud CLI** (Google Cloud) têm instalação, login e comando de identidade equivalentes; siga a documentação oficial do provedor escolhido.',
  requirements: [
    'Windows, macOS ou Linux de 64 bits, com acesso à internet e permissão para instalar programas',
    'Um e-mail seu para criar a conta e um celular ou chave de segurança para a autenticação em dois fatores',
    'Uma forma de pagamento pode ser exigida pelo provedor mesmo para o nível gratuito: confira os termos atuais na página oficial do provedor antes de começar',
    'Para o caminho sem conta (emuladores locais): Docker instalado (veja o guia de Docker)'
  ],
  os: {
    windows: {
      note: 'Aqui instalamos a AWS CLI. Para Azure CLI ou Google Cloud CLI, use a página oficial de instalação do provedor.',
      steps: [
        { title: '1. Escolha UM provedor e crie a conta (e-mail e verificação)', body: 'Acesse o site oficial do provedor digitando o endereço você mesmo (não clique em anúncios). O cadastro pede e-mail, senha, verificação do e-mail e, em geral, dados de pagamento, mesmo para o nível gratuito. Use uma senha única guardada em um gerenciador de senhas. Confira os termos atuais do provedor sobre o que é gratuito.' },
        { title: '2. Ative a autenticação em dois fatores (2FA) na conta principal', body: 'Logo após criar a conta, abra as configurações de segurança do console e ative o segundo fator (aplicativo autenticador ou chave de segurança). A documentação da AWS recomenda exigir MFA para o usuário raiz, de preferência com chave de segurança ou passkey quando possível.' },
        { title: '3. Não use a conta raiz no dia a dia', body: 'A conta raiz (a que você criou com seu e-mail) tem poder total. Use-a só para tarefas que exigem a raiz. Para estudar, crie um acesso limitado conforme a documentação do provedor: na AWS, o recomendado é o IAM Identity Center com um usuário e um conjunto de permissões de menor privilégio (a documentação cita permissões de desenvolvedor, não de administrador total).' },
        { title: '4. Configure orçamento e alertas de custo', body: 'No console, procure o serviço de orçamentos (na AWS, AWS Budgets) e crie um orçamento mensal baixo com alerta por e-mail para valores reais e previstos. Atenção: a própria AWS avisa que pode haver atraso entre o uso e o alerta, então o orçamento ajuda, mas não substitui apagar o que você criou.' },
        { title: '5. Escolha uma região', body: 'Região é a localização geográfica dos datacenters onde seus recursos ficam. Escolha uma e use sempre a mesma nos exercícios, para não esquecer recursos em outra região. Você a informará na configuração do perfil.' },
        { title: '6. Instale a AWS CLI', body: 'Baixe o instalador oficial (MSI) em awscli.amazonaws.com, abra o arquivo baixado e siga o assistente. Confirme que o endereço é exatamente o do domínio awscli.amazonaws.com e que a conexão é https. Depois de instalar, feche e abra de novo o terminal (PowerShell) para o Windows atualizar o PATH, a lista de pastas onde ele procura programas.', code: 'https://awscli.amazonaws.com/AWSCLIV2.msi' },
        { title: '7. Configure o login com perfil, sem chaves fixas', body: 'Se você configurou o IAM Identity Center, rode o assistente e responda às perguntas (nome da sessão, endereço do portal e região que o console mostrar). O navegador abre para você entrar; no fim, dê um nome ao perfil. O resultado são credenciais temporárias, sem chave salva no seu código.', code: 'aws configure sso' },
        { title: '8. Entre usando o perfil', body: 'Sempre que a sessão expirar, entre de novo pelo navegador. Troque meu-perfil pelo nome que você escolheu.', code: 'aws sso login --profile meu-perfil' }
      ]
    },
    macos: {
      note: 'Aqui instalamos a AWS CLI. Para Azure CLI ou Google Cloud CLI, use a página oficial de instalação do provedor.',
      steps: [
        { title: '1. Escolha UM provedor e crie a conta (e-mail e verificação)', body: 'Acesse o site oficial do provedor digitando o endereço você mesmo (não clique em anúncios). O cadastro pede e-mail, senha, verificação do e-mail e, em geral, dados de pagamento, mesmo para o nível gratuito. Use uma senha única guardada em um gerenciador de senhas. Confira os termos atuais do provedor sobre o que é gratuito.' },
        { title: '2. Ative a autenticação em dois fatores (2FA) na conta principal', body: 'Logo após criar a conta, abra as configurações de segurança do console e ative o segundo fator (aplicativo autenticador ou chave de segurança). A documentação da AWS recomenda exigir MFA para o usuário raiz, de preferência com chave de segurança ou passkey quando possível.' },
        { title: '3. Não use a conta raiz no dia a dia', body: 'A conta raiz (a que você criou com seu e-mail) tem poder total. Use-a só para tarefas que exigem a raiz. Para estudar, crie um acesso limitado conforme a documentação do provedor: na AWS, o recomendado é o IAM Identity Center com um usuário e um conjunto de permissões de menor privilégio (a documentação cita permissões de desenvolvedor, não de administrador total).' },
        { title: '4. Configure orçamento e alertas de custo', body: 'No console, procure o serviço de orçamentos (na AWS, AWS Budgets) e crie um orçamento mensal baixo com alerta por e-mail para valores reais e previstos. Atenção: a própria AWS avisa que pode haver atraso entre o uso e o alerta, então o orçamento ajuda, mas não substitui apagar o que você criou.' },
        { title: '5. Escolha uma região', body: 'Região é a localização geográfica dos datacenters onde seus recursos ficam. Escolha uma e use sempre a mesma nos exercícios, para não esquecer recursos em outra região.' },
        { title: '6. Instale a AWS CLI', body: 'Baixe o pacote oficial (.pkg) do domínio awscli.amazonaws.com, abra o arquivo e siga o assistente de instalação do macOS (ele pedirá a senha do seu usuário). Abra um novo terminal depois.', code: 'https://awscli.amazonaws.com/AWSCLIV2.pkg' },
        { title: '7. Configure o login com perfil, sem chaves fixas', body: 'Se você configurou o IAM Identity Center, rode o assistente e responda às perguntas (nome da sessão, endereço do portal e região que o console mostrar). O navegador abre para você entrar; no fim, dê um nome ao perfil. O resultado são credenciais temporárias, sem chave salva no seu código.', code: 'aws configure sso' },
        { title: '8. Entre usando o perfil', body: 'Sempre que a sessão expirar, entre de novo pelo navegador. Troque meu-perfil pelo nome que você escolheu.', code: 'aws sso login --profile meu-perfil' }
      ]
    },
    linux: {
      note: 'Passos para Debian/Ubuntu e distribuições x86 de 64 bits. Outras distribuições seguem a mesma página oficial da AWS CLI; para Azure CLI ou Google Cloud CLI, use a página de instalação do provedor.',
      steps: [
        { title: '1. Escolha UM provedor e crie a conta (e-mail e verificação)', body: 'Acesse o site oficial do provedor digitando o endereço você mesmo (não clique em anúncios). O cadastro pede e-mail, senha, verificação do e-mail e, em geral, dados de pagamento, mesmo para o nível gratuito. Use uma senha única guardada em um gerenciador de senhas. Confira os termos atuais do provedor sobre o que é gratuito.' },
        { title: '2. Ative a autenticação em dois fatores (2FA) na conta principal', body: 'Logo após criar a conta, abra as configurações de segurança do console e ative o segundo fator (aplicativo autenticador ou chave de segurança). A documentação da AWS recomenda exigir MFA para o usuário raiz, de preferência com chave de segurança ou passkey quando possível.' },
        { title: '3. Não use a conta raiz no dia a dia', body: 'A conta raiz (a que você criou com seu e-mail) tem poder total. Use-a só para tarefas que exigem a raiz. Para estudar, crie um acesso limitado conforme a documentação do provedor: na AWS, o recomendado é o IAM Identity Center com um usuário e um conjunto de permissões de menor privilégio (a documentação cita permissões de desenvolvedor, não de administrador total).' },
        { title: '4. Configure orçamento e alertas de custo', body: 'No console, procure o serviço de orçamentos (na AWS, AWS Budgets) e crie um orçamento mensal baixo com alerta por e-mail para valores reais e previstos. Atenção: a própria AWS avisa que pode haver atraso entre o uso e o alerta, então o orçamento ajuda, mas não substitui apagar o que você criou.' },
        { title: '5. Escolha uma região', body: 'Região é a localização geográfica dos datacenters onde seus recursos ficam. Escolha uma e use sempre a mesma nos exercícios, para não esquecer recursos em outra região.' },
        { title: '6. Baixe o instalador oficial da AWS CLI', body: 'O terminal é a janela onde você digita comandos. Este comando baixa o pacote compactado do domínio oficial. Se faltar o programa unzip, instale-o pelo gerenciador de pacotes da sua distribuição.', code: 'curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"' },
        { title: '7. (Recomendado) Confira a assinatura do pacote', body: 'A AWS assina o pacote com PGP. A página oficial de instalação mostra a chave pública e o comando gpg --verify; siga-os e só continue se a verificação indicar assinatura boa (o aviso de chave "não certificada" é esperado, segundo a própria página).' },
        { title: '8. Descompacte e instale', body: 'O instalador usa sudo (executar como administrador) porque grava em pastas do sistema. A página oficial também mostra como instalar sem sudo em uma pasta sua.', code: 'unzip awscliv2.zip\nsudo ./aws/install' },
        { title: '9. Configure o login com perfil, sem chaves fixas', body: 'Se você configurou o IAM Identity Center, rode o assistente e responda às perguntas (nome da sessão, endereço do portal e região que o console mostrar). O navegador abre para você entrar; no fim, dê um nome ao perfil. Depois, entre usando o perfil (troque meu-perfil pelo nome escolhido).', code: 'aws configure sso\naws sso login --profile meu-perfil' }
      ]
    }
  },
  verify: {
    body: 'Primeiro confirme que a CLI está instalada e depois pergunte à nuvem "quem sou eu". O segundo comando mostra a identidade que a CLI está usando, o que prova que o login funcionou. Troque meu-perfil pelo nome do seu perfil.',
    code: 'aws --version\naws sts get-caller-identity --profile meu-perfil',
    expected: 'O primeiro comando mostra o nome aws-cli e um número de versão; o segundo mostra um texto com o identificador da conta, o identificador do usuário/papel e um ARN, e não mostra erro de credenciais.'
  },
  firstSteps: [
    { title: 'Primeira tarefa segura: criar, usar e apagar um armazenamento', body: 'Armazenamento de objetos (na AWS, o S3) guarda arquivos em "buckets". O nome do bucket precisa ser único no mundo todo, só com letras minúsculas, números e hífens. Troque o nome pelo seu e NÃO coloque dados pessoais no arquivo de teste.', code: 'aws s3 mb s3://meu-bucket-estudo-troque-este-nome --profile meu-perfil\necho "arquivo de teste com dados ficticios" > teste.txt\naws s3 cp teste.txt s3://meu-bucket-estudo-troque-este-nome --profile meu-perfil\naws s3 ls s3://meu-bucket-estudo-troque-este-nome --profile meu-perfil' },
    { title: 'Apague tudo o que criou', body: 'Este comando apaga os objetos e depois o bucket. Em seguida liste os buckets para confirmar que ele sumiu. Se o bucket tiver versionamento, a documentação avisa que é preciso remover antes todo o conteúdo antigo.', code: 'aws s3 rb s3://meu-bucket-estudo-troque-este-nome --force --profile meu-perfil\naws s3 ls --profile meu-perfil' },
    { title: 'Ao terminar a sessão de estudo', body: 'Confira no console se não restou nenhum recurso (em todas as regiões que você usou), olhe a página de custos e faturas do provedor e encerre a sessão da CLI. Se quiser parar de estudar, siga a documentação do provedor para encerrar a conta.', code: 'aws sso logout' },
    { title: 'Alternativa sem conta na nuvem: emuladores locais', body: 'Um emulador roda no seu computador (via Docker, veja o guia de Docker) e imita APIs de nuvem para você praticar sem fatura. O LocalStack emula APIs da AWS; segundo a documentação atual, ele exige conta e token de autenticação para ativar a instância, então confira os termos atuais na página oficial. O projeto MinIO (armazenamento de objetos compatível com S3) teve o repositório da edição comunitária arquivado e sem novos binários, segundo o próprio GitHub; consulte a documentação oficial do MinIO para ver qual edição atende ao seu caso antes de instalar. Em qualquer emulador, publique portas só em 127.0.0.1.' }
  ],
  troubleshooting: [
    { problem: 'aws: comando não encontrado (ou "não reconhecido")', fix: 'Feche e abra o terminal depois de instalar, para o PATH ser atualizado. Se continuar, reinstale pelo instalador oficial e veja a seção de solução de problemas da documentação da AWS CLI.' },
    { problem: 'O navegador não abre ao rodar aws configure sso ou aws sso login', fix: 'A CLI mostra no terminal um endereço para abrir manualmente; abra-o no navegador do mesmo computador. A documentação cita também a opção --use-device-code para entrar em outro dispositivo.' },
    { problem: 'Erro de credenciais expiradas ou "Unable to locate credentials"', fix: 'A sessão temporária venceu ou você esqueceu o perfil. Rode aws sso login --profile meu-perfil de novo e use --profile em cada comando (ou defina o perfil padrão na configuração).' },
    { problem: 'Erro "Access Denied" ao criar o bucket', fix: 'O seu perfil de estudo não tem essa permissão. Revise as permissões atribuídas ao seu usuário limitado; não resolva usando a conta raiz nem criando chaves de administrador.' },
    { problem: 'Nome do bucket já existe', fix: 'Nomes de bucket são únicos no mundo. Escolha outro nome (minúsculas, números e hífens) e tente de novo.' },
    { problem: 'O alerta de custo não chegou, mas há cobrança', fix: 'Os dados de orçamento têm atraso. Apague imediatamente os recursos que você criou, olhe o painel de custos e, se necessário, fale com o suporte do provedor.' }
  ],
  safety: [
    'Ative o 2FA antes de criar qualquer recurso e não use a conta raiz no dia a dia; use um acesso limitado (menor privilégio).',
    'Configure orçamento e alertas de custo e apague tudo o que criou ao terminar cada sessão. Confira a fatura depois. Recurso esquecido é a causa mais comum de cobrança inesperada.',
    'NUNCA coloque chaves de acesso no código, em arquivos de projeto ou em repositório (nem privado). Prefira login pelo navegador e credenciais temporárias, como neste guia. Chaves vazadas em repositórios públicos costumam ser exploradas por terceiros em poucos minutos.',
    'Se uma chave vazar: revogue/desative a chave imediatamente no console do provedor, gere uma nova só se for indispensável, revise a atividade da conta e apague recursos que você não reconheça. Apagar o commit não basta: considere a chave comprometida.',
    'Nunca poste prints, logs ou terminal com chaves, tokens, identificadores de conta ou e-mails. Use apenas dados fictícios nos exercícios (nada de dados pessoais reais, em respeito à LGPD).',
    'Não deixe buckets ou serviços públicos. Em emuladores, publique portas apenas em 127.0.0.1 e guarde o token do LocalStack em variável de ambiente, nunca no código. O acesso ao socket do Docker equivale a controle elevado da máquina.'
  ],
  links: [
    { label: 'AWS CLI: instalação (documentação oficial)', url: 'https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html' },
    { label: 'AWS CLI: IAM Identity Center (aws configure sso)', url: 'https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html' },
    { label: 'AWS CLI: comandos do S3', url: 'https://docs.aws.amazon.com/cli/latest/userguide/cli-services-s3-commands.html' },
    { label: 'AWS: boas práticas de segurança no IAM', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html' },
    { label: 'AWS Budgets: gerenciando custos', url: 'https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html' },
    { label: 'LocalStack: instalação', url: 'https://docs.localstack.cloud/aws/getting-started/installation/' }
  ]
}

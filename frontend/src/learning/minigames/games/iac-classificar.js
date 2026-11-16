export default {
  title: 'Cada coisa em seu lugar',
  summary: 'Classifique conceitos, arquivos e ferramentas de IaC: declarativo, Git, idempotência e segurança.',
  phases: [
    {
      title: 'Declarativo ou imperativo',
      intro: 'Declarativo é descrever o resultado desejado ("quero 3 servidores"). Imperativo é listar os passos para chegar lá ("crie um servidor, depois outro..."). A ferramenta declarativa descobre sozinha o que falta fazer.',
      prompt: 'Coloque cada item na abordagem correta.',
      buckets: ['Declarativo', 'Imperativo'],
      items: [
        { text: 'Quero três servidores pequenos nesta rede', bucket: 0, why: 'Descreve o resultado final, sem dizer como chegar a ele.' },
        { text: 'Crie um servidor, depois crie outro e depois outro', bucket: 1, why: 'Lista os passos em sequência, sem declarar o resultado.' },
        { text: 'A porta 443 deve estar aberta para o público', bucket: 0, why: 'Declara o estado desejado da regra.' },
        { text: 'Execute o comando que abre a porta 443', bucket: 1, why: 'Manda executar uma ação, e rodá-la de novo pode repetir o efeito.' },
        { text: 'O pacote de servidor web deve estar instalado', bucket: 0, why: 'Declara um estado, e se já estiver assim nada precisa ser feito.' },
        { text: 'Rode o instalador e depois copie o arquivo de configuração', bucket: 1, why: 'É uma sequência de passos a executar.' }
      ],
      hint: 'Pergunte: o texto diz o que deve existir ou o que fazer?',
      explanation: 'No estilo declarativo a ferramenta compara o desejado com o real e calcula as ações necessárias. No imperativo quem escreve responde pela ordem e por verificar o que já existe, o que torna repetir a execução mais arriscado.'
    },
    {
      title: 'Vai para o Git ou não',
      intro: 'O Git guarda o histórico de tudo o que é descrição da infraestrutura. Já segredos e o arquivo de estado nunca entram no repositório: qualquer pessoa com acesso à cópia leria, para sempre, o que foi gravado.',
      prompt: 'Separe o que deve ser versionado do que nunca deve ir para o repositório.',
      buckets: ['Vai para o Git', 'Nunca vai para o Git'],
      items: [
        { text: 'Arquivo que descreve a rede e os servidores', bucket: 0, why: 'É a descrição da infraestrutura: o que se quer revisar e versionar.' },
        { text: 'Senha do administrador do banco', bucket: 1, why: 'É um segredo, e o histórico do Git guarda tudo para sempre.' },
        { text: 'README explicando como usar o projeto', bucket: 0, why: 'Documentação sem dados sensíveis deve acompanhar o código.' },
        { text: 'Arquivo de estado da ferramenta', bucket: 1, why: 'Pode conter dados sensíveis e deve ficar em local protegido.' },
        { text: 'Chave privada de acesso aos servidores', bucket: 1, why: 'Quem a obtém acessa os servidores como se fosse o dono.' },
        { text: 'Playbook que instala e configura o servidor web', bucket: 0, why: 'É descrição de configuração, revisável como qualquer código.' },
        { text: 'Token de API do provedor de nuvem', bucket: 1, why: 'É um segredo que dá poder sobre a conta.' }
      ],
      hint: 'Se alguém lendo o arquivo ganha acesso ou poder, ele não vai ao repositório.',
      explanation: 'Versiona-se o que descreve a infraestrutura e a documenta. Segredos ficam em um cofre e o estado em um armazenamento protegido, pois apagar um segredo do Git depois do commit não basta: ele continua no histórico e o certo é trocá-lo.'
    },
    {
      title: 'Idempotente ou não',
      intro: 'Uma operação é idempotente quando rodá-la uma ou dez vezes deixa o sistema no mesmo estado final. Descrever o estado ("o arquivo deve ter este conteúdo") costuma ser idempotente; acrescentar ou criar sem verificar, não.',
      prompt: 'Classifique cada operação.',
      buckets: ['Idempotente', 'Não idempotente'],
      items: [
        { text: 'Garantir que a pasta /srv/app exista', bucket: 0, why: 'Se a pasta já existe, nada muda, e o estado final é sempre o mesmo.' },
        { text: 'Acrescentar uma linha no fim do arquivo a cada execução', bucket: 1, why: 'Cada execução adiciona mais uma linha e o resultado cresce.' },
        { text: 'Definir que o arquivo tenha exatamente este conteúdo', bucket: 0, why: 'Repetir resulta no mesmo conteúdo.' },
        { text: 'Criar um servidor novo toda vez que o script rodar', bucket: 1, why: 'Cada execução gera mais um servidor e o custo acumula.' },
        { text: 'Garantir que o serviço esteja ativo', bucket: 0, why: 'Se já está ativo, nada é feito.' },
        { text: 'Somar 1 a um contador a cada execução', bucket: 1, why: 'O valor final depende de quantas vezes se executou.' }
      ],
      hint: 'Repita mentalmente a operação duas vezes: o resultado final muda?',
      explanation: 'Idempotência é o que permite reaplicar a descrição com segurança, sem duplicar nem acumular efeitos. Operações que somam, acrescentam ou criam sem checar a existência produzem resultados diferentes a cada repetição.'
    },
    {
      title: 'Qual categoria de ferramenta',
      intro: 'Provisionamento cria os recursos (servidores, redes, bancos). Gerenciamento de configuração cuida de como a máquina fica por dentro: pacotes, arquivos, usuários e serviços.',
      prompt: 'Cada item descreve uma ferramenta e para que ela é usada aqui. Coloque na categoria desse uso: criar os recursos ou ajustar o interior das máquinas.',
      buckets: ['Provisionamento', 'Configuração de máquinas'],
      items: [
        { text: 'Terraform, usado para criar redes e servidores', bucket: 0, why: 'Cria e altera recursos de infraestrutura a partir de uma descrição.' },
        { text: 'Ansible, usado para instalar pacotes e ajustar serviços em máquinas existentes', bucket: 1, why: 'Configura pacotes, arquivos e serviços em máquinas existentes.' },
        { text: 'OpenTofu, usado para criar bancos de dados e redes a partir de uma descrição', bucket: 0, why: 'É uma ferramenta de provisionamento declarativo, no mesmo estilo do Terraform.' },
        { text: 'Puppet, usado para manter pacotes e arquivos das máquinas no estado declarado', bucket: 1, why: 'Mantém máquinas configuradas segundo o estado declarado.' },
        { text: 'CloudFormation, usado para criar recursos na nuvem do provedor', bucket: 0, why: 'Descreve e cria recursos na nuvem do provedor.' },
        { text: 'Chef, usado para gerenciar usuários e serviços dentro dos servidores', bucket: 1, why: 'Gerencia a configuração interna dos servidores.' }
      ],
      hint: 'Criar a máquina e ajustar o que roda dentro dela são perguntas diferentes.',
      explanation: 'Provisionar responde "quais recursos devem existir?" e configurar responde "como a máquina deve estar por dentro?". Algumas ferramentas conseguem um pouco dos dois lados, mas cada uma tem um uso principal. Na prática as categorias se combinam: uma ferramenta cria o servidor e outra o prepara.'
    },
    {
      title: 'Prevenir ou detectar',
      intro: 'Controles preventivos impedem o problema antes que aconteça. Controles detectivos não impedem, mas descobrem depois que ele ocorreu, para que seja corrigido rápido. Um ambiente seguro usa os dois.',
      prompt: 'Classifique cada controle de segurança.',
      buckets: ['Preventivo', 'Detectivo'],
      items: [
        { text: 'Revisão obrigatória do plano por outra pessoa antes de aplicar', bucket: 0, why: 'Barra a mudança errada antes que ela chegue ao ambiente.' },
        { text: 'Verificação de deriva agendada que compara o real com o código', bucket: 1, why: 'Descobre, depois, mudanças feitas fora do código.' },
        { text: 'Política que bloqueia plano com banco sem criptografia', bucket: 0, why: 'Impede a aplicação da configuração insegura.' },
        { text: 'Alerta quando alguém altera uma regra de firewall pelo painel', bucket: 1, why: 'Avisa depois que a alteração aconteceu.' },
        { text: 'Permissões mínimas para a conta usada pelo pipeline', bucket: 0, why: 'Limita o que um erro ou invasor poderia fazer.' },
        { text: 'Varredura periódica do histórico do repositório em busca de segredos', bucket: 1, why: 'Encontra segredos que já foram gravados.' }
      ],
      hint: 'O controle age antes do problema ou depois de ele já ter ocorrido?',
      explanation: 'O preventivo reduz a chance de o erro acontecer, e o detectivo reduz o tempo em que ele passa despercebido. Nenhum dos dois substitui o outro: algo sempre escapa da prevenção, e a detecção só ajuda se alguém reagir ao alerta.'
    },
    {
      title: 'Chefe: onde cada coisa mora',
      intro: 'Um projeto de IaC espalha informações em três lugares: o repositório Git (descrição), o cofre de segredos (credenciais) e o armazenamento protegido do estado, com acesso restrito. Cada um tem seu papel e suas regras.',
      prompt: 'Diga onde cada item deve ser guardado.',
      buckets: ['Repositório Git', 'Cofre de segredos', 'Estado protegido'],
      items: [
        { text: 'Arquivo que descreve os recursos do ambiente', bucket: 0, why: 'É a descrição, que deve ser versionada e revisada.' },
        { text: 'Módulo reutilizável de rede', bucket: 0, why: 'É código de infraestrutura compartilhável, e entra no repositório.' },
        { text: 'Senha do banco de dados', bucket: 1, why: 'Credencial: vive em um cofre e é lida na hora de usar.' },
        { text: 'Token de API do provedor', bucket: 1, why: 'Segredo que o cofre entrega só a quem tem permissão.' },
        { text: 'Arquivo de estado atual da infraestrutura', bucket: 2, why: 'Pode conter dados sensíveis e precisa de acesso restrito.' },
        { text: 'Cópias antigas do arquivo de estado', bucket: 2, why: 'Têm o mesmo conteúdo sensível do estado e exigem a mesma proteção.' }
      ],
      hint: 'Descrição vai ao Git, credenciais vão ao cofre e o estado fica à parte, com acesso restrito.',
      explanation: 'O repositório guarda o que é descrição e pode ser lido por quem revisa o código. Credenciais ficam em um cofre com controle de acesso e registro de uso. O estado é a memória da ferramenta, pode expor dados sensíveis e por isso fica em armazenamento próprio, com acesso restrito.'
    }
  ]
};

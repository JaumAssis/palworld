export default {
  intro: '**Kubernetes** é um sistema que gerencia contêineres: você descreve em arquivos o que quer rodando (por exemplo, "duas cópias de um servidor web") e ele mantém isso de pé. Para estudar, não precisa de nuvem: dá para criar um **cluster local** (um mini-Kubernetes) no próprio computador. Os cursos de Containers, Infraestrutura como Código e Computação em Nuvem usam isso.\n\nVocê vai instalar duas coisas: o **kubectl**, o controle remoto de linha de comando que conversa com o cluster, e o **kind** (Kubernetes IN Docker), que cria um cluster rodando dentro de contêineres Docker. Escolhemos o kind pela documentação direta; o **minikube** é uma alternativa igualmente oficial do projeto Kubernetes (usa Docker ou outro driver de máquina virtual) e os comandos de kubectl são os mesmos. O cluster é descartável: você cria, estuda e apaga.',
  requirements: [
    'Docker funcionando (o kind roda cada "nó" do cluster como um contêiner): veja o guia de Docker desta seção antes de começar.',
    'Memória e disco livres: a documentação do minikube cita pelo menos 2 CPUs, 2 GB de memória livre e 20 GB de disco; use isso como referência mínima de estudo.',
    'Internet para baixar o kubectl, o kind e as imagens do cluster.',
    'Um terminal: PowerShell no Windows, Terminal no macOS e Linux.'
  ],
  os: {
    windows: {
      note: 'Use o PowerShell. O Docker Desktop costuma instalar sua própria cópia do kubectl; se já tiver, confira com `kubectl version --client` antes de instalar outra.',
      steps: [
        { title: 'Ter o Docker rodando', body: 'Abra o Docker Desktop e aguarde o mecanismo iniciar (guia de Docker). Teste com `docker --version`.' },
        { title: 'Instalar o kubectl', body: 'A documentação oficial do Kubernetes oferece baixar o binário ou usar um gerenciador de pacotes. Com o winget (gerenciador de pacotes do Windows), o comando oficial é este. O nome exato do pacote e as opções estão na página oficial.', code: 'winget install -e --id Kubernetes.kubectl' },
        { title: 'Alternativa: baixar o binário', body: 'Também é possível baixar o `kubectl.exe` do domínio dl.k8s.io, conferir o checksum SHA256 (a página oficial mostra como, com `Get-FileHash`) e colocar a pasta dele no PATH (a lista de pastas onde o Windows procura programas). A página oficial de instalação no Windows tem todos os detalhes e o endereço da versão estável.' },
        { title: 'Instalar o kind', body: 'A documentação do kind lista o winget como opção (mantida pela comunidade, não pelo projeto kind). Para um caminho do próprio projeto, baixe o executável no endereço indicado na página de Quick Start do kind, renomeie para `kind.exe` e coloque em uma pasta do PATH.', code: 'winget install Kubernetes.kind' },
        { title: 'Abrir um novo terminal', body: 'Feche e abra o PowerShell para que ele enxergue os programas recém-instalados e confirme com os comandos de verificação abaixo.' },
        { title: 'Criar o cluster', body: 'Este comando cria um cluster chamado "kind". Na primeira vez baixa a imagem do nó e demora alguns minutos. No final, o kubectl é configurado automaticamente para usar o contexto "kind-kind" (contexto = qual cluster o kubectl está controlando).', code: 'kind create cluster' }
      ]
    },
    macos: {
      steps: [
        { title: 'Ter o Docker rodando', body: 'Abra o Docker Desktop e aguarde o mecanismo iniciar (guia de Docker).' },
        { title: 'Instalar o Homebrew (se não tiver)', body: 'Homebrew é um gerenciador de pacotes para macOS. Instale-o pelas instruções do site oficial dele (brew.sh). Se preferir não usar, o kubectl também pode ser baixado como binário, conforme a página oficial do Kubernetes para macOS (inclui verificação de checksum).' },
        { title: 'Instalar o kubectl', body: 'Comando oficial listado na documentação do Kubernetes para macOS.', code: 'brew install kubectl' },
        { title: 'Instalar o kind', body: 'A documentação do kind lista o Homebrew (mantido pela comunidade).', code: 'brew install kind' },
        { title: 'Criar o cluster', body: 'Cria um cluster chamado "kind" e configura o kubectl para usá-lo (contexto "kind-kind"). Na primeira vez demora alguns minutos.', code: 'kind create cluster' }
      ]
    },
    linux: {
      note: 'Passos para Debian/Ubuntu e processadores de 64 bits comuns (x86-64). Outras distribuições e arquiteturas (como ARM) têm comandos próprios: veja as páginas oficiais do Kubernetes e do kind.',
      steps: [
        { title: 'Ter o Docker funcionando', body: 'Instale e teste o Docker conforme o guia de Docker desta seção. Confirme com `docker --version`.' },
        { title: 'Baixar o kubectl', body: 'Comando oficial para x86-64: baixa o binário da versão estável mais recente do domínio dl.k8s.io.', code: 'curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"' },
        { title: 'Conferir o checksum', body: 'Baixe o arquivo de checksum da mesma versão e compare. Deve aparecer "kubectl: OK". Se aparecer FAILED, não instale e baixe de novo.', code: 'curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl.sha256"\necho "$(cat kubectl.sha256)  kubectl" | sha256sum --check' },
        { title: 'Instalar o kubectl', body: 'Copia o programa para uma pasta do sistema e define permissão de execução. O `sudo` é necessário porque grava em `/usr/local/bin`.', code: 'sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl' },
        { title: 'Instalar o kind', body: 'A página de Quick Start do kind mostra a instalação do binário para Linux (x86-64) com um comando `curl` apontando para o domínio kind.sigs.k8s.io, seguido de `chmod +x ./kind` e `sudo mv ./kind /usr/local/bin/kind`. Copie o bloco exato da página, pois o endereço inclui o número da versão atual. Baixe primeiro, confira o arquivo e só então mova.' },
        { title: 'Criar o cluster', body: 'Cria um cluster chamado "kind". Se o seu usuário não estiver no grupo docker, o kind precisará de `sudo` ou do ajuste descrito no guia de Docker.', code: 'kind create cluster' }
      ]
    }
  },
  verify: {
    body: 'Confirme as duas ferramentas e o cluster. `kubectl get nodes` lista os nós (computadores) do cluster; no kind há um nó chamado control-plane, que é o "cérebro" do cluster.',
    code: 'kubectl version --client\nkind version\nkubectl config current-context\nkubectl get nodes',
    expected: 'Os dois primeiros mostram números de versão. O contexto atual é "kind-kind". Na lista de nós aparece um nó control-plane com STATUS "Ready".'
  },
  firstSteps: [
    {
      title: 'Escrever o manifesto (Deployment + Service)',
      body: 'Um **manifesto** é um arquivo YAML que descreve o que você quer. O Deployment mantém duas cópias (réplicas) do servidor web nginx; o Service dá um endereço estável dentro do cluster para elas. Salve como `web.yaml`. O Service sem `type` é do tipo ClusterIP, acessível só dentro do cluster.',
      code: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: web\n  template:\n    metadata:\n      labels:\n        app: web\n    spec:\n      containers:\n      - name: nginx\n        image: nginx:stable\n        ports:\n        - containerPort: 80\n---\napiVersion: v1\nkind: Service\nmetadata:\n  name: web\nspec:\n  selector:\n    app: web\n  ports:\n  - port: 80\n    targetPort: 80'
    },
    {
      title: 'Aplicar e acompanhar',
      body: 'Antes de aplicar, confirme que o contexto é o do cluster local. `kubectl apply -f` cria ou atualiza o que o arquivo descreve; `get pods` mostra os pods (os menores grupos de contêineres) até ficarem com STATUS "Running".',
      code: 'kubectl config current-context\nkubectl apply -f web.yaml\nkubectl get pods'
    },
    {
      title: 'Investigar: logs e describe',
      body: 'Troque NOME-DO-POD por um nome mostrado em `get pods`. `logs` mostra o que o programa escreveu; `describe` mostra detalhes e eventos (útil quando um pod não sobe).',
      code: 'kubectl logs NOME-DO-POD\nkubectl describe pod NOME-DO-POD'
    },
    {
      title: 'Acessar de forma segura e limpar',
      body: '`kubectl port-forward` liga uma porta do seu computador ao serviço; por padrão escuta só em 127.0.0.1. Rode em um terminal separado, abra http://127.0.0.1:8080 e pare com Ctrl+C. Depois `delete -f` remove o que foi criado. Para apagar o cluster inteiro use `kind delete cluster`.',
      code: 'kubectl port-forward service/web 8080:80\nkubectl delete -f web.yaml\nkind delete cluster'
    }
  ],
  troubleshooting: [
    { problem: '"kind create cluster" falha dizendo que não encontra ou não consegue falar com o Docker.', fix: 'Abra o Docker Desktop (ou inicie o serviço no Linux) e teste `docker ps`. No Linux, confirme a permissão ao Docker conforme o guia de Docker.' },
    { problem: '"kubectl: command not found" ou "não reconhecido".', fix: 'A pasta do programa não está no PATH, ou o terminal foi aberto antes da instalação. Feche e abra um novo terminal; se persistir, coloque o binário em uma pasta do PATH.' },
    { problem: 'No Windows, `kubectl version` mostra uma cópia diferente da instalada.', fix: 'O Docker Desktop adiciona o seu próprio kubectl ao PATH; a documentação do Kubernetes orienta colocar o seu antes dele na ordem do PATH ou remover o do Docker Desktop.' },
    { problem: 'Pods ficam em "Pending", "ImagePullBackOff" ou "ErrImagePull".', fix: 'Use `kubectl describe pod NOME-DO-POD` e leia a seção Events. Normalmente é falta de internet, nome de imagem errado ou pouca memória disponível para o Docker.' },
    { problem: 'O kubectl responde "connection refused" ou mostra outro cluster.', fix: 'Veja `kubectl config current-context` e `kubectl config get-contexts`. Para voltar ao cluster de estudo use `kubectl config use-context kind-kind`. Se o cluster foi apagado, crie de novo com `kind create cluster`.' }
  ],
  safety: [
    'Use o cluster local apenas para estudo e descartável: crie, aprenda e apague. Não guarde dados importantes nele.',
    'Antes de qualquer `apply` ou `delete`, rode `kubectl config current-context` e confirme que é o cluster local (kind-kind). Nunca reutilize o arquivo kubeconfig de produção ou de trabalho no seu laboratório: ele contém credenciais de acesso, não deve ser compartilhado nem versionado.',
    'Nunca exponha o painel (dashboard) ou a API do cluster na internet. Use `port-forward` com o endereço padrão (127.0.0.1) e não use `--address 0.0.0.0`, que torna o serviço alcançável por outras máquinas da rede.',
    'Só aplique manifestos de fontes que você conhece e leu: um manifesto pode criar contêineres com privilégios, montar pastas do seu computador ou baixar imagens desconhecidas.',
    'Não coloque senhas, chaves ou tokens em manifestos nem em repositórios; use placeholders como <SEU-TOKEN> e dados fictícios. Baixe kubectl e kind apenas dos endereços oficiais (dl.k8s.io, kind.sigs.k8s.io) e confira o checksum quando a página indicar.'
  ],
  links: [
    { label: 'Instalar o kubectl no Windows (documentação oficial do Kubernetes)', url: 'https://kubernetes.io/docs/tasks/tools/install-kubectl-windows/' },
    { label: 'Instalar o kubectl no Linux', url: 'https://kubernetes.io/docs/tasks/tools/install-kubectl-linux/' },
    { label: 'Instalar o kubectl no macOS', url: 'https://kubernetes.io/docs/tasks/tools/install-kubectl-macos/' },
    { label: 'kind: Quick Start', url: 'https://kind.sigs.k8s.io/docs/user/quick-start/' },
    { label: 'minikube: primeiros passos (alternativa)', url: 'https://minikube.sigs.k8s.io/docs/start/' },
    { label: 'Referência rápida do kubectl', url: 'https://kubernetes.io/docs/reference/kubectl/quick-reference/' }
  ]
}

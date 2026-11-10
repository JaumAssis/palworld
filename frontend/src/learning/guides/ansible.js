export default {
  intro: 'O **Ansible** é uma ferramenta de automação: você descreve em arquivos de texto (os **playbooks**) o estado que quer em uma máquina, por exemplo "este arquivo existe com este conteúdo", e ele faz o necessário para chegar lá. Pense num checklist que você pode repetir quantas vezes quiser e que só mexe no que ainda não está certo; isso se chama **idempotência**.\n\nO curso de Infraestrutura como Código usa o Ansible para configurar máquinas. O computador onde você instala e roda o Ansible se chama **nó de controle**; as máquinas que ele configura são os **nós gerenciados**. Neste guia o nó de controle também será o alvo (`localhost`), então nada sai do seu computador.\n\nAtenção: segundo a documentação oficial, o nó de controle pode ser quase qualquer máquina tipo UNIX (Linux, macOS, BSD) com Python, mas **o Windows sem WSL não é suportado nativamente como nó de controle**. No Windows, use o WSL2.',
  requirements: [
    'Linux ou macOS com Python instalado, ou Windows com uma distribuição Linux no WSL2',
    'Um terminal (no Windows, o terminal da distribuição Linux do WSL2)',
    'Acesso à internet para baixar o Ansible',
    'Neste guia não é preciso nenhum servidor remoto nem conta de nuvem'
  ],
  os: {
    windows: {
      note: 'Siga primeiro o guia de WSL2 (veja o guia de WSL2 na seção Instalação). Depois de ter uma distribuição Linux funcionando, abra o terminal dela e siga os passos da aba Linux. Os comandos do Ansible NÃO devem ser digitados no PowerShell.',
      steps: [
        {
          title: 'Instalar o WSL2',
          body: 'Veja o guia de WSL2 desta seção. Ao terminar, você terá um terminal Linux (por exemplo, Ubuntu) dentro do Windows.'
        },
        {
          title: 'Abrir o terminal Linux e continuar pela aba Linux',
          body: 'Abra a distribuição pelo menu Iniciar. Os passos a partir daqui são exatamente os da aba Linux. Prefira trabalhar na pasta pessoal do Linux (`~`) em vez de pastas do Windows montadas, para evitar problemas de permissão de arquivos.'
        }
      ]
    },
    macos: {
      steps: [
        {
          title: 'Conferir o Python',
          body: 'O Ansible precisa de Python 3. Veja se ele existe e se o `pip` (instalador de pacotes Python) está disponível. Se faltar, instale o Python pelo site oficial python.org ou pelo guia de Python desta seção.',
          code: 'python3 --version\npython3 -m pip -V'
        },
        {
          title: 'Criar um ambiente virtual',
          body: 'Um **venv** é uma pasta isolada onde ficam só os pacotes deste estudo, sem bagunçar o resto do sistema. A página oficial do Ansible usa instalação por usuário (`--user`) ou `pipx`; o venv é uma alternativa equivalente em isolamento.',
          code: 'python3 -m venv ~/venv-ansible\nsource ~/venv-ansible/bin/activate'
        },
        {
          title: 'Instalar o Ansible com pip',
          body: 'O pacote `ansible-core` é a versão mínima (o motor e os módulos básicos) e basta para este guia. O pacote `ansible` completo inclui muitas coleções extras. O prompt deve mostrar `(venv-ansible)` no início, indicando que o ambiente está ativo.',
          code: 'python3 -m pip install ansible-core'
        }
      ]
    },
    linux: {
      note: 'Abaixo, o caminho para Debian/Ubuntu (e para o WSL2 com Ubuntu). Outras distribuições usam outro gerenciador de pacotes: veja o guia oficial "Installing Ansible" para o seu sistema.',
      steps: [
        {
          title: 'Atualizar a lista de pacotes e instalar Python, pip e venv',
          body: 'O `sudo` executa o comando como administrador; é necessário aqui apenas porque instalamos pacotes do sistema. Ele pedirá sua senha.',
          code: 'sudo apt update\nsudo apt install python3 python3-pip python3-venv'
        },
        {
          title: 'Criar um ambiente virtual',
          body: 'Um **venv** é uma pasta isolada onde ficam só os pacotes deste estudo, sem alterar o Python do sistema. A página oficial do Ansible descreve instalação por usuário (`--user`) ou `pipx`; o venv é uma alternativa equivalente em isolamento.',
          code: 'python3 -m venv ~/venv-ansible\nsource ~/venv-ansible/bin/activate'
        },
        {
          title: 'Instalar o Ansible com pip',
          body: 'O `ansible-core` é a versão mínima e basta para este guia. O prompt deve mostrar `(venv-ansible)` no início. Em um terminal novo, rode o `source` de novo para reativar o ambiente.',
          code: 'python3 -m pip install ansible-core'
        },
        {
          title: 'Alternativa: pacote da distribuição',
          body: 'A documentação diz que `ansible` ou `ansible-core` podem estar disponíveis no gerenciador de pacotes do seu sistema, mas as instruções oficiais cobrem apenas pip e pipx. Pacotes de distribuição costumam ser mais antigos que os do pip.'
        }
      ]
    }
  },
  verify: {
    body: 'Com o ambiente virtual ativo, peça a versão do Ansible.',
    code: 'ansible --version',
    expected: 'Mostra o nome do núcleo do Ansible com um número de versão, o caminho do arquivo de configuração (pode estar vazio) e a versão do Python usada.'
  },
  firstSteps: [
    {
      title: 'Criar a pasta de estudo e um inventário local',
      body: 'O **inventário** é a lista de máquinas que o Ansible controla. Normalmente ele usa SSH; com `ansible_connection=local` ele age no próprio computador, sem SSH. Crie uma pasta só para estudo e, nela, o arquivo `inventario.ini`.',
      code: 'mkdir -p ~/estudo-ansible\ncd ~/estudo-ansible\nprintf \'[local]\\nlocalhost ansible_connection=local\\n\' > inventario.ini'
    },
    {
      title: 'Primeiro comando ad-hoc',
      body: 'Um comando **ad-hoc** roda um único módulo, sem playbook. O módulo `ping` do Ansible NÃO é o ping de rede (ICMP): é só um teste simples que confirma que o Ansible consegue executar tarefas no alvo (exige Python nele). O resultado esperado é `SUCCESS` com `"ping": "pong"`.',
      code: 'ansible -i inventario.ini localhost -m ansible.builtin.ping'
    },
    {
      title: 'Primeiro playbook: criar um arquivo na pasta de teste',
      body: 'Crie `playbook.yaml` com o conteúdo abaixo (a indentação com espaços importa em YAML). Ele cria uma subpasta e um arquivo de texto dentro da sua pasta de estudo, sem tocar no restante do sistema. É um exemplo ilustrativo; `playbook_dir` é uma variável do Ansible com a pasta do playbook.',
      code: '- name: Meu primeiro playbook\n  hosts: localhost\n  tasks:\n    - name: Criar a pasta de teste\n      ansible.builtin.file:\n        path: "{{ playbook_dir }}/teste"\n        state: directory\n        mode: "0755"\n\n    - name: Criar um arquivo de texto\n      ansible.builtin.copy:\n        content: "Ola, Ansible!\\n"\n        dest: "{{ playbook_dir }}/teste/ola.txt"\n        mode: "0644"'
    },
    {
      title: 'Simular (--check --diff) e depois executar',
      body: 'Com `--check` o Ansible apenas simula e diz o que mudaria; com `--diff` mostra as diferenças antes/depois nos módulos que suportam. Rode a simulação primeiro e leia a saída. Depois execute de verdade e repita: na segunda execução a tarefa deve aparecer como `ok` em vez de `changed`, mostrando a idempotência.',
      code: 'ansible-playbook -i inventario.ini playbook.yaml --check --diff\nansible-playbook -i inventario.ini playbook.yaml\nansible-playbook -i inventario.ini playbook.yaml'
    }
  ],
  troubleshooting: [
    {
      problem: '`ansible: command not found` (ou "comando não encontrado").',
      fix: 'O ambiente virtual não está ativo. Rode `source ~/venv-ansible/bin/activate` e tente de novo. Se instalou com `--user`, confira se a pasta `~/.local/bin` está no PATH.'
    },
    {
      problem: 'No Windows, o PowerShell não reconhece `ansible`.',
      fix: 'Esperado: o Ansible não roda nativamente no Windows como nó de controle. Abra o terminal da distribuição Linux do WSL2 e rode lá.'
    },
    {
      problem: '`error: externally-managed-environment` ao rodar `pip install`.',
      fix: 'Seu sistema protege o Python global. Use o ambiente virtual (venv) como mostrado neste guia, ou o `pipx`, como cita a documentação oficial; não force a instalação no Python do sistema.'
    },
    {
      problem: 'O playbook diz que não encontrou o host ou que a lista de hosts está vazia.',
      fix: 'Confira se usou `-i inventario.ini` e se está na pasta onde o arquivo existe. O nome do host no playbook (`localhost`) deve bater com o do inventário.'
    },
    {
      problem: 'Erro de sintaxe YAML.',
      fix: 'YAML usa espaços (não tabulações) e a indentação define a estrutura. Compare o seu arquivo com o exemplo e confira os dois-pontos e as aspas.'
    }
  ],
  safety: [
    'Não execute playbooks desconhecidos: eles podem rodar comandos arbitrários. Leia e entenda cada tarefa antes de executar, e use `--check --diff` primeiro.',
    'Evite `become` (elevar para administrador) sem necessidade. Neste guia nada exige administrador.',
    'Não guarde senhas, tokens ou chaves em texto puro no inventário ou no playbook. O **Ansible Vault** cifra esses valores; o curso de Infraestrutura como Código mostra como usá-lo. Nas tarefas com segredos, use `diff: false` para o diff não expor o conteúdo.',
    'Proteja suas chaves SSH (permissões restritas, frase-senha) e nunca as envie ao Git. Execute o Ansible somente contra máquinas suas ou com autorização por escrito, nunca contra máquinas de terceiros.'
  ],
  links: [
    { label: 'Ansible: guia oficial de instalação', url: 'https://docs.ansible.com/ansible/latest/installation_guide/intro_installation.html' },
    { label: 'Ansible: inventário', url: 'https://docs.ansible.com/ansible/latest/inventory_guide/intro_inventory.html' },
    { label: 'Ansible: primeiro playbook', url: 'https://docs.ansible.com/ansible/latest/getting_started/get_started_playbook.html' },
    { label: 'Ansible: modo de verificação (--check) e diff', url: 'https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html' }
  ]
}

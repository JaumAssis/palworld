// Registro dos guias de instalação do /learning: só METADADOS (o que a lista precisa mostrar) e o
// carregador preguiçoso de cada guia — o texto de cada guia mora em guides/<id>.js e só é baixado
// quando a pessoa abre aquele guia. Conteúdo estático e público: sem backend, sem dado pessoal.
// Adicionar um guia = criar guides/<id>.js (formato descrito em InstallGuide.jsx) + uma linha aqui.
// group 'base': serve para todos os cursos (aparece em "Para começar"); courseIds: cursos do
// catálogo que usam a ferramenta (a lista "Por curso" e os botões "Ir para o curso" usam isso).

export const COURSES_IN_ORDER = [
  { id: 'logica', titleKey: 'courseLogicaTitle' },
  { id: 'python', titleKey: 'coursePythonTitle' },
  { id: 'rust', titleKey: 'courseRustTitle' },
  { id: 'arduino', titleKey: 'courseArduinoTitle' },
  { id: 'gamemaker', titleKey: 'courseGamemakerTitle' },
  { id: 'sped', titleKey: 'courseSpedTitle' },
  { id: 'containers', titleKey: 'courseContainersTitle' },
  { id: 'redes', titleKey: 'courseRedesTitle' },
  { id: 'csharp', titleKey: 'courseCsharpTitle' },
  { id: 'distribuida', titleKey: 'courseDistribuidaTitle' },
  { id: 'linux', titleKey: 'courseLinuxTitle' },
  { id: 'owasp', titleKey: 'courseOwaspTitle' },
  { id: 'ciberseguranca', titleKey: 'courseCiberTitle' },
  { id: 'nodejs', titleKey: 'courseNodejsTitle' },
  { id: 'frontend', titleKey: 'courseFrontendTitle' },
  { id: 'php', titleKey: 'coursePhpTitle' },
  { id: 'bigdata', titleKey: 'courseBigdataTitle' },
  { id: 'modelosnuvem', titleKey: 'courseModelosnuvemTitle' },
  { id: 'iac', titleKey: 'courseIacTitle' },
  { id: 'cloud', titleKey: 'courseCloudTitle' }
]

export const GUIDES = [
  // ---------- base: servem para todos os cursos ----------
  { id: 'terminal', group: 'base', icon: '⌨️', title: 'Terminal e linha de comando', summary: 'Abra e use o terminal: a porta de entrada de quase todos os cursos.', courseIds: [], load: () => import('./terminal.js') },
  { id: 'vscode', group: 'base', icon: '🧩', title: 'Visual Studio Code', summary: 'O editor de código usado nos exemplos dos cursos.', courseIds: [], load: () => import('./vscode.js') },
  { id: 'git', group: 'base', icon: '🌿', title: 'Git e GitHub', summary: 'Guarde o histórico do seu código e publique com segurança.', courseIds: [], load: () => import('./git.js') },
  { id: 'wsl2', group: 'base', icon: '🐧', title: 'WSL2 (Linux no Windows)', summary: 'Um Linux de verdade dentro do Windows, sem formatar nada.', courseIds: ['linux', 'containers', 'iac', 'cloud'], load: () => import('./wsl2.js') },

  // ---------- por curso ----------
  { id: 'portugol-fluxogramas', group: 'curso', icon: '🧠', title: 'Portugol e fluxogramas', summary: 'Ferramentas para praticar algoritmos e desenhar fluxogramas.', courseIds: ['logica'], load: () => import('./portugol-fluxogramas.js') },
  { id: 'python', group: 'curso', icon: '🐍', title: 'Python', summary: 'Instale o Python, crie ambientes virtuais e rode seu primeiro programa.', courseIds: ['python', 'bigdata'], load: () => import('./python.js') },
  { id: 'jupyter', group: 'curso', icon: '📓', title: 'Jupyter Notebook', summary: 'Cadernos interativos para explorar código e dados.', courseIds: ['python', 'bigdata'], load: () => import('./jupyter.js') },
  { id: 'sqlite-dbeaver', group: 'curso', icon: '🗄️', title: 'SQLite e ferramentas de SQL', summary: 'Pratique SQL num banco local com uma interface gráfica.', courseIds: ['python', 'bigdata'], load: () => import('./sqlite-dbeaver.js') },
  { id: 'rust', group: 'curso', icon: '🦀', title: 'Rust (rustup e cargo)', summary: 'Instale o Rust e crie seu primeiro projeto com o cargo.', courseIds: ['rust'], load: () => import('./rust.js') },
  { id: 'arduino-ide', group: 'curso', icon: '🔌', title: 'Arduino IDE', summary: 'Programe a placa, ou use um simulador online se não tiver uma.', courseIds: ['arduino'], load: () => import('./arduino-ide.js') },
  { id: 'gamemaker', group: 'curso', icon: '🕹️', title: 'GameMaker', summary: 'Instale a ferramenta e crie seu primeiro jogo.', courseIds: ['gamemaker'], load: () => import('./gamemaker.js') },
  { id: 'sped-pva', group: 'curso', icon: '🧾', title: 'Programas do SPED (PVA)', summary: 'Conheça os programas oficiais, com dados sempre fictícios.', courseIds: ['sped'], load: () => import('./sped-pva.js') },
  { id: 'docker', group: 'curso', icon: '🐳', title: 'Docker', summary: 'Rode contêineres na sua máquina com segurança.', courseIds: ['containers', 'distribuida', 'owasp', 'iac', 'cloud'], load: () => import('./docker.js') },
  { id: 'kubernetes-local', group: 'curso', icon: '☸️', title: 'Kubernetes local', summary: 'Um cluster descartável na sua máquina para estudar.', courseIds: ['containers', 'iac', 'cloud'], load: () => import('./kubernetes-local.js') },
  { id: 'wireshark', group: 'curso', icon: '🦈', title: 'Wireshark', summary: 'Veja os pacotes da sua própria rede, só em laboratório.', courseIds: ['redes', 'ciberseguranca'], load: () => import('./wireshark.js') },
  { id: 'packet-tracer', group: 'curso', icon: '📡', title: 'Cisco Packet Tracer', summary: 'Simule redes sem comprar equipamentos.', courseIds: ['redes'], load: () => import('./packet-tracer.js') },
  { id: 'dotnet', group: 'curso', icon: '🔷', title: 'C# e .NET', summary: 'Instale o SDK do .NET e crie seu primeiro programa em C#.', courseIds: ['csharp'], load: () => import('./dotnet.js') },
  { id: 'linux-lab', group: 'curso', icon: '💻', title: 'Laboratório de Linux', summary: 'Formas seguras de ter um Linux para praticar.', courseIds: ['linux', 'ciberseguranca'], load: () => import('./linux-lab.js') },
  { id: 'owasp-lab', group: 'curso', icon: '🛡️', title: 'Laboratório OWASP', summary: 'Uma aplicação vulnerável, trancada na sua máquina, para estudar defesa.', courseIds: ['owasp'], load: () => import('./owasp-lab.js') },
  { id: 'ciber-lab', group: 'curso', icon: '🔐', title: 'Segurança pessoal e laboratório', summary: 'Gerenciador de senhas, 2FA, criptografia de disco e laboratório isolado.', courseIds: ['ciberseguranca'], load: () => import('./ciber-lab.js') },
  { id: 'nodejs', group: 'curso', icon: '🟢', title: 'Node.js e npm', summary: 'JavaScript fora do navegador: instale e crie seu primeiro projeto.', courseIds: ['nodejs', 'frontend'], load: () => import('./nodejs.js') },
  { id: 'frontend-vite', group: 'curso', icon: '🖥️', title: 'Ambiente Frontend (Vite e Angular)', summary: 'Crie projetos React, Vue e Angular e rode no navegador.', courseIds: ['frontend'], load: () => import('./frontend-vite.js') },
  { id: 'php', group: 'curso', icon: '🐘', title: 'PHP e Composer', summary: 'Rode PHP localmente, só no seu computador.', courseIds: ['php'], load: () => import('./php.js') },
  { id: 'cliente-http', group: 'curso', icon: '🌐', title: 'Testando APIs (curl e clientes HTTP)', summary: 'Envie requisições e veja as respostas, sem expor segredos.', courseIds: ['nodejs', 'php', 'frontend', 'cloud'], load: () => import('./cliente-http.js') },
  { id: 'bigdata-local', group: 'curso', icon: '📊', title: 'Laboratório de Big Data', summary: 'Spark, Kafka e DuckDB rodando local, com dados fictícios.', courseIds: ['bigdata', 'distribuida'], load: () => import('./bigdata-local.js') },
  { id: 'cloud-lab', group: 'curso', icon: '⛅', title: 'Laboratório de nuvem', summary: 'Pratique na nuvem sem sustos: conta segura, orçamento e emuladores locais.', courseIds: ['modelosnuvem', 'cloud', 'iac'], load: () => import('./cloud-lab.js') },
  { id: 'terraform-opentofu', group: 'curso', icon: '🏗️', title: 'Terraform e OpenTofu', summary: 'Aprenda init, plan e apply num projeto 100% local.', courseIds: ['iac'], load: () => import('./terraform-opentofu.js') },
  { id: 'ansible', group: 'curso', icon: '⚙️', title: 'Ansible', summary: 'Automatize configurações; no Windows, via WSL2.', courseIds: ['iac'], load: () => import('./ansible.js') }
]

export function findGuide(id) {
  return GUIDES.find(g => g.id === id) ?? null
}

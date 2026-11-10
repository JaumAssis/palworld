export default {
  intro: 'Para aprender segurança web é preciso ver as falhas funcionando, e isso só pode ser feito em um lugar permitido. Um **laboratório de aplicações propositalmente vulneráveis** é um site feito de propósito com falhas conhecidas (como as do OWASP Top Ten) para você praticar com segurança, como um boneco de testes de colisão. O OWASP Juice Shop é um desses sites: uma loja de sucos falsa, cheia de falhas, que roda no seu computador.\n\nPara observar o que o navegador envia e recebe, você usa uma **ferramenta de proxy**: um programa que fica no meio do caminho entre o navegador e o site e mostra cada requisição. Aqui usamos o OWASP ZAP para olhar o seu próprio tráfego com o laboratório. Este guia não traz ataques prontos: o curso ensina a identificar e corrigir as falhas.\n\nAVISO FORTE: aplicações vulneráveis nunca podem ficar acessíveis pela internet nem pela rede de outras pessoas. Rode só em 127.0.0.1 (o seu próprio computador) ou em rede isolada. Nunca teste nada contra sistemas de terceiros: sem autorização por escrito, isso é crime e viola a LGPD.',
  requirements: [
    'Docker instalado e funcionando (veja o guia de Docker)',
    'Um navegador (de preferência com um perfil separado só para o laboratório)',
    'Java na versão mínima indicada na página oficial do ZAP, no Windows e no Linux (o instalador do macOS traz o seu próprio Java, conforme a página oficial)',
    'Espaço em disco para a imagem do Docker e para o instalador do ZAP (algumas centenas de MB)',
    'De preferência, uma máquina virtual ou computador sem dados pessoais importantes'
  ],
  os: {
    todos: {
      note: 'Os comandos de Docker funcionam igual em Windows (PowerShell), macOS e Linux. Para instalar o Docker, veja o guia de Docker.',
      steps: [
        { title: 'Opção 1: baixar a imagem do Juice Shop', body: 'Com o Docker rodando, abra um terminal (PowerShell no Windows) e baixe a imagem oficial do projeto. "Imagem" é o pacote pronto da aplicação.', code: 'docker pull bkimminich/juice-shop' },
        { title: 'Subir o laboratório só no seu computador', body: 'O mapeamento de porta abaixo usa 127.0.0.1 no começo. Isso faz o Docker publicar a porta 3000 apenas no seu computador. Sem esse prefixo, outras máquinas da sua rede poderiam alcançar a aplicação vulnerável, e isso não deve acontecer. O parâmetro --rm apaga o contêiner quando ele for parado.', code: 'docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop' },
        { title: 'Abrir a aplicação', body: 'Deixe o terminal aberto (ele mostra o log) e abra no navegador o endereço http://localhost:3000. Deve aparecer a loja de sucos. Use a aplicação sozinho, uma pessoa por vez, e sem dados reais.' },
        { title: 'Opção 2: baixar o OWASP ZAP', body: 'No site oficial do ZAP (zaproxy.org), página Download, escolha o instalador do seu sistema. Windows: instalador .exe; Linux: script ou pacote; macOS: DMG para Intel ou Apple Silicon. Confira o domínio e baixe a versão estável mais recente. A página publica checksums para você conferir.' },
        { title: 'Instalar o ZAP', body: 'No Windows e no Linux é preciso ter o Java na versão mínima que a página oficial do ZAP indica. O Windows pode avisar que o arquivo não é comum, pois os lançamentos não são assinados; só continue se vier do site oficial. No macOS, o sistema pode bloquear o app porque o desenvolvedor não foi verificado: autorize manualmente apenas para este app, em Privacidade e Segurança.' },
        { title: 'Colocar o ZAP em modo seguro no início', body: 'Ao abrir o ZAP, na barra de ferramentas há um seletor de modo. Selecione Safe Mode enquanto estiver apenas explorando. Esse modo reduz bastante os recursos, o que evita ataques ativos acidentais.' },
        { title: 'Explorar com o navegador do ZAP', body: 'Na aba Quick Start, clique em Manual Explore, digite http://localhost:3000, escolha um navegador e clique em Launch Browser. O navegador aberto assim já passa pelo proxy do ZAP. Ele também ignora avisos de certificado, então use-o somente para o laboratório.' },
        { title: 'Se usar seu navegador (perfil de laboratório)', body: 'O ZAP também permite configurar o proxy manualmente e importar o certificado raiz do ZAP para ver tráfego HTTPS sem avisos. Faça isso somente em um perfil de navegador criado para o laboratório. Esse certificado permite ao ZAP ler tráfego HTTPS: se ficar instalado no seu perfil de uso diário, qualquer pessoa com a chave dele poderia interceptar suas conexões. Ao terminar, remova o certificado e desfaça a configuração do proxy.' }
      ]
    }
  },
  verify: {
    body: 'Com o Juice Shop em execução, abra o endereço local no navegador. Em outro terminal, confirme que o contêiner está ativo e que a porta aparece ligada a 127.0.0.1.',
    code: 'docker ps',
    expected: 'lista um contêiner da imagem bkimminich/juice-shop, com a porta 3000 publicada em 127.0.0.1; a página http://localhost:3000 abre a loja'
  },
  firstSteps: [
    { title: 'Explorar como usuário normal', body: 'Abra a loja, navegue pelos produtos, use a busca e crie uma conta de teste com e-mail fictício (por exemplo usuario@example.com) e uma senha que você nunca usou em nenhum outro lugar.' },
    { title: 'Observar as requisições no proxy', body: 'No ZAP, abra a aba de histórico (History) e veja cada requisição que o navegador fez ao navegar. Clique em uma delas e compare o que foi enviado (método, endereço, cabeçalhos) com o que voltou (código de status, corpo da resposta).' },
    { title: 'Relacionar com o curso', body: 'Para cada lição do curso de Segurança Web, tente identificar no histórico onde o assunto aparece (formulários, cookies, tokens, API). Aprender a ler o tráfego é a base para entender e corrigir as falhas.' },
    { title: 'Encerrar e limpar', body: 'No terminal que está rodando o Juice Shop, pressione Ctrl+C. Como usamos --rm, o contêiner é removido. Feche o navegador de laboratório, remova o certificado do ZAP e o proxy, se configurou.', code: 'docker ps -a' }
  ],
  troubleshooting: [
    { problem: 'O navegador não abre http://localhost:3000.', fix: 'Confira se o terminal do docker run continua aberto e se o comando tinha o mapeamento 127.0.0.1:3000:3000. Se o Docker roda dentro de uma VM, pode ser necessário encaminhar a porta na própria VM (veja a documentação do Juice Shop) sem abrir para a rede.' },
    { problem: 'A porta 3000 já está em uso.', fix: 'Outro programa usa a porta. Pare esse programa ou troque o primeiro número do mapeamento (por exemplo, 127.0.0.1:3001:3000) e abra a nova porta no navegador.' },
    { problem: 'O ZAP não abre ou reclama do Java.', fix: 'No Windows e no Linux, instale um Java na versão mínima indicada pelo ZAP, a partir de uma fonte oficial e reabra o ZAP. No macOS o Java vem junto com o app.' },
    { problem: 'O navegador mostra aviso de certificado ao usar o proxy.', fix: 'Use o navegador aberto pelo Manual Explore do ZAP ou importe o certificado raiz apenas em um perfil de laboratório. Não aceite o aviso em perfis de uso diário.' },
    { problem: 'O Docker diz que o daemon não está rodando.', fix: 'Abra o Docker Desktop (ou inicie o serviço do Docker no Linux) e aguarde ele ficar pronto. Veja o guia de Docker.' }
  ],
  safety: [
    'Nunca exponha o Juice Shop (ou qualquer aplicação vulnerável) à internet ou a redes compartilhadas. Mantenha o mapeamento 127.0.0.1:3000:3000 e, se possível, use uma máquina virtual isolada.',
    'Nunca ataque sistemas de terceiros. O próprio ZAP avisa que ataques ativos só podem ser feitos contra aplicações para as quais você tem permissão de teste. Mesmo ataques "leves" sem autorização podem causar danos e ser crime.',
    'Use um perfil de navegador separado para o laboratório. Instale o certificado raiz do proxy somente nele e remova-o ao final, pois ele permite ler tráfego HTTPS.',
    'Não reutilize senhas nem coloque dados pessoais reais no laboratório. Use e-mails fictícios (usuario@example.com) e senhas descartáveis.',
    'Use uma máquina virtual com snapshot (cópia de estado) para poder voltar atrás, e apague o contêiner e a imagem quando terminar o estudo (veja o guia de Docker para limpar).'
  ],
  links: [
    { label: 'OWASP Juice Shop: guia oficial de como executar', url: 'https://pwning.owasp-juice.shop/companion-guide/latest/part1/running.html' },
    { label: 'OWASP Juice Shop no GitHub (oficial)', url: 'https://github.com/juice-shop/juice-shop' },
    { label: 'Download oficial do OWASP ZAP', url: 'https://www.zaproxy.org/download/' },
    { label: 'Primeiros passos com o ZAP (documentação oficial)', url: 'https://www.zaproxy.org/getting-started/' }
  ]
}

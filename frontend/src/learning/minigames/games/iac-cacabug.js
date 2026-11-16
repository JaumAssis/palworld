export default {
  title: 'Caça-bug na infraestrutura',
  summary: 'Ache o defeito em trechos de HCL, bash e Python: segredo, acesso aberto, estado no Git e mais.',
  phases: [
    {
      title: 'Senha no arquivo',
      intro: 'Arquivos de infraestrutura vão para o Git e são lidos por muita gente. Segredos como senhas nunca devem aparecer neles: o valor deve vir de uma variável marcada como sensível, preenchida a partir de um cofre.',
      prompt: 'Este recurso (ilustrativo) cria um banco de dados. Clique na linha problemática e escolha a correção.',
      language: 'hcl',
      code: `resource "exemplo_banco" "principal" {
  nome           = "banco-app"
  motor          = "postgres"
  usuario_admin  = "admin"
  senha_admin    = "Senha123Exemplo"
  armazenamento  = 20
}`,
      bugLine: 5,
      options: [
        { text: 'senha_admin = var.senha_admin  # sensível, valor vindo do cofre', correct: true },
        { text: 'senha_admin = "Senha123Exemplo"  # lembrar de trocar depois, antes de ir para produção', correct: false },
        { text: 'senha_admin = base64("Senha123Exemplo")  # codificada para não ficar legível no arquivo', correct: false },
        { text: 'senha_admin = "admin"  # senha igual ao nome do usuário, fácil de lembrar e de trocar', correct: false }
      ],
      hint: 'Quem puder ler o arquivo, ou o histórico dele, passa a conhecer a senha.',
      explanation: 'Uma senha escrita no arquivo vai para o Git e fica no histórico mesmo se for apagada depois. Codificar em base64 não protege nada, pois qualquer pessoa decodifica. O correto é ler o valor de uma variável sensível, alimentada por um cofre de segredos, e trocar a senha caso ela já tenha sido exposta.'
    },
    {
      title: 'Porta de administração aberta',
      intro: 'Uma regra de firewall com origem 0.0.0.0/0 aceita conexões de qualquer endereço da internet. Portas de administração, como a 22 (SSH), devem aceitar só endereços conhecidos e confiáveis.',
      prompt: 'Esta regra (ilustrativa) libera o acesso de administração. Qual linha é o problema e qual a correção?',
      language: 'hcl',
      code: `resource "exemplo_regra_firewall" "admin" {
  grupo     = exemplo_grupo.app.id
  direcao   = "entrada"
  protocolo = "tcp"
  porta     = 22
  origem    = "0.0.0.0/0"
}`,
      bugLine: 6,
      options: [
        { text: 'origem = "0.0.0.0/0"  # com a porta trocada para 2222 para esconder o serviço', correct: false },
        { text: 'origem = "203.0.113.0/24"  # faixa da equipe', correct: true },
        { text: 'origem = "0.0.0.0/1"  # metade dos endereços da internet, em vez de todos', correct: false },
        { text: 'protocolo = "udp"  # troca o protocolo da regra, mantendo a origem aberta', correct: false }
      ],
      hint: 'Quantos endereços da internet precisam administrar o servidor?',
      explanation: 'Com 0.0.0.0/0 qualquer pessoa na internet pode tentar entrar pela porta 22 e testar senhas ou chaves. O correto é restringir a origem a uma faixa conhecida, como a da equipe ou de um servidor de salto. Trocar a porta ou mudar o protocolo não resolve, e 0.0.0.0/1 ainda libera metade da internet.'
    },
    {
      title: 'Criando em dobro',
      intro: 'Um script que cria recursos precisa ser idempotente: rodado duas vezes, não deve duplicar nada. Para isso ele verifica o que já existe antes de criar.',
      prompt: 'Esta função (ilustrativa) deveria garantir que um servidor exista. Ache a linha com o defeito.',
      language: 'python',
      code: `def garantir_servidor(api, nome):
    existentes = [s["nome"] for s in api.listar_servidores()]
    api.criar_servidor(nome=nome, tamanho="pequeno")
    return nome`,
      bugLine: 3,
      options: [
        { text: 'api.criar_servidor(nome=nome + "-novo", tamanho="pequeno")  # nome diferente a cada vez', correct: false },
        { text: 'api.criar_servidor(nome=nome, tamanho="pequeno") if existentes else None  # só se a lista tiver algo', correct: false },
        { text: 'for _ in existentes: api.criar_servidor(nome=nome, tamanho="pequeno")  # uma vez por servidor', correct: false },
        { text: 'if nome not in existentes: api.criar_servidor(nome=nome, tamanho="pequeno")', correct: true }
      ],
      hint: 'A lista de existentes é calculada, mas alguém a usa?',
      explanation: 'A função lista os servidores, mas ignora o resultado e cria sempre, então cada execução gera mais um servidor com o mesmo nome. Criar só quando o nome não está na lista torna a função idempotente: rodar uma vez ou dez dá o mesmo resultado. As outras opções ou duplicam, ou criam só quando já existe algo, ou criam várias vezes.'
    },
    {
      title: 'O estado no repositório',
      intro: 'O arquivo de estado é a memória da ferramenta e pode conter dados sensíveis de recursos. Ele não vai para o Git: deve ficar em um armazenamento remoto de acesso restrito e ser ignorado pelo `.gitignore`.',
      prompt: 'Estes comandos preparam um commit do projeto. Qual linha é problemática?',
      language: 'bash',
      code: `git checkout -b ajusta-rede
git add main.tf variaveis.tf
git add terraform.tfstate
git commit -m "Ajusta a sub-rede de aplicação"
git push origin ajusta-rede`,
      bugLine: 3,
      options: [
        { text: 'git add -f terraform.tfstate  # força a inclusão do arquivo, mesmo que esteja ignorado', correct: false },
        { text: 'Tirar a linha: ignorar o estado no .gitignore e guardá-lo em backend remoto restrito', correct: true },
        { text: 'git add terraform.tfstate  # sem problema, porque o repositório é privado e fechado', correct: false },
        { text: 'git mv terraform.tfstate estado.txt  # renomeia o arquivo antes de adicioná-lo ao commit', correct: false }
      ],
      hint: 'O que mais esse arquivo guarda além da lista de recursos?',
      explanation: 'O estado pode conter valores sensíveis, e mesmo em repositório privado muita gente tem acesso à cópia e ao histórico. Renomear o arquivo não muda o conteúdo. O caminho certo é ignorar o arquivo no `.gitignore` e usar um armazenamento remoto restrito, o que também ajuda a equipe a compartilhar o estado com bloqueio.'
    },
    {
      title: 'Apagar o banco de produção',
      intro: 'Um bloco de ciclo de vida pode proibir que a ferramenta destrua um recurso. Em recursos que guardam dados, como o banco de produção, essa proteção evita que um `destroy` ou uma troca acidental apague tudo.',
      prompt: 'Este banco de produção (ilustrativo) deveria estar protegido contra exclusão. Qual linha está errada?',
      language: 'hcl',
      code: `resource "exemplo_banco" "producao" {
  nome          = "banco-producao"
  motor         = "postgres"
  armazenamento = 100
  lifecycle {
    prevent_destroy = false
  }
}`,
      bugLine: 6,
      options: [
        { text: 'ignore_changes = all  # a ferramenta ignora toda mudança feita no recurso', correct: false },
        { text: 'prevent_destroy = "never"  # valor em texto para deixar a intenção clara', correct: false },
        { text: 'create_before_destroy = true  # cria o novo antes de apagar o antigo', correct: false },
        { text: 'prevent_destroy = true', correct: true }
      ],
      hint: 'O valor atual permite exatamente aquilo que se quer impedir.',
      explanation: 'Com `prevent_destroy = false` o banco pode ser destruído por um plano que o remova. Com `true`, a ferramenta recusa qualquer plano que apague o recurso e obriga uma decisão consciente. Ignorar mudanças não protege contra exclusão, e criar antes de destruir é outra estratégia de troca, não uma proteção.'
    },
    {
      title: 'Chefe: módulo de origem duvidosa',
      intro: 'Um módulo é código de infraestrutura de terceiros que roda com as suas permissões. A origem deve ser confiável, acessada por HTTPS e com uma referência fixa (como uma tag revisada), para que o conteúdo não mude sem que você perceba.',
      prompt: 'Neste projeto (ilustrativo) um dos módulos tem uma origem arriscada. Em qual linha está o problema?',
      language: 'hcl',
      code: `module "rede" {
  source = "git::https://git.example.com/infra/modulo-rede.git?ref=<TAG_REVISADA>"
}
module "banco" {
  source  = "http://arquivos-desconhecidos.example/modulo-banco.zip"
  rede_id = module.rede.id
}`,
      bugLine: 5,
      options: [
        { text: 'source = "https://arquivos-desconhecidos.example/modulo-banco.zip"  # só troca para HTTPS', correct: false },
        { text: 'source = "git::https://git.example.com/infra/modulo-banco.git?ref=<TAG_REVISADA>"', correct: true },
        { text: 'source = "http://arquivos-desconhecidos.example/modulo-banco.zip?ref=main"  # acompanha o ramo', correct: false },
        { text: 'source = "./modulo-banco-baixado-da-internet"  # cópia local de um arquivo baixado', correct: false }
      ],
      hint: 'Pergunte quem controla esse endereço e se o arquivo é o mesmo toda vez.',
      explanation: 'Um zip de uma origem desconhecida, por HTTP sem criptografia, pode ser alterado no caminho ou pelo dono do endereço, e o código rodaria com acesso à sua conta. O correto é usar uma origem confiável da organização, por HTTPS e fixada em uma tag revisada. Trocar só para HTTPS ou copiar o arquivo para uma pasta local não verifica a confiança do conteúdo.'
    }
  ]
};

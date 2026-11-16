export default {
  title: 'Caça-bug na configuração de nuvem',
  summary: 'Ache defeitos de segurança, resiliência e custo em configurações ilustrativas de nuvem.',
  phases: [
    {
      title: 'Bucket aberto ao mundo',
      intro: 'Um bucket de armazenamento de objetos com leitura pública pode ser lido por qualquer pessoa na internet, inclusive por buscadores. Dados de clientes devem ficar privados e ser entregues apenas a quem tem permissão.',
      prompt: 'Este bucket guarda relatórios com dados de clientes. Clique na linha que o expõe e escolha a correção.',
      language: 'json',
      code: `{
  "bucket": "relatorios-clientes-exemplo",
  "acesso": "publico-leitura",
  "versionamento": true,
  "criptografia": "ativada"
}`,
      bugLine: 3,
      options: [
        { text: '"acesso": "todos-os-usuarios-autenticados",', correct: false },
        { text: '"acesso": "publico-escrita",', correct: false },
        { text: '"acesso": "privado",', correct: true },
        { text: '"acesso": "publico-leitura-sem-listagem",', correct: false }
      ],
      hint: 'O problema está em quem pode ler, não na criptografia.',
      explanation: 'Com leitura pública, qualquer pessoa que descubra o endereço baixa os relatórios, e a criptografia em repouso não ajuda, pois o serviço decifra para quem pode ler. A correção é deixar o acesso privado e conceder permissão só a identidades específicas. Abrir para todos os usuários autenticados do provedor ainda alcança contas de estranhos, e permitir escrita pública é pior.'
    },
    {
      title: 'Permissão para tudo',
      intro: 'Uma política de acesso define quem pode fazer quais ações em quais recursos. O princípio do menor privilégio manda conceder só o necessário, pois um curinga como `*` em ações dá controle total se a credencial vazar.',
      prompt: 'A aplicação de pedidos só precisa ler e gravar objetos no seu bucket. Qual linha da política é o problema?',
      language: 'json',
      code: `{
  "efeito": "permitir",
  "identidade": "app-pedidos",
  "acoes": ["*"],
  "recursos": ["bucket-pedidos-exemplo/*"]
}`,
      bugLine: 4,
      options: [
        { text: '"acoes": ["ler-objeto", "gravar-objeto"],', correct: true },
        { text: '"acoes": ["ler-*", "gravar-*", "excluir-*"],', correct: false },
        { text: '"acoes": ["*"], "condicao": "horario-comercial",', correct: false },
        { text: '"acoes": ["administrar-bucket", "ler-objeto"],', correct: false }
      ],
      hint: 'Liste só as ações de que a aplicação realmente precisa.',
      explanation: 'O curinga em ações permite tudo dentro do recurso, como apagar objetos ou mudar permissões. Listar apenas ler e gravar objetos aplica o menor privilégio e limita o estrago se a credencial vazar. Os curingas parciais ainda incluem exclusão, e restringir horário não reduz o que pode ser feito. Administrar o bucket é muito mais do que a aplicação precisa.'
    },
    {
      title: 'Chave de acesso no repositório',
      intro: 'Credenciais escritas em arquivos versionados ficam no histórico do repositório e circulam por todas as cópias. Segredos devem ser injetados no momento da execução, por variável de ambiente ou por um gerenciador de segredos.',
      prompt: 'Este arquivo vai para o repositório da equipe. Clique na linha que expõe um segredo.',
      language: 'yaml',
      code: `# implantacao.yaml (arquivo versionado no repositório)
aplicacao:
  nome: loja-exemplo
  regiao: regiao-sul-1
  chave_acesso: "AKIA-EXEMPLO-FALSA-0000"
  porta: 8080
  replicas: 2`,
      bugLine: 5,
      options: [
        { text: 'chave_acesso: "YWtpYS1leGVtcGxvLWZhbHNhLTAwMDA="', correct: false },
        { text: 'chave_acesso: "AKIA-EXEMPLO-FALSA-0000"  # não compartilhar', correct: false },
        { text: 'chave_acesso: ""', correct: false },
        { text: 'chave_acesso: ${CHAVE_ACESSO}  # injetada na execução', correct: true }
      ],
      hint: 'O valor deve vir de fora do arquivo.',
      explanation: 'A chave escrita no arquivo fica no histórico do repositório mesmo que seja apagada depois, e todo mundo com acesso ao código a vê. O certo é referenciar uma variável preenchida na execução, vinda de um gerenciador de segredos, e revogar e trocar qualquer chave que já tenha vazado. Base64 é só uma codificação reversível, e um comentário não protege nada. A chave aqui é fictícia.'
    },
    {
      title: 'Administrador sem segundo fator',
      intro: 'Contas administrativas têm poder sobre toda a conta de nuvem, então são o alvo preferido de quem rouba senhas. A autenticação em dois fatores (MFA) faz uma senha vazada não bastar para entrar.',
      prompt: 'Esta política de conta administrativa tem um defeito de segurança. Qual linha?',
      language: 'yaml',
      code: `politica_conta_administradora:
  usuarios: [admin-exemplo]
  senha_minima: 14
  autenticacao_em_dois_fatores: desativada
  sessao_maxima_horas: 8
  registrar_acessos: true`,
      bugLine: 4,
      options: [
        { text: 'autenticacao_em_dois_fatores: opcional', correct: false },
        { text: 'autenticacao_em_dois_fatores: obrigatoria', correct: true },
        { text: 'autenticacao_em_dois_fatores: desativada_ate_o_proximo_trimestre', correct: false },
        { text: 'autenticacao_em_dois_fatores: obrigatoria_so_para_visitantes', correct: false }
      ],
      hint: 'A senha forte não basta se for roubada.',
      explanation: 'Sem o segundo fator, quem obtiver a senha por vazamento ou golpe controla a conta inteira. Para administradores o MFA deve ser obrigatório, e não opcional, pois o que é opcional costuma ficar desligado. Adiar para o futuro ou aplicar só a visitantes deixa a conta mais poderosa justamente sem proteção.'
    },
    {
      title: 'Backup que cai junto',
      intro: 'Um backup só protege se sobreviver ao que destrói o original. Guardar a cópia no mesmo local do banco significa que uma falha da zona ou da região leva os dois embora. Para desastres de grande escala, a cópia deve ficar em outra região.',
      prompt: 'O backup precisa sobreviver à perda de toda a região do banco. Qual linha tem o defeito?',
      language: 'yaml',
      code: `banco_producao:
  local: regiao-sul-1/zona-a
  criptografia: ativada
backup:
  frequencia: diaria
  retencao_dias: 30
  local: regiao-sul-1/zona-a
  testar_restauracao: mensal`,
      bugLine: 7,
      options: [
        { text: 'local: regiao-sul-1/zona-a  # em outro disco', correct: false },
        { text: 'local: regiao-sul-1/zona-b', correct: false },
        { text: 'local: regiao-sul-1/zona-a/copia-extra', correct: false },
        { text: 'local: regiao-leste-1/zona-a', correct: true }
      ],
      hint: 'A cópia precisa estar fora do alcance da falha da região.',
      explanation: 'Com o backup no mesmo local do banco, a perda da zona ou da região destrói os dois. Outro disco, ou uma pasta diferente, no mesmo local não muda isso. Outra zona da mesma região protege de falhas de zona, mas não da perda da região inteira, que é o que o enunciado exige. Copiar para outra região resolve, e o teste mensal de restauração confirma que a cópia funciona.'
    },
    {
      title: 'Sem alerta de custo',
      intro: 'Na nuvem, o gasto cresce com o uso, e um erro de configuração ou um recurso esquecido pode gerar uma fatura enorme. Na prática de FinOps, cada ambiente tem orçamento e alertas em percentuais do limite, para avisar antes do estouro.',
      prompt: 'Este projeto tem orçamento, mas ninguém seria avisado antes de estourá-lo. Qual linha tem o defeito?',
      language: 'yaml',
      code: `projeto: analise-dados-exemplo
ambiente: desenvolvimento
orcamento_mensal: 500   # unidades fictícias
alertas_de_custo: []
notificar: equipe-financeira@example.com
etiquetas:
  centro_de_custo: cc-0000`,
      bugLine: 4,
      options: [
        { text: 'alertas_de_custo: [150, 175, 200]', correct: false },
        { text: 'orcamento_mensal: 5000', correct: false },
        { text: 'alertas_de_custo: [50, 80, 100]', correct: true },
        { text: 'ambiente: producao', correct: false }
      ],
      hint: 'Um alerta só ajuda se disparar antes do limite.',
      explanation: 'Uma lista vazia significa que nenhum alerta será disparado, e o orçamento vira apenas um número. Alertas em 50%, 80% e 100% do limite dão tempo de agir antes do estouro. Alertas em 150% e 200% só avisam depois de o dinheiro já ter sido gasto. Aumentar o orçamento ou trocar o ambiente não cria aviso algum.'
    }
  ]
};

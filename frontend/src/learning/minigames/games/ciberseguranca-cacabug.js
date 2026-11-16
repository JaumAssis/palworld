export default {
  title: 'Caça-bug de configuração',
  summary: 'Ache a regra ou configuração defensiva errada e escolha o ajuste que fecha a brecha.',
  phases: [
    {
      title: 'Regra de firewall aberta demais',
      intro: 'Um firewall seguro segue o princípio de negar por padrão e permitir só o necessário. Uma regra que libera qualquer origem para qualquer destino e porta anula todas as outras proteções.',
      prompt: 'Clique na regra que deixa a rede aberta demais e escolha a correção.',
      language: 'texto',
      code: `regra 1: permitir tcp de 192.0.2.10 para 198.51.100.5 porta 443
regra 2: permitir tcp de 10.0.0.0/24 para 198.51.100.5 porta 22
regra 3: permitir qualquer origem para qualquer destino, qualquer porta
regra 4: negar todo o restante e registrar a tentativa`,
      bugLine: 3,
      options: [
        { text: 'Mover a regra 3 para o início da lista, antes das regras 1 e 2, para dar prioridade', correct: false },
        { text: 'Trocar a regra 3 por permitir qualquer origem apenas na porta 8080, mantendo o restante', correct: false },
        { text: 'Remover a regra 3 e deixar a regra 4 negar tudo o que não foi liberado', correct: true },
        { text: 'Trocar a regra 4 por permitir todo o restante do tráfego, sem registrar nada', correct: false },
      ],
      hint: 'Uma regra "qualquer para qualquer" faz a última regra nunca ter efeito.',
      explanation: 'Com a regra 3, todo tráfego é permitido e a regra de negar nunca é alcançada. A correção é remover essa regra e manter a negação padrão, liberando só o que é necessário. Mudar a ordem ou abrir outra porta a qualquer origem apenas troca um problema por outro.',
    },
    {
      title: 'Senha padrão mantida',
      intro: 'Equipamentos como roteadores e câmeras saem de fábrica com credenciais padrão conhecidas por todos. Mantê-las é um dos erros de configuração mais comuns e fáceis de evitar.',
      prompt: 'Clique na configuração que mantém uma credencial insegura e escolha a correção.',
      language: 'texto',
      code: `equipamento: roteador-exemplo
usuario_admin: admin
senha_admin: admin
senha_wifi: <SEGREDO-LONGO>
painel_remoto: desativado`,
      bugLine: 3,
      options: [
        { text: 'senha_admin: admin123 (a senha padrão seguida de alguns números no fim)', correct: false },
        { text: 'senha_admin: <SEGREDO-LONGO-E-UNICO>, guardada em um gerenciador de senhas', correct: true },
        { text: 'senha_admin: Admin (a mesma senha padrão com letra maiúscula)', correct: false },
        { text: 'senha_admin: 12345678 (trocada de admin para uma sequência numérica fácil de lembrar)', correct: false },
      ],
      hint: 'Variações previsíveis da senha padrão continuam fáceis de adivinhar.',
      explanation: 'Pequenas mudanças como acrescentar números ou trocar a caixa continuam previsíveis. A correção é uma senha longa e única, guardada em um gerenciador de senhas. Se possível, também se muda o usuário padrão e mantém-se o painel remoto desativado, como já está.',
    },
    {
      title: 'Porta administrativa exposta',
      intro: 'Portas de administração remota, como o SSH, não devem ficar abertas para a internet inteira. O ideal é limitar a origem a uma rede de confiança, como a rede interna ou uma VPN.',
      prompt: 'Clique no comando que expõe a administração a todos e escolha a correção.',
      language: 'bash',
      code: `sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp
sudo ufw enable`,
      bugLine: 4,
      options: [
        { text: 'sudo ufw allow 2222/tcp  # muda a porta do SSH para outro número', correct: false },
        { text: 'sudo ufw allow from 10.0.0.0/24 to any port 22 proto tcp', correct: true },
        { text: 'sudo ufw allow 22/udp', correct: false },
        { text: 'sudo ufw default allow incoming', correct: false },
      ],
      hint: 'Pergunte de onde a administração remota realmente precisa ser acessada.',
      explanation: 'Do jeito que está, qualquer endereço da internet pode tentar se conectar à porta 22. Limitar a origem à rede interna reduz muito a superfície de ataque. Mudar a porta ou o protocolo não restringe quem pode chegar, e liberar toda entrada desfaz a regra de negar por padrão.',
    },
    {
      title: 'Registro de eventos desligado',
      intro: 'Sem logs não há como descobrir o que aconteceu num incidente. Registrar logins e acessos negados é a base da detecção e da investigação.',
      prompt: 'Clique na linha da configuração de auditoria que prejudica a detecção e escolha a correção.',
      language: 'yaml',
      code: `servidor:
  nome: app-exemplo
  auditoria:
    registrar_logins: false
    registrar_acessos_negados: true
    retencao_dias: 90
    enviar_para_siem: true`,
      bugLine: 4,
      options: [
        { text: 'registrar_acessos_negados: false', correct: false },
        { text: 'retencao_dias: 1', correct: false },
        { text: 'registrar_logins: true', correct: true },
        { text: 'enviar_para_siem: false', correct: false },
      ],
      hint: 'Procure o registro que está desligado enquanto os outros estão ativos.',
      explanation: 'Não registrar logins impede ver quem entrou, quando e de onde, o que é central para detectar contas comprometidas. Desligar mais registros, reduzir a retenção ou deixar de enviar ao SIEM só aumentaria a cegueira. A correção é ativar o registro de logins.',
    },
    {
      title: 'Backup sem teste de restauração',
      intro: 'Um backup só tem valor se puder ser restaurado. A regra 3-2-1 prevê três cópias, em duas mídias, com uma fora do local, mas ainda é preciso testar a restauração de tempos em tempos.',
      prompt: 'Clique na linha que revela o ponto fraco da rotina de backup e escolha a correção.',
      language: 'texto',
      code: `backup diário: cópia dos dados para um disco externo no escritório
backup semanal: cópia para armazenamento em nuvem
cópia offline: disco guardado em cofre, desconectado da rede
teste de restauração: nunca realizado
retenção: 30 dias`,
      bugLine: 4,
      options: [
        { text: 'Aumentar a retenção para 365 dias e manter as demais rotinas iguais', correct: false },
        { text: 'Marcar o teste como "realizado" na documentação, sem executá-lo de fato', correct: false },
        { text: 'Fazer o backup diário duas vezes por dia e guardar mais cópias', correct: false },
        { text: 'Agendar restaurações de teste periódicas e registrar o resultado', correct: true },
      ],
      hint: 'Ter as cópias é diferente de ter certeza de que elas funcionam.',
      explanation: 'Mais cópias, mais frequência ou mais retenção não provam que a restauração funciona; uma cópia corrompida ou incompleta só aparece no momento de uso. Testar periodicamente e registrar o resultado transforma o backup em uma garantia real.',
    },
    {
      title: 'Chefe: política de acesso',
      intro: 'Uma política de acesso combina vários controles. A força do conjunto depende de cada parte: uma senha mínima curta enfraquece a política mesmo com os outros controles ativos.',
      prompt: 'Clique na linha da política que enfraquece a proteção das contas e escolha a correção.',
      language: 'yaml',
      code: `politica_acesso:
  mfa_obrigatorio: true
  senha_minima: 4
  bloqueio_apos_falhas: 5
  sessao_expira_minutos: 30
  conta_admin_compartilhada: false`,
      bugLine: 3,
      options: [
        { text: 'senha_minima: 4, exigindo ao menos um símbolo', correct: false },
        { text: 'senha_minima: 4, com troca obrigatória a cada 30 dias', correct: false },
        { text: 'senha_minima: 12', correct: true },
        { text: 'mfa_obrigatorio: false', correct: false },
      ],
      hint: 'Todo o resto da política está razoável: olhe o valor que torna as senhas fáceis de adivinhar.',
      explanation: 'Senhas curtas são fáceis de adivinhar, mesmo com bloqueio e MFA como camadas adicionais. O comprimento é o fator que mais aumenta a dificuldade. Exigir um símbolo ou trocar a senha com frequência não compensa um mínimo de apenas 4 caracteres, e desligar o MFA enfraqueceria ainda mais a política.',
    },
  ],
}

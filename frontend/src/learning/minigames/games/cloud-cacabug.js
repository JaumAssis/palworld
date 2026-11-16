export default {
  title: 'Caça-bug na arquitetura',
  summary: 'Ache o defeito em YAML e Python: health check, TTL, retentativas, sessão, réplica e limite de taxa.',
  phases: [
    {
      title: 'Health check na porta errada',
      intro: 'O balanceador usa a verificação de saúde para decidir quais servidores recebem pedidos. Ela precisa testar a mesma porta em que a aplicação realmente escuta, senão ele acha que todos os servidores estão doentes.',
      prompt: 'Esta configuração (ilustrativa) de balanceador faz todos os servidores serem marcados como não saudáveis. Qual linha está errada?',
      language: 'yaml',
      code: `balanceador:
  porta_escuta: 443
  destino:
    protocolo: HTTP
    porta: 8080
  verificacao_saude:
    protocolo: HTTP
    porta: 80
    caminho: /saude
    intervalo_segundos: 10`,
      bugLine: 8,
      options: [
        { text: 'protocolo: HTTPS na verificação de saúde', correct: false },
        { text: 'porta: 8080', correct: true },
        { text: 'caminho: /', correct: false },
        { text: 'intervalo_segundos: 1', correct: false }
      ],
      hint: 'Compare a porta do destino com a porta da verificação.',
      explanation: 'A aplicação atende na porta 8080, mas a verificação testa a 80, onde nada escuta. Todos os servidores falham no teste e o balanceador deixa de enviar pedidos a eles, mesmo estando saudáveis. A verificação deve usar a mesma porta do destino. Mudar protocolo, caminho ou intervalo não resolve a porta errada.'
    },
    {
      title: 'Retentativa sem recuo',
      intro: 'Repetir uma chamada que falhou ajuda em falhas passageiras, mas repetir sem pausa pode sobrecarregar um serviço já com problemas. O recuo exponencial espera cada vez mais entre as tentativas (por exemplo 0,5 s, 1 s, 2 s).',
      prompt: 'Esta função repete uma chamada que expirou. Qual linha prejudica o serviço chamado?',
      language: 'python',
      code: `import time
def chamar_com_retentativa(chamada, tentativas=5):
    for tentativa in range(tentativas):
        try:
            return chamada()
        except TimeoutError:
            time.sleep(0)
    raise TimeoutError("esgotou as tentativas")`,
      bugLine: 7,
      options: [
        { text: 'time.sleep(0.5 * 2 ** tentativa)', correct: true },
        { text: 'time.sleep(0)  # e aumentar tentativas para 50', correct: false },
        { text: 'time.sleep(0.5)  # sempre a mesma espera, para todas as tentativas', correct: false },
        { text: 'continue  # tentar imediatamente de novo', correct: false }
      ],
      hint: 'O tempo entre as tentativas deveria crescer a cada falha.',
      explanation: 'Com `sleep(0)`, as cinco tentativas ocorrem quase ao mesmo tempo e, com muitos clientes fazendo o mesmo, um serviço em dificuldade recebe uma enxurrada que impede sua recuperação. O recuo exponencial dá tempo para ele se recuperar. Em sistemas reais costuma-se somar um pouco de aleatoriedade (jitter) para os clientes não tentarem todos juntos.'
    },
    {
      title: 'TTL gigante no failover',
      intro: 'O TTL (time to live) de um registro DNS diz por quanto tempo os resolvedores podem guardá-lo em cache. Em um failover, que troca o endereço quando o principal falha, um TTL longo faz os clientes continuarem usando o endereço antigo.',
      prompt: 'Este registro (ilustrativo) deveria permitir que o failover valesse em poucos minutos. Qual linha é o problema?',
      language: 'yaml',
      code: `registro:
  nome: app.example.com
  tipo: A
  ttl_segundos: 86400
  verificacao_saude: ativada
  failover:
    primario: 192.0.2.10
    secundario: 198.51.100.20`,
      bugLine: 4,
      options: [
        { text: 'ttl_segundos: 604800', correct: false },
        { text: 'verificacao_saude: desativada', correct: false },
        { text: 'ttl_segundos: 60', correct: true },
        { text: 'tipo: CNAME', correct: false }
      ],
      hint: 'Quanto tempo os clientes poderiam continuar usando o endereço antigo?',
      explanation: 'Com TTL de 86400 segundos (um dia), resolvedores podem continuar entregando o endereço do servidor que caiu por até 24 horas, e o failover não vale na prática. Um TTL curto, como 60 segundos, faz a troca chegar rápido aos clientes, ao custo de mais consultas ao DNS. Aumentar o TTL piora, e desativar a verificação impediria o failover.'
    },
    {
      title: 'Sessão na memória da instância',
      intro: 'Atrás de um balanceador, cada pedido pode cair em uma instância diferente. Se a sessão de login fica na memória de uma instância, as outras não a conhecem e o usuário parece deslogado. A sessão deve ficar em um armazenamento compartilhado.',
      prompt: 'Este trecho guarda sessões de login de uma aplicação com várias instâncias. Qual linha causa o problema e qual mudança nela resolve?',
      language: 'python',
      code: `sessoes = {}
def entrar(usuario_id, token):
    sessoes[token] = {"usuario": usuario_id}
def usuario_logado(token):
    return sessoes.get(token)`,
      bugLine: 1,
      options: [
        { text: 'Manter `{}` e configurar o balanceador com round robin', correct: false },
        { text: 'Trocar `{}` por um cache compartilhado, com expiração', correct: true },
        { text: 'Manter `{}` e reiniciar a instância todos os dias para limpá-la', correct: false },
        { text: 'Trocar `{}` por `dict()`', correct: false }
      ],
      hint: 'O que acontece com a sessão quando o próximo pedido cai em outra instância?',
      explanation: 'O dicionário vive na memória de uma única instância. Se o login foi feito na instância A e o próximo pedido cai na B, ela não acha a sessão. Guardar a sessão em um cache compartilhado, com expiração, torna as instâncias sem estado e intercambiáveis (as funções abaixo passariam a usar a interface desse cache, mas o defeito está em onde os dados vivem, na primeira linha). Mudar o algoritmo do balanceador, reiniciar a instância ou trocar `{}` por `dict()` não resolve.'
    },
    {
      title: 'Escrevendo na réplica de leitura',
      intro: 'Um banco gerenciado costuma ter um primário, que aceita leituras e escritas, e réplicas de leitura, que só copiam o primário e atendem consultas. Escritas precisam ir ao primário, e as réplicas servem para aliviar as leituras.',
      prompt: 'Este código (ilustrativo) falha ao salvar pedidos. Qual linha usa a conexão errada?',
      language: 'python',
      code: `leitura = conectar("replica-leitura.interno.example")
escrita = conectar("primario.interno.example")
def listar_pedidos():
    return leitura.executar("SELECT id, total FROM pedidos")
def salvar_pedido(total):
    leitura.executar("INSERT INTO pedidos (total) VALUES (%s)", (total,))`,
      bugLine: 6,
      options: [
        { text: 'leitura.executar("INSERT INTO pedidos (total) VALUES (%s)", (total,)) com retentativa', correct: false },
        { text: 'escrita.executar("INSERT INTO pedidos (total) VALUES (%s)", (total,))', correct: true },
        { text: 'leitura.executar("INSERT INTO pedidos (total) VALUES (%s)", (total,)) após reconectar', correct: false },
        { text: 'escrita.executar("SELECT id, total FROM pedidos")', correct: false }
      ],
      hint: 'Qual das duas conexões aceita gravar dados?',
      explanation: 'A réplica de leitura só recebe cópias do primário e normalmente recusa escritas. Gravar nela falha, ou, em uma configuração que permitisse, geraria dados que o primário não conhece. O INSERT deve usar a conexão do primário. Retentar ou reconectar na réplica não muda o fato de ela não aceitar gravações.'
    },
    {
      title: 'Chefe: login sem limite de taxa',
      intro: 'Um limite de taxa restringe quantas requisições um cliente pode fazer por minuto. Rotas sensíveis, como o login, precisam de limites baixos para dificultar tentativas repetidas de adivinhar senhas e proteger o serviço contra sobrecarga.',
      prompt: 'Esta configuração (ilustrativa) de gateway deixa uma rota sensível desprotegida. Em qual linha está o problema?',
      language: 'yaml',
      code: `gateway:
  rotas:
    - caminho: /api/pedidos
      limite_requisicoes_por_minuto: 600
    - caminho: /api/login
      limite_requisicoes_por_minuto: ilimitado
    - caminho: /api/relatorios
      limite_requisicoes_por_minuto: 60`,
      bugLine: 6,
      options: [
        { text: 'limite_requisicoes_por_minuto: 100000', correct: false },
        { text: 'limite_requisicoes_por_minuto: 600', correct: false },
        { text: 'limite_requisicoes_por_minuto: 0', correct: false },
        { text: 'limite_requisicoes_por_minuto: 10', correct: true }
      ],
      hint: 'Quantas tentativas de login um usuário legítimo faz por minuto?',
      explanation: 'Sem limite, alguém (ou um programa) pode testar milhares de senhas por minuto contra o login e também sobrecarregar o serviço. Um valor baixo atende o uso legítimo e inviabiliza a tentativa em massa. Um limite enorme equivale a não ter limite, e 600 é alto demais para uma rota sensível. Em muitos sistemas 0 significa bloquear tudo ou desativar o limite, o que não resolve.'
    }
  ]
};

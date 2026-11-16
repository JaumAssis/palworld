export default {
  title: 'Caça-bug distribuído',
  summary: 'Ache defeitos clássicos de sistemas distribuídos em trechos de Python: reenvio, tempo limite, quórum e lock.',
  phases: [
    {
      title: 'Reenvio que cobra duas vezes',
      intro: 'Reenviar um pedido depois de um tempo limite é normal, mas o servidor pode já ter executado a primeira tentativa e só a resposta se perdeu. Para o reenvio ser seguro, a operação precisa ser idempotente: o mesmo identificador de operação deve acompanhar todas as tentativas.',
      prompt: 'O cliente gera uma chave de idempotência, mas o débito ainda pode ser feito duas vezes. Clique na linha com o defeito e escolha a correção.',
      language: 'python',
      code: `import uuid

def pagar(rpc, conta, valor):
    chave = str(uuid.uuid4())  # identifica esta operação de pagamento
    for tentativa in range(3):
        try:
            return rpc.debitar(conta, valor)
        except TimeoutError:
            continue
    raise RuntimeError("pagamento sem confirmação")`,
      bugLine: 7,
      options: [
        { text: 'return rpc.debitar(conta, valor, str(uuid.uuid4()))', correct: false },
        { text: 'return rpc.debitar(conta, valor, chave)', correct: true },
        { text: 'return rpc.debitar(conta, valor, tentativa)', correct: false },
        { text: 'return rpc.debitar(conta, valor) or rpc.debitar(conta, valor)', correct: false }
      ],
      hint: 'A chave existe, mas a chamada não a usa.',
      explanation: 'A chave foi criada e nunca enviada, então o servidor não tem como reconhecer o reenvio e debita de novo. Passar a mesma chave em todas as tentativas permite que ele devolva o resultado já guardado. Gerar uma chave nova a cada tentativa, ou usar o número da tentativa, recria o problema, pois o servidor veria pedidos diferentes. Executei uma simulação: sem a chave o saldo caiu duas vezes, com a chave caiu uma só.'
    },
    {
      title: 'Espera infinita',
      intro: 'Uma chamada de rede sem tempo limite pode ficar bloqueada para sempre se o outro lado travar ou a resposta se perder. Todo acesso remoto precisa de um timeout, pois o silêncio não distingue falha de lentidão.',
      prompt: 'Este cliente pode ficar travado indefinidamente quando o servidor não responde. Qual linha tem o defeito?',
      language: 'python',
      code: `import socket

def consultar(host, porta, pedido):
    conexao = socket.create_connection((host, porta))
    conexao.sendall(pedido)
    resposta = conexao.recv(4096)
    conexao.close()
    return resposta`,
      bugLine: 4,
      options: [
        { text: 'conexao = socket.create_connection((host, porta), timeout=2)', correct: true },
        { text: 'conexao = socket.create_connection((host, porta), timeout=None)', correct: false },
        { text: 'conexao = socket.create_connection((host, porta), timeout=0)', correct: false },
        { text: 'conexao = socket.create_connection((host, porta)) or None', correct: false }
      ],
      hint: 'O timeout do socket vale para a conexão e para as leituras seguintes.',
      explanation: 'Sem timeout, `recv` espera para sempre por um servidor que aceitou a conexão e nunca respondeu. Passar `timeout=2` define o limite no socket, e o `recv` passa a lançar uma exceção de tempo esgotado. Testei com um servidor que aceita e não responde: sem timeout a chamada continuou bloqueada, e com timeout ela falhou como esperado. `timeout=None` é o comportamento sem limite e `timeout=0` deixa o socket sem bloqueio, o que quebra a leitura.'
    },
    {
      title: 'Cronômetro com o relógio errado',
      intro: 'O relógio de parede (`time.time`) pode saltar para frente ou para trás por ajustes de NTP, e ainda difere entre máquinas. Para medir duração ou prazo se usa o relógio monotônico (`time.monotonic`), que só avança e tem origem arbitrária.',
      prompt: 'Este laço deveria esperar até 5 segundos, mas estoura o prazo na hora. Clique na linha com o defeito.',
      language: 'python',
      code: `import time

def aguardar(pronto, limite=5.0):
    inicio = time.monotonic()
    while not pronto():
        if time.time() - inicio > limite:
            raise TimeoutError("estourou o prazo")
        time.sleep(0.1)
    return True`,
      bugLine: 6,
      options: [
        { text: 'if time.time() - inicio > limite * 2:', correct: false },
        { text: 'if time.process_time() - inicio > limite:', correct: false },
        { text: 'if time.monotonic() - inicio > limite:', correct: true },
        { text: 'if abs(time.time() - inicio) > limite:', correct: false }
      ],
      hint: 'O início e o fim da medição precisam vir do mesmo relógio.',
      explanation: 'O início foi medido com `time.monotonic`, cuja origem é arbitrária, e comparado com `time.time`, que conta desde 1970. A diferença é enorme e o prazo estoura de imediato. Rodei os dois casos: com o defeito deu timeout sem esperar, e com `time.monotonic` o laço esperou o `pronto()` ficar verdadeiro. Misturar relógios é um erro clássico, e `process_time` mede tempo de CPU, não tempo decorrido, então também não serve.'
    },
    {
      title: 'Quórum sem interseção',
      intro: 'Em replicação por quórum, com N réplicas, W confirmam a escrita e R respondem à leitura. Se W + R > N, todo quórum de leitura intersecta o último quórum de escrita e enxerga o dado novo. Uma maioria simples é W = N // 2 + 1.',
      prompt: 'Para alguns valores de N, uma leitura pode perder a última escrita. Clique na linha com o defeito.',
      language: 'python',
      code: `def configurar_quorum(n):
    """Retorna (w, r) para n réplicas."""
    w = n // 2
    r = n // 2 + 1
    assert w <= n and r <= n
    return w, r

# n = 5 -> w = 2, r = 3`,
      bugLine: 3,
      options: [
        { text: 'w = n // 2 + 1', correct: true },
        { text: 'w = max(1, n // 2 - 1)', correct: false },
        { text: 'w = 1', correct: false },
        { text: 'w = n // 3', correct: false }
      ],
      hint: 'Some w e r para n = 5 e compare com n.',
      explanation: 'Com n = 5, w = 2 e r = 3 somam 5, que não é maior que n, então uma leitura pode consultar só réplicas que não receberam a escrita. Calculei de n = 1 a 11: com o código original isso falha em todos os n ímpares. Com `w = n // 2 + 1` a soma sempre passa de n. As outras opções diminuem ainda mais w e pioram a situação.'
    },
    {
      title: 'Sucesso antes da hora',
      intro: 'Uma escrita replicada só é durável quando o número exigido de réplicas (W) confirmou. Responder sucesso sem contar as confirmações promete uma durabilidade que o sistema não tem.',
      prompt: 'A função diz que a escrita deu certo mesmo quando quase nenhuma réplica a gravou. Qual linha está errada?',
      language: 'python',
      code: `def escrever(valor, replicas, w):
    confirmacoes = 0
    for replica in replicas:
        if replica.gravar(valor):
            confirmacoes += 1
    return True`,
      bugLine: 6,
      options: [
        { text: 'return confirmacoes > 0', correct: false },
        { text: 'return len(replicas) >= w', correct: false },
        { text: 'return confirmacoes == len(replicas)', correct: false },
        { text: 'return confirmacoes >= w', correct: true }
      ],
      hint: 'A contagem é feita, mas ninguém a usa.',
      explanation: 'A contagem de confirmações é calculada e descartada, e a função devolve sempre sucesso. O retorno correto compara com W. Com três réplicas, W = 2 e só uma gravando, o código com defeito devolveu True e o corrigido devolveu False (testei). Exigir uma só confirmação não garante o quórum, e exigir todas torna a escrita indisponível se uma réplica falhar. Contar o número de réplicas ignora o que de fato foi gravado.'
    },
    {
      title: 'Lock que nunca expira',
      intro: 'Um lock distribuído pode ficar preso para sempre se o processo que o segurava morrer antes de liberá-lo. Por isso o lock deve ter validade (TTL), e a liberação só deve apagar o lock do próprio dono.',
      prompt: 'Se o processo cair no meio do trabalho, ninguém mais consegue entrar nessa seção crítica. Qual linha tem o defeito?',
      language: 'python',
      code: `def com_lock(store, chave, dono, trabalho):
    if not store.set_if_absent(chave, dono):
        return False
    try:
        trabalho()
    finally:
        store.delete_if_owner(chave, dono)
    return True`,
      bugLine: 2,
      options: [
        { text: 'if store.get(chave) is not None:', correct: false },
        { text: 'if not store.set_if_absent(chave, dono, ttl=30):', correct: true },
        { text: 'if not store.set(chave, dono):', correct: false },
        { text: 'if not store.set_if_absent(chave, dono, ttl=0):  # sem validade', correct: false }
      ],
      hint: 'O `finally` não roda se o processo for morto de repente.',
      explanation: 'O `finally` cobre exceções, mas não a morte do processo ou da máquina, e então o lock fica gravado para sempre. Definir um TTL faz o lock expirar sozinho, e o `set_if_absent` continua atômico. Trocar por `get` seguido de `set` abre uma janela de corrida, e `set` simples sobrescreve o lock de outro. Um TTL zero não dá validade nenhuma. O TTL tem seu preço: o trabalho pode passar do prazo, e os fencing tokens tratam disso.'
    }
  ]
};

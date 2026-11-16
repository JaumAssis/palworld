export default {
  title: 'Caça-bug em dados',
  summary: 'Ache defeitos em SQL e Python de dados: contagem com nulos, HAVING, JOIN duplicado, médias, memória e logs.',
  phases: [
    {
      title: 'Contagem com nulos',
      intro: '`COUNT(*)` conta todas as linhas, inclusive as que têm campos nulos. `COUNT(coluna)` conta apenas as linhas em que aquela coluna não é nula. A escolha muda o resultado quando há dados faltando.',
      prompt: 'O script quer contar quantos clientes têm e-mail, mas o número sai alto demais. Qual linha está errada?',
      language: 'python',
      code: `import sqlite3
con = sqlite3.connect('clientes.db')
cur = con.execute('SELECT COUNT(*) FROM clientes')
com_email = cur.fetchone()[0]
print('Clientes com e-mail cadastrado:', com_email)`,
      bugLine: 3,
      options: [
        { text: "SELECT COUNT(*) AS com_email FROM clientes", correct: false },
        { text: "SELECT COUNT(email) FROM clientes", correct: true },
        { text: "SELECT COUNT(DISTINCT id) FROM clientes", correct: false },
        { text: "SELECT SUM(email) FROM clientes WHERE id > 0", correct: false },
      ],
      hint: 'Uma das formas de contar ignora valores nulos; as outras contam linhas.',
      explanation: '`COUNT(email)` só conta linhas com e-mail preenchido. `COUNT(*)`, `COUNT(1)` e `COUNT(id)` contam todos os clientes, tendo ou não e-mail. `SUM` não faz sentido sobre texto.',
    },
    {
      title: 'Filtro de agregação sem HAVING',
      intro: '`WHERE` filtra linhas antes de agrupar, então não pode usar funções de agregação como `COUNT`. Para filtrar grupos depois de agregados, usa-se `HAVING`, que vem depois do `GROUP BY`.',
      prompt: 'A consulta quer clientes com mais de um pedido, mas dá erro. Qual linha está errada?',
      language: 'sql',
      code: `SELECT cliente_id, COUNT(*) AS qtd_pedidos
FROM pedidos
WHERE COUNT(*) > 1
GROUP BY cliente_id
ORDER BY qtd_pedidos DESC;`,
      bugLine: 3,
      options: [
        { text: "Trocar WHERE por AND e manter COUNT(*) > 1 no mesmo lugar", correct: false },
        { text: "Usar WHERE qtd_pedidos > 1, filtrando pelo alias da contagem", correct: false },
        { text: "Trocar o WHERE por HAVING COUNT(*) > 1, após o GROUP BY", correct: true },
        { text: "Trocar COUNT(*) por COUNT(cliente_id) na condição do WHERE", correct: false },
      ],
      hint: 'A condição depende de um valor que só existe depois de agrupar.',
      explanation: 'O `WHERE` roda antes do agrupamento, quando a contagem ainda não existe, e por isso o banco rejeita a consulta. O `HAVING` filtra os grupos já agregados. Trocar a coluna ou usar o alias no `WHERE` não resolve.',
    },
    {
      title: 'JOIN que duplica linhas',
      intro: 'Um JOIN com uma tabela filha repete a linha pai uma vez para cada filho. Se você soma uma coluna da tabela pai depois do JOIN, o valor é contado várias vezes.',
      prompt: 'O faturamento dos pedidos com caneta sai acima do real. Qual linha causa a duplicação?',
      language: 'sql',
      code: `SELECT
  SUM(p.total) AS total_pedidos_com_caneta
FROM pedidos p
JOIN itens i ON i.pedido_id = p.id AND i.produto = 'caneta';`,
      bugLine: 4,
      options: [
        { text: "LEFT JOIN itens i ON i.pedido_id = p.id AND i.produto = 'caneta' AND i.pedido_id > 0;", correct: false },
        { text: "WHERE EXISTS (SELECT 1 FROM itens i WHERE i.pedido_id = p.id AND i.produto = 'caneta');", correct: true },
        { text: "JOIN itens i ON i.pedido_id = p.id AND i.produto = 'caneta' AND p.total > 0 AND p.total IS NOT NULL;", correct: false },
        { text: "JOIN itens i ON i.pedido_id = p.id AND i.produto LIKE 'caneta%';", correct: false },
      ],
      hint: 'Um pedido com duas canetas aparece em quantas linhas depois do JOIN?',
      explanation: 'Um pedido com várias linhas de caneta aparece várias vezes após o JOIN, e seu total é somado em cada uma. O filtro com `EXISTS` apenas seleciona os pedidos, sem repeti-los, e substitui a linha do JOIN. `LEFT JOIN` também duplica (e ainda traz pedidos sem caneta), e os filtros extras no JOIN não impedem a repetição.',
    },
    {
      title: 'Média de médias',
      intro: 'A média das médias só é igual à média geral quando os grupos têm o mesmo tamanho. Se os grupos têm quantidades diferentes, cada média precisa de um peso. O jeito simples é somar tudo e dividir pela contagem total.',
      prompt: 'O ticket médio geral não bate com o real. Qual linha está errada?',
      language: 'python',
      code: `vendas_loja_a = [10, 20, 30, 40, 50, 60]
vendas_loja_b = [100]
media_a = sum(vendas_loja_a) / len(vendas_loja_a)
media_b = sum(vendas_loja_b) / len(vendas_loja_b)
media_geral = (media_a + media_b) / 2
print(f'Ticket médio geral: {media_geral:.2f}')`,
      bugLine: 5,
      options: [
        { text: "media_geral = (media_a + media_b + max(vendas_loja_a + vendas_loja_b)) / 3 + 1", correct: false },
        { text: "media_geral = (media_a + media_b) * len(vendas_loja_b + vendas_loja_a) / 7", correct: false },
        { text: "media_geral = sum(vendas_loja_a + vendas_loja_b) / len(vendas_loja_a + vendas_loja_b)", correct: true },
        { text: "media_geral = (media_a * len(vendas_loja_b) + media_b * len(vendas_loja_a)) / 7 + 1", correct: false },
      ],
      hint: 'A loja B tem uma venda só; ela deveria pesar o mesmo que a média da loja A?',
      explanation: 'A média das médias dá o mesmo peso a uma loja com seis vendas e a outra com uma. Somando todos os valores e dividindo pelo total de vendas, cada venda pesa igual. Com estes dados, o resultado certo é cerca de 44,29 e não 67,50.',
    },
    {
      title: 'Arquivo grande lido de uma vez',
      intro: 'Em Big Data os arquivos podem ser maiores que a memória. Ler tudo com `read()` carrega o arquivo inteiro na RAM. O correto é processar em fluxo, linha a linha, acumulando o resultado conforme lê.',
      prompt: 'Este script falha em arquivos muito grandes por falta de memória. Qual linha é o problema?',
      language: 'python',
      code: `total = 0.0
with open('vendas_grandes.csv', encoding='utf-8') as f:
    linhas = f.read().splitlines()
for linha in linhas[1:]:
    total += float(linha.split(',')[2])
print(total)`,
      bugLine: 3,
      options: [
        { text: "linhas = f.readlines(), guardando todas as linhas antes de somar", correct: false },
        { text: "linhas = list(f), guardando todas as linhas antes de somar", correct: false },
        { text: "Ler em fluxo: next(f) para o cabeçalho e for linha in f: somando", correct: true },
        { text: "linhas = f.read().split(chr(10)), guardando todo o texto antes de somar", correct: false },
      ],
      hint: 'Três das opções ainda guardam todas as linhas numa lista.',
      explanation: 'Percorrer o arquivo com `for linha in f` lê uma linha por vez, mantendo o uso de memória constante, enquanto `read`, `readlines` e `list(f)` carregam tudo. Em pipelines reais isso é a base para processar além da capacidade da memória.',
    },
    {
      title: 'Chefe: dado pessoal no log',
      intro: 'Logs costumam ser copiados, guardados por muito tempo e vistos por muita gente. Registrar nome e CPF neles espalha dado pessoal e viola o princípio da minimização da LGPD. Registre apenas identificadores técnicos.',
      prompt: 'Há um defeito de privacidade neste processamento. Clique na linha e escolha a correção.',
      language: 'python',
      code: `import logging
logging.basicConfig(level=logging.INFO)
log = logging.getLogger('etl')
def processar(registro):
    valor = float(registro['valor'])
    log.info('Processando %s, CPF %s', registro['nome'], registro['cpf'])
    return round(valor, 2)
reg = {'id': 7, 'nome': 'Maria Exemplo', 'cpf': '000.000.000-00', 'valor': '10.5'}
print(processar(reg))`,
      bugLine: 6,
      options: [
        { text: "Trocar log.info por print com os mesmos campos de nome e CPF", correct: false },
        { text: "log.info('Processando registro %s', registro['id'])", correct: true },
        { text: "Registrar só o CPF e remover o nome do registro no log", correct: false },
        { text: "Trocar log.info por log.debug mantendo nome e CPF no log", correct: false },
      ],
      hint: 'O log precisa permitir rastrear o registro sem revelar quem é a pessoa.',
      explanation: 'O identificador técnico permite investigar um problema sem expor a pessoa. Trocar para `print` ou `debug` continua gravando o dado pessoal, e manter só o CPF não resolve, pois ele sozinho identifica o titular.',
    },
  ],
};

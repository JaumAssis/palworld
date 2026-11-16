export default {
  title: 'Caça-bug em Python',
  summary: 'Ache o defeito em trechos reais de Python e escolha a correção certa.',
  phases: [
    {
      title: 'Índice fora do intervalo',
      intro: 'Uma lista com N itens tem índices de 0 a N-1. Acessar o índice N causa `IndexError: list index out of range`. `range(n)` gera de 0 até n-1.',
      prompt: 'O programa quebra com IndexError ao final do laço. Clique na linha com o defeito.',
      language: 'python',
      code: `nomes = ["Ana", "Bia", "Caio"]
total = len(nomes)
for i in range(total + 1):
    print(nomes[i])`,
      bugLine: 3,
      options: [
        { text: 'for i in range(total):', correct: true },
        { text: 'for i in range(1, total):', correct: false },
        { text: 'for i in range(total - 1):', correct: false },
        { text: 'for i in range(0, total + 2):', correct: false },
      ],
      hint: 'Quantos índices válidos existem em uma lista de 3 itens?',
      explanation: 'Com 3 nomes, os índices válidos são 0, 1 e 2. O `+ 1` faz o laço chegar a `i = 3`, que não existe. `range(total)` gera exatamente 0, 1 e 2. Começar em 1 ou parar em `len - 1` deixaria nomes de fora.',
    },
    {
      title: 'Igual ou comparação',
      intro: 'Em Python, `=` atribui um valor a uma variável e `==` compara dois valores. Uma condição de `if` precisa de uma comparação, não de uma atribuição.',
      prompt: 'O programa nem chega a rodar: acusa SyntaxError. Clique na linha com o defeito.',
      language: 'python',
      code: `nota = 8
if nota = 7:
    print("Na média")
else:
    print("Fora da média")`,
      bugLine: 2,
      options: [
        { text: 'if nota := 7:', correct: false },
        { text: 'if nota == 7:', correct: true },
        { text: 'if nota === 7:', correct: false },
        { text: 'if (nota = 7):', correct: false },
      ],
      hint: 'Qual operador compara dois valores sem alterá-los?',
      explanation: 'O `=` é a atribuição e não pode aparecer assim em uma condição, por isso o Python acusa SyntaxError. O comparador de igualdade é `==`. O `===` não existe em Python, e `:=` atribui (e o resultado seria sempre verdadeiro, pois 7 é verdadeiro).',
    },
    {
      title: 'Return no lugar errado',
      intro: 'A indentação define o que pertence ao laço. Um `return` dentro do `for` encerra a função na primeira volta, sem percorrer o restante dos itens.',
      prompt: 'A função `soma([1, 2, 3])` devolve 1 em vez de 6. Clique na linha com o defeito.',
      language: 'python',
      code: `def soma(valores):
    total = 0
    for v in valores:
        total += v
        return total
print(soma([1, 2, 3]))`,
      bugLine: 5,
      options: [
        { text: 'Trocar por `return v`', correct: false },
        { text: 'Recuar o `return total` para fora do `for`, alinhado ao `for`', correct: true },
        { text: 'Apagar a linha e deixar o laço devolver o total sozinho quando terminar', correct: false },
        { text: 'Trocar por `break`', correct: false },
      ],
      hint: 'Quando a função deve devolver o total: durante o laço ou depois dele?',
      explanation: 'Com o `return` indentado dentro do `for`, a função devolve o total na primeira volta (1) e encerra. Recuando-o para o nível do `for`, ele só executa depois que todos os itens foram somados, devolvendo 6.',
    },
    {
      title: 'Cópia que não copia',
      intro: 'Atribuir uma lista a outra variável não cria uma cópia: as duas variáveis apontam para a mesma lista. Para duplicar, use `lista.copy()`, `list(lista)` ou `lista[:]`.',
      prompt: 'Depois de alterar a cópia, a lista original também mudou, e deveria continuar [1, 2, 3]. Clique na linha com o defeito.',
      language: 'python',
      code: `original = [1, 2, 3]
copia = original
copia.append(4)
print(original)`,
      bugLine: 2,
      options: [
        { text: 'copia = original.copy()', correct: true },
        { text: 'copia = original + 0', correct: false },
        { text: 'copia = original  # agora é uma cópia', correct: false },
        { text: 'copia = id(original)', correct: false },
      ],
      hint: 'Quantas listas existem depois de `copia = original`?',
      explanation: 'A atribuição só cria outro nome para a mesma lista, então `append` na "cópia" altera a original. O `.copy()` cria uma lista nova e independente, e o `print` mostra [1, 2, 3].',
    },
    {
      title: 'Argumento padrão mutável',
      intro: 'O valor padrão de um parâmetro é criado uma única vez, quando a função é definida. Se for uma lista, todas as chamadas que não passam o argumento compartilham a mesma lista.',
      prompt: 'A segunda chamada devolve ["a", "b"] em vez de ["b"]. Clique na linha com o defeito.',
      language: 'python',
      code: `def adicionar(item, lista=[]):
    lista.append(item)
    return lista
print(adicionar("a"))
print(adicionar("b"))`,
      bugLine: 1,
      options: [
        { text: 'Trocar o padrão por `lista=list()` para criar a lista a cada chamada', correct: false },
        { text: 'def adicionar(item, lista=()):', correct: false },
        { text: 'Usar `lista=None` e criar `lista = []` dentro da função quando for None', correct: true },
        { text: 'Declarar `lista` como global antes da função para zerá-la a cada chamada', correct: false },
      ],
      hint: 'Onde é criada a lista padrão: a cada chamada ou uma vez só?',
      explanation: 'A lista `[]` do parâmetro é criada uma vez e reaproveitada, acumulando itens entre chamadas. O padrão `None` com `if lista is None: lista = []` cria uma lista nova a cada chamada. Uma tupla padrão não tem `append`, e `list` ou `[None]` não resolvem.',
    },
    {
      title: 'is não é ==',
      intro: '`==` compara se os valores são iguais. `is` compara se são exatamente o mesmo objeto na memória. Duas listas com o mesmo conteúdo, criadas separadamente, são objetos distintos.',
      prompt: 'As duas listas têm o mesmo conteúdo, e o programa deveria mostrar "iguais", mas mostra "diferentes". Clique na linha com o defeito.',
      language: 'python',
      code: `a = [1, 2, 3]
b = [1, 2, 3]
if a is b:
    print("iguais")
else:
    print("diferentes")`,
      bugLine: 3,
      options: [
        { text: 'if a is not b:', correct: false },
        { text: 'if id(a) == id(b):', correct: false },
        { text: 'if a is b and a == b:', correct: false },
        { text: 'if a == b:', correct: true },
      ],
      hint: 'Você quer saber se os valores são iguais ou se é o mesmo objeto?',
      explanation: 'O `is` verifica identidade, e as duas listas foram criadas separadamente, então são objetos distintos mesmo com o mesmo conteúdo. Para comparar valores, use `==`. Reserve o `is` para testes de identidade, como `x is None`. As outras opções ainda comparam identidade.',
    },
  ],
}

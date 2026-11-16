export default {
  title: 'Caça-bug em pseudocódigo',
  summary: 'Ache o erro em trechos de pseudocódigo e escolha a correção certa.',
  phases: [
    {
      title: 'Produto que sempre dá zero',
      intro: 'Um acumulador precisa começar com o elemento neutro da operação: 0 para somas e 1 para multiplicações. Com valor inicial errado, o resultado final fica errado.',
      prompt: 'O trecho deveria calcular a soma e o produto dos números de 1 a 5, mas o produto sai 0. Clique na linha com o defeito.',
      language: 'texto',
      code: `soma <- 0
produto <- 0
PARA i DE 1 ATÉ 5 FAÇA
  soma <- soma + i
  produto <- produto * i
FIMPARA
ESCREVA soma, produto`,
      bugLine: 2,
      options: [
        { text: 'produto <- 1', correct: true },
        { text: 'produto <- i', correct: false },
        { text: 'produto <- produto + i', correct: false },
        { text: 'produto <- -1', correct: false },
      ],
      hint: 'Qualquer número multiplicado por zero resulta em quê?',
      explanation: 'Começando em 0, todo produto parcial vira 0, porque 0 × qualquer número é 0. O elemento neutro da multiplicação é 1, que não altera o resultado. Já a soma começa em 0 corretamente.',
    },
    {
      title: 'Aprovado ao contrário',
      intro: 'Em uma decisão, a condição do SE escolhe o caminho. Se o operador relacional estiver invertido, os dois ramos trocam de papel.',
      prompt: 'Quem tira 8 aparece como Reprovado e quem tira 5 como Aprovado. Clique na linha com o defeito.',
      language: 'texto',
      code: `LEIA nota
SE nota < 7 ENTÃO
  ESCREVA "Aprovado"
SENÃO
  ESCREVA "Reprovado"
FIMSE`,
      bugLine: 2,
      options: [
        { text: 'SE nota < 7 E nota > 0 ENTÃO', correct: false },
        { text: 'SE nota > 7 ENTÃO', correct: false },
        { text: 'SE nota >= 7 ENTÃO', correct: true },
        { text: 'SE nota = 7 ENTÃO', correct: false },
      ],
      hint: 'Quem tira exatamente 7 deveria passar?',
      explanation: 'A condição deve ser verdadeira para quem passa. Com `nota < 7`, aprova justamente quem está abaixo da média. Trocar por `>` resolveria a inversão, mas deixaria o 7 de fora; `>=` cobre todos os casos.',
    },
    {
      title: 'Contagem que não termina',
      intro: 'Um laço ENQUANTO só termina se algo dentro do corpo fizer a condição ficar falsa. Se a variável de controle andar para o lado errado, o laço nunca acaba.',
      prompt: 'O programa deveria mostrar de 1 a 5, mas não para nunca. Clique na linha com o defeito.',
      language: 'texto',
      code: `i <- 1
ENQUANTO i <= 5 FAÇA
  ESCREVA i
  i <- i - 1
FIMENQUANTO`,
      bugLine: 4,
      options: [
        { text: 'i <- i + 1', correct: true },
        { text: 'i <- 5', correct: false },
        { text: 'i <- i * 1 + 0', correct: false },
        { text: 'i <- 0', correct: false },
      ],
      hint: 'Para chegar a um limite superior, a variável precisa se afastar do início ou se aproximar dele?',
      explanation: 'Com `i <- i - 1`, o valor diminui e continua sempre menor ou igual a 5, então a condição nunca fica falsa. Incrementar em 1 leva i até 6, quando o teste falha e o laço termina após mostrar 1 a 5.',
    },
    {
      title: 'Uma posição a mais',
      intro: 'Um vetor com N posições numeradas de 1 a N não tem a posição N+1. Errar o limite do laço em uma unidade (erro "por um") acessa uma posição inexistente.',
      prompt: 'O vetor tem 5 posições (de 1 a 5), mas o programa falha ao final. Clique na linha com o defeito.',
      language: 'texto',
      code: `vetor nomes[5]
// posições válidas: 1, 2, 3, 4, 5
PARA i DE 1 ATÉ 6 FAÇA
  ESCREVA nomes[i]
FIMPARA`,
      bugLine: 3,
      options: [
        { text: 'PARA i DE 0 ATÉ 5 FAÇA', correct: false },
        { text: 'PARA i DE 1 ATÉ 5 - 1 FAÇA', correct: false },
        { text: 'PARA i DE 2 ATÉ 6 FAÇA', correct: false },
        { text: 'PARA i DE 1 ATÉ 5 FAÇA', correct: true },
      ],
      hint: 'Qual é a última posição que realmente existe?',
      explanation: 'O laço vai até 6 e tenta ler nomes[6], que não existe, causando erro de execução. O limite deve ser a última posição válida, 5. Começar em 0 acessaria nomes[0], também inexistente, e terminar em 4 deixaria um nome de fora.',
    },
    {
      title: 'Acumulador zerado a cada volta',
      intro: 'Acumuladores devem ser inicializados antes do laço. Se forem reiniciados dentro dele, cada repetição apaga o que as anteriores acumularam.',
      prompt: 'Com as notas 6, 8 e 10 a média deveria ser 8, mas sai 3,33. Clique na linha com o defeito.',
      language: 'texto',
      code: `soma <- 0
PARA i DE 1 ATÉ 3 FAÇA
  soma <- 0
  LEIA nota
  soma <- soma + nota
FIMPARA
media <- soma / 3
ESCREVA media`,
      bugLine: 3,
      options: [
        { text: 'Mover soma <- 0 para depois do laço, antes de calcular a média', correct: false },
        { text: 'Remover a linha: soma <- 0 já foi feito antes do laço', correct: true },
        { text: 'Trocar por soma <- 1', correct: false },
        { text: 'Trocar por soma <- nota', correct: false },
      ],
      hint: 'Veja quanto vale soma ao sair do laço: apenas a última nota ou todas?',
      explanation: 'A cada volta, `soma <- 0` apaga o acumulado, e ao final soma vale só a última nota (10), e 10 / 3 dá 3,33. A inicialização já existe antes do laço, então a linha dentro dele deve ser removida.',
    },
    {
      title: 'Senha com condição errada',
      intro: 'Em condições compostas, E exige que as duas partes sejam verdadeiras, e OU exige apenas uma. Para continuar repetindo só enquanto duas coisas valem ao mesmo tempo, usa-se E.',
      prompt: 'O programa deveria repetir enquanto a senha estiver errada e houver menos de 3 tentativas, mas continua pedindo mesmo com a senha certa. Clique na linha com o defeito.',
      language: 'texto',
      code: `tentativas <- 0
LEIA senha
ENQUANTO senha <> senhaCorreta OU tentativas < 3 FAÇA
  tentativas <- tentativas + 1
  LEIA senha
FIMENQUANTO`,
      bugLine: 3,
      options: [
        { text: 'ENQUANTO senha <> senhaCorreta E tentativas < 3 FAÇA', correct: true },
        { text: 'ENQUANTO senha = senhaCorreta OU tentativas < 3 FAÇA', correct: false },
        { text: 'ENQUANTO senha <> senhaCorreta OU tentativas > 3 FAÇA', correct: false },
        { text: 'ENQUANTO NÃO (senha <> senhaCorreta) FAÇA', correct: false },
      ],
      hint: 'Para parar, basta uma das duas coisas deixar de ser verdadeira.',
      explanation: 'Com OU, o laço continua se qualquer parte for verdadeira: mesmo com a senha certa, `tentativas < 3` mantém a repetição. Com E, o laço para assim que a senha estiver certa ou as 3 tentativas acabarem.',
    },
  ],
}

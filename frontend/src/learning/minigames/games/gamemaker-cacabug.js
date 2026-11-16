export default {
  title: 'Caça-bug em GML',
  summary: 'Ache o defeito em código GML: movimento, eventos, variáveis, instâncias e escopo.',
  phases: [
    {
      title: 'O personagem que teleporta',
      intro: 'Em GML, `x = 4` atribui a posição 4, enquanto `x += 4` soma 4 à posição atual. Para andar aos poucos, é preciso somar.',
      prompt: 'O personagem deveria andar 4 pixels por quadro ao segurar a seta direita, mas vai para o canto e fica preso. Qual linha tem o defeito?',
      language: 'javascript',
      code: `// Evento Step do obj_jogador
// deve andar 4 pixels por quadro enquanto a seta direita estiver pressionada
if (keyboard_check(vk_right)) {
  x = 4;
}`,
      bugLine: 4,
      options: [
        { text: 'x += 4;', correct: true },
        { text: 'x == 4;', correct: false },
        { text: 'y += 4;', correct: false },
        { text: 'x = 4 + 0;', correct: false },
      ],
      hint: 'O código atribui um valor fixo à posição em vez de acrescentar a ela.',
      explanation: 'A instrução `x = 4` coloca o personagem na coluna 4 a cada quadro, então ele fica parado ali. Já `x += 4` soma 4 à posição atual, e como o Step roda a cada quadro, o personagem avança continuamente enquanto a tecla estiver pressionada.',
    },
    {
      title: 'Movimento no evento errado',
      intro: 'O evento Create roda uma única vez, quando a instância nasce. Qualquer código que precise reagir ao teclado a cada quadro deve ficar no evento Step.',
      prompt: 'O personagem deveria andar enquanto a seta direita estiver pressionada, mas nunca se move. Qual linha está no lugar errado?',
      language: 'javascript',
      code: `// Evento Create do obj_jogador
velocidade = 4;
vida = 3;
if (keyboard_check(vk_right)) x += velocidade;`,
      bugLine: 4,
      options: [
        { text: 'Mover essa linha para o evento Step', correct: true },
        { text: 'Trocar keyboard_check por keyboard_check_pressed', correct: false },
        { text: 'Mover essa linha para o evento Destroy', correct: false },
        { text: 'Trocar o `if` por `while`', correct: false },
      ],
      hint: 'Quantas vezes o evento Create roda durante a vida da instância?',
      explanation: 'O Create roda uma única vez, no instante em que a instância é criada, quando o jogador provavelmente ainda não apertou nada. Por isso a tecla nunca é verificada de novo. O teste de teclado e o movimento pertencem ao Step, que roda a cada quadro.',
    },
    {
      title: 'A variável que não existe',
      intro: 'Em GML, uma variável de instância só existe depois de receber um valor. Um erro de digitação no nome cria ou lê uma variável diferente, e o jogo falha ao ler algo que nunca foi definido.',
      prompt: 'O jogo fecha com erro dizendo que uma variável não foi definida antes de ser lida. Qual linha tem o defeito?',
      language: 'javascript',
      code: `// Evento Create do obj_jogador
velocidade = 4;
// Evento Step do obj_jogador
if (keyboard_check(vk_right)) {
  x += velocidad;
}`,
      bugLine: 5,
      options: [
        { text: 'x += velocidade;', correct: true },
        { text: 'x += speed;', correct: false },
        { text: 'x += var velocidade;', correct: false },
        { text: 'x += global.velocidad;', correct: false },
      ],
      hint: 'Compare com atenção o nome da variável no Create e no Step.',
      explanation: 'No Create foi definida `velocidade`, mas o Step lê `velocidad`, que nunca recebeu valor, e o GameMaker interrompe o jogo com erro. A correção é usar exatamente o mesmo nome. Lembre que o GML diferencia maiúsculas e minúsculas, então `Velocidade` também seria outra variável.',
    },
    {
      title: 'A moeda que mata o jogador',
      intro: 'Dentro de um evento Collision, `instance_destroy()` sem argumento destrói a instância que executa o código (`self`). Para destruir o outro objeto da colisão, use `other`.',
      prompt: 'Ao coletar uma moeda, quem desaparece é o jogador, e a moeda continua na sala. Qual linha tem o defeito?',
      language: 'javascript',
      code: `// Evento Collision do obj_jogador com obj_moeda
// a moeda deve ser coletada e sumir
global.pontos += 1;
instance_destroy();`,
      bugLine: 4,
      options: [
        { text: 'instance_destroy(self);', correct: false },
        { text: 'instance_destroy(obj_jogador);', correct: false },
        { text: 'instance_destroy(other);', correct: true },
        { text: 'instance_destroy(global.pontos);', correct: false },
      ],
      hint: 'Este código roda no jogador, então a quem `instance_destroy()` se refere?',
      explanation: 'O evento está no objeto jogador, então `instance_destroy()` sem argumento remove o próprio jogador. A moeda é a outra instância envolvida na colisão, referenciada por `other`. Com `instance_destroy(other)`, a moeda some, e o jogador continua em jogo.',
    },
    {
      title: 'Balas sem controle',
      intro: '`mouse_check_button` é verdadeiro a cada quadro em que o botão está segurado. `mouse_check_button_pressed` é verdadeiro só no quadro em que o clique começa.',
      prompt: 'O canhão deveria disparar uma bala por clique, mas ao segurar o mouse cria dezenas de balas por segundo. Qual linha tem o defeito?',
      language: 'javascript',
      code: `// Evento Step do obj_canhao
// deve disparar uma bala por clique do mouse
if (mouse_check_button(mb_left)) {
  instance_create_layer(x, y, "Instances", obj_bala);
}`,
      bugLine: 3,
      options: [
        { text: 'if (mouse_check_button_pressed(mb_left)) {', correct: true },
        { text: 'if (mouse_check_button(mb_right) && mouse_x > 0) {', correct: false },
        { text: 'if (!mouse_check_button(mb_left) || mouse_y > 0) {', correct: false },
        { text: 'while (mouse_check_button(mb_left)) {', correct: false },
      ],
      hint: 'O Step roda a cada quadro. Por quantos quadros um clique fica pressionado?',
      explanation: 'Como o Step roda a cada quadro e `mouse_check_button` fica verdadeiro enquanto o botão estiver segurado, uma bala é criada a cada quadro. Com `mouse_check_button_pressed`, a condição é verdadeira apenas no quadro do clique, então sai uma bala por clique.',
    },
    {
      title: 'Variável que some',
      intro: 'Uma variável declarada com `var` é local ao evento: ela deixa de existir quando o evento termina. Para guardar um valor entre eventos ou quadros, use uma variável de instância, sem `var`.',
      prompt: 'O objeto deveria se destruir após 60 quadros, mas o jogo dá erro dizendo que `contador` não existe. Qual linha tem o defeito?',
      language: 'javascript',
      code: `// Evento Create
var contador = 0;
// Evento Step
contador += 1;
if (contador >= 60) {
  instance_destroy();
}`,
      bugLine: 2,
      options: [
        { text: 'global contador = 0;', correct: false },
        { text: 'contador = 0;', correct: true },
        { text: 'var contador = 60;', correct: false },
        { text: 'var contador;', correct: false },
      ],
      hint: 'O que acontece com uma variável `var` quando o evento onde ela foi declarada termina?',
      explanation: 'Com `var`, `contador` é local ao evento Create e deixa de existir assim que ele termina, então o Step não a encontra. Sem o `var`, `contador` vira variável de instância, que vive enquanto a instância existir e pode ser somada a cada quadro até chegar a 60.',
    },
  ],
};

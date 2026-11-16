export default {
  title: 'Caça-bug no sketch',
  summary: 'Ache o defeito em sketches Arduino: pinMode, ponto e vírgula, comparações, delay e limites.',
  phases: [
    {
      title: 'LED que não acende direito',
      intro: 'Antes de acionar um pino com `digitalWrite`, ele deve ser configurado com `pinMode`: OUTPUT para saídas (como LED) e INPUT para entradas.',
      prompt: 'O LED no pino 8 deveria piscar com brilho total, mas fica apenas fracamente aceso. Qual linha tem o defeito?',
      language: 'cpp',
      code: `const int LED = 8;
void setup() {
  pinMode(LED, INPUT);
}
void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}`,
      bugLine: 3,
      options: [
        { text: 'digitalWrite(LED, INPUT);', correct: false },
        { text: 'pinMode(LED, OUTPUT);', correct: true },
        { text: 'pinMode(8, LOW);', correct: false },
        { text: 'digitalRead(LED);', correct: false },
      ],
      hint: 'Um LED é algo que a placa comanda, não algo que a placa lê.',
      explanation: 'O pino foi configurado como entrada, então o `digitalWrite` não aciona o LED de verdade. Escrever HIGH num pino de entrada apenas liga o resistor interno de pull-up, o que dá um brilho fraco. Para comandar um LED, o pino deve ser OUTPUT.',
    },
    {
      title: 'O ponto e vírgula esquecido',
      intro: 'Em C++, cada instrução termina com ponto e vírgula. Quando ele falta, o compilador costuma apontar o erro na linha seguinte.',
      prompt: 'O sketch não compila. Em qual linha está o ponto e vírgula esquecido?',
      language: 'cpp',
      code: `const int SENSOR = A0;
void setup() {
  Serial.begin(9600);
}
void loop() {
  int leitura = analogRead(SENSOR)
  Serial.println(leitura);
  delay(200);
}`,
      bugLine: 6,
      options: [
        { text: 'int leitura = analogRead(SENSOR);', correct: true },
        { text: 'int leitura = analogRead(SENSOR),', correct: false },
        { text: 'int leitura = analogRead(SENSOR) {', correct: false },
        { text: 'int leitura == analogRead(SENSOR);', correct: false },
      ],
      hint: 'A mensagem de erro aponta a linha seguinte, mas a falha está na instrução anterior.',
      explanation: 'A linha 6 é uma instrução completa e precisa terminar com `;`. Sem ele, o compilador só percebe o problema ao encontrar `Serial.println` na linha seguinte, por isso o erro costuma ser apontado ali.',
    },
    {
      title: 'Condição que sempre é verdadeira',
      intro: 'Em C++, `=` atribui um valor e `==` compara dois valores. Usar `=` dentro de um `if` atribui o valor e o resultado da condição passa a ser sempre o mesmo.',
      prompt: 'O LED deveria acender só enquanto o botão está pressionado (circuito com pull-down), mas fica sempre aceso. Qual linha tem o defeito?',
      language: 'cpp',
      code: `const int BOTAO = 2;
const int LED = 13;
void setup() {
  pinMode(BOTAO, INPUT);
  pinMode(LED, OUTPUT);
}
void loop() {
  int estado = digitalRead(BOTAO);
  if (estado = HIGH) {
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}`,
      bugLine: 9,
      options: [
        { text: 'if (estado = LOW) {', correct: false },
        { text: 'if (estado == LOW) {', correct: false },
        { text: 'if (digitalWrite(estado) == HIGH) {', correct: false },
        { text: 'if (estado == HIGH) {', correct: true },
      ],
      hint: 'Procure o operador que está atribuindo quando deveria comparar.',
      explanation: 'Com `estado = HIGH`, o valor HIGH é atribuído à variável e a condição vale sempre verdadeiro, então o ramo `else` nunca roda. O correto é comparar com `==`, acendendo o LED apenas quando a leitura for HIGH.',
    },
    {
      title: 'O botão que demora a responder',
      intro: 'A função `delay` trava o programa: enquanto ela espera, nada mais é lido nem executado. Um `delay` longo dentro do `loop()` deixa o sketch surdo às entradas.',
      prompt: 'O LED deveria responder ao botão na hora, mas só reage de vez em quando e perde toques rápidos. Qual linha causa isso?',
      language: 'cpp',
      code: `const int BOTAO = 2;
const int LED = 13;
void setup() {
  pinMode(BOTAO, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}
void loop() {
  // o LED deve responder ao botão na hora
  delay(3000);
  if (digitalRead(BOTAO) == LOW) {
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}`,
      bugLine: 9,
      options: [
        { text: 'delay(30000);', correct: false },
        { text: 'Remover o delay(3000) e ler o botão a cada volta do loop', correct: true },
        { text: 'Trocar LOW por HIGH na linha seguinte', correct: false },
        { text: 'Mover o delay(3000) para o setup() e manter a leitura igual', correct: false },
      ],
      hint: 'Quanto tempo o programa fica sem olhar para o botão a cada volta?',
      explanation: 'A cada volta, o `delay(3000)` deixa o programa parado por três segundos sem ler o botão, então toques curtos se perdem. Retirando a espera, o botão é lido milhares de vezes por segundo. Se for preciso medir tempo sem travar, usa-se `millis()`. Com INPUT_PULLUP, pressionado é LOW, então essa comparação está certa.',
    },
    {
      title: 'Valor fora da faixa',
      intro: '`analogRead` devolve valores de 0 a 1023, mas `analogWrite` (PWM) só aceita de 0 a 255. Para passar de uma faixa a outra é preciso convertê-la.',
      prompt: 'O potenciômetro deveria controlar o brilho do LED de forma suave, mas o brilho se comporta de modo estranho. Qual linha tem o defeito?',
      language: 'cpp',
      code: `const int POT = A0;
const int LED = 9;
void setup() {
  pinMode(LED, OUTPUT);
}
void loop() {
  int leitura = analogRead(POT);
  analogWrite(LED, leitura);
}`,
      bugLine: 8,
      options: [
        { text: 'analogWrite(LED, leitura, 255);', correct: false },
        { text: 'digitalWrite(LED, leitura);', correct: false },
        { text: 'analogWrite(LED, leitura / 4);', correct: true },
        { text: 'analogWrite(LED, leitura * 4);', correct: false },
      ],
      hint: 'Compare o maior valor que `analogRead` devolve com o maior que `analogWrite` aceita.',
      explanation: 'A leitura chega a 1023, mas `analogWrite` só aceita até 255, então valores maiores saem da faixa válida e o brilho fica errado. Dividir por 4 (ou usar `map(leitura, 0, 1023, 0, 255)`) ajusta a escala. Multiplicar só piora o problema.',
    },
    {
      title: 'Um passo além do vetor',
      intro: 'Em um vetor com 3 posições, os índices válidos são 0, 1 e 2. Acessar o índice 3 lê ou escreve fora do vetor, o que causa comportamento imprevisível.',
      prompt: 'Três LEDs nos pinos 2, 3 e 4 são configurados no `setup()`, mas o comportamento é imprevisível. Qual linha tem o defeito?',
      language: 'cpp',
      code: `const int PINOS[3] = {2, 3, 4};
void setup() {
  for (int i = 0; i <= 3; i++) {
    pinMode(PINOS[i], OUTPUT);
  }
}
void loop() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(PINOS[i], HIGH);
    delay(200);
    digitalWrite(PINOS[i], LOW);
  }
}`,
      bugLine: 3,
      options: [
        { text: 'for (int i = 1; i <= 3; i++) {', correct: false },
        { text: 'for (int i = 0; i < 4; i++) {', correct: false },
        { text: 'for (int i = 0; i < 3; i++) {', correct: true },
        { text: 'for (int i = 0; i <= 3; i--) {', correct: false },
      ],
      hint: 'Compare a condição deste laço com a do laço do `loop()`.',
      explanation: 'Com `i <= 3`, o laço roda também com `i = 3`, que está fora do vetor de 3 posições, e `pinMode` recebe um valor aleatório da memória. O laço deve parar antes de 3, com `i < 3`, como já faz o `loop()`.',
    },
  ],
};

# Como funciona a cripto no PokeIdle, e o que dá para fazer no Palidle

Escrito em 1º de janeiro de 2027. Nada disto foi programado: é só para você entender antes de decidir.

**Resumo:** no PokeIdle, a "cripto" é só a porta de entrada e de saída do dinheiro. Dentro do jogo, a Gema é um número guardado no servidor deles. A pessoa deposita dólar digital, recebe Gemas, negocia com outros jogadores e pode vender as Gemas de volta. Vender o Orbe por PIX é bem mais simples do que isso, e eu começaria por aí. Gema com saque só depois de falar com um advogado.

## 1. As três moedas do PokeIdle

| Moeda | Como se consegue | Vira dinheiro de novo? | No Palidle seria |
|---|---|---|---|
| **Ouro** | Jogando | Não | Moedas |
| **Diamante** | Comprando com PIX ou cartão, e um pouco de graça (votos, eventos) | Não | **Orbe de Dragão Valioso** |
| **Gema** | Depositando cripto, ou vendendo algo a outro jogador | **Sim** | Ainda não existe |

- **Diamante** serve para VIP, passe e skins. Custa cerca de R$ 0,44 cada, menos em quantidade.
- **Gema** serve para comprar e vender Pokémon e itens entre jogadores. Ela não cai de Pokémon, missão nem chefe: toda Gema entrou por um depósito. É isso que segura o valor dela.

## 2. Três palavras que você vai ver

- **USDT:** uma criptomoeda que tenta valer sempre 1 dólar. Evita que o preço suba e desça como o Bitcoin.
- **Solana:** a rede por onde o USDT viaja, como o PIX é o caminho do real. As taxas são de centavos.
- **Carteira:** a "conta" que recebe cripto. Quem tem a **chave privada** dela manda em todo o dinheiro. Se a chave vazar, o dinheiro some, e ninguém consegue devolver.

## 3. O caminho do dinheiro

Exemplo de uma pessoa que deposita 100 dólares:

1. **Depósito.** O jogo mostra um endereço da rede Solana só daquela pessoa. Ela manda 100 USDT. Se mandar USDC ou SOL, o sistema troca por USDT.
2. **Crédito.** O servidor vê o depósito na rede, espera confirmar e soma **10.000 Gemas** na conta (1 Gema = US$ 0,01).
3. **Mercado.** Ela compra e vende usando Gemas. Nada passa pela rede Solana: o servidor tira de um e põe no outro.
4. **Comissão.** Em cada venda, uma parte fica com o jogo. Um Pokémon vendido por 10.000 Gemas deixa 890 com o jogo e 9.110 com o vendedor.
5. **Saque.** Ela pede para vender as Gemas de volta. Uma pessoa da equipe confere e manda USDT para a carteira dela. O jogo paga **US$ 0,009** por Gema.

Se ela só depositar e sacar, volta com 90 dólares.

**De onde vem o lucro do jogo:**

- a diferença de 10% entre comprar e vender Gema;
- a comissão do mercado: 15% em itens; em Pokémon, 13% até 500 Gemas, 10% de 501 a 5.000 e 7,5% no que passar disso;
- a venda de Diamantes, que não volta para ninguém.

**O ponto mais importante:** o dinheiro das Gemas que estão com os jogadores **não é lucro**. Ele precisa ficar guardado, porque todos podem pedir saque no mesmo dia. Quem gasta esse dinheiro quebra.

## 4. As proteções que eles usam

- Saque mínimo de 1.000 Gemas (US$ 9) e máximo de 1.000.000 por pedido.
- Todo saque é aprovado por uma pessoa, sem prazo prometido.
- No saque, eles procuram outras contas da mesma internet ou navegador nos últimos 30 dias. O limite é de 4 contas por pessoa.
- Podem pedir documento e selfie de contas suspeitas.
- Só para maiores de 18 anos. VPN e robôs são proibidos.
- Os termos dizem que a Gema não é criptomoeda nem investimento.

## 5. O que dá para fazer no Palidle

| | A. Vender Orbe | B. Gema sem saque | C. Gema com saque |
|---|---|---|---|
| Como paga | PIX ou cartão | PIX ou cartão | Cripto |
| O jogador recebe dinheiro? | Não | Não | Sim |
| Trabalho para programar | Médio | Médio | Grande |
| Risco com a lei | Menor | Médio | **Alto** |
| Se alguém invadir | Orbes falsos, dá para desfazer | Igual | **Dinheiro roubado, sem volta** |

**A minha sugestão é fazer a opção A primeiro.** Ela já funciona como o Diamante do PokeIdle, e metade está pronta: o Orbe existe, a loja de skins também, e é o servidor que decide quantos Orbes cada pessoa tem. Faltaria a tela de compra, a ligação com uma empresa de pagamento, o histórico de compras, o estorno e a mudança nos Termos.

Na opção C, além disso tudo, seria preciso:

- um **livro-caixa** no servidor: cada entrada e saída vira uma linha que nunca é apagada, e o saldo é a soma delas;
- um programa que vigia a rede Solana e nunca credita o mesmo depósito duas vezes;
- uma carteira com pouco dinheiro para os saques do dia e outra, **fora da internet**, com o resto;
- uma tela no admin para aprovar saques, e bloqueio por suspeita;
- confirmação em duas etapas para quem saca;
- um servidor melhor. O gratuito da Oracle, com 1 GB, não é lugar para guardar dinheiro dos outros.

## 6. Os cuidados no Brasil

Não sou advogado. Estes são os pontos para levar a um.

- **Cripto precisa de autorização.** Desde fevereiro de 2026, empresas que intermedeiam, trocam ou guardam cripto para outras pessoas precisam de autorização do Banco Central, com capital mínimo de milhões de reais. Pergunte ao advogado se a opção C entra nessa regra. Usar uma empresa já autorizada para receber e pagar pode ser uma saída.
- **Menores de idade.** O ECA Digital vale desde março de 2026. Ele proíbe caixas de recompensa (pagar por um prêmio sorteado) em jogos que menores podem acessar, e não aceita mais só a pessoa dizer a idade. O Palidle aceita a partir de 13 anos e tem sorteios, como o Bless e os ovos. Por isso, **o que for comprado com dinheiro não pode pagar sorteio nenhum**. Com saque, o jogo teria de ser só para maiores de 18, com verificação de verdade.
- **Jogo de azar.** Pagar, depender da sorte e receber dinheiro, tudo junto, parece aposta. Com a opção C, o risco é grande: nada sorteado poderia valer Gema.
- **Palworld é da Pocketpair.** As regras deles para obras de fãs não permitem uso "altamente comercial" e com fim de lucro, e eles podem mandar tirar do ar. **Vender Orbe já pode entrar nisso**, e a cripto aumenta a exposição. Para ganhar dinheiro com segurança, o caminho é pedir permissão ou usar criaturas e nomes próprios.
- **Impostos.** O que for vendido é receita e precisa de CNPJ, nota fiscal e contador. Operações com cripto são informadas à Receita Federal em uma declaração própria, a DeCripto, desde julho de 2026.
- **Direito do consumidor.** Compra pela internet tem 7 dias para desistir. Os Termos precisam dizer preço, entrega e como pedir o dinheiro de volta. Hoje os nossos Termos dizem que **nada no jogo vale dinheiro**, então mudam antes de qualquer venda.
- **LGPD.** Hoje o Palidle guarda quase nada da pessoa, e isso é ótimo. Na opção A, a empresa de pagamento fica com CPF e cartão, e nós guardamos só o número do pedido. Na opção C, teríamos documento, selfie e endereço de carteira: dados muito delicados, com prazo para apagar, controle de quem vê e plano para vazamento.

## 7. Segurança, em qualquer opção

- Quem confirma o pagamento é o servidor, direto com a empresa de pagamento. Nunca a tela do jogador.
- Cada pagamento tem um número único e só entrega uma vez.
- Senhas e chaves só no arquivo `.env`, nunca no código nem no chat.
- Toda mudança de saldo fica registrada, também as feitas pelo admin.
- Um Pal criado pelo admin pode ser vendido no Mercado. Se um dia houver Gema, isso precisa ser travado, ou o admin estaria criando dinheiro.

## 8. O que você precisa decidir

1. Começar só pela venda de Orbe (opção A)?
2. Quanto custa um Orbe, e que pacotes vender? Hoje 2 votos dão 1 Orbe, e a skin de Faxineira custa 5.
3. O que mais o Orbe compra? Sugiro só aparência e conforto, nada que deixe mais forte.
4. Continua com a arte e os nomes de Palworld, ou o jogo passa a ter os próprios antes de vender?
5. As Gemas: o que você quer que elas façam? Com isso eu detalho a opção B ou C.

## De onde vieram as informações

Não consegui ler os Termos oficiais do PokeIdle direto: a página só abre o texto com o navegador. O que cito deles vem do próprio jogo e de sites de fãs, e um desses sites ganha comissão por indicação. **Confira os números no site antes de usar.** Um deles ainda mostra o valor antigo da venda da Gema, US$ 0,007.

- PokeIdle: [jogo](https://pokeidle.io/app) e [Termos](https://pokeidle.io/terms)
- Fãs: [como depositar e sacar](https://pokeidle.blog.br/como-depositar-e-sacar-gemas-pokeidle/), [é confiável?](https://pokeidle.blog.br/pokeidle-e-confiavel/), [vale a pena?](https://pokeidle.blog.br/pokeidle-vale-a-pena/), [economia](https://poke-idle.org/economy/)
- Banco Central e cripto: [Mattos Filho](https://www.mattosfilho.com.br/unico/normas-regulamentacao-ativos-virtuais/), [Machado Meyer](https://www.machadomeyer.com.br/pt/inteligencia-juridica/publicacoes-ij/bancario-seguros-e-financeiro-ij/bcb-regulamenta-o-mercado-de-ativos-virtuais-no-brasil)
- ECA Digital: [Senado](https://www12.senado.leg.br/noticias/materias/2026/03/17/eca-digital-para-protecao-on-line-de-criancas-e-adolescentes-entra-em-vigor), [Canaltech](https://canaltech.com.br/internet/pontos-para-entender-o-eca-digital-que-entra-em-vigor-nesta-terca-17/)
- Pocketpair: [regras para obras de fãs](https://pocketpair.jp/guidelines-derivativework)
- DeCripto: [Receita Federal](https://www.gov.br/pt-br/servicos/declarar-operacoes-com-criptoativos), [Portal Tributário](https://www.portaltributario.com.br/guia/decripto.htm)

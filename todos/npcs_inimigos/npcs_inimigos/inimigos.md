# Inimigos humanos do Palworld

Os NPCs que atacam o jogador na versão 1.1: 41 tipos em dez grupos, mais 33 procurados (chefes humanos). Cada um tem um `.txt` com status, arma, itens que derruba e onde aparece. Tudo junto em uma tabela: [inimigos.csv](inimigos.csv).

Os líderes das facções (Zoe, Lily, Axel e os outros) estão em [Bosses_das_torres.md](../bosses_torres/Bosses_das_torres.md).

## Imagens e sprites

- **`- corpo.png`:** o inimigo de corpo inteiro, de frente, de lado e de costas. Quem usa mais de uma arma tem uma imagem para cada, com o nome da arma no arquivo.
- **`- rosto.png`:** o ícone do rosto, como aparece no jogo.
- **Pixel art:** folhas com andar e parado em [sprites/npcs_inimigos](../sprites/npcs_inimigos/). Para ver todos animados, abra [galeria_npcs_inimigos.html](../galeria_npcs_inimigos.html).

As imagens de corpo saíram dos modelos 3D originais. A pose e o modelo de cada arma foram escolhidos por mim, porque os arquivos vêm sem animação. Vários procurados usam o mesmo corpo de um inimigo comum. O **Ex-Delegado Detido** e o **Pinch** só têm o rosto, e as três máquinas não têm imagem: não achei os modelos deles.

No modelo da Fia os olhos são verde-água; no ícone do jogo, a versão hostil tem olhos alaranjados.

## Resumo

| Grupo | Nome em inglês | Tipos | Níveis | Onde vive | Quando ataca |
|---|---|---|---|---|---|
| [Caçadores Clandestinos](#caçadores-clandestinos) | Rayne Syndicate | 13 | 3 a 58 | Campos, Bambuzal, Deserto, mar e plataformas | Ao ver o jogador |
| [Associação de Proteção aos Pals](#associação-de-proteção-aos-pals) | Free Pal Alliance | 2 | 10 a 50 | Floresta | Ao ver o jogador |
| [Amigos da Chama Eterna](#amigos-da-chama-eterna) | Brothers of the Eternal Pyre | 1 | 20 a 50 | Vulcão | Ao ver o jogador |
| [Milícia Popular](#milícia-popular) | PIDF | 11 | 30 a 80 | Vilas e Zonas de Caça Proibida | Se vir um crime |
| [Unidade de Pesquisas Genéticas](#unidade-de-pesquisas-genéticas) | PAL Genetic Research Unit | 1 | 20 a 50 | Neve | Ao ver o jogador |
| [Bando das Flores e da Lua](#bando-das-flores-e-da-lua) | Moonflower Clan | 2 | 30 a 50 | Ilha das Cerejeiras | Ao ver o jogador |
| [Povo Decaído](#povo-decaído) | Feybreak Warriors | 2 | 10 a 60 | Terra Decaída | Ao ver o jogador |
| [Aliança Celeste](#aliança-celeste) | Azure Covenant | 1 | 60 a 70 | Ilhas do Céu | Ao ver o jogador |
| [Procurados](#procurados) | Bounty Targets | 33 | 10 a 59 | Espalhados pelo mapa | Ao ver o jogador |
| [Mercenários e domadores](#mercenários-e-domadores) | - | 5 | Não informado | Missões, eventos e escoltas | Depende do caso |
| [Máquinas](#máquinas) | - | 3 | Não informado | Plataforma, Zonas de Caça e perseguições | Depende da máquina |

## Como funcionam

**Visão.** A maioria enxerga até a distância 25 (unidade do jogo), em um ângulo de 90 graus à frente. Alguns veem 180 graus. Quem chega por trás demora mais a ser notado.

**Reação.** Quase todos têm a mesma ordem interna: atacar quem virem. A exceção é a Milícia Popular, que só reage a crimes.

**Elemento.** Humanos contam como elemento Normal, então recebem mais dano de golpes de Sombra.

**Armas.** A arma define o jeito de lutar:

| Arma | Como se comporta |
|---|---|
| Bastão, katana, porrete | Corre até o jogador. Katana tem avanço rápido |
| Pistola, fuzil, fuzil laser | Atira de longe |
| Escopeta | Forte de perto, fraca de longe |
| Besta | Atira de longe. A da Associação dá choque |
| Lança-chamas | Alcance longo e deixa queimando |
| Metralhadora giratória | Rajada contínua, usada pelos grandalhões |
| Granadas, lança-granadas | Explosão em área |
| Lança-foguetes, lança-mísseis | Trava a mira e derruba quem está voando |

**Captura.** Dá para capturar humanos com esferas, mas a taxa é bem menor que a dos Pals. O capturado luta com a própria arma e não gasta munição. Os líderes não podem ser capturados na luta.

**Mesmo inimigo, força diferente.** O jogo reaproveita cada tipo com multiplicadores. Um Atirador comum causa 1x de dano; o da plataforma da Ilha Pantanosa causa 21x. Por isso cada `.txt` separa as versões.

### Como calcular os status

As fórmulas batem com os números que o PalDB mostra para o nível 80:

- **Vida** = (500 + 5 × nível + 0,5 × vida base × nível) × multiplicador de vida
- **Ataque** = 100 + 0,075 × ataque base × nível
- **Defesa** = 50 + 0,075 × defesa base × nível

Exemplo: um Iniciante de pistola (vida base 50) no nível 10 tem 500 + 50 + 250 = 800 de vida.

"Dano que causa" e "dano que recebe" entram depois, no golpe. Quem recebe 0,2x aguenta cinco vezes mais do que a vida mostra.

## Onde eles aparecem

### Acampamentos

São 58 no mapa. Têm guardas, jaulas com Pals ou pessoas presas e um baú. Atacar um acampamento não conta como crime.

| Acampamento | Quantos | Coordenadas |
|---|---|---|
| Caçadores Clandestinos, em terra | 18 | 726, 60; 473, 431; 323, 236; 479, 150; -187, -472; -186, -328; -271, -299; -306, -234; -144, -148; -225, -177; -400, -132; -133, -659; 316, -301; -486, -7; 34, -495; -52, -489; -27, -420; 119, -408 |
| Bases marítimas (as fichas citam Caçadores e ninjas) | 10 | 814, 588; 492, 792; -343, 807; 700, -256; 255, -692; -987, -1668; -1461, -881; -343, -1070; -1131, -358; -1495, -1752 |
| Povo Decaído | 11 | -608, -1146; -993, -1453; -1109, -1643; -1369, -1468; -1267, -1444; -1241, -812; -947, -1252; -1142, -1004; -1335, -1109; -1211, -1315; -858, -913 |
| Associação de Proteção aos Pals | 6 | 111, 134; 12, -303; 76, -201; 267, -170; 80, -103; 235, -17 |
| Bando das Flores e da Lua | 4 | -470, 224; -606, 216; -691, 184; -402, 179 |
| Amigos da Chama Eterna | 3 | -413, -447; -690, -333; -778, -499 |
| Unidade de Pesquisas Genéticas | 3 | -194, 255; -299, 459; -394, 446 |
| Aliança Celeste | 3 | -575, -1504; -436, -1518; -473, -1351 |

### Invasões à base

Um grupo da facção da região ataca a base. O grupo depende da faixa da base, que vai de 1 a 80. As fontes não concordam se a faixa segue o nível da base ou o do jogador.

- **Aviso:** surge um Negociador e começa uma contagem de 5 minutos. Pagar a ele cancela o ataque.
- **Frequência:** segundo a Palpedia, há uma checagem a cada 2 minutos com 80% de chance, e pelo menos 60 minutos entre uma invasão e outra.
- **Fim:** todos os invasores caem, todos os Pals da base caem ou os invasores desistem e vão embora.
- **Chegada:** surgem a 50 a 150 metros da Caixa de Pals e vêm a pé. Base que não dá para alcançar andando não é atacada.

| Região | Grupo | Faixa | Inimigos (um dos grupos é sorteado) |
|---|---|---|---|
| Campos e Deserto | Patrulheiros dos Caçadores Clandestinos | 1 a 10 | 6 Iniciante (nível 10) |
| Campos e Deserto | Tropa de Batedores dos Caçadores Clandestinos | 11 a 20 | 4 Iniciante (nível 20)<br>5 Iniciante + 1 Granadeiro (nível 20) |
| Campos e Deserto | Tropa de Assalto dos Caçadores Clandestinos | 21 a 40 | 2 Iniciante + 3 Atirador (nível 32)<br>2 Agente + 3 Atirador + 2 Granadeiro (nível 32)<br>3 Agente + 3 Atirador + 2 Limpador + 1 Esmagador (nível 32) |
| Campos e Deserto | Tropa de Elite dos Caçadores Clandestinos | 41 a 60 | 2 Espadachim + 2 Agente + 2 Atirador (nível 42)<br>2 Espadachim + 3 Tecnólogo + 1 Elite + 2 Atirador de besta (nível 42)<br>2 Espadachim + 2 Veterano + 2 Tecnólogo + 2 Limpador (nível 42) |
| Campos e Deserto | Tropa Lendária dos Caçadores Clandestinos | 61 a 80 | 2 Espadachim + 2 Tecnólogo + 1 Agente + 1 Atirador (nível 50)<br>3 Espadachim + 2 Granadeiro + 2 Veterano + 2 Interceptor (nível 50)<br>2 Atirador de besta + 4 Tecnólogo + 1 Elite + 2 Limpador (nível 50) |
| Floresta | Facção radical da Associação de Proteção aos Pals | 1 a 10 | 6 Fiel (nível 15) |
| Floresta | Linha Dura da Associação de Proteção aos Pals | 11 a 20 | 4 Fiel (nível 20)<br>6 Fiel (nível 20) |
| Floresta | Extremista da Associação de Proteção aos Pals | 21 a 40 | 5 Fiel (nível 32)<br>7 Fiel (nível 32)<br>8 Fiel + 1 Juiz (nível 32) |
| Floresta | Ecoterrorista da Associação de Proteção aos Pals | 41 a 60 | 6 Fiel (nível 42)<br>7 Fiel + 1 Juiz (nível 42)<br>8 Fiel + 2 Juiz (nível 42) |
| Floresta | Unidade de operações da Associação de Proteção aos Pals | 61 a 80 | 7 Fiel + 1 Juiz (nível 50)<br>8 Fiel + 2 Juiz (nível 50)<br>8 Fiel + 4 Juiz (nível 50) |
| Vulcão | Missionários dos Amigos da Chama Eterna | 1 a 10 | 6 Mártir (nível 20) |
| Vulcão | Extremista dos Amigos da Chama Eterna | 11 a 20 | 4 Mártir (nível 26)<br>6 Mártir (nível 26) |
| Vulcão | Escatologista dos Amigos da Chama Eterna | 21 a 40 | 5 Mártir (nível 32)<br>7 Mártir (nível 32)<br>9 Mártir (nível 32) |
| Vulcão | Inquisidores dos Amigos da Chama Eterna | 41 a 60 | 6 Mártir (nível 42)<br>8 Mártir (nível 42)<br>10 Mártir (nível 42) |
| Vulcão | Condenadores dos Amigos da Chama Eterna | 61 a 80 | 8 Mártir (nível 50)<br>10 Mártir (nível 50)<br>12 Mártir (nível 50) |
| Neve | Grupo de exploração da Unidade de Pesquisas Genéticas | 1 a 10 | 6 Agente (nível 38) |
| Neve | Analistas da Unidade de Pesquisas Genéticas | 11 a 20 | 4 Agente (nível 39)<br>6 Agente (nível 39) |
| Neve | Processadores da Unidade de Pesquisas Genéticas | 21 a 40 | 5 Agente (nível 40)<br>7 Agente (nível 40)<br>9 Agente (nível 40) |
| Neve | Elite da Unidade de Pesquisas Genéticas | 41 a 60 | 6 Agente (nível 42)<br>8 Agente (nível 42)<br>10 Agente (nível 42) |
| Neve | Destacamento da Unidade de Pesquisas Genéticas | 61 a 80 | 8 Agente (nível 50)<br>6 Agente (nível 50) + 4 Agente (nível 42)<br>12 Agente (nível 50) |
| Ilha das Cerejeiras | Assassinos do Bando das Flores e da Lua | 1 a 10 | 6 Ninja Inferior (nível 40) |
| Ilha das Cerejeiras | Equipe de reconhecimento do Bando das Flores e da Lua | 11 a 20 | 4 Ninja Inferior (nível 40)<br>4 Ninja Inferior + 2 Ninja Superior (nível 40) |
| Ilha das Cerejeiras | Força de reação rápida do Bando das Flores e da Lua | 21 a 40 | 5 Ninja Inferior (nível 40)<br>7 Ninja Inferior (nível 40)<br>7 Ninja Inferior (nível 40) + 2 Ninja Superior (nível 32) |
| Ilha das Cerejeiras | Tropa de elite do Bando das Flores e da Lua | 41 a 60 | 6 Ninja Inferior (nível 42)<br>6 Ninja Inferior + 2 Ninja Superior (nível 42)<br>8 Ninja Superior + 2 Ninja Inferior (nível 42) |
| Ilha das Cerejeiras | Equipe destacada do Bando das Flores e da Lua | 61 a 80 | 8 Ninja Superior (nível 50)<br>10 Ninja Superior (nível 50)<br>12 Ninja Superior (nível 50) |
| Terra Decaída | Guerreiros Decaídos Itinerantes | 1 a 10 | 6 Guerreiro (nível 50) |
| Terra Decaída | Guerreiros Decaídos Saqueadores | 11 a 20 | 4 Guerreiro (nível 50)<br>2 Guerreiro (nível 50) + 4 Guerreiro (nível 10) |
| Terra Decaída | Salteadores do Povo Decaído | 21 a 40 | 5 Guerreiro (nível 50)<br>7 Guerreiro (nível 50)<br>7 Guerreiro + 2 Elite (nível 50) |
| Terra Decaída | Malfeitores do Povo Decaído | 41 a 60 | 6 Guerreiro (nível 56)<br>8 Guerreiro (nível 56)<br>7 Guerreiro + 3 Elite (nível 56) |
| Terra Decaída | Guerreiros alucinados do Povo Decaído | 61 a 80 | 8 Guerreiro (nível 60)<br>7 Guerreiro + 3 Elite (nível 60)<br>8 Guerreiro + 4 Elite (nível 60) |
| Ilhas do Céu | Prova da Aliança: Prelúdio | 1 a 10 | 6 Executor (nível 60) |
| Ilhas do Céu | Prova da Aliança: Quebra | 11 a 20 | 4 Executor (nível 60)<br>6 Executor (nível 60) |
| Ilhas do Céu | Prova da Aliança: Crise | 21 a 40 | 5 Executor (nível 60)<br>7 Executor (nível 60)<br>9 Executor (nível 60) |
| Ilhas do Céu | Prova da Aliança: Desespero | 41 a 60 | 6 Executor (nível 65)<br>8 Executor (nível 65)<br>10 Executor (nível 65) |
| Ilhas do Céu | Prova da Aliança: Ascensão | 61 a 80 | 8 Executor (nível 70)<br>10 Executor (nível 70)<br>12 Executor (nível 70) |
| Qualquer uma | Investigadores de falsificação de dinheiro | 1 a 80 | 2 Fuzileiro + 2 Guarda + 2 Elite + 2 Lamineiro (nível 80)<br>3 Tecnólogo + 3 Unidade de Choque + 3 Veterano + 3 Lamineiro (nível 80)<br>3 Fuzileiro + 3 Tecnólogo + 3 Limpador + 3 Fogueteiro (nível 80) |

A linha "Qualquer uma" é um caso à parte: segundo a Palpedia, a milícia só investiga bases que construíram a Linha de Montagem de Moeda de Ouro. Vem sempre no nível 80.

### Plataformas de petróleo

Todas são dos Caçadores Clandestinos.

| Plataforma | Coordenadas | Nível dos inimigos | Perigos |
|---|---|---|---|
| Plataforma de Teste | 160, -280 | 15 a 20 | Torretas |
| Plataforma da Ilha Pantanosa | 580, -430 | 55 | Torretas e laser antiaéreo |
| Plataforma de Feybreak | -1730, -1450 | 55 a 58 | Laser, foguetes e o Helicóptero Armado no baú grande |

Os nomes em português das plataformas são tradução minha. Os inimigos voltam quando o jogador se afasta.

### Eventos aleatórios

Pontos do mapa sorteiam uma cena, como cinco Iniciantes cercando um Mammorest ou duas facções brigando entre si. Cada ponto tem 40% de chance e espera 5 minutos para repetir. As cenas de cada inimigo estão no `.txt` dele.

### Masmorras

| Masmorra | Inimigos | Nível |
|---|---|---|
| Caverna da Colina | Caçadores Clandestinos | 1 a 4 |
| Caverna do Vale | Caçadores Clandestinos | 12 a 15 |
| Caverna do Riacho | Fiéis | 20 a 25 |
| Espaço Aéreo do Esplendor Celeste | Executoras (kunoichi) | 65 a 69 |

Mais em [masmorras.md](../masmorras.md).

## Caçadores Clandestinos

Quadrilha que caça e vende Pals ilegalmente, liderada por Zoe. É a facção mais comum: aparece do começo do jogo até as plataformas de nível 58.

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/01%20-%20Iniciante%20-%20corpo.png" width="230" alt="Iniciante"> | [Iniciante dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/01%20-%20Iniciante.txt) | Syndicate Thug | Pistola, Bastão | 3 a 35 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/02%20-%20Atirador%20-%20corpo.png" width="230" alt="Atirador"> | [Unidade atiradora dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/02%20-%20Atirador.txt) | Syndicate Gunner | Fuzil de assalto | 5 a 56 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/03%20-%20Agente%20-%20corpo.png" width="230" alt="Agente"> | [Agente dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/03%20-%20Agente.txt) | Syndicate Hunter | Escopeta | 15 a 56 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/04%20-%20Granadeiro%20-%20corpo.png" width="230" alt="Granadeiro"> | [Unidade granadeira dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/04%20-%20Granadeiro.txt) | Syndicate Grenadier | Granadas de mão | 10 a 56 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/05%20-%20Limpador%20-%20corpo.png" width="230" alt="Limpador"> | [Unidade limpadora dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/05%20-%20Limpador.txt) | Syndicate Cleaner | Lança-chamas | 19 a 57 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/06%20-%20Esmagador%20-%20corpo.png" width="230" alt="Esmagador"> | [Unidade esmagadora dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/06%20-%20Esmagador.txt) | Syndicate Crusher | Metralhadora giratória | 20 a 58 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/07%20-%20Espadachim%20-%20corpo.png" width="230" alt="Espadachim"> | [Espadachim dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/07%20-%20Espadachim.txt) | Syndicate Swordsman | Katana | 35 a 58 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/08%20-%20Atirador%20de%20besta%20-%20corpo.png" width="230" alt="Atirador de besta"> | [Atirador de besta dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/08%20-%20Atirador%20de%20besta.txt) | Syndicate Crossbowman | Besta | 42 a 56 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/09%20-%20Tecn%C3%B3logo%20-%20corpo.png" width="230" alt="Tecnólogo"> | [Tecnólogo dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/09%20-%20Tecn%C3%B3logo.txt) | Syndicate Laser Rifleman | Fuzil laser | 42 a 56 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/10%20-%20Elite%20-%20corpo.png" width="230" alt="Elite"> | [Elite dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/10%20-%20Elite.txt) | Syndicate Elite | Lança-foguetes | 18 a 57 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/11%20-%20Veterano%20-%20corpo.png" width="230" alt="Veterano"> | [Veterano dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/11%20-%20Veterano.txt) | Syndicate Veteran | Lança-granadas | 42 a 56 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/12%20-%20Interceptor%20-%20corpo.png" width="230" alt="Interceptor"> | [Interceptor dos Caçadores Clandestinos](01%20-%20Ca%C3%A7adores%20Clandestinos/12%20-%20Interceptor.txt) | Syndicate Interceptor | Lança-mísseis | 50 a 57 |
| <img src="01%20-%20Ca%C3%A7adores%20Clandestinos/13%20-%20Anci%C3%A3o%20%28chefe%20de%20miss%C3%A3o%29%20-%20corpo.png" width="230" alt="Ancião (chefe de missão)"> | [Ancião](01%20-%20Ca%C3%A7adores%20Clandestinos/13%20-%20Anci%C3%A3o%20%28chefe%20de%20miss%C3%A3o%29.txt) | Elder | Metralhadora giratória | Não informado |

## Associação de Proteção aos Pals

Defende a liberdade dos Pals, mas ataca quem encontra. Liderada por Lily.

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
| <img src="02%20-%20Associa%C3%A7%C3%A3o%20de%20Prote%C3%A7%C3%A3o%20aos%20Pals/01%20-%20Fiel%20-%20corpo.png" width="230" alt="Fiel"> | [Fiel da Associação de Proteção aos Pals](02%20-%20Associa%C3%A7%C3%A3o%20de%20Prote%C3%A7%C3%A3o%20aos%20Pals/01%20-%20Fiel.txt) | Free Pal Alliance Believer | Bastão, Besta | 10 a 50 |
| <img src="02%20-%20Associa%C3%A7%C3%A3o%20de%20Prote%C3%A7%C3%A3o%20aos%20Pals/02%20-%20Juiz%20-%20corpo.png" width="230" alt="Juiz"> | [Juiz da Associação de Proteção aos Pals](02%20-%20Associa%C3%A7%C3%A3o%20de%20Prote%C3%A7%C3%A3o%20aos%20Pals/02%20-%20Juiz.txt) | Free Pal Alliance Judicator | Metralhadora giratória, Porrete gigante | 29 a 50 |

## Amigos da Chama Eterna

Grupo religioso que venera o fogo, liderado por Axel.

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
| <img src="03%20-%20Amigos%20da%20Chama%20Eterna/M%C3%A1rtir%20-%20corpo.png" width="230" alt="Mártir"> | [Mártir dos Amigos da Chama Eterna](03%20-%20Amigos%20da%20Chama%20Eterna/M%C3%A1rtir.txt) | Brothers of the Eternal Pyre Martyr | Fuzil de assalto, Lança-chamas, Lança-granadas, Lança-foguetes, Lança-mísseis | 20 a 50 |

## Milícia Popular

A polícia da ilha, liderada por Marcus. Não ataca à toa: só persegue quem comete um crime com testemunha.

**O que é crime:** atacar ou tentar capturar um NPC pacífico, entrar nas Zonas de Caça Proibida e capturar Pals dentro delas. Dano causado pelos seus Pals não conta como agressão.

**Nível de procurado:** vai de 1 a 5 estrelas. Quanto mais grave o crime, mais fortes os guardas; quanto mais acusações, mais guardas. No nível alto vêm um ou dois helicópteros. As versões de nível 4 e 5 do Fuzileiro causam 30x e 60x de dano e recebem 20% e 2%.

**Como se livrar:** esconder-se até o indicador apagar, voar muito alto, morrer ou, sozinho no mundo, salvar e entrar de novo. Correr não resolve: novos guardas surgem perto do jogador.

**Não vale a pena caçar:** dão só 10% da experiência normal.

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
| <img src="04%20-%20Mil%C3%ADcia%20Popular/01%20-%20Guarda%20-%20corpo.png" width="230" alt="Guarda"> | [Guarda da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/01%20-%20Guarda.txt) | PIDF Guard | Pistola | 30 a 80 |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/02%20-%20Fuzileiro%20-%20corpo.png" width="230" alt="Fuzileiro"> | [Unidade fuzileira da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/02%20-%20Fuzileiro.txt) | PIDF Rifleman | Fuzil de assalto, Besta, Pistola | 80 |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/03%20-%20Elite%20-%20corpo.png" width="230" alt="Elite"> | [Elite da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/03%20-%20Elite.txt) | PIDF Elite | Escopeta | 80 |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/04%20-%20Lamineiro%20-%20corpo.png" width="230" alt="Lamineiro"> | [Lamineiro da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/04%20-%20Lamineiro.txt) | PIDF Blader | Katana | 80 |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/05%20-%20Unidade%20de%20Choque%20-%20corpo.png" width="230" alt="Unidade de Choque"> | [Unidade de Choque da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/05%20-%20Unidade%20de%20Choque.txt) | PIDF Rioter | Besta | 80 |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/06%20-%20Tecn%C3%B3logo%20-%20corpo.png" width="230" alt="Tecnólogo"> | [Tecnólogo da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/06%20-%20Tecn%C3%B3logo.txt) | PIDF Technophile | Fuzil laser | 80 |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/07%20-%20Veterano%20-%20corpo.png" width="230" alt="Veterano"> | [Veterano da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/07%20-%20Veterano.txt) | PIDF Veteran | Lança-granadas | 80 |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/08%20-%20Limpador%20-%20corpo.png" width="230" alt="Limpador"> | [Unidade Limpadora da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/08%20-%20Limpador.txt) | PIDF Cleaner | Lança-chamas | 80 |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/09%20-%20Fogueteiro%20-%20corpo.png" width="230" alt="Fogueteiro"> | [Fogueteiro da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/09%20-%20Fogueteiro.txt) | PIDF Rocketeer | Lança-foguetes | 80 |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/10%20-%20Interceptor%20-%20corpo.png" width="230" alt="Interceptor"> | [Interceptor da Milícia Popular](04%20-%20Mil%C3%ADcia%20Popular/10%20-%20Interceptor.txt) | PIDF Interceptor | Lança-mísseis | Não informado |
| <img src="04%20-%20Mil%C3%ADcia%20Popular/11%20-%20Ex-Delegado%20Detido%20-%20rosto.png" width="64" alt="Ex-Delegado Detido"> | [Ex-Delegado Detido](04%20-%20Mil%C3%ADcia%20Popular/11%20-%20Ex-Delegado%20Detido.txt) | Jailed Ex-Chief | Desarmado | 30 |

## Unidade de Pesquisas Genéticas

Cientistas que fazem experiências com Pals, liderados por Victor.

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
| <img src="05%20-%20Unidade%20de%20Pesquisas%20Gen%C3%A9ticas/Agente%20-%20corpo.png" width="230" alt="Agente"> | [Agente da Unidade de Pesquisas Genéticas](05%20-%20Unidade%20de%20Pesquisas%20Gen%C3%A9ticas/Agente.txt) | PAL Genetic Research Unit Executioner | Fuzil laser, Lança-chamas, Lança-granadas, Lança-mísseis | 20 a 50 |

## Bando das Flores e da Lua

Clã ninja que protege a ilha de Sakurajima, liderado por Saya.

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
| <img src="06%20-%20Bando%20das%20Flores%20e%20da%20Lua/01%20-%20Ninja%20Inferior%20-%20corpo.png" width="230" alt="Ninja Inferior"> | [Ninja Inferior do Bando das Flores e da Lua](06%20-%20Bando%20das%20Flores%20e%20da%20Lua/01%20-%20Ninja%20Inferior.txt) | Moonflower Genin | Katana, Besta, Granadas de mão | 30 a 50 |
| <img src="06%20-%20Bando%20das%20Flores%20e%20da%20Lua/02%20-%20Ninja%20Superior%20-%20corpo.png" width="230" alt="Ninja Superior"> | [Ninja Superior do Bando das Flores e da Lua](06%20-%20Bando%20das%20Flores%20e%20da%20Lua/02%20-%20Ninja%20Superior.txt) | Moonflower Jonin | Katana, Besta, Granadas de mão | 32 a 50 |

## Povo Decaído

Guerreiros da ilha de Feybreak, liderados por Björn. Usam foguetes antiaéreos contra quem chega voando.

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
| <img src="07%20-%20Povo%20Deca%C3%ADdo/01%20-%20Guerreiro%20-%20corpo.png" width="230" alt="Guerreiro"> | [Povo Decaído](07%20-%20Povo%20Deca%C3%ADdo/01%20-%20Guerreiro.txt) | Feybreak Warrior | Fuzil de assalto, Arma corpo a corpo, Lança-granadas | 10 a 60 |
| <img src="07%20-%20Povo%20Deca%C3%ADdo/02%20-%20Elite%20-%20corpo.png" width="230" alt="Elite"> | [Elite do Povo Decaído](07%20-%20Povo%20Deca%C3%ADdo/02%20-%20Elite.txt) | Feybreak Berserker | Lança-mísseis, Lança-foguetes | 50 a 60 |

## Aliança Celeste

Vive nas Ilhas do Céu, liderada por Auri. Tem um único tipo de inimigo.

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
| <img src="08%20-%20Alian%C3%A7a%20Celeste/Executor%20-%20corpo.png" width="230" alt="Executor"> | [Executor da Aliança Celeste](08%20-%20Alian%C3%A7a%20Celeste/Executor.txt) | Azure Covenant Enforcer | Fuzil de assalto | 60 a 70 |

## Procurados

Chefes humanos com recompensa. São agressivos, têm posição fixa no mapa e voltam depois de um tempo que as fontes não informam. Derrotar ou capturar rende **Provas de Conquista de Recompensa**, que são trocadas por itens com o oficial de recompensas da milícia. A primeira vitória sobre cada um também dá pontos de tecnologia antiga.

"Vida na prática" já conta a redução de dano de cada um.

| | Nível | Procurado | Arma | Vida | Vida na prática | Dano | Acompanhado de | Coordenadas |
|---|---|---|---|---|---|---|---|---|
| <img src="09%20-%20Procurados/10%20-%20Scoot%20-%20corpo.png" width="230" alt="Scoot"> | 10 | [Come-e-Foge Scoot](09%20-%20Procurados/10%20-%20Scoot.txt) | Corpo a corpo | 975 | 4.062 | 2x | - | -20, -461 |
| <img src="09%20-%20Procurados/12%20-%20Hawk%20-%20corpo.png" width="230" alt="Hawk"> | 12 | [Caçador de Iniciantes Hawk](09%20-%20Procurados/12%20-%20Hawk.txt) | Fuzil de assalto | 1.040 | 4.333 | 1x | - | 52, -513 |
| <img src="09%20-%20Procurados/15%20-%20Turncoat%20-%20corpo.png" width="230" alt="Turncoat"> | 15 | [Caçadora de Caçadores Turncoat](09%20-%20Procurados/15%20-%20Turncoat.txt) | Pistola | 1.450 | 6.042 | 1x | - | -2, -386 |
| <img src="09%20-%20Procurados/15%20-%20Crash%20-%20corpo.png" width="230" alt="Crash"> | 15 | [Trambiqueiro Crash](09%20-%20Procurados/15%20-%20Crash.txt) | Escopeta | 1.325 | 5.521 | 1,5x | Direhowl (Pal) | -290, -622 |
| <img src="09%20-%20Procurados/16%20-%20Siren%20-%20corpo.png" width="230" alt="Siren"> | 16 | [Amante em Série Siren](09%20-%20Procurados/16%20-%20Siren.txt) | Besta | 1.480 | 6.167 | 1x | - | -266, -394 |
| <img src="09%20-%20Procurados/19%20-%20Jade%20-%20corpo.png" width="230" alt="Jade"> | 19 | [Vigarista Jade](09%20-%20Procurados/19%20-%20Jade.txt) | Escopeta | 1.545 | 7.725 | 1,5x | 2 Mercenários Vigorosos | -323, -117 |
| <img src="09%20-%20Procurados/20%20-%20Grill%20-%20corpo.png" width="230" alt="Grill"> | 20 | [Entrevistador Opressivo Grill](09%20-%20Procurados/20%20-%20Grill.txt) | Metralhadora giratória | 2.720 | 11.333 | 1x | 2 Agentes dos Caçadores Clandestinos | -265, -258 |
| <img src="09%20-%20Procurados/21%20-%20Lasso%20-%20corpo.png" width="230" alt="Lasso"> | 21 | [Ladrão de Gado Lasso](09%20-%20Procurados/21%20-%20Lasso.txt) | Escopeta | 1.655 | 6.896 | 1,5x | Mozzarina (Pal) | -67, -203 |
| <img src="09%20-%20Procurados/23%20-%20Ego%20-%20corpo.png" width="230" alt="Ego"> | 23 | [Esnobe Tagarela Ego](09%20-%20Procurados/23%20-%20Ego.txt) | Besta | 1.190 | 4.958 | 2,5x | - | -13, -89 |
| <img src="09%20-%20Procurados/23%20-%20Dart%20-%20corpo.png" width="230" alt="Dart"> | 23 | [Fumante Ambulante Dart](09%20-%20Procurados/23%20-%20Dart.txt) | Fuzil de assalto | 1.765 | 7.354 | 1,5x | Incineram (Pal) | 261, -218 |
| <img src="09%20-%20Procurados/26%20-%20Dyna%20-%20corpo.png" width="230" alt="Dyna"> | 26 | [Gêmeos Bombardeiros Dyna](09%20-%20Procurados/26%20-%20Dyna.txt) | Granadas de mão | 1.780 | 7.417 | 1x | Tocotoco (Pal) | 349, -6 |
| <img src="09%20-%20Procurados/26%20-%20Mite%20-%20corpo.png" width="230" alt="Mite"> | 26 | [Gêmeos Bombardeiros Mite](09%20-%20Procurados/26%20-%20Mite.txt) | Granadas de mão | 1.780 | 7.417 | 1x | Tocotoco (Pal) | 349, -2 |
| <img src="09%20-%20Procurados/28%20-%20Fumble%20-%20corpo.png" width="230" alt="Fumble"> | 28 | [Mestre da Mancada Fumble](09%20-%20Procurados/28%20-%20Fumble.txt) | Katana | 2.040 | 8.500 | 1x | - | 162, -2 |
| <img src="09%20-%20Procurados/30%20-%20Brick%20-%20corpo.png" width="230" alt="Brick"> | 30 | [Fã Ardente Brick](09%20-%20Procurados/30%20-%20Brick.txt) | Porrete gigante | 4.300 | 17.917 | 3x | - | 76, 96 |
| <img src="09%20-%20Procurados/36%20-%20Phantom%20-%20corpo.png" width="230" alt="Phantom"> | 36 | [Profissional das Fugas Phantom](09%20-%20Procurados/36%20-%20Phantom.txt) | Pistola | 3.160 | 13.167 | 3x | - | 533, 133 |
| <img src="09%20-%20Procurados/37%20-%20Whisper%20-%20corpo.png" width="230" alt="Whisper"> | 37 | [Contador de Spoilers Inveterado Whisper](09%20-%20Procurados/37%20-%20Whisper.txt) | Katana | 3.220 | 13.417 | 1x | - | 413, 590 |
| <img src="09%20-%20Procurados/38%20-%20Flare%20-%20corpo.png" width="230" alt="Flare"> | 38 | [Incendiária Flare](09%20-%20Procurados/38%20-%20Flare.txt) | Lança-chamas | 3.210 | 13.375 | 2x | - | -520, -755 |
| <img src="09%20-%20Procurados/39%20-%20Aloha%20-%20corpo.png" width="230" alt="Aloha"> | 39 | [Amante de Pizza com Abacaxi Aloha](09%20-%20Procurados/39%20-%20Aloha.txt) | Fuzil de assalto | 3.968 | 16.531 | 2x | Wixen (Pal) | -592, -235 |
| <img src="09%20-%20Procurados/40%20-%20Whip%20-%20corpo.png" width="230" alt="Whip"> | 40 | [Déspota Incorrigível Whip](09%20-%20Procurados/40%20-%20Whip.txt) | Fuzil de assalto | 4.050 | 16.875 | 2x | Robinquill Terra (Pal) | 320, 370 |
| <img src="09%20-%20Procurados/41%20-%20Shadow%20-%20corpo.png" width="230" alt="Shadow"> | 41 | [Amante de Magia Negra Shadow](09%20-%20Procurados/41%20-%20Shadow.txt) | Lança-chamas | 3.460 | 14.417 | 2x | - | -432, -453 |
| <img src="09%20-%20Procurados/42%20-%20Skim%20-%20corpo.png" width="230" alt="Skim"> | 42 | [Surrupiador Skim](09%20-%20Procurados/42%20-%20Skim.txt) | Pistola | 3.520 | 23.467 | 5x | - | -91, 145 |
| <img src="09%20-%20Procurados/43%20-%20Quill%20-%20corpo.png" width="230" alt="Quill"> | 43 | [Médico Não Licenciado Bem-Intencionado Quill](09%20-%20Procurados/43%20-%20Quill.txt) | Besta | 4.580 | 45.800 | 10x | Sibelyx (Pal) | -195, 481 |
| <img src="09%20-%20Procurados/45%20-%20Whisk%20-%20corpo.png" width="230" alt="Whisk"> | 45 | [Sequestrador Whisk](09%20-%20Procurados/45%20-%20Whisk.txt) | Fuzil laser | 4.462 | 29.750 | 2x | - | -9, 292 |
| <img src="09%20-%20Procurados/49%20-%20Clint%20-%20corpo.png" width="230" alt="Clint"> | 49 | [Nervoso no Gatilho Clint](09%20-%20Procurados/49%20-%20Clint.txt) | Fuzil de assalto | 4.792 | 19.969 | 5x | - | -362, 318 |
| <img src="09%20-%20Procurados/52%20-%20Nimble%20-%20corpo.png" width="230" alt="Nimble"> | 52 | [Ladra de Oferendas Nimble](09%20-%20Procurados/52%20-%20Nimble.txt) | Fuzil de assalto | 5.040 | 21.000 | 4x | Chillet Ignis (Pal) | -524, 105 |
| <img src="09%20-%20Procurados/53%20-%20Urchin%20-%20corpo.png" width="230" alt="Urchin"> | 53 | [Testador de Espadas Urchin](09%20-%20Procurados/53%20-%20Urchin.txt) | Katana | 5.122 | 21.344 | 1,5x | - | -674, 230 |
| <img src="09%20-%20Procurados/56%20-%20Dazzle%20-%20corpo.png" width="230" alt="Dazzle"> | 56 | [Carente de Aprovação Dazzle](09%20-%20Procurados/56%20-%20Dazzle.txt) | Lança-granadas | 5.370 | 26.850 | 4x | - | -845, -1281 |
| <img src="09%20-%20Procurados/57%20-%20Mimic%20-%20corpo.png" width="230" alt="Mimic"> | 57 | [Falsificador de Dinheiro Mimic](09%20-%20Procurados/57%20-%20Mimic.txt) | Fuzil laser | 5.525 | 36.833 | 16x | - | -1193, -1707 |
| <img src="09%20-%20Procurados/57%20-%20Billy%20-%20corpo.png" width="230" alt="Billy"> | 57 | [Ladrão de Cavalos Billy](09%20-%20Procurados/57%20-%20Billy.txt) | Fuzil de assalto | 5.525 | 36.833 | 12x | Pyrin (Pal) | -1080, -904 |
| <img src="09%20-%20Procurados/57%20-%20Pinch%20-%20rosto.png" width="64" alt="Pinch"> | 57 | [Apoderador de Empréstimos Pinch](09%20-%20Procurados/57%20-%20Pinch.txt) | Pistola | 5.452 | 27.262 | 40x | - | -1173, -1226 |
| <img src="09%20-%20Procurados/57%20-%20Gnaw%20-%20corpo.png" width="230" alt="Gnaw"> | 57 | [Devorador de Gente Gnaw](09%20-%20Procurados/57%20-%20Gnaw.txt) | Fuzil de assalto | 5.452 | 27.262 | 10x | Guerreiros do Povo Decaído | -740, -1003 |
| <img src="09%20-%20Procurados/58%20-%20Cache%20-%20corpo.png" width="230" alt="Cache"> | 58 | [Colecionador de Humanos Cache](09%20-%20Procurados/58%20-%20Cache.txt) | Lança-mísseis | 7.380 | 36.900 | 1,2x | Guerreiros do Povo Decaído | -1387, -1485 |
| <img src="09%20-%20Procurados/59%20-%20Ram%20-%20corpo.png" width="230" alt="Ram"> | 59 | [Invasor Armado Ram](09%20-%20Procurados/59%20-%20Ram.txt) | Metralhadora giratória | 9.362 | 46.812 | 11x | Omascul (Pal) | -1237, -1183 |

## Mercenários e domadores

Quem não pertence a facção: capangas, domadores e personagens que viram inimigos em missões. Há também os [domadores de evento](10%20-%20Mercen%C3%A1rios%20e%20domadores/06%20-%20Domadores%20de%20evento.txt), que as fontes não confirmam se atacam primeiro.

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
| <img src="10%20-%20Mercen%C3%A1rios%20e%20domadores/01%20-%20Mercen%C3%A1rio%20Vigoroso%20-%20corpo.png" width="230" alt="Mercenário Vigoroso"> | [Mercenário Vigoroso](10%20-%20Mercen%C3%A1rios%20e%20domadores/01%20-%20Mercen%C3%A1rio%20Vigoroso.txt) | Sturdy Mercenary | Escopeta | Não informado |
| <img src="10%20-%20Mercen%C3%A1rios%20e%20domadores/02%20-%20Domador%20Efervescente%20-%20corpo.png" width="230" alt="Domador Efervescente"> | [Domador Efervescente](10%20-%20Mercen%C3%A1rios%20e%20domadores/02%20-%20Domador%20Efervescente.txt) | Fiery Pal Tamer | Lança-chamas | Não informado |
| <img src="10%20-%20Mercen%C3%A1rios%20e%20domadores/03%20-%20Domadoras%20G%C3%AAmeas%20-%20corpo.png" width="230" alt="Domadoras Gêmeas"> | [Domadoras Gêmeas](10%20-%20Mercen%C3%A1rios%20e%20domadores/03%20-%20Domadoras%20G%C3%AAmeas.txt) | Gemini Tamers | Escopeta, Fuzil de assalto | Não informado |
| <img src="10%20-%20Mercen%C3%A1rios%20e%20domadores/04%20-%20Fia%20%28miss%C3%A3o%29%20-%20corpo.png" width="230" alt="Fia (missão)"> | [Fia](10%20-%20Mercen%C3%A1rios%20e%20domadores/04%20-%20Fia%20%28miss%C3%A3o%29.txt) | Fia | Fuzil laser | Não informado |
| <img src="10%20-%20Mercen%C3%A1rios%20e%20domadores/05%20-%20Comerciante%20furtivo%20%28miss%C3%A3o%29%20-%20corpo.png" width="230" alt="Comerciante furtivo (missão)"> | [Comerciante furtivo](10%20-%20Mercen%C3%A1rios%20e%20domadores/05%20-%20Comerciante%20furtivo%20%28miss%C3%A3o%29.txt) | Black Marketeer | Metralhadora giratória | Não informado |

## Máquinas

Não são humanos, mas trabalham para eles ou guardam lugares proibidos. Têm muita vida (de 100 a 300 vezes o normal).

| | Inimigo | Nome em inglês | Arma | Nível |
|---|---|---|---|---|
|  | [Helicóptero da Milícia Popular](11%20-%20M%C3%A1quinas/01%20-%20Helic%C3%B3ptero%20da%20Mil%C3%ADcia.txt) | PIDF Drone | Armas da própria máquina | Não informado |
|  | [Arma Secreta dos Caçadores Clandestinos Helicóptero Armado](11%20-%20M%C3%A1quinas/02%20-%20Helic%C3%B3ptero%20Armado.txt) | Syndicate Secret Weapon Attack Chopper | Armas da própria máquina | Não informado |
|  | [Relíquia da Civilização Antiga Drone de Defesa](11%20-%20M%C3%A1quinas/03%20-%20Drone%20de%20Defesa.txt) | Ancient Relic Patrol Drone | Armas da própria máquina | Não informado |

## O que não deu para confirmar

- **Dano real por tiro:** as fontes dão o ataque e o multiplicador, mas não o dano de cada arma na mão do NPC.
- **Nível de algumas versões:** guardas de torre, milícia em perseguição, helicópteros e parte das missões aparecem com traço.
- **Acampamentos:** as fontes listam os guardas de só 13 dos 35 modelos. O nível dos guardas pode ir além do que está aqui.
- **"Fora da lista atual":** versões de invasão que ainda têm ficha, mas não estão em nenhum grupo de invasão da versão atual.
- **Nomes "Ilhas do Céu" e das plataformas** são tradução minha.

## Fontes

- [PalDB: Humans](https://paldb.cc/en/Humans), [Raid](https://paldb.cc/en/Raid), [Enemy Camp](https://paldb.cc/en/Enemy_Camp) e [Incidents](https://paldb.cc/en/Incidents): status, itens, níveis e posições
- [Modelos 3D de Palworld (aqi94)](https://aqi94.github.io/palworld-models/palworld): corpos e armas das imagens
- Fandom: [Factions](https://palworld.fandom.com/wiki/Factions), [Crime](https://palworld.fandom.com/wiki/Crime) e [Base Raids](https://palworld.fandom.com/wiki/Base_Raids)
- palworld.wiki.gg: [Humans](https://palworld.wiki.gg/wiki/Humans), [Crime](https://palworld.wiki.gg/wiki/Crime), [Base Raids](https://palworld.wiki.gg/wiki/Base_Raids), [Bounty Targets](https://palworld.wiki.gg/wiki/Bounty_Targets) e [Oil Rigs](https://palworld.wiki.gg/wiki/Oil_Rigs)
- [Palpedia: Base Raids](https://palpedia.com/guides/base-raids), [allthings.how: procurados](https://allthings.how/palworld-1-0-every-bounty-location-and-level/), [gamever.io: crimes](https://gamever.io/knowledge-base/crime-wanted-level-in-palworld-what-triggers-it-how-to-clear-it), [The Pal Professor: eventos](https://www.thepalprofessor.com/random-events) e [ScalaCube: helicóptero](https://scalacube.com/blog/palworld/attack-chopper-guide-in-palworld)

# Balanceamento: PokeIdle x Palidle

Material de consulta. Nada aqui foi aplicado no Palidle.

- **Fonte do PokeIdle:** https://pokeidle.io (wiki do jogo e arquivos públicos do site), versão 1.595.14, consultado em 29/12/2026.
- **Fonte do Palidle:** `frontend/src/idle/engine.js`, na mesma data.

Como ler os valores do PokeIdle:

| Marca | Significado |
|---|---|
| sem marca | número ou fórmula que está escrito no site |
| **(p)** | valor padrão do site; o servidor pode mandar outro depois do login |
| **(c)** | conta minha, feita a partir das fórmulas |

## 1. Resumo

| Tema | PokeIdle | Palidle hoje |
|---|---|---|
| Abates por nível, mesmo nível (c) | nv 10: 54 · nv 50: 78 · nv 150: 82 · nv 1.000: 345 | nv 10: 14 · nv 50: 34 · nv 100: 49 |
| Captura por tentativa | 0,3% a 10% | 35% a 96% |
| Vida do selvagem | ×5 (p) | sem multiplicador |
| Dano do selvagem | ×1,8 (p) | sem multiplicador |
| Ouro por abate, nv 1 / nv 50 (c) | 36 / 377 | 4 / 102 |
| Derrota | perde 10% do XP do nível | espera 4 s, não perde nada |
| Shiny | 1 em 24.000 | não tem |
| Variação entre iguais | IV, qualidade, potência, shiny | não tem |
| Bosses | 27 + Torre de 100 andares | não tem |

## 2. XP e níveis

**PokeIdle**

- XP total para chegar ao nível L: `50/3 × (L³ − 6L² + 17L − 12)`. Não há nível máximo.
- XP por abate, selvagem de nível n: até o 150, `0,6 × n² + 8`; acima, `13.500 × (n/150)^1,25`.
- Treinador e pokémon têm níveis separados e recebem o mesmo XP. O nível do treinador é o que abre áreas.
- Subir de nível cura toda a vida.

**Palidle**

- XP para o próximo nível: `20 × nível^1,5`.
- XP por abate: `6 + 4 × nível do selvagem`, igual para o Pal e para o jogador.

Abates necessários para subir um nível, contra selvagens do mesmo nível (c):

| Nível | PokeIdle: XP do nível | XP por abate | **Abates** | Palidle: XP do nível | XP por abate | **Abates** |
|---:|---:|---:|---:|---:|---:|---:|
| 2 | 100 | 10 | **10** | 57 | 14 | **4** |
| 5 | 700 | 23 | **30** | 224 | 26 | **9** |
| 10 | 3.700 | 68 | **54** | 632 | 46 | **14** |
| 20 | 17.200 | 248 | **69** | 1.789 | 86 | **21** |
| 35 | 56.200 | 743 | **76** | 4.141 | 146 | **28** |
| 50 | 117.700 | 1.508 | **78** | 7.071 | 206 | **34** |
| 100 | 485.200 | 6.008 | **81** | 20.000 | 406 | **49** |
| 150 | 1.102.700 | 13.508 | **82** | 36.742 | 606 | **61** |
| 500 | 12.425.200 | 60.804 | **204** | 223.607 | 2.006 | **111** |
| 1.000 | 49.850.200 | 144.617 | **345** | 632.456 | 4.006 | **158** |
| 10.000 | 4.998.500.200 | 2.571.696 | **1.944** | 20.000.000 | 40.006 | **500** |

No PokeIdle, o esforço fica quase parado entre o nível 20 e o 150 e só depois volta a crescer.
No Palidle ele cresce devagar o tempo todo. Nas Colinas os selvagens vão do nível 10 até o nível do Pal ativo, então o número real de abates é maior que o da tabela.

### O que multiplica o XP no PokeIdle

Os bônus se multiplicam entre si.

| Bônus | Valor |
|---|---|
| XP Boost do treinador / do pokémon | +50% cada |
| VIP | +50% nos dois |
| Sacrifício | +20% |
| Bônus de live (Twitch/Kick) | +15% |
| Guild | até +15% (guerra +10%, boss +5%) |
| Raid Gigantamax | até +20% XP e +5% farm, por 12 h |
| Boost dos Atrasados | ×500 até o nv 3.000, ×10 depois; acaba no nível do 1.000º do ranking |
| Reservas da equipe | 5% do XP para cada um |
| Casa | 25% a 100% do XP para pokémon guardados |

## 3. Progressão: quando cada área abre

| PokeIdle | Nível do treinador | | Palidle | Nível do jogador | Selvagens |
|---|---:|---|---|---:|---|
| Kanto | 1 | | Campina | 1 | 1 a 3 |
| Outland | 150 | | Bosque | 5 | 5 a 8 |
| Johto | 200 | | Colinas | 10 | 10 até o nível do Pal ativo (mínimo 14) |
| Hoenn | 500 | | | | |
| Sinnoh | 1.000 | | | | |
| Unova | 5.000 | | | | |
| Kalos | 10.000 | | | | |
| Alola | 25.000 | | | | |
| Galar | 40.000 | | | | |
| Paldea | 75.000 | | | | |

São 752 áreas de caça e 1.277 espécies. A Outland tem 40 degraus, do nv 150 (×1) ao nv 65.000 (×20), que multiplicam a chance dos itens raros.

### Ritmo

| | PokeIdle | Palidle |
|---|---|---|
| Tempo por abate | cerca de 3,5 s se cair em um golpe (0,9 golpe + 0,6 troca + 2,0 andar) | 20 a 24 abates por minuto (simulação) |
| Abates por minuto | até cerca de 17 (c) | 20 a 24 |
| Selvagens | ondas de até 16, com 2,6 s entre elas | um a cada 2,4 s, até 9 no mapa |
| Corpo no chão | 30 s | 30 s |

Simulação do Palidle: Bosque em cerca de 1,5 min, Colinas em cerca de 6 min, nível 24–25 aos 30 min e perto do 35 aos 40 min.

## 4. Atributos

**PokeIdle:** `(base + 2 × IV) × nível/100 × qualidade × multiplicadores`. A vida em combate é o atributo HP × 12, com mínimo de 24.

| Fator | Valores |
|---|---|
| IV | 1 a 32 em cada um dos 6 atributos (máximo 192) |
| Qualidade | 0,8 a 1,8 |
| Potência | P1 a P5, sorteada na captura e fixa; multiplica tudo |
| Shiny | ×3 (p) |
| Lendário ou mítico | ×4 |

A qualidade entra com expoente 0,95 em HP e velocidade e 0,8 nos outros atributos.

Chance de cada qualidade:

| Qualidade | Chance | Nome |
|---|---:|---|
| 0,8 – 0,9 | 5% | Fraca |
| 0,9 – 1,0 | 5% | Fraca |
| 1,0 – 1,1 | 34,04% | Comum |
| 1,1 – 1,2 | 20% | Incomum |
| 1,2 – 1,3 | 10% | Incomum |
| 1,3 – 1,4 | 10% | Rara |
| 1,4 – 1,5 | 10% | Rara |
| 1,5 – 1,6 | 5% | Épica |
| 1,7 – 1,8 | 0,67% | Lendária |
| 1,8 | 0,29% | Lendária |

**Palidle**

| Pal | Vida | Ataque | Velocidade |
|---|---:|---:|---:|
| Lamball | ×1,15 | ×0,90 | 38 |
| Cattiva | ×0,95 | ×1,20 | 48 |
| Chikipi | ×0,85 | ×1,00 | 44 |

- Vida do Pal: `(40 + 10 × nível) × vida da espécie`
- Ataque do Pal: `(6 + 2 × nível) × ataque da espécie × (1 + 10% por melhoria) × (1 + 2% por repetido, até +100%)`

## 5. Dano que o jogador causa

**PokeIdle**

1. Base: `((2 × nível/5 + 2) × poder × ataque ÷ defesa) ÷ 50 + 2`
2. Final: `base × 1,5 se o golpe é do mesmo tipo × vantagem de tipo × sorteio de 0,85 a 1,00`

| Vantagem de tipo na caça (p) | Multiplicador |
|---|---:|
| Super efetivo | ×2,5 |
| Super efetivo duplo | ×5,5 |
| Resistido | ×0,33 |

O golpe básico tem poder 30 e sai a cada 2 s (1,68 s com IV máximo de velocidade). Os outros têm recarga conforme o poder (c):

| Poder | 15 | 40 | 60 | 80 | 100 | 150 | 300 | 600 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Recarga | 10 s | 15,9 s | 20,6 s | 25,3 s | 30 s | 33 s | 42 s | 60 s |

**Palidle:** um golpe a cada 0,8 s, com sorteio de 0,85 a 1,15. Não há tipos nem golpes diferentes.

Lamball contra Lamball do mesmo nível, sem melhorias nem repetidos (c):

| Nível | Vida do Pal | Dano por golpe | Vida do selvagem | Golpes | Tempo |
|---:|---:|---:|---:|---:|---:|
| 1 | 57 | 7 | 30 | 5 | 4,0 s |
| 5 | 103 | 14 | 67 | 5 | 4,0 s |
| 10 | 161 | 23 | 113 | 5 | 4,0 s |
| 25 | 334 | 50 | 251 | 5 | 4,0 s |
| 50 | 621 | 95 | 481 | 6 | 4,8 s |

## 6. Dano dos selvagens

**PokeIdle:** mesma fórmula, com vida ×5 (p) e dano ×1,8 (p). O intervalo mínimo entre golpes é de 1,4 s.

**Palidle:** vida `(18 + 8 × nível) × vida da espécie`; dano `(2 + 1,2 × nível) × ataque da espécie` a cada 0,8 s.

Quanto um golpe do selvagem tira da vida, no mesmo nível (c):

| Nível | PokeIdle, golpe de poder 30 | Palidle, Lamball |
|---:|---:|---:|
| 5 | 10,2% | 7,0% |
| 10 | 6,5% | 7,8% |
| 25 | 4,1% | 8,6% |
| 50 | 3,5% | 9,0% |

O exemplo do PokeIdle usa atributo base 80, IV 16 e qualidade 1,1 dos dois lados, sem vantagem de tipo.
No Palidle, uma luta inteira contra um só selvagem do mesmo nível custa de 25% (nv 1) a 54% (nv 50) da vida se não houver melhorias.

## 7. Captura

**PokeIdle:** `0,0075 × (eficiência da bola ÷ fator do estágio) × (1,4 − vida atual ÷ vida máxima)`, sempre entre 0,3% e 10% (p).

- Só se joga bola em quem já caiu, uma vez por corpo. Se falhar, o corpo some.
- O fator depende do estágio de evolução: 2,8669 (1º de três), 3,5745 (meio, ou 1º de dois) e 4,4681 (último, ou não evolui).
- O nível do capturado é limitado a 20, 40 ou 100, conforme o estágio.

| Eficiência da bola | 1º de três | Meio | Último |
|---|---:|---:|---:|
| ×1 (c) | 0,37% (1 em 273) | 0,30% (1 em 333) | 0,30% (1 em 333) |
| ×2 (c) | 0,73% (1 em 137) | 0,59% (1 em 170) | 0,47% (1 em 213) |
| ×4, Ultra Ball (c) | 1,46% (1 em 68) | 1,17% (1 em 85) | 0,94% (1 em 106) |
| ×8, Beast Ball | 2,93% (1 em 34) | 2,35% (1 em 43) | 1,88% (1 em 53) |

As chances da Beast Ball estão escritas no site; a eficiência ×8 eu deduzi delas. A Ultra vale metade da Beast. A eficiência das bolas mais simples não aparece sem login, então ×1 e ×2 são só exemplos.

Mesmo com a melhor bola, são 24 tentativas para ter 50% de chance e 78 para ter 90% (1º de três) (c).

Bônus: Capture Boost ×2, live +15%, Prey +3% a +15%, Torre +5%.

**Palidle:** `1 − (1 − chance da espécie) ÷ força da esfera`

| Esfera | Preço | Força | Lamball | Cattiva | Chikipi |
|---|---:|---:|---:|---:|---:|
| Pal | 15 | 1 | 50% | 35% | 60% |
| Mega | 40 | 1,25 | 60% | 48% | 68% |
| Giga | 90 | 1,6 | 69% | 59% | 75% |
| Hyper | 180 | 2,1 | 76% | 69% | 81% |
| Ultra | 350 | 2,8 | 82% | 77% | 86% |
| Legendary | 700 | 4 | 88% | 84% | 90% |
| Ultimate | 1.300 | 6 | 92% | 89% | 93% |
| Exotic | 2.200 | 10 | 95% | 94% | 96% |

## 8. Shiny (PokeIdle)

| Item | Valor |
|---|---|
| Chance por tentativa de captura | 1 em 24.000 |
| Com Shiny Boost | 1 em 12.000 |
| Atributos | ×3 (p) |
| Proteção contra azar | 50 bolas de volta por hora de boost sem shiny |
| Ovo Shiny | 10 fragmentos |
| Fragmento da Shiny Stone | 0,0004% por abate, só na Outland (p) |

## 9. Ouro, itens e gastos

**Ouro por abate (c):** no PokeIdle, `36 × nível^0,60`; no Palidle, `2 + 2 × nível`.

| Nível | 1 | 5 | 10 | 50 | 100 | 150 | 500 | 1.000 | 5.000 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| PokeIdle | 36 | 95 | 144 | 377 | 572 | 730 | 1.505 | 2.282 | 6.000 |
| Palidle | 4 | 12 | 22 | 102 | 202 | 302 | 1.002 | 2.002 | 10.002 |

Os preços dos dois jogos são diferentes, então compare a curva, não o valor.

**Itens no PokeIdle**

| Item | Chance |
|---|---|
| Pedra de evolução | 0,2% / 0,35% / 0,5%, conforme o estágio |
| Boss Token | 0,01% por abate (1 em 10.000) na Outland 1, até ×20 nos degraus altos (p) |
| Osso de sacrifício | 0,0004% |
| Loot Boost | +40% |
| Taxa do mercado entre jogadores | 15% |

**Melhorias no Palidle (c)**

| Compra nº | Ataque (+10%) | Velocidade (+8%) |
|---:|---:|---:|
| 1 | 50 | 40 |
| 6 | 524 | 419 |
| 11 | 5.498 | máximo é 10 |
| 21 | 604.463 | – |
| 31 | 66.461.400 | – |
| 50 | 502.168.138.831 | – |

## 10. Bosses (PokeIdle)

- São 27, três por região, de Kanto a Paldea. A entrada custa 1 Boss Token.
- O boss luta no nível do pokémon mais forte da equipe, e nunca abaixo do próprio nível.
- Os prêmios mudam todo dia.

O jogo espera 5 pokémon no nível do boss. Se faltar força, o dano recebido triplica por pokémon que falta (c):

| Pokémon no nível do boss | 5 | 4 | 3 | 1 | 1 com metade do nível | 1 muito fraco |
|---|---:|---:|---:|---:|---:|---:|
| Dano recebido | ×1 | ×3 | ×9 | ×81 | ×140 | até ×243 |

| Prêmio | Kanto | Paldea |
|---|---:|---:|
| Fragmento de Mega Stone | 0,65% | 5,85% |
| Fragmento de Mega Shiny Stone | 0,5% | 4,5% |
| Safari Ticket | 0,5% | 4,5% (c) |

O Mystic Ticket, que abre a luta contra lendários, começa em 0,0005% no primeiro nível de boss e ganha +0,0005% por nível acima.

### Torre Eterna

100 andares, uma entrada por dia, com chefe a cada 10. Nada cura lá dentro, exceto uma escolha depois de cada chefe (cura de 15% ou reviver com 5%).

| Andar | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Nível (c) | 400 | 1.280 | 2.160 | 3.920 | 5.680 | 7.440 | 9.860 | 12.280 | 14.700 | 20.000 |
| Entrada (tokens) | 1 | 2 | 3 | 4 | 5 | 6 | – | – | – | 10 |

- Selvagens por andar: 50 até o 29, 30 até o 59 e 20 depois.
- XP ×5. O chefe vale 10 selvagens e tem vida ×2.

## 11. Derrota

| | PokeIdle | Palidle |
|---|---|---|
| Perda | 10% do XP do nível do treinador, quando a equipe toda cai | nada |
| Volta | revive com 10% da vida | 4 s de espera |
| Cura | poções e subir de nível | 4% por segundo andando e subir de nível |

## 12. Outros sistemas do PokeIdle

Podem servir de referência para Sacrifício, Bless, Base e Chocadeira.

**Sacrifício:** dá +20% de XP por um tempo. Só aceita pokémon com nota 3,5 ou mais (20 pontos na 3,5; 50 na 4,0; 220 na 5,0; 1.000 na 6,4).

| Pontos | 50 | 125 | 250 | 500 | 1.000 |
|---|---:|---:|---:|---:|---:|
| Duração | 8 h | 24 h | 60 h | 144 h | 336 h |

**Casas e bicicletas:** o sorteio usa as mesmas raridades.

| Raridade | Chance | Casa: XP dividido | Bicicleta: velocidade na caça |
|---|---:|---:|---:|
| Comum | 74,5% | 25% | +100% |
| Incomum | 20% | 40% | +120% |
| Rara | 5% | 75% | +160% |
| Mítica | 0,5% | 100% | +200% |
| Lendária | 0,005% | 100%, 2 pokémon | +250% |

**Chocadeira:** o ovo garante a potência.

| Ovo | Preço (ouro) | Tempo |
|---|---:|---:|
| P2 | 20.000.000 | 6 h |
| P3 | 120.000.000 | 12 h |
| P4 | 250.000.000 | 24 h |

**Prey:** bônus diário contra uma espécie. O tipo é sorteado (25% cada) e a força também:

| Estrelas | 1 | 2 | 3 | 4 | 5 |
|---|---:|---:|---:|---:|---:|
| Chance | 55% | 30% | 10% | 4,5% | 0,5% |
| Dano ou defesa | 10% | 20% | 30% | 40% | 50% |
| Captura | 3% | 6% | 9% | 12% | 15% |
| Selvagens a mais | 1 | 2 | 3 | 4 | 5 |

**Bestiário:** dano extra contra o tipo da espécie: +0,05% com 25 mil abates, +0,15% com 50 mil e +0,5% com 100 mil.

## 13. O que observar no Palidle

São pontos para você decidir, não mudanças feitas.

1. **A captura é o que mais nos separa do PokeIdle.** Com 35% a 96% por tentativa, a captura automática enche o depósito de 480 em cerca de 40 minutos (simulação).
2. **A Pal Sphere é sempre a mais barata por captura.** Para a Cattiva, sai em média por 43 moedas; com a Ultimate, por cerca de 1.460. As caras só compensam se houver Pals raros que valha a pena não perder.
3. **O máximo de 50 melhorias de ataque não é alcançável.** A 21ª já custa 604 mil moedas, e um abate no nível 35 rende 72.
4. **O começo é rápido.** As três áreas abrem em cerca de 6 minutos e não há nada novo para desbloquear depois do nível 10.
5. **Todos os Pals da mesma espécie são iguais.** No PokeIdle, qualidade, IV, potência e shiny são o motivo para continuar capturando.
6. **Perder não custa nada.** Pode ser uma boa escolha para um jogo leve, mas também tira o risco de ir para uma área difícil.

## 14. O que não deu para obter

Estes números só vêm do servidor, depois do login:

- preço das bolas e eficiência das mais simples;
- chance e bônus exatos de cada potência (P1 a P5);
- nível atual de cada um dos 27 bosses;
- valores ajustados pelo servidor nos itens marcados com **(p)**.

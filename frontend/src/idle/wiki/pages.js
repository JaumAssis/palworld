// Os textos da wiki, nos dois idiomas. Uma função nova do jogo pede uma página aqui, ou um trecho em uma que já existe.
// Marcas: "## " título, "- " item de lista, "1. " item numerado, "@nome" uma tabela de views.jsx, **negrito**, um endereço https:// vira link,
// [[página|texto]] um link e {nome} um número de facts.js. Páginas de uma coisa só: pal:, gear:, mat:, move: e area:, mais o id.
import { DISCORD } from '../links.js'

export const GROUPS = [
  { id: 'start', pages: ['first', 'plan', 'screen', 'questions'] },
  { id: 'hunt', pages: ['fight', 'elements', 'moves', 'catch', 'areas', 'clock', 'weather', 'humans', 'special', 'temperature'] },
  { id: 'pals', pages: ['pals', 'talents', 'team'] },
  { id: 'progress', pages: ['levels', 'missions', 'incubator', 'bless', 'effigies', 'sacrifice', 'shop', 'market', 'automations', 'money', 'server'] },
  { id: 'battles', pages: ['boss', 'tower', 'leaders', 'wanted', 'camps', 'dungeon', 'party', 'pvp', 'colosseum', 'raid'] },
  { id: 'gear', pages: ['equipment', 'pieces', 'materials', 'crafting', 'titles', 'skins'] },
  { id: 'more', pages: ['base', 'storage', 'friends', 'guild', 'guildwar', 'settings', 'fair', 'terms', 'account', 'soon'] },
]

export const PAGES = {
  first: {
    pt: ['Primeiros passos', `
No Palidle os seus Pals caçam **sozinhos** enquanto a aba está aberta. Você escolhe onde caçar, quem luta e o que fazer com o que ganhou. O seu primeiro Pal já começa no nível {starterLevel}, e você começa com {starterCoins} moedas e {starterSpheres} Pal Spheres.
## Faça nesta ordem
1. **Capture até ter {team} Pals.** Clique em um Pal derrotado para jogar uma esfera. Até a sua captura de número {newUntil}, a chance é {newTimes} vezes maior. Veja [[catch|Captura]].
2. **Compre poções** na Loja e ligue "Usar poção" e "Repor poções" no celular. Os Pals não se curam sozinhos. Veja [[automations|Automações]].
3. **Não deixe as esferas acabarem.** Elas estão na [[shop|Loja]]. Com o VIP, o jogo joga e repõe as esferas por você.
4. **Mude de área sempre que abrir uma nova.** Quem libera as áreas é o **seu** nível, e não o do Pal. Veja [[areas|Áreas]].
5. **Leve o elemento certo.** O Mapa mostra o que funciona em cada área. Veja [[elements|Elementos]].
6. **Faça as missões do dia.** Elas dão as [[money|Fichas de chefe]], que você usa mais para a frente. Veja [[missions|Missões]].
7. **Vista o que achar.** As peças dão bônus a todos os seus Pals. Veja [[equipment|Equipamento]].
## Depois disso
A página [[plan|O que fazer em cada nível]] mostra o próximo objetivo. Se um nome parecer estranho, veja [[questions|Dúvidas e palavras do jogo]].`],
    en: ['First steps', `
In Palidle your Pals hunt **on their own** while the tab is open. You choose where to hunt, who fights and what to do with what you earn. Your first Pal already starts at level {starterLevel}, and you start with {starterCoins} coins and {starterSpheres} Pal Spheres.
## Do it in this order
1. **Capture until you have {team} Pals.** Click a defeated Pal to throw a sphere. Up to your capture number {newUntil}, the chance is {newTimes} times higher. See [[catch|Capturing]].
2. **Buy potions** in the Shop and turn on "Use potion" and "Restock potions" on the phone. Pals do not heal on their own. See [[automations|Automations]].
3. **Do not run out of spheres.** They are in the [[shop|Shop]]. With VIP, the game throws and restocks the spheres for you.
4. **Change areas whenever a new one opens.** Areas are unlocked by **your** level, not the Pal's. See [[areas|Areas]].
5. **Bring the right element.** The Map shows what works in each area. See [[elements|Elements]].
6. **Do the daily missions.** They give the [[money|Boss tokens]] you will use later on. See [[missions|Missions]].
7. **Wear what you find.** Pieces give a bonus to all your Pals. See [[equipment|Equipment]].
## After that
The page [[plan|What to do at each level]] shows your next goal. If a word looks strange, see [[questions|Questions and game words]].`],
  },
  plan: {
    pt: ['O que fazer em cada nível', `
O nível que conta aqui é o **do seu personagem**, no painel da esquerda.
## Do nível 1 ao {towerLevel}
- Monte o time de {team} Pals, de elementos diferentes.
- Troque de área a cada nível: no começo abre quase uma por nível.
- Faça as {dailyCount} missões do dia e junte as fichas de chefe.
## A partir do nível {towerLevel}
- Comece a [[tower|Torre]]. São {floors} andares, não gasta ficha, e a primeira vitória em cada um paga {firstClear} vezes mais.
- Enfrente os [[leaders|Líderes]], a partir do nível {leaderLevel}. Também não gastam ficha.
- Entre nas [[dungeon|Masmorras]] todo dia. A descida mais curta custa {costMin} ficha, e o primeiro chefe é de nível {caveBoss}.
- Junte materiais e faça peças na [[crafting|Criação]].
## A partir do nível {bossLevel}
- Os [[boss|Bosses]] abrem um a um. Cada luta gasta 1 ficha. Dali saem os lendários e peças que não caem em outro lugar.
- Vá mais fundo nas Masmorras: o andar {firstTitle} dá o primeiro [[titles|título]].
## Nível {lastLevel} em diante
- A última área abre no nível {lastLevel} e acompanha o seu nível, sem limite.
- Sobram os objetivos longos: o Boss mais forte, o andar {depth} das Masmorras, a [[pals|coleção]] completa, os [[special|Lucky]], as [[talents|medalhas]] e as peças lendárias.
## Travou?
- **O time desmaia muito:** volte uma ou duas áreas, use poções, troque para o elemento com vantagem ou vista peças de defesa e vida.
- **A luta demora:** o seu Pal está fraco para a área, ou no [[temperature|frio ou calor]] sem proteção.
- **Um chefe não cai:** ele bate mais forte em Pals de nível menor que o dele. Suba o nível de quem vai lutar.`],
    en: ['What to do at each level', `
The level that counts here is **your character's**, in the left panel.
## From level 1 to {towerLevel}
- Build a team of {team} Pals with different elements.
- Change areas as you level up: early on, almost every level opens one.
- Do the {dailyCount} daily missions and save the boss tokens.
## From level {towerLevel}
- Start the [[tower|Tower]]. It has {floors} floors, costs no token, and the first win on each pays {firstClear} times more.
- Face the [[leaders|Leaders]], from level {leaderLevel} on. They cost no token either.
- Enter the [[dungeon|Dungeons]] every day. The shortest descent costs {costMin} token, and the first boss is level {caveBoss}.
- Gather materials and make pieces at [[crafting|Crafting]].
## From level {bossLevel}
- The [[boss|Bosses]] open one by one. Each fight costs 1 token. That is where the legendaries come from, and pieces that drop nowhere else.
- Go deeper into the Dungeons: floor {firstTitle} gives the first [[titles|title]].
## Level {lastLevel} and beyond
- The last area opens at level {lastLevel} and follows your level, with no limit.
- What is left are the long goals: the strongest Boss, floor {depth} of the Dungeons, the full [[pals|collection]], the [[special|Lucky ones]], the [[talents|medals]] and the legendary pieces.
## Stuck?
- **The team faints a lot:** go back an area or two, use potions, switch to the element with the advantage or wear defense and health pieces.
- **Fights take too long:** your Pal is weak for the area, or in the [[temperature|cold or heat]] without protection.
- **A boss will not fall:** it hits harder on Pals of a lower level than its own. Level up whoever is going to fight.`],
  },
  screen: {
    pt: ['Onde fica cada coisa', `
## Em cima
- **Presente:** o [[missions|presente diário]]. O número avisa que o de hoje está pronto.
- **Vote e Ganhe:** abre a janela que explica o voto, com o que falta para o próximo prêmio e o botão que leva ao site IdleHub, em outra aba. A cada 2 votos, você ganha um [[money|Orbe de Dragão Valioso]]. O número 1 avisa que você já pode votar; depois do voto, o botão mostra quanto falta para o próximo.
- **Mapa do tesouro:** as suas [[missions|Missões]]. O número avisa quantos prêmios estão prontos.
- **Jetragon e Anubis:** atalhos para o Bless e para a estátua. O número avisa que há algo a fazer.
- **Exclamação:** as novidades de cada atualização.
- **Discord:** abre a janela do servidor do jogo, com o convite e o prêmio de 5 [[money|Orbes]] para quem entra com a conta vinculada.
- **Porta:** sai da conta.
## À esquerda: o seu personagem
- O seu nível, o seu XP e o que você tem: **moedas, Dogecoins, Orbes de Dragão Valiosos e fichas de chefe**. Veja [[money|Moedas e fichas]].
- **Guilda**, **Amigos** e a **armadura**, que abre o [[equipment|Equipamento]].
- A engrenagem das [[settings|Configurações]] e o termômetro da [[temperature|Temperatura]].
- Embaixo, os **seus Pals**. Em cima está quem luta. Para trocar, arraste outro para cima ou use o botão Trocar. Clique em um para ver a ficha.
- Por último, os **efeitos ativos**, com o tempo que falta. O calor e o frio também aparecem ali. Passe o mouse em um para ver o que ele faz.
## No meio: o mapa
- Perto do nome da área fica o [[weather|clima do dia]].
- Ao lado do nome da área, os números da caçada: quantos o Pal em campo derruba e deve derrubar por segundo, a XP por segundo e quantos você já derrotou, capturou e viu ali. O − recolhe.
- Os Pals derrotados aparecem em uma lista. Clique em um para jogar a esfera.
- O botão dourado mostra a **esfera ativa**. O zoom é pelo + e pelo −, pela roda do mouse ou com dois dedos, e fica guardado neste aparelho.
- O botão da tela esconde todos os painéis e deixa só o mapa. Clique de novo para voltar.
- Os quadradinhos embaixo são os [[moves|golpes]] do Pal em campo.
## Embaixo: o menu
- **Base:** cura o time e abre o depósito, o armário, a incubadora e a bancada. Veja [[base|Base]].
- **Palpédia:** os Pals que você já viu e capturou, por ilha ou todos de uma vez, com busca. Os [[humans|humanos]], os [[wanted|Procurados]], as [[camps|facções]] e os [[leaders|Líderes]] também aparecem, só como informação.
- **Mapa:** troca de área.
- **Inventário:** as suas esferas, poções e [[materials|recursos]], a caixa, a coleção, a incubadora, as [[skins|skins]], o Sacrifício, o Bless e a estátua de Anubis.
- **Wiki:** esta aqui.
## À direita: o celular
- **Automações, Diário, Loja, Skins, Batalhas e Guilda.** Dentro de Batalhas ficam Boss, Torre, Líderes, Masmorras, [[pvp|PvP]], [[colosseum|Arena]] e [[raid|Invasão]].
- Logo embaixo, o chat. Ao lado do nome aparecem os ícones, a sigla da guilda e o [[titles|título]] de quem escreveu; dá para desligar em [[settings|Configurações]], Painéis. A aba Avisos mostra capturas, níveis e desmaios.
## Recolher e atalhos
- O **−** no título de cada painel recolhe só ele, e o **+** abre de novo. O jogo lembra da sua escolha.
- No teclado: **B** Base, **P** Palpédia, **M** Mapa, **I** Inventário, **L** Loja, **E** Equipamento, **Q** Missões, **H** esconde os painéis, **+** e **−** mudam o zoom, e de 1 a 5 troca quem luta. A mesma tecla fecha a janela.
## No celular de verdade
No navegador de um celular a tela é outra, e o progresso é o mesmo.
- O mapa ocupa a tela toda, e embaixo fica uma barra com **Equipe, Base, Mapa, Inventário, Celular e Mais**.
- **Equipe** mostra o seu personagem, os seus Pals e os efeitos ativos. **Celular** abre os aplicativos. **Mais** tem as Missões, a Palpédia, os presentes e o resto.
- O chat abre pelo botão dele, e toda janela ocupa a tela inteira. Toque no X para fechar.`],
    en: ['Where everything is', `
## At the top
- **Gift box:** the [[missions|daily gift]]. The number tells you that today's is ready.
- **Vote and Win:** opens the window that explains the vote, with what is left for the next prize and the button that takes you to the IdleHub website, in another tab. Every 2 votes give you one [[money|Precious Dragon Orb]]. The number 1 tells you that you can vote; after the vote, the button shows how long until the next one.
- **Treasure map:** your [[missions|Missions]]. The number tells you how many prizes are ready.
- **Jetragon and Anubis:** shortcuts to Bless and to the statue. The number tells you there is something to do.
- **Exclamation mark:** what is new in each update.
- **Discord:** opens the window of the game server, with the invite and the prize of 5 [[money|Orbs]] for joining with your account linked.
- **Door:** logs you out.
## On the left: your character
- Your level, your XP and what you own: **coins, Dogecoins, Precious Dragon Orbs and Boss tokens**. See [[money|Coins and tokens]].
- **Guild**, **Friends** and the **armor**, which opens [[equipment|Equipment]].
- The [[settings|Settings]] gear and the [[temperature|Temperature]] thermometer.
- Below, **your Pals**. On top is the one fighting. To switch, drag another one up or use the Switch button. Click one to see its sheet.
- Last, the **active effects** with the time left. Heat and cold also show there. Hover over one to see what it does.
## In the middle: the map
- Near the area name is the [[weather|weather of the day]].
- Next to the area name, the hunt numbers: how many the Pal in the field defeats and should defeat per second, the XP per second, and how many you have defeated, captured and seen there. The − folds it.
- Defeated Pals show up in a list. Click one to throw a sphere.
- The golden button shows your **active sphere**. Zoom with + and −, the mouse wheel or two fingers. It is kept on this device.
- The screen button hides every panel and leaves only the map. Click it again to go back.
- The small squares below are the [[moves|moves]] of the Pal in the field.
## At the bottom: the menu
- **Base:** heals the team and opens the storage, the cabinet, the incubator and the bench. See [[base|Base]].
- **Palpedia:** the Pals you have seen and caught, by island or all at once, with search. [[humans|Humans]], the [[wanted|Wanted]], the [[camps|factions]] and the [[leaders|Leaders]] are there too, only as information.
- **Map:** changes areas.
- **Inventory:** your spheres, potions and [[materials|resources]], the box, the collection, the incubator, the [[skins|skins]], the Sacrifice, the Bless and the Anubis statue.
- **Wiki:** this one.
## On the right: the phone
- **Automations, Journal, Shop, Skins, Battles and Guild.** Boss, Tower, Leaders, Dungeons, [[pvp|PvP]], [[colosseum|Arena]] and [[raid|Raid]] are inside Battles.
- Right below it, the chat. Next to the name you see the icons, the guild tag and the [[titles|title]] of whoever wrote; you can turn it off in [[settings|Settings]], Panels. The Alerts tab shows captures, levels and faints.
## Collapsing and shortcuts
- The **−** in each panel title collapses just that one, and the **+** opens it again. The game remembers your choice.
- On the keyboard: **B** Base, **P** Palpedia, **M** Map, **I** Inventory, **L** Shop, **E** Equipment, **Q** Missions, **H** hides the panels, **+** and **−** change the zoom, and 1 to 5 switch who fights. The same key closes the window.
## On a real phone
In a phone browser the screen is different, and the progress is the same.
- The map fills the screen, and below it there is a bar with **Team, Base, Map, Inventory, Phone and More**.
- **Team** shows your character, your Pals and the active effects. **Phone** opens the apps. **More** has the Missions, the Palpedia, the gifts and the rest.
- The chat opens from its own button, and every window fills the screen. Tap the X to close it.`],
  },
  questions: {
    pt: ['Dúvidas e palavras do jogo', `
## Dúvidas
- **O jogo roda com a aba fechada?** Não. Ele roda com a aba aberta, mesmo em segundo plano.
- **Posso jogar em outro aparelho?** Sim, o progresso fica na conta. Só uma aba joga por vez.
- **Por que não consigo ir para a Base?** Durante uma luta a saída espera ela acabar. Clique uma vez e você sai assim que der.
- **Por que o Pal escapou?** Cada Pal derrotado aceita **uma** esfera. Se ela falhar, ele foge. Veja [[catch|Captura]].
- **Para onde foi o Pal que capturei?** Com o time cheio, ele vai para a caixa, no Inventário. Veja [[team|Time, caixa e coleção]].
- **Por que não consigo trocar o time?** Trocar quem luta dá em qualquer lugar. Colocar ou tirar do time é só na [[base|Base]], pelo baú ou pelo Inventário.
- **Como ganho Fichas de chefe?** Em [[missions|missões]]: uma das diárias e a semanal mais difícil. O presente do 7º dia também dá.
- **Para que servem os Dogecoins?** Para abrir mais vagas na [[incubator|Incubadora]], sortear de novo no [[bless|Bless]], entrar de novo nas [[dungeon|Masmorras]] no mesmo dia e comprar a [[skins|skin]] Faxineira.
- **O jogo tem compra com dinheiro de verdade?** Não.
## Palavras do jogo
- **Selvagem:** o Pal que aparece no mapa para lutar.
- **Em campo:** o Pal do seu time que está lutando.
- **Time:** os {team} Pals que vão com você.
- **Caixa:** onde ficam os Pals capturados. **Coleção:** os que você separou para não perder.
- **Talento:** o quanto aquele Pal nasceu melhor que outro da mesma espécie. Veja [[talents|Talentos e medalhas]].
- **Raro da área:** o segundo Pal de cada período, que aparece menos.
- **Lucky e Predador:** versões especiais. Veja [[special|Lucky e Predador]].
- **Boost:** um efeito por tempo, comprado na [[shop|Loja]].
- **Recarga:** o tempo até um golpe poder ser usado de novo.
- **Reinos Selados:** o nome dos andares da [[tower|Torre]].`],
    en: ['Questions and game words', `
## Questions
- **Does the game run with the tab closed?** No. It runs with the tab open, even in the background.
- **Can I play on another device?** Yes, your progress is in your account. Only one tab plays at a time.
- **Why can't I go to the Base?** During a fight, leaving waits until it ends. Click once and you will leave as soon as possible.
- **Why did the Pal escape?** Each defeated Pal takes **one** sphere. If it fails, the Pal runs away. See [[catch|Capturing]].
- **Where did the Pal I caught go?** With a full team, it goes to the box, in the Inventory. See [[team|Team, box and collection]].
- **Why can't I change my team?** You can switch who fights anywhere. Adding to or removing from the team is only in the [[base|Base]], at the chest or in the Inventory.
- **How do I get Boss tokens?** From [[missions|missions]]: one of the dailies and the hardest weekly. The gift of day 7 gives them too.
- **What are Dogecoins for?** To open more slots in the [[incubator|Incubator]], draw again at the [[bless|Bless]], go into the [[dungeon|Dungeons]] again on the same day and buy the Maid [[skins|skin]].
- **Are there real-money purchases?** No.
## Game words
- **Wild:** a Pal that shows up on the map to fight.
- **In the field:** the Pal from your team that is fighting.
- **Team:** the {team} Pals that go with you.
- **Box:** where captured Pals stay. **Collection:** the ones you set aside so you do not lose them.
- **Talent:** how much better that Pal was born than another of its species. See [[talents|Talents and medals]].
- **Rare of the area:** the second Pal of each period, which shows up less.
- **Lucky and Predator:** special versions. See [[special|Lucky and Predator]].
- **Boost:** a timed effect bought in the [[shop|Shop]].
- **Cooldown:** the time until a move can be used again.
- **Sealed Realms:** the name of the [[tower|Tower]] floors.`],
  },
  fight: {
    pt: ['Como funciona a luta', `
O Pal em campo anda até o selvagem mais próximo e luta sozinho. Quando vence, você ganha moedas e XP, e às vezes materiais e peças.
## O que decide o dano
- O **ataque** do seu Pal, que cresce com o nível, o [[talents|talento]] e as medalhas.
- A **defesa** de quem apanha: quanto maior, menos dano leva.
- Os [[elements|elementos]]: vantagem dá {strong}% a mais, e desvantagem, {weak}% a menos.
- O seu [[equipment|equipamento]], que vale para todos os seus Pals.
- A [[temperature|temperatura]], que pode tirar até {lossBig}% do dano.
- Um pouco de sorte: cada ataque varia até 15% para cima ou para baixo.
## Velocidade
Um Pal mais rápido dá mais ataques por segundo e recarrega os golpes mais cedo.
## Vida
- Os Pals **não se curam sozinhos**. Use poções, ou a bancada da [[base|Base]], que é grátis.
- Se um desmaia, entra o próximo do time que está de pé.
- Se **todos** desmaiam, vocês voltam curados para a Base. Você não perde nada.
- Poção não levanta um Pal desmaiado.
## Sair no meio da luta
Nos primeiros {lock} segundos de uma luta, e enquanto ela durar, não dá para trocar de área nem ir para a Base. O jogo guarda o seu pedido e sai quando ela acabar.`],
    en: ['How fighting works', `
The Pal in the field walks to the nearest wild one and fights on its own. When it wins, you get coins and XP, and sometimes materials and pieces.
## What decides the damage
- Your Pal's **attack**, which grows with level, [[talents|talent]] and medals.
- The **defense** of whoever is hit: the higher it is, the less damage it takes.
- The [[elements|elements]]: an advantage deals {strong}% more, and a disadvantage, {weak}% less.
- Your [[equipment|equipment]], which counts for all your Pals.
- The [[temperature|temperature]], which can take away up to {lossBig}% of the damage.
- A little luck: each attack varies up to 15% up or down.
## Speed
A faster Pal attacks more times per second and recharges its moves sooner.
## Health
- Pals **do not heal on their own**. Use potions, or the bench in the [[base|Base]], which is free.
- If one faints, the next one standing in the team comes in.
- If **all** of them faint, you go back to the Base, healed. You lose nothing.
- A potion does not wake up a fainted Pal.
## Leaving in the middle of a fight
In the first {lock} seconds of a fight, and while it lasts, you cannot change areas or go to the Base. The game keeps your request and leaves when it ends.`],
  },
  elements: {
    pt: ['Elementos', `
Um ataque com **vantagem** causa {strong}% a mais de dano. Com **desvantagem**, {weak}% a menos.
@elements
## Bom saber
- No ataque comum vale o melhor elemento **do Pal**. No golpe vale o elemento **do golpe**, que pode ser outro.
- Contra um Pal de dois elementos, as vantagens e desvantagens se multiplicam.
- O Mapa mostra, em cada área, que elementos levar de dia e à noite. A ficha de cada [[pals|Pal]] aqui na wiki também mostra.
- Algumas peças aumentam o dano de um elemento ou protegem de outro.`],
    en: ['Elements', `
An attack with the **advantage** deals {strong}% more damage. With a **disadvantage**, {weak}% less.
@elements
## Good to know
- For the basic attack, the **Pal's** best element counts. For a move, it is the **move's** element, which may be another one.
- Against a Pal with two elements, advantages and disadvantages multiply.
- The Map shows which elements to bring to each area by day and at night. Each [[pals|Pal]] page in this wiki shows it too.
- Some pieces raise the damage of one element or protect you from another.`],
  },
  moves: {
    pt: ['Golpes', `
Além do ataque comum, o Pal usa sozinho até **{moveSlots} golpes**, cada um com a sua recarga.
- Um Pal aprende golpes novos ao subir de nível.
- Se você não escolher, ele usa os {moveSlots} mais fortes que já sabe.
- Para escolher, clique em um golpe embaixo do mapa, ou abra a ficha do Pal e a aba Golpes.
- **Poder 200 vale um ataque comum.** Poder 400 vale dois.
- A recarga da tabela é para um Pal de velocidade média. Os rápidos esperam menos.
- Os golpes são só dos seus Pals: os selvagens e os chefes usam o ataque comum.
## Todos os golpes
São {moves}. Clique em um para ver quem aprende.
@moves`],
    en: ['Moves', `
Besides the basic attack, the Pal uses up to **{moveSlots} moves** by itself, each with its own cooldown.
- A Pal learns new moves as it levels up.
- If you do not choose, it uses the {moveSlots} strongest it knows.
- To choose, click a move below the map, or open the Pal's sheet and the Moves tab.
- **Power 200 equals one basic attack.** Power 400 equals two.
- The cooldown in the table is for a Pal of average speed. Fast ones wait less.
- Only your Pals use moves: wild ones and bosses use the basic attack.
## All moves
There are {moves}. Click one to see who learns it. Many names only exist in Portuguese for now.
@moves`],
  },
  catch: {
    pt: ['Captura', `
Um Pal derrotado fica {body} segundos no chão. Nesse tempo você pode jogar **uma** esfera nele. Ela gira no chão por um instante: se soltar **estrelinhas**, você capturou; se **quebrar ao meio**, ele fugiu.
## O que muda a chance
- A **raridade** da espécie, de 1 a 10 ou mais: quanto maior, mais difícil.
- A **esfera**: as melhores multiplicam a chance.
- O boost de Captura, que multiplica a chance por {catchBoost}. Veja [[shop|Loja]].
- Peças com chance de captura. Veja [[equipment|Equipamento]].
- Até a sua captura de número {newUntil}, a chance é {newTimes} vezes maior.
- O nível do Pal **não** muda a chance. O máximo é {catchMax}%.
## Chance por esfera
@catch
## Chefes
Os lendários do Boss e os da Torre têm uma chance própria, que a esfera também multiplica. Veja [[boss|Boss]] e [[tower|Torre]].`],
    en: ['Capturing', `
A defeated Pal stays on the ground for {body} seconds. In that time you can throw **one** sphere at it. It spins on the ground for a moment: if it lets out **little stars**, you captured it; if it **breaks in half**, the Pal ran away.
## What changes the chance
- The **rarity** of the species, from 1 to 10 or more: the higher, the harder.
- The **sphere**: better ones multiply the chance.
- The Capture boost, which multiplies the chance by {catchBoost}. See [[shop|Shop]].
- Pieces with capture chance. See [[equipment|Equipment]].
- Up to your capture number {newUntil}, the chance is {newTimes} times higher.
- The Pal's level does **not** change the chance. The maximum is {catchMax}%.
## Chance by sphere
@catch
## Bosses
The Boss legendaries and the Tower ones have a chance of their own, which the sphere also multiplies. See [[boss|Boss]] and [[tower|Tower]].`],
  },
  areas: {
    pt: ['Áreas', `
São {areas} áreas, em {biomes} biomas. Cada uma abre em um **nível do seu personagem** e tem quatro Pals: um comum e um raro de dia, e um comum e um raro à noite.
- No Mapa, clique em um bioma do mapa-múndi para ver as áreas dele. O número é o nível em que ele abre.
- Em algumas noites, [[humans|humanos]] tomam uma área.
- O nível dos selvagens acompanha o seu, até 2 acima, dentro da faixa da área.
- Quanto mais alta a área, mais vida e força eles têm, e mais moedas e XP dão.
- A última área não tem limite: ela segue o seu nível.
- Cada área tem as suas peças de equipamento e os materiais do seu ambiente.
Clique em uma área para ver tudo dela.
@areas`],
    en: ['Areas', `
There are {areas} areas, in {biomes} biomes. Each opens at a **level of your character** and has four Pals: a common and a rare one by day, and a common and a rare one at night.
- On the Map, click a biome on the world map to see its areas. The number is the level it opens at.
- On some nights, [[humans|humans]] take over an area.
- Wild levels follow yours, up to 2 above, within the range of the area.
- The higher the area, the more health and strength they have, and the more coins and XP they give.
- The last area has no limit: it follows your level.
- Each area has its own equipment pieces and the materials of its environment.
Click an area to see everything about it.
@areas`],
  },
  humans: {
    pt: ['Humanos', `
Em algumas noites, caçadores clandestinos ou mercenários **tomam uma área**, e aparecem no lugar dos Pals dela até amanhecer.
- Cada área tem {raidedOdds}% de chance de ser tomada em cada noite do jogo. É igual para todos.
- O [[areas|Mapa]] mostra uma marca vermelha no bioma e a lista das áreas tomadas que você já abriu.
- Os caçadores são os mais comuns. Quanto mais alta a área, mais fortes eles são. Os mercenários e domadores são raros.
## Capturar
Dá para capturar com esferas, mas é mais difícil: {humanCatch}% menos chance que um Pal da mesma raridade. Um humano capturado vai para a coleção, e tem nível, status e [[talents|talentos]], como um Pal.
## Para que servem
- **Não entram em campo**, nem no PvP, na Arena ou como invasores.
- No time, ganham a [[levels|XP dividida]] e sobem de nível.
- Todos têm a passiva **Defensor**: na defesa da sua base, na [[raid|Invasão]], somam {defender} pontos ao efeito do posto. Na muralha, por exemplo, {guardCut}% menos dano vira {wallHuman}%. Cabem até {defendersMax}.
- Também podem ir nos esquadrões dos [[camps|Acampamentos]].
- Podem ser vendidos ao mercador ou a outros jogadores, no [[market|Mercado Clandestino]]. Para o mercador, passe o humano da coleção para a caixa. A Auto Venda nunca vende um humano.
- Não vão para o Sacrifício.
@humans`],
    en: ['Humans', `
On some nights, poachers or mercenaries **take over an area**, and show up instead of its Pals until dawn.
- Each area has a {raidedOdds}% chance of being taken over on each game night. It is the same for everyone.
- The [[areas|Map]] shows a red mark on the biome and the list of taken areas you already opened.
- Poachers are the most common. The higher the area, the stronger they are. Mercenaries and tamers are rare.
## Capturing
You can capture them with spheres, but it is harder: {humanCatch}% less chance than a Pal of the same rarity. A captured human goes to the collection, and has a level, stats and [[talents|talents]], like a Pal.
## What they are for
- **They do not take the field**, nor fight in PvP, in the Arena or as raiders.
- In the team, they get the [[levels|shared XP]] and level up.
- All of them have the **Defender** passive: defending your base, in [[raid|Raid]], they add {defender} points to the effect of the post. On the wall, for example, {guardCut}% less damage becomes {wallHuman}%. Up to {defendersMax} fit.
- They can also go in the squads for the [[camps|Camps]].
- They can be sold to the merchant or to other players, in the [[market|Black Market]]. For the merchant, move the human from the collection to the box. Auto Sale never sells a human.
- They cannot be sacrificed.
@humans`],
  },
  wanted: {
    pt: ['Procurados', `
Criminosos **gigantes** com uma recompensa pela cabeça. Ficam no celular, em Batalhas, e abrem no nível {wantedLevel}. Não gastam ficha, e dá para chamar amigos.
- **Procurado do dia:** muda às {claimHour}h de Brasília. A luta dura até {wantedDayTime} minutos.
- **Chefão da semana:** muda no domingo, à meia-noite de Brasília. Tem bem mais vida, e a luta dura até {wantedWeekTime} minutos.
- **Nível do dia:** você escolhe, entre os que já alcançou. Mais alto dá mais moedas e XP. Se ele for {dogeGap} níveis ou mais abaixo do seu, não vem o Dogecoin. No nível 153, por exemplo, o 150 dá, e o 90 não.
- **Nível do chefão:** é sempre o seu, sem escolha. Leve poções, equipamento e, se precisar, amigos. Na sala de um amigo de nível bem menor, você ajuda, mas não ganha nada.
- Cada um se vence uma vez. Se perder, dá para tentar de novo na hora.
- Eles **não se capturam**.
## Recompensa
Vencer liga um efeito: {bountyCoins}% a mais de moedas e {bountyLoot}% a mais de itens deixados pelos Pals. O do dia vale {bountyDay} horas, e o da semana, {bountyWeek}. O tempo soma, até {bountyMax} horas. Além disso, há esferas, Dogecoins e, no da semana, uma Ficha de chefe.`],
    en: ['Wanted', `
**Giant** criminals with a price on their heads. They are on the phone, under Battles, and open at level {wantedLevel}. They cost no token, and you can call friends.
- **Wanted of the day:** changes at {claimHour}:00 in Brasília. The fight lasts up to {wantedDayTime} minutes.
- **Kingpin of the week:** changes on Sunday, at midnight in Brasília. They have much more health, and the fight lasts up to {wantedWeekTime} minutes.
- **Level of the day:** you choose, among those you reached. A higher one gives more coins and XP. If it is {dogeGap} levels or more below yours, there is no Dogecoin. At level 153, for example, 150 gives it, and 90 does not.
- **Level of the kingpin:** always yours, with no choice. Bring potions, equipment and, if needed, friends. In the room of a friend of a much lower level, you help, but earn nothing.
- Each one can be beaten once. If you lose, you can try again right away.
- They **cannot be captured**.
## Bounty
Winning turns on an effect: {bountyCoins}% more coins and {bountyLoot}% more items left by Pals. The one of the day lasts {bountyDay} hours, and the one of the week, {bountyWeek}. The time adds up, to {bountyMax} hours. There are also spheres, Dogecoins and, for the one of the week, a Boss token.`],
  },
  server: {
    pt: ['Bônus do servidor', `
Em alguns momentos, **todos** os jogadores ganham mais ao mesmo tempo. Quem liga é o admin do jogo, sem hora fixa.
- Um letreiro em cima da tela, ao lado do nome do jogo, mostra o que está valendo e quanto falta, um de cada vez. Com o mouse em cima, ele para. Os avisos do admin passam ali também. Cada bônus ocupa um quadrado em Efeitos ativos.
- Um bônus marcado para depois aparece no letreiro até um dia antes, com o tempo que falta para começar.
- Pode ser de XP, de moedas, de itens e peças deixados pelos Pals, de chance de captura, de chance de Lucky ou de chance de ovo.
- Pode valer em tudo ou só em alguns lugares: Caçada, [[boss|Boss]], [[tower|Torre]], [[leaders|Líderes]], [[wanted|Procurados]] ou [[dungeon|Masmorras]]. O letreiro diz onde.
- Ele entra por cima do que você já tem: com 100% de XP, você ganha o dobro do que ganharia. Veja [[levels|Níveis]] e [[special|Lucky e Predadores]].
- Dois ao mesmo tempo somam. A chance de captura nunca passa de {catchMax}%.
- Vale só com o jogo aberto, e não aumenta prêmios fixos, como os das [[missions|missões]].`],
    en: ['Server bonus', `
At times, **every** player earns more at once. The game admin turns it on, at no fixed hour.
- A sign at the top of the screen, next to the game name, shows what is on and how long is left, one at a time. It stops with the mouse over it. Notices from the admin pass there too. Each bonus takes a square in Active effects.
- A bonus set for later shows in the sign up to one day before, with the time left until it starts.
- It can be for XP, coins, items and pieces left by Pals, capture chance, Lucky chance or egg chance.
- It can count everywhere or only in some places: the hunt, [[boss|Boss]], [[tower|Tower]], [[leaders|Leaders]], [[wanted|Wanted]] or [[dungeon|Dungeons]]. The sign says where.
- It goes on top of what you already have: with 100% XP, you earn double what you would. See [[levels|Levels]] and [[special|Lucky and Predators]].
- Two at the same time add up. The capture chance never goes above {catchMax}%.
- It only counts with the game open, and does not raise fixed prizes, like those of the [[missions|missions]].`],
  },
  camps: {
    pt: ['Acampamentos', `
Sete facções de humanos têm um acampamento cada uma. Você manda um **esquadrão** invadir, e ele volta sozinho, mesmo com o jogo fechado. Fica no celular, em Batalhas.
- Vão até {squad}, Pals ou [[humans|humanos]], da sua **coleção**. Eles ficam {campHours} horas fora.
- Dá para ter até {campsOut} esquadrões fora ao mesmo tempo.
- Quem está fora não pode ir para o time nem para a caixa, mas continua defendendo a base.
- Ninguém se machuca nem se perde, e não dá XP.
## Chance de vencer
Com o mesmo poder do acampamento, a chance é de {campEven}%. Cada um com vantagem de [[elements|elemento]] soma {campEdge}%. A tela mostra a chance antes de mandar.
## Prêmios
- Vencer dá moedas e dois materiais, que mudam com a facção.
- Cada vitória deixa o acampamento mais forte e o prêmio maior, até {campTop} vitórias.
- Se perder, volta só {campLost}% das moedas.
@camps`],
    en: ['Camps', `
Seven human factions have a camp each. You send a **squad** to raid it, and it comes back by itself, even with the game closed. It is on the phone, under Battles.
- Up to {squad} go, Pals or [[humans|humans]], from your **collection**. They stay out for {campHours} hours.
- You can have up to {campsOut} squads out at the same time.
- Whoever is out cannot go to the team or the box, but still defends the base.
- Nobody gets hurt or lost, and it gives no XP.
## Chance to win
With the same power as the camp, the chance is {campEven}%. Each one with an [[elements|element]] advantage adds {campEdge}%. The screen shows the chance before you send them.
## Rewards
- Winning gives coins and two materials, which change with the faction.
- Each win makes the camp stronger and the reward bigger, up to {campTop} wins.
- If you lose, only {campLost}% of the coins come back.
@camps`],
  },
  clock: {
    pt: ['Dia e noite', `
O jogo tem o seu próprio relógio, igual para todo mundo. Ele aparece no alto do celular.
- **1 hora de verdade são 12 horas no jogo.** Então o dia dura 1 hora de verdade, e a noite, mais 1.
- O dia vai das 6:00 às 18:00, e a noite, das 18:00 às 6:00.
- À noite os Pals de cada área mudam. Os de Sombra só aparecem nessa hora.
- Passe o mouse no relógio para ver quanto falta para mudar.
- No deserto a diferença é grande: calor de dia e frio à noite. Veja [[temperature|Temperatura]].
A tela escurece à noite. Para deixar sempre claro, desligue "Iluminação pelo horário" nas [[settings|Configurações]]. Os Pals noturnos não mudam com isso.`],
    en: ['Day and night', `
The game has its own clock, the same for everyone. It is at the top of the phone.
- **1 real hour is 12 hours in the game.** So the day lasts 1 real hour, and the night another one.
- Day goes from 6:00 to 18:00, and night from 18:00 to 6:00.
- At night the Pals of each area change. Dark ones only show up then.
- Hover the clock to see how long until it changes.
- In the desert the difference is big: hot by day and cold at night. See [[temperature|Temperature]].
The screen gets dark at night. To keep it always bright, turn off "Lighting by time of day" in [[settings|Settings]]. Night Pals are not affected.`],
  },
  weather: {
    pt: ['Clima do dia', `
Todo dia o mundo inteiro tem um clima, igual para todos. Ele fortalece os Pals de **um elemento**.
- Os Pals desse elemento têm **+{skyBonus}% de ataque e de defesa**.
- Vale em todo lugar e para todo mundo: os seus Pals, os selvagens, os chefes, a [[tower|Torre]], o [[pvp|PvP]], a [[colosseum|Arena]], a [[raid|Invasão]] e os [[camps|Acampamentos]].
- O clima muda às {claimHour}h de Brasília. São {skies}, e cada um aparece uma vez antes de repetirem.
- Veja o de hoje no mapa, perto do nome da área. Passe o mouse ou toque nele para ver o que ele faz e quanto falta para mudar.
- A ficha do Pal já mostra o ataque e a defesa com o clima.
@skies
## Os efeitos na tela
A chuva, os raios de sol, o vento e os outros efeitos aparecem em todos os mapas. Para tirar, desligue "Efeitos do clima" nas [[settings|Configurações]]. O bônus continua valendo.
O clima não muda o frio nem o calor da área. Isso é a [[temperature|Temperatura]].`],
    en: ['Weather of the day', `
Every day the whole world has one weather, the same for everyone. It strengthens the Pals of **one element**.
- Pals of that element have **+{skyBonus}% attack and defense**.
- It counts everywhere and for everyone: your Pals, the wild ones, the bosses, the [[tower|Tower]], [[pvp|PvP]], the [[colosseum|Arena]], [[raid|Raid]] and the [[camps|Camps]].
- The weather changes at {claimHour}:00 in Brasília. There are {skies}, and each one shows up once before they repeat.
- See the one of today on the map, near the area name. Hover or tap it to see what it does and how long until it changes.
- The Pal sheet already shows the attack and defense with the weather.
@skies
## The effects on the screen
The rain, the sun rays, the wind and the other effects show on every map. To remove them, turn off "Weather effects" in [[settings|Settings]]. The bonus still counts.
The weather does not change how cold or hot an area is. That is the [[temperature|Temperature]].`],
  },
  special: {
    pt: ['Lucky e Predador', `
Duas versões especiais podem aparecer em qualquer área, no lugar de um selvagem.
## Lucky
- Aparece 1 vez em cada {luckyOdds}. Ele brilha, e pode tocar um som.
- Tem {luckyHp}% a mais de vida e {luckyAtk}% a mais de ataque e defesa, e nenhum [[talents|talento]] abaixo de {luckyTalent}.
- Paga {luckyReward} vezes mais moedas e XP.
- **Dá para capturar**, mas a chance é {luckyCatch}% menor que a normal da espécie. Vale guardar as melhores esferas para ele.
- Se a caixa estiver cheia, um Pal comum de lá sai para ele entrar.
- O boost de Lucky, da [[shop|Loja]], multiplica por {luckyBoost} a chance de um aparecer.
## Predador
- Aparece 1 vez em cada {predatorOdds}.
- Tem {predatorHp} vezes mais vida e {predatorAtk}% a mais de ataque.
- **Não se captura.** Paga {predatorReward} vezes mais moedas e XP.
- Sempre deixa um [[mat:predator_core|Núcleo de Predador]] e tem chance bem maior de deixar os materiais da espécie.
Nem toda espécie tem essas versões. A ficha de cada [[pals|Pal]] mostra as que existem.`],
    en: ['Lucky and Predator', `
Two special versions can show up in any area, in place of a wild one.
## Lucky
- Shows up 1 time in {luckyOdds}. It shines, and can play a sound.
- Has {luckyHp}% more health and {luckyAtk}% more attack and defense, and no [[talents|talent]] below {luckyTalent}.
- Pays {luckyReward} times more coins and XP.
- **It can be captured**, but the chance is {luckyCatch}% lower than normal for its species. Your best spheres are worth saving for it.
- If the box is full, a common Pal from there leaves to make room.
- The Lucky boost, from the [[shop|Shop]], multiplies by {luckyBoost} the chance of one showing up.
## Predator
- Shows up 1 time in {predatorOdds}.
- Has {predatorHp} times more health and {predatorAtk}% more attack.
- **It cannot be captured.** Pays {predatorReward} times more coins and XP.
- Always leaves a [[mat:predator_core|Predator Core]], and has a much better chance to leave the materials of its species.
Not every species has these versions. Each [[pals|Pal]] page shows the ones that exist.`],
  },
  temperature: {
    pt: ['Temperatura', `
Cada lugar tem a sua temperatura, que muda com a hora do jogo. Se o seu personagem sente frio ou calor, os seus Pals causam menos dano.
- **Frio** ou **quente:** {lossSome}% menos dano.
- **Congelante** ou **escaldante:** {lossBig}% menos dano.
- O número fica **azul** no frio e **vermelho** no calor, e o aviso aparece nos efeitos ativos.
## Como se proteger
Roupas de baixo, amuletos e algumas armaduras têm proteção de frio ou de calor. Cada nível de proteção vale até {guard} °C na direção do confortável. Acima de {mildLow} °C e até {mildHigh} °C não há perda de dano. Proteção demais não atrapalha.
Procure em [[pieces|Todas as peças]], no tipo "Roupa de baixo".
## Temperatura de cada lugar
@temperature`],
    en: ['Temperature', `
Each place has its own temperature, which changes with the game hour. If your character feels cold or hot, your Pals deal less damage.
- **Cold** or **hot:** {lossSome}% less damage.
- **Freezing** or **scorching:** {lossBig}% less damage.
- The number turns **blue** in the cold and **red** in the heat, and a warning shows in the active effects.
## How to protect yourself
Underwear, amulets and some armors protect from cold or heat. Each protection level is worth up to {guard} °C towards the comfortable range. Above {mildLow} °C and up to {mildHigh} °C there is no damage loss. Too much protection does no harm.
Look in [[pieces|All pieces]], under the "Underwear" type.
## Temperature of each place
@temperature`],
  },
  pals: {
    pt: ['Todos os Pals', `
São {pals} espécies. Clique em uma para ver onde aparece, a chance de captura, o que deixa cair, os golpes e contra quem é boa.
Aqui aparecem todas, até as que você ainda não viu. Para ver só as que você já encontrou, use a Palpédia, no menu.
@pals`],
    en: ['All Pals', `
There are {pals} species. Click one to see where it shows up, the capture chance, what it drops, its moves and who it is good against.
All of them are here, even the ones you have not seen. To see only the ones you have found, use the Palpedia, in the menu.
@pals`],
  },
  talents: {
    pt: ['Talentos e medalhas', `
Dois Pals da mesma espécie e do mesmo nível podem ser bem diferentes. Por isso vale capturar de novo.
## Talentos
- Cada Pal nasce com três: **Vida, Ataque e Defesa**, de 0 a 100.
- Os números altos são mais raros, e a chance vale para cada um dos três.
- O bônus só começa no {talentFrom} e cresce até o 100.
- Eles não mudam. Para ter melhores, capture outro.
- Na caixa, o cartão de cada Pal mostra **TAL**, a média dos três.
- O Lucky não tem talento abaixo de {luckyTalent}, e o Pal de ovo, abaixo de {eggTalent}. Por isso os altos saem mais neles.
@talents
## Medalhas
@medals`],
    en: ['Talents and medals', `
Two Pals of the same species and level can be quite different. That is why capturing again is worth it.
## Talents
- Each Pal is born with three: **Health, Attack and Defense**, from 0 to 100.
- High numbers are rarer, and the chance counts for each of the three.
- The bonus only starts at {talentFrom} and grows up to 100.
- They do not change. To get better ones, capture another.
- In the box, each Pal's card shows **TAL**, the average of the three.
- A Lucky has no talent below {luckyTalent}, and a Pal from an egg, none below {eggTalent}. That makes high ones more likely for them.
@talents
## Medals
@medals`],
  },
  team: {
    pt: ['Time, caixa e coleção', `
## Time
- Até **{team} Pals**, contando o que está em campo.
- O Pal **em campo** ganha a XP inteira. Os outros do time, se estiverem de pé, ganham {sharedXp}% dela, sem tirar nada de quem luta.
- Trocar quem luta: arraste, use o botão Trocar ou as teclas de 1 a 5. Dá para fazer em qualquer hora.
- Colocar ou tirar do time: só na **[[base|Base]]**, pelo baú ou pelo Inventário.
## Caixa
- Com o time cheio, os próximos Pals capturados vão para a caixa. Ela fica no Inventário, em Pals.
- Caixa e coleção juntas guardam **{box}**, e até **{boxTop}** com as [[storage|melhorias]].
- Dá para procurar pelo nome, mostrar só um elemento ou só os humanos e ordenar por nome, nível, tipo, ataque, vida, defesa ou talentos. Vale para a caixa, a coleção, a venda e a escolha do time.
- Com tudo cheio, a captura conta para as [[talents|medalhas]], mas o Pal é solto.
## Coleção
- É onde ficam os Pals que você quer **manter**. Passe o mouse em um Pal da caixa e clique na seta para mandar para lá, ou deixe a [[automations|Auto Coleção]] fazer isso.
- Quando chega um Lucky ou um presente e está tudo cheio, sai um Pal comum da caixa. Os da coleção nunca saem.`],
    en: ['Team, box and collection', `
## Team
- Up to **{team} Pals**, counting the one in the field.
- The Pal **in the field** earns the full XP. The others in the team, if they are standing, earn {sharedXp}% of it, taking nothing from the fighter.
- Switching who fights: drag it, use the Switch button or keys 1 to 5. You can do it at any time.
- Adding to or removing from the team: only in the **[[base|Base]]**, at the chest or in the Inventory.
## Box
- With a full team, the next captured Pals go to the box. It is in the Inventory, under Pals.
- Box and collection together hold **{box}**, and up to **{boxTop}** with [[storage|upgrades]].
- You can search by name, show only one element or only the humans and sort by name, level, type, attack, health, defense or talents. It works in the box, the collection, the sale and the team choice.
- When everything is full, the capture counts for the [[talents|medals]], but the Pal is released.
## Collection
- It holds the Pals you want to **keep**. Hover a Pal in the box and click the arrow to send it there, or let [[automations|Auto Collection]] do it.
- When a Lucky or a gift arrives and everything is full, a common Pal leaves the box. The ones in the collection never leave.`],
  },
  levels: {
    pt: ['Níveis e XP', `
Você e o Pal em campo ganham XP **juntos**, a mesma quantidade, cada um no seu nível.
- O **seu** nível abre áreas e Bosses e permite vestir peças melhores.
- O nível do **Pal** aumenta a vida e o ataque dele e ensina golpes.
- **XP compartilhada:** os outros Pals do time que estão de pé ganham {sharedXp}% da XP de quem luta. Um reserva que só acompanha acaba ficando perto de {sharedPoint}% do nível dele. Para passar disso, coloque ele em campo.
- O jogo não tem um nível final perto: a subida é longa de propósito.
## Como subir mais rápido
- Cace na área mais forte que você **aguenta bem**. Vencer rápido vale mais que um selvagem forte que demora.
- Boost de XP: +{xpBoost}%. Veja [[shop|Loja]].
- Pals de raridade maior dão um pouco mais de XP e moedas: 5% por ponto de raridade.
- Nas [[dungeon|Masmorras]] cada Pal dá de 3 a 8 vezes mais.
## Quanto falta
Quantos selvagens **do mesmo nível que você** são precisos para subir, sem contar os bônus.
@xp`],
    en: ['Levels and XP', `
You and the Pal in the field earn XP **together**, the same amount, each at your own level.
- **Your** level opens areas and Bosses and lets you wear better pieces.
- The **Pal's** level raises its health and attack and teaches it moves.
- **Shared XP:** the other Pals in the team that are standing earn {sharedXp}% of the fighter's XP. One that only tags along ends up near {sharedPoint}% of its level. To go beyond that, put it in the field.
- There is no final level nearby: the climb is long on purpose.
## How to level faster
- Hunt in the strongest area you can handle **well**. Winning fast is worth more than a strong wild one that takes long.
- XP boost: +{xpBoost}%. See [[shop|Shop]].
- Rarer Pals give a bit more XP and coins: 5% per point of rarity.
- In the [[dungeon|Dungeons]] each Pal gives 3 to 8 times more.
## How much is left
How many wild Pals **of your own level** it takes to level up, without bonuses.
@xp`],
  },
  missions: {
    pt: ['Missões', `
Abra pelo **mapa do tesouro**, em cima da tela, ao lado do Jetragon. O número avisa quantos prêmios estão prontos. São dois tipos, cada um em uma aba: Caçada e PvP.
- **Diárias:** {dailyCount} de caçada, tiradas de {dailyAll}, e {dailyPvp} de PvP, tiradas de {dailyPvpAll}. Mudam às {claimHour}h de Brasília.
- **Semanais:** {weeklyCount} de caçada e {weeklyPvp} de PvP, sempre as mesmas. Recomeçam na segunda-feira, à meia-noite.
- Clique em Resgatar para receber, ou em "Resgatar tudo". Se esquecer, o jogo entrega o prêmio na virada.
## Missões de PvP
- Contam as lutas do [[pvp|PvP]], da [[colosseum|Arena]] e da [[raid|Invasão]]. Quem conta é o servidor.
- Uma delas pede um Pal do elemento do [[weather|clima do dia]], e outra, {mix} elementos diferentes no time. Um Pal de dois elementos conta os dois.
- Elas não dão XP nem fichas de chefe.
## Fichas de chefe
Todo dia **uma** das diárias dá também {dailyTokens} fichas, quase sempre a mais difícil. A semanal mais difícil dá {weeklyTokens}. Fora isso, só o presente diário dá fichas, então planeje onde gastar: em um [[boss|Boss]] ou nas [[dungeon|Masmorras]].
## Ovos
O ovo vai para a [[incubator|Incubadora]], de um elemento sorteado. Lá você o põe para chocar.
## Presente diário
O presente em cima da tela dá um prêmio por dia. São {giftDays} em sequência, e o último dá {giftTokens} fichas. Depois recomeça.
- O próximo chega às {claimHour}h de Brasília.
- Se faltar um dia, você continua de onde parou.
@gifts
@missions`],
    en: ['Missions', `
Open them with the **treasure map**, at the top of the screen, next to Jetragon. The number tells you how many prizes are ready. There are two types, each in its tab: Hunt and PvP.
- **Daily:** {dailyCount} about hunting, taken from {dailyAll}, and {dailyPvp} about PvP, taken from {dailyPvpAll}. They change at {claimHour}:00 in Brasília.
- **Weekly:** {weeklyCount} about hunting and {weeklyPvp} about PvP, always the same. They restart on Monday, at midnight.
- Click Claim to get the prize, or "Claim all". If you forget, the game delivers it when they renew.
## PvP missions
- Fights in [[pvp|PvP]], the [[colosseum|Arena]] and [[raid|Raid]] count. The server does the counting.
- One of them asks for a Pal of the element of the [[weather|weather of the day]], and another one for {mix} different elements in the team. A Pal with two elements counts both.
- They give no XP and no boss tokens.
## Boss tokens
Every day **one** of the dailies also gives {dailyTokens} tokens, almost always the hardest one. The hardest weekly gives {weeklyTokens}. Other than that, only the daily gift gives tokens, so plan where to spend them: on a [[boss|Boss]] or in the [[dungeon|Dungeons]].
## Eggs
The egg goes to the [[incubator|Incubator]], with a random element. There you put it to hatch.
## Daily gift
The gift box at the top of the screen gives a prize every day. There are {giftDays} in a row, and the last one gives {giftTokens} tokens. Then it starts again.
- The next one arrives at {claimHour}:00 in Brasília.
- If you miss a day, you continue from where you stopped.
@gifts
@missions`],
  },
  incubator: {
    pt: ['Ovos e Incubadora', `
De cada ovo nasce um Pal de nível 1. Você vê o elemento, mas a espécie é surpresa. Alguns Pals **só** existem assim.
## Como chocar
1. Abra a **Incubadora**, no Inventário ou no canto da sua [[base|Base]].
2. Clique em um ovo. Ele vai para a vaga livre.
3. Espere. O ovo normal leva {eggTime} horas e o raro, {rareEggTime}. O tempo passa **mesmo com o jogo fechado**.
4. Clique em **Chocar**. Você precisa de espaço para o Pal, que vai para o time ou para a coleção.
Depois de posto na vaga, o ovo não sai até chocar.
## Vagas
São {nests} vagas, e a primeira já vem aberta. As outras você abre com [[money|Dogecoins]], uma vez só, e ficam para sempre.
@nests
## De onde vêm os ovos
- **Missões:** uma das diárias dá um ovo, e uma das semanais, um raro. Veja [[missions|Missões]].
- **Masmorras:** os baús dos andares mais fundos. Veja [[dungeon|Masmorras]].
- **Pals selvagens:** nas áreas, 1 em cada {eggOdds} derrotados deixa um ovo do elemento dele. Destes, {rareEggOdds}% são raros.
## O que nasce
- O ovo **normal** traz espécies de raridade até {eggLow}. O **raro**, de {eggHigh} em diante.
- Quanto mais rara a espécie, menos ela sai.
- O Pal não tem [[talents|talento]] abaixo de {eggTalent}.
@eggs`],
    en: ['Eggs and Incubator', `
Each egg hatches into a level 1 Pal. You can see the element, but the species is a surprise. Some Pals **only** exist this way.
## How to hatch
1. Open the **Incubator**, in the Inventory or in the corner of your [[base|Base]].
2. Click an egg. It goes to the free slot.
3. Wait. A normal egg takes {eggTime} hours and a rare one, {rareEggTime}. Time runs **even with the game closed**.
4. Click **Hatch**. You need room for the Pal, which goes to the team or the collection.
Once in a slot, the egg does not leave it until it hatches.
## Slots
There are {nests} slots, and the first is already open. You open the others with [[money|Dogecoins]], only once, and they are yours forever.
@nests
## Where eggs come from
- **Missions:** one of the dailies gives an egg, and one of the weeklies, a rare one. See [[missions|Missions]].
- **Dungeons:** the chests on the deeper floors. See [[dungeon|Dungeons]].
- **Wild Pals:** in the areas, 1 in every {eggOdds} defeated leaves an egg of its element. Of these, {rareEggOdds}% are rare.
## What hatches
- A **normal** egg brings species of rarity up to {eggLow}. A **rare** one, from {eggHigh} up.
- The rarer the species, the less it comes out.
- The Pal has no [[talents|talent]] below {eggTalent}.
@eggs`],
  },
  bless: {
    pt: ['Bless', `
A **estátua de Jetragon**, no Inventário, dá uma bênção: um bônus para todos os seus Pals.
- O sorteio decide duas coisas: **qual** é o bônus e **quantas estrelas** ele tem, de 1 a 5. Todos os bônus têm a mesma chance.
- A bênção vale {blessHours} horas. O tempo passa mesmo com o jogo fechado.
- O primeiro sorteio de cada dia é **grátis**. Ele volta às {claimHour}h de Brasília. Depois dele, cada sorteio custa {blessCost} [[money|Dogecoins]].
- Só uma bênção vale por vez. A nova troca a anterior, mesmo que seja pior.
- O tempo **não soma**, nem se vier uma igual: reze de novo a cada dia.
- Ela soma com o [[equipment|equipamento]] e com as [[effigies|efígies]].
@bless`],
    en: ['Bless', `
The **Jetragon statue**, in the Inventory, gives a blessing: a bonus for all your Pals.
- The draw decides two things: **which** bonus it is and **how many stars** it has, from 1 to 5. Every bonus has the same chance.
- A blessing lasts {blessHours} hours. Time runs even with the game closed.
- The first draw of each day is **free**. It comes back at {claimHour}:00 in Brasília. After that, each draw costs {blessCost} [[money|Dogecoins]].
- Only one blessing counts at a time. The new one replaces the old, even if it is worse.
- Time does **not** add up, even if the same one comes: pray again each day.
- It adds up with your [[equipment|equipment]] and the [[effigies|effigies]].
@bless`],
  },
  sacrifice: {
    pt: ['Sacrifício', `
No Inventário, troque Pals repetidos por um giro da **roleta**. Os Pals somem para sempre, dê no que der.
## Como fazer
1. Abra **Sacrifício** e escolha uma espécie que tenha {headsMin} Pals ou mais na caixa.
2. Escolha de {headsMin} a {headsMax} Pals. A roleta vai enchendo e mostra as chances.
3. Clique em **Sacrificar** e confirme.
Só entram Pals da **caixa**. Os da coleção, os do [[team|time]] e os [[special|Lucky]] ficam a salvo. As suas [[talents|medalhas]] não mudam.
## O que pode sair
- **Ato horripilante:** os seus Pals ficam espantados e causam {frightLoss}% menos dano por {frightTime} minutos.
- **Açougueiro:** +{butcherAtk}% de ataque e +{butcherXp}% de XP por {butcherTime} minutos.
- **Itens:** {headItems} de um [[materials|material]] por Pal. Sai um que a espécie deixa e que a [[crafting|bancada]] usa. Se ela não deixa nenhum assim, o material é sorteado.
O tempo passa mesmo com o jogo fechado. Tirar o mesmo efeito de novo **soma o tempo**: duas vezes dão o dobro, até {butcherMax} horas. Isso vale para o bom e para o ruim. No ruim, a **perda também soma**: a segunda vez dá o dobro da perda, até {frightMost}%. A Poção dos pecados, da [[shop|Loja]], pode tirar o ruim.
## As chances
Cada Pal a mais melhora a roleta.
@sacrifice`],
    en: ['Sacrifice', `
In the Inventory, trade repeated Pals for a spin of the **wheel**. The Pals are gone forever, whatever comes out.
## How to do it
1. Open **Sacrifice** and pick a species with {headsMin} Pals or more in the box.
2. Pick {headsMin} to {headsMax} Pals. The wheel fills up and shows the chances.
3. Click **Sacrifice** and confirm.
Only Pals from the **box** can go in. The ones in the collection, in the [[team|team]] and the [[special|Lucky]] ones are safe. Your [[talents|medals]] do not change.
## What can come out
- **Horrifying act:** your Pals get scared and deal {frightLoss}% less damage for {frightTime} minutes.
- **Butcher:** +{butcherAtk}% attack and +{butcherXp}% XP for {butcherTime} minutes.
- **Items:** {headItems} of one [[materials|material]] per Pal. It is one that the species leaves and that the [[crafting|bench]] uses. If it leaves none like that, the material is random.
Time runs even with the game closed. Getting the same effect again **adds up the time**: twice gives double, up to {butcherMax} hours. That goes for the good one and the bad one. On the bad one, the **loss adds up too**: the second time doubles it, up to {frightMost}%. The Potion of Sins, from the [[shop|Shop]], can remove the bad one.
## The chances
Each extra Pal makes the wheel better.
@sacrifice`],
  },
  effigies: {
    pt: ['Efígies e estátua de Anubis', `
Efígies são estatuetas de Pals. Entregue-as à **estátua de Anubis**, no Inventário, e ganhe bônus que ficam **para sempre**.
## Como conseguir
- Nas áreas, 1 em cada {effigyOdds} selvagens derrotados deixa uma. A de Lifmunk cai em qualquer ambiente, e as outras, só nos delas.
- As de Lunaris, Relaxaurus e Yakumo são **raras**: 1 em cada {rareEffigyOdds}, e só onde a tabela mostra.
- A de Mimog não cai. Você ganha uma por espécie, com a primeira [[talents|medalha]] dela, em {mimogAt} capturas.
- Quando você já tem o bastante para o nível máximo de uma, ela para de cair.
- Nas Masmorras e nos chefes não caem efígies.
## O que cada uma faz
@effigies`],
    en: ['Effigies and the Anubis statue', `
Effigies are small Pal statues. Offer them to the **Anubis statue**, in the Inventory, and get bonuses that stay **forever**.
## How to get them
- In the areas, 1 in every {effigyOdds} defeated wild Pals leaves one. The Lifmunk one drops in any environment, and the others only in their own.
- The Lunaris, Relaxaurus and Yakumo ones are **rare**: 1 in every {rareEffigyOdds}, and only where the table shows.
- The Mimog one does not drop. You get one per species, with its first [[talents|medal]], at {mimogAt} catches.
- Once you have enough for the maximum level of one, it stops dropping.
- Dungeons and bosses do not drop effigies.
## What each one does
@effigies`],
  },
  shop: {
    pt: ['Loja', `
A Loja fica no celular. Esferas e poções são pagas com moedas; a aba **Orbes** usa [[money|Orbes de Dragão Valiosos]].
- As esferas vêm em pacotes de {pack}.
- Poções de cura são para o Pal em campo, e não valem nas Masmorras.
- A **Poção dos pecados** custa {sinCost} moedas e não cura: ela tira um debuff de tempo, **sorteado**, com tudo o que ele acumulou. Os debuffs de tempo são os Pals espantados, do [[sacrifice|Sacrifício]], e o Ladrão, da [[raid|Invasão]]. O frio e o calor não contam, porque passam ao sair do lugar. Ela fica no Inventário, em Itens.
@shop
## A aba Orbes
- **Boosts:** de 1 hora a 30 dias. Comprar de novo soma tempo, sem limite, e o efeito continua o mesmo. O tempo só passa durante a caçada: na Base e com o jogo fechado, ele para.
- **Loot:** aumenta em {lootBoost}% as moedas dos derrotados e a chance de achar materiais e equipamento. Não vale para os chefes, nem para ovos e efígies.
- **Garantia do Lucky:** a cada hora do boost de Lucky sem aparecer nenhum, você ganha {sure} Exotic Spheres.
- **Pacotes:** juntam boosts de 24 horas, 7 dias ou 30 dias e custam menos que separados.
- **Exotic Sphere:** só se compra aqui, em pacotes grandes; quanto maior, mais barata cada uma. O **Pacote de Suprimentos** dá {supply} por {supplyCost} Orbes, uma vez por semana, e volta no domingo.
- **VIP:** veja abaixo.
- **Comprar Orbes:** por Pix, na página do Mercado Pago. Esta aba só aparece quando a venda está aberta. Veja [[money|Moedas e fichas]].
- Cada compra feita com Orbes pede uma confirmação e não tem devolução.
@orbs
## VIP
- Dá +{vipXp}% de XP para você e os seus Pals. Ele **multiplica** os boosts: com um boost de XP ligado, o total vai de +{xpBoost}% para +{vipTotal}%.
- Libera duas [[skins|skins]] que só se usam enquanto ele vale.
- O tempo corre sem parar, mesmo com o jogo fechado. Comprar de novo soma os dias.
- Libera as [[automations|automações]] que capturam, viajam, voltam à caçada, guardam e vendem por você, e a fila automática do [[pvp|PvP]]. As de poção são de todos.
## O que comprar primeiro
- No começo, Pal Sphere e Poção Pequena bastam.
- Guarde as esferas caras para [[special|Lucky]], raros e chefes.
- Use um boost quando for deixar o jogo aberto por bastante tempo.
A bandeira no alto da janela da Loja esconde o [[market|Mercado Clandestino]].`],
    en: ['Shop', `
The Shop is on the phone. Spheres and potions are paid with coins; the **Orbs** tab uses [[money|Precious Dragon Orbs]].
- Spheres come in packs of {pack}.
- Healing potions are for the Pal in the field, and do not work in the Dungeons.
- The **Potion of Sins** costs {sinCost} coins and does not heal: it removes a **random** timed debuff, with all the time it had added up. Timed debuffs are the scared Pals, from the [[sacrifice|Sacrifice]], and the Thief, from the [[raid|Raid]]. Cold and heat do not count, because they go away when you leave the place. It is in the Inventory, under Items.
@shop
## The Orbs tab
- **Boosts:** from 1 hour to 30 days. Buying again adds time, with no limit, and the effect stays the same. Time only runs during the hunt: in the Base and with the game closed, it stops.
- **Loot:** raises by {lootBoost}% the coins of defeated Pals and the chance to find materials and equipment. It does not count for bosses, nor for eggs and effigies.
- **Lucky guarantee:** for each hour of the Lucky boost with none showing up, you get {sure} Exotic Spheres.
- **Packs:** they join boosts of 24 hours, 7 days or 30 days and cost less than apart.
- **Exotic Sphere:** sold only here, in big packs; the bigger, the cheaper each one. The **Supply pack** gives {supply} for {supplyCost} Orbs, once a week, and comes back on Sunday.
- **VIP:** see below.
- **Buy Orbs:** with Pix, on the Mercado Pago page. This tab only shows when the sale is open. See [[money|Coins and tokens]].
- Each purchase made with Orbs asks for a confirmation and cannot be returned.
@orbs
## VIP
- It gives +{vipXp}% XP for you and your Pals. It **multiplies** the boosts: with an XP boost on, the total goes from +{xpBoost}% to +{vipTotal}%.
- It unlocks two [[skins|skins]] you can only wear while it is on.
- Time never stops, even with the game closed. Buying again adds the days.
- It unlocks the [[automations|automations]] that capture, travel, go back to the hunt, keep and sell for you, and the auto queue of [[pvp|PvP]]. The potion ones are for everyone.
## What to buy first
- Early on, Pal Spheres and Small Potions are enough.
- Save the expensive spheres for [[special|Lucky ones]], rares and bosses.
- Use a boost when you are going to leave the game open for a while.
The flag at the top of the Shop window hides the [[market|Black Market]].`],
  },
  market: {
    pt: ['Mercado Clandestino', `
Na [[shop|Loja]], clique na bandeira de pirata. A Loja gira e aparece o mercador, que compra Pals e guarda os anúncios dos jogadores.
## Comprar
- Cada anúncio mostra nível, qualidade, talentos, nível de captura e preço. Dá para procurar pelo nome e mudar a ordem.
- O Pal comprado chega em segundos, na sua coleção. Se o time tiver vaga, vai para ele.
- Só dá para comprar Pals até {levelOver} níveis acima do seu.
- Um Pal comprado não conta como captura para as [[talents|medalhas]].
## Anunciar
1. Abra **Meus anúncios** e clique em **Nova venda**.
2. Escolha um Pal do depósito e o preço, em moedas, Dogecoins ou os dois.
3. Quando alguém comprar, o pagamento chega sozinho, mesmo que você esteja fora do jogo.
São até {listingsMax} anúncios por vez. Você pode tirar o Pal da venda quando quiser. Depois de {listingDays} dias sem comprador, ele volta. O mercado não cobra taxa.
## Vender ao mercador
O mercador paga na hora por Pals da **caixa**. O botão **Vender**, no depósito, faz o mesmo. Os da coleção e os do time ficam a salvo. O preço depende de:
- **Nível de captura:** o nível em que o Pal foi capturado. Treinar não aumenta o valor. Um Lamball capturado no 40 vale muito mais do que um capturado no 3 e treinado.
- **Qualidade:** a média dos três [[talents|talentos]], de Fraca a Perfeita.
- **Espécie:** quanto mais difícil de capturar, mais vale.
- **Lucky:** vale {luckyWorth} vezes mais.
A ficha do Pal mostra o valor. Nos Pals que você já tinha antes do mercado existir, vale o menor nível em que a espécie aparece.
## Quanto vale um Lamball
@market`],
    en: ['Black Market', `
In the [[shop|Shop]], click the pirate flag. The Shop spins and the merchant shows up, who buys Pals and keeps the players' listings.
## Buying
- Each listing shows level, quality, talents, capture level and price. You can search by name and change the order.
- The Pal you buy arrives in seconds, in your collection. If the team has a free slot, it goes there.
- You can only buy Pals up to {levelOver} levels above yours.
- A Pal you buy does not count as a capture for the [[talents|medals]].
## Listing
1. Open **My listings** and click **New sale**.
2. Pick a Pal from storage and the price, in coins, Dogecoins or both.
3. When someone buys it, the payment arrives on its own, even if you are away from the game.
You can have up to {listingsMax} listings at a time. You can take the Pal down whenever you want. After {listingDays} days without a buyer, it comes back. The market charges no fee.
## Selling to the merchant
The merchant pays right away for Pals from the **box**. The **Sell** button, in storage, does the same. The ones in the collection and in the team are safe. The price depends on:
- **Capture level:** the level the Pal was captured at. Training does not raise the value. A Lamball captured at 40 is worth much more than one captured at 3 and trained.
- **Quality:** the average of the three [[talents|talents]], from Poor to Perfect.
- **Species:** the harder to capture, the more it is worth.
- **Lucky:** worth {luckyWorth} times more.
The Pal sheet shows the value. For Pals you had before the market existed, it uses the lowest level where the species appears.
## What a Lamball is worth
@market`],
  },
  automations: {
    pt: ['Automações', `
Clique em Automações no celular: abre uma janela com a lista de um lado e os ajustes do outro.
**Usar poção** e **Repor poções** são de todos. As outras são do VIP, que está na aba Orbes da [[shop|Loja]]. Sem ele, elas ficam paradas, mas o que você ajustou continua guardado e volta a valer quando o VIP voltar.
## Na caçada
- **Esfera:** joga a esfera ativa em cada Pal derrotado.
- **Repor esferas:** compra a esfera ativa quando ela acaba. Você escolhe quantas. A Exotic Sphere não é reposta, porque só se compra com Orbes.
- **Usar poção:** cura o Pal em campo quando a vida chega na porcentagem que você escolher, de {potionMin}% a {potionMax}%.
- **Repor poções:** compra a poção escolhida quando ela acaba.
## Caçada automática
Leva você para a área em que o Pal em campo mais ganha **XP por segundo**. Um selvagem fraco que cai em 2 segundos pode render mais que um forte que leva 10.
- Só escolhe entre as [[areas|áreas]] que o seu nível de jogador já abriu.
- A conta usa os status, os golpes, os elementos, o equipamento e a temperatura. Aparece no máximo um selvagem a cada {spawnEvery} segundos, então um Pal muito forte rende mais em áreas mais altas.
- Pula as áreas perigosas, em que o Pal aguenta menos de {endure} lutas seguidas. Com Usar poção ligada, bastam {endurePotion}, se as poções gastarem até {potionShare}% das moedas ganhas ali.
- Se todas forem perigosas, fica na que o Pal aguenta mais.
- Confere a cada {huntCheck} segundos e só viaja no fim da luta. Se você escolher outra área no Mapa, ela se desliga.
## Voltar à caçada
Quando o time todo desmaia, ele acorda curado na [[base|base]] e volta a caçar sozinho depois de {returnTime} segundos. Sem ela, o time espera na base até você voltar.
- Com a Caçada automática ligada, volta para a melhor área. Sem ela, para a mesma.
- O botão **Ficar na base** cancela. Se você foi para a base por vontade própria, ela não tira você de lá.
## Auto Coleção
Quando você captura um Pal com o [[team|time]] cheio, ele iria para a caixa. Se passar em **uma** das regras ligadas, vai direto para a coleção:
- **Chefes:** capturados de um [[boss|Boss ou da Torre]].
- **Lucky:** todo [[special|Lucky]].
- **Espécie nova:** o primeiro que você captura de cada espécie.
- **Raridade:** do número que você escolher para cima.
- **Qualidade:** a média dos três [[talents|talentos]], de Comum a Perfeita.
- **Talentos:** um mínimo para vida, ataque e defesa. O Pal precisa alcançar todos os que você marcar.
Mude as regras e clique em **Salvar**. O botão **Guardar agora** leva os que já estão na caixa e passam nelas.
## Auto Venda
Vende na hora, pelo [[market|preço do mercador]], os Pals capturados que iriam para a caixa. Um Pal vendido não volta, então ajuste antes as regras da Auto Coleção.
- Nunca vende Lucky, humanos, chefes, qualidade Perfeita, o primeiro de cada espécie, presentes e Pals de ovos.
- Não mexe em quem já está na caixa.
- As capturas continuam contando para as [[talents|medalhas]].
## Cuidados
- A reposição gasta as suas moedas sem perguntar. Se quiser juntar, desligue.
- A esfera automática usa a esfera **ativa**, inclusive as caras. Troque a ativa no botão dourado do mapa.
- As automações não funcionam com a aba fechada.`],
    en: ['Automations', `
Click Automations on the phone: it opens a window with the list on one side and the settings on the other.
**Use potion** and **Restock potions** are for everyone. The others are part of VIP, in the Orbs tab of the [[shop|Shop]]. Without it, they stay stopped, but what you set is kept and works again when VIP is back.
## While hunting
- **Sphere:** throws the active sphere at every defeated Pal.
- **Restock spheres:** buys the active sphere when it runs out. You choose how many. The Exotic Sphere is not restocked, because it is sold only for Orbs.
- **Use potion:** heals the Pal in the field when its health reaches the percentage you choose, from {potionMin}% to {potionMax}%.
- **Restock potions:** buys the chosen potion when it runs out.
## Auto Hunt
Takes you to the area where the Pal in the field earns the most **XP per second**. A weak wild Pal that falls in 2 seconds can be worth more than a strong one that takes 10.
- It only chooses among the [[areas|areas]] your player level has already opened.
- The math uses stats, moves, elements, equipment and temperature. At most one wild Pal shows up every {spawnEvery} seconds, so a very strong Pal earns more in higher areas.
- It skips dangerous areas, where the Pal can take fewer than {endure} fights in a row. With Use potion on, {endurePotion} are enough, if the potions cost up to {potionShare}% of the coins earned there.
- If they are all dangerous, it stays in the one the Pal can take the longest.
- It checks every {huntCheck} seconds and only travels at the end of a fight. If you choose another area on the Map, it turns itself off.
## Back to the hunt
When the whole team faints, it wakes up healed at the [[base|base]] and goes back to hunting by itself after {returnTime} seconds. Without this, the team waits at the base until you come back.
- With Auto Hunt on, it goes to the best area. Without it, to the same one.
- The **Stay at the base** button cancels it. If you went to the base on your own, it does not take you away.
## Auto Collection
When you capture a Pal with a full [[team|team]], it would go to the box. If it passes **one** of the rules that are on, it goes straight to the collection:
- **Bosses:** captured from a [[boss|Boss or the Tower]].
- **Lucky:** every [[special|Lucky]].
- **New species:** the first one you capture of each species.
- **Rarity:** from the number you choose up.
- **Quality:** the average of the three [[talents|talents]], from Common to Perfect.
- **Talents:** a minimum for health, attack and defense. The Pal must reach every one you set.
Change the rules and click **Save**. The **Keep them now** button takes the ones already in the box that pass them.
## Auto Sale
Sells right away, at the [[market|merchant's price]], the captured Pals that would go to the box. A sold Pal does not come back, so set the Auto Collection rules first.
- Never sells Lucky, humans, bosses, Perfect quality, the first of each species, gifts and Pals from eggs.
- Does not touch whoever is already in the box.
- Captures still count for the [[talents|medals]].
## Watch out
- Restocking spends your coins without asking. If you want to save up, turn it off.
- The automatic sphere uses the **active** one, expensive ones included. Change it on the golden button on the map.
- Automations do not work with the tab closed.`],
  },
  money: {
    pt: ['Moedas, fichas, Dogecoins e Orbes', `
## Moedas
- **Como ganhar:** cada Pal derrotado, missões, baús das Masmorras, e vendendo peças, materiais e Pals. O nível da [[guild|guilda]] aumenta as dos derrotados.
- **Onde usar:** na [[shop|Loja]], na [[crafting|Criação]], no [[market|Mercado Clandestino]] e nas doações para a guilda.
## Fichas de chefe
- **Como ganhar:** em [[missions|missões]] e no presente diário. Uma diária dá {dailyTokens}, a semanal mais difícil, {weeklyTokens}, e o presente do último dia, {giftTokens}.
- **Onde usar:** cada luta de [[boss|Boss]] custa 1. As [[dungeon|Masmorras]] custam de {costMin} a {costMax}, conforme até onde você quer descer.
## Dogecoins
- **Como ganhar:** missões, baús das Masmorras, metas da guilda e a primeira vitória contra cada um dos [[leaders|Líderes]].
- **Onde usar:** para abrir vagas na [[incubator|Incubadora]] para sortear de novo no [[bless|Bless]], para entrar de novo nas [[dungeon|Masmorras]] no mesmo dia e para a skin Faxineira, que custa {maidDoge}. É só um item do jogo, sem valor em dinheiro.
## Orbes de Dragão Valiosos
- **Como ganhar:** votando no Palidle, no site IdleHub. Clique em Vote e Ganhe, em cima da tela, e depois em Votar no IdleHub. A cada 2 votos, você ganha 1. Cada nickname pode votar uma vez a cada 24 horas, e os votos não precisam ser em dias seguidos. A janela mostra se você já tem 1 dos 2. O Orbe chega sozinho, com o jogo aberto ou na próxima vez que você entrar.
- **No Discord:** entre no servidor do Palidle com a conta vinculada e ganhe 5, uma vez por conta do jogo e por conta do Discord. O botão do Discord, em cima da tela, mostra os passos.
- **Como comprar:** na Loja, aba Orbes, em Comprar Orbes, quando a venda está aberta. Só para quem tem 18 anos ou mais. Escolha um pacote ou escreva a quantidade, de {saleMin} a {saleMax}: quanto mais, mais barato cada Orbe. Você paga por Pix na página do Mercado Pago, e os Orbes chegam sozinhos, como um presente. A página de pagamento vale por 1 hora.
- **Devolução:** em até 7 dias, se os Orbes dessa compra não foram gastos. Peça em Configurações, na aba Suporte. As regras estão nos [[terms|Termos de Uso]].
- **Onde usar:** no app Skins, para comprar [[skins|skins]], na aba Orbes da [[shop|Loja]], para VIP, boosts e Exotic Spheres, e no cofre da [[guild|guilda]]. Não dá para vender nem trocar com outros jogadores.`],
    en: ['Coins, tokens, Dogecoins and Orbs', `
## Coins
- **How to get:** every defeated Pal, missions, Dungeon chests, and selling pieces, materials and Pals. The [[guild|guild]] level raises the ones from defeated Pals.
- **Where to use:** in the [[shop|Shop]], at [[crafting|Crafting]], at the [[market|Black Market]] and in donations to the guild.
## Boss tokens
- **How to get:** from [[missions|missions]] and the daily gift. One daily gives {dailyTokens}, the hardest weekly gives {weeklyTokens}, and the gift of the last day gives {giftTokens}.
- **Where to use:** each [[boss|Boss]] fight costs 1. The [[dungeon|Dungeons]] cost from {costMin} to {costMax}, depending on how deep you want to go.
## Dogecoins
- **How to get:** missions, Dungeon chests, guild goals and the first win against each of the [[leaders|Leaders]].
- **Where to use:** to open slots in the [[incubator|Incubator]] to draw again at the [[bless|Bless]], to go into the [[dungeon|Dungeons]] again on the same day and for the Maid skin, which costs {maidDoge}. It is only a game item, with no money value.
## Precious Dragon Orbs
- **How to get:** by voting for Palidle on the IdleHub website. Click Vote and Win, at the top of the screen, and then Vote on IdleHub. Every 2 votes give you 1. Each nickname can vote once every 24 hours, and the votes do not need to be on days in a row. The window shows if you already have 1 of the 2. The Orb arrives by itself, with the game open or the next time you log in.
- **On Discord:** join the Palidle server with your account linked and get 5, once per game account and per Discord account. The Discord button, at the top of the screen, shows the steps.
- **How to buy:** in the Shop, Orbs tab, in Buy Orbs, when the sale is open. Only for people 18 or older. Pick a pack or write the amount, from {saleMin} to {saleMax}: the more, the cheaper each Orb. You pay with Pix on the Mercado Pago page, and the Orbs arrive by themselves, as a gift. The payment page lasts 1 hour.
- **Refund:** within 7 days, if the Orbs of that purchase were not spent. Ask in Settings, in the Support tab. The rules are in the [[terms|Terms of Use]].
- **Where to use:** in the Skins app, to buy [[skins|skins]], in the Orbs tab of the [[shop|Shop]], for VIP, boosts and Exotic Spheres, and in the vault of the [[guild|guild]]. They cannot be sold or traded with other players.`],
  },
  boss: {
    pt: ['Boss', `
São {bosses} chefes, no celular, em Batalhas. Cada luta gasta **1 ficha**, ganhando ou perdendo.
- Cada chefe só aceita jogadores do nível dele em diante.
- Ele bate mais forte em Pals de nível menor: com metade do nível dele, o dobro do dano. O limite é 4 vezes.
- Além do ataque comum, ele usa os golpes da espécie, como os seus Pals, e cada golpe dele vem com o dobro da força. Vale também na Torre, nos [[leaders|Líderes]] e nos chefes das [[dungeon|Masmorras]].
- O dano dele aparece em vermelho, e o dos golpes, em laranja. Um Pal com vantagem de elemento sofre menos e derruba mais rápido.
- O time todo luta. Poções valem.
- Se todos desmaiam ou o tempo acaba, vocês voltam para a Base.
- No fim, uma janela mostra o que você ganhou, enquanto a caçada continua atrás dela.
- Todo chefe deixa materiais raros, e tem {bossOdds}% de chance de deixar uma peça, se ele tiver alguma.
## Lendários
{legendTime} minutos de luta. Depois da vitória, jogue uma esfera: a chance de base é {legendCatch}%. Voltam depois de {legendWait} horas.
## Chefes de raid
{raidTime} minutos de luta. Não se capturam, mas há {raidEgg}% de chance de ganhar um **filhote de nível 1**. Voltam depois de {raidWait} horas.
@boss`],
    en: ['Boss', `
There are {bosses} bosses, on the phone, under Battles. Each fight costs **1 token**, win or lose.
- Each boss only takes players of its level or higher.
- It hits harder on lower-level Pals: at half its level, double damage. The limit is 4 times.
- Besides the normal attack, it uses the moves of its species, like your Pals, and each of its moves has double power. This is also true in the Tower, for [[leaders|Leaders]] and for the bosses of the [[dungeon|Dungeons]].
- Its damage shows in red, and the damage of moves, in orange. A Pal with the element advantage takes less and wins faster.
- The whole team fights. Potions work.
- If all of them faint or time runs out, you go back to the Base.
- At the end, a window shows what you got, while the hunt goes on behind it.
- Every boss leaves rare materials, and has a {bossOdds}% chance to leave a piece, if it has any.
## Legendaries
A {legendTime}-minute fight. After winning, throw a sphere: the base chance is {legendCatch}%. They return after {legendWait} hours.
## Raid bosses
A {raidTime}-minute fight. They cannot be captured, but there is a {raidEgg}% chance of a **level 1 baby**. They return after {raidWait} hours.
@boss`],
  },
  tower: {
    pt: ['Torre', `
A Torre reúne os **Reinos Selados**: {floors} andares, um chefe em cada. **Não gasta ficha.**
- Vencer um andar abre o próximo.
- {floorTime} minutos de luta, com o time todo. Poções valem.
- O chefe bate mais forte em Pals de nível menor que o dele.
- A primeira vitória em cada andar paga {firstClear} vezes mais moedas e XP.
- Depois de vencer, jogue uma esfera: a chance de base é {floorCatch}%. Alguns Pals só existem aqui.
- Dá para repetir um andar vencido depois de {floorWait} horas. Vencer aqui conta para uma [[missions|missão semanal]].
@tower`],
    en: ['Tower', `
The Tower holds the **Sealed Realms**: {floors} floors with one boss each. **It costs no token.**
- Winning a floor opens the next one.
- A {floorTime}-minute fight with the whole team. Potions work.
- The boss hits harder on Pals of a lower level than its own.
- The first win on each floor pays {firstClear} times more coins and XP.
- After winning, throw a sphere: the base chance is {floorCatch}%. Some Pals only exist here.
- You can repeat a floor you won after {floorWait} hours. Winning here counts for a [[missions|weekly mission]].
@tower`],
  },
  party: {
    pt: ['Lutar em grupo', `
Toda luta de [[boss|Boss]], [[tower|Torre]], [[leaders|Líderes]] e [[dungeon|Masmorras]] começa em uma sala de {partyMax} lugares: você e até {partyFriends} pessoas. Também dá para lutar só.
## A sala
- Clique em uma vaga para ver os [[friends|amigos]] que estão online e convidar. O convite vale 1 minuto.
- **Abrir a sala** deixa entrar qualquer jogador que esteja procurando uma. Dá para fechar de novo, e quem abriu a sala pode tirar alguém antes da luta.
- **Encontrar sala** leva você para a sala aberta de outra pessoa, na mesma aba de Batalhas. Se ainda não houver uma, a sua fica aberta enquanto você espera. Com **Só esta luta**, ele só aceita a luta que você escolheu.
- Quem entra avisa que está pronto. Quem abriu a sala começa a luta.
- Todos precisam poder fazer aquela luta: nível, andar aberto, tempo de espera e, nas Masmorras, estar na Base.
- **Cada pessoa paga a sua ficha**, só quando a luta começa. Fechar a sala não gasta nada.
## A luta
- O chefe é o mesmo para todos: o dano de cada um conta. Nas Masmorras, os Pals derrotados por todos somam no andar.
- Se o seu time todo cair, você fica assistindo. A luta só se perde quando ninguém está de pé, ou quando o tempo acaba.
- Se os amigos vencerem, você ganha também, mesmo caído.
- Recarregar a página tira você do grupo.
## Os prêmios
Todos ganham os prêmios inteiros: nada é dividido. Cada um tem o seu sorteio de peças e joga as próprias esferas.
## Quem vê o quê
Só quem está na sala vê o seu nickname, nível, personagem e Pal em campo. Nada disso fica guardado depois.`],
    en: ['Fighting in a group', `
Every [[boss|Boss]], [[tower|Tower]], [[leaders|Leaders]] and [[dungeon|Dungeon]] fight starts in a room with {partyMax} spots: you and up to {partyFriends} people. You can also fight alone.
## The room
- Click a spot to see the [[friends|friends]] who are online and invite them. The invite lasts 1 minute.
- **Open the room** lets in any player who is looking for one. You can close it again, and whoever opened the room can remove someone before the fight.
- **Find a room** takes you to the open room of someone else, in the same Battles tab. If there is none yet, yours stays open while you wait. With **Only this fight**, it only accepts the fight you picked.
- Whoever joins says when they are ready. The person who opened the room starts the fight.
- Everyone must be able to do that fight: level, open floor, waiting time and, in the Dungeons, being at the Base.
- **Each person pays their own token**, only when the fight starts. Closing the room costs nothing.
## The fight
- The boss is the same for everyone: each person's damage counts. In the Dungeons, the Pals everyone defeats add up on the floor.
- If your whole team falls, you keep watching. The fight is only lost when nobody is standing, or when time runs out.
- If your friends win, you win too, even when down.
- Reloading the page takes you out of the group.
## The rewards
Everyone gets the full rewards: nothing is split. Each person has their own item draw and throws their own spheres.
## Who sees what
Only people in the room see your nickname, level, character and Pal in the field. None of it is kept afterwards.`],
  },
  pvp: {
    pt: ['PvP', `
Partidas ao vivo contra outra pessoa que está jogando agora, **sempre valendo pontos**. Um time de {arenaTeam} de cada lado, em um tabuleiro. Fica no celular, em Batalhas.
## Como jogar
1. Clique em uma casa do tabuleiro e escolha um Pal, **de qualquer lugar: do time, da caixa ou da coleção**. Vão até {arenaTeam}. O botão "Editar time" abre a lista para montar tudo de uma vez, com busca e ordem, e dá para arrastar os Pals de uma casa para outra.
2. Aperte "Procurar partida". A fila procura quem tem pontos parecidos e, com o tempo, aceita qualquer um. Dá para fechar a janela e continuar caçando.
3. Quando o oponente aparecer, a luta começa na hora. Até lá, dá para mudar o time.
4. A luta é automática e termina em até {arenaTime} segundos. Se ninguém cair, ganha quem tiver mais vida.
## Fila automática
É do VIP, que está na [[shop|Loja]]. Ligada, ela procura outra partida sozinha depois de cada uma, enquanto o jogo estiver aberto. Contra quem já lutou com você todas as que valem pontos no dia, ela espera outra pessoa.
- **Ver a luta:** ela abre na tela e, no fim, aparece o resultado.
- **Sem tela:** você continua caçando, e um aviso no celular diz se ganhou ou perdeu, e quantos pontos.
## O tabuleiro
- **Frente:** recebe {frontCut}% menos dano. Boa para quem aguenta.
- **Meio:** sem bônus.
- **Fundo:** os golpes causam {backBonus}% mais dano. Boa para quem bate forte.
- Cada Pal anda até o inimigo mais perto. Os [[elements|elementos]] valem como na caçada.
## Tiers
@ranks
- Vencer dá de {pointsLow} a {pointsHigh} pontos: mais contra quem tem mais pontos que você.
- Perder tira só uma parte disso, que cresce com o tier. Ninguém fica abaixo de zero.
- Contra a mesma pessoa, só as primeiras {duelRepeats} partidas do dia valem pontos.
- Vencer com os {arenaTeam} Pals do mesmo elemento conta para a [[skins|skin]] dele.
## Poder de combate
Um número por Pal, que junta vida, defesa, ataque, velocidade e golpes. Está na ficha dele. **Nível**, [[talents|talentos e medalhas]], ser Lucky e os [[moves|golpes]] em uso contam. Equipamento, estátuas e boosts **não** contam.
## Quem vê o quê
O ranking mostra o seu nickname, os seus pontos, as vitórias e as derrotas. O oponente vê também os Pals do tabuleiro, na luta.
A lista das últimas partidas é só sua. Ela guarda o nickname do oponente, o resultado e os pontos, e some depois de {historyDays} dias.`],
    en: ['PvP', `
Live matches against another person who is playing right now, **always for points**. A team of {arenaTeam} on each side, on a board. It is on the phone, under Battles.
## How to play
1. Click a cell on the board and choose a Pal, **from anywhere: the team, the box or the collection**. Up to {arenaTeam} go. The "Edit team" button opens the list to build it all at once, with search and sorting, and you can drag the Pals from one cell to another.
2. Press "Find a match". The queue looks for someone with similar points and, as time passes, accepts anyone. You can close the window and keep hunting.
3. When the opponent shows up, the fight starts right away. Until then, you can change the team.
4. The fight is automatic and ends within {arenaTime} seconds. If nobody falls, whoever has more health left wins.
## Auto queue
It is part of VIP, in the [[shop|Shop]]. When on, it looks for another match on its own after each one, while the game is open. Against someone who already fought you all the matches that count that day, it waits for another person.
- **Watch the fight:** it opens on the screen and, at the end, the result shows up.
- **No screen:** you keep hunting, and a notice on the phone says if you won or lost, and how many points.
## The board
- **Front:** takes {frontCut}% less damage. Good for tough Pals.
- **Middle:** no bonus.
- **Back:** moves deal {backBonus}% more damage. Good for hard hitters.
- Each Pal walks to the nearest enemy. [[elements|Elements]] work as in the hunt.
## Tiers
@ranks
- Winning gives {pointsLow} to {pointsHigh} points: more against people with more points than you.
- Losing takes only a part of that, which grows with the tier. Nobody goes below zero.
- Against the same person, only the first {duelRepeats} matches of the day count for points.
- Winning with {arenaTeam} Pals of the same element counts for the [[skins|skin]] of that element.
## Combat power
One number per Pal, joining health, defense, attack, speed and moves. It is on its sheet. **Level**, [[talents|talents and medals]], being Lucky and the [[moves|moves]] in use count. Equipment, statues and boosts do **not** count.
## Who sees what
The ranking shows your nickname, points, wins and losses. Your opponent also sees the Pals on the board, in the fight.
The list of latest matches is only yours. It keeps the opponent's nickname, the result and the points, and is gone after {historyDays} days.`],
  },
  colosseum: {
    pt: ['Arena', `
O **evento da semana**. Partidas ao vivo em que os dois montam o time na hora, com Pals sorteados. Fica no celular, em Batalhas. Quem terminar a semana no topo do ranking ganha o prêmio.
## Como jogar
1. Aperte "Entrar na Arena". Dá para fechar a janela e continuar caçando: quando achar alguém, ela abre sozinha.
2. Vocês têm {draftPick} segundos para escolher {arenaTeam} Pals, um de cada vez. A cada escolha aparecem {draftOffer}, os mesmos para os dois. "Detalhes" mostra os status, os talentos e os golpes.
3. Depois, são {draftPlace} segundos para arrumar o tabuleiro, **sem ver o time do outro**. As fileiras valem como no [[pvp|PvP]].
4. A luta começa e segue as regras do PvP. Com os dois prontos antes, nada espera o tempo acabar.
## O que conta
- Todos os Pals são do nível {draftLevel}. O seu nível, os seus Pals, o equipamento, as medalhas e os boosts **não** contam: quem começou hoje joga de igual para igual.
- Se o tempo acabar, o jogo sorteia o que faltou escolher. O tabuleiro fica como estava.
- Se a sua conexão cair, a partida continua e vale. Voltando a tempo, você segue de onde parou.
- A sua caçada continua rodando durante a partida toda. Só a fila do PvP espera.
## Pontos
- Vencer dá de {pointsLow} a {pointsHigh} pontos: mais contra quem tem mais pontos que você. Perder tira menos do que vencer dá: {draftEven} contra alguém com os mesmos pontos, e no máximo {draftLow}. Ninguém fica abaixo de zero.
- Contra a mesma pessoa, só as primeiras {draftRepeats} partidas do dia valem pontos. As outras só entram na conta de vitórias e derrotas, e a tela avisa antes.
- Com os mesmos pontos, fica na frente quem chegou lá primeiro.
## O prêmio da semana
A semana vira no **domingo, às 00:00 de Brasília**, e todos voltam a zero. Quem estiver em 1º recebe, como presente:
- O boost **Campeão da Arena**, por {championTime} horas: +{championXp}% de XP para você e os Pals, +{championCoins}% de moedas e a chance de captura vezes {championCatch}. A XP soma com a dos boosts da [[shop|Loja]]; a captura não soma com o boost de Captura. O tempo só passa durante a caçada.
- {championSpheres} Exotic Spheres.

Quem termina {championWins} semanas em 1º, seguidas ou não, ganha também a [[skins|skin]] de campeão, sua para sempre. A janela da Arena mostra quantas você já tem.
## Quem vê o quê
O ranking mostra o seu nickname, os seus pontos, as vitórias e as derrotas. O oponente vê os Pals que você escolheu só quando a luta começa. Tudo é apagado na virada da semana. O campeão fica guardado por {championWeeks} semanas, e a conta das semanas que você venceu, sem prazo.`],
    en: ['Arena', `
The **event of the week**. Live matches where both build the team on the spot, with Pals drawn at random. It is on the phone, under Battles. Whoever ends the week at the top of the ranking gets the prize.
## How to play
1. Press "Enter the Arena". You can close the window and keep hunting: when someone is found, it opens on its own.
2. You both have {draftPick} seconds to pick {arenaTeam} Pals, one at a time. Each pick shows {draftOffer}, the same for both. "Details" shows the stats, talents and moves.
3. Then there are {draftPlace} seconds to set up the board, **without seeing the other team**. The rows work as in [[pvp|PvP]].
4. The fight starts and follows the PvP rules. If both are ready sooner, nothing waits for the time to run out.
## What counts
- Every Pal is level {draftLevel}. Your level, your Pals, equipment, medals and boosts do **not** count: whoever started today plays on equal terms.
- If time runs out, the game draws whatever was left to pick. The board stays as it was.
- If your connection drops, the match goes on and counts. Come back in time and you carry on from there.
- Your hunt keeps running during the whole match. Only the PvP queue waits.
## Points
- Winning gives {pointsLow} to {pointsHigh} points: more against people with more points than you. Losing takes less than winning gives: {draftEven} against someone with the same points, and {draftLow} at most. Nobody goes below zero.
- Against the same person, only the first {draftRepeats} matches of the day count for points. The others only go to the count of wins and losses, and the screen tells you before.
- With the same points, whoever got there first comes first.
## The prize of the week
The week turns on **Sunday, at 00:00 Brasília time**, and everyone goes back to zero. Whoever is 1st gets, as a gift:
- The **Arena champion** boost, for {championTime} hours: +{championXp}% XP for you and the Pals, +{championCoins}% coins and the capture chance times {championCatch}. The XP adds to the boosts of the [[shop|Shop]]; the capture does not add to the Capture boost. Time only runs during the hunt.
- {championSpheres} Exotic Spheres.

Whoever ends {championWins} weeks in 1st place, in a row or not, also gets the champion [[skins|skin]], yours forever. The Arena window shows how many you have.
## Who sees what
The ranking shows your nickname, points, wins and losses. Your opponent sees the Pals you picked only when the fight starts. It is all erased when the week turns. The champion is kept for {championWeeks} weeks, and the count of the weeks you won has no time limit.`],
  },
  raid: {
    pt: ['Invasão', `
Coloque Pals para defender a sua base e invada a dos outros para levar materiais. Fica no celular, em Batalhas, e abre no **nível {raidLevel}**. Antes disso, ninguém invade você.
**A partir do nível {raidLevel} a sua base pode ser invadida, com ou sem defesa.** Isso vale na hora em que você chega nele, então monte a defesa antes: a aba Defesa já funciona em qualquer nível.
## Defender
São {raidPosts} postos. Pode ser qualquer Pal do time ou da caixa, e ele continua caçando com você.
- **Muralha:** dois Pals. Recebem {guardCut}% menos dano, e a vida e a defesa deles deixam o muro mais forte.
- **Torre:** dois Pals. Acertam de longe. Bom para quem bate forte.
- **Patrulha:** um Pal. Vai ao encontro dos invasores e os deixa {patrolSlow}% mais lentos enquanto está de pé.
- **[[humans|Humanos]]:** até {defendersMax} podem ficar no lugar de Pals. Com a passiva Defensor, cada um soma {defender} pontos ao efeito do posto.
Se a defesa aguentar {defenseTime} segundos, ela vence.
## Melhorias da base
Abrem no nível {raidLevel}. São pagas com moedas e [[materials|materiais]], até o nível {fortMax}.
- **Muro:** cada nível dá mais {wallEach}% de vida. O de madeira sofre mais com Fogo; o de pedra, com Terra; o de metal, com Elétrico.
- **Torre:** cada nível dá mais {towerEach}% de dano a quem está nas torres.
- **Cofre:** cada nível guarda {vaultEach}% do que seria roubado.
@fort
## Invadir
- Quem luta é o seu time de agora, com a vida cheia. São {raidDaily} invasões por dia, e não dá para repetir a mesma pessoa no dia.
- Pode aparecer a base de qualquer pessoa do nível {raidLevel} em diante, mais forte ou mais fraca que você.
- **Se vencer:** você leva {steal}% de cada material do [[base|armário]]. O cofre da pessoa diminui isso.
- **Se perder:** você vira **Ladrão**: os Pals deixam {thiefLoss}% menos itens por {thiefHours} horas. Perder de novo enquanto é Ladrão **soma a perda e o tempo**, até {thiefMost}% e {thiefLongest} horas. A Poção dos pecados, da [[shop|Loja]], pode tirar isso antes.
- Moedas, Dogecoins, ovos, peças e Pals **nunca** são roubados.
## Depois de ser invadido
- A base ganha um escudo de {shieldHours} horas. Com ele, ninguém invade você, mas você continua podendo invadir.
- No Histórico, o botão **Vingança** deixa invadir essa pessoa de volta uma vez, em até {revengeDays} dias.
## Quem vê o quê
Quem procura bases pode ver o seu nickname, nível, personagem, poder, os Pals da defesa, os níveis do muro e da torre e quantos materiais dá para levar. O histórico fica guardado por {historyDays} dias.`],
    en: ['Raid', `
Place Pals to defend your base and raid others to take materials. It is on the phone, under Battles, and opens at **level {raidLevel}**. Before that, nobody raids you.
**From level {raidLevel} on your base can be raided, with or without a defense.** It counts from the moment you reach it, so set up the defense before: the Defense tab already works at any level.
## Defending
There are {raidPosts} posts. It can be any Pal from the team or the box, and it keeps hunting with you.
- **Wall:** two Pals. They take {guardCut}% less damage, and their health and defense make the wall stronger.
- **Tower:** two Pals. They hit from afar. Good for hard hitters.
- **Patrol:** one Pal. It goes out to meet the raiders and makes them {patrolSlow}% slower while it stands.
- **[[humans|Humans]]:** up to {defendersMax} can take the place of Pals. With the Defender passive, each one adds {defender} points to the effect of the post.
If the defense holds for {defenseTime} seconds, it wins.
## Base upgrades
They open at level {raidLevel}. Paid with coins and [[materials|materials]], up to level {fortMax}.
- **Wall:** each level gives {wallEach}% more health. Wood suffers more from Fire; stone, from Ground; metal, from Electric.
- **Tower:** each level gives {towerEach}% more damage to whoever is on the towers.
- **Vault:** each level keeps {vaultEach}% of what would be stolen.
@fort
## Raiding
- Your current team fights, with full health. There are {raidDaily} raids a day, and you cannot repeat the same person on the same day.
- The base of anyone from level {raidLevel} on can show up, stronger or weaker than you.
- **If you win:** you take {steal}% of each material in the [[base|cabinet]]. Their vault lowers that.
- **If you lose:** you become a **Thief**: Pals leave {thiefLoss}% fewer items for {thiefHours} hours. Losing again while you are a Thief **adds up the loss and the time**, up to {thiefMost}% and {thiefLongest} hours. The Potion of Sins, from the [[shop|Shop]], can remove it sooner.
- Coins, Dogecoins, eggs, pieces and Pals are **never** stolen.
## After being raided
- The base gets a {shieldHours}-hour shield. While it is on nobody raids you, but you can still raid.
- In the History, the **Revenge** button lets you raid that person back once, within {revengeDays} days.
## Who sees what
People looking for bases can see your nickname, level, character, power, the Pals on defense, the wall and tower levels and how many materials can be taken. The history is kept for {historyDays} days.`],
  },
  leaders: {
    pt: ['Líderes', `
São {leaders} treinadores, no celular, em Batalhas. Cada um luta com um Pal parceiro e fica atrás dele, dando ordens. **Não gasta ficha.**
- Vencer um líder no Normal abre o próximo e dá a **chave** dele. A última, Zenara, pede as {keys} chaves.
- Você precisa ter o nível do parceiro para lutar. O time todo luta, e poções valem.
- O parceiro não deixa materiais.
- Dá para repetir uma luta vencida depois de {leaderWait} horas. Cada dificuldade conta a sua espera.
## As ordens
A cada {orderEvery} segundos, mais ou menos, o líder manda o parceiro usar um golpe forte. Abaixo de metade da vida, a cada {orderFury}.
- O aviso no alto da tela mostra o golpe, o elemento e o tempo: você tem {orderWarning} segundos.
- O golpe vale {orderPower} ataques comuns, e o [[elements|elemento]] do **golpe** conta contra o seu Pal.
- **Esquivar** corta {orderDodge}% do dano.
- **Trocar** para um Pal que resista ao elemento também ajuda. O tempo da ordem para durante a troca.
- Se você não fizer nada, a luta segue do mesmo jeito. Só fica mais difícil.
## Dificuldades
- **Normal:** dá a chave, esferas e Dogecoins.
- **Difícil:** abre depois do Normal. O líder usa golpes de outros elementos, para pegar de surpresa quem só leva a fraqueza dele. Dá o disfarce do líder, um ovo raro e mais Dogecoins.
- **Extremo:** só Zenara tem, e abre depois do Difícil.
- Esses prêmios vêm uma vez só, na primeira vitória, que também paga {firstClear} vezes mais moedas e XP.
## Capturar um líder
Vencido, ele fica parado à espera de **uma** esfera. É bem mais difícil que capturar um [[boss|chefe]].
- A chance de base é {guestNormal}% no Normal, {guestHard}% no Difícil e {guestExtreme}% no Extremo. A [[catch|esfera]], o equipamento e os boosts de captura aumentam.
- Se ele escapar, é só vencer de novo depois da espera.
- O capturado vai morar na sua [[base|Base]] com o parceiro. Os dois são **troféus**: passeiam por lá, e não lutam, não trabalham e não dão bônus.
- Cada líder é capturado uma vez. As lutas contra ele continuam abertas.
@leaders`],
    en: ['Leaders', `
There are {leaders} trainers, on the phone, under Battles. Each fights with a partner Pal and stands behind it, giving orders. **It costs no token.**
- Beating a leader on Normal opens the next one and gives you their **key**. The last one, Zenara, asks for the {keys} keys.
- You need to be at the partner's level to fight. The whole team fights, and potions work.
- The partner leaves no materials.
- You can repeat a fight you won after {leaderWait} hours. Each difficulty has its own wait.
## The orders
Every {orderEvery} seconds or so, the leader orders the partner to use a strong move. Below half health, every {orderFury}.
- The warning at the top of the screen shows the move, the element and the time: you have {orderWarning} seconds.
- The move is worth {orderPower} normal attacks, and the **move's** [[elements|element]] counts against your Pal.
- **Dodging** cuts {orderDodge}% of the damage.
- **Switching** to a Pal that resists the element also helps. The order's time stops during the switch.
- If you do nothing, the fight goes on just the same. It is only harder.
## Difficulties
- **Normal:** gives the key, spheres and Dogecoins.
- **Hard:** opens after Normal. The leader uses moves of other elements, to surprise anyone who only brings their weakness. It gives the leader's disguise, a rare egg and more Dogecoins.
- **Extreme:** only Zenara has it, and it opens after Hard.
- These rewards come only once, on the first win, which also pays {firstClear} times more coins and XP.
## Capturing a leader
Once beaten, the leader stands still waiting for **one** sphere. It is much harder than capturing a [[boss|boss]].
- The base chance is {guestNormal}% on Normal, {guestHard}% on Hard and {guestExtreme}% on Extreme. The [[catch|sphere]], equipment and capture boosts increase it.
- If the leader escapes, just win again after the wait.
- The captured one moves into your [[base|Base]] with the partner. Both are **trophies**: they stroll around, and do not fight, work or give bonuses.
- Each leader is captured once. The fights against them stay open.
@leaders`],
  },
  dungeon: {
    pt: ['Masmorras', `
{depth} andares, **uma entrada por dia** só com fichas, sempre a partir da [[base|Base]]. Fica no celular, em Batalhas.
## Como funciona
1. Escolha até onde descer. Quanto mais fundo, mais fichas: de {costMin} a {costMax}.
2. Derrote todos os Pals do andar para passar. São {firstPals} no primeiro, e a quantidade cresce até {lastPals} no nono.
3. A cada 10 andares há um **chefe**. Do andar {pairFrom} em diante, são dois de uma vez.
4. Vencer o chefe abre um **baú**. Depois dele a contagem volta para {firstPals}.
## Entrar de novo no mesmo dia
- Custa {again} [[money|Dogecoins]], além das fichas. A cada vez no mesmo dia, sobe mais {again}: {again}, {again2}, {again3}...
- A conta recomeça às {claimHour}h de Brasília. Com amigos, cada um paga só as suas próprias entradas.
- Uma descida até o fim devolve {diveDoge} Dogecoins nos baús, então ela não se paga sozinha: o ganho são as moedas, o XP, os ovos e as peças.
## Regras
- Poções não valem e ninguém se cura. A vida do time tem que durar até o fim.
- Se todos desmaiam, ou se você desiste, fica com os baús que já ganhou.
- Ali não se captura.
- São três cenários, um por dia. O cenário e os chefes mudam às {claimHour}h de Brasília.
- O [[titles|título]] vem do andar mais fundo que você já venceu, e o ranking recomeça na segunda-feira.
## Os baús
Cada baú também dá as moedas de {chestKills} Pals daquele andar.
@chests
## Quem aparece
@caves`],
    en: ['Dungeons', `
{depth} floors, **one entry a day** with tokens only, always from the [[base|Base]]. They are on the phone, under Battles.
## How it works
1. Choose how deep to go. The deeper, the more tokens: from {costMin} to {costMax}.
2. Defeat every Pal on the floor to move on. There are {firstPals} on the first, and the number grows up to {lastPals} on the ninth.
3. Every 10 floors there is a **boss**. From floor {pairFrom} on, there are two at once.
4. Beating the boss opens a **chest**. After it the count goes back to {firstPals}.
## Going in again on the same day
- It costs {again} [[money|Dogecoins]], besides the tokens. Each time on the same day it goes up by {again}: {again}, {again2}, {again3}...
- The count restarts at {claimHour}:00 in Brasília. With friends, each one pays only for their own entries.
- A descent to the bottom returns {diveDoge} Dogecoins in the chests, so it does not pay for itself: the gain is the coins, the XP, the eggs and the pieces.
## Rules
- Potions do not work and nobody heals. Your team's health has to last until the end.
- If all of them faint, or if you give up, you keep the chests you already won.
- You cannot capture in there.
- There are three settings, one per day. The setting and the bosses change at {claimHour}:00 in Brasília.
- Your [[titles|title]] comes from the deepest floor you ever cleared, and the ranking restarts on Monday.
## The chests
Each chest also gives the coins of {chestKills} Pals from that floor.
@chests
## Who shows up
@caves`],
  },
  equipment: {
    pt: ['Equipamento', `
Abra pela **armadura** no painel do personagem. O que você veste aparece no personagem e dá bônus a **todos os seus Pals**.
- São {slots} vagas: cabeça, dois colares, escudo, corpo, roupa de baixo, arma e dois anéis.
- Os bônus são em porcentagem: ataque, defesa, vida, moedas, chance de achar itens, chance de captura, e dano ou proteção de um elemento.
- Cada peça pede um nível do seu personagem.
- A peça que você acabou de ganhar aparece com **Novo**, no começo da mochila. O aviso sai quando você clica nela.
- O escudo aparece como uma barreira de energia em volta de você, na cor da raridade dele.
- Para mudar só a aparência, sem mexer nos bônus, use uma [[skins|skin]].
## Companheiro
No quadro **Companheiro**, em cima do personagem, escolha um Pal do seu depósito, da caixa ou da coleção, para andar atrás de você na caçada, nas lutas e na [[base|base]].
- Ele é só para ver: não luta, não ganha XP e não dá bônus.
- Se a espécie dele estiver com uma [[skins|skin]], ele anda com ela.
- Enquanto for o companheiro, ele não é vendido nem sacrificado. Se for para a equipe, deixa de andar atrás de você até voltar ao depósito.
- Só você vê o seu companheiro.
## Raridade
Uma peça pode existir em até cinco: Comum, Incomum, Raro, Épico e Lendário. O bônus cresce até 80% do Comum para o Lendário.
## De onde vêm
- **Áreas:** 1 em cada {areaOdds} selvagens deixa uma peça da área.
- **Alguns Pals:** 1 em cada {speciesOdds} deixa a peça que é só dele.
- **Chefes:** {bossOdds}% de chance, com raridade melhor.
- **Baús das Masmorras:** quanto mais fundo, maior a chance.
- **Criação:** {craftable} das {pieces} peças também podem ser feitas. Veja [[crafting|Criação]].
## Vender
Dá para vender o que sobra. "Vender repetidos" deixa uma de cada, ou duas de colares e anéis, e nunca vende as lendárias.
Veja [[pieces|Todas as peças]].`],
    en: ['Equipment', `
Open it with the **armor** in the character panel. What you wear shows on the character and gives a bonus to **all your Pals**.
- There are {slots} slots: head, two necklaces, shield, body, underwear, weapon and two rings.
- Bonuses are percentages: attack, defense, health, coins, chance to find items, capture chance, and damage or protection for an element.
- Each piece asks for a level of your character.
- A piece you just got shows a **New** tag, at the start of the bag. The tag goes away when you click it.
- The shield shows as an energy barrier around you, in the color of its rarity.
- To change only the look, without touching the bonuses, use a [[skins|skin]].
## Companion
In the **Companion** frame, above the character, choose a Pal from your storage, from the box or the collection, to walk behind you on the hunt, in fights and in the [[base|base]].
- It is only for looks: it does not fight, earn XP or give bonuses.
- If its species is wearing a [[skins|skin]], it walks with it.
- While it is the companion, it is not sold or sacrificed. If it joins the team, it stops walking behind you until it is back in the storage.
- Only you see your companion.
## Rarity
A piece can exist in up to five: Common, Uncommon, Rare, Epic and Legendary. The bonus grows up to 80% from Common to Legendary.
## Where they come from
- **Areas:** 1 in {areaOdds} wild Pals leaves a piece of the area.
- **Certain Pals:** 1 in {speciesOdds} leaves the piece that only it has.
- **Bosses:** {bossOdds}% chance, with better rarity.
- **Dungeon chests:** the deeper, the higher the chance.
- **Crafting:** {craftable} of the {pieces} pieces can also be made. See [[crafting|Crafting]].
## Selling
You can sell what you do not need. "Sell duplicates" keeps one of each, or two for necklaces and rings, and never sells legendaries.
See [[pieces|All pieces]].`],
  },
  pieces: {
    pt: ['Todas as peças', `
São {pieces} peças, e {variants} contando cada raridade. Clique em uma para ver o bônus, de onde cai e a receita.
@pieces`],
    en: ['All pieces', `
There are {pieces} pieces, or {variants} counting each rarity. Click one to see the bonus, where it drops and the recipe.
@pieces`],
  },
  materials: {
    pt: ['Todos os materiais', `
São {materials} materiais. Eles vêm sozinhos para o **armário de Recursos**, na [[base|Base]], e os que você tem também aparecem no Inventário, em Itens. Clique em um para ver quem o deixa e o que se faz com ele.
- Selvagens comuns deixam às vezes. Lucky, Predadores e chefes deixam bem mais.
- Peças com "chance de achar itens" ajudam aqui também.
- Dá para vender, mas veja antes se uma receita não vai precisar.
- O armário não tem limite: guarde quanto quiser.
- Também pagam as melhorias da base, e uma [[raid|Invasão]] pode levar uma parte.
@materials`],
    en: ['All materials', `
There are {materials} materials. They go by themselves to the **Resources cabinet**, in the [[base|Base]], and the ones you have also show up in the Inventory, under Items. Click one to see who leaves it and what it makes.
- Common wild Pals leave them sometimes. Lucky ones, Predators and bosses leave them far more often.
- Pieces with "chance to find items" help here too.
- You can sell them, but check first if a recipe will need them.
- The cabinet has no limit: keep as much as you want.
- They also pay for the base upgrades, and a [[raid|Raid]] can take part of them.
@materials`],
  },
  crafting: {
    pt: ['Criação', `
A bancada de Criação fica na [[base|Base]]. Ali os materiais viram peças.
- Dá para fazer {craftable} peças e {made} materiais.
- A peça gasta **materiais e moedas**, e pede o nível dela.
- Cada raridade tem a sua receita. Acima da primeira, ela gasta também **uma peça da raridade anterior**. A que você está vestindo não é gasta.
- Clique em um material que falta para ver como conseguir.
- "Só o que dá para criar" esconde o resto.
## Por onde começar
1. Cace em áreas do seu nível até juntar o básico, como [[mat:wood|Madeira]], [[mat:stone|Pedra]] e [[mat:ore|Minério Metálico]].
2. Escolha uma peça do seu nível em [[pieces|Todas as peças]] e veja a receita.
3. Transforme os materiais brutos na aba Materiais da bancada.
4. Faça a Comum, vista, e vá melhorando a raridade.
Peças de chefe e de baú pedem materiais que só chefes deixam.
## Materiais que a bancada faz
@made`],
    en: ['Crafting', `
The Crafting bench is in the [[base|Base]]. That is where materials become pieces.
- You can make {craftable} pieces and {made} materials.
- A piece costs **materials and coins**, and asks for its level.
- Each rarity has its own recipe. Above the first, it also uses up **one piece of the previous rarity**. The one you are wearing is not used.
- Click a missing material to see how to get it.
- "Only what I can craft" hides the rest.
## Where to start
1. Hunt in areas of your level until you have the basics, like [[mat:wood|Wood]], [[mat:stone|Stone]] and [[mat:ore|Ore]].
2. Pick a piece of your level in [[pieces|All pieces]] and check the recipe.
3. Turn raw materials into others in the bench's Materials tab.
4. Make the Common one, wear it, and keep raising its rarity.
Boss and chest pieces ask for materials that only bosses leave.
## Materials the bench makes
@made`],
  },
  titles: {
    pt: ['Títulos', `
O título aparece em cima do seu personagem. Você ganha pelo andar mais fundo que já venceu nas [[dungeon|Masmorras]] e pelas vitórias contra os [[leaders|Líderes]]. O título é seu para sempre.
@titles
Existem também os títulos **especiais**, que só a administração do jogo dá. Se você ganhar um, chega como presente.
Para usar, abra o [[equipment|Equipamento]] e clique em "Escolher título". O título em uso aparece também ao lado do seu nome no chat, com a sigla da sua [[guild|guilda]]. Para esconder o seu, escolha "Nenhum".
A administração também dá **ícones**, que ficam antes do nome no chat. Eles aparecem sozinhos; passe o mouse para ler o nome.`],
    en: ['Titles', `
The title shows above your character. You earn it by the deepest floor you ever cleared in the [[dungeon|Dungeons]] and by winning against the [[leaders|Leaders]]. The title is yours forever.
@titles
There are also **special** titles, which only the game's administration gives. If you get one, it arrives as a gift.
To use one, open [[equipment|Equipment]] and click "Choose a title". The title in use also shows next to your name in the chat, with your [[guild|guild]] tag. To hide yours, choose "None".
The administration also gives **icons**, which sit before the name in the chat. They show on their own; hover to read the name.`],
  },
  skins: {
    pt: ['Skins', `
A skin é uma aparência que fica **por cima** da roupa e da peça de cabeça. Ela não muda nenhum número: os bônus continuam os do [[equipment|equipamento]] que você veste, e a proteção contra frio e calor também.
@skins
- O app **Skins**, no celular do jogo, mostra todas, em duas abas: **Personagem** e **Pals**. Em cada uma ficam as compráveis, as ganháveis, que são prêmio, e as do [[shop|VIP]].
- Os Procurados, dois de cada tipo de inimigo e os Líderes custam {skinOrbs} [[money|Orbes de Dragão Valiosos]] cada. A Faxineira custa {maidDoge} [[money|Dogecoins]].
- A de um Procurado ou inimigo troca o personagem inteiro: já vem com roupa e arma, e o equipamento não aparece por cima.
- As duas do VIP saem do armário quando ele acaba, e voltam se você renovar.
- Comprada ou ganha, a skin é sua para sempre. Não dá para vender nem devolver.
- Para usar, abra o Inventário e clique no armário **Skins**. Lá ficam só as que você tem. "Nenhuma" volta a mostrar a roupa.
- Os outros jogadores também veem a sua skin.
- Quem ganha uma skin que já tem não recebe nada no lugar dela.
## Skins de Pal
- A skin de um Pal aparece em todos os seus Pals comuns daquela espécie: no mapa, na equipe, na base e nas lutas. Os outros jogadores também a veem.
- O Lucky e o Predador continuam com a aparência deles.
- Para usar, abra o Inventário, clique em **Skins** e na aba **Pals**. Também dá para usar pela ficha do Pal, na aba **Variantes**, que mostra a animação dele com a skin.
- A primeira é o Lamball com a tiara de 2027, para quem entrou no jogo de 29/12/2026 até 08/01/2027, às 23:00 de Brasília. Ela chega sozinha, como presente, uma vez por conta.
## Skins de elemento
- Cada [[elements|elemento]] tem a sua. Para ganhar, vença {elementWins} partidas do [[pvp|PvP]] com um time de {arenaTeam} Pals, todos daquele elemento.
- Um Pal de dois elementos serve para os dois. Se os {arenaTeam} tiverem os mesmos dois, a vitória conta nas duas skins.
- Só contam as vitórias que valem pontos: contra a mesma pessoa, no máximo {duelRepeats} por dia. A Arena e a Invasão não contam.
- O app Skins mostra quantas vitórias você já tem em cada uma.
## O equipamento junto com a skin
Embaixo do armário fica **Mostrar o equipamento**.
- **Desligado:** aparece só a skin.
- **Ligado:** você escolhe quais peças aparecem por cima dela: cabeça, corpo, arma, escudo e colar. A peça de corpo troca a roupa da skin, e a de cabeça troca o chapéu dela.
- No começo, ficam ligados a arma e o escudo. A sua escolha não muda nenhum bônus.`],
    en: ['Skins', `
A skin is a look that goes **over** the clothes and the head piece. It changes no number: the bonuses are still the ones from the [[equipment|equipment]] you wear, and so is the protection against cold and heat.
@skins
- The **Skins** app, on the game phone, shows all of them, in two tabs: **Character** and **Pals**. Each one has the skins for sale, the prizes and the ones of [[shop|VIP]].
- The Wanted, two of each type of enemy and the Leaders cost {skinOrbs} [[money|Precious Dragon Orbs]] each. The Maid costs {maidDoge} [[money|Dogecoins]].
- The one of a Wanted or enemy swaps the whole character: it comes with clothes and weapon, and equipment does not show over it.
- The two VIP ones leave the wardrobe when it ends, and come back if you renew.
- Bought or won, a skin is yours forever. It cannot be sold or returned.
- To use one, open the Inventory and click the **Skins** wardrobe. It only has the ones you own. "None" shows the clothes again.
- Other players see your skin too.
- If you win a skin you already have, you get nothing in its place.
## Pal skins
- A Pal skin shows on all your regular Pals of that species: on the map, in the team, at the base and in fights. Other players see it too.
- The Lucky and the Predator keep their own look.
- To use one, open the Inventory, click **Skins** and then the **Pals** tab. You can also use it from the Pal sheet, in the **Variants** tab, which shows the Pal moving with the skin.
- The first one is the Lamball with the 2027 tiara, for everyone who logged in from 12/29/2026 to 01/08/2027, 23:00 in Brasília. It arrives by itself, as a gift, once per account.
## Element skins
- Each [[elements|element]] has its own. To get it, win {elementWins} [[pvp|PvP]] matches with a team of {arenaTeam} Pals, all of that element.
- A Pal with two elements works for both. If all {arenaTeam} have the same two, the win counts for both skins.
- Only the wins worth points count: against the same person, {duelRepeats} per day at most. The Arena and Raids do not count.
- The Skins app shows how many wins you have for each one.
## Equipment with the skin
Below the wardrobe there is **Show the equipment**.
- **Off:** only the skin shows.
- **On:** you choose which pieces show over it: head, body, weapon, shield and necklace. The body piece replaces the clothes of the skin, and the head piece replaces its hat.
- At first, the weapon and the shield are on. Your choice changes no bonus.`],
  },
  base: {
    pt: ['Base', `
O botão Base, no menu, leva você até lá. Não há selvagens, então ninguém luta e a caçada para.
- **Bancada de medicina:** cura o time todo, de graça.
- **Baú:** o depósito. Nele você coloca ou tira Pals do time. Na Base, o Inventário também faz isso.
- **Armário:** os seus [[materials|Recursos]].
- **Seta verde** ao lado do baú: aumenta o espaço dele. Veja [[storage|Armazenamento]].
- **Bancada de Criação:** faz peças e materiais. Veja [[crafting|Criação]].
- **Incubadora:** choca os seus ovos. Veja [[incubator|Ovos e Incubadora]].
Clique em cada coisa para abrir, de qualquer distância. Para passear, use as setas da tela ou do teclado.
Clique no botão de novo para voltar à caçada. É daqui também que se entra nas [[dungeon|Masmorras]].
Os [[leaders|Líderes]] que você capturar passeiam por ali com o parceiro.
A partir do nível {raidLevel}, outros jogadores podem invadir. Veja [[raid|Invasão]].`],
    en: ['Base', `
The Base button, in the menu, takes you there. There are no wild Pals, so nobody fights and the hunt stops.
- **Medicine bench:** heals the whole team, for free.
- **Chest:** the storage. There you add or remove Pals from the team. In the Base, the Inventory does it too.
- **Cabinet:** your [[materials|Resources]].
- **Green arrow** next to the chest: makes it bigger. See [[storage|Storage space]].
- **Crafting bench:** makes pieces and materials. See [[crafting|Crafting]].
- **Incubator:** hatches your eggs. See [[incubator|Eggs and Incubator]].
Click each thing to open it, from any distance. To walk around, use the arrows on the screen or keyboard.
Click the button again to go back to the hunt. This is also where you enter the [[dungeon|Dungeons]] from.
The [[leaders|Leaders]] you capture stroll around here with their partner.
From level {raidLevel} on, other players can raid it. See [[raid|Raid]].`],
  },
  storage: {
    pt: ['Armazenamento', `
Na [[base|Base]], a seta verde ao lado do baú abre as melhorias de espaço. Elas custam moedas e [[materials|materiais]], e valem para sempre.
- **Depósito:** começa com {box} Pals, contando caixa e coleção, e chega a {boxTop} no nível {spaceBox}.
- **Armário:** não tem limite e não precisa de melhoria.
- Nada do que você já guardou se perde.
@storage`],
    en: ['Storage space', `
In the [[base|Base]], the green arrow next to the chest opens the space upgrades. They cost coins and [[materials|materials]], and last forever.
- **Storage:** starts with {box} Pals, counting box and collection, and reaches {boxTop} at level {spaceBox}.
- **Cabinet:** has no limit and needs no upgrade.
- Nothing you already stored is ever lost.
@storage`],
  },
  friends: {
    pt: ['Amigos e chat', `
## Amigos
- Abra pelo botão Amigos, no painel do personagem. Convide pelo **nickname**. Vocês viram amigos quando a pessoa aceita.
- Cabem 100, contando os convites enviados.
- Em "Perfil" você vê o time e as estatísticas da pessoa.
- Os seus amigos veem o seu nickname, nível, personagem, time, estatísticas e se você está online. Quem não é amigo não vê isso, só o que o [[pvp|PvP]] e a [[raid|Invasão]] mostram.
- Dá para chamar um amigo online para [[party|lutar em grupo]].
## Chat
- A aba **Global** é pública: todo mundo lê. **Não escreva dados pessoais**, como nome completo, telefone, endereço ou senha.
- A aba **Avisos** mostra só o que aconteceu no seu jogo. O botão Mutar desliga esses avisos.
- A aba Guilda é a conversa da sua [[guild|guilda]]. Só os membros leem.`],
    en: ['Friends and chat', `
## Friends
- Open it with the Friends button, in the character panel. Invite by **nickname**. You become friends when the person accepts.
- There is room for 100, counting the invites you sent.
- Under "Profile" you see that person's team and statistics.
- Your friends see your nickname, level, character, team, statistics and whether you are online. Nobody else sees that, only what [[pvp|PvP]] and [[raid|Raids]] show.
- You can call an online friend to [[party|fight in a group]].
## Chat
- The **Global** tab is public: everyone reads it. **Do not write personal data**, such as your full name, phone, address or password.
- The **Alerts** tab only shows what happened in your game. The Mute button turns those alerts off.
- The Guild tab is the chat of your [[guild|guild]]. Only members read it.`],
  },
  guildwar: {
    pt: ['Guerra das guildas', `
Todo dia às **{warHour}h de Brasília**, as guildas inscritas se enfrentam. Ninguém precisa estar online: o servidor roda as lutas, e depois dá para assistir. Fica na [[guild|Guilda]], na aba **Guerra**.
## O time e as reservas
- Cada guilda leva até {warSquad} pessoas. Quem escolhe são os oficiais e quem lidera, na lista de **Membros** ou em **Os mais fortes**.
- Quem está fora do time é **reserva** e enfrenta o chefe na mesma hora.
- A sua equipe de guerra é a formação do [[pvp|PvP]]. Sem ela, vão os Pals da sua equipe, menos os humanos.
- Os níveis ficam mais próximos: o 50 conta como {warLow}, e o 1.000, como {warHigh}.
## Como a guerra funciona
- Entram até {warGuilds} guildas, as de mais pontos de guerra (PG). A cada rodada elas se enfrentam duas a duas.
- Cada guilda manda uma pessoa por vez, da mais fraca à mais forte. Quem perde sai; quem vence segue com os Pals que sobraram, com a vida que tinham.
- **Sobreviver** vale até {survive} pontos e **derrubar Pals**, até {defeatTop}. Os dois caem com a posição. A soma vira PG.
## Ranking do mês
Os PG formam o ranking. Até a guerra seguinte, quem está **no time** ganha XP e moedas a mais: +{rankFirst}% na 1ª guilda, +{rankThird}% até a 3ª, +{rankTenth}% até a 10ª e +{rankRest}% nas outras que pontuaram.
Na virada do mês, quem está no time e lutou pelo menos {monthWars} guerras recebe [[money|Dogecoins]]: {prizeFirst} na 1ª guilda, {prizeSecond} na 2ª, {prizeThird} na 3ª e {prizeTenth} até a 10ª. Depois, os PG recomeçam.
## O chefe das reservas
- Na aba **Chefe** você vê quem é o próximo e contra o que ele é fraco. Muda todo dia.
- Cada reserva soma {bossHp} de vida ao chefe e luta sozinha contra ele.
- A cada {bossShare}% da vida tirada, a guilda inteira ganha +1% de XP e de moedas até a luta seguinte, no máximo +{bossTop}%. O time da guerra também ganha.`],
    en: ['Guild war', `
Every day at **{warHour}:00 in Brasília**, the enrolled guilds face each other. Nobody needs to be online: the server runs the fights, and you can watch them later. It is in the [[guild|Guild]], in the **War** tab.
## The squad and the reserves
- Each guild takes up to {warSquad} people. Officers and the leader choose them, in the **Members** list or with **The strongest**.
- Whoever is out of the squad is a **reserve** and faces the boss at the same time.
- Your war team is your [[pvp|PvP]] formation. Without one, the Pals of your team go, except humans.
- Levels get closer to each other: 50 counts as {warLow}, and 1,000, as {warHigh}.
## How the war works
- Up to {warGuilds} guilds get in, the ones with the most war points (WP). Each round they face each other two by two.
- Each guild sends one person at a time, from the weakest to the strongest. Whoever loses is out; whoever wins goes on with the Pals that are left, with the health they had.
- **Surviving** is worth up to {survive} points and **defeating Pals**, up to {defeatTop}. Both drop with the place. The sum becomes WP.
## Monthly ranking
WP make the ranking. Until the next war, everyone **in the squad** gets more XP and coins: +{rankFirst}% in the 1st guild, +{rankThird}% down to the 3rd, +{rankTenth}% down to the 10th and +{rankRest}% in the others that scored.
When the month turns, everyone in the squad who fought at least {monthWars} wars gets [[money|Dogecoins]]: {prizeFirst} in the 1st guild, {prizeSecond} in the 2nd, {prizeThird} in the 3rd and {prizeTenth} down to the 10th. Then WP restart.
## The boss of the reserves
- In the **Boss** tab you see who is next and what it is weak to. It changes every day.
- Each reserve adds {bossHp} health to the boss and fights it alone.
- For every {bossShare}% of the health taken, the whole guild gets +1% XP and coins until the next fight, up to +{bossTop}%. The war squad gets it too.`],
  },
  settings: {
    pt: ['Configurações', `
Abra pela engrenagem no painel do personagem. Cada opção tem um **?** que explica o que ela faz.
- **Áudio:** o volume e que sons tocar, como o de Lucky.
- **Interatividade e Painéis:** modo só com o mapa, transparência do cenário, luz pelo horário, efeitos do [[weather|clima]], atalhos do teclado e o tamanho dos painéis, que no automático acompanha a sua tela.
- **Desempenho:** se o computador ou o celular sofre, ligue o Modo otimizado. O **Modo Economia** troca o mapa por números, e o **Ultra Economia** deixa só texto. A caçada continua nos três.
- **Contas:** vincule o Google ou o Discord à sua conta, para entrar nela sem digitar a senha. Veja [[account|Conta e privacidade]].
- **Suporte:** mande um pedido e leia a resposta ali mesmo. Dá para ter 3 esperando resposta.
- **Segurança:** as regras do [[fair|jogo justo]] e como cuidar da sua senha.
As opções ficam guardadas neste aparelho.`],
    en: ['Settings', `
Open it with the gear in the character panel. Each option has a **?** that explains what it does.
- **Audio:** the volume and which sounds play, like the Lucky one.
- **Interaction and Panels:** map-only mode, see-through scenery, lighting by the hour, [[weather|weather]] effects, keyboard shortcuts and the size of the panels, which on automatic follows your screen.
- **Performance:** if your computer or phone struggles, turn on the Optimized mode. The **Economy Mode** swaps the map for numbers, and the **Ultra Economy** leaves only text. The hunt goes on in all three.
- **Accounts:** link Google or Discord to your account, to log in without typing the password. See [[account|Account and privacy]].
- **Support:** send a request and read the answer right there. You can have 3 waiting.
- **Security:** the [[fair|fair play]] rules and how to take care of your password.
The options are kept on this device.`],
  },
  guild: {
    pt: ['Guilda', `
Um grupo de jogadores que cresce junto. Abra pelo app **Guilda**, no celular, ou pelo ícone no painel do personagem. A guerra de todo dia e o chefe estão em [[guildwar|Guerra das guildas]].
## Entrar
- Em **Achar**, procure pelo nome ou pela sigla. Nas abertas você entra na hora. Nas outras, manda um pedido.
- Os oficiais também podem convidar você pelo nickname. O aviso aparece no ícone.
- Dá para estar em uma guilda por vez. Algumas pedem um nível mínimo; quem foi convidado entra com qualquer um.
- O **Quadro** mostra todas: dá para ordenar por pontos de guerra, membros, força ou nível.
## Criar
Precisa de nível {guildLevel} e de {guildCost} moedas. Escolha nome, sigla, texto e bandeira. O nome e a sigla não mudam depois.
## Nível da guilda
Vai de 1 a {guildTop}. Cada nível dá mais {guildCoins}% de moedas por Pal derrotado a todos os membros, e mais {guildSeatsEach} vagas. Começa com {guildSeats} vagas. Os pontos vêm de:
- **Caçar:** 1 ponto a cada {killsPoint} Pals derrotados e a cada {catchesPoint} capturados.
- **Doar:** 1 ponto a cada {coinsPoint} moedas, até {donateDay} pontos por dia por pessoa.
- **Metas da semana:** {goalPoints} pontos cada.
## Metas da semana
São {goals}, de segunda a domingo: derrotar, capturar e doar. O tamanho depende de quantos membros a guilda tinha quando a semana começou, contando no mínimo {goalPeople}.
Quando a guilda cumpre uma, quem ajudou recebe em **Metas** {goalDoge} Dogecoins e as moedas de {goalKills} Pals do seu nível. Ajudar é derrotar {helpKills}, capturar {helpCatches} ou doar {helpPoints} pontos na semana. Cada prêmio vale uma vez por semana, mesmo trocando de guilda.
## O cofre e o Boost
Em **Cofre**, os membros doam [[money|Orbes de Dragão Valiosos]] ou moedas. Com {bank} pontos ele enche, e **todos** ganham +{bankXp}% de XP por {bankDays} dias, para o jogador e para os Pals. Encher de novo soma os dias.
- **Pontos:** 1 Orbe vale 1 ponto, e {bankCoins} moedas também.
- **Limite:** cada pessoa doa até {bankDay} pontos por dia, somando Orbes e moedas. Muda às 18h, no horário de Brasília.
- O que você doa é da guilda: não volta se você sair ou for tirado dela.
- Se a guilda acabar antes de o cofre encher, o que está nele volta para quem doou.
- A guilda toda vê quem doou, quanto e quando.
## Cargos
- **Membro:** conversa, doa e recebe os prêmios.
- **Oficial:** convida, responde pedidos, tira membros, escreve o recado, escolhe o time da guerra e inscreve a guilda.
- **Líder:** tudo isso, e também dá cargos, muda a bandeira e pode acabar com a guilda.
Para sair, quem lidera passa a liderança antes. Se quem lidera ficar {leaderAway} dias sem jogar, um oficial pode assumir.
## Conversa
Fica na aba **Guilda** do chat. Só os membros leem, e as mensagens somem em até 2 horas. Não passe senha nem dados pessoais.`],
    en: ['Guild', `
A group of players that grows together. Open it from the **Guild** app, on the phone, or from the icon in the character panel. The daily war and the boss are in [[guildwar|Guild war]].
## Joining
- In **Find**, search by name or tag. You join open ones right away. For the others, you send a request.
- Officers can also invite you by nickname. The notice shows on the icon.
- You can be in one guild at a time. Some ask for a minimum level; people with an invite join at any level.
- The **Board** shows all of them: you can sort by war points, members, power or level.
## Creating
It needs level {guildLevel} and {guildCost} coins. Pick a name, a tag, a text and a flag. The name and the tag do not change later.
## Guild level
It goes from 1 to {guildTop}. Each level gives {guildCoins}% more coins per defeated Pal to every member, and {guildSeatsEach} more seats. It starts with {guildSeats} seats. Points come from:
- **Hunting:** 1 point for every {killsPoint} Pals defeated and every {catchesPoint} captured.
- **Donating:** 1 point for every {coinsPoint} coins, up to {donateDay} points per day per person.
- **Weekly goals:** {goalPoints} points each.
## Weekly goals
There are {goals}, from Monday to Sunday: defeat, capture and donate. Their size depends on how many members the guild had when the week started, counting at least {goalPeople}.
When the guild reaches one, whoever helped collects in **Goals** {goalDoge} Dogecoins and the coins of {goalKills} Pals of their level. Helping means defeating {helpKills}, capturing {helpCatches} or donating {helpPoints} points in the week. Each reward counts once a week, even if you change guilds.
## The vault and the Boost
In **Vault**, members give [[money|Precious Dragon Orbs]] or coins. With {bank} points it is full, and **everyone** gets +{bankXp}% XP for {bankDays} days, for the player and the Pals. Filling it again adds the days.
- **Points:** 1 Orb is worth 1 point, and so are {bankCoins} coins.
- **Limit:** each person gives up to {bankDay} points a day, adding Orbs and coins. It turns at 18:00, Brasília time.
- What you give belongs to the guild: it does not come back if you leave or are removed.
- If the guild ends before the vault is full, what is in it goes back to whoever gave it.
- The whole guild sees who gave, how much and when.
## Roles
- **Member:** chats, donates and collects the rewards.
- **Officer:** invites, answers requests, removes members, writes the message, picks the war squad and enrolls the guild.
- **Leader:** all of that, and also gives roles, changes the flag and can end the guild.
To leave, the leader hands over leadership first. If the leader goes {leaderAway} days without playing, an officer can take over.
## Chat
It is in the **Guild** tab of the chat. Only members read it, and messages are gone within 2 hours. Do not share passwords or personal data.`],
  },
  fair: {
    pt: ['Jogo justo', `
O Palidle foi feito para jogar sozinho, então deixar a aba aberta o dia todo **é permitido**. O que não vale é outro programa jogar no seu lugar.
## Pode
- Usar tudo o que está em [[automations|Automações]].
- Usar extensões que não mexem no jogo, como tradutor, leitor de tela ou bloqueador de anúncios.
- Fazer contas, planilhas e guias com os números do jogo.
## Não pode
- Programa, macro, clicador automático, extensão ou inteligência artificial que clique ou jogue por você.
- Mudar o jogo no navegador, ou mandar ao servidor o que você não ganhou.
- Usar um erro do jogo para ganhar vantagem. Achou um? Conte ao Suporte, nas Configurações.
## Como o jogo percebe
- O servidor confere se cada avanço cabe no tempo jogado.
- O jogo conta sinais de robô: navegador controlado por programa, cliques feitos por programa, cliques sempre no mesmo ritmo e em quantas horas do dia houve cliques.
- Não olhamos o que você digita, onde está o mouse, nem quais extensões você tem.
## O teste contra robôs
- Ele pode aparecer ao entrar na conta ou, durante o jogo, no aviso "Confirme que é você".
- Enquanto você não responde, a caçada continua. Só [[pvp|PvP]], [[colosseum|Arena]], [[raid|Invasão]] e [[market|mercado]] esperam.
- O teste **não é punição**. Uma conta só é suspensa por uma pessoa, depois de olhar o caso. Se achar que foi engano, fale com o Suporte.`],
    en: ['Fair play', `
Palidle was made to play on its own, so leaving the tab open all day **is allowed**. What does not count is another program playing for you.
## You can
- Use everything in [[automations|Automations]].
- Use extensions that do not touch the game, such as a translator, a screen reader or an ad blocker.
- Make calculations, spreadsheets and guides with the numbers of the game.
## You cannot
- Use a program, macro, auto clicker, extension or artificial intelligence that clicks or plays for you.
- Change the game in the browser, or send the server what you did not earn.
- Use a game error to get ahead. Found one? Tell Support, in Settings.
## How the game notices
- The server checks whether each gain fits the time played.
- The game counts signs of a robot: a browser controlled by a program, clicks made by a program, clicks always at the same pace and in how many hours of the day there were clicks.
- We do not look at what you type, where the mouse is, or which extensions you have.
## The robot test
- It can show up when you log in or, during the game, in the "Confirm it is you" notice.
- While you do not answer, the hunt goes on. Only [[pvp|PvP]], the [[colosseum|Arena]], [[raid|Raids]] and the [[market|market]] wait.
- The test **is not a punishment**. An account is only suspended by a person, after looking at the case. If you think it was a mistake, contact Support.`],
  },
  terms: {
    pt: ['Termos de Uso', `
Última atualização: 1 de janeiro de 2027. Ao criar uma conta ou jogar, você aceita estes termos. Se não concordar, não use o jogo.
## O que é o Palidle
- Um jogo idle de navegador, grátis para jogar.
- É um **projeto de fãs, não oficial**. Palworld, os nomes e os personagens dele pertencem à Pocketpair, Inc., que não participa do jogo nem o aprova.
- Representa o dono de algum conteúdo e quer falar sobre ele? Mande um pedido pelo Suporte do jogo ou pelo nosso Discord, no fim desta página. Ele será analisado, e o que for preciso será retirado.
## Quem pode jogar
- É preciso ter **13 anos ou mais**. Com menos de 18, use o jogo com a autorização dos seus pais ou responsáveis.
## A sua conta
- Ela é pessoal: não venda, não empreste e não passe a senha. Você responde pelo que é feito nela.
- O nickname não pode ofender, enganar nem usar o nome de outra pessoa.
- Você pode pedir para apagar a conta quando quiser. Veja [[account|Conta e privacidade]].
## Regras de convivência
- Jogue sem programas que joguem por você, sem mudar o jogo e sem explorar erros. As regras completas estão em [[fair|Jogo justo]].
- No chat, não vale ofensa, preconceito, ameaça, assédio, conteúdo sexual ou ilegal, golpe, propaganda repetida nem dados pessoais de ninguém.
- Não tente invadir, derrubar ou sobrecarregar o jogo. Achou uma falha de segurança? Conte ao Suporte.
## Itens e moedas do jogo
- Moedas, Dogecoins, Orbes, Pals e peças são só do jogo. **Não valem dinheiro** e não podem ser trocados por dinheiro.
- Votar em sites de ranking é opcional. O prêmio é um bônus, e nunca uma exigência para jogar.
## Compra de Orbes
- Comprar é opcional, e a venda pode estar fechada. Só pode comprar quem tem **18 anos ou mais**.
- O preço em reais aparece antes de pagar. O pagamento é por Pix, na página do **Mercado Pago**, e é uma compra única, sem cobrança automática.
- Os Orbes chegam à conta do jogo logo depois do pagamento, em geral em instantes. Não chegaram? Fale com o Suporte.
- Você pode desistir em até **7 dias** e receber o valor de volta pelo mesmo Pix, se não gastou os Orbes dessa compra. Peça em Configurações, na aba Suporte. Não mande documentos nem dados do banco.
- Se o pagamento for devolvido ou contestado, os Orbes dessa compra saem da conta.
- Os Orbes não podem ser sacados, vendidos nem passados para outra conta. O que foi comprado com eles, ou doado ao cofre de uma guilda, não tem devolução.
- Se o jogo for acabar, a venda fecha antes e isso é avisado nas novidades.
## Suspensão
- Quem descumpre as regras pode ter o progresso recusado, sair de um ranking ou ter a conta suspensa. Quem decide uma suspensão é uma pessoa, depois de olhar o caso.
## Funcionamento
- O jogo muda com o tempo: regras, números e prêmios podem ser ajustados. As mudanças aparecem nas novidades.
- Fazemos o possível para manter o jogo no ar e o progresso salvo, mas pode haver falhas, pausas ou o fim do jogo.
- Nada aqui tira os direitos que a lei garante a você.
## Mudanças nestes termos
- A data no começo mostra a última versão. Mudanças importantes são avisadas nas novidades do jogo.
## Lei e contato
- Valem as leis do Brasil, como o Código de Defesa do Consumidor, o Marco Civil da Internet e a LGPD.
- Fale com a gente em Configurações, na aba Suporte. Não tem conta? Abra um tópico privado no canal **atendimento** do nosso Discord: ${DISCORD}`],
    en: ['Terms of Use', `
Last updated: January 1, 2027. By creating an account or playing, you accept these terms. If you do not agree, do not use the game.
## What Palidle is
- An idle browser game, free to play.
- It is an **unofficial fan project**. Palworld, its names and its characters belong to Pocketpair, Inc., which takes no part in the game and does not endorse it.
- Do you represent the owner of some content and want to talk about it? Send a request through the game Support or our Discord, at the end of this page. It will be reviewed, and whatever is needed will be removed.
## Who can play
- You must be **13 or older**. If you are under 18, use the game with permission from your parents or guardians.
## Your account
- It is personal: do not sell it, lend it or share the password. You answer for what is done with it.
- The nickname cannot offend, mislead or use someone else's name.
- You can ask for the account to be deleted whenever you want. See [[account|Account and privacy]].
## Rules for living together
- Play without programs that play for you, without changing the game and without exploiting bugs. The full rules are in [[fair|Fair play]].
- In the chat there is no room for insults, prejudice, threats, harassment, sexual or illegal content, scams, repeated ads or anyone's personal data.
- Do not try to break into, take down or overload the game. Found a security flaw? Tell Support.
## Game items and coins
- Coins, Dogecoins, Orbs, Pals and pieces belong to the game only. **They have no money value** and cannot be exchanged for money.
- Voting on ranking websites is optional. The prize is a bonus, and never a requirement to play.
## Buying Orbs
- Buying is optional, and the sale can be closed. Only people **18 or older** can buy.
- The price, in Brazilian reais, shows before you pay. You pay with Pix, on the **Mercado Pago** page, and it is a single purchase, with no automatic charge.
- The Orbs arrive in the game account right after the payment, usually in moments. They did not arrive? Contact Support.
- You can change your mind within **7 days** and get the money back through the same Pix, if you did not spend the Orbs of that purchase. Ask in Settings, in the Support tab. Do not send documents or bank details.
- If the payment is returned or disputed, the Orbs of that purchase leave the account.
- Orbs cannot be withdrawn, sold or moved to another account. What was bought with them, or given to the vault of a guild, cannot be returned.
- If the game is going to end, the sale closes first and the patch notes say so.
## Suspension
- Anyone who breaks the rules can have progress refused, be taken off a ranking or have the account suspended. A suspension is decided by a person, after looking at the case.
## How it runs
- The game changes over time: rules, numbers and prizes can be adjusted. Changes show up in the patch notes.
- We do our best to keep the game online and the progress saved, but there can be failures, pauses or the end of the game.
- Nothing here takes away the rights the law gives you.
## Changes to these terms
- The date at the start shows the latest version. Important changes are announced in the patch notes of the game.
## Law and contact
- The laws of Brazil apply, such as the Consumer Protection Code, the Internet Civil Framework and the LGPD.
- Talk to us in Settings, in the Support tab. No account? Open a private thread in the **atendimento** (support) channel of our Discord: ${DISCORD}`],
  },
  account: {
    pt: ['Conta e privacidade', `
## Progresso
- Fica salvo na sua conta, a cada poucos segundos. Entre nela em qualquer navegador e continue.
- Só uma aba joga por vez. Se abrir em outra, a primeira avisa e para.
- O servidor confere cada avanço. O que não caberia no tempo jogado é recusado, e o jogo volta ao progresso salvo logo antes e continua sozinho. Se acontecer sem motivo, fale com o Suporte.
- Quando o jogo é atualizado, a página aberta se recarrega sozinha, fora de lutas, e a caçada continua.
## Entrar com o Google ou o Discord
- Já tem conta com usuário e senha? Em Configurações, na aba **Contas**, clique em Vincular. Depois disso, o botão do Google ou do Discord na tela de login abre a mesma conta, com o mesmo progresso.
- Cada conta aceita um Google e um Discord. O usuário e a senha continuam valendo.
- Para vincular ou desvincular, o jogo pede a sua senha, a não ser que você tenha acabado de entrar.
- Desvincular apaga o número que estava guardado.
## O que o Palidle guarda de você
- O **usuário**, a **senha** (embaralhada, ninguém consegue ler) e o **nickname**. Ele não pede e-mail, nome real nem telefone.
- Se você entra com o **Google** ou o **Discord**: o número da sua conta de lá, só para reconhecer você. O Discord também manda o nome e a foto, que são descartados na hora. Se a conta foi criada por eles, não há senha nossa.
- O seu progresso no jogo, os seus amigos e os convites.
- Quantos avanços o servidor recusou, e o último motivo.
- Contagens de sinais de robô por dia, apagadas em {signDays} dias, e quando você passou no teste. Veja [[fair|Jogo justo]].
- O teste contra robôs é da **Cloudflare**, que recebe o seu endereço IP e dados do navegador para responder. Nós não mandamos o seu nome nem a sua conta.
- Os avisos dos seus votos no **IdleHub**, por 180 dias, para não pagar o mesmo duas vezes. O seu nickname só vai para o site deles quando você clica em Votar no IdleHub; nada mais vai junto.
- Se você compra Orbes: a sua conta do jogo, o pacote, o valor, as datas e o número do pagamento, por 5 anos, por causa de impostos e devoluções, mesmo que a conta seja apagada. O pagamento é feito no **Mercado Pago**: o seu nome, CPF e banco ficam com eles, e nós não guardamos nada disso. Para eles vão só o pacote, o preço e o número do pedido.
- O nosso servidor no **Discord** é opcional. O que você faz lá segue a política de privacidade do Discord, e o jogo não envia nada da sua conta para ele. Se você pede o prêmio de quem entra, perguntamos ao Discord só se a sua conta está no nosso servidor, e guardamos uma marca embaralhada dela, para o mesmo Discord não ganhar duas vezes. Só com a marca, não dá para saber o número da conta. Ela fica mesmo se você desvincular.
- Os Pals que você anunciou no [[market|Mercado Clandestino]], até serem vendidos ou voltarem. Quem compra não vê de quem são.
- Os pedidos de suporte que você enviar. São apagados 180 dias depois da resposta, ou antes, se você apagar.
- Convites sem resposta somem depois de 180 dias.
- A guilda em que você está, o seu cargo, se está no time da guerra, quantas guerras lutou no mês e quanto você ajudou. Os Orbes e as moedas que doou ao cofre ficam no histórico por {bankHistory} dias, ou até ele encher. As lutas da última guerra ficam só até a seguinte. Pedidos e convites sem resposta somem em {guildAskDays} dias.
- As mensagens do chat Global e as da guilda ficam no máximo 2 horas.
- O histórico das invasões e as suas últimas partidas do PvP ficam {historyDays} dias.
- Quantas lutas contra outros jogadores você fez e venceu por dia e por semana, para as [[missions|missões]] de PvP. São só números, e somem em até {historyDays} dias.
- Os seus pontos na [[colosseum|Arena]], até a semana virar. Quem venceu a semana fica guardado por {championWeeks} semanas.
- Quantas semanas da Arena e quantas partidas do PvP com um elemento só você venceu, para as [[skins|skins]]. São só números, e ficam enquanto a conta existir.
- Um cookie, só para manter você dentro da conta.
- O seu endereço IP, a página pedida e o navegador, no registro de acessos do servidor. É para segurança, e some em cerca de 14 dias.
## Para que usamos
- Só para o jogo funcionar, para a segurança dele e para responder aos seus pedidos. Não vendemos dados, não há anúncios e não montamos um perfil seu.
## Quem vê
- Os amigos veem o que está em [[friends|Amigos e chat]].
- Quem está na sua [[guild|guilda]] vê o seu nickname, nível, personagem, cargo, força, time, estatísticas do jogo, quanto você ajudou e doou, e se você está online ou há quantos dias não joga. As guildas que lutam contra a sua veem o seu nickname e os Pals da formação, na luta.
- Em uma [[party|sala de luta]], quem está nela vê o seu nickname, nível, personagem e Pal em campo. Com a sala aberta, pode ser alguém que você não conhece.
- No ranking das Masmorras aparecem só o nickname, o andar e o tempo.
- No [[pvp|PvP]] e na [[raid|Invasão]], quem joga vê o seu nickname, nível, personagem, poder e os Pals da formação.
- Na [[colosseum|Arena]], o ranking mostra o seu nickname, pontos, vitórias e derrotas, e o oponente vê os Pals que você escolheu, na luta.
- Quem administra o jogo pode ver o seu progresso, para dar suporte e enviar presentes.
## Os seus direitos
Pela LGPD, você pode pedir para ver, corrigir ou apagar os seus dados. Use Configurações, na aba Suporte, com o assunto "Problema com a conta". Se não consegue entrar, abra um tópico privado no canal **atendimento** do nosso Discord: ${DISCORD} Nunca mande a sua senha.
## Cuide da conta
- Use uma senha que você não usa em outro lugar.
- Nunca passe a senha para ninguém. O suporte nunca pede.
- Se você só entra com o Google ou o Discord, cuide bem daquela conta: é ela que abre esta.
- Em um computador de outra pessoa, saia pela porta, no alto da tela.`],
    en: ['Account and privacy', `
## Progress
- It is saved to your account every few seconds. Log in from any browser and carry on.
- Only one tab plays at a time. If you open another, the first one warns you and stops.
- The server checks every gain. What would not fit the time played is refused, and the game goes back to what was saved just before and continues by itself. If it happens for no reason, contact Support.
- When the game is updated, an open page reloads by itself, outside of fights, and the hunt goes on.
## Logging in with Google or Discord
- Already have an account with a username and password? In Settings, in the **Accounts** tab, click Link. After that, the Google or Discord button on the login screen opens the same account, with the same progress.
- Each account takes one Google and one Discord. The username and password keep working.
- To link or unlink, the game asks for your password, unless you have just logged in.
- Unlinking deletes the number that was kept.
## What Palidle keeps about you
- Your **username**, your **password** (scrambled, nobody can read it) and your **nickname**. It does not ask for e-mail, real name or phone.
- If you log in with **Google** or **Discord**: the number of your account there, only to recognize you. Discord also sends the name and picture, which are thrown away at once. If the account was created through them, there is no password of ours.
- Your progress in the game, your friends and the invites.
- How many gains the server refused, and the last reason.
- Counts of robot signs per day, deleted in {signDays} days, and when you passed the test. See [[fair|Fair play]].
- The robot test is from **Cloudflare**, which receives your IP address and browser data to answer it. We do not send your name or your account.
- The notices of your votes on **IdleHub**, for 180 days, so the same one is not paid twice. Your nickname only goes to their website when you click Vote on IdleHub; nothing else goes with it.
- If you buy Orbs: your game account, the pack, the price, the dates and the payment number, for 5 years, because of taxes and refunds, even if the account is deleted. The payment happens on **Mercado Pago**: your name, CPF and bank stay with them, and we keep none of it. Only the pack, the price and the order number go to them.
- Our **Discord** server is optional. What you do there follows the privacy policy of Discord, and the game sends nothing from your account to it. If you ask for the prize for joining, we only ask Discord whether your account is in our server, and we keep a scrambled mark of it, so the same Discord does not win twice. The mark alone does not tell the account number. It stays even if you unlink.
- The Pals you listed at the [[market|Black Market]], until they are sold or come back. Buyers do not see whose they are.
- The support requests you send. They are deleted 180 days after the answer, or sooner if you delete them.
- Unanswered invites disappear after 180 days.
- The guild you are in, your role, whether you are in the war squad, how many wars you fought in the month and how much you helped. The Orbs and coins you gave to the vault stay in the history for {bankHistory} days, or until it is full. The fights of the latest war stay only until the next one. Unanswered requests and invites disappear in {guildAskDays} days.
- Global chat and guild messages stay for 2 hours at most.
- The raid history and your latest PvP matches stay for {historyDays} days.
- How many fights against other players you did and won per day and per week, for the PvP [[missions|missions]]. They are only numbers, and are gone within {historyDays} days.
- Your points in the [[colosseum|Arena]], until the week turns. The winner of the week is kept for {championWeeks} weeks.
- How many Arena weeks and how many PvP matches with a single element you won, for the [[skins|skins]]. They are only numbers, and stay while the account exists.
- One cookie, only to keep you logged in.
- Your IP address, the page requested and the browser, in the access log of the server. It is for security, and is gone in about 14 days.
## What we use it for
- Only for the game to work, for its security and to answer your requests. We do not sell data, there are no ads and we do not build a profile of you.
## Who sees it
- Your friends see what is listed in [[friends|Friends and chat]].
- The people in your [[guild|guild]] see your nickname, level, character, role, power, team, game stats, how much you helped and gave, and whether you are online or how many days you have been away. The guilds that fight yours see your nickname and the Pals in the formation, in the fight.
- In a [[party|fight room]], the people in it see your nickname, level, character and Pal in the field. With the room open, it can be someone you do not know.
- The Dungeon ranking shows only the nickname, the floor and the time.
- In [[pvp|PvP]] and [[raid|Raids]], players see your nickname, level, character, power and the Pals in the formation.
- In the [[colosseum|Arena]], the ranking shows your nickname, points, wins and losses, and your opponent sees the Pals you picked, in the fight.
- Whoever runs the game can see your progress, to give support and send gifts.
## Your rights
Under the LGPD, the Brazilian data law, you can ask to see, correct or delete your data. Use Settings, in the Support tab, with the subject "Account problem". If you cannot log in, open a private thread in the **atendimento** (support) channel of our Discord: ${DISCORD} Never send your password.
## Take care of your account
- Use a password you do not use anywhere else.
- Never give your password to anyone. Support never asks for it.
- If you only log in with Google or Discord, take good care of that account: it is what opens this one.
- On someone else's computer, log out with the door at the top of the screen.`],
  },
  soon: {
    pt: ['Em breve', `
Estas coisas já têm um lugar na tela, mas **ainda não funcionam**:
- **Habilidades de parceiro:** a ficha mostra, mas elas ainda não mudam a luta.
Quando uma delas chegar, aparece nas novidades, na exclamação no alto da tela.`],
    en: ['Coming soon', `
These things already have a place on the screen, but **do not work yet**:
- **Partner skills:** the sheet shows them, but they do not change the fight yet.
When one of them arrives, it shows in the news, on the exclamation mark at the top of the screen.`],
  },
}

export const PAGE_IDS = GROUPS.flatMap(({ pages }) => pages)
export const groupOf = (page) => GROUPS.find(({ pages }) => pages.includes(page))?.id

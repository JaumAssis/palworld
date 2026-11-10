// Módulo "Fundamentos de Nuvem" do curso de Modelos de Nuvem (SaaS, IaaS, PaaS) — nível iniciante, parte A.
// Cada lição tem 8 questões (3 múltipla escolha + 1 lacuna, duas vezes). Ver ../../index.js para
// o formato e a validação de boot. Curso conceitual: todo dado pessoal e todo custo é FICTÍCIO
// (unidades de custo inventadas), nenhuma marca, preço, versão ou estatística é afirmada, e os
// códigos são simulações didáticas em Python puro (executadas de verdade; saídas coladas são reais).
// A NIST é citada só como referência conceitual; LGPD só em visão geral, sem aconselhamento jurídico.
// Helpers locais: mcq(id, prompt, letra, [a,b,c,d], explicação) é o formato do boot; mq() recebe a
// alternativa CORRETA primeiro, mais as 3 erradas, e a posição final (letra) da correta — assim o
// texto e a letra nascem juntos e não se separam. fill() recebe a lista de respostas aceitas
// (a 1ª é a canônica); sl() monta um slide (code opcional).
const mcq = (id, prompt, answer, texts, explanation) => ({
  id,
  kind: 'mcq',
  prompt,
  choices: texts.map((text, i) => ({ id: 'abcd'[i], text })),
  answer,
  explanation
});

const mq = (id, prompt, pos, correct, wrongs, explanation) => {
  const i = 'abcd'.indexOf(pos);
  const texts = wrongs.slice();
  texts.splice(i, 0, correct);
  return mcq(id, prompt, pos, texts, explanation);
};

const fill = (id, prompt, code, accept, explanation) => ({ id, kind: 'fill', prompt, code, accept, explanation });

const sl = (title, body, code) => (code ? { title, body, code } : { title, body });

module.exports = {
  id: 'fundamentos-modelosnuvem',
  levelKey: 'beginner',
  order: 1,
  title: 'Fundamentos de Nuvem',
  subtitle: 'O que é a nuvem, como ela nasceu, como é feita por dentro e o que significam IaaS, PaaS e SaaS e a divisão de responsabilidades entre você e o provedor',
  accent: '#06b6d4',
  lessons: [
    {
      id: 'mnb-01-o-que-e-computacao-em-nuvem',
      title: 'O que é computação em nuvem',
      goal: 'Entender a nuvem como uso de computadores de outra organização pela internet, com a analogia da energia elétrica, e saber o que são servidor e datacenter.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'A analogia da energia elétrica',
            'Pense em como você usa eletricidade: você não tem uma usina em casa. Liga o aparelho na tomada, usa o quanto precisa e no fim do mês paga pelo que consumiu. Quem gera, transporta e conserta a energia é uma empresa especializada. A computação em nuvem segue a mesma ideia: em vez de comprar e cuidar dos próprios computadores, você usa computadores de uma empresa especializada, quando precisa, e paga conforme o uso. A tomada, aqui, é a internet.'
          ),
          sl(
            'Definição simples',
            'Computação em nuvem é usar recursos de computação (poder de processamento, armazenamento de arquivos, bancos de dados, programas) que pertencem a OUTRA organização e que você acessa pela internet, sob demanda. A organização que oferece esses recursos se chama PROVEDOR; quem os usa é o CLIENTE (uma pessoa, uma empresa, uma escola). Importante: a nuvem não é algo mágico nem sem lugar. É um conjunto de computadores reais, em prédios reais, só que não são seus.'
          ),
          sl(
            'O que é um servidor',
            'Um SERVIDOR é um computador cuja função é atender pedidos de outros computadores. Quando você abre um site, seu celular (o cliente) pede a página e um servidor responde enviando-a. Um servidor se parece com um computador comum, mas costuma ser mais robusto, ficar ligado o tempo todo e não ter tela nem teclado: é administrado à distância. Um mesmo servidor pode guardar arquivos, rodar um programa ou responder a milhares de pedidos por minuto.'
          ),
          sl(
            'O que é um datacenter',
            'Um DATACENTER é um prédio (ou parte dele) projetado para abrigar muitos servidores. Ele tem energia reforçada (com geradores e baterias para não desligar), refrigeração, conexões de internet redundantes, controle de acesso físico e vigilância. Reunir milhares de servidores em um lugar bem protegido e bem cuidado sai mais barato por servidor do que cada empresa montar o seu cantinho. Provedores de nuvem operam datacenters em vários lugares do mundo.'
          ),
          sl(
            'Exemplos do cotidiano',
            'Você provavelmente já usa a nuvem sem perceber: o e-mail que você lê pelo navegador e que continua lá quando troca de celular; a pasta de arquivos online que sincroniza fotos entre aparelhos; o vídeo que você assiste sem baixar; o editor de textos online em que várias pessoas escrevem juntas; o aplicativo de entregas que mostra o pedido em tempo real. Em todos, o programa e os dados ficam em servidores de um provedor, e seu aparelho só mostra o resultado.'
          ),
          sl(
            'Erros comuns e um cuidado de segurança',
            'Erro 1: achar que a nuvem é "um lugar sem lugar", onde os dados flutuam. Não: ficam em discos de servidores reais, em datacenters que têm endereço e país, o que importa para leis de privacidade. Erro 2: achar que, por estar na nuvem, tudo é automaticamente seguro ou automaticamente inseguro. Nenhum dos dois: o provedor protege os prédios e os equipamentos, mas ainda cabe a você usar senhas fortes e controlar quem acessa seus dados. Nas próximas lições você verá essa divisão em detalhes. Por fim, os dados pessoais que você guarda na nuvem (como lista de clientes) continuam sendo sua responsabilidade perante a lei, a LGPD, em visão geral; isso não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mq('q1', 'Qual frase descreve melhor a computação em nuvem?', 'a',
          'Usar recursos de computação de outra organização, acessados pela internet quando necessário',
          [
            'Guardar arquivos em um disco externo ligado ao computador da sua casa, para acessá-los depois',
            'Usar programas instalados que funcionam sem internet, rodando dentro do seu próprio computador',
            'Converter arquivos em uma forma imaterial, que existe na internet sem ocupar espaço em equipamentos'
          ],
          'Nuvem é consumo de recursos de um provedor pela internet. Disco externo e programas locais são seus equipamentos; e os dados na nuvem ocupam espaço físico em servidores reais.'),
        mq('q2', 'Na analogia da energia elétrica, o que corresponde à usina e à rede elétrica?', 'c',
          'O provedor de nuvem e seus datacenters, que produzem e entregam a capacidade',
          [
            'O seu celular ou computador, que produz a capacidade de computação consumida',
            'O aplicativo que você instala, porque é ele que gera todo o processamento usado',
            'A conta de pagamento mensal, que representa a infraestrutura por trás do serviço'
          ],
          'A usina é a organização especializada que produz e entrega o recurso: o provedor. Seu aparelho é só a tomada/uso; o aplicativo e a conta não produzem a capacidade.'),
        mq('q3', 'O que é um servidor?', 'b',
          'Um computador que atende pedidos enviados por outros computadores pela rede',
          [
            'Um programa de edição de textos que fica instalado só no computador do usuário',
            'Um cabo especial que liga o provedor de nuvem à casa do cliente',
            'Um prédio refrigerado onde ficam guardados os equipamentos de uma empresa'
          ],
          'Servidor é o computador que responde a pedidos (clientes). O prédio refrigerado é o datacenter; cabo e programa de edição não têm esse papel.'),
        fill('q4', 'Complete com a palavra: na nuvem, os recursos de outra organização são acessados pela ___.', 'Nuvem = usar recursos de um provedor pela ___', ['internet', 'rede'], 'O acesso aos recursos do provedor acontece pela internet, a "tomada" da analogia.'),
        mq('q5', 'Uma colega diz: "meus arquivos estão na nuvem, então não estão em nenhum computador". Qual a melhor correção?', 'd',
          'Estão em discos de servidores reais, dentro de datacenters do provedor que ficam em algum país',
          [
            'Ela está certa: arquivos na nuvem existem só como sinal de internet e não ocupam equipamento',
            'Estão guardados no próprio celular dela, e a nuvem funciona como uma imagem decorativa desses arquivos',
            'Estão em um servidor, mas ele fica dentro do escritório da própria empresa dela, sem datacenter'
          ],
          'Nuvem é infraestrutura física de outra organização. A localização importa para privacidade. Não é só sinal de internet, nem necessariamente o celular ou o escritório dela.'),
        mq('q6', 'Qual exemplo do dia a dia usa a nuvem?', 'a',
          'Um e-mail aberto pelo navegador em qualquer aparelho com internet',
          [
            'Uma calculadora do celular que funciona com o aparelho em modo avião',
            'Um documento salvo em um pen drive guardado na gaveta de casa',
            'Um jogo instalado de um disco, que roda sem conexão com a rede'
          ],
          'O e-mail acessado de qualquer aparelho está em servidores do provedor. Os outros exemplos dependem só do equipamento local.'),
        mq('q7', 'Por que um datacenter costuma ter geradores, refrigeração e controle de acesso físico?', 'c',
          'Porque abriga muitos servidores que precisam ficar ligados sem interrupção e protegidos',
          [
            'Porque a lei proíbe que servidores funcionem em locais sem geradores e sem câmeras',
            'Porque a internet só chega ao servidor se houver refrigeração, e o gerador envia o sinal',
            'Porque assim o provedor deixa de ser responsável pela segurança dos dados do cliente'
          ],
          'O objetivo é manter muitos servidores operando com energia, temperatura e proteção física adequadas. Isso não elimina a responsabilidade do cliente nem é exigência de sinal de internet.'),
        fill('q8', 'Complete: o prédio projetado para abrigar muitos servidores chama-se ___.', 'Prédio com muitos servidores = ___', ['datacenter', 'data center', 'centro de dados'], 'Datacenter (ou centro de dados) é o prédio que reúne os servidores com energia, refrigeração e segurança.')
      ]
    },
    {
      id: 'mnb-42-a-nuvem-que-voce-ja-usa',
      title: 'A nuvem que você já usa',
      goal: 'Reconhecer a nuvem em aplicativos do dia a dia, entender o que acontece com seus dados lá e adotar cuidados pessoais básicos de senha, autenticação em dois passos, backup e privacidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Fotos e e-mail: a nuvem no seu bolso',
            'Você provavelmente já usa a nuvem todos os dias. Exemplo 1: o armazenamento de fotos. Você tira uma foto, o celular envia uma cópia para servidores de um provedor, e ela aparece em outro aparelho em que você entre com a mesma conta. Por isso, se o celular se perde, as fotos enviadas continuam acessíveis. Exemplo 2: o e-mail em um navegador. As mensagens não estão no seu computador: ficam em servidores do provedor do e-mail, e qualquer aparelho com internet e senha mostra a mesma caixa de entrada. Lembrete: servidor é um computador que atende pedidos de outros; provedor é a organização dona desses servidores.'
          ),
          sl(
            'Streaming, mensagens e documentos compartilhados',
            'Exemplo 3: streaming de vídeo ou música. O arquivo fica nos servidores do provedor e chega ao seu aparelho aos poucos, sem você guardar tudo. Exemplo 4: aplicativos de mensagens. A mensagem sai do seu celular, passa por servidores e chega ao celular da outra pessoa, e o histórico muitas vezes pode ser recuperado em outro aparelho. Exemplo 5: documentos compartilhados. Várias pessoas editam o mesmo texto ao mesmo tempo, porque existe uma única cópia viva em um servidor, e cada pessoa vê a tela atualizada. Em todos os casos, seu aparelho funciona como uma janela para algo que está em outro lugar.'
          ),
          sl(
            'Por que isso já é nuvem',
            'Lembre a definição: nuvem é usar recursos de computação de OUTRA organização, pela internet, quando você precisa. Cada exemplo acima se encaixa: o programa e os dados ficam em servidores do provedor (recursos de outra organização), você chega até eles pela internet e usa só quando quer. Repare no pagamento: muitos desses serviços parecem gratuitos até certo limite de espaço e depois cobram por mais armazenamento, e outros vivem de anúncios. Em todos, vale o que você leu nas lições iniciais: não é mágica, são computadores reais em datacenters reais, de outra empresa. Por isso aparecem as perguntas "e os meus dados?" e "quem pode ver?".'
          ),
          sl(
            'O que acontece com seus dados',
            'Passo a passo: (1) o arquivo ou mensagem é ENVIADO pela internet; bons serviços protegem esse caminho com criptografia em trânsito, que embaralha o conteúdo para quem estiver no meio. (2) É GUARDADO em servidores do provedor, muitas vezes com cópias em mais de um lugar para não se perder. (3) Fica ligado à sua CONTA: quem entra na conta enxerga o conteúdo. (4) As regras de uso, retenção e apagamento estão nos TERMOS DE SERVIÇO e na política de privacidade do provedor, que vale a pena ler ao menos por alto. Dois cuidados: apagar um item pode não removê-lo na hora de todos os lugares (há prazos de retenção, conforme os termos do provedor), e a pessoa que controla a conta controla o acesso. Seus dados pessoais, como fotos de documentos, merecem atenção especial; em visão geral, a LGPD protege os titulares de dados, e isto não substitui orientação jurídica.'
          ),
          sl(
            'Cuidados pessoais: senhas e dois passos',
            'A conta é a chave de tudo, então proteja-a. SENHA FORTE: longa, difícil de adivinhar e DIFERENTE em cada serviço. Se você repete a mesma senha e um serviço vaza, quem pegou a senha tenta nos outros. Um gerenciador de senhas ajuda a guardar muitas senhas diferentes. AUTENTICAÇÃO EM DOIS PASSOS (também chamada de verificação em duas etapas): além da senha, o serviço pede uma segunda prova, como um código gerado no seu celular. Assim, mesmo que a senha vaze, a pessoa mal-intencionada não entra sem o segundo passo. Exemplo fictício: a conta de usuario@example.com tem senha forte e código no celular; um golpista que descobrir só a senha ainda fica de fora. Nunca compartilhe códigos recebidos por mensagem.'
          ),
          sl(
            'Cuidados pessoais: backup e privacidade',
            'BACKUP é uma cópia dos seus arquivos guardada de forma independente do original, em outro lugar. Atenção, erro muito comum: sincronização NÃO é backup. Se você apaga uma foto em um aparelho, a sincronização apaga nos outros também, porque ela espelha o estado atual. Um backup guarda uma versão separada, que ainda existe depois do apagamento acidental. Mantenha cópias importantes em mais de um lugar. PRIVACIDADE: revise com quem cada álbum ou documento está compartilhado. Cuidado com links do tipo "qualquer pessoa com o link pode ver": quem receber o link, e quem receber dele, abre o arquivo. Prefira compartilhar com pessoas específicas, defina prazo quando possível e tire acesso de quem não precisa mais. Evite guardar fotos de documentos e dados sensíveis sem necessidade, pois o que não está guardado não pode vazar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que um editor de textos online em que várias pessoas escrevem juntas é um exemplo de computação em nuvem?', 'b', [
          'O documento existe só dentro do computador de quem o criou, e os outros recebem cópias por e-mail',
          'Programa e documento ficam em servidores do provedor, e cada aparelho só mostra o resultado',
          'O texto vira um sinal de internet que flutua sem ocupar espaço em equipamento físico',
          'O editor roda instalado em cada computador, e eles conversam sem servidor'
        ], 'Na nuvem, programa e dados ficam em servidores de outra organização e o aparelho é só uma janela; por isso todos veem a mesma cópia. Cópias por e-mail e instalação sem servidor não permitiriam edição simultânea, e dados na nuvem ocupam equipamentos reais.'),
        mcq('q2', 'Seu celular foi perdido, mas as fotos enviadas aparecem ao entrar com a sua conta em um aparelho novo. O que explica isso?', 'd', [
          'As fotos ficam gravadas dentro do chip do celular e passam ao aparelho novo pelo número de telefone',
          'O aparelho novo recupera sozinho tudo que o antigo guardava, mesmo sem envio prévio pela internet',
          'O provedor tira as fotos de novo a partir do local onde o aparelho perdido foi visto pela última vez',
          'Uma cópia ficou guardada em servidores do provedor, ligada à sua conta'
        ], 'O envio anterior criou cópia nos servidores do provedor, acessível pela conta. O chip e a recuperação mágica não guardam fotos, e o provedor não refaz imagens.'),
        mcq('q3', 'Para que serve a autenticação em dois passos?', 'a', [
          'Exigir uma segunda prova além da senha, de modo que a senha sozinha não dê acesso à conta',
          'Fazer o serviço pedir a senha duas vezes seguidas',
          'Guardar duas cópias da senha em servidores diferentes para a conta não se perder',
          'Deixar a conta acessível por dois aparelhos ao mesmo tempo, sem código extra'
        ], 'O segundo passo é outra prova, como um código no celular, que barra quem descobriu só a senha. Pedir a senha duas vezes, duplicar a senha ou liberar dois aparelhos não adiciona essa segunda prova.'),
        fill('q4', 'Complete com a palavra: a cópia dos arquivos guardada de forma independente do original, em outro lugar, chama-se ___.', 'Cópia independente de arquivos = ___', ['backup', 'cópia de segurança', 'copia de seguranca'], 'Backup é a cópia independente que ainda existe se o original for apagado. Sincronização apenas espelha o estado atual.'),
        mcq('q5', 'Uma pessoa usa a mesma senha em e-mail, rede social e loja online. Qual é o principal risco?', 'c', [
          'A senha repetida deixa os três serviços mais lentos, pois eles validam a mesma informação juntos',
          'O provedor apaga as contas que tiverem senha repetida, para evitar confusão entre os servidores',
          'Se um desses serviços vazar a senha, quem a obteve pode tentar os outros',
          'Risco algum, porque senhas ficam só no aparelho e não passam por servidor'
        ], 'Reutilizar a senha faz um vazamento em um serviço comprometer os outros. A repetição não torna serviços lentos, não causa apagamento de contas, e senhas são conferidas em servidores dos provedores.'),
        mcq('q6', 'Você apaga uma foto no celular e ela some também dos outros aparelhos com a mesma conta. O que isso mostra?', 'a', [
          'Que a sincronização espelha o estado atual e, por isso, não substitui um backup feito à parte',
          'Que o provedor perdeu a foto por uma falha, e o correto seria ela continuar nos outros aparelhos',
          'Que a nuvem guarda uma única cópia por conta e não mantém cópias de segurança em outros lugares',
          'Que a foto continua nos outros aparelhos, e o sumiço é só efeito visual'
        ], 'A sincronização replica a mudança, inclusive o apagamento, então não protege contra exclusão acidental; um backup independente protegeria. Não houve falha do provedor, e a foto de fato some nos outros aparelhos.'),
        mcq('q7', 'Ao compartilhar um álbum com o ajuste "qualquer pessoa com o link pode ver", qual é o cuidado correto?', 'd', [
          'Nenhum, pois o link só funciona no aparelho de quem o criou, e as demais pessoas não conseguem abri-lo de jeito nenhum',
          'Trocar a senha da conta a cada envio, pois o link carrega a senha',
          'Apagar o álbum logo depois de enviar o link, pois o destinatário guarda uma cópia definitiva',
          'Lembrar que o link dá acesso a quem o receber e compartilhar somente com quem precisa'
        ], 'Um link aberto permite acesso a quem o tiver, e ele pode ser repassado; compartilhar com pessoas específicas reduz a exposição. O link não é preso ao aparelho, não carrega a senha e apagar o álbum tiraria o acesso de todos.'),
        fill('q8', 'Complete: a autenticação em ___ passos pede a senha e mais uma segunda prova.', 'Autenticação em ___ passos = senha + segunda prova', ['dois', '2'], 'São dois passos: a senha e uma segunda prova, como um código no celular.')
      ]
    },
    {
      id: 'mnb-02-antes-da-nuvem-servidor-proprio',
      title: 'Antes da nuvem: o servidor próprio',
      goal: 'Entender o modelo tradicional on-premises (comprar, instalar e manter) e seus problemas de capacidade fixa, ociosidade e picos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'On-premises: tudo em casa',
            'Antes da nuvem, uma empresa que precisava de um sistema (um site, um programa de vendas, um sistema de e-mail) comprava os próprios servidores e os instalava em uma sala sua. Isso se chama ON-PREMISES (no local, nas próprias instalações). A empresa é dona de tudo: máquinas, sala, refrigeração, internet, programas e pessoas para cuidar. Ainda existe muito on-premises hoje e ele é uma escolha válida em vários casos.'
          ),
          sl(
            'Os passos de ter um servidor próprio',
            'Para ter um servidor era preciso: (1) estimar quanto de capacidade seria necessário, às vezes meses antes; (2) comprar o equipamento e esperar a entrega; (3) instalar na sala, ligar energia e rede e instalar o sistema operacional (o programa básico que faz a máquina funcionar, como Windows ou Linux); (4) manter: trocar peças que falham, aplicar atualizações, fazer cópias de segurança, vigiar a segurança; (5) descartar com cuidado quando fica velho, apagando os dados antes. Cada passo exige gente, tempo e dinheiro.'
          ),
          sl(
            'Capacidade fixa',
            'Um servidor comprado tem tamanho definido: por exemplo, uma certa quantidade de processamento e de memória. Se o negócio cresce e a capacidade acaba, não dá para "esticar" a máquina na hora: é preciso comprar outra e esperar. Por isso as empresas tendiam a COMPRAR A MAIS, pensando no futuro. O erro de previsão custa caro nos dois sentidos: comprar de menos trava o negócio; comprar demais desperdiça dinheiro.'
          ),
          sl(
            'Ociosidade e picos',
            'OCIOSIDADE é a capacidade paga que fica sem uso. Exemplo: uma loja online precisa de muito poder na semana de promoções, mas no resto do ano usa uma fração. Se o servidor for comprado para aguentar a promoção, ele fica quase parado quase o ano todo. PICO é o momento de demanda muito acima do normal. Se o servidor for comprado para o uso normal, no pico o site fica lento ou cai e a empresa perde vendas. No modelo próprio, é difícil acertar os dois.'
          ),
          sl(
            'Um exemplo com números fictícios',
            'Imagine uma loja que usa, em média, 10 unidades de capacidade, mas tem um pico de 100 unidades por 3 dias no ano. Para não cair no pico, compra 100 unidades. Nos outros dias, usa só 10: 90 unidades pagas ficam paradas. Ao comprar 10 unidades, economiza, mas perde vendas no pico. A nuvem ataca exatamente esse impasse: capacidade que pode crescer e encolher, pagando só pelo que se usa (você verá nas próximas lições).'
          ),
          sl(
            'Segurança e responsabilidade no modelo próprio',
            'No on-premises a empresa é responsável por tudo, inclusive pela segurança física (quem entra na sala dos servidores), por apagar com segurança os dados de discos descartados e por manter os sistemas atualizados. Isso dá muito controle, mas exige equipe preparada. Dados pessoais de clientes guardados nesses servidores continuam sob responsabilidade da empresa pela LGPD (visão geral; não é aconselhamento jurídico). Erro comum: achar que servidor próprio é "mais seguro" por estar à vista; sem atualização e cópias de segurança, ele pode ser bem mais frágil.'
          )
        ]
      },
      questions: [
        mq('q1', 'O que significa um sistema rodar on-premises?', 'd',
          'Os servidores ficam nas instalações da própria organização, que cuida de tudo',
          [
            'Os servidores ficam em um datacenter de outra empresa, acessados pela internet',
            'O sistema roda dentro do navegador do usuário, sem depender de servidor',
            'O sistema é instalado em um telefone celular e funciona sem rede'
          ],
          'On-premises é estar nas instalações próprias, com a organização responsável por equipamentos, sala e pessoas. Servidores de outra empresa seriam nuvem.'),
        mq('q2', 'Uma loja comprou um servidor para aguentar o pico de 3 dias de promoção do ano. O que acontece no resto do ano?', 'b',
          'Boa parte da capacidade paga fica ociosa, sem uso, mas continua custando',
          [
            'A capacidade encolhe sozinha e a empresa deixa de pagar pelo que não usa',
            'O servidor passa a ser emprestado automaticamente para outras empresas da região',
            'A capacidade extra se transforma em espaço para guardar mais dados sem custo'
          ],
          'Capacidade fixa comprada para o pico fica ociosa fora dele. Servidor próprio não encolhe nem é emprestado automaticamente.'),
        mq('q3', 'Qual é o risco de comprar um servidor pequeno, pensado só para o uso normal?', 'a',
          'No pico de demanda o sistema pode ficar lento ou cair e a empresa perde vendas',
          [
            'O servidor ficará obrigatoriamente ocioso durante a maior parte do ano',
            'O sistema operacional deixará de funcionar por falta de atualizações automáticas',
            'A empresa será obrigada a vender os dados dos clientes para pagar a compra'
          ],
          'Comprar de menos trava o negócio nos picos. A ociosidade é o problema de comprar demais, e os outros riscos citados não decorrem do tamanho.'),
        fill('q4', 'Complete: a capacidade paga que fica sem uso chama-se ___.', 'Capacidade paga e sem uso = ___', ['ociosidade', 'capacidade ociosa', 'ociosa'], 'Ociosidade é a parte da capacidade comprada que não está sendo usada.'),
        mq('q5', 'Qual item NÃO faz parte do trabalho de manter um servidor próprio?', 'c',
          'Receber uma fatura mensal calculada pelo consumo medido de recursos',
          [
            'Aplicar atualizações do sistema e trocar peças que falham',
            'Fazer cópias de segurança e vigiar a segurança da máquina',
            'Controlar quem entra fisicamente na sala onde o servidor está'
          ],
          'A cobrança por consumo medido é típica da nuvem. No on-premises o trabalho é atualização, peças, cópias de segurança e segurança física.'),
        mq('q6', 'Por que as empresas tendiam a comprar servidores maiores do que precisavam?', 'd',
          'Como ampliar demorava, era mais seguro comprar já prevendo o crescimento',
          [
            'Porque servidores maiores gastam menos energia e dispensam qualquer manutenção',
            'Porque a lei obrigava as empresas a manter servidores com capacidade dobrada',
            'Porque servidores grandes se desligam sozinhos quando não há uso, sem custo'
          ],
          'Como ampliar leva tempo, compra-se a mais por precaução. Os demais motivos são falsos: servidores grandes não dispensam manutenção nem existe tal exigência legal.'),
        mq('q7', 'Uma pessoa afirma: "servidor próprio é mais seguro porque está à vista". Qual a avaliação mais correta?', 'b',
          'Depende de como é cuidado: sem atualizações e cópias de segurança, pode ser frágil',
          [
            'Está correta: ver o servidor garante proteção contra ataques vindos da internet',
            'Está errada porque servidores próprios não podem receber atualizações de segurança',
            'Está correta, pois a lei dispensa servidores próprios de proteger dados pessoais'
          ],
          'A segurança vem das práticas (atualizar, copiar, controlar acessos), não da localização. Servidores próprios recebem atualizações e a LGPD continua valendo para eles.'),
        fill('q8', 'Complete com o nome do modelo em que a empresa mantém os servidores nas próprias instalações.', 'Servidores nas instalações da empresa = on-___ (palavra final: "premises")', ['premises', 'on-premises', 'on premises', 'onpremises'], 'O nome do modelo é on-premises: nas próprias instalações.')
      ]
    },
    {
      id: 'mnb-43-como-o-pedido-chega-cliente-servidor-e-internet',
      title: 'Como o pedido chega: cliente, servidor e internet',
      goal: 'Entender cliente e servidor, requisição e resposta, endereço, internet como rede de redes e latência, e por que a nuvem precisa de conexão.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Cliente e servidor',
            'Toda vez que você usa um serviço de nuvem, há dois papéis. O CLIENTE é quem faz o pedido: o seu navegador ou o aplicativo do celular. O SERVIDOR é o computador que recebe o pedido e responde. São papéis, não tipos de máquina: um mesmo computador pode ser cliente em um momento e servidor em outro. Exemplo: ao abrir a página de uma loja, seu celular é o cliente e um servidor da loja responde com a página.'
          ),
          sl(
            'Requisição e resposta',
            'A conversa tem sempre duas partes. A REQUISIÇÃO é o pedido do cliente: diz o que ele quer ("quero a página de contato"). A RESPOSTA é o que o servidor devolve: um código de resultado mais o conteúdo. Alguns códigos usados na web: 200 significa "deu certo, aqui está"; 404 significa "o servidor respondeu, mas não achou o que você pediu"; 405 significa "esse tipo de pedido não é permitido aqui". Perceba que receber 404 NÃO quer dizer que a internet caiu: o servidor foi alcançado e respondeu que a página não existe.'
          ),
          sl(
            'Endereços: números e nomes',
            'Para o pedido chegar, é preciso saber para onde ir. Cada aparelho na rede tem um ENDEREÇO IP, um número como 192.0.2.10 (faixa reservada para exemplos). Números são ruins de lembrar, então usamos NOMES DE DOMÍNIO, como www.example.com. Um serviço da internet chamado DNS (sistema de nomes de domínio) funciona como uma lista telefônica: traduz o nome que você digita para o número do servidor. Fluxo: você digita o nome, o DNS devolve o número, e só então o pedido é enviado a esse número.'
          ),
          sl(
            'A internet é uma rede de redes',
            'Uma REDE é um conjunto de computadores conectados para trocar informações, como a rede de uma casa ou de uma empresa. A INTERNET é a união de milhões de redes ligadas entre si, sem um único dono. Seu pedido é cortado em pedaços pequenos, chamados pacotes, e cada pacote passa por vários equipamentos intermediários (roteadores) que o encaminham até o destino, onde os pedaços são juntados e a resposta volta pelo caminho inverso. Analogia: carta dividida em várias cartas menores que passam por agências dos correios diferentes. Veja o curso de Redes para os detalhes.'
          ),
          sl(
            'Latência e por que a nuvem precisa de conexão',
            'LATÊNCIA é o tempo que um pedido leva para ir e a resposta voltar. Dois fatores principais: a DISTÂNCIA (o sinal não viaja mais rápido que um limite físico) e a quantidade de equipamentos no caminho. Por isso, escolher um datacenter mais perto dos usuários costuma reduzir a latência. Não confunda com largura de banda, que é quanto dado passa por segundo: uma rede pode ter muita largura e ainda assim latência alta. E por que a nuvem precisa de conexão? Porque o programa e os dados estão no servidor do provedor, longe do seu aparelho. Sem conexão, o pedido não chega, e o serviço fica inacessível para você, mesmo que ele esteja funcionando perfeitamente.'
          ),
          sl(
            'Simulação: pedido, resposta e distância',
            'Simulação didática em Python puro, sem rede de verdade: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: "paginas" é um dicionário com o que o servidor sabe entregar; "servidor" é uma função que recebe a requisição (método e caminho) e devolve (código, conteúdo): se o método não é GET devolve 405, se o caminho existe devolve 200 com a página, senão 404. O laço envia três pedidos e mostra as respostas. O segundo bloco estima a latência mínima: ida e volta é o dobro da distância dividida por uns 200 km por milissegundo (valor aproximado para sinal em fibra). Os números são só ilustração e já ignoram equipamentos no caminho, então a latência real é maior.',
            `# simulacao didatica: cliente, servidor, requisicao, resposta e latencia (sem rede real)
paginas = {'/inicio': 'Bem-vindo', '/contato': 'Fale conosco'}

def servidor(requisicao):
    metodo, caminho = requisicao
    if metodo != 'GET':
        return (405, 'Metodo nao permitido')
    if caminho in paginas:
        return (200, paginas[caminho])
    return (404, 'Pagina nao encontrada')

pedidos = [('GET', '/inicio'), ('GET', '/preco'), ('POST', '/inicio')]
for pedido in pedidos:
    codigo, corpo = servidor(pedido)
    print(pedido, '->', codigo, corpo)

# latencia minima aproximada: ida e volta, sinal a cerca de 200 km por milissegundo
for km in (50, 2000, 10000):
    ms = 2 * km / 200
    print(km, 'km -> pelo menos', ms, 'ms de ida e volta')

# Saída real (executada; determinística):
# ('GET', '/inicio') -> 200 Bem-vindo
# ('GET', '/preco') -> 404 Pagina nao encontrada
# ('POST', '/inicio') -> 405 Metodo nao permitido
# 50 km -> pelo menos 0.5 ms de ida e volta
# 2000 km -> pelo menos 20.0 ms de ida e volta
# 10000 km -> pelo menos 100.0 ms de ida e volta`
          ),
          sl(
            'Erros comuns',
            'Erro 1: achar que 404 é "internet fora do ar". Não: é uma resposta do servidor. Erro 2: achar que cliente é sempre uma pessoa; o cliente pode ser um programa que consulta outro. Erro 3: achar que a internet é uma coisa só, de uma empresa; é uma rede de redes. Erro 4: confundir latência (tempo de espera) com largura de banda (volume por segundo). Erro 5: achar que "na nuvem" dispensa conexão; sem ela, não se alcança o servidor. Cuidado de segurança: em redes públicas, prefira conexões protegidas (criptografia em trânsito) para não expor senhas e dados pessoais.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Seu celular abre um aplicativo de entregas que busca a lista de restaurantes. Quais são os papéis?', 'c', [
          'O celular é o servidor, porque guarda a lista de restaurantes, e o provedor é o cliente que a consulta',
          'Os dois são clientes, pois só quem está em um datacenter pode ser chamado de servidor',
          'O celular é o cliente que pede, e o servidor do provedor é quem responde com a lista',
          'O celular age como cliente e servidor ao mesmo tempo, sem outro computador'
        ], 'Quem faz o pedido é o cliente; quem atende é o servidor, aqui em um datacenter. Os papéis não se invertem nesse caso, e sem outro computador não haveria lista nenhuma para buscar.'),
        mcq('q2', 'Um cliente pede a página /preco e recebe o código 404. O que isso significa?', 'a', [
          'O servidor foi alcançado e respondeu que não achou o conteúdo pedido',
          'A internet do cliente caiu e o pedido não conseguiu sair do aparelho dele',
          'O servidor está desligado e não conseguiu receber o pedido enviado',
          'O pedido deu certo e a página foi entregue completa, sem nenhum problema'
        ], 'Código 404 é uma resposta do servidor dizendo que o conteúdo não existe. Se a internet tivesse caído ou o servidor estivesse desligado, nem haveria resposta, e sucesso seria código 200.'),
        mcq('q3', 'Qual frase descreve melhor a internet?', 'd', [
          'Um enorme servidor único, mantido por uma só empresa que entrega todas as páginas',
          'Um cabo exclusivo que liga cada casa direto ao datacenter do provedor de nuvem',
          'Um programa instalado no celular que baixa e guarda os sites existentes',
          'Uma rede de redes interligadas, sem um único dono'
        ], 'A internet é a união de muitas redes ligadas entre si. Ela não é um servidor único, nem um cabo exclusivo, nem um programa que guarda os sites.'),
        fill('q4', 'Complete com a palavra: o tempo que um pedido leva para ir e a resposta voltar chama-se ___.', 'Tempo de ida e volta de um pedido = ___', ['latência', 'latencia'], 'Latência é o tempo de ida e volta; depende da distância e do número de equipamentos no caminho.'),
        mcq('q5', 'Um serviço está disponível em duas regiões: uma a 50 km e outra a 10000 km dos usuários. Pensando só na latência, qual é a melhor escolha e por quê?', 'b', [
          'A de 10000 km, porque quanto mais longe, mais rápido o atendimento',
          'A de 50 km, porque menor distância significa menor tempo mínimo de ida e volta',
          'A de 50 km, mas só se houver mais largura de banda, pois a distância não pesa na latência',
          'Tanto faz, o tempo de ida e volta não depende de onde o servidor está'
        ], 'Na simulação, 50 km dá ao menos 0,5 ms e 10000 km ao menos 100 ms: a distância aumenta a latência mínima. Largura de banda é outra coisa, e o local do servidor importa.'),
        mcq('q6', 'Para que serve o DNS?', 'c', [
          'Proteger o conteúdo do pedido, embaralhando as informações enquanto elas viajam pela rede',
          'Guardar uma cópia das páginas dos sites para que elas abram mais rápido no aparelho',
          'Traduzir o nome de domínio digitado para o endereço numérico do servidor',
          'Cobrar do cliente pelo uso da internet de acordo com os pedidos feitos no mês'
        ], 'O DNS funciona como lista telefônica de nomes para números. Embaralhar o conteúdo é criptografia, guardar cópias é cache, e cobrança não é função do DNS.'),
        mcq('q7', 'Por que um serviço de nuvem fica inacessível quando o seu aparelho está sem conexão com a internet?', 'b', [
          'O provedor desliga os servidores ao perceber que o cliente está sem conexão',
          'Os dados estão no servidor do provedor, e o pedido não consegue chegar até ele',
          'O serviço apaga os dados do cliente toda vez que a conexão é interrompida',
          'O servidor funciona só dentro do aparelho do cliente e precisa de internet para ligar'
        ], 'O serviço pode estar funcionando, mas sem rede o pedido não chega ao servidor remoto. O provedor não desliga servidores nem apaga dados por isso, e o servidor não fica no aparelho.'),
        fill('q8', 'Na simulação, o que a linha abaixo mostra para o pedido da página existente? Complete o código de resposta.', `print(servidor(('GET', '/inicio'))[0])   # mostra: ___`, ['200'], 'A página /inicio existe, então o servidor devolve o código 200, que significa que deu certo.')
      ]
    },
    {
      id: 'mnb-03-as-cinco-caracteristicas-essenciais',
      title: 'As cinco características essenciais da nuvem',
      goal: 'Reconhecer as cinco características essenciais de um serviço de nuvem segundo a referência conceitual do NIST e aplicá-las a exemplos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como saber se algo é mesmo nuvem',
            'Muita coisa é chamada de "nuvem" só por marketing. Para ter um critério, usa-se uma definição estável publicada pelo NIST (um instituto de padrões dos Estados Unidos) e muito citada no mundo todo. Ela diz que a nuvem tem CINCO características essenciais, TRÊS modelos de serviço (IaaS, PaaS, SaaS) e QUATRO modelos de implantação (pública, privada, comunitária e híbrida). Neste módulo vemos as cinco características e, depois, os três modelos. Os modelos de implantação aparecem no módulo seguinte. O NIST aqui é só uma referência conceitual.'
          ),
          sl(
            '1. Autoatendimento sob demanda',
            'Você consegue pedir e liberar recursos sozinho, quando quiser, por um site ou painel, sem precisar telefonar e esperar um atendente humano do provedor. Exemplo: em minutos, você cria uma máquina virtual (um computador simulado, que veremos depois) por um formulário. Erro comum: confundir com "fácil". O ponto é não depender de uma pessoa do outro lado para cada pedido.'
          ),
          sl(
            '2. Acesso amplo pela rede',
            'Os recursos ficam disponíveis pela rede (a internet, em geral) e podem ser acessados de aparelhos variados: computador, celular, tablet. Você não precisa estar na sala dos servidores nem em uma rede especial da empresa. Exemplo: abrir seus arquivos online do celular em viagem. Cuidado de segurança: acesso de qualquer lugar significa que a proteção de contas (senha forte e autenticação em dois passos) é essencial.'
          ),
          sl(
            '3. Agrupamento de recursos',
            'O provedor reúne seus servidores em um grande conjunto (um "pool") e distribui partes dele entre muitos clientes, ao mesmo tempo, de forma isolada: cada cliente só enxerga o que é seu. Você normalmente não escolhe qual servidor exato vai usar. Analogia: um prédio de apartamentos, em que cada morador tem a sua porta, mas a estrutura é compartilhada. Esse compartilhamento é o que baixa o custo, e o isolamento entre clientes é um ponto central de segurança.'
          ),
          sl(
            '4. Elasticidade rápida',
            'Os recursos podem aumentar e diminuir rapidamente conforme a necessidade, às vezes de forma automática. Na promoção, você sobe de 2 para 20 máquinas; depois da promoção, volta para 2. Para quem usa, parece que a capacidade é quase infinita. É a resposta direta à capacidade fixa e à ociosidade do servidor próprio. Erro comum: achar que elasticidade é automática por padrão; muitas vezes é preciso configurar regras.'
          ),
          sl(
            '5. Serviço medido',
            'O uso é medido (horas de máquina, espaço guardado, dados transferidos) e você paga pelo que consumiu, com relatórios de quanto usou. A medição também permite controlar gastos, criar alertas e descobrir desperdício. Exemplo: assim como a conta de luz mostra o consumo em kWh, o provedor mostra quantas horas sua máquina ficou ligada. Resumo mental das cinco: PEDIR sozinho, ACESSAR de qualquer lugar, COMPARTILHAR a infraestrutura, CRESCER e ENCOLHER, MEDIR o uso.'
          )
        ]
      },
      questions: [
        mq('q1', 'Uma equipe cria uma nova máquina virtual em minutos, por um painel, sem falar com nenhum atendente do provedor. Qual característica essencial isso mostra?', 'b',
          'Autoatendimento sob demanda, porque a equipe pede o recurso sozinha',
          [
            'Agrupamento de recursos, porque a máquina vem de um conjunto de servidores',
            'Serviço medido, porque a máquina será cobrada por hora de uso depois',
            'Acesso amplo pela rede, porque o painel pode ser aberto em qualquer lugar'
          ],
          'O ponto aqui é pedir recursos sozinho, sem intermediação humana. As outras características existem, mas não são o que a situação descreve.'),
        mq('q2', 'Uma loja vai de 2 para 20 máquinas na promoção e volta para 2 depois. Qual característica essencial isso ilustra?', 'd',
          'Elasticidade rápida, porque a capacidade cresce e encolhe com a demanda',
          [
            'Autoatendimento sob demanda, porque a loja pede máquinas por conta própria',
            'Serviço medido, porque a loja passa a pagar pelo que consome',
            'Agrupamento de recursos, porque várias lojas compartilham os servidores'
          ],
          'Crescer e encolher rapidamente conforme a demanda é a elasticidade. Pedir sozinho, medir e agrupar são outras características, aqui secundárias.'),
        mq('q3', 'O que o agrupamento de recursos (pool) significa para o cliente?', 'a',
          'O provedor divide a infraestrutura entre clientes, de forma isolada',
          [
            'Cada cliente recebe um servidor físico exclusivo, escolhido e visitado por ele no datacenter',
            'Os clientes enxergam os arquivos uns dos outros para compartilhar o custo igualmente',
            'O provedor junta os clientes em uma única conta, com uma senha comum'
          ],
          'Pool é compartilhamento de infraestrutura com isolamento entre clientes. Servidor exclusivo e arquivos visíveis entre clientes contradizem a ideia.'),
        fill('q4', 'Complete: na característica de serviço ___, o uso é medido e o cliente paga pelo que consumiu.', 'Serviço ___ = uso medido e pago conforme o consumo', ['medido'], 'Serviço medido: o provedor mede horas, espaço e tráfego e cobra pelo consumo.'),
        mq('q5', 'Qual das opções NÃO é uma das cinco características essenciais?', 'c',
          'Exigir do cliente a compra antecipada de servidores físicos para começar',
          [
            'Elasticidade rápida, com recursos que aumentam e diminuem conforme a demanda',
            'Serviço medido, com consumo registrado e cobrado conforme o uso',
            'Acesso amplo pela rede, por aparelhos variados como celulares e notebooks'
          ],
          'Comprar servidores físicos adiantado é o oposto do autoatendimento sob demanda com pagamento por uso. As demais são características essenciais.'),
        mq('q6', 'Um serviço chamado de "nuvem" exige que você ligue para o provedor e espere dias para liberar cada máquina. Qual característica essencial está faltando?', 'a',
          'Autoatendimento sob demanda, pois o pedido depende de uma pessoa do provedor',
          [
            'Serviço medido, pois a espera impede qualquer cobrança',
            'Acesso amplo pela rede, pois a ligação usa o telefone em vez da internet',
            'Agrupamento de recursos, pois sem atendimento não há servidor disponível'
          ],
          'Depender de atendente para cada pedido contraria o autoatendimento. As outras características não são afetadas pela espera.'),
        mq('q7', 'Por que o acesso de qualquer lugar pela rede torna mais importante proteger as contas com senha forte e autenticação em dois passos?', 'b',
          'Porque quem obtiver a credencial pode tentar entrar de qualquer lugar da internet',
          [
            'Porque o provedor deixa de proteger os servidores quando o acesso é pela internet',
            'Porque senhas fortes aumentam a velocidade da rede entre o celular e o servidor',
            'Porque a lei exige senha forte para quem acessa de fora do país'
          ],
          'Sem a barreira de uma rede interna, a credencial passa a ser a porta de entrada. O provedor continua protegendo a infraestrutura; senha não muda velocidade e a lei não faz essa distinção por país.'),
        fill('q8', 'Complete com o nome do instituto de padrões cuja definição de nuvem lista as cinco características essenciais.', 'Definição de computação em nuvem publicada pelo ___', ['nist'], 'O NIST publicou a definição conceitual de nuvem com cinco características, três modelos de serviço e quatro de implantação.')
      ]
    },
    {
      id: 'mnb-04-datacenters-regioes-e-zonas',
      title: 'Datacenters, regiões e zonas de disponibilidade',
      goal: 'Entender regiões, zonas de disponibilidade e latência, e por que replicar em mais de um lugar aumenta a disponibilidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Onde a nuvem fica de verdade',
            'Provedores não têm um datacenter só: têm muitos, espalhados pelo mundo e organizados em níveis. Esses níveis existem por dois motivos: chegar perto dos usuários e sobreviver a problemas locais (queda de energia, incêndio, enchente, falha de rede). O vocabulário muda entre provedores, mas a ideia de REGIÃO e ZONA aparece na maioria.'
          ),
          sl(
            'Região',
            'Uma REGIÃO é uma área geográfica onde o provedor tem datacenters, normalmente ligada a um país ou cidade grande (por exemplo, "uma região no Brasil", "uma região na Europa"). Ao criar um recurso você escolhe em qual região ele ficará. A escolha afeta: a distância dos usuários, o preço (varia entre regiões), os serviços disponíveis (conforme a documentação do provedor) e as leis aplicáveis aos dados, tema de privacidade que voltará mais tarde.'
          ),
          sl(
            'Zona de disponibilidade',
            'Dentro de uma região, o provedor costuma ter várias ZONAS DE DISPONIBILIDADE: grupos de datacenters com energia, refrigeração e rede independentes, próximos o bastante para se falarem rápido, mas separados o suficiente para que um problema em uma zona não derrube as outras. Analogia: um banco com várias agências na mesma cidade; se uma fecha por falta de luz, as outras continuam atendendo. Se sua aplicação roda em duas zonas, a falha de uma não a derruba por completo.'
          ),
          sl(
            'Latência',
            'LATÊNCIA é o tempo que um sinal leva para ir de um ponto a outro e voltar. Quanto mais longe o servidor, maior a latência, porque os dados percorrem cabos por distâncias maiores. Para um usuário, isso significa páginas mais lentas e vídeos que demoram para começar. Por isso é comum escolher a região mais perto dos seus usuários. Erro comum: achar que a internet é instantânea e a distância não importa. Ela é rápida, mas não instantânea.'
          ),
          sl(
            'Por que replicar',
            'REPLICAR é manter cópias do mesmo sistema ou dos mesmos dados em mais de um lugar. Se tudo estiver em um único datacenter e ele falhar, o serviço cai. Com cópias em duas zonas, o serviço continua na outra. Com cópias em duas regiões, ele sobrevive até a um desastre regional, e ainda atende usuários de lugares distantes com menos latência. O custo é pagar por mais recursos e manter as cópias sincronizadas. Replicar também é diferente de ter cópia de segurança (backup): replicar protege contra queda, mas um erro humano apagando dados também pode ser replicado, então os dois são necessários.'
          ),
          sl(
            'Escolhendo região com cuidado',
            'Resumo de decisão: perto dos usuários para menos latência; mais de uma zona para tolerar falhas de um datacenter; mais de uma região para tolerar desastres regionais ou atender o mundo todo; e atenção à lei: dados pessoais de pessoas no Brasil guardados em região de outro país podem envolver regras de transferência internacional da LGPD (visão geral, não é aconselhamento jurídico). Confira sempre quais regiões e serviços o provedor oferece na documentação da versão em uso.'
          )
        ]
      },
      questions: [
        mq('q1', 'O que é uma região de um provedor de nuvem?', 'c',
          'Uma área geográfica com datacenters, cuja localização o cliente escolhe',
          [
            'Um tipo de máquina virtual mais potente, reservada para grandes empresas clientes',
            'Um plano de preços com desconto para quem usa a nuvem por mais de um ano',
            'Um programa que protege os dados do cliente contra qualquer tipo de erro'
          ],
          'Região é um local geográfico com datacenters. Máquina potente, plano de preços e programa de proteção são outras coisas.'),
        mq('q2', 'Qual a vantagem de rodar uma aplicação em duas zonas de disponibilidade?', 'a',
          'Se uma zona perder energia, a outra, com energia própria, continua atendendo os usuários',
          [
            'A latência desaparece para usuários de outros países, pois as zonas ficam espalhadas pelos continentes',
            'A aplicação passa a não precisar de cópia de segurança, porque a zona dupla já protege os dados',
            'Os dados passam a ficar fora de qualquer lei, pois não estão mais em um único lugar'
          ],
          'Zonas têm energia e rede independentes, então uma falha local não derruba tudo. Elas ficam na mesma região, não zeram latência, não substituem backup e não afastam leis.'),
        mq('q3', 'Os usuários de uma loja estão no Brasil, mas ela hospeda o site em uma região do outro lado do mundo. O que é provável?', 'd',
          'Maior latência: os dados percorrem uma distância maior a cada pedido',
          [
            'O site ficará mais barato e mais rápido porque regiões distantes têm menos clientes',
            'O site deixará de funcionar, pois regiões só atendem usuários do mesmo país',
            'Nada muda, pois a internet entrega os dados com a mesma velocidade em qualquer distância'
          ],
          'A distância aumenta o tempo de ida e volta. Regiões atendem usuários de qualquer lugar, e o preço não garante vantagem de velocidade.'),
        fill('q4', 'Complete: o tempo que um sinal leva para ir e voltar entre usuário e servidor chama-se ___.', 'Tempo de ida e volta do sinal = ___', ['latência', 'latencia'], 'Latência é o atraso na comunicação; cresce com a distância.'),
        mq('q5', 'Qual é a diferença correta entre replicar e fazer backup?', 'b',
          'Replicar mantém cópias ativas contra quedas; o backup serve para recuperar dados apagados',
          [
            'São exatamente a mesma coisa, só que com nomes diferentes em cada provedor de nuvem',
            'Replicar serve para acelerar o site; o backup serve para reduzir os custos da hospedagem',
            'Replicar guarda o histórico de versões antigas; o backup mantém só a versão atual'
          ],
          'A replicação mantém o sistema disponível; um erro que apaga dados pode se replicar, por isso o backup (cópia separada no tempo) continua necessário. Não são sinônimos nem têm as finalidades invertidas.'),
        mq('q6', 'Uma empresa guarda dados pessoais de clientes brasileiros e quer escolher uma região em outro país. Qual cuidado faz sentido?', 'c',
          'Verificar as regras de transferência internacional e buscar orientação jurídica',
          [
            'Não é preciso cuidado extra, pois a localização dos dados na nuvem não tem relação com leis',
            'Trocar de provedor a cada mês, para que o mesmo país não concentre os dados por muito tempo',
            'Apagar os dados pessoais, já que a lei os proíbe em regiões fora do Brasil'
          ],
          'A LGPD trata de transferência internacional, então a escolha da região deve ser avaliada, com apoio jurídico. Não é proibido de forma geral, e a localização importa.'),
        mq('q7', 'Uma aplicação está em uma única zona e essa zona perde energia por horas. O que acontece?', 'a',
          'A aplicação fica fora do ar até a zona voltar, porque não havia cópia em outra zona',
          [
            'A aplicação migra sozinha para outra região do planeta, sem configuração prévia',
            'Os usuários continuam usando o serviço normalmente, pois a nuvem é infalível',
            'Os dados são perdidos de forma definitiva, mas a aplicação continua funcionando'
          ],
          'Sem replicação em outra zona, uma falha local derruba o serviço. Migração automática sem configuração e infalibilidade não existem.'),
        fill('q8', 'Complete: grupos de datacenters com energia e rede independentes dentro de uma região chamam-se zonas de ___.', 'Zonas de ___ (dentro de uma região)', ['disponibilidade'], 'Zonas de disponibilidade isolam falhas dentro de uma mesma região.')
      ]
    },
    {
      id: 'mnb-05-virtualizacao-e-maquinas-virtuais',
      title: 'Virtualização e máquinas virtuais',
      goal: 'Entender como um servidor físico vira várias máquinas virtuais, o que é hipervisor e imagem, e simular a partilha de recursos.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Um servidor, vários computadores',
            'Lembra da ociosidade? Um servidor físico potente costuma ser grande demais para um único serviço. A VIRTUALIZAÇÃO resolve isso: é uma técnica que divide um servidor físico em vários computadores simulados, chamados MÁQUINAS VIRTUAIS (VMs). Cada VM parece, para quem a usa, um computador completo com seu próprio sistema operacional, programas e arquivos, e uma VM não enxerga as outras. Analogia: um prédio dividido em apartamentos.'
          ),
          sl(
            'O hipervisor',
            'O programa que cria e controla as máquinas virtuais se chama HIPERVISOR. Ele fica entre o hardware (a parte física: processador, memória, disco) e as VMs, repartindo esses recursos e mantendo cada VM isolada das outras. É o "síndico" do prédio: define quanto cada apartamento recebe e impede que um morador entre na casa do outro. Você não precisa saber operá-lo; o provedor cuida dele. O importante é entender a ideia: um hipervisor reparte recursos físicos entre várias VMs.'
          ),
          sl(
            'Imagem e modelos de máquina',
            'Uma IMAGEM é um "molde" pronto de uma máquina virtual: contém o sistema operacional e, às vezes, programas já instalados e configurados. Para criar uma VM, você escolhe uma imagem e um tamanho (quantos processadores e quanta memória). Se precisar de dez máquinas iguais, cria dez a partir da mesma imagem em vez de instalar tudo dez vezes. Isso ajuda na velocidade e na consistência. Cuidado de segurança: use imagens de fontes confiáveis e mantenha-as atualizadas, e nunca guarde senhas ou chaves dentro de uma imagem.'
          ),
          sl(
            'Simulando a partilha (leia linha a linha)',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha 1 define o servidor físico (16 processadores e 64 GB de memória); "livre" começa igual a ele. A lista "pedidos" tem quatro VMs com nome, processadores e memória. O "for" analisa um pedido por vez: se cabe no que sobrou, desconta e confirma; se não cabe, recusa. Saída real (determinística, sem sorteio):',
            `servidor = {"cpus": 16, "memoria_gb": 64}
livre = dict(servidor)
pedidos = [
    ("site-loja", 4, 8),
    ("banco-de-dados", 8, 32),
    ("testes", 2, 4),
    ("relatorios", 4, 16),
]
for nome, cpus, mem in pedidos:
    if cpus <= livre["cpus"] and mem <= livre["memoria_gb"]:
        livre["cpus"] -= cpus
        livre["memoria_gb"] -= mem
        print(nome, "criada. Sobra:", livre)
    else:
        print(nome, "RECUSADA: falta capacidade. Sobra:", livre)
# Saída real:
# site-loja criada. Sobra: {'cpus': 12, 'memoria_gb': 56}
# banco-de-dados criada. Sobra: {'cpus': 4, 'memoria_gb': 24}
# testes criada. Sobra: {'cpus': 2, 'memoria_gb': 20}
# relatorios RECUSADA: falta capacidade. Sobra: {'cpus': 2, 'memoria_gb': 20}`
          ),
          sl(
            'O que a simulação ensina',
            'Três lições. (1) Uma VM consome uma fatia dos recursos físicos: a soma das fatias não pode ultrapassar o servidor (aqui). A "relatorios" foi recusada porque pedia 4 processadores e só restavam 2, mesmo havendo memória de sobra. Veja que basta faltar UM recurso. (2) Por isso o provedor tem muitos servidores e coloca cada VM em algum que tenha espaço (parte do "agrupamento de recursos" da lição 3). (3) Em serviços reais, o provedor pode até permitir que a soma das fatias passe do físico, apostando que nem todos usam tudo ao mesmo tempo; isso exige gestão e é um tema de custos e desempenho que você verá adiante.'
          ),
          sl(
            'Isolamento e segurança',
            'O isolamento entre VMs é a base do compartilhamento seguro na nuvem: dois clientes diferentes podem ter VMs no mesmo servidor físico sem enxergar os dados um do outro. Esse isolamento é responsabilidade do provedor. Já o que está DENTRO da sua VM (sistema operacional, programas, senhas, atualizações) é responsabilidade sua, assunto da lição sobre IaaS. Erro comum: achar que a VM "não precisa de atualização porque está na nuvem". Precisa sim, igual a um computador comum.'
          )
        ]
      },
      questions: [
        mq('q1', 'O que é uma máquina virtual (VM)?', 'b',
          'Um computador simulado por software, criado pela divisão dos recursos de um servidor físico',
          [
            'Um servidor físico extra que o provedor instala na casa do cliente para acelerar a internet',
            'Um aplicativo de celular que mostra em tempo real o estado dos servidores do provedor',
            'Um tipo de cabo que liga vários servidores para que formem um único computador gigante'
          ],
          'VM é um computador simulado e isolado, criado pela virtualização. As outras opções descrevem equipamento físico, aplicativo ou cabeamento.'),
        mq('q2', 'Qual é o papel do hipervisor?', 'd',
          'Criar as VMs e repartir os recursos físicos entre elas, mantendo cada uma isolada',
          [
            'Guardar as cópias de segurança das VMs em um local distante do datacenter',
            'Escrever os programas que rodam dentro de cada VM, a partir das instruções do cliente',
            'Cobrar do cliente o valor total do consumo de cada VM ao final do mês de uso'
          ],
          'O hipervisor é o "síndico" que reparte hardware e isola as VMs. Backup, programação e cobrança são funções distintas.'),
        mq('q3', 'Para que serve uma imagem de máquina virtual?', 'a',
          'O molde pronto, com sistema operacional, para criar várias VMs iguais',
          [
            'Registrar fotografias das telas de cada VM para que a equipe consulte depois',
            'Aumentar automaticamente a memória de uma VM quando ela ficar lenta',
            'Impedir que outros clientes do provedor tenham VMs no mesmo servidor físico'
          ],
          'Imagem é o molde reproduzível de uma VM. Não é captura de tela, não aumenta memória sozinha e não controla onde outros clientes ficam.'),
        fill('q4', 'Na simulação, a VM "relatorios" pediu 4 processadores. Havia apenas 2 livres. Complete a saída: relatorios ___.', 'relatorios ___: falta capacidade', ['recusada'], 'A condição "cpus <= livre cpus" falhou (4 não é menor ou igual a 2), então o pedido foi recusado.'),
        mq('q5', 'No servidor da simulação, sobraram 2 processadores e 20 GB de memória. Qual novo pedido caberia?', 'c',
          'Uma VM de 2 processadores e 16 GB de memória',
          [
            'Uma VM de 4 processadores e 8 GB de memória',
            'Uma VM de 3 processadores e 4 GB de memória',
            'Uma VM de 2 processadores e 24 GB de memória'
          ],
          'O pedido cabe só se TODOS os recursos couberem: 2 processadores e 16 GB cabem. Os outros ultrapassam os processadores (4 e 3) ou a memória (24).'),
        mq('q6', 'Dois clientes diferentes têm VMs no mesmo servidor físico. De quem é a responsabilidade pelo isolamento entre eles?', 'b',
          'Do provedor, que mantém o hipervisor e a separação entre clientes do mesmo servidor',
          [
            'De cada cliente, que deve configurar o isolamento escolhendo o servidor físico exato',
            'Dos dois clientes em conjunto, que precisam combinar as regras de separação entre si',
            'De ninguém, pois o isolamento não existe e os clientes se enxergam livremente'
          ],
          'Separar os clientes no hardware compartilhado é papel do provedor. O cliente cuida do que está dentro da própria VM; os clientes não se enxergam.'),
        mq('q7', 'Uma equipe deixa a VM sem atualizações "porque na nuvem é seguro". Qual a avaliação correta?', 'd',
          'Erro: o sistema operacional da VM precisa de atualizações, e isso cabe ao cliente',
          [
            'Acerto: o provedor atualiza o sistema das VMs dos clientes automaticamente',
            'Acerto: máquinas virtuais não têm falhas de segurança, que são problema de servidores físicos',
            'Erro: mas a primeira atualização basta, e depois a VM se protege sozinha'
          ],
          'O sistema operacional da VM é do cliente no modelo de máquinas virtuais, e precisa de atualizações como qualquer computador. Nada garante proteção automática.'),
        fill('q8', 'Complete: o programa que cria e controla as máquinas virtuais é o ___.', 'Programa que reparte o hardware entre as VMs = ___', ['hipervisor'], 'O hipervisor reparte o hardware entre as VMs e as isola.')
      ]
    },
    {
      id: 'mnb-06-conteineres-visao-inicial',
      title: 'Contêineres: visão inicial',
      goal: 'Ter uma primeira visão de contêineres e como diferem de máquinas virtuais, em alto nível.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O problema do "na minha máquina funciona"',
            'Um programa depende de um ambiente: versão do sistema, bibliotecas, configurações. Quando você leva o programa para outro computador e o ambiente é diferente, ele pode quebrar, e surge a frase clássica "na minha máquina funciona". Uma máquina virtual resolve levando um computador inteiro, mas isso é pesado, com um sistema operacional completo dentro de cada VM. Os CONTÊINERES são outra resposta, mais leve.'
          ),
          sl(
            'O que é um contêiner',
            'Um CONTÊINER é um pacote que reúne um programa e tudo o que ele precisa para rodar (bibliotecas e configurações), isolado de outros programas, mas SEM carregar um sistema operacional completo: ele compartilha o núcleo do sistema operacional da máquina onde roda. Analogia: os contêineres de transporte marítimo, que têm tamanho padrão e podem ser levados por navio, trem ou caminhão sem abrir. Aqui, o mesmo pacote roda igual em qualquer lugar que aceite contêineres.'
          ),
          sl(
            'Contêiner x máquina virtual',
            'Máquina virtual: simula um computador inteiro, com sistema operacional próprio; isolamento forte; mais pesada; demora mais para iniciar (em geral, minutos ou menos). Contêiner: isola só o programa e compartilha o núcleo do sistema; mais leve; inicia rapidamente (em geral, segundos ou menos); permite colocar muito mais programas em uma mesma máquina. Nenhum é "melhor": a escolha depende do uso. É comum, aliás, rodar contêineres DENTRO de máquinas virtuais.',
            `Maquina virtual:  Hardware > Hipervisor > [SO + app] [SO + app]
Contêiner:        Hardware > SO da máquina > [app + libs] [app + libs]`
          ),
          sl(
            'Por que importa na nuvem',
            'Provedores oferecem serviços para executar contêineres sem que você cuide dos servidores por baixo. A vantagem é empacotar o programa uma vez e rodar igual no seu computador, em testes e na produção (o ambiente de verdade, usado pelos clientes). Também facilita crescer e encolher: iniciar mais cópias do mesmo pacote é rápido. O assunto é profundo e tem curso próprio: veja o curso de Containers para Docker e orquestração. Aqui só guardamos a ideia geral.'
          ),
          sl(
            'Cuidados e erros comuns',
            'Erro 1: achar que contêiner é uma "máquina virtual pequena". Não: ele não tem sistema operacional próprio, usa o da máquina. Por isso o isolamento é diferente e exige cuidados. Erro 2: confiar em qualquer pacote pronto da internet; use fontes confiáveis, mantenha atualizado e nunca coloque senhas dentro do pacote. Erro 3: achar que contêiner dispensa ambiente confiável por baixo: se a máquina hospedeira for insegura, os contêineres também são afetados.'
          )
        ]
      },
      questions: [
        mq('q1', 'Qual é a principal diferença entre um contêiner e uma máquina virtual?', 'c',
          'O contêiner compartilha o núcleo do sistema da máquina; a VM simula um computador inteiro',
          [
            'O contêiner simula um computador inteiro; a VM empacota um programa e suas bibliotecas',
            'A VM é um recurso exclusivo da nuvem; o contêiner só roda em servidores próprios',
            'Não há diferença prática: os dois termos são nomes comerciais da mesma tecnologia'
          ],
          'Contêiner compartilha o núcleo do sistema; a VM traz seu sistema completo. Ambos funcionam na nuvem ou em servidor próprio e são tecnologias diferentes.'),
        mq('q2', 'Qual característica costuma favorecer o contêiner frente à VM?', 'a',
          'Ser mais leve e iniciar rápido, pois não carrega um sistema inteiro',
          [
            'Ter um sistema operacional completo e independente para cada programa',
            'Dispensar qualquer cuidado com atualização e segurança do pacote',
            'Funcionar sem precisar de máquina física ou virtual por baixo'
          ],
          'Leveza e início rápido vêm de não carregar um sistema operacional por contêiner. Ele ainda precisa de cuidados e de uma máquina por baixo.'),
        mq('q3', 'Uma equipe quer que seu programa rode igual no notebook e na nuvem. O que um contêiner oferece?', 'd',
          'Um pacote com o programa e o que ele precisa, igual em qualquer lugar',
          [
            'Uma cópia do computador do desenvolvedor, com os arquivos pessoais dele',
            'Uma garantia de que o programa não terá erros de lógica, em ambiente algum',
            'Um aumento automático da velocidade do programa quando ele for movido de lugar'
          ],
          'O contêiner padroniza o ambiente do programa, como o contêiner de transporte. Não leva arquivos pessoais nem elimina erros de lógica ou melhora desempenho sozinho.'),
        fill('q4', 'Complete: um ___ empacota um programa e suas dependências, compartilhando o núcleo do sistema operacional.', 'Pacote leve de um programa com suas dependências = ___', ['contêiner', 'conteiner', 'container'], 'O contêiner é o pacote leve que isola o programa sem um sistema operacional completo.'),
        mq('q5', 'Por que é comum rodar contêineres dentro de máquinas virtuais na nuvem?', 'b',
          'Porque a VM fornece o servidor isolado e vários contêineres podem rodar dentro dela',
          [
            'Porque contêineres só funcionam dentro de máquinas virtuais do mesmo provedor',
            'Porque a VM substitui o sistema operacional do contêiner, deixando-o mais pesado de propósito',
            'Porque contêineres não precisam de sistema operacional e a VM serve para dar um'
          ],
          'A nuvem vende VMs e é natural combinar as duas camadas. Contêineres não se limitam a um provedor, e usam o núcleo do sistema da máquina onde rodam.'),
        mq('q6', 'Qual cuidado de segurança é adequado ao usar um pacote de contêiner pronto?', 'a',
          'Usar fontes confiáveis, manter o pacote atualizado e não colocar senhas dentro dele',
          [
            'Confiar em qualquer pacote público, pois contêineres são isolados e trazem pouco risco',
            'Guardar as senhas do banco de dados dentro do pacote para facilitar o uso depois',
            'Evitar atualizações, porque mudar o pacote quebra o isolamento entre contêineres'
          ],
          'Pacotes de origem desconhecida podem conter falhas ou código malicioso, e segredos dentro do pacote vazam com ele. Atualizar é parte do cuidado.'),
        mq('q7', 'Uma pessoa diz: "contêiner é só uma máquina virtual menor". Qual a melhor resposta?', 'c',
          'Não: o contêiner usa o sistema operacional da máquina em vez de ter um próprio',
          [
            'Sim: os dois simulam um computador completo e só diferem no tamanho do disco',
            'Não: o contêiner é um hipervisor que cria VMs automaticamente quando o programa inicia',
            'Sim: o contêiner é uma VM com poucos programas instalados, sem outras diferenças'
          ],
          'A diferença é estrutural: sem sistema operacional próprio e com núcleo compartilhado. Contêiner não é hipervisor.'),
        fill('q8', 'Complete: para aprofundar contêineres, o curso indicado nesta plataforma é o de ___.', 'Veja o curso de ___ (Docker e orquestração)', ['containers', 'contêineres', 'conteineres', 'container'], 'O curso de Containers aprofunda Docker e orquestração; aqui só vimos a visão inicial.')
      ]
    },
    {
      id: 'mnb-07-pague-pelo-uso-capex-e-opex',
      title: 'Pague pelo uso: CAPEX e OPEX',
      goal: 'Diferenciar investimento (CAPEX) de despesa recorrente (OPEX), custo fixo de variável, e comparar com uma conta em unidades fictícias.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Dois jeitos de gastar',
            'Existem duas formas básicas de gastar dinheiro com tecnologia. CAPEX (do inglês, despesa de capital) é o INVESTIMENTO em algo durável, pago de uma vez no início: comprar um servidor, montar uma sala. OPEX (despesa operacional) é o gasto RECORRENTE para usar e manter: a conta de energia, o aluguel, a assinatura mensal. Analogia: comprar um carro (CAPEX) ou usar aplicativo de transporte pagando a cada corrida (OPEX).'
          ),
          sl(
            'Custo fixo e custo variável',
            'CUSTO FIXO não muda conforme o uso: o aluguel é o mesmo se você usar muito ou pouco. CUSTO VARIÁVEL muda com o uso: a corrida de aplicativo custa mais se você andar mais. Servidor próprio tem custo majoritariamente fixo (comprado, ele custa igual parado ou trabalhando). Nuvem com serviço medido tem custo majoritariamente variável. Uma nuvem pode ter partes fixas (um plano mensal), mas o ponto é que se paga bem mais conforme o consumo.'
          ),
          sl(
            'Por que a nuvem mexe com o CAPEX',
            'Na nuvem, você troca CAPEX por OPEX: em vez de uma compra grande adiantada, gastos menores e contínuos. Vantagens: começa-se pequeno, com pouco dinheiro; testar uma ideia custa pouco; se o projeto não der certo, basta desligar e parar de pagar. Cuidados: o OPEX pode crescer sem que ninguém perceba (uma máquina esquecida ligada continua sendo cobrada) e, para uso constante e previsível, pode sair mais caro do que ter o próprio equipamento.'
          ),
          sl(
            'Conta comparativa (unidades fictícias)',
            'Simulação didática em Python puro, com unidades de custo (UC) inventadas: não representa preço de nenhum provedor. Servidor próprio: 1200 UC de compra + 20 UC por mês de manutenção. Nuvem: 0,25 UC por hora de máquina ligada. Comparamos dois cenários de 12 meses (um mês tem 720 horas, se ligada o tempo todo). O código soma a compra e a manutenção, depois soma horas vezes preço. Saída real (determinística):',
            `# Unidades de custo fictícias (UC)
meses = 12
compra_servidor = 1200       # pago de uma vez, no início (CAPEX)
manutencao_mensal = 20       # todo mês (OPEX)
preco_hora_nuvem = 0.25      # UC por hora de máquina virtual ligada

cenarios = {
    "uso irregular (2 picos)": [720, 720, 200, 200, 200, 200, 200, 200, 200, 200, 720, 720],
    "uso constante, 24h": [720] * 12,
}

custo_proprio = compra_servidor + manutencao_mensal * meses
print("Servidor próprio em 12 meses:", custo_proprio)
for nome, horas in cenarios.items():
    custo_nuvem = sum(h * preco_hora_nuvem for h in horas)
    print(nome, "-> nuvem:", round(custo_nuvem, 2))
# Saída real:
# Servidor próprio em 12 meses: 1440
# uso irregular (2 picos) -> nuvem: 1120.0
# uso constante, 24h -> nuvem: 2160.0`
          ),
          sl(
            'O que a conta ensina',
            'Com uso irregular, a nuvem custou 1120 UC contra 1440 UC do servidor próprio: pagou-se só pelas horas usadas. Com uso constante o dia inteiro, a nuvem custou 2160 UC e o servidor próprio ficou mais barato. Moral: não existe resposta única; depende do padrão de uso, dos preços reais e de custos que a conta simples ignora (pessoas, energia, sala, descarte, risco). Os números são inventados; em um caso real, use as calculadoras de preço do provedor, conforme a documentação, e inclua todos os custos dos dois lados.'
          ),
          sl(
            'Boas práticas de custo e segurança',
            'Desligue o que não usa; defina alertas de orçamento (o provedor avisa quando o gasto passa de um limite); marque cada recurso com uma etiqueta de projeto para saber quem gasta quanto. Segurança também afeta custo: credenciais vazadas podem ser usadas por terceiros para criar máquinas na sua conta e gerar uma conta enorme. Por isso: autenticação em dois passos, permissões mínimas e nunca guardar chaves de acesso em código ou repositório (use sempre placeholders como <CHAVE-DE-ACESSO> em exemplos).'
          )
        ]
      },
      questions: [
        mq('q1', 'Qual item é um exemplo de CAPEX?', 'd',
          'Comprar um servidor novo, pago de uma vez no início',
          [
            'A conta mensal de energia elétrica da sala dos servidores',
            'A assinatura mensal de um serviço de e-mail em nuvem',
            'O valor pago por hora de uma máquina virtual ligada'
          ],
          'CAPEX é o investimento em algo durável, pago adiantado. Energia, assinatura e uso por hora são gastos recorrentes (OPEX).'),
        mq('q2', 'O que caracteriza um custo variável?', 'b',
          'Ele muda conforme o uso, como pagar mais por mais horas de máquina',
          [
            'Ele é exatamente o mesmo valor todo mês, não importa quanto se use',
            'Ele só existe no primeiro mês do contrato e depois desaparece completamente',
            'Ele é cobrado uma vez na compra do equipamento e depois não se altera'
          ],
          'Variável acompanha o consumo. Valor igual todo mês e compra única são custos fixos ou CAPEX.'),
        mq('q3', 'Na simulação, o servidor próprio custou 1440 UC em 12 meses. De onde vêm esses 1440?', 'a',
          '1200 de compra mais 20 de manutenção multiplicado por 12 meses',
          [
            '720 horas multiplicadas por 2 UC, que é o preço da hora no servidor',
            '1200 de compra mais 0,25 por hora multiplicado por 720 horas',
            '20 de manutenção multiplicado por 72 meses de uso do servidor'
          ],
          'O código faz compra_servidor + manutencao_mensal * meses = 1200 + 20*12 = 1440. As outras contas misturam valores da nuvem ou inventam números.'),
        fill('q4', 'Na simulação, para o uso constante de 24h, a nuvem custou 12 meses * 720 horas * 0,25. Complete o resultado em UC (apenas o número inteiro).', '12 * 720 * 0.25 = ___', ['2160'], '12 vezes 720 é 8640 horas; vezes 0,25 dá 2160 UC, maior que 1440 do servidor próprio.'),
        mq('q5', 'Com base na simulação, quando a nuvem tende a ser mais vantajosa financeiramente?', 'c',
          'Quando o uso é irregular, com poucas horas de máquina ligada ao longo do mês',
          [
            'Quando a máquina precisa ficar ligada 24 horas por dia durante o ano inteiro',
            'Quando a empresa quer pagar tudo adiantado para ter um custo menor depois',
            'Quando não é possível medir o consumo, para que não haja custo cobrado'
          ],
          'Pagar por hora favorece demanda irregular. Uso constante favoreceu o servidor próprio na conta. A nuvem é medida, e pagamento adiantado é característica do CAPEX.'),
        mq('q6', 'Uma equipe esqueceu máquinas de teste ligadas por semanas. Qual é o efeito mais provável?', 'd',
          'A conta cresce, pois a cobrança é medida e não depende de alguém usar a máquina',
          [
            'Nada, pois máquinas sem uso são desligadas e deixam de ser cobradas automaticamente',
            'O provedor perdoa o valor, porque máquinas esquecidas não entram na medição mensal',
            'Os dados nas máquinas são apagados na hora, para evitar a cobrança dos dias sem uso'
          ],
          'Recursos ligados são medidos e cobrados mesmo parados; por isso alertas e desligamento são boas práticas. Não há desligamento nem perdão automáticos por padrão.'),
        mq('q7', 'Por que guardar chaves de acesso em código ou repositório é perigoso para o custo da nuvem?', 'b',
          'Quem obtiver a chave pode criar recursos na conta e gerar uma cobrança enorme',
          [
            'Porque o provedor cobra uma taxa extra quando encontra chaves dentro de código',
            'Porque chaves em código deixam a máquina mais lenta e, por isso, mais cara por hora',
            'Porque chaves guardadas em repositório expiram sozinhas e interrompem os serviços pagos'
          ],
          'Credencial vazada permite uso indevido da conta. As outras explicações inventam taxas, lentidão ou expiração automática.'),
        fill('q8', 'Complete: o gasto recorrente para usar e manter um serviço chama-se ___ (sigla de despesa operacional).', 'Gasto recorrente de uso = ___', ['opex'], 'OPEX é a despesa operacional recorrente, típica da nuvem.')
      ]
    },
    {
      id: 'mnb-08-os-tres-modelos-de-servico',
      title: 'Os três modelos de serviço: visão geral',
      goal: 'Entender o que significa "as a service" e ter uma primeira visão de IaaS, PaaS e SaaS.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que significa "as a service"',
            'A expressão inglesa "as a service" significa "como um serviço": em vez de comprar e cuidar de algo, você o CONSOME como serviço, e o provedor opera esse algo para você, cobrando pelo uso ou por assinatura. A pergunta que diferencia os modelos é: ATÉ QUE PONTO o provedor cuida das coisas por você? Quanto mais ele cuida, menos trabalho (e menos controle) você tem. Há três modelos clássicos na definição do NIST: IaaS, PaaS e SaaS.'
          ),
          sl(
            'Uma analogia de moradia',
            'Imagine três jeitos de ter onde morar. (1) Alugar um terreno com água, luz e rua prontas: você constrói a casa, mobilia e cuida de tudo que fica dentro. (2) Alugar uma casa pronta e mobiliada: você só traz suas coisas e o jeito de viver; o proprietário cuida da estrutura e da manutenção. (3) Ficar em um hotel: chega, usa o quarto e o serviço está pronto; você só cuida dos seus pertences. Quanto mais pronto, menos controle e menos esforço de gestão.'
          ),
          sl(
            'IaaS, PaaS e SaaS em uma frase cada',
            'IaaS (Infrastructure as a Service, Infraestrutura como Serviço): o provedor entrega a infraestrutura básica (máquinas virtuais, discos, redes) e você instala e cuida do que roda nela. PaaS (Platform as a Service, Plataforma como Serviço): o provedor entrega uma plataforma pronta para rodar aplicativos; você envia o seu código e a plataforma cuida do servidor e do ambiente. SaaS (Software as a Service, Software como Serviço): o provedor entrega o software pronto, que você usa pelo navegador ou aplicativo.',
            `IaaS  -> você recebe a "máquina" e instala tudo
PaaS  -> você envia o código; a plataforma o executa
SaaS  -> você só usa o software pronto`
          ),
          sl(
            'Exemplos de categoria',
            'IaaS: alugar uma máquina virtual para hospedar um site ou um sistema que você mesmo configura. PaaS: publicar um aplicativo web enviando o código para uma plataforma que o coloca no ar e o mantém. SaaS: usar um serviço de e-mail, um editor de documentos online, um sistema de gestão de clientes pelo navegador, pagando assinatura. Repare que o que muda é quem cuida de cada parte, não o fato de estar na nuvem; os três são nuvem.'
          ),
          sl(
            'Erros comuns',
            'Erro 1: achar que SaaS, PaaS e IaaS são marcas ou produtos específicos. São MODELOS (formas de entregar). Erro 2: achar que um é "melhor" que os outros. Cada um serve a necessidades diferentes, o que veremos ao compará-los. Erro 3: achar que usar SaaS dispensa qualquer cuidado do cliente. Mesmo no SaaS, você continua responsável por quem tem acesso, por senhas fortes e pelos dados que coloca ali. Nas próximas lições veremos cada modelo e, depois, a pilha de camadas que mostra com precisão quem gerencia o quê.'
          ),
          sl(
            'Mapa do que vem a seguir',
            'Lições 9 e 10: IaaS em detalhe. Lição 11: PaaS. Lição 12: SaaS. Lição 13: a pilha de camadas, com uma tabela de responsabilidades. Lição 14: como comparar e escolher. No módulo seguinte você verá os modelos de implantação (nuvem pública, privada, híbrida) e variações como funções sob demanda (serverless).'
          )
        ]
      },
      questions: [
        mq('q1', 'O que a expressão "as a service" indica?', 'b',
          'Que algo é consumido como serviço, operado pelo provedor, com cobrança por uso ou assinatura',
          [
            'Que o cliente precisa comprar e instalar o equipamento antes de qualquer uso do serviço',
            'Que o serviço só funciona em computadores do mesmo país onde o provedor foi fundado',
            'Que o provedor entrega o código-fonte completo para o cliente administrar sozinho'
          ],
          '"As a service" é consumir algo que o provedor opera. Comprar equipamento é on-premises; não há restrição de país nem entrega obrigatória de código-fonte.'),
        mq('q2', 'Uma empresa quer apenas usar um editor de documentos online, pagando assinatura mensal. Qual modelo de serviço é esse?', 'c',
          'SaaS, porque o software já vem pronto e é usado pelo navegador, por assinatura',
          [
            'IaaS, porque a empresa recebe uma máquina vazia para instalar o editor de documentos',
            'PaaS, porque a empresa precisa enviar o código do editor para a plataforma do provedor',
            'On-premises, porque o editor passa a ficar guardado nos servidores da empresa'
          ],
          'Software pronto usado por assinatura é SaaS. IaaS entrega máquinas e PaaS entrega plataforma para o seu código.'),
        mq('q3', 'Uma equipe recebe máquinas virtuais, discos e rede, e instala por conta própria os programas que precisa. Qual modelo é esse?', 'd',
          'IaaS',
          [
            'SaaS',
            'PaaS',
            'On-premises'
          ],
          'Receber a infraestrutura básica e instalar o que roda nela é IaaS. Em SaaS o software já vem pronto e em PaaS a plataforma executa o código enviado; On-premises é ter servidores próprios, e não um modelo de serviço de nuvem.'),
        fill('q4', 'Complete: no modelo ___, o cliente envia o seu código e a plataforma cuida do servidor e do ambiente de execução.', 'Modelo em que o cliente envia o código = ___ (sigla com 4 letras)', ['paas'], 'PaaS, Plataforma como Serviço, executa o código enviado pelo cliente.'),
        mq('q5', 'Qual afirmação sobre os modelos IaaS, PaaS e SaaS está correta?', 'b',
          'São formas de entregar nuvem que diferem em até que ponto o provedor cuida das camadas por você',
          [
            'São nomes de produtos de três empresas específicas, criados para concorrer entre si',
            'São níveis de qualidade, em que SaaS é o melhor e IaaS é o mais fraco',
            'São tipos de cabo e de equipamento de rede usados dentro dos datacenters'
          ],
          'São modelos conceituais de entrega, que variam na divisão de responsabilidades. Não são marcas, nem ranking de qualidade, nem equipamentos.'),
        mq('q6', 'Na analogia da moradia, qual correspondência está correta?', 'a',
          'Terreno com infraestrutura é como IaaS; casa mobiliada é como PaaS; hotel é como SaaS',
          [
            'Terreno com infraestrutura é como SaaS; casa mobiliada é como IaaS; hotel é como PaaS',
            'Hotel é como IaaS, porque você leva toda a mobília; casa mobiliada é como SaaS',
            'Terreno com infraestrutura é como PaaS; hotel é como IaaS; casa mobiliada é como SaaS'
          ],
          'Quanto mais pronto o ambiente, menos você gerencia: terreno (IaaS), casa mobiliada (PaaS), hotel (SaaS). As outras ordens invertem esse grau.'),
        mq('q7', 'Uma gestora diz: "como usamos SaaS, não temos nenhuma responsabilidade de segurança". Qual a melhor resposta?', 'd',
          'Continua sendo do cliente controlar quem acessa, usar senhas fortes e cuidar dos dados que coloca no serviço',
          [
            'Ela está certa: no SaaS o provedor assume toda e qualquer responsabilidade, inclusive sobre usuários',
            'Está errado: no SaaS o cliente também precisa cuidar dos servidores físicos do provedor',
            'Está errado: no SaaS o cliente precisa instalar o sistema operacional e o hipervisor'
          ],
          'Mesmo no SaaS permanecem acessos, senhas e dados como responsabilidade do cliente. Servidores físicos e sistema operacional ficam com o provedor.'),
        fill('q8', 'Complete: no modelo ___, o provedor entrega o software pronto, usado pelo navegador ou por aplicativo.', 'Software pronto entregue como serviço = ___ (sigla com 4 letras)', ['saas'], 'SaaS, Software como Serviço, entrega o software pronto.')
      ]
    },
    {
      id: 'mnb-09-iaas-infraestrutura-como-servico',
      title: 'IaaS: Infraestrutura como Serviço',
      goal: 'Entender o que o IaaS entrega (máquinas virtuais, discos, redes) e o que continua com o cliente (sistema operacional e acima).',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que o IaaS entrega',
            'IaaS é o modelo em que o provedor entrega recursos básicos de computação pela internet, sob demanda: máquinas virtuais (os computadores simulados da lição 5), armazenamento (discos e espaço para arquivos) e redes (as conexões entre máquinas e com a internet). É o "terreno com água e luz": a estrutura básica está pronta e bem cuidada, mas o que se constrói em cima é com você.'
          ),
          sl(
            'Os três ingredientes',
            'MÁQUINA VIRTUAL: o computador em que você instala o que precisa; você escolhe a imagem e o tamanho. ARMAZENAMENTO: pode ser como um disco ligado à máquina (para o sistema e os dados dela) ou como espaço para guardar arquivos pela rede, para fotos, cópias de segurança e documentos. REDE: define quem se comunica com quem; você cria redes privadas, endereços e regras que dizem quais máquinas podem receber conexões e de onde. Tudo isso aparece como recursos que você cria e apaga por um painel (autoatendimento).'
          ),
          sl(
            'Quem gerencia o quê no IaaS',
            'O PROVEDOR cuida do prédio, da energia, dos servidores físicos, da rede física, do armazenamento físico e da virtualização. O CLIENTE cuida do sistema operacional da máquina virtual (instalar, atualizar, corrigir falhas), dos programas que roda nela, da configuração, dos dados e dos acessos (quem pode entrar). Resumindo: o cliente gerencia do sistema operacional para cima. Esse é o ponto-chave do IaaS: muito controle e muita responsabilidade.'
          ),
          sl(
            'Vantagens do IaaS',
            'Flexibilidade e controle: você instala qualquer programa compatível, configura do seu jeito e escolhe o tamanho da máquina. É o modelo mais próximo de ter o próprio servidor, sem comprar nem manter o hardware. Também há elasticidade (criar e remover máquinas rapidamente) e custo por uso. Por isso é comum para mover sistemas antigos para a nuvem com poucas mudanças, ou para ambientes com necessidades muito específicas.'
          ),
          sl(
            'Limites e riscos do IaaS',
            'Mais controle significa mais trabalho: alguém precisa atualizar o sistema operacional, configurar a segurança, fazer cópias de segurança e monitorar. Se ninguém fizer, a máquina fica vulnerável, mesmo estando na nuvem. Erro comum: abrir a rede para o mundo inteiro "só para funcionar" (deixar a porta de administração aberta a qualquer endereço). A configuração correta libera só o necessário e só para quem precisa, o princípio do privilégio mínimo. Outro erro: esquecer discos e máquinas ligados, que continuam sendo cobrados.'
          ),
          sl(
            'Segurança e privacidade no IaaS',
            'Pontos de cuidado: acesso à conta do provedor com autenticação em dois passos; permissões mínimas para cada pessoa; criptografia dos discos e dos dados em trânsito; cópias de segurança testadas; registros de acesso (logs) sem dados pessoais desnecessários. Os dados pessoais colocados na VM seguem sob responsabilidade do cliente, que pela LGPD (visão geral, sem substituir orientação jurídica) pode ser o controlador desses dados. O provedor, ao hospedar, atua em geral como operador, conforme o contrato.'
          )
        ]
      },
      questions: [
        mq('q1', 'Quais são os recursos básicos entregues no IaaS?', 'a',
          'Máquinas virtuais, armazenamento e redes para o cliente',
          [
            'Documentos prontos de texto, planilhas e apresentações',
            'O código-fonte de aplicativos já desenvolvidos',
            'Serviços de e-mail e agenda para os usuários'
          ],
          'IaaS entrega infraestrutura: VMs, armazenamento e rede. Documentos e e-mail são típicos de SaaS.'),
        mq('q2', 'No IaaS, quem é responsável por atualizar o sistema operacional da máquina virtual?', 'b',
          'O cliente, que gerencia o sistema operacional, os aplicativos e os dados',
          [
            'O provedor, que atualiza de forma automática o sistema de cada VM dos clientes',
            'O fabricante do servidor físico, que envia técnicos ao datacenter para isso',
            'Ninguém, porque sistemas operacionais em máquinas virtuais não precisam de atualização'
          ],
          'No IaaS o sistema operacional da VM é do cliente. Provedor cuida do físico e da virtualização; sistemas virtualizados também precisam de atualizações.'),
        mq('q3', 'Qual destas atividades o PROVEDOR faz no IaaS?', 'd',
          'Manter os servidores físicos, a energia, o armazenamento físico e a virtualização',
          [
            'Instalar e configurar os programas de negócio dentro da máquina virtual do cliente',
            'Decidir quais pessoas da empresa do cliente podem entrar em cada sistema',
            'Guardar e proteger os dados pessoais do cliente em nome dele, sem qualquer ação do cliente'
          ],
          'Camadas físicas e de virtualização são do provedor. Programas, acessos e dados dentro da VM seguem com o cliente.'),
        fill('q4', 'Complete: no IaaS, o cliente gerencia do ___ operacional para cima.', 'No IaaS o cliente gerencia do sistema ___ para cima', ['operacional'], 'A fronteira do IaaS é o sistema operacional: dele para cima é do cliente.'),
        mq('q5', 'Uma equipe quer migrar um sistema antigo para a nuvem com poucas mudanças e controle total do ambiente. Qual modelo costuma servir?', 'c',
          'IaaS, pois permite instalar e configurar o ambiente quase como em um servidor próprio',
          [
            'SaaS, pois o sistema antigo se transforma sozinho em software pronto na assinatura',
            'PaaS, pois a plataforma aceita qualquer sistema antigo sem adaptação',
            'Modelo algum, pois sistemas antigos não podem ser executados na nuvem'
          ],
          'O IaaS dá controle semelhante ao servidor próprio. SaaS e PaaS exigem adaptação ou troca de software, e sistemas antigos podem rodar em VMs.'),
        mq('q6', 'Um técnico libera a porta de administração de uma VM para qualquer endereço da internet "só para testar". Qual é o problema?', 'c',
          'Qualquer pessoa na internet pode tentar entrar; o correto é liberar só o necessário e só para quem precisa',
          [
            'Não há problema, pois o provedor bloqueia automaticamente as tentativas de acesso indevido',
            'A máquina passa a custar o dobro, porque portas abertas aumentam o preço por hora',
            'A máquina deixa de ser virtual e vira um servidor físico dentro da casa do técnico'
          ],
          'Exposição desnecessária é configuração insegura comum; a correção é o privilégio mínimo. Provedor não bloqueia tudo sozinho, e porta aberta não muda preço nem a natureza da máquina.'),
        mq('q7', 'Em termos de LGPD (visão geral), quem costuma decidir a finalidade do tratamento dos dados pessoais colocados em uma VM de IaaS?', 'a',
          'O cliente, que costuma ser o controlador; o provedor atua em geral como operador, conforme o contrato',
          [
            'O provedor, que passa a ser dono das finalidades dos dados guardados nas máquinas dos clientes',
            'Os fabricantes do equipamento do datacenter, por produzirem os discos usados',
            'Ninguém, pois dados dentro de uma máquina virtual não são considerados dados pessoais'
          ],
          'Quem decide a finalidade é o controlador, em geral o cliente; o operador trata os dados em nome dele. Isso não substitui orientação jurídica. Dados pessoais continuam sendo pessoais em VMs.'),
        fill('q8', 'Complete: o princípio de liberar só o acesso necessário chama-se privilégio ___.', 'Princípio do privilégio ___', ['mínimo', 'minimo'], 'Privilégio mínimo: cada pessoa ou sistema recebe só as permissões de que precisa.')
      ]
    },
    {
      id: 'mnb-10-iaas-no-dia-a-dia',
      title: 'IaaS no dia a dia',
      goal: 'Reconhecer cenários típicos de uso de IaaS (site, ambiente de testes, processamento pontual) e as categorias de recurso envolvidas.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Categorias de recurso de IaaS',
            'Sem falar em marcas, os recursos de IaaS se agrupam em categorias estáveis. Computação: máquinas virtuais de vários tamanhos (mais ou menos processadores e memória). Armazenamento em bloco: o "disco" ligado a uma máquina. Armazenamento de objetos: espaço para guardar muitos arquivos pela rede (fotos, cópias de segurança), com acesso por endereço. Rede: redes privadas, endereços e regras de entrada e saída. Balanceador: distribui os pedidos entre várias máquinas iguais. Os nomes comerciais mudam entre provedores; confira a documentação do provedor na versão em uso.'
          ),
          sl(
            'Cenário 1: hospedar um site',
            'Uma loja pequena quer um site no ar. Com IaaS ela cria uma máquina virtual, instala o programa servidor de páginas, publica o site e liga um nome de endereço. Pode guardar as fotos dos produtos em armazenamento de objetos. Se o tráfego cresce, cria mais máquinas iguais e põe um balanceador na frente. A equipe é responsável por atualizar o sistema, configurar a segurança e fazer as cópias. É controle total, com trabalho de gestão.'
          ),
          sl(
            'Cenário 2: ambiente de testes',
            'Antes de lançar uma versão nova de um sistema, a equipe quer testá-la em um ambiente parecido com o real. Com IaaS cria as máquinas do teste em minutos, testa e depois apaga tudo, pagando só pelas horas usadas. Em um servidor próprio, seria preciso comprar e manter um segundo conjunto de máquinas quase sempre parado. Cuidado: use dados FICTÍCIOS ou anonimizados nos testes, e não cópias de dados reais de clientes; ambientes de teste costumam ter proteção mais fraca.'
          ),
          sl(
            'Cenário 3: processamento pontual',
            'Uma universidade precisa processar um grande conjunto de dados de pesquisa uma vez por mês, por algumas horas, em muitas máquinas ao mesmo tempo. Com IaaS, liga as máquinas no momento do processamento, termina o trabalho e desliga. Pagou apenas pelas horas usadas. Comprar o mesmo poder para ter em casa deixaria tudo parado quase o mês inteiro (ociosidade). Erro comum: esquecer de desligar ao final.'
          ),
          sl(
            'Quando o IaaS exige atenção extra',
            'Como o cliente cuida do sistema operacional e acima, algumas tarefas rotineiras são suas: atualizações de segurança, antivírus ou proteção equivalente, cópias de segurança (e testar se elas recuperam de fato), monitoramento de falhas e de consumo e apagar recursos que não serve mais, incluindo dados pessoais que não precisam mais existir (minimização e eliminação). Quem não tem equipe para isso deve considerar PaaS ou SaaS (lições seguintes).'
          ),
          sl(
            'Resumo prático',
            'IaaS combina bem com: sistemas que exigem configuração especial, migração de sistemas antigos com poucas mudanças, ambientes temporários de teste, picos de processamento e quando a equipe domina a administração de sistemas. Combina pior com: equipes pequenas sem experiência em infraestrutura que só querem publicar um aplicativo (PaaS tende a servir) ou que só precisam de uma ferramenta pronta, como e-mail (SaaS).'
          )
        ]
      },
      questions: [
        mq('q1', 'Qual categoria de recurso de IaaS é o espaço para guardar muitos arquivos, como fotos e cópias de segurança, acessado pela rede?', 'd',
          'Armazenamento de objetos',
          [
            'Balanceador',
            'Máquina virtual',
            'Rede privada'
          ],
          'Objetos é a categoria para guardar muitos arquivos pela rede. Balanceador distribui pedidos, VM executa programas e rede privada conecta recursos.'),
        mq('q2', 'Para que serve um balanceador na frente de várias máquinas iguais?', 'c',
          'Distribuir os pedidos dos usuários entre as várias máquinas',
          [
            'Guardar as cópias de segurança dos arquivos dos usuários',
            'Instalar atualizações do sistema operacional em cada máquina',
            'Cobrar o uso de cada máquina separadamente para cada usuário'
          ],
          'O balanceador reparte os pedidos para que nenhuma máquina fique sobrecarregada. Backup, atualização e cobrança são outras funções.'),
        mq('q3', 'Uma equipe precisa testar uma versão nova por dois dias e depois descartar o ambiente. Qual vantagem do IaaS aparece?', 'a',
          'Criar as máquinas em minutos, testar e apagar tudo, pagando só pelas horas usadas',
          [
            'Receber automaticamente o código de testes já escrito e executado pelo provedor',
            'Manter as máquinas de teste cobradas pelo mês inteiro, mesmo após apagadas',
            'Dispensar qualquer cuidado com os dados usados no teste, pois o ambiente é temporário'
          ],
          'Ambientes temporários e cobrança por hora combinam com testes. O provedor não escreve os testes e ambientes de teste também exigem cuidado com dados.'),
        fill('q4', 'Complete: nos testes, devem-se usar dados ___ ou anonimizados, e não cópias de dados reais de clientes.', 'Em testes, use dados ___ (inventados), não os reais', ['fictícios', 'ficticios', 'fictício', 'ficticio'], 'Dados fictícios evitam expor informações reais de pessoas em ambientes de proteção mais fraca.'),
        mq('q5', 'Uma universidade processa dados uma vez por mês, por algumas horas, em muitas máquinas. Qual abordagem faz mais sentido?', 'b',
          'Ligar muitas máquinas só durante o processamento e desligar ao terminar',
          [
            'Comprar muitas máquinas físicas e mantê-las ligadas o mês inteiro',
            'Deixar as máquinas ligadas o mês todo na nuvem, para estarem prontas',
            'Processar tudo em um único computador portátil pessoal, em muito mais dias'
          ],
          'Ligar só quando necessário aproveita a cobrança por uso. Manter tudo ligado, na nuvem ou em casa, paga por ociosidade; um portátil é pequeno demais para o volume.'),
        mq('q6', 'Qual destas tarefas continua sendo do cliente em um site hospedado em uma VM de IaaS?', 'd',
          'Aplicar atualizações de segurança no sistema operacional da VM',
          [
            'Trocar discos físicos que falharam no datacenter',
            'Refrigerar o prédio onde os servidores ficam',
            'Cuidar do hipervisor que reparte as máquinas virtuais'
          ],
          'Do sistema operacional para cima é do cliente. Discos físicos, refrigeração e hipervisor são do provedor.'),
        mq('q7', 'Uma equipe pequena, sem experiência em administrar servidores, só quer publicar um aplicativo web. Qual alternativa tende a poupar mais trabalho?', 'b',
          'Um serviço PaaS, em que a plataforma cuida do servidor e do ambiente de execução',
          [
            'IaaS, porque dá controle total do sistema operacional, o que dispensa conhecimento',
            'On-premises, porque comprar servidores elimina a necessidade de manutenção',
            'Alternativa alguma, porque aplicativos web só podem ser publicados por equipes grandes'
          ],
          'PaaS tira do cliente a gestão do servidor e do ambiente. IaaS exige conhecimento, on-premises exige ainda mais, e equipes pequenas conseguem publicar aplicativos.'),
        fill('q8', 'Complete: o recurso que distribui os pedidos dos usuários entre várias máquinas iguais chama-se ___.', 'Distribui os pedidos entre máquinas = ___ de carga', ['balanceador', 'balanceamento'], 'O balanceador (de carga) reparte os pedidos entre as máquinas.')
      ]
    },
    {
      id: 'mnb-11-paas-plataforma-como-servico',
      title: 'PaaS: Plataforma como Serviço',
      goal: 'Entender o PaaS: o cliente envia o código e a plataforma cuida do servidor e do ambiente de execução.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'A ideia do PaaS',
            'No PaaS o provedor entrega uma PLATAFORMA completa para executar aplicativos. Você escreve (ou obtém) o código do seu aplicativo, envia para a plataforma, e ela o coloca no ar. Você não cria máquina virtual, não instala sistema operacional e não configura servidor de páginas. É a "casa mobiliada": a estrutura e a manutenção são do proprietário; você traz o que é seu, o aplicativo e os dados.'
          ),
          sl(
            'O que é o ambiente de execução',
            'AMBIENTE DE EXECUÇÃO (runtime) é o conjunto de programas necessários para o seu código rodar: por exemplo, o interpretador da linguagem de programação em uso e as bibliotecas básicas. Em IaaS, você instala isso na sua VM. No PaaS, a plataforma já o fornece (você escolhe a linguagem e a plataforma prepara o ambiente, conforme as opções que o provedor oferece). Quando sai uma correção de segurança desse ambiente, quem aplica é a plataforma.'
          ),
          sl(
            'Quem gerencia o quê no PaaS',
            'O PROVEDOR cuida de: servidores, rede, armazenamento, virtualização, sistema operacional e ambiente de execução; também costuma cuidar de escalar (aumentar ou reduzir as cópias do aplicativo) e de manter o serviço no ar, conforme o que for configurado. O CLIENTE cuida de: o código do aplicativo, as configurações dele, os dados e os acessos (quem pode usar e administrar). Em resumo: o cliente gerencia o aplicativo e os dados, nada abaixo disso.'
          ),
          sl(
            'Vantagens do PaaS',
            'Velocidade: do código ao ar em minutos, sem montar infraestrutura. Menos trabalho de operação: sem atualizar sistema operacional nem cuidar de servidor. Foco: a equipe gasta o tempo no produto, não na infraestrutura. Escalabilidade facilitada: muitas plataformas ajustam o número de cópias conforme a demanda. Bom para aplicativos web, interfaces de programação (APIs) e serviços de bancos de dados gerenciados, em que o provedor cuida de instalação, atualização e cópias do banco.'
          ),
          sl(
            'Limites e riscos do PaaS',
            'Menos controle: você só usa as linguagens, versões e configurações que a plataforma oferece. Dependência do provedor (o chamado aprisionamento tecnológico, ou lock-in): se o seu aplicativo usa muitos recursos específicos da plataforma, trocar de provedor depois fica trabalhoso. Custos: a comodidade tem preço, e o uso intenso pode sair caro. E atenção: o código e as configurações continuam sendo seus. Um aplicativo mal escrito (com falhas de segurança) fica vulnerável mesmo sob uma plataforma bem cuidada.'
          ),
          sl(
            'Segurança, segredos e privacidade no PaaS',
            'Dados sensíveis do aplicativo, como a senha do banco, não devem ficar no código: use o recurso de configuração segura da plataforma (variáveis de ambiente ou cofre de segredos) e nos exemplos escreva só placeholders, como <SEGREDO>. Controle quem pode publicar e administrar o aplicativo com permissões mínimas e autenticação em dois passos. Registros (logs) do aplicativo não devem guardar dados pessoais desnecessários, como senhas ou documentos. Erro comum: achar que, por ser PaaS, a segurança do aplicativo é da plataforma. A plataforma protege o que está abaixo; o código é do cliente.'
          )
        ]
      },
      questions: [
        mq('q1', 'No modelo PaaS, o que o cliente envia para a plataforma?', 'b',
          'O código do seu aplicativo, que a plataforma coloca no ar',
          [
            'Uma máquina virtual pronta, com o sistema operacional já configurado',
            'Um servidor físico, que será instalado pelo provedor no datacenter',
            'Uma lista de usuários que vão usar um software já pronto'
          ],
          'No PaaS o cliente envia o código. Receber VM é IaaS; software pronto é SaaS; o cliente não envia servidor físico.'),
        mq('q2', 'No PaaS, quem cuida do sistema operacional dos servidores?', 'a',
          'O provedor da plataforma, que atualiza o sistema operacional dela',
          [
            'O cliente, que o atualiza dentro de uma máquina virtual própria',
            'O desenvolvedor do aplicativo, por meio de comandos dentro do código',
            'Os usuários finais do aplicativo, durante o uso do dia a dia'
          ],
          'A plataforma gerencia o sistema operacional e o ambiente. O cliente gerencia o aplicativo e os dados.'),
        mq('q3', 'Qual destas é uma vantagem do PaaS frente ao IaaS?', 'c',
          'Menos trabalho de operação, pois não é preciso gerenciar sistema operacional nem servidor',
          [
            'Controle total e irrestrito sobre o sistema operacional e a rede física',
            'Liberdade de usar qualquer versão de linguagem, mesmo que a plataforma não ofereça',
            'Eliminação de qualquer responsabilidade do cliente sobre o código e os dados'
          ],
          'O PaaS reduz o trabalho de operação. Controle total é do IaaS, linguagens ficam limitadas ao que a plataforma oferece e código e dados continuam do cliente.'),
        fill('q4', 'Complete: o conjunto de programas necessário para o código rodar, fornecido pela plataforma, chama-se ambiente de ___.', 'Ambiente de ___ (runtime): o que o código precisa para rodar', ['execução', 'execucao'], 'O ambiente de execução (runtime) é fornecido pela plataforma no PaaS.'),
        mq('q5', 'Uma equipe usa muitos recursos exclusivos de uma plataforma e depois quer trocar de provedor, mas acha trabalhoso. Que risco é esse?', 'd',
          'Dependência do provedor (lock-in), que dificulta e encarece a mudança',
          [
            'Ociosidade, que aparece quando o servidor é comprado maior que o necessário',
            'Latência, que surge por distância entre o usuário e a região escolhida',
            'Replicação excessiva, que duplica os dados em muitas zonas ao mesmo tempo'
          ],
          'Usar recursos específicos prende o aplicativo à plataforma: lock-in. Ociosidade, latência e replicação são outros assuntos.'),
        mq('q6', 'Onde NÃO se deve colocar a senha do banco de dados de um aplicativo publicado em PaaS?', 'a',
          'Escrita direto no código do aplicativo, onde pode vazar junto com o repositório',
          [
            'No recurso de configuração segura da plataforma, como um cofre de segredos',
            'Em uma variável de ambiente configurada fora do código, com acesso restrito',
            'Em um serviço de segredos do provedor, com permissões mínimas de leitura'
          ],
          'Segredo no código vaza junto com ele e com o repositório. Cofres e variáveis configuradas fora do código são as práticas corretas.'),
        mq('q7', 'Uma gestora diz que, por usar PaaS, as falhas de segurança do código do aplicativo são de responsabilidade da plataforma. Qual a avaliação correta?', 'c',
          'Está errada: o código e as configurações do aplicativo continuam sendo do cliente',
          [
            'Está certa: tudo o que roda na plataforma passa a ser responsabilidade do provedor',
            'Está certa: o provedor corrige automaticamente os erros de lógica que o cliente escreveu',
            'Está errada: o cliente é responsável também pelo sistema operacional dos servidores'
          ],
          'O provedor cuida do que está abaixo do aplicativo. Falhas no código são do cliente; o sistema operacional é da plataforma e não há correção automática de erros de lógica.'),
        fill('q8', 'Complete: no PaaS, o cliente gerencia o aplicativo e os ___.', 'No PaaS o cliente gerencia o aplicativo e os ___', ['dados'], 'Aplicativo e dados (e acessos) ficam com o cliente no PaaS.')
      ]
    },
    {
      id: 'mnb-12-saas-software-como-servico',
      title: 'SaaS: Software como Serviço',
      goal: 'Entender o SaaS: software pronto usado por navegador ou aplicativo, em geral por assinatura, em que o provedor cuida de quase tudo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'A ideia do SaaS',
            'No SaaS o provedor entrega um SOFTWARE PRONTO, que você usa pelo navegador ou por um aplicativo, normalmente por assinatura (mensal ou anual, por usuário ou por uso). Você não instala o programa em servidores, não o atualiza e não se preocupa com a infraestrutura: abre, entra com sua conta e usa. É o "hotel": o serviço está pronto e você só cuida de suas coisas.'
          ),
          sl(
            'Exemplos',
            'Serviços de e-mail e agenda; editores de documentos, planilhas e apresentações online; ferramentas de videoconferência; sistemas de gestão de relacionamento com clientes (CRM); programas de folha de pagamento ou de contabilidade; plataformas de gerenciamento de projetos. Em todos, quem desenvolve, hospeda, atualiza e mantém o software é o provedor; você escolhe um plano e usa. Em vez de "marca X", pense na categoria: um serviço de e-mail em nuvem, um sistema de gestão online.'
          ),
          sl(
            'Quem gerencia o quê no SaaS',
            'O PROVEDOR cuida de quase tudo: aplicativo, ambiente de execução, sistema operacional, servidores, armazenamento, rede, atualizações, disponibilidade e as cópias do serviço. O CLIENTE cuida de: seus DADOS (o que coloca lá e como usa), seus ACESSOS (quem tem conta, com que permissões, senhas fortes e autenticação em dois passos) e das configurações disponíveis, como compartilhamento. Dica: em SaaS, o maior risco do cliente costuma ser de identidade e de configuração, como um documento compartilhado publicamente por engano.'
          ),
          sl(
            'Vantagens do SaaS',
            'Rapidez: começa a usar em minutos, sem instalar nada. Menos custo e trabalho de operação: sem servidores, sem atualizações, sem equipe de infraestrutura. Acesso de qualquer lugar, com vários aparelhos. Atualizações automáticas, sempre na versão mais nova do provedor. Custo previsível por assinatura. É o modelo mais simples para quem quer resolver um problema de negócio sem lidar com tecnologia por baixo.'
          ),
          sl(
            'Limites e riscos do SaaS',
            'Pouco controle: você usa o software como ele é e personaliza só o que o provedor permite. Dependência: se o provedor mudar o produto, o preço ou deixar de existir, você é afetado, e tirar seus dados de lá (portabilidade) pode ser difícil. Os dados ficam nos servidores do provedor, com localização e leis a considerar. Conectividade: sem internet, sem acesso (alguns permitem uso offline). Por isso, antes de contratar, leia o contrato e os termos de serviço: onde ficam os dados, como exportá-los, por quanto tempo são guardados e como são apagados ao encerrar.'
          ),
          sl(
            'Privacidade no SaaS e erros comuns',
            'Dados pessoais colocados em um SaaS (lista de clientes, funcionários) continuam sob responsabilidade de quem os coloca; pela LGPD (visão geral; não substitui orientação jurídica) o cliente costuma ser o controlador e o provedor o operador, e o contrato deve prever segurança, subcontratados e eliminação dos dados. Erros comuns: (1) achar que "o provedor cuida de tudo" e deixar contas sem autenticação em dois passos; (2) compartilhar arquivos por link público sem necessidade; (3) manter contas de pessoas que saíram da empresa; (4) colocar dados pessoais em ferramentas que a empresa não aprovou.'
          )
        ]
      },
      questions: [
        mq('q1', 'O que o provedor entrega no modelo SaaS?', 'c',
          'Um software pronto, usado pelo navegador ou por aplicativo, em geral por assinatura',
          [
            'Máquinas virtuais vazias, para o cliente instalar o próprio software',
            'Uma plataforma para executar o código que o cliente escreveu',
            'Um prédio de datacenter, para o cliente instalar os próprios servidores'
          ],
          'SaaS é o software pronto como serviço. VMs vazias são IaaS, plataforma para código é PaaS, e datacenter próprio é on-premises.'),
        mq('q2', 'No SaaS, quem cuida de atualizar o software e manter os servidores?', 'd',
          'O provedor, que opera e atualiza o software e a infraestrutura por baixo',
          [
            'O cliente, que precisa baixar e aplicar cada atualização nos servidores',
            'O departamento de TI do cliente, ao instalar o sistema em máquinas próprias',
            'Os usuários finais, que atualizam o software no próprio aparelho toda semana'
          ],
          'No SaaS o provedor opera tudo por baixo, incluindo atualizações. O cliente cuida de dados e acessos.'),
        mq('q3', 'Qual responsabilidade continua sendo do cliente em um SaaS?', 'b',
          'Os dados que ele coloca no serviço e quem tem acesso a eles',
          [
            'O sistema operacional dos servidores onde o software roda',
            'A refrigeração e a energia do datacenter do provedor',
            'O hipervisor que divide os servidores entre os clientes'
          ],
          'Dados, contas e permissões são do cliente. Sistema operacional, energia e hipervisor são do provedor.'),
        fill('q4', 'Complete: em um SaaS, o cliente deve ativar a autenticação em ___ passos para proteger as contas.', 'Autenticação em ___ passos (dois)', ['dois', '2'], 'A autenticação em dois passos adiciona uma segunda prova de identidade além da senha.'),
        mq('q5', 'Um documento com a lista de clientes foi compartilhado por link público, "para facilitar". Qual é o problema?', 'a',
          'Qualquer pessoa com o link pode ver os dados pessoais; o correto é compartilhar só com quem precisa',
          [
            'Não há problema, pois o provedor de SaaS impede que links públicos exponham dados pessoais',
            'O link público faz o provedor apagar o documento e perder a assinatura do cliente',
            'O documento passa a ocupar espaço duplicado e a assinatura fica mais cara por isso'
          ],
          'Configuração de compartilhamento é responsabilidade do cliente, e link público expõe dados. Não há bloqueio automático, nem apagamento ou cobrança duplicada por causa disso.'),
        mq('q6', 'Qual cuidado vale ANTES de contratar um SaaS que guardará dados de clientes?', 'b',
          'Ler o contrato e os termos: onde os dados ficam, como exportá-los e como são apagados ao encerrar',
          [
            'Escolher o plano mais caro, porque o preço garante a segurança dos dados',
            'Conferir se a página inicial do serviço tem cores agradáveis e bom desenho',
            'Combinar de usar a conta de uma única pessoa, com a senha compartilhada pelo grupo'
          ],
          'Contrato e termos definem localização, portabilidade e eliminação dos dados. Preço não garante segurança e senha compartilhada é má prática.'),
        mq('q7', 'Ex-funcionários continuam com conta ativa no SaaS da empresa. Qual risco isso representa?', 'd',
          'Acesso indevido aos dados; é responsabilidade do cliente remover contas de quem saiu',
          [
            'Não há risco, pois o provedor desativa automaticamente contas de pessoas que saíram da empresa',
            'O aumento do espaço usado, sem relação com segurança ou privacidade',
            'O software deixa de funcionar para os demais usuários até a conta ser apagada'
          ],
          'Contas esquecidas são acesso indevido em potencial, e gerenciar contas é do cliente. O provedor não sabe quem saiu da empresa.'),
        fill('q8', 'Complete: no SaaS, o provedor entrega um software ___, que o cliente usa por navegador ou aplicativo.', 'Software ___ como serviço (o contrário de "a construir")', ['pronto'], 'No SaaS o software já vem pronto para uso.')
      ]
    },
    {
      id: 'mnb-13-a-pilha-quem-gerencia-o-que',
      title: 'A pilha: quem gerencia o quê',
      goal: 'Conhecer as oito camadas da pilha e saber quem cuida de cada uma em on-premises, IaaS, PaaS e SaaS, com a analogia da pizza.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'As camadas da pilha',
            'Todo sistema de computação é uma PILHA de camadas, uma sobre a outra. De cima para baixo: (1) APLICATIVO, o programa que as pessoas usam; (2) DADOS, as informações que ele guarda e processa; (3) AMBIENTE DE EXECUÇÃO, o que o código precisa para rodar; (4) SISTEMA OPERACIONAL, o programa básico da máquina; (5) VIRTUALIZAÇÃO, que divide o servidor físico em VMs; (6) SERVIDORES, os computadores físicos; (7) ARMAZENAMENTO, os discos físicos; (8) REDE, os cabos e equipamentos de conexão. Cada modelo de serviço difere em até que camada o provedor assume.'
          ),
          sl(
            'A analogia da pizza',
            'Uma pizza pode vir de quatro jeitos. Feita em casa (on-premises): você compra os ingredientes, faz a massa, usa seu forno e sua mesa. Congelada para assar (IaaS): a massa já vem pronta, mas o forno, a mesa e o tempero são seus. Entregue em casa (PaaS): chega pronta e quente; você só providencia bebida e a mesa. Comer no restaurante (SaaS): tudo está pronto; você apenas come e cuida do que pediu. Quanto mais para o provedor, menos você faz, mas menos pode mudar na receita.'
          ),
          sl(
            'A tabela, gerada por código (leia linha a linha)',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A lista "camadas" tem as oito camadas. O dicionário "cliente" diz, para cada modelo, quais camadas ficam com o cliente (um conjunto de nomes). O laço imprime, para cada camada e cada modelo, "cliente" se a camada estiver no conjunto, senão "provedor". Saída real (determinística):',
            `camadas = ["Aplicativo", "Dados", "Ambiente de execução",
           "Sistema operacional", "Virtualização", "Servidores",
           "Armazenamento", "Rede"]
# camadas que o CLIENTE gerencia em cada modelo
cliente = {
    "On-premises": set(camadas),
    "IaaS": {"Aplicativo", "Dados", "Ambiente de execução", "Sistema operacional"},
    "PaaS": {"Aplicativo", "Dados"},
    "SaaS": {"Dados"},
}
print("Camada".ljust(22), *[m.ljust(12) for m in cliente])
for c in camadas:
    linha = [("cliente" if c in cliente[m] else "provedor").ljust(12) for m in cliente]
    print(c.ljust(22), *linha)
# Saída real:
# Camada                 On-premises  IaaS         PaaS         SaaS
# Aplicativo             cliente      cliente      cliente      provedor
# Dados                  cliente      cliente      cliente      cliente
# Ambiente de execução   cliente      cliente      provedor     provedor
# Sistema operacional    cliente      cliente      provedor     provedor
# Virtualização          cliente      provedor     provedor     provedor
# Servidores             cliente      provedor     provedor     provedor
# Armazenamento          cliente      provedor     provedor     provedor
# Rede                   cliente      provedor     provedor     provedor`
          ),
          sl(
            'Lendo a tabela',
            'On-premises: tudo é do cliente, de cima a baixo. IaaS: o provedor assume as quatro camadas de baixo (virtualização, servidores, armazenamento, rede) e o cliente fica com sistema operacional, ambiente de execução, dados e aplicativo. PaaS: o provedor sobe também o ambiente de execução e o sistema operacional; sobram aplicativo e dados. SaaS: o provedor cuida até do aplicativo; sobram os dados. Um padrão para memorizar: a linha de divisão desce conforme você sobe de on-premises para SaaS, e a linha "Dados" é sempre do cliente.'
          ),
          sl(
            'Além das camadas: o que nunca sai do cliente',
            'A tabela mostra camadas técnicas. Mas há responsabilidades que ficam com o cliente em QUALQUER modelo: as identidades e os acessos (quem tem conta e o que pode fazer), os dados (o que se guarda, por quanto tempo, se é legal guardar) e o uso correto do serviço. É a ideia de responsabilidade compartilhada: o provedor protege a nuvem em si; o cliente protege o que coloca nela. A responsabilidade com dados pessoais, no sentido da LGPD, continua sendo do cliente em todos os modelos (visão geral; não substitui orientação jurídica). Detalharemos isso no módulo seguinte.'
          ),
          sl(
            'Erros comuns',
            'Erro 1: achar que migrar para a nuvem transfere toda a responsabilidade para o provedor. Erro 2: achar que a fronteira é igual em todos os serviços: ela varia de serviço para serviço, e a documentação do provedor diz onde está. Erro 3: confundir ter menos camadas sob sua gestão com ter menos riscos: no SaaS a camada de dados e acessos ainda é inteira sua, e muitos incidentes vêm justamente de acessos e configurações mal feitos.'
          )
        ]
      },
      questions: [
        mq('q1', 'Em um serviço IaaS, quais camadas o cliente gerencia?', 'a',
          'Sistema operacional, ambiente de execução, dados e aplicativo',
          [
            'Virtualização, servidores, armazenamento e rede',
            'Os dados que ele coloca no serviço, e mais nada',
            'As oito camadas, de cima a baixo'
          ],
          'No IaaS o cliente fica do sistema operacional para cima. As quatro camadas físicas e de virtualização são do provedor.'),
        mq('q2', 'Em um serviço PaaS, qual camada o provedor assume e que no IaaS era do cliente?', 'c',
          'O ambiente de execução e o sistema operacional',
          [
            'Os dados e o aplicativo',
            'Os servidores físicos e o armazenamento físico',
            'As contas e as permissões dos usuários'
          ],
          'O salto do IaaS para o PaaS é o provedor assumir sistema operacional e ambiente de execução. Servidores físicos já eram do provedor; dados, aplicativo e contas seguem com o cliente.'),
        mq('q3', 'Na tabela gerada, em qual modelo o provedor gerencia até a camada do aplicativo?', 'd',
          'SaaS',
          [
            'On-premises',
            'IaaS',
            'PaaS'
          ],
          'Só no SaaS o aplicativo é do provedor. No on-premises, IaaS e PaaS o aplicativo é do cliente.'),
        fill('q4', 'Qual camada aparece como "cliente" em todos os modelos da tabela? Responda com o nome da camada em uma palavra.', 'Camada que é sempre do cliente: ___', ['dados'], 'A linha Dados é "cliente" em on-premises, IaaS, PaaS e SaaS.'),
        mq('q5', 'Na analogia da pizza, comer no restaurante corresponde a qual modelo?', 'b',
          'SaaS, pois tudo já está pronto e o cliente só chega e consome o serviço',
          [
            'IaaS, pois o cliente ainda precisa assar a massa no próprio forno',
            'PaaS, pois o cliente leva a pizza e a mesa até o restaurante',
            'On-premises, pois o restaurante pertence ao cliente que come ali'
          ],
          'Restaurante equivale a software pronto: SaaS. Massa para assar lembra o IaaS, e a pizza feita em casa é o on-premises.'),
        mq('q6', 'Qual destas responsabilidades continua com o cliente em qualquer modelo de serviço?', 'd',
          'Os dados e as identidades e acessos',
          [
            'A energia elétrica do datacenter',
            'O hipervisor que divide os servidores',
            'A rede física entre os datacenters'
          ],
          'Dados e acessos ficam com o cliente em todo modelo. Energia, hipervisor e rede física são do provedor (em modelos de nuvem).'),
        mq('q7', 'Uma empresa migra seu sistema para SaaS e conclui que não precisa mais cuidar de segurança. Qual a melhor resposta?', 'a',
          'Ainda precisa: contas, permissões, configurações de compartilhamento e dados continuam sendo do cliente',
          [
            'Está certa: no SaaS o provedor assume toda a segurança, inclusive o uso feito pelos funcionários',
            'Está errada porque no SaaS o cliente passa a cuidar também dos servidores e da rede',
            'Está certa, pois no SaaS os dados deixam de ser pessoais e saem do alcance da LGPD'
          ],
          'A segurança de acessos e dados segue com o cliente. Servidores e rede são do provedor, e dados pessoais seguem sendo pessoais em SaaS.'),
        fill('q8', 'Complete: o conceito de que provedor e cliente dividem as responsabilidades de segurança chama-se responsabilidade ___.', 'Responsabilidade ___ entre provedor e cliente', ['compartilhada'], 'Responsabilidade compartilhada: o provedor protege a nuvem; o cliente protege o que coloca nela.')
      ]
    },
    {
      id: 'mnb-14-comparando-iaas-paas-e-saas',
      title: 'Comparando IaaS, PaaS e SaaS',
      goal: 'Comparar os três modelos por controle, esforço, velocidade, custo e flexibilidade e escolher o modelo adequado a cada cenário.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Cinco critérios de comparação',
            'Para escolher entre IaaS, PaaS e SaaS, compare cinco critérios. CONTROLE: quanto você decide sobre o ambiente. ESFORÇO: quanto trabalho de operação sobra para sua equipe. VELOCIDADE: quão rápido se começa a usar. CUSTO: quanto se paga, considerando também o trabalho humano. FLEXIBILIDADE: o quanto você pode adaptar a solução às suas necessidades. Não existe modelo vencedor em todos: o que se ganha em um critério costuma custar em outro.'
          ),
          sl(
            'Controle e esforço',
            'Quanto mais camadas o provedor cuida, MENOS controle e MENOS esforço para o cliente. IaaS: controle alto, esforço alto (sistema operacional e acima). PaaS: controle médio, esforço médio-baixo (só aplicativo e dados). SaaS: controle baixo, esforço baixo (só dados e acessos). Cuidado: baixo esforço NÃO é zero esforço; mesmo no SaaS alguém precisa administrar contas, permissões e dados.'
          ),
          sl(
            'Velocidade, custo e flexibilidade',
            'VELOCIDADE: SaaS é o mais rápido para começar (abre e usa), PaaS vem em seguida (publica o código), IaaS exige montar o ambiente. FLEXIBILIDADE: IaaS é a mais flexível (instala quase o que quiser), PaaS limita-se ao que a plataforma permite, SaaS limita-se ao que o produto oferece. CUSTO: o preço da conta e o custo de pessoal andam em sentidos opostos: o IaaS pode ter conta menor, mas exige equipe para operar; o SaaS tem assinatura, mas dispensa essa equipe. Compare o custo total, e use as unidades fictícias e a conta da lição 7 como lembrete da lógica.',
            `Critério        IaaS     PaaS     SaaS
Controle        alto     médio    baixo
Esforço         alto     médio    baixo
Velocidade      menor    média    maior
Flexibilidade   alta     média    baixa`
          ),
          sl(
            'Escolha por cenário (1)',
            'Cenário A: uma clínica fictícia quer controlar agenda e prontuário e não tem equipe de TI. Provavelmente SaaS, desde que o contrato e a segurança do provedor atendam às regras de dados sensíveis (de saúde), com orientação jurídica. Cenário B: uma startup fictícia desenvolve um aplicativo próprio e quer publicá-lo rápido, sem administrar servidores. Provavelmente PaaS. Cenário C: um laboratório fictício precisa de um programa antigo e muito específico, que exige configuração especial do sistema operacional. Provavelmente IaaS.'
          ),
          sl(
            'Escolha por cenário (2) e combinações',
            'Na prática, uma organização mistura modelos: SaaS para e-mail e documentos, PaaS para o aplicativo principal e IaaS para o sistema antigo que não se adapta. Uma boa pergunta para decidir é: "o que diferencia o meu negócio?" Gaste esforço e controle no que é diferencial e compre pronto o que é comum a todos, como e-mail. Outra: "temos gente para operar essa camada?" Se a resposta for não, prefira modelos em que o provedor assume mais.'
          ),
          sl(
            'Segurança e privacidade na escolha',
            'Mais camadas do provedor não significam menos preocupação com privacidade: os dados continuam seus. Ao escolher, pergunte: onde ficam os dados (região e leis)? Como é a autenticação em dois passos e o controle de acessos? Há criptografia dos dados guardados e em trânsito? Como exportar e apagar os dados? Quais relatórios de auditoria o provedor oferece? Leia contrato e termos, e para dados pessoais ou sensíveis procure orientação jurídica. Menções a normas e certificações (como ISO/IEC 27001 ou SOC 2) devem ser conferidas na documentação do provedor, nunca presumidas.'
          )
        ]
      },
      questions: [
        mq('q1', 'Qual modelo costuma oferecer o MAIOR controle ao cliente?', 'd',
          'IaaS, pois o cliente gerencia do sistema operacional para cima',
          [
            'SaaS, pois o cliente decide as camadas do software pronto',
            'PaaS, pois o cliente instala o sistema operacional da plataforma',
            'Os três igualmente, pois o controle não depende do modelo escolhido'
          ],
          'O IaaS deixa mais camadas sob gestão do cliente. No SaaS e no PaaS, o provedor assume muito mais, e o controle diminui.'),
        mq('q2', 'Qual modelo costuma ser o mais rápido para começar a usar?', 'b',
          'SaaS, em que o software já está pronto: basta abrir e começar a usar',
          [
            'IaaS, porque basta instalar o aplicativo e a máquina se configura sozinha',
            'PaaS, porque dispensa até mesmo a necessidade de ter um aplicativo',
            'On-premises, porque o equipamento chega pronto e configurado pela entrega'
          ],
          'Software pronto é o caminho mais curto. IaaS exige montar o ambiente, PaaS exige ter o código, e on-premises envolve compra e instalação.'),
        mq('q3', 'Uma empresa pequena, sem equipe de TI, precisa de um serviço de e-mail e agenda. Qual escolha é mais adequada?', 'c',
          'SaaS, porque é software pronto e o provedor opera e atualiza tudo por baixo',
          [
            'IaaS, para instalar o próprio servidor de e-mail e atualizar o sistema operacional',
            'PaaS, para escrever o próprio programa de e-mail e enviá-lo à plataforma',
            'On-premises, para comprar servidores e contratar uma equipe só para o e-mail'
          ],
          'E-mail é algo comum a todos, e sem equipe de TI o SaaS poupa trabalho. As outras opções exigem operar ou desenvolver o que poderia ser comprado pronto.'),
        fill('q4', 'Complete: para um programa antigo que exige configuração especial do sistema operacional, o modelo mais flexível entre os três é o ___ (sigla com 4 letras).', 'Modelo de maior flexibilidade: ___', ['iaas'], 'IaaS dá acesso ao sistema operacional, permitindo configurações especiais.'),
        mq('q5', 'Uma startup quer publicar rápido um aplicativo que ela mesma desenvolveu, sem administrar servidores. Qual modelo se encaixa?', 'a',
          'PaaS, pois a plataforma executa o código enviado e cuida do servidor e do ambiente',
          [
            'SaaS, pois o aplicativo próprio já está pronto como serviço do provedor',
            'IaaS, pois dispensa configurar sistema operacional e ambiente de execução',
            'On-premises, pois evita a dependência de qualquer provedor externo'
          ],
          'PaaS cuida da infraestrutura e do ambiente enquanto o cliente envia o código. IaaS exigiria cuidar do sistema; SaaS não executa código próprio; on-premises exige servidores.'),
        mq('q6', 'Qual afirmação sobre custo ao comparar os modelos está mais correta?', 'c',
          'Deve-se comparar o custo total, incluindo o trabalho humano necessário para operar cada camada',
          [
            'O modelo com menor preço de conta é o que sai mais barato no total',
            'O custo depende do número de camadas e não do padrão de uso',
            'O SaaS é mais caro e o IaaS é mais barato, em qualquer cenário'
          ],
          'O custo envolve conta e pessoal, e depende do padrão de uso. Generalizações absolutas sobre qual modelo é mais barato não se sustentam.'),
        mq('q7', 'Ao escolher um serviço para guardar dados pessoais de clientes, qual conjunto de perguntas é mais útil?', 'b',
          'Onde os dados ficam, como é o controle de acesso, se há criptografia e como exportar e apagar os dados',
          [
            'Qual é a cor da interface, quantos usuários o serviço tem e qual é o nome do dono',
            'Qual a velocidade do site de vendas do provedor e quantas regiões tem no mapa',
            'Se o provedor promete que dado pessoal algum poderá vazar, de forma alguma'
          ],
          'Localização, acessos, criptografia e saída dos dados são critérios concretos. Aparência e promessas absolutas não indicam segurança nem conformidade, que devem ser verificadas na documentação e no contrato.'),
        fill('q8', 'Complete: ao escolher um modelo de serviço, é preciso comparar o custo ___, e não só o preço da conta.', 'Compare o custo ___ (conta mais pessoal)', ['total'], 'O custo total inclui a conta do provedor e o trabalho humano de operação.')
      ]
    },
    {
      id: 'mnb-15-saas-na-pratica',
      title: 'SaaS na prática: e-mail, escritório online, CRM e videoconferência',
      goal: 'Reconhecer as categorias mais comuns de SaaS, entender a cobrança por assinatura e saber o que continua sendo responsabilidade do cliente.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'SaaS no dia a dia',
            'SaaS (Software as a Service, software como serviço) é o modelo em que o provedor entrega um programa PRONTO, que você usa pelo navegador ou por um aplicativo, sem instalar servidores nem cuidar de atualizações. Você já usa SaaS quando abre um e-mail pelo navegador ou edita um documento online. O provedor cuida da infraestrutura, da plataforma e do próprio software; a você cabe usar o serviço, configurar o que ele permite e cuidar de contas e dados.'
          ),
          sl(
            'Quatro categorias muito comuns',
            'Serviço de e-mail em nuvem: caixas de correio, calendário e contatos hospedados pelo provedor. Escritório online: editores de texto, planilhas e apresentações que várias pessoas editam ao mesmo tempo. CRM (Customer Relationship Management, gestão de relacionamento com clientes): sistema que guarda contatos, conversas e negociações de uma equipe de vendas ou atendimento. Videoconferência: reuniões por vídeo sem montar nenhuma estrutura própria. Repare: são categorias de serviço, não nomes de produtos; qualquer uma delas é SaaS enquanto o provedor entrega o software pronto.'
          ),
          sl(
            'Assinatura por usuário',
            'A cobrança típica de SaaS é a ASSINATURA: um valor periódico (por mês ou por ano) multiplicado pelo número de usuários que têm conta. Exemplo fictício: 10 pessoas na equipe a U$ 6 fictícios por usuário por mês dão U$ 60 fictícios por mês. Se três pessoas saem da empresa e suas contas não são removidas, você continua pagando por elas. Por isso vale revisar periodicamente quem tem conta e remover quem não usa mais; isso também é uma boa prática de segurança.',
            `usuarios = 10
preco_por_usuario = 6.00
print(usuarios * preco_por_usuario)
# resultado: 60.0 (em U$ fictício por mês)`
          ),
          sl(
            'Seus dados continuam sendo seus',
            'Usar SaaS não transfere a propriedade das informações: os dados da sua empresa continuam sendo da sua empresa. Mas o provedor não decide por você quem pode entrar. Continuam com o cliente: escolher quem tem acesso (privilégio mínimo: cada pessoa só recebe o que precisa), ativar autenticação multifator (MFA, pedir um segundo comprovante além da senha), revisar o que é compartilhado por link e decidir que dados pessoais colocar no serviço. Em termos de LGPD, de modo geral a empresa que decide para que os dados são usados é a CONTROLADORA e o provedor que os processa em nome dela é o OPERADOR. Isso é só uma visão geral e não substitui orientação jurídica.'
          ),
          sl(
            'Limites de personalização',
            'Como o software é o mesmo para muitos clientes, você personaliza apenas o que o provedor deixou configurável: logotipo, campos extras, regras de automação, integrações previstas. Não dá para mudar o código do programa nem instalar algo dentro dele. É a troca do SaaS: ganha-se rapidez e zero manutenção, perde-se liberdade. Se a necessidade da empresa exige algo muito específico, talvez PaaS ou IaaS (onde você constrói a solução) façam mais sentido.'
          ),
          sl(
            'Erros comuns com SaaS',
            'Erro 1: achar que, por ser nuvem, o provedor protege tudo; ele protege a infraestrutura e o software, mas uma senha fraca ou um link de compartilhamento aberto a qualquer pessoa é falha do cliente. Erro 2: manter contas de ex-funcionários ativas. Erro 3: não saber como exportar seus dados antes de assinar; consulte os termos do serviço e planeje como sair. Erro 4: colocar no serviço dados pessoais desnecessários; o princípio da minimização diz para coletar só o necessário.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe usa um editor de planilhas pelo navegador, sem instalar nada e sem cuidar de servidores. Que modelo de serviço é esse?', 'd', [
          'IaaS, porque a planilha roda em computadores do provedor, que alugou a infraestrutura para o cliente',
          'PaaS, porque o navegador é a plataforma onde o cliente desenvolve a planilha dele',
          'On-premises, porque o arquivo da planilha pertence à empresa e fica sob a responsabilidade dela',
          'SaaS, porque o provedor entrega o software pronto e cuida de toda a pilha por baixo dele'
        ], 'No SaaS o software já vem pronto e o provedor administra tudo abaixo dele. Em IaaS o cliente receberia máquinas virtuais e instalaria o programa; em PaaS receberia uma plataforma para publicar o próprio código; on-premises significa operar tudo dentro da própria empresa.'),
        mcq('q2', 'Qual das opções é um exemplo de CRM?', 'b', [
          'Um serviço de reunião por vídeo usado para conversar com a equipe a distância',
          'Um sistema que guarda contatos, conversas e negociações dos clientes da empresa',
          'Um editor online de apresentações usado por várias pessoas ao mesmo tempo',
          'Um serviço de e-mail em nuvem com calendário e agenda de contatos pessoais'
        ], 'CRM é gestão de relacionamento com clientes: contatos, histórico e negociações. Videoconferência, editores de apresentação e e-mail são outras categorias de SaaS, com outro objetivo.'),
        mcq('q3', 'Uma empresa tem 20 usuários em um SaaS a U$ 5 fictícios por usuário por mês. Cinco pessoas saíram e suas contas não foram removidas. Qual é o efeito?', 'a', [
          'Continua pagando pelas 20 contas, e as 5 esquecidas são também um risco de segurança',
          'O valor cai automaticamente para 15 usuários, pois o provedor detecta quem parou de usar',
          'A cobrança continua igual, mas as contas inativas deixam de ser um risco porque ninguém as usa',
          'O provedor passa a ser responsável pelos dados das contas esquecidas e deve apagá-las'
        ], 'A assinatura é por conta existente, não por uso real; quem decide remover contas é o cliente. Conta esquecida também pode ser usada por quem tiver a senha, por isso é risco. O provedor não apaga nem assume contas por conta própria.'),
        fill('q4', 'Complete: o modelo de cobrança típico do SaaS, um valor periódico por usuário, é chamado de ___.', `cobranca_tipica = "___"  # valor por usuário, por mês ou por ano`, ['assinatura', 'assinaturas'], 'No SaaS costuma-se pagar uma assinatura periódica, multiplicada pelo número de usuários.'),
        mcq('q5', 'Sobre os dados guardados em um SaaS, qual afirmação está correta?', 'c', [
          'Passam a ser do provedor, que decide como usá-los porque é dono da infraestrutura',
          'Ficam sob responsabilidade total do provedor, inclusive a escolha de quem pode entrar',
          'Continuam sendo do cliente, que ainda decide quem acessa e deve ativar o MFA da conta',
          'Deixam de precisar de cuidado, pois o provedor aplica privilégio mínimo para cada usuário'
        ], 'Usar SaaS não transfere a propriedade; o cliente continua definindo acessos, MFA e o que é compartilhado. O provedor protege a infraestrutura e o software, mas não escolhe por você os privilégios.'),
        mcq('q6', 'Uma empresa precisa mudar uma regra interna do código de um SaaS de CRM, algo que o provedor não oferece como configuração. O que isso ilustra?', 'a', [
          'O limite de personalização do SaaS: só se muda o que o provedor deixou configurável',
          'Uma falha do provedor, que deveria liberar o código-fonte a qualquer cliente que pedir',
          'Uma limitação da assinatura por usuário, que se resolve pagando por mais contas',
          'Um erro de configuração do cliente, que esqueceu de ativar a edição do programa'
        ], 'No SaaS o software é o mesmo para muitos clientes; só as opções previstas são ajustáveis. Isso não é falha nem erro de configuração, e comprar mais contas não muda o código.'),
        mcq('q7', 'Antes de assinar um SaaS, qual cuidado ajuda a evitar ficar preso ao serviço?', 'b', [
          'Escolher o serviço com mais usuários, pois assim a saída fica mais fácil',
          'Entender nos termos como exportar os dados e em que formato eles saem',
          'Guardar a senha do administrador em um arquivo compartilhado com toda a equipe',
          'Confiar que o provedor entregará cópia dos dados quando a empresa pedir, sem consultar o contrato'
        ], 'Saber como sair e em que formato os dados são exportados reduz a dependência. O número de usuários não garante portabilidade, compartilhar senha é uma falha de segurança e a entrega de dados depende dos termos do serviço.'),
        fill('q8', 'Complete: o princípio de dar a cada pessoa só o acesso de que ela precisa é o privilégio ___.', `principio = "privilégio ___"  # menor acesso possível`, ['mínimo', 'minimo'], 'Privilégio mínimo: cada conta recebe apenas as permissões necessárias para o trabalho, reduzindo o estrago caso a conta seja comprometida.')
      ]
    },
    {
      id: 'mnb-16-faas-e-serverless-visao-inicial',
      title: 'FaaS e serverless: funções sob demanda (visão inicial)',
      goal: 'Entender funções acionadas por eventos, por que sem servidor ainda tem servidor e como a cobrança por execução funciona, com uma simulação executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Função sob demanda',
            'FaaS (Function as a Service, função como serviço) é um modelo em que você entrega ao provedor só uma FUNÇÃO: um pedaço pequeno de código que faz uma tarefa, como redimensionar uma foto ou enviar um aviso. Você não escolhe servidor, não instala sistema e não deixa nada ligado esperando. O provedor executa a função quando ela é chamada e a encerra depois. É um caso de computação em nuvem em que você cuida do código e quase nada além disso.'
          ),
          sl(
            'Eventos acionam funções',
            'Um EVENTO é algo que acontece e pode disparar uma função: uma foto foi enviada, uma mensagem chegou na fila, chegou um pedido, passou uma hora do relógio. Você cadastra no provedor a regra "quando acontecer este evento, execute esta função". Sem evento, nada executa. Exemplo: ao enviar uma foto para o armazenamento, uma função cria uma versão pequena dela automaticamente.'
          ),
          sl(
            'Sem servidor ainda tem servidor',
            'Serverless significa sem servidor SOB O PONTO DE VISTA DE QUEM USA: você não gerencia, não escolhe e não vê servidores. Mas o código continua rodando em computadores do provedor. O nome descreve o que você deixa de administrar, não a ausência de máquinas. Erro comum: achar que, sendo serverless, a segurança é toda do provedor. Seu código, as permissões da função e os dados que ela toca continuam sendo seus.'
          ),
          sl(
            'Pagar por execução',
            'Em FaaS paga-se pelo que foi executado: normalmente um valor por chamada e pelo tempo e recursos usados naquela chamada, conforme a tabela do provedor. Se ninguém chamar a função durante a noite, o custo daquela noite é próximo de zero; um servidor ligado 24 horas custaria o dia inteiro, usado ou não. Em contrapartida, uma função chamada milhões de vezes pode ficar cara, então vale calcular antes. Na simulação a seguir usamos um preço fictício de U$ 0,002 por execução.'
          ),
          sl(
            'Simulação executada',
            'Esta é uma simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: a primeira função devolve um texto dizendo que a foto foi tratada. O dicionário "funcoes" liga um tipo de evento à função que o atende. "execucoes" conta quantas vezes uma função rodou. O laço "for" percorre os eventos que chegaram; se não há função cadastrada para o tipo (get devolve None), nada executa e nada é cobrado; senão, a função roda e o contador sobe. No fim imprimimos o total e o custo.',
            `def redimensionar_foto(evento):
    return "foto " + evento["nome"] + " redimensionada"

funcoes = {"foto_enviada": redimensionar_foto}
execucoes = 0
preco_por_execucao = 0.002

eventos = [
    {"tipo": "foto_enviada", "nome": "ferias.jpg"},
    {"tipo": "foto_enviada", "nome": "festa.jpg"},
    {"tipo": "mensagem_nova", "nome": "aviso"},
]

for evento in eventos:
    funcao = funcoes.get(evento["tipo"])
    if funcao is None:
        print("sem função para", evento["tipo"], "- nada executa, nada é cobrado")
        continue
    print(funcao(evento))
    execucoes += 1

print("execuções:", execucoes)
print("custo: U$", round(execucoes * preco_por_execucao, 3))`
          ),
          sl(
            'Saída real e leitura',
            'Saída obtida ao executar o código (é determinística, sempre igual). Repare: dois eventos tinham função e foram executados e cobrados (2 x U$ 0,002 = U$ 0,004 fictício); o terceiro não tinha função e não custou nada. Esse é o coração do modelo: sem evento atendido, sem execução e sem cobrança.',
            `foto ferias.jpg redimensionada
foto festa.jpg redimensionada
sem função para mensagem_nova - nada executa, nada é cobrado
execuções: 2
custo: U$ 0.004`
          ),
          sl(
            'Quando serve e limites',
            'FaaS combina com tarefas curtas, que reagem a eventos e têm demanda irregular: processar um arquivo recém-enviado, responder a um aviso, rodar uma rotina agendada. Costuma NÃO combinar com tarefas muito longas ou que exigem estado guardado dentro da própria máquina, pois cada execução é independente. Os provedores definem limites de tempo e memória por execução, e a primeira chamada depois de um período parado pode demorar um pouco mais (a chamada partida a frio). Os valores exatos mudam: consulte a documentação do provedor na versão em uso.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é uma função no modelo FaaS?', 'c', [
          'Uma máquina virtual completa que o cliente aluga e deixa ligada para receber chamadas',
          'Um software pronto, como um editor online, entregue pelo provedor ao usuário final',
          'Um pedaço pequeno de código que o provedor executa quando um evento o aciona',
          'Um servidor físico dedicado que o provedor instala dentro da empresa cliente'
        ], 'FaaS entrega ao provedor apenas o código da tarefa. Máquina virtual é IaaS, software pronto é SaaS e servidor físico na empresa é on-premises.'),
        mcq('q2', 'Qual das situações é um EVENTO capaz de acionar uma função?', 'd', [
          'O cliente escolher a cor do logotipo da empresa no painel do provedor',
          'Um servidor ficar ligado a noite inteira em modo de espera, sem pedidos',
          'A fatura mensal ser emitida com o nome da empresa para pagamento',
          'Uma foto nova ser enviada para o armazenamento da conta na nuvem'
        ], 'Evento é algo que acontece e pode disparar a função, como um arquivo novo. As outras opções não são gatilhos de execução do código.'),
        mcq('q3', 'Uma empresa diz: "como é serverless, não há servidor nenhum". O que corrige essa frase?', 'd', [
          'Está certa, pois o código executa dentro do navegador do usuário final',
          'Está certa, pois a nuvem elimina por completo os computadores físicos',
          'Está errada porque o cliente precisa instalar o sistema operacional para a função rodar',
          'O código roda em servidores do provedor; apenas o cliente deixa de administrá-los'
        ], 'Serverless significa sem servidor para quem usa: ele não gerencia máquinas, que continuam existindo no provedor. O cliente não instala sistema nem a nuvem elimina hardware.'),
        fill('q4', 'Complete: em FaaS o código só roda quando um ___ o aciona, como o envio de uma foto.', `a função executa quando um ___ acontece`, ['evento', 'eventos'], 'O evento é o gatilho; sem evento, a função não executa e não há cobrança.'),
        mcq('q5', 'Uma função custa U$ 0,002 fictício por execução e foi chamada 1.000 vezes no mês. Qual é o custo das execuções?', 'b', [
          'U$ 0,20 fictícios, porque o preço é dividido por mil chamadas',
          'U$ 2,00 fictícios, porque se multiplica 1.000 x 0,002 e resulta em 2',
          'U$ 20,00 fictícios, porque cada chamada inclui o dia inteiro de servidor',
          'U$ 0,002 fictício, porque o provedor cobra um valor único mensal'
        ], 'Multiplica-se o preço por execução pelo número de execuções: 1.000 x 0,002 = 2. Dividir ou somar o dia de servidor não corresponde ao modelo de cobrança por execução.'),
        mcq('q6', 'Qual tarefa combina melhor com FaaS?', 'c', [
          'Manter um banco de dados sempre ligado guardando arquivos grandes na memória da própria máquina',
          'Executar por horas seguidas um cálculo contínuo que não pode ser interrompido',
          'Gerar uma miniatura sempre que alguém envia uma foto, com demanda que varia durante o dia',
          'Hospedar uma página que precisa ficar com o mesmo estado local entre todas as chamadas'
        ], 'Tarefas curtas, acionadas por evento e com demanda irregular são o uso típico. Estado local, execução longa e processos contínuos combinam melhor com outros modelos.'),
        mcq('q7', 'Na simulação, o evento mensagem_nova não tinha função cadastrada. O que aconteceu?', 'a', [
          'Nada foi executado e, por isso, nada foi cobrado por esse evento sem função',
          'A função de foto foi executada no lugar e cobrada normalmente',
          'O programa parou com erro e as execuções anteriores foram canceladas',
          'O evento foi cobrado como execução, porém sem produzir resultado útil'
        ], 'O get devolveu None, o programa imprimiu o aviso e seguiu com continue, sem rodar função nem contar execução. Por isso o custo ficou em duas execuções.'),
        fill('q8', 'Complete: a simulação contou 2 execuções a U$ 0,002 fictício cada; o custo foi U$ ___.', `custo = 2 * 0.002  # resultado: ___ (U$ fictício)`, ['0.004', '0,004'], 'Duas execuções vezes 0,002 resultam em 0,004, exatamente a saída que o código mostrou.')
      ]
    },
    {
      id: 'mnb-17-outros-as-a-service',
      title: 'Outros "as a service": CaaS, BaaS, DaaS, DBaaS e XaaS',
      goal: 'Entender, em linguagem simples, o que significa cada sigla da família "as a service" e como classificar um serviço pelo que o provedor entrega pronto.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'A família "as a service"',
            'Além de IaaS, PaaS e SaaS, aparecem muitas outras siglas terminadas em "aaS" (as a Service, como serviço). Elas seguem a mesma ideia: em vez de montar e manter algo por conta própria, você usa um serviço pronto, pago por assinatura ou por uso. Para entender qualquer sigla nova, faça uma pergunta: o que o provedor entrega já funcionando, e o que continua comigo?'
          ),
          sl(
            'CaaS e BaaS',
            'CaaS (Container as a Service): o provedor oferece um serviço para executar CONTÊINERES (pacotes que levam o programa e tudo de que ele precisa, visto na lição sobre contêineres; veja o curso de Containers para detalhes). Você entrega o contêiner e o provedor cuida de colocá-lo para rodar. BaaS (Backend as a Service): o provedor entrega prontas as partes escondidas de um aplicativo, como login de usuários, banco de dados e armazenamento de arquivos, para quem constrói um app e não quer montar tudo isso do zero.'
          ),
          sl(
            'DaaS e DBaaS',
            'DaaS tem duas leituras e vale conferir o contexto. Desktop as a Service: sua área de trabalho (o computador com seus programas) roda em um servidor do provedor e você a acessa por qualquer dispositivo. Data as a Service: o provedor entrega conjuntos de dados prontos para consulta. DBaaS (Database as a Service): o provedor oferece um banco de dados já instalado e administrado, e você só usa. Erro comum: confundir DaaS com DBaaS; um é, na leitura mais comum, a área de trabalho, o outro é o banco de dados.'
          ),
          sl(
            'XaaS: o guarda-chuva',
            'XaaS (Anything as a Service, qualquer coisa como serviço) é o nome do guarda-chuva que reúne todas essas variações: o X pode ser infraestrutura, plataforma, software, função, contêiner, banco de dados, segurança, e assim por diante. Não é um serviço específico que se contrata; é a ideia geral de oferecer uma capacidade pronta como serviço. Por isso, quando alguém diz que contratou XaaS, pergunte qual é o X.'
          ),
          sl(
            'Como classificar um serviço',
            'Use a pilha de responsabilidades vista antes: quanto mais o provedor entrega pronto, menos você administra. IaaS entrega a máquina; CaaS, o ambiente para o contêiner; PaaS, a plataforma para o código; FaaS, só a função; DBaaS, o banco pronto; BaaS, os recursos de backend; SaaS, o programa completo. Exemplo: uma loja precisa de um banco de dados e não quer instalar nem atualizar nada. A resposta é DBaaS, não IaaS (onde ela instalaria o banco) e não SaaS (que já seria a loja pronta).'
          ),
          sl(
            'Segurança continua sendo compartilhada',
            'Em todas essas siglas existe responsabilidade compartilhada: o provedor protege a parte que entrega, e você protege o que fica do seu lado. Em um DBaaS ou BaaS, por exemplo, quem define quem pode consultar os dados e quais dados pessoais são guardados é o cliente. Um banco gerenciado aberto à internet por engano é falha de configuração do cliente, não do provedor. Ao contratar, leia os termos: onde os dados ficam, como se pede a exportação e como se apaga tudo ao encerrar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa a sigla CaaS neste contexto?', 'b', [
          'Cloud as a Service: nome geral que substitui IaaS, PaaS e SaaS em um só serviço',
          'Container as a Service: serviço para executar e organizar contêineres',
          'Computer as a Service: aluguel de um notebook físico entregue na casa do usuário',
          'Code as a Service: serviço que escreve o código do aplicativo para o cliente'
        ], 'CaaS oferece a execução de contêineres como serviço. As outras leituras não correspondem à sigla.'),
        mcq('q2', 'Uma startup quer um aplicativo com login de usuários, banco de dados e armazenamento prontos, sem construir esses recursos. Qual tipo de serviço atende melhor?', 'a', [
          'BaaS, que entrega prontos os recursos de backend do aplicativo',
          'DaaS no sentido de área de trabalho, que roda o computador do desenvolvedor na nuvem',
          'FaaS, que cobra pelo tempo que a tela do aplicativo fica aberta no aparelho',
          'IaaS, que já traz login e banco de dados instalados e configurados'
        ], 'BaaS entrega login, banco e arquivos como serviço. IaaS entrega só máquina, FaaS executa funções e DaaS (área de trabalho) não é um backend de aplicativo.'),
        mcq('q3', 'Uma equipe precisa de um banco de dados que alguém atualize e faça backup por ela. Qual sigla descreve isso?', 'c', [
          'XaaS, que é um serviço específico para guardar bancos de dados',
          'DaaS no sentido de desktop, que guarda os dados em um computador virtual',
          'DBaaS, em que o provedor administra o banco e o cliente apenas o usa',
          'CaaS, que é o banco de dados empacotado dentro de um contêiner qualquer'
        ], 'DBaaS é o banco como serviço. XaaS é apenas o guarda-chuva geral; DaaS (desktop) é área de trabalho; CaaS é execução de contêineres.'),
        fill('q4', 'Complete: a sigla que funciona como guarda-chuva para qualquer capacidade entregue como serviço é ___aaS.', `sigla = "___aaS"  # Anything as a Service`, ['x'], 'XaaS significa Anything as a Service, o conjunto de todas as variações.'),
        mcq('q5', 'Um colega diz que contratou XaaS. Qual é a melhor reação?', 'd', [
          'Concluir que ele contratou um banco de dados, já que o X lembra dados',
          'Entender que é o mesmo que SaaS, pois ambos terminam em as a Service',
          'Presumir que é um serviço de contêineres, pois o X vem de execução',
          'Perguntar qual é o X, pois XaaS é a ideia geral e não um serviço'
        ], 'XaaS é o guarda-chuva; é preciso saber qual capacidade é entregue como serviço. Não é sinônimo de SaaS, banco ou contêiner.'),
        mcq('q6', 'O que diferencia DaaS (Desktop as a Service) de DBaaS?', 'c', [
          'DaaS entrega um banco de dados; DBaaS entrega uma área de trabalho virtual',
          'São nomes diferentes para o mesmo serviço, escolhidos pelo provedor',
          'DaaS é a área de trabalho virtual; DBaaS é o banco de dados gerenciado',
          'DaaS é gratuito e DBaaS é pago, mas ambos entregam o mesmo recurso'
        ], 'Na leitura de desktop, DaaS é a área de trabalho na nuvem e DBaaS é o banco de dados gerenciado. Não são sinônimos nem se distinguem por preço.'),
        mcq('q7', 'Uma empresa usa um banco gerenciado (DBaaS) e o deixou acessível a qualquer pessoa na internet. De quem é essa falha?', 'b', [
          'Do provedor, pois o banco é dele e ele deve impedir qualquer configuração aberta',
          'Do cliente, pois configurar o acesso aos dados continua sendo dele',
          'De ninguém, pois bancos gerenciados não permitem erros de configuração',
          'Do navegador do usuário, que não deveria ter conseguido consultar o banco'
        ], 'Pela responsabilidade compartilhada, o provedor administra o banco, mas quem configura acessos e dados é o cliente. Configuração errada é causa comum de exposição.'),
        fill('q8', 'Complete: em um serviço como BaaS, a empresa que contrata continua responsável por seus dados e por quem tem ___ a eles.', `quem tem ___ aos dados (consulta, leitura, alteração)`, ['acesso', 'acessos'], 'Acesso é o que fica do lado do cliente: definir quem entra e o que cada pessoa pode fazer com os dados.')
      ]
    },
    {
      id: 'mnb-18-nuvem-publica-e-privada',
      title: 'Nuvem pública e nuvem privada',
      goal: 'Entender os dois modelos de implantação mais conhecidos, as diferenças de controle e custo e por que privada não significa automaticamente mais segura.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Modelos de implantação',
            'Até aqui falamos de COMO o serviço é entregue (IaaS, PaaS, SaaS). Agora falamos de ONDE e PARA QUEM a nuvem existe: são os modelos de implantação, que o NIST (referência conceitual de computação em nuvem) descreve em quatro: pública, privada, comunitária e híbrida. Nesta lição, pública e privada; na próxima, híbrida e comunitária.'
          ),
          sl(
            'Nuvem pública',
            'Nuvem pública é a infraestrutura pertencente a um provedor, que atende muitos clientes ao mesmo tempo: qualquer empresa ou pessoa pode contratar. Os clientes dividem os mesmos equipamentos físicos, mas cada um recebe seus recursos isolados dos outros (multi-inquilino: vários clientes, ou inquilinos, no mesmo prédio, cada um com a sua chave). Vantagens: começar rápido, pagar pelo uso, crescer sob demanda sem comprar equipamento. Cuidado: você depende do provedor e precisa configurar bem o isolamento e o acesso do seu lado.'
          ),
          sl(
            'Nuvem privada',
            'Nuvem privada é uma infraestrutura em nuvem usada por uma única organização. Pode ficar no datacenter da própria empresa ou ser hospedada e operada por um terceiro, mas é dedicada a um só cliente. Continua sendo nuvem se tiver as características essenciais (autoatendimento, acesso pela rede, recursos compartilhados entre áreas da organização, elasticidade e medição de uso); um simples servidor antigo com um nome novo não é nuvem privada. Vantagens: mais controle sobre localização, equipamentos e regras. Custos: investimento inicial, equipe própria e capacidade limitada pelo que foi comprado.'
          ),
          sl(
            'Comparando',
            'Controle: a privada dá mais; a pública dá menos sobre o hardware. Custo inicial: na pública é baixo; na privada exige comprar ou reservar equipamento. Velocidade para crescer: a pública costuma ser muito mais rápida; na privada, crescer pode exigir comprar mais máquinas. Manutenção: na pública o provedor cuida do hardware; na privada, a organização ou o terceiro contratado. Nenhum dos dois é melhor em tudo; a escolha depende de requisitos, regras e orçamento.'
          ),
          sl(
            'Quando cada uma costuma aparecer',
            'Pública: sites com tráfego irregular, projetos novos, testes, aplicativos que precisam crescer depressa. Privada: organizações com regras rígidas sobre onde ficam os dados, necessidade de controle total do ambiente ou grande volume estável que justifica o investimento. Exemplo: uma loja online em lançamento sobe tudo em nuvem pública em um dia. Um órgão que precisa manter dados sensíveis em local e regras definidos pode optar por privada. Veja que o critério é o requisito, não a moda.'
          ),
          sl(
            'Mito: privada é sempre mais segura',
            'Muita gente acredita que nuvem privada é automaticamente mais segura. Não é bem assim: segurança vem de configuração, atualização, controle de acesso, monitoramento e equipe preparada. Uma nuvem pública bem configurada pode ser mais segura que uma privada mal mantida, e o contrário também vale. Em nuvem pública, a responsabilidade é compartilhada com o provedor; em privada, a organização assume mais camadas. O que muda é QUEM cuida do quê, não a garantia de segurança.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual é a característica principal de uma nuvem pública?', 'a', [
          'Um provedor atende muitos clientes, cada um com recursos isolados dos demais',
          'Os equipamentos ficam dentro da empresa e atendem somente uma organização',
          'Os dados dos clientes ficam misturados em um mesmo espaço, sem isolamento entre eles',
          'Só pode ser contratada por órgãos públicos, já que o nome indica uso governamental'
        ], 'Na nuvem pública vários clientes usam a infraestrutura de um provedor com isolamento entre eles. Dedicada a uma só organização é a privada; público no nome significa aberta à contratação, não restrita ao governo.'),
        mcq('q2', 'Uma organização usa uma infraestrutura em nuvem exclusiva dela, operada por um terceiro. Que modelo é esse?', 'd', [
          'Nuvem pública, pois um terceiro opera os equipamentos',
          'Nuvem comunitária, pois há mais de uma pessoa trabalhando no ambiente',
          'Multicloud, pois há dois responsáveis: a organização e o terceiro',
          'Nuvem privada, pois o ambiente é dedicado a uma só organização'
        ], 'Privada é definida por ser dedicada a um só cliente, mesmo quando um terceiro a hospeda. O fato de haver um operador externo não a torna pública, e multicloud trata de vários provedores.'),
        mcq('q3', 'Uma loja online vai ser lançada, com tráfego muito difícil de prever e sem verba para comprar equipamentos. Qual modelo costuma atender melhor?', 'c', [
          'Nuvem privada própria, por exigir compra imediata de equipamentos para qualquer volume',
          'Nenhuma nuvem, pois só servidores comprados evitam picos de acesso',
          'Nuvem pública, por permitir começar rápido e pagar conforme o uso',
          'Nuvem comunitária, pois a loja precisa de outros comerciantes no mesmo ambiente'
        ], 'A pública não exige investimento inicial e cresce sob demanda. A privada própria demandaria compra de hardware antes de saber a demanda; sem nuvem não evita picos e a comunitária não é critério aqui.'),
        fill('q4', 'Complete: o modelo em que a infraestrutura em nuvem é dedicada a uma única organização é a nuvem ___.', `modelo = "nuvem ___"  # usada por uma só organização`, ['privada'], 'A nuvem privada é dedicada a uma organização, esteja no datacenter dela ou hospedada por terceiro.'),
        mcq('q5', 'Sobre isolamento na nuvem pública, qual afirmação está correta?', 'b', [
          'Cada cliente recebe um prédio inteiro só para ele, sem divisão de hardware',
          'Clientes dividem equipamentos, mas cada um tem recursos isolados dos demais',
          'O isolamento é desnecessário porque ninguém tem interesse nos dados dos vizinhos',
          'O provedor lê os dados dos clientes para fazer o isolamento funcionar'
        ], 'Multi-inquilino significa dividir infraestrutura mantendo recursos separados. Hardware exclusivo é característica de ambientes dedicados; isolamento é necessário e não depende de o provedor ler os dados.'),
        mcq('q6', 'Um diretor afirma: "vamos de nuvem privada porque ela é automaticamente segura". Qual é a melhor resposta?', 'd', [
          'Está correto: nuvem privada elimina falhas de configuração por não ter conexão externa',
          'Está correto: o provedor assume toda a segurança em ambiente privado',
          'Está errado: nuvem privada é menos segura que a pública por ter menos recursos',
          'Segurança vem de configuração e operação bem feitas, em qualquer modelo'
        ], 'O modelo de implantação muda quem cuida de cada parte, não garante segurança. Privada não elimina erro de configuração, e a organização assume mais camadas em vez de menos; também não é inferior por definição.'),
        mcq('q7', 'Qual é uma desvantagem típica de montar uma nuvem privada própria, comparada à pública?', 'a', [
          'Investimento inicial em equipamentos e equipe, com capacidade limitada',
          'Impossibilidade de controlar onde os dados ficam armazenados fisicamente',
          'Obrigação de dividir os mesmos equipamentos com empresas desconhecidas',
          'Cobrança obrigatória por cada requisição feita pelos usuários da empresa'
        ], 'A privada exige comprar e manter equipamentos e a capacidade é finita. Controle de localização é vantagem dela, não divide hardware com terceiros e não tem cobrança por requisição obrigatória.'),
        fill('q8', 'Complete: os quatro modelos de implantação descritos pelo NIST são pública, privada, comunitária e ___.', `modelos = ["pública", "privada", "comunitária", "___"]`, ['híbrida', 'hibrida'], 'O quarto modelo é a nuvem híbrida, tema da próxima lição.')
      ]
    },
    {
      id: 'mnb-19-nuvem-hibrida-e-comunitaria',
      title: 'Nuvem híbrida e nuvem comunitária',
      goal: 'Entender a combinação de ambientes na nuvem híbrida, o compartilhamento da comunitária e os desafios de integrar tudo com segurança.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Os dois modelos que faltam',
            'Já vimos a nuvem pública e a privada. Os outros dois modelos de implantação do NIST são a híbrida e a comunitária. Nesta lição você aprende o que são, quando aparecem e qual cuidado cada uma pede.'
          ),
          sl(
            'Nuvem híbrida',
            'Nuvem híbrida é a combinação de dois ou mais ambientes diferentes (por exemplo, uma nuvem privada ou os servidores da própria empresa mais uma nuvem pública) que continuam separados, mas ligados por tecnologia que permite mover dados e aplicações entre eles. Exemplo: o sistema com os dados mais sensíveis dos clientes fica no ambiente da empresa, e o site de divulgação, que recebe muitos acessos, roda na nuvem pública. Cada parte fica onde faz mais sentido.'
          ),
          sl(
            'Estourar para a nuvem',
            'Um uso clássico da híbrida é absorver picos. A empresa mantém um ambiente próprio dimensionado para o dia a dia; quando a demanda passa do limite (uma campanha, o fim do ano), o excesso é enviado temporariamente para a nuvem pública, e depois volta ao normal. Isso evita comprar equipamentos para um pico que dura poucos dias. Esse padrão é chamado de cloud bursting (estouro para a nuvem). Ele exige que a aplicação consiga rodar nos dois ambientes.'
          ),
          sl(
            'Atenção: dois ambientes não são híbrida',
            'Ter um sistema em nuvem pública e outro, sem relação, no escritório não é nuvem híbrida: híbrida exige integração (conexão segura, identidade comum, possibilidade de mover cargas). Também traz desafios: ligar as redes com segurança, manter uma só política de acesso, acompanhar custos nos dois lados e treinar a equipe nas duas formas de trabalhar. Cada conexão a mais é um ponto a proteger; dados trafegando entre ambientes devem ser criptografados (transformados em algo ilegível para quem não tem a chave).'
          ),
          sl(
            'Nuvem comunitária',
            'Nuvem comunitária é uma infraestrutura compartilhada por várias organizações que têm preocupações em comum, como as mesmas regras, requisitos de segurança ou objetivos. Exemplo: vários hospitais de uma região usando um ambiente comum, preparado para as regras da área de saúde; ou órgãos públicos com exigências semelhantes. Ela pode ser operada por uma das organizações, por um grupo ou por um terceiro. É menos comum que os outros três modelos, mas ajuda a dividir custos de um ambiente especializado.'
          ),
          sl(
            'Resumo dos quatro modelos',
            'Pública: provedor atende muitos clientes. Privada: uma só organização. Comunitária: um grupo de organizações com requisitos parecidos. Híbrida: combinação integrada de ambientes distintos. Dica para identificar: pergunte quem pode usar (todos, um, um grupo) e se há mais de um ambiente integrado. Lembre-se também de que, em qualquer modelo, quem trata dados pessoais precisa observar a LGPD (visão geral, sem substituir orientação jurídica) e a responsabilidade compartilhada continua valendo.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que caracteriza uma nuvem híbrida?', 'b', [
          'O uso de dois provedores públicos sem nenhuma conexão entre os ambientes',
          'A combinação integrada de ambientes distintos, como privado e público',
          'Um ambiente em nuvem que só aceita acesso de dispositivos móveis',
          'Uma nuvem pública com preço fixo mensal em vez de cobrança por uso'
        ], 'Híbrida combina e integra ambientes diferentes. Dois ambientes sem ligação não formam híbrida; o tipo de dispositivo e o formato de preço não definem o modelo de implantação.'),
        mcq('q2', 'Uma empresa mantém os dados sensíveis dos clientes no ambiente próprio e roda o site público na nuvem pública, com conexão segura entre eles. Que modelo é esse?', 'a', [
          'Nuvem híbrida',
          'Nuvem comunitária',
          'Nuvem pública pura',
          'Nuvem privada pura'
        ], 'Há mais de um ambiente distinto, integrados, cada um onde faz mais sentido: é híbrida. Não é só pública nem só privada, e comunitária seria compartilhada por organizações com requisitos em comum.'),
        mcq('q3', 'Em que consiste o cloud bursting?', 'c', [
          'Desligar todo o ambiente próprio quando chega uma campanha de vendas',
          'Copiar os dados para a nuvem pública e apagar os originais da empresa a cada noite',
          'Mandar o excesso do ambiente próprio para a nuvem pública nos picos',
          'Dividir uma máquina física em várias máquinas virtuais menores'
        ], 'Cloud bursting é usar a nuvem pública como válvula de escape em picos, mantendo o ambiente próprio no dia a dia. Dividir máquinas é virtualização e as outras opções não descrevem o padrão.'),
        fill('q4', 'Complete: a nuvem compartilhada por organizações com requisitos em comum, como hospitais de uma região, é a nuvem ___.', `modelo = "nuvem ___"  # grupo de organizações com preocupações em comum`, ['comunitária', 'comunitaria'], 'A nuvem comunitária é compartilhada por um grupo de organizações com preocupações semelhantes.'),
        mcq('q5', 'Uma empresa tem um sistema na nuvem pública e outro no escritório, sem conexão nem identidade comum. Ela pode dizer que tem nuvem híbrida?', 'd', [
          'Sim, pois dois locais diferentes já bastam para o modelo',
          'Sim, desde que os dois sistemas sejam da mesma marca de software',
          'Não, pois híbrida só existe quando os dois ambientes são nuvens públicas',
          'Não: híbrida exige integração, e aqui os ambientes são independentes'
        ], 'O que define a híbrida é a integração. Apenas existir em dois lugares não basta, a marca do software é irrelevante e a híbrida normalmente combina público com privado ou local.'),
        mcq('q6', 'Qual é um desafio típico da nuvem híbrida?', 'd', [
          'Impossibilidade de criptografar dados que passam de um ambiente para o outro',
          'Obrigação de comprar equipamentos novos a cada acesso do usuário',
          'Perda automática da propriedade dos dados ao usar a parte pública',
          'Manter segurança, identidade e controle de custos coerentes em dois ambientes ligados'
        ], 'Dois ambientes exigem política de acesso, proteção e acompanhamento de custos unificados. Dá para criptografar o tráfego, não há compra por acesso e os dados continuam sendo do cliente.'),
        mcq('q7', 'Qual cenário combina melhor com nuvem comunitária?', 'a', [
          'Hospitais de uma região com as mesmas regras, em ambiente comum',
          'Uma pessoa guardando fotos de família em um serviço de armazenamento',
          'Uma empresa que opera um único datacenter só para si',
          'Uma loja que usa a nuvem pública no período de promoções e não tem sistema próprio'
        ], 'A comunitária atende um grupo de organizações com requisitos semelhantes. Uso pessoal, um datacenter exclusivo e picos pontuais são outros modelos.'),
        fill('q8', 'Complete: para os dados que passam entre o ambiente próprio e a nuvem pública não ficarem legíveis para terceiros, usa-se a ___.', `protecao_em_transito = "___"  # transforma os dados em algo ilegível sem a chave`, ['criptografia', 'cifragem'], 'A criptografia em trânsito protege os dados enquanto viajam entre os ambientes.')
      ]
    },
    {
      id: 'mnb-20-multicloud-visao-inicial',
      title: 'Multicloud: visão inicial',
      goal: 'Entender o que é usar mais de um provedor de nuvem, os motivos, os custos de complexidade e a diferença entre multicloud e híbrida.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é multicloud',
            'Multicloud (várias nuvens) é usar serviços de DOIS OU MAIS provedores de nuvem pública ao mesmo tempo, por exemplo a loja online rodando em um provedor e o armazenamento de cópias de segurança em outro. Perceba a diferença para a híbrida: híbrida combina tipos de ambientes (local ou privado com público) integrados; multicloud combina provedores públicos. Uma empresa pode ser as duas coisas ao mesmo tempo.'
          ),
          sl(
            'Por que alguém faz isso',
            'Motivos comuns: reduzir a dependência de um único fornecedor (o lock-in, ficar preso a um provedor porque mudar custaria muito); escolher o serviço mais adequado para cada tarefa; aumentar a resiliência, para que a falha de um provedor não derrube tudo; atender exigências de clientes ou de regras sobre onde os dados ficam; e herança de empresas compradas que já usavam outro provedor. Não existe motivo universal: cada empresa avalia o seu.'
          ),
          sl(
            'O custo escondido da complexidade',
            'Usar vários provedores tem preço. Cada um tem painel, termos, nomes de serviços, cobrança e formas de configurar segurança diferentes; a equipe precisa conhecer todos. Mover dados entre provedores pode ser cobrado como transferência. Políticas de identidade e acesso ficam duplicadas e o risco de erro de configuração aumenta. Por isso, multicloud é uma decisão consciente, não um objetivo em si: quem a adota sem necessidade só multiplica o trabalho.'
          ),
          sl(
            'Multicloud não elimina o lock-in sozinho',
            'Mito comum: "usando vários provedores, nunca ficarei preso". Se a aplicação usar recursos exclusivos de cada provedor, ela fica presa a cada um deles. Para reduzir a dependência, ajuda usar tecnologias abertas e padrões comuns, como contêineres (veja o curso de Containers) e bancos de dados de uso amplo, e manter cópias e formas de exportar os dados. Reduzir lock-in é uma questão de projeto e custa esforço; não é só contratar um segundo fornecedor.'
          ),
          sl(
            'Segurança e privacidade em várias nuvens',
            'A responsabilidade compartilhada vale em cada provedor, e cada um pode ter nomes e padrões diferentes para a mesma ideia. Recomenda-se uma política de identidade e acesso (privilégio mínimo e MFA) consistente, revisão regular de configurações e registro de eventos sem dados pessoais. Além disso, onde os dados ficam em cada provedor importa para a LGPD (transferência internacional de dados é um tema de visão geral; consulte orientação jurídica).'
          ),
          sl(
            'Exemplo de decisão',
            'Uma empresa de entregas tem seu sistema em um provedor. Um cliente grande exige que cópias dos dados dele fiquem em outro provedor. A empresa passa a guardar essas cópias lá: já é multicloud, com um motivo claro e escopo pequeno. Contraste: outra empresa decide espalhar cada serviço por um provedor diferente só por precaução, sem equipe preparada. O custo de operar tudo cresce e a chance de uma configuração aberta por engano também.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é multicloud?', 'c', [
          'Combinar um ambiente local com uma única nuvem pública, de forma integrada',
          'Executar várias máquinas virtuais dentro de um mesmo servidor físico',
          'Usar serviços de dois ou mais provedores de nuvem pública ao mesmo tempo',
          'Contratar vários planos de preço diferentes do mesmo provedor'
        ], 'Multicloud trata de vários provedores. Local mais nuvem pública integrados é híbrida; várias VMs em um servidor é virtualização; planos do mesmo provedor continuam em um só fornecedor.'),
        mcq('q2', 'Qual é um motivo legítimo para adotar multicloud?', 'b', [
          'Eliminar a necessidade de configurar acesso e segurança em cada provedor',
          'Reduzir a dependência de um único fornecedor e ter alternativas',
          'Fazer a conta ficar automaticamente mais barata por usar vários fornecedores',
          'Deixar de precisar de uma equipe que entenda de nuvem'
        ], 'Dependência de um fornecedor e exigências de clientes são motivos reais. A segurança continua sendo necessária em cada provedor, o custo costuma subir com a complexidade e a equipe precisa conhecer todos.'),
        mcq('q3', 'Uma empresa usa um serviço exclusivo de cada um de dois provedores diferentes. Isso resolve o problema de lock-in?', 'a', [
          'Não, pois a aplicação continua presa aos recursos exclusivos de cada provedor',
          'Sim, pois ter dois fornecedores torna a troca simples',
          'Sim, pois recursos exclusivos de provedores diferentes se anulam entre si',
          'Não, pois lock-in só ocorre quando se usa um único provedor'
        ], 'Lock-in depende de quão exclusivos são os recursos usados, não só do número de fornecedores. Dependência de dois serviços exclusivos é dependência dupla.'),
        fill('q4', 'Complete: ficar preso a um provedor porque mudar custaria muito é chamado de lock-___.', `termo = "lock-___"  # dependência de um fornecedor`, ['in'], 'Lock-in é a dependência de um fornecedor causada pelo alto custo de trocar.'),
        mcq('q5', 'Qual é a diferença básica entre multicloud e nuvem híbrida?', 'c', [
          'Multicloud usa só nuvem privada; híbrida usa só nuvem pública',
          'Multicloud é gratuita e híbrida é paga, mas ambas combinam provedores',
          'Multicloud combina provedores; híbrida combina tipos de ambiente',
          'Não há diferença: os dois nomes descrevem exatamente a mesma arquitetura'
        ], 'Multicloud trata de provedores diferentes; híbrida de ambientes diferentes e integrados. Podem coexistir, mas não são sinônimos nem se separam por preço.'),
        mcq('q6', 'Qual custo costuma crescer ao adotar multicloud?', 'd', [
          'O número de leis que passam a ser aplicadas automaticamente pelo uso de mais de um fornecedor',
          'O espaço físico dentro do escritório da empresa para guardar os servidores extras',
          'O tempo de resposta de todas as aplicações, que ficará obrigatoriamente maior',
          'A complexidade de operar, com painéis, políticas e cobranças diferentes por provedor'
        ], 'Cada provedor traz suas próprias formas de configurar e cobrar, e isso aumenta o trabalho e o risco de erros. Espaço no escritório e lentidão obrigatória não são consequências inevitáveis.'),
        mcq('q7', 'Qual medida ajuda a reduzir a dependência de um provedor ao projetar uma aplicação?', 'b', [
          'Escolher os recursos mais exclusivos de cada provedor, pois eles costumam ser os mais completos',
          'Usar padrões e tecnologias abertas e manter formas de exportar os dados do provedor',
          'Reutilizar a mesma senha de administrador nos provedores para facilitar a troca',
          'Contratar um segundo provedor e deixá-lo parado, só para constar no contrato'
        ], 'Padrões abertos e exportação de dados reduzem o custo de sair. Recursos exclusivos aumentam a dependência, repetir senhas é falha de segurança e contratar sem usar não protege.'),
        fill('q8', 'Complete: a política de acesso em cada provedor deve seguir o privilégio ___, dando só o necessário a cada pessoa.', `principio = "privilégio ___"`, ['mínimo', 'minimo'], 'Privilégio mínimo vale em qualquer provedor e é ainda mais importante quando há vários ambientes.')
      ]
    },
    {
      id: 'mnb-44-quem-e-quem-no-ecossistema-de-nuvem',
      title: 'Quem é quem no ecossistema de nuvem',
      goal: 'Distinguir provedor, cliente, usuário final, revendedor e parceiro, integrador, e o mercado de aplicativos, e entender em visão geral como contratos dividem os papéis.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Muitos papéis, não só dois',
            'Até aqui falamos de provedor e cliente. Na prática, ao redor de um serviço de nuvem há vários papéis, e saber quem é quem evita confusão sobre quem faz o quê, quem paga e quem responde por problemas. Nesta lição: provedor, cliente, usuário final, revendedor e parceiro, integrador (consultoria) e mercado de aplicativos (marketplace). Uma mesma organização pode ter mais de um papel, e os nomes variam entre empresas; o importante é a função.'
          ),
          sl(
            'Provedor e cliente',
            'O PROVEDOR é a organização que oferece os serviços de nuvem: opera os datacenters e vende o acesso. O CLIENTE é quem CONTRATA o serviço: uma empresa, uma escola, um órgão público ou uma pessoa. O vínculo entre os dois é um CONTRATO ou aceite de termos de serviço, que descreve o que está incluído, preço, nível de disponibilidade (SLA), uso aceitável e como os dados são tratados. Exemplo: uma clínica fictícia contrata um sistema de agendamento em nuvem; a clínica é a cliente e a empresa do sistema é a provedora desse serviço.'
          ),
          sl(
            'Usuário final: quem usa não é sempre quem contrata',
            'O USUÁRIO FINAL é a pessoa que usa o serviço no dia a dia. Pode ser a mesma que contratou, mas muitas vezes é diferente. Exemplo: uma escola (cliente) contrata uma plataforma de aulas online; alunos e professores (usuários finais) só entram e usam. O usuário final geralmente não negocia contrato, mas é quem tem os dados em jogo. Isso importa para privacidade: em visão geral, a LGPD chama de controlador quem decide para que os dados serão usados (aqui, a escola, em geral) e de operador quem os trata em nome do controlador (o provedor, em geral); os titulares são os alunos e professores. Isso é uma visão geral e não substitui orientação jurídica.'
          ),
          sl(
            'Revendedor e parceiro',
            'Um REVENDEDOR (ou parceiro comercial) compra serviços de nuvem e os revende ao cliente, muitas vezes com suporte em português, faturamento local e um pacote de serviços próprio. Vantagens: atendimento próximo e cobrança simplificada. Cuidado: há uma camada a mais no meio. Leia o contrato para saber a quem recorrer em caso de problema (revendedor ou provedor), quem vê os seus dados e como fica o suporte. Um PARCEIRO tecnológico, por sua vez, é uma empresa que se une ao provedor para oferecer soluções, e pode ser treinada ou reconhecida por ele conforme regras do programa de parcerias.'
          ),
          sl(
            'Integrador e consultoria',
            'O INTEGRADOR (ou consultoria de nuvem) é uma empresa contratada pelo cliente para PLANEJAR, CONFIGURAR, MIGRAR e às vezes OPERAR o ambiente: ele conecta o serviço de nuvem aos sistemas que o cliente já tem. Exemplo: uma empresa fictícia contrata um integrador para migrar seu sistema de estoque para a nuvem. Ponto de atenção: contratar um integrador divide o trabalho, mas NÃO apaga as responsabilidades do cliente, que continua responsável por decidir quem acessa os dados, quais dados são colocados na nuvem e pelo cumprimento da lei. Defina no contrato o que o integrador faz, quanto tempo de suporte dá e quem guarda as chaves e senhas administrativas.'
          ),
          sl(
            'Mercado de aplicativos (marketplace)',
            'MARKETPLACE é uma loja dentro do ambiente do provedor, onde fornecedores independentes oferecem programas e serviços prontos que o cliente pode ativar com poucos cliques, muitas vezes cobrados na mesma conta de nuvem. Vantagem: rapidez e cobrança unificada. Cuidados: o produto vem de um TERCEIRO, não do provedor, então avalie o fornecedor, leia os termos dele, confira quais permissões e quais dados o aplicativo vai acessar e aplique o privilégio mínimo. Exemplo fictício: ativar uma ferramenta de relatórios do marketplace só depois de checar se ela precisa mesmo acessar a lista de clientes.'
          ),
          sl(
            'Resumo e erros comuns',
            'Quadro: provedor oferece; cliente contrata; usuário final usa; revendedor e parceiro intermediam e dão suporte; integrador implanta e conecta; marketplace é a vitrine de terceiros. Erros comuns: achar que cliente e usuário final são sempre a mesma pessoa; supor que, ao contratar integrador ou revendedor, a responsabilidade pelos dados passa inteiramente para ele; instalar aplicativo de marketplace sem ler permissões; esquecer que o contrato (SLA, tratamento de dados, apagamento) vale entre quem o assinou. Pergunte sempre: quem é o meu contratado direto, e o que está escrito no contrato sobre dados, suporte e responsabilidades?'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma escola contrata uma plataforma de aulas online. Alunos e professores entram para estudar. Quem é o cliente e quem são os usuários finais?', 'a', [
          'A escola é a cliente, e alunos e professores são os usuários finais, que usam no dia a dia',
          'Os alunos são os clientes, e a escola é a usuária final, pois ela usa a plataforma para ensinar',
          'A escola é a provedora da plataforma, e os alunos e professores são os clientes',
          'Não há usuário final, porque quem usa o serviço também é quem o contratou'
        ], 'Cliente é quem contrata (a escola) e usuários finais são quem usa no dia a dia. A escola não é provedora, e usar o serviço não implica ter contratado.'),
        mcq('q2', 'Uma empresa contrata outra para planejar, configurar e migrar seu sistema de estoque para a nuvem. Qual é o papel da empresa contratada?', 'c', [
          'Usuário final do sistema de estoque',
          'Provedor dos datacenters usados',
          'Integrador (consultoria)',
          'Marketplace de aplicativos de terceiros'
        ], 'O integrador planeja e implanta o ambiente do cliente. Usuário final é quem usa, provedor opera os datacenters, e marketplace é uma loja de aplicativos.'),
        mcq('q3', 'O que é um marketplace de nuvem?', 'b', [
          'Um contrato que garante disponibilidade mínima do serviço',
          'Uma loja no ambiente do provedor em que fornecedores independentes oferecem programas e serviços prontos',
          'Um datacenter reservado para guardar os arquivos de lojas e comércios online',
          'Uma empresa que compra serviços de nuvem e os revende ao cliente final'
        ], 'Marketplace é a vitrine de terceiros dentro do provedor. O contrato de disponibilidade é o SLA, o datacenter é outra coisa, e revender serviços é o papel do revendedor.'),
        fill('q4', 'Complete com a palavra: a organização que opera os datacenters e oferece os serviços de nuvem é o ___.', 'Quem oferece o serviço de nuvem = ___', ['provedor'], 'O provedor opera a infraestrutura e vende o acesso; o cliente é quem contrata.'),
        mcq('q5', 'Uma empresa compra nuvem por meio de um revendedor. Qual cuidado é importante antes de assinar?', 'd', [
          'Escolher o revendedor mais barato, pois o contrato não muda o que ele pode fazer com os dados',
          'Recusar qualquer revendedor, já que ele se torna dono dos dados do cliente',
          'Apagar os dados no provedor, pois o revendedor precisa recebê-los antes de começar',
          'Ler o contrato para saber a quem recorrer em caso de problema e como ficam suporte e dados'
        ], 'O revendedor adiciona uma camada, então o contrato define suporte, responsabilidade e acesso aos dados. Preço sozinho não basta, o revendedor não vira dono dos dados e apagá-los não faz sentido.'),
        mcq('q6', 'Uma empresa contratou um integrador para configurar tudo na nuvem. Depois disso, quem continua com responsabilidades sobre os dados e o acesso?', 'a', [
          'A empresa cliente, que ainda decide quem acessa, quais dados coloca e como cumprir a lei',
          'Apenas o integrador, porque ele fez a configuração e assume as decisões futuras',
          'O provedor, porque ele responde pelos dados que ficam em seus datacenters',
          'Ninguém, já que a configuração feita por profissional elimina qualquer risco restante'
        ], 'O contrato divide tarefas, mas o cliente continua responsável por decidir sobre dados e acessos. Integrador e provedor têm obrigações contratuais, mas não herdam tudo, e a configuração não zera o risco.'),
        mcq('q7', 'Ao ativar um aplicativo do marketplace, qual atitude é mais adequada?', 'd', [
          'Aceitar as permissões sugeridas, pois o aplicativo foi aprovado automaticamente pelo provedor',
          'Dar a ele acesso total ao ambiente para evitar que algum recurso falhe depois',
          'Ignorar os termos, pois eles valem para o fornecedor e não para o cliente',
          'Conferir fornecedor, termos e permissões, liberando só o acesso necessário'
        ], 'Produto de terceiro exige análise de fornecedor, termos e permissões, aplicando privilégio mínimo. Aceitar tudo ou dar acesso total amplia o risco, e os termos também valem para o cliente.'),
        fill('q8', 'Complete a frase: a escola contrata a plataforma (cliente), e o aluno que a usa no dia a dia é o ___ final.', 'Escola = cliente; aluno = ___ final', ['usuário', 'usuario'], 'O usuário final é quem usa o serviço, mesmo sem ter contratado.')
      ]
    },
    {
      id: 'mnb-21-on-premises-ou-nuvem',
      title: 'On-premises ou nuvem: critérios e mitos',
      goal: 'Aprender os critérios para escolher entre manter a infraestrutura própria ou usar a nuvem e desfazer mitos comuns sobre custo, segurança e controle.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é on-premises',
            'On-premises (nas próprias instalações) significa que a empresa compra, instala e mantém os servidores no seu próprio espaço, como uma sala de servidores ou um datacenter. Ela é responsável por tudo: equipamentos, energia, refrigeração, rede, sistemas e segurança física. Já vimos na lição sobre o que existia antes da nuvem como isso funciona. A pergunta desta lição: quando manter assim, e quando migrar para a nuvem?'
          ),
          sl(
            'Critérios para decidir',
            'Carga de trabalho: previsível e estável ou com picos? Picos favorecem a nuvem; carga constante e conhecida pode favorecer o ambiente próprio. Orçamento: a nuvem troca investimento inicial (capex) por gasto contínuo (opex); a empresa pode preferir um ou outro. Equipe: há gente capaz de operar datacenter? Regras e dados: leis ou contratos exigem local ou controle específicos? Latência (tempo de resposta): o sistema precisa responder em frações de segundo a máquinas dentro da fábrica? Velocidade: preciso de recursos em minutos ou posso esperar meses por compra de equipamento?'
          ),
          sl(
            'Quando a nuvem tende a fazer sentido',
            'Projetos novos, aplicações com demanda que cresce e diminui, equipes pequenas que não querem manter hardware, necessidade de testar rápido, alcance em várias regiões do mundo, cópias de segurança remotas. Exemplo: uma startup lança um app em dias, paga pelo que usa e amplia se der certo, sem comprar nenhum equipamento.'
          ),
          sl(
            'Quando o ambiente próprio tende a fazer sentido',
            'Carga muito estável e previsível que mantém os equipamentos bem utilizados por anos; exigência de que o sistema fique em local controlado; ligação com máquinas locais que precisam de resposta imediata; equipamentos já comprados e ainda úteis; equipe experiente. Exemplo: o controle de uma linha de produção que conversa com máquinas na própria fábrica pode pedir processamento local por causa da latência.'
          ),
          sl(
            'Mitos comuns',
            'Mito 1: "nuvem é sempre mais barata". Depende: o que se paga é o uso, e um recurso grande ligado o mês inteiro pode custar mais que um servidor próprio bem aproveitado; esquecimentos geram desperdício. Mito 2: "on-premises é mais seguro". Segurança depende de quem opera bem; um servidor sem atualização na sala da empresa é vulnerável. Mito 3: "na nuvem perco o controle e a propriedade dos dados". Os dados continuam sendo seus; o que muda é onde ficam e quem cuida das camadas físicas. Não há resposta universal: compare caso a caso, com contas.'
          ),
          sl(
            'Não é tudo ou nada',
            'Muitas organizações combinam os dois (híbrida) e migram aos poucos, começando pelo que traz mais benefício e menos risco. Antes de decidir, liste requisitos de cada sistema, calcule o custo total (inclusive pessoal, energia e manutenção, no ambiente próprio, e uso, transferência e suporte, na nuvem) e verifique as regras sobre dados pessoais (LGPD, visão geral; peça orientação jurídica para casos reais). A decisão pode ser diferente para cada sistema da mesma empresa.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa on-premises?', 'c', [
          'O serviço roda em computadores de um provedor que a empresa aluga por hora',
          'A empresa usa software pronto pelo navegador, sem servidores próprios',
          'A empresa mantém os servidores nas próprias instalações e cuida de tudo',
          'Os dados ficam em vários provedores públicos ao mesmo tempo'
        ], 'On-premises é infraestrutura própria, operada pela empresa. Alugar por hora é IaaS, software pronto é SaaS e vários provedores é multicloud.'),
        mcq('q2', 'Qual característica de carga de trabalho favorece a nuvem?', 'a', [
          'Demanda que sobe e desce bastante, com picos difíceis de prever',
          'Demanda estável e previsível, com o mesmo consumo a cada mês do ano',
          'Ausência total de usuários durante o ano inteiro',
          'Sistema que não precisa de acesso pela rede, nem interna'
        ], 'A elasticidade e a cobrança por uso encaixam bem em demandas variáveis. Carga estável pode favorecer o ambiente próprio, e sem usuários não faz sentido discutir.'),
        mcq('q3', 'Uma fábrica precisa que um sistema responda em frações de segundo a máquinas ligadas a ele dentro do galpão. Que critério pesa aqui?', 'b', [
          'Marketing, pois a nuvem melhora a imagem da empresa perante clientes',
          'Latência, pois a distância até um datacenter remoto pode atrasar',
          'Cor do equipamento, pois isso influencia o desempenho da rede',
          'Número de usuários cadastrados, pois só importa quantas pessoas existem'
        ], 'Latência é o tempo de resposta; quando as máquinas estão no local, processar perto delas pode ser necessário. Imagem, cor e cadastros não resolvem a necessidade.'),
        fill('q4', 'Complete: o gasto que a nuvem costuma trazer, contínuo e variável em vez de uma compra inicial, é chamado de ___.', `tipo_de_gasto = "___"  # despesa operacional`, ['opex'], 'Opex é a despesa operacional, paga continuamente conforme o uso; a compra inicial de equipamentos é capex.'),
        mcq('q5', 'Qual afirmação desfaz o mito de que a nuvem é sempre mais barata?', 'd', [
          'A nuvem custa mais para empresas pequenas e menos para empresas grandes, por regra',
          'A nuvem tem preço fixo mensal igual para os clientes, independentemente de uso',
          'O ambiente próprio não tem custo contínuo depois de comprado o servidor',
          'O custo depende do uso: o que fica ligado ou esquecido encarece'
        ], 'Em nuvem paga-se pelo uso, e o desperdício encarece. Preço igual para todos é falso e o ambiente próprio tem custos de energia, pessoal e manutenção.'),
        mcq('q6', 'Uma empresa afirma que seus servidores próprios são mais seguros por estarem na sala ao lado. O que está faltando nessa conclusão?', 'b', [
          'Nada: estar fisicamente perto garante segurança contra qualquer ameaça',
          'A segurança depende de atualização, configuração e acesso bem feitos',
          'Falta trocar a cor da porta da sala de servidores',
          'Falta provar que o equipamento tem a marca mais cara do mercado'
        ], 'Segurança vem de práticas de operação, e não do local. Proximidade não impede falha de atualização ou de senha; cor e marca também não definem segurança.'),
        mcq('q7', 'Uma empresa tem três sistemas: um novo e de demanda irregular, um antigo estável com equipamento recém-comprado e um que precisa ficar em local definido por contrato. Qual estratégia é razoável?', 'c', [
          'Mover tudo para a nuvem no mesmo dia, sem avaliar nada',
          'Manter tudo local e proibir testes em nuvem',
          'Decidir sistema por sistema, podendo combinar nuvem e ambiente próprio',
          'Escolher o modelo pelo que for mais popular no mercado no momento'
        ], 'Os critérios mudam por sistema e uma solução mista é comum. Migração total imediata, proibição geral e escolha por moda ignoram requisitos.'),
        fill('q8', 'Complete: na nuvem os dados continuam sendo da empresa; o que muda é ___ eles ficam armazenados.', `o que muda é ___ os dados ficam (a localização)`, ['onde'], 'Na nuvem muda onde os dados ficam e quem cuida das camadas físicas, não quem é dono deles.')
      ]
    },
    {
      id: 'mnb-22-elasticidade-e-escalabilidade',
      title: 'Elasticidade e escalabilidade',
      goal: 'Diferenciar escalar na vertical e na horizontal, entender a elasticidade (crescer e encolher automaticamente) e ver isso em uma simulação executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Escalabilidade: aguentar mais',
            'Escalabilidade é a capacidade de um sistema de lidar com mais trabalho quando a demanda cresce. Pense em uma padaria: se chegam mais clientes, ela precisa atender mais gente. Em TI existem dois caminhos. Escala vertical (scale up): trocar o servidor por um MAIS FORTE, com mais processador e memória; é como trocar o balcão por um maior. Escala horizontal (scale out): colocar MAIS SERVIDORES iguais trabalhando juntos; é como abrir mais caixas de atendimento.'
          ),
          sl(
            'Vertical x horizontal',
            'Vertical é simples (a aplicação nem muda), mas tem teto: sempre existe um servidor máximo, e normalmente é preciso reiniciar para trocar. Horizontal quase não tem teto prático e, se um servidor falha, os outros continuam; porém a aplicação precisa ser capaz de rodar em várias cópias ao mesmo tempo. Para isso, ela não pode guardar informações importantes só na memória de uma máquina (o chamado estado local): os dados compartilhados devem ficar em um lugar comum, como um banco de dados. Erro comum: achar que basta ligar mais servidores sem preparar a aplicação.'
          ),
          sl(
            'Elasticidade: crescer e encolher sozinho',
            'Elasticidade (uma das cinco características essenciais da nuvem) é ajustar a capacidade AUTOMATICAMENTE para mais e para menos conforme a demanda. Escalabilidade diz que o sistema PODE crescer; elasticidade diz que ele cresce e VOLTA a encolher sem ninguém mexer, e você só paga pelo que está ligado. Se a demanda cai de madrugada, os servidores extras são desligados e o custo cai junto. Sem a parte de reduzir, você pagaria por capacidade parada.'
          ),
          sl(
            'Limites que protegem o bolso',
            'O ajuste automático segue regras que você define: capacidade mínima (nunca menos que isso, para o serviço não cair), capacidade máxima (nunca mais que isso, para um pico estranho ou um erro não gerar uma conta enorme) e um critério, como "um servidor para cada 100 acessos por segundo". Ficar sem máximo é um erro comum, pois um defeito pode fazer o sistema ligar máquinas sem parar.'
          ),
          sl(
            'Simulação do ajuste automático',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Cada servidor aguenta 100 acessos. A cada hora, calculamos quantos servidores a demanda exige (math.ceil arredonda para cima), limitamos entre 1 e 6 com max e min, comparamos com a quantidade atual e imprimimos se aumentou, reduziu ou manteve. enumerate numera as horas a partir de 0.',
            `import math
capacidade_por_servidor = 100
minimo = 1
maximo = 6
servidores = 1
demanda_por_hora = [40, 90, 250, 480, 520, 300, 120, 60]

for hora, demanda in enumerate(demanda_por_hora):
    necessarios = math.ceil(demanda / capacidade_por_servidor)
    necessarios = max(minimo, min(maximo, necessarios))
    if necessarios > servidores:
        acao = "aumentou"
    elif necessarios < servidores:
        acao = "reduziu"
    else:
        acao = "manteve"
    servidores = necessarios
    print("hora", hora, "demanda", demanda, "servidores", servidores, acao)`
          ),
          sl(
            'Saída real e leitura',
            'Saída obtida ao executar o código (determinística). Observe: com demanda 520 seriam necessários 6 servidores (520/100 = 5,2, arredondado para 6) e o máximo permitido era 6. Quando a demanda caiu, o sistema reduziu sozinho até voltar ao mínimo. Se a demanda passasse de 600, o máximo seguraria em 6 servidores: protege o custo, mas pode deixar o serviço lento, então o máximo precisa ser pensado.',
            `hora 0 demanda 40 servidores 1 manteve
hora 1 demanda 90 servidores 1 manteve
hora 2 demanda 250 servidores 3 aumentou
hora 3 demanda 480 servidores 5 aumentou
hora 4 demanda 520 servidores 6 aumentou
hora 5 demanda 300 servidores 3 reduziu
hora 6 demanda 120 servidores 2 reduziu
hora 7 demanda 60 servidores 1 reduziu`
          ),
          sl(
            'Resumo e cuidados',
            'Vertical: máquina maior. Horizontal: mais máquinas. Elasticidade: ajuste automático nos dois sentidos. Em nuvem, o automático costuma ser feito por regras de escalonamento; os nomes e recursos variam por provedor (consulte a documentação). Lembre: mais servidores significam mais pontos para proteger e mais custo se algo sair do controle, então combine escalonamento com orçamentos e alertas (veja a última lição deste módulo).'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma loja troca o servidor por outro com mais processador e memória. Que tipo de escala é essa?', 'a', [
          'Vertical, porque a mesma função passa a rodar em uma máquina mais forte',
          'Horizontal, porque o servidor novo é maior que o anterior e atende mais gente',
          'Elasticidade, porque houve mudança de capacidade em algum momento',
          'Híbrida, porque a loja agora usa dois servidores de tamanhos diferentes'
        ], 'Escala vertical é aumentar a força de uma máquina. Horizontal é adicionar mais máquinas; elasticidade exige ajuste automático nos dois sentidos; híbrida é modelo de implantação, não tipo de escala.'),
        mcq('q2', 'O que torna a escala horizontal exigente para a aplicação?', 'd', [
          'A aplicação precisa ser reescrita em outra linguagem quando houver mais de um servidor',
          'Os servidores precisam ter tamanhos diferentes entre si para dividir o trabalho',
          'O provedor exige que o cliente desligue o servidor antigo antes de ligar o novo',
          'A aplicação precisa rodar em várias cópias, sem depender de informações guardadas só na memória de uma máquina'
        ], 'Com várias cópias, os dados compartilhados devem ficar em um lugar comum. Mudar de linguagem, usar tamanhos diferentes ou desligar o antigo não são requisitos.'),
        mcq('q3', 'Qual é a diferença entre escalabilidade e elasticidade?', 'a', [
          'Elasticidade ajusta a capacidade automaticamente, para mais e para menos',
          'Escalabilidade só vale para armazenamento e elasticidade só vale para rede',
          'São sinônimos exatos e podem ser usados no mesmo sentido em qualquer contexto',
          'Elasticidade só diminui a capacidade e escalabilidade só a aumenta'
        ], 'Escalabilidade é a capacidade de crescer; elasticidade acrescenta o ajuste automático e a volta ao tamanho menor. Não se separam por tipo de recurso nem são idênticas.'),
        fill('q4', 'Complete: ligar mais servidores iguais trabalhando juntos é a escala ___.', `tipo = "___"  # scale out: mais servidores`, ['horizontal'], 'Escala horizontal (scale out) adiciona mais máquinas; a vertical troca por uma máquina maior.'),
        mcq('q5', 'Na simulação, a demanda foi 520 e o máximo era 6 servidores. Por que o resultado foi 6?', 'c', [
          'Porque o programa usa o número máximo de servidores quando a demanda passa de 500',
          'Porque 520 dividido por 100 dá exatamente 6, sem necessidade de arredondar',
          'Porque 520/100 = 5,2, arredondado para cima dá 6, que ainda cabe no limite máximo',
          'Porque o mínimo de servidores era 6 e o programa não vai abaixo desse valor'
        ], 'math.ceil arredondou 5,2 para 6; o limite máximo era 6, então o resultado coube. O programa não usa regra fixa de 500 e o mínimo configurado era 1.'),
        mcq('q6', 'Por que definir um número máximo de servidores no ajuste automático?', 'd', [
          'Para garantir que o serviço fique livre de problemas de desempenho',
          'Para impedir que o sistema volte a reduzir a capacidade quando a demanda cai',
          'Porque o provedor cobra pelo valor máximo configurado, ligado ou não',
          'Evitar que um defeito ou pico estranho crie servidores demais e uma conta enorme'
        ], 'O máximo protege o orçamento contra descontrole. Ele não garante desempenho (pode limitar demais), não afeta a redução e a cobrança é pelo que está ligado.'),
        mcq('q7', 'Qual é o benefício financeiro da parte de REDUZIR automaticamente em um sistema elástico?', 'b', [
          'A empresa passa a pagar uma assinatura mensal fixa, independentemente do uso',
          'Desliga-se a capacidade que sobra, então não se paga por servidor parado',
          'O custo cai porque o provedor perdoa o gasto dos servidores que já foram usados',
          'A empresa recebe os servidores extras sem custo em qualquer horário'
        ], 'Em nuvem se paga pelo que está ligado; reduzir quando a demanda cai corta o custo. Não existe assinatura fixa obrigatória, perdão de gasto ou servidores gratuitos.'),
        fill('q8', 'Complete: o limite que impede o ajuste automático de ir acima de certa quantidade de servidores é a capacidade ___.', `limite = "capacidade ___"  # teto do ajuste automático`, ['máxima', 'maxima', 'máximo', 'maximo'], 'A capacidade máxima é o teto que protege contra picos estranhos e contas inesperadas.')
      ]
    },
    {
      id: 'mnb-23-disponibilidade-e-sla',
      title: 'Disponibilidade e SLA',
      goal: 'Calcular quanto tempo de indisponibilidade cada porcentagem de disponibilidade permite e entender o que um SLA promete e o que não promete.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é disponibilidade',
            'Disponibilidade é a parcela do tempo em que um serviço está funcionando e acessível. Ela é medida em porcentagem: 99% significa que, de cada 100 unidades de tempo, o serviço pode ficar fora do ar em 1. Parece pouco, mas o tempo é longo: um mês tem cerca de 43.200 minutos e um ano, cerca de 525.600. Pequenas diferenças na porcentagem viram horas de diferença por ano.'
          ),
          sl(
            'Os noves',
            'Costuma-se falar em números de noves: 99% (dois noves), 99,9% (três noves), 99,99% (quatro noves) e assim por diante. Cada nove a mais reduz o tempo de indisponibilidade permitido a um décimo, mas torna o serviço bem mais caro e difícil de construir (mais cópias, mais regiões, mais cuidado). Nem todo sistema precisa de muitos noves: um relatório mensal interno tolera mais paradas que um sistema de pagamentos.'
          ),
          sl(
            'Calculando em Python',
            'Simulação de cálculo em Python puro. minutos_mes assume 30 dias de 24 horas de 60 minutos; minutos_ano assume 365 dias. Para cada porcentagem da lista, a fração de falha é (100 - disponibilidade) / 100; multiplicada pelos minutos totais dá os minutos de indisponibilidade. round(x, 1) arredonda para uma casa decimal.',
            `minutos_mes = 30 * 24 * 60
minutos_ano = 365 * 24 * 60
for disp in [99.0, 99.9, 99.99, 99.999]:
    falha = (100 - disp) / 100
    print(disp, "% ->", round(minutos_mes * falha, 1), "min/mês;", round(minutos_ano * falha, 1), "min/ano")`
          ),
          sl(
            'Saída real e leitura',
            'Saída obtida ao executar o código (determinística). 99% permite quase 7 horas fora do ar por mês (432 minutos). 99,9% permite cerca de 43 minutos por mês. 99,99% permite pouco mais de 4 minutos por mês e cerca de 53 minutos por ano. 99,999% permite cerca de 5 minutos por ano. Ao escolher um serviço, converta a porcentagem em minutos para decidir se serve ao seu caso.',
            `99.0 % -> 432.0 min/mês; 5256.0 min/ano
99.9 % -> 43.2 min/mês; 525.6 min/ano
99.99 % -> 4.3 min/mês; 52.6 min/ano
99.999 % -> 0.4 min/mês; 5.3 min/ano`
          ),
          sl(
            'O que é um SLA',
            'SLA (Service Level Agreement, acordo de nível de serviço) é a parte do contrato em que o provedor indica o nível de serviço que se compromete a entregar, como a porcentagem de disponibilidade medida por mês, e o que acontece se não cumprir, normalmente alguma compensação (como crédito na fatura, conforme o contrato). Os detalhes, como o que conta como parada e como pedir a compensação, variam por provedor e serviço: leia o contrato e a documentação na versão em uso.'
          ),
          sl(
            'O que o SLA não promete',
            'Um SLA não promete que nunca haverá falhas: a porcentagem já admite minutos de parada. Também não costuma cobrir problemas causados pelo cliente, como configuração errada, e a compensação normalmente é financeira, não cobre o prejuízo da sua empresa nem recupera dados perdidos. SLA não substitui backup. E o SLA de um serviço não é o SLA do seu sistema inteiro: se o seu sistema depende de três serviços em sequência, a disponibilidade final é menor que a de cada um. Projetar para falhar (cópias em zonas diferentes, visto na lição de regiões e zonas) é responsabilidade de quem constrói.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que significa uma disponibilidade de 99,9%?', 'a', [
          'Que o serviço pode ficar fora do ar em 0,1% do tempo considerado',
          'Que o serviço fica fora do ar em 99,9% do tempo considerado',
          'Que o serviço está livre de falhas, porque o valor está muito perto de 100%',
          'Que o serviço fica fora do ar exatamente 9 minutos por mês'
        ], 'A porcentagem de disponibilidade é o tempo em funcionamento; o restante (0,1%) é a parada admitida. Não significa ausência de falhas nem um valor fixo de 9 minutos.'),
        mcq('q2', 'Segundo a simulação, aproximadamente quantos minutos de indisponibilidade por mês permite uma disponibilidade de 99,9%?', 'c', [
          'Cerca de 432 minutos',
          'Cerca de 4 minutos',
          'Cerca de 43 minutos',
          'Cerca de 525 minutos'
        ], 'A saída mostrou 43,2 min/mês para 99,9%. 432 é de 99%, 4,3 é de 99,99% e 525,6 é o valor anual de 99,9%.'),
        mcq('q3', 'Um sistema precisa ter, no máximo, uns 5 minutos de parada por ano. Qual disponibilidade aproximada isso exige?', 'b', [
          '99%, pois a saída mostrou 5256 min/ano e isso equivale a cinco minutos',
          '99,999%, pois a saída mostrou cerca de 5,3 minutos de parada por ano',
          '99,9%, pois a saída mostrou 525,6 min/ano, que equivale a cinco minutos',
          '99,99%, pois a saída mostrou 52,6 min/mês, equivalente a cinco minutos'
        ], 'Só 99,999% resulta em cerca de 5 minutos por ano. Os outros valores correspondem a milhares, centenas ou dezenas de minutos por ano.'),
        fill('q4', 'Complete: a sigla do acordo em que o provedor indica o nível de serviço que se compromete a entregar é ___.', `sigla = "___"  # Service Level Agreement`, ['sla'], 'SLA significa Service Level Agreement, acordo de nível de serviço.'),
        mcq('q5', 'Qual afirmação sobre SLA está correta?', 'd', [
          'Ele garante que o serviço ficará fora do ar por zero minutos e que os dados serão preservados',
          'Ele cobre qualquer falha, inclusive as causadas por configuração errada do cliente',
          'Ele repara todo o prejuízo de negócio causado por uma parada, sem limite',
          'Ele indica o nível prometido e, em geral, uma compensação se não for cumprido, sem substituir o backup'
        ], 'O SLA define um nível e uma compensação (como crédito), conforme o contrato; não garante ausência de falhas, não cobre erros do cliente e não repõe prejuízos nem substitui backup.'),
        mcq('q6', 'Uma empresa escolhe um serviço de 99% de disponibilidade para um sistema de pagamentos usado 24 horas. Qual é o problema?', 'd', [
          'Risco baixo, pois 99% é praticamente 100% e não gera parada relevante',
          'O problema é que 99% é um valor impossível de ser prometido por qualquer provedor',
          'O problema é que pagamentos funcionam melhor com serviços que não têm SLA',
          'Cerca de 432 minutos de parada por mês podem ser demais para pagamentos contínuos'
        ], 'Convertida em minutos, a porcentagem mostra quase 7 horas de parada permitidas por mês, muito para pagamentos. 99% não equivale a 100% e é um valor comum, e o SLA é justamente o que se avalia.'),
        mcq('q7', 'Um sistema depende de dois serviços em sequência, cada um com 99,9% de disponibilidade. O que se espera da disponibilidade do sistema completo?', 'c', [
          'Ser exatamente 99,9%, pois o resultado é igual ao de cada serviço',
          'Ser maior que 99,9%, pois dois serviços se protegem um ao outro',
          'Ser um pouco menor que 99,9%, porque as duas dependências podem falhar em momentos diferentes',
          'Ser 100%, pois cada serviço cobre a falha do outro'
        ], 'Dependências em sequência somam as chances de parada, então o total é menor que cada parte. Não há proteção mútua automática quando um depende do outro.'),
        fill('q8', 'Complete: o SLA não substitui a cópia de segurança dos dados, chamada em inglês de ___.', `protecao = "___"  # cópia de segurança dos dados`, ['backup', 'backups'], 'O SLA trata de disponibilidade; para recuperar dados perdidos é preciso ter backup.')
      ]
    },
    {
      id: 'mnb-24-armazenamento-arquivos-blocos-e-objetos',
      title: 'Armazenamento: arquivos, blocos e objetos',
      goal: 'Diferenciar os três tipos de armazenamento na nuvem, saber quando usar cada um e evitar o erro de deixar dados expostos por configuração.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Três formas de guardar dados',
            'Na nuvem, dados podem ser guardados de três formas: armazenamento de ARQUIVOS, de BLOCOS e de OBJETOS. Todas guardam bits em discos, mas organizam e entregam esses dados de jeitos diferentes. Escolher bem afeta velocidade, custo e facilidade de uso. Aqui, sem marcas: o importante é o conceito.'
          ),
          sl(
            'Arquivos: o armário com pastas',
            'No armazenamento de arquivos, os dados ficam em arquivos dentro de pastas, como no computador, e podem ser compartilhados por várias máquinas ou pessoas como uma pasta de rede. Analogia: um armário com gavetas e pastas etiquetadas. Bom para documentos compartilhados por equipes e para programas que esperam trabalhar com pastas. Limite: com volumes gigantes e muitos acessos, a hierarquia de pastas pode atrapalhar.'
          ),
          sl(
            'Blocos: o disco do servidor',
            'No armazenamento de blocos, os dados são cortados em pedaços de tamanho fixo, os blocos, numerados e guardados como em um disco rígido ligado a UMA máquina virtual. Analogia: estantes numeradas dentro do seu próprio quarto, de acesso muito rápido. É usado para o disco do sistema da máquina virtual e para bancos de dados que precisam de resposta rápida. Normalmente é ligado a uma máquina por vez e não é feito para ser compartilhado como pasta.'
          ),
          sl(
            'Objetos: o guarda-volumes',
            'No armazenamento de objetos, cada dado é um OBJETO: o conteúdo, um nome (identificador) e metadados (informações sobre ele, como tipo e data). Os objetos ficam em uma estrutura plana chamada balde (bucket) e são acessados por endereço pela rede. Analogia: um guarda-volumes gigante onde você deixa o item, recebe uma etiqueta e depois o pede pelo número. É ótimo para fotos, vídeos, backups e grandes volumes que crescem muito, com custo baixo. Detalhe: não se edita um pedaço do objeto; troca-se o objeto inteiro por uma nova versão.'
          ),
          sl(
            'Qual usar quando',
            'Documentos que a equipe abre como pastas: arquivos. Disco da máquina virtual e banco de dados com muita leitura e escrita: blocos. Fotos de um aplicativo, cópias de segurança, arquivos que quase nunca mudam e crescem sem parar: objetos. Dica: se o dado vai ser "montado" como disco em uma máquina, pense em blocos; se vai ser entregue por endereço a muita gente ou guardado por anos, pense em objetos.'
          ),
          sl(
            'Segurança do armazenamento',
            'O erro mais frequente com objetos é deixar um balde acessível a qualquer pessoa na internet por configuração errada, expondo fotos, documentos e até dados pessoais. A defesa: manter o acesso privado por padrão, dar permissão só a quem precisa (privilégio mínimo), criptografar os dados em repouso (guardados) e em trânsito (viajando pela rede) e registrar acessos, sem gravar dados pessoais nesses registros. Guarde apenas o necessário e apague o que não precisa mais, conforme as regras de retenção da organização.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual forma de armazenamento organiza os dados em arquivos e pastas, podendo ser compartilhada como uma pasta de rede?', 'b', [
          'Armazenamento de blocos',
          'Armazenamento de arquivos',
          'Armazenamento de objetos',
          'Armazenamento de funções'
        ], 'Arquivos e pastas compartilháveis são o armazenamento de arquivos. Blocos são o disco de uma máquina e objetos são acessados por endereço em baldes; funções não são uma forma de armazenamento.'),
        mcq('q2', 'Uma máquina virtual precisa de um disco rápido para o sistema operacional e um banco de dados. O que costuma ser indicado?', 'a', [
          'Armazenamento de blocos, parecido com um disco rígido ligado à máquina',
          'Armazenamento de objetos, porque acessa cada dado pelo endereço web',
          'Armazenamento de arquivos compartilhado, porque todas as máquinas leem a mesma pasta',
          'Nenhum armazenamento, porque a máquina virtual não guarda dados'
        ], 'Blocos oferecem acesso rápido, como um disco da própria máquina. Objetos são pensados para grandes volumes por endereço e arquivos compartilhados para pastas em comum; máquinas virtuais usam armazenamento.'),
        mcq('q3', 'Um aplicativo guarda milhões de fotos que quase nunca mudam e crescem sem parar. Qual é uma boa escolha?', 'c', [
          'Armazenamento de blocos de uma única máquina, que seria o único jeito de guardar tanto dado',
          'Armazenamento de arquivos em uma única pasta gigante para todas as fotos',
          'Armazenamento de objetos, que lida bem com grandes volumes a custo baixo',
          'Guardar as fotos na memória do servidor, que apaga ao desligar'
        ], 'Objetos são ideais para volumes enormes e que crescem, como fotos e backups. Um único disco ou pasta gigante limita o crescimento e a memória do servidor perde os dados ao desligar.'),
        fill('q4', 'Complete: no armazenamento de objetos, os objetos ficam guardados em um espaço chamado ___ (em inglês, bucket).', `estrutura = "___"  # em inglês, bucket`, ['balde', 'baldes'], 'O balde (bucket) é o contêiner plano onde os objetos são guardados.'),
        mcq('q5', 'Por que um balde de objetos deve ficar privado por padrão?', 'b', [
          'Porque objetos privados ocupam menos espaço e custam menos em qualquer situação',
          'Para que uma configuração aberta por engano não exponha dados pessoais na internet',
          'Porque o provedor só consegue criptografar dados quando o balde está aberto',
          'Porque um balde privado não pode ser lido nem pela própria empresa dona dos dados'
        ], 'Configuração errada é causa comum de exposição, e o acesso privado com privilégio mínimo reduz esse risco. Privado não muda o espaço, não impede criptografia e a empresa dona recebe permissão.'),
        mcq('q6', 'Em qual situação o armazenamento de arquivos faz mais sentido do que o de objetos?', 'a', [
          'Uma equipe precisa abrir os mesmos documentos como pastas compartilhadas',
          'Uma empresa guarda backups antigos que crescem a cada dia',
          'Um aplicativo precisa entregar milhares de imagens por endereço web',
          'Um banco de dados precisa de um disco rápido ligado a uma só máquina'
        ], 'Pastas compartilhadas por uma equipe são o caso clássico de arquivos. Backups e imagens por endereço indicam objetos; banco com disco rápido indica blocos.'),
        mcq('q7', 'O que diferencia um objeto de um simples arquivo dentro de uma pasta?', 'd', [
          'O objeto só pode conter texto, enquanto o arquivo pode conter qualquer coisa',
          'O objeto é editado byte a byte no lugar, enquanto o arquivo precisa ser substituído por inteiro',
          'O objeto precisa estar dentro de várias pastas aninhadas para ser encontrado',
          'O objeto tem conteúdo, identificador e metadados e fica em um balde plano, acessado por endereço'
        ], 'Objeto é dado mais nome e metadados em estrutura plana, acessado por endereço. Pode ter qualquer tipo de conteúdo, é substituído por inteiro ao alterar e não usa pastas aninhadas.'),
        fill('q8', 'Complete: dados guardados no armazenamento e protegidos para ficarem ilegíveis sem a chave estão criptografados em ___.', `protecao = "criptografia em ___"  # dados guardados, parados no disco`, ['repouso'], 'Criptografia em repouso protege os dados guardados; a criptografia em trânsito protege os que viajam pela rede.')
      ]
    },
    {
      id: 'mnb-25-bancos-de-dados-gerenciados',
      title: 'Bancos de dados gerenciados',
      goal: 'Entender o que o provedor administra em um banco de dados gerenciado, o que continua com o cliente e por que testar a recuperação de backups importa.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é um banco de dados',
            'Um banco de dados é um programa que guarda informações de forma organizada e permite consultá-las e alterá-las com rapidez, como o cadastro de produtos e pedidos de uma loja. Para funcionar, ele precisa de servidor, instalação, configuração, atualizações e cópias de segurança. Montar isso dá trabalho e exige conhecimento específico.'
          ),
          sl(
            'Banco gerenciado',
            'Em um banco de dados gerenciado (DBaaS, visto antes), o provedor assume as tarefas de manutenção do banco. Em vez de contratar uma máquina virtual e instalar o banco você mesmo (o que seria IaaS), você pede um banco já pronto e começa a usar. É como alugar uma cozinha profissional com equipamentos limpos e funcionando, em vez de comprar e montar a sua.'
          ),
          sl(
            'O que o provedor administra',
            'Normalmente o provedor cuida de: instalar o programa do banco; manter os equipamentos e o sistema por baixo; aplicar atualizações e correções de segurança do banco (em janelas combinadas); fazer cópias de segurança automáticas; manter cópias em outros equipamentos ou zonas para o caso de falha; e oferecer meios de aumentar a capacidade. Os detalhes exatos variam: consulte a documentação do provedor na versão em uso.'
          ),
          sl(
            'O que continua com o cliente',
            'Mesmo gerenciado, o banco é seu: continuam com você a modelagem (como as tabelas são organizadas), a qualidade das consultas (uma consulta mal escrita deixa tudo lento), a escolha do tamanho e a observação do custo, as contas e permissões (quem pode ler e alterar o quê, com privilégio mínimo e MFA para os administradores), a configuração de rede (o banco NÃO deve ficar aberto à internet) e, principalmente, quais dados são guardados: dados pessoais devem ser os mínimos necessários, com finalidade clara. Segredos como a senha do banco jamais devem ficar escritos no código.'
          ),
          sl(
            'Backup só vale se restaurar',
            'Ter backup automático não significa ter recuperação garantida. Erros comuns: nunca testar a restauração, guardar o backup só no mesmo lugar do banco, manter backups por tempo errado (pouco demais, ou mais que o necessário, o que mantém dados pessoais por mais tempo que a finalidade exige). Boa prática: testar restaurações periodicamente em um ambiente separado, definir por quanto tempo guardar e apagar o que passou do prazo, conforme as regras da organização e a legislação aplicável.'
          ),
          sl(
            'Quando escolher gerenciado',
            'Faz sentido quando a equipe é pequena, não quer ser especialista em administrar bancos, e valoriza backup e atualização prontos. Em troca, você tem menos liberdade para mexer em detalhes internos e depende dos recursos que o serviço oferece; trocar de provedor depois pode exigir esforço para exportar os dados. Se precisar de controle total do banco, instalar você mesmo em uma máquina virtual continua possível, com mais trabalho.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual tarefa normalmente é feita pelo provedor em um banco de dados gerenciado?', 'b', [
          'Decidir quais dados pessoais a empresa pode guardar no banco',
          'Aplicar atualizações e correções do programa do banco e fazer backups automáticos',
          'Escrever as consultas da aplicação para que fiquem rápidas',
          'Escolher quem na empresa tem permissão para alterar os dados'
        ], 'Instalação, atualização e backup são manutenção do provedor. Dados guardados, consultas e permissões continuam sendo decisões do cliente.'),
        mcq('q2', 'Qual alternativa mostra algo que continua com o cliente em um banco gerenciado?', 'a', [
          'Definir contas e permissões com privilégio mínimo e decidir quais dados guardar',
          'Trocar peças de hardware com defeito nos servidores do provedor',
          'Instalar o programa do banco em cada servidor físico',
          'Controlar a energia e a refrigeração do datacenter'
        ], 'Acessos e dados guardados são responsabilidade do cliente. Hardware, instalação e infraestrutura física do datacenter são do provedor.'),
        mcq('q3', 'Uma empresa usa um banco gerenciado e o deixa aberto a qualquer endereço da internet. O que ela errou?', 'c', [
          'Nada: o provedor garante que ninguém acesse um banco gerenciado, aberto ou não',
          'Escolheu o tamanho errado do banco, e isso é a causa da exposição',
          'A configuração de rede, que continua sendo responsabilidade do cliente',
          'Instalou o banco na versão errada, o que o expõe automaticamente'
        ], 'Mesmo gerenciado, quem configura quem alcança o banco é o cliente. O provedor não corrige configuração aberta por conta própria e tamanho ou versão não expõem o banco por si só.'),
        fill('q4', 'Complete: a cópia de segurança de um banco só é confiável se a empresa já ___ a restauração dela.', `backup_confiavel = "só se a restauração foi ___"  # verificada na prática`, ['testou', 'testada', 'testado'], 'Backup não testado é suposição: é preciso verificar periodicamente que a restauração funciona.'),
        mcq('q5', 'Qual é a principal diferença entre instalar um banco em uma máquina virtual (IaaS) e usar um banco gerenciado?', 'd', [
          'No gerenciado, o cliente instala o banco; na máquina virtual, o provedor o instala',
          'Não há diferença de responsabilidade, a distinção entre os dois é só de preço',
          'No gerenciado, o provedor decide quais dados o cliente pode guardar',
          'No gerenciado o provedor faz instalação e backup; na VM é o cliente'
        ], 'Quanto mais o provedor entrega pronto, menos o cliente administra. A responsabilidade muda, e o provedor não escolhe os dados do cliente.'),
        mcq('q6', 'Um backup é guardado só no mesmo servidor do banco e nunca foi restaurado. Qual risco existe?', 'd', [
          'Risco baixo, pois o backup no mesmo lugar é a forma mais segura',
          'O único risco é gastar espaço em disco, sem consequência para a recuperação',
          'O risco é o banco ficar mais lento, mas a recuperação é garantida',
          'O backup pode se perder com o servidor e talvez nem restaure'
        ], 'Backup no mesmo lugar sofre a mesma falha, e sem teste não se sabe se restaura. Não é a forma mais segura e o risco vai além do espaço em disco.'),
        mcq('q7', 'Por que não se deve manter backups com dados pessoais por tempo indeterminado?', 'b', [
          'Porque backups antigos deixam de funcionar automaticamente depois de um mês',
          'Dados pessoais só devem ser mantidos enquanto a finalidade exigir',
          'Porque o provedor cobra uma multa fixa por cada backup guardado',
          'Porque dados pessoais não podem ser incluídos em cópias de segurança'
        ], 'A minimização e a finalidade pedem apagar o que não é mais necessário. Backups não expiram sozinhos por regra geral, e dados pessoais podem entrar em backups com os devidos cuidados.'),
        fill('q8', 'Complete: as senhas e chaves de acesso ao banco devem ficar em um local seguro de segredos, e nunca escritas no ___ da aplicação.', `regra = "não escrever senha no ___"  # o programa da aplicação`, ['código', 'codigo'], 'Segredos no código acabam em repositórios e cópias; use placeholders e um local próprio para segredos.')
      ]
    },
    {
      id: 'mnb-26-redes-na-nuvem-visao-inicial',
      title: 'Redes na nuvem: visão inicial',
      goal: 'Conhecer, sem aprofundar, a rede virtual, os endereços IP, as sub-redes públicas e privadas e o firewall como porteiro dos recursos na nuvem.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Sua rede dentro da nuvem',
            'Rede é o conjunto de caminhos pelos quais computadores conversam. Em um provedor de nuvem, você cria uma REDE VIRTUAL: uma rede isolada, só sua, desenhada por software dentro da infraestrutura do provedor. Analogia: um condomínio murado dentro de uma cidade grande; as ruas e portões são definidos por você. Para detalhes de redes, veja o curso de Redes; aqui é só a visão de nuvem.'
          ),
          sl(
            'Endereços IP',
            'Cada recurso ligado à rede recebe um endereço IP, uma sequência de números que o identifica, como o número de uma casa. Exemplo de documentação: 192.0.2.10. Há endereços privados, que só funcionam dentro da rede virtual, e endereços públicos, alcançáveis pela internet. Ao criar a rede, você escolhe uma faixa de endereços e cada recurso recebe um número dessa faixa.'
          ),
          sl(
            'Sub-redes: os bairros',
            'Uma sub-rede é uma divisão da rede virtual, como bairros do condomínio. Sub-rede pública: seus recursos podem ser alcançados da internet, por exemplo o servidor do site. Sub-rede privada: seus recursos não são alcançáveis diretamente de fora, por exemplo o banco de dados. Separar assim reduz o estrago se algo der errado: mesmo que o site seja invadido, o banco não está na rua principal.'
          ),
          sl(
            'Firewall: o porteiro',
            'Firewall é um filtro que decide que tráfego pode entrar e sair, por regras. Analogia: o porteiro que só abre a porta para quem está na lista e para o assunto combinado. Uma regra típica diz quem pode (de que endereço) e por qual porta (um número que indica o serviço, como a porta de entrada de um tipo de conversa). Na nuvem, as regras costumam ser aplicadas por serviço e por recurso, com nomes que variam por provedor.',
            `Regras de firewall (ilustrativo, não executado aqui)

PERMITIR entrada  porta do site (web)  de qualquer origem
PERMITIR entrada  porta do banco       somente do servidor do site (192.0.2.10)
NEGAR    todo o resto`
          ),
          sl(
            'Princípio: abrir o mínimo',
            'A regra de ouro é negar tudo por padrão e abrir somente o necessário, para quem precisa. Erro comum: liberar a porta do banco de dados para qualquer origem da internet "só para testar" e esquecer aberta; essa configuração insegura é causa frequente de exposição. A correção é restringir a regra à origem necessária (como o servidor do site) e manter o banco em sub-rede privada. Também ajuda registrar o tráfego bloqueado, sem armazenar dados pessoais nos registros.'
          ),
          sl(
            'Juntando as peças',
            'Uma loja na nuvem poderia ter: uma rede virtual; uma sub-rede pública com o servidor do site; uma sub-rede privada com o banco; um firewall liberando a porta web para todos e a porta do banco só para o servidor do site. Se o site precisa falar com um serviço de fora, isso é feito por saída controlada. Quando duas redes precisam se conectar (por exemplo, a rede da empresa e a rede virtual, na nuvem híbrida), a conexão deve ser criptografada. Os recursos de rede de cada provedor têm nomes próprios; consulte a documentação.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é uma rede virtual na nuvem?', 'a', [
          'Uma rede isolada, só sua, definida por software dentro do provedor de nuvem',
          'Um cabo físico que o provedor instala dentro do escritório do cliente',
          'Uma lista pública dos recursos dos clientes do provedor',
          'Um programa que apaga os endereços IP dos recursos depois de usados'
        ], 'A rede virtual é criada por software e isolada para o cliente. Não é um cabo físico, uma lista pública nem um apagador de endereços.'),
        mcq('q2', 'Onde, em geral, é mais seguro colocar o banco de dados de uma loja?', 'c', [
          'Em uma sub-rede pública, para qualquer pessoa conseguir consultar',
          'Fora de qualquer rede, solto no servidor do provedor',
          'Em uma sub-rede privada, sem acesso direto da internet',
          'No mesmo endereço público do site, sem nenhuma regra de acesso'
        ], 'Sub-rede privada reduz a exposição; o banco só deve ser acessado por quem precisa. Todo recurso precisa estar em uma rede, e abrir o banco ao público é um erro.'),
        mcq('q3', 'Qual é a função de um firewall?', 'd', [
          'Aumentar automaticamente o número de servidores quando a demanda sobe',
          'Guardar as cópias de segurança dos bancos de dados em outra região',
          'Calcular a conta mensal com base no uso de cada recurso',
          'Decidir, por regras, qual tráfego pode entrar e sair da rede'
        ], 'O firewall age como porteiro, filtrando tráfego por regras. Ajustar servidores é elasticidade, guardar cópias é backup e calcular a conta é cobrança.'),
        fill('q4', 'Complete: o número que identifica um recurso na rede, como o 192.0.2.10 usado em exemplos de documentação, é o endereço ___.', `identificador = "endereço ___"  # 192.0.2.10 é um exemplo`, ['ip'], 'O endereço IP identifica um recurso na rede, como o número de uma casa.'),
        mcq('q5', 'Uma regra libera a porta do banco de dados para qualquer origem da internet. Qual é a correção adequada?', 'a', [
          'Restringir a regra ao servidor do site que precisa do banco e manter o banco em sub-rede privada',
          'Manter a regra aberta e trocar o nome do banco para dificultar a busca',
          'Apagar todas as regras do firewall, pois sem regras ninguém consegue entrar',
          'Liberar também todas as outras portas, para equilibrar a configuração'
        ], 'O princípio é negar por padrão e abrir só o necessário para quem precisa. Esconder o nome não impede o acesso, e sem regras ou com tudo liberado a proteção se perde.'),
        mcq('q6', 'Qual é a diferença entre sub-rede pública e sub-rede privada?', 'c', [
          'Na pública, os recursos custam menos; na privada, custam mais',
          'Na pública, só entra o dono da conta; na privada, qualquer pessoa entra',
          'Pública é alcançável da internet; privada não é, diretamente',
          'Não há diferença prática, só o nome muda entre as duas'
        ], 'A distinção é o alcance a partir da internet. Não é uma questão de preço e a privada é a mais restrita, não a mais aberta.'),
        mcq('q7', 'Um servidor de site em sub-rede pública é invadido. Por que ter o banco em sub-rede privada ajuda?', 'b', [
          'Porque o banco passa a funcionar mais rápido a cada tentativa de invasão',
          'O banco não fica exposto diretamente à internet, o que reduz o estrago',
          'Porque a invasão do site apaga os dados do banco, e isso é desejado',
          'Porque sub-redes privadas impedem qualquer tipo de ataque ao banco'
        ], 'Separar em camadas limita o alcance de um incidente; não garante imunidade total, não acelera o banco e a perda de dados é indesejada.'),
        fill('q8', 'Complete: a regra de ouro do firewall é negar tudo por padrão e abrir somente o ___.', `regra = "abrir somente o ___"  # o que for preciso`, ['necessário', 'necessario'], 'Abrir só o necessário, para quem precisa, reduz a superfície de exposição.')
      ]
    },
    {
      id: 'mnb-27-como-a-conta-chega',
      title: 'Como a conta chega: tempo, uso, armazenamento e transferência',
      goal: 'Entender as quatro formas mais comuns de cobrança na nuvem e calcular uma conta fictícia mensal com Python executado.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quatro formas de cobrança',
            'Em nuvem você paga pelo que usa, medido por serviço. As formas mais comuns são quatro. Por TEMPO: por hora ou segundo em que um recurso fica ligado, como uma máquina virtual. Por USO: por quantidade de ações, como o número de execuções de uma função ou de requisições. Por ARMAZENAMENTO: por quantidade de dados guardados, por mês, normalmente em GB (gigabytes). Por TRANSFERÊNCIA: por quantidade de dados que saem do provedor para a internet ou para outro lugar. Toda a conta é a soma dessas partes.'
          ),
          sl(
            'Tempo e uso',
            'No modelo por tempo, ligar é o que importa: uma máquina virtual parada no uso, mas ligada, é cobrada. Já desligar (ou apagar, conforme o serviço) pode interromper a cobrança daquela parte; os detalhes variam. No modelo por uso, não usar significa não pagar, como na função sob demanda. Já no SaaS, a cobrança costuma ser por assinatura, por usuário. Os valores deste curso são sempre fictícios; preços reais mudam e constam das tabelas do provedor.'
          ),
          sl(
            'Armazenamento e transferência',
            'Guardar dados custa por GB por mês, mesmo que ninguém os acesse: um backup antigo esquecido continua sendo cobrado. A transferência costuma ser cobrada principalmente na SAÍDA de dados do provedor (a entrada costuma ser tratada diferente, conforme a tabela do provedor). Surpresa comum: um serviço que entrega muitos vídeos gera muita saída e a conta cresce. Para evitar sustos, estime o volume de saída antes de lançar.'
          ),
          sl(
            'Conta fictícia em Python',
            'Simulação didática em Python puro, com preços fictícios. O dicionário "itens" associa o nome de cada cobrança ao seu valor, calculado como quantidade vezes preço unitário. O laço percorre os itens (items() devolve pares nome e valor), imprime cada um com duas casas decimais (format(valor, ".2f")) e acumula a soma em "total". Preços fictícios: máquina U$ 0,05 por hora, armazenamento U$ 0,02 por GB-mês, saída U$ 0,08 por GB, assinatura U$ 6,00 por usuário.',
            `horas_servidor = 300
preco_hora = 0.05
gb_armazenados = 200
preco_gb_mes = 0.02
gb_saida = 50
preco_gb_saida = 0.08
usuarios_saas = 10
preco_usuario = 6.00

itens = {
    "máquina virtual (por tempo)": horas_servidor * preco_hora,
    "armazenamento (por GB guardado)": gb_armazenados * preco_gb_mes,
    "transferência de saída (por GB)": gb_saida * preco_gb_saida,
    "assinatura SaaS (por usuário)": usuarios_saas * preco_usuario,
}
total = 0
for nome, valor in itens.items():
    print(nome + ": U$", format(valor, ".2f"))
    total += valor
print("TOTAL: U$", format(total, ".2f"))`
          ),
          sl(
            'Saída real e leitura',
            'Saída obtida ao executar o código (determinística). A máquina custou 300 x 0,05 = 15,00; o armazenamento, 200 x 0,02 = 4,00; a saída, 50 x 0,08 = 4,00; a assinatura, 10 x 6,00 = 60,00. Total fictício: 83,00. Observe que o item mais caro aqui é a assinatura, mas em outros cenários a saída de dados ou as horas ligadas é que pesam.',
            `máquina virtual (por tempo): U$ 15.00
armazenamento (por GB guardado): U$ 4.00
transferência de saída (por GB): U$ 4.00
assinatura SaaS (por usuário): U$ 60.00
TOTAL: U$ 83.00`
          ),
          sl(
            'Evitando surpresas',
            'Boas práticas: entender qual é a unidade de cobrança de cada serviço antes de usar; estimar com a calculadora de preços do provedor; acompanhar os gastos por painel e por relatório; definir alertas de orçamento (próxima lição); desligar o que não se usa. Lembre que a cobrança é uma consequência de decisões técnicas: guardar dados demais, deixar máquinas ligadas ou espalhar dados entre regiões tem custo. Com a medição, a nuvem permite ver exatamente onde o dinheiro vai, se você olhar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma máquina virtual fica ligada o mês inteiro sem ninguém usar. Como costuma ser a cobrança dela?', 'c', [
          'Cobra-se por acesso, nos momentos em que alguém acessou',
          'Não se cobra nada, porque ninguém a usou',
          'Cobra-se o tempo ligada, usada ou não',
          'Cobra-se um valor único e igual para qualquer máquina'
        ], 'Na cobrança por tempo, o que conta é o recurso ligado. Cobrar apenas por acesso é o modelo por uso; valor único igual para todas não existe.'),
        mcq('q2', 'Qual forma de cobrança é típica de uma função sob demanda?', 'a', [
          'Por uso, conforme o número de execuções',
          'Por tempo, mantendo um servidor ligado o mês inteiro',
          'Por assinatura fixa por usuário, como no SaaS',
          'Por cabo de rede instalado, em valor único'
        ], 'Função sob demanda é cobrada por execução. Servidor ligado o mês inteiro é tempo, assinatura por usuário é SaaS e cabo instalado não é forma de cobrança em nuvem.'),
        mcq('q3', 'Uma empresa guarda 500 GB de backups antigos que ninguém consulta mais. Qual é o efeito na conta?', 'd', [
          'Não geram cobrança, porque ninguém os acessa',
          'Geram cobrança só no dia em que forem criados',
          'Geram cobrança quando forem baixados da nuvem, não enquanto ficam guardados',
          'Eles continuam gerando cobrança de armazenamento enquanto existirem'
        ], 'O armazenamento é cobrado por GB guardado, por mês, acessado ou não. Apagar o que não é necessário reduz a conta (respeitando regras de retenção).'),
        fill('q4', 'Complete: a cobrança por quantidade de dados que SAEM do provedor para a internet é a cobrança por ___ de dados.', `cobranca = "___ de dados"  # saída de dados para a internet`, ['transferência', 'transferencia'], 'A transferência de saída é uma cobrança comum e pode surpreender em serviços que entregam muitos dados, como vídeos.'),
        mcq('q5', 'Na conta fictícia, o armazenamento foram 200 GB a U$ 0,02 por GB-mês. Qual foi o custo?', 'b', [
          'U$ 40,00, porque 200 x 0,2 = 40',
          'U$ 4,00, porque 200 x 0,02 = 4',
          'U$ 0,40, porque 200 x 0,002 = 0,40',
          'U$ 10,00, porque 200 / 20 = 10'
        ], 'A multiplicação de 200 GB por 0,02 dá 4,00, valor que a saída exibiu. As outras contas usam preços ou operações errados.'),
        mcq('q6', 'Uma empresa lança um serviço que entrega muitos vídeos e a conta de transferência dispara. O que explica isso?', 'c', [
          'A entrada de dados é o item mais caro da conta, acima de armazenamento e processamento',
          'O armazenamento dos vídeos é cobrado só quando alguém assiste',
          'A saída é cobrada por GB, e muito volume gera muita saída',
          'A assinatura de SaaS aumenta sozinha a cada novo espectador'
        ], 'Entrega de muitos dados significa muita saída, e ela é cobrada por GB. As outras explicações misturam modelos de cobrança diferentes.'),
        mcq('q7', 'Qual prática ajuda a evitar surpresas na conta?', 'a', [
          'Estimar o custo antes de lançar e acompanhar os gastos por meio de alertas',
          'Esperar chegar a fatura do fim do mês para só então olhar os custos',
          'Manter os recursos ligados o mês inteiro para garantir desempenho constante',
          'Escolher o serviço mais barato sem conferir como ele é cobrado'
        ], 'Estimar e acompanhar permite reagir cedo. Olhar só no fim do mês, deixar tudo ligado e ignorar a unidade de cobrança levam a contas inesperadas.'),
        fill('q8', 'Complete: a conta total da simulação, somando as quatro cobranças, foi U$ ___ fictícios.', `total = 15.00 + 4.00 + 4.00 + 60.00  # resultado: ___`, ['83.00', '83', '83,00'], 'Somando 15, 4, 4 e 60, obtém-se 83,00, o total mostrado na saída.')
      ]
    },
    {
      id: 'mnb-28-desperdicio-e-boas-praticas-de-custo',
      title: 'Desperdício e boas práticas de custo',
      goal: 'Identificar as fontes mais comuns de desperdício na nuvem e aplicar boas práticas como etiquetas, orçamentos e alertas, com uma simulação executada.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Nuvem não significa barato automaticamente',
            'Como a nuvem é fácil de usar, também é fácil gastar sem perceber. Um recurso criado em um minuto pode ficar cobrando por meses. Desperdício é pagar por algo que não gera valor. As três fontes mais comuns: recursos esquecidos ligados, recursos superdimensionados e recursos sem dono identificado. Cuidar do custo faz parte de operar bem na nuvem; a prática costuma ser chamada de gestão financeira da nuvem (FinOps).'
          ),
          sl(
            'Recursos esquecidos',
            'Um servidor criado para um teste e nunca desligado, um disco que sobrou depois de apagar a máquina, um backup antigo que ninguém usa: tudo continua sendo cobrado enquanto existir. Em ambientes de teste e desenvolvimento isso é muito comum. Ações: desligar o que não está em uso (inclusive fora do horário de trabalho, quando possível), apagar o que não é mais necessário (respeitando regras de retenção) e revisar a lista de recursos de tempos em tempos.'
          ),
          sl(
            'Superdimensionamento',
            'Superdimensionar é escolher um recurso maior do que o trabalho exige, por exemplo uma máquina grande que passa quase todo o tempo com o processador a 5% de uso. Você paga pelo tamanho, não pelo uso. A boa prática é medir o uso real e ajustar o tamanho para mais perto do necessário (em inglês, right-sizing), com margem para picos. Erro oposto: reduzir demais e deixar o sistema lento; meça antes de mudar.'
          ),
          sl(
            'Etiquetas, orçamentos e alertas',
            'Etiquetas (tags) são rótulos como projeto, equipe ou ambiente colocados nos recursos. Servem para saber quem é o dono de cada gasto e dividir a conta. Um recurso sem etiqueta é um recurso sem dono. Orçamento é um limite de gasto que você define para um período; alertas avisam quando o gasto estimado passa de certo percentual dele (por exemplo, 80%). Importante: um alerta avisa, mas não necessariamente desliga nada sozinho; alguém precisa agir. Nunca use dados pessoais nos nomes de etiquetas ou de recursos.'
          ),
          sl(
            'Simulação executada',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. A lista "recursos" descreve quatro recursos fictícios com custo por dia, uso de processador em porcentagem e etiqueta (None quer dizer sem etiqueta). O laço soma o custo diário e imprime avisos: sem etiqueta, parado (uso 0%) ou com uso baixo (abaixo de 10%). Depois multiplica por 30 para estimar o mês e compara com 80% do orçamento.',
            `recursos = [
    {"nome": "servidor-loja", "custo_dia": 4.0, "uso_cpu": 55, "tag": "loja"},
    {"nome": "servidor-teste-antigo", "custo_dia": 4.0, "uso_cpu": 0, "tag": "loja"},
    {"nome": "servidor-relatorios", "custo_dia": 16.0, "uso_cpu": 6, "tag": "financeiro"},
    {"nome": "disco-sem-dono", "custo_dia": 1.5, "uso_cpu": 0, "tag": None},
]
orcamento_mensal = 300.0

total_dia = 0
for r in recursos:
    total_dia += r["custo_dia"]
    if r["tag"] is None:
        print(r["nome"], "-> SEM etiqueta: ninguém sabe quem paga")
    if r["uso_cpu"] == 0:
        print(r["nome"], "-> parado, possível recurso esquecido")
    elif r["uso_cpu"] < 10:
        print(r["nome"], "-> uso baixo, possível superdimensionamento")
mes = total_dia * 30
print("gasto estimado no mês: U$", mes)
if mes > orcamento_mensal * 0.8:
    print("ALERTA: passou de 80% do orçamento de U$", orcamento_mensal)`
          ),
          sl(
            'Saída real e leitura',
            'Saída obtida ao executar o código (determinística). O servidor de teste antigo está parado: candidato a desligar. O de relatórios usa só 6% do processador e custa 16 por dia: candidato a reduzir de tamanho. O disco não tem etiqueta: ninguém sabe a quem cobrar. O total diário de 25,5 vira 765,0 no mês, mais que 80% do orçamento fictício de 300, e o alerta disparou. Repare que o programa só avisa; decidir o que fazer é com as pessoas.',
            `servidor-teste-antigo -> parado, possível recurso esquecido
servidor-relatorios -> uso baixo, possível superdimensionamento
disco-sem-dono -> SEM etiqueta: ninguém sabe quem paga
disco-sem-dono -> parado, possível recurso esquecido
gasto estimado no mês: U$ 765.0
ALERTA: passou de 80% do orçamento de U$ 300.0`
          ),
          sl(
            'Checklist de boas práticas',
            'Etiquetar todo recurso com dono e finalidade. Definir orçamentos e alertas por projeto. Revisar periodicamente recursos parados e subutilizados. Ajustar o tamanho ao uso real. Desligar ambientes de teste fora do horário, quando possível. Apagar o que não é mais necessário, respeitando backup, retenção e a LGPD (dados pessoais não devem ficar além da finalidade). Registrar mudanças sem dados pessoais. Cuidar de custo é também cuidar de segurança: recurso esquecido costuma ficar sem atualização e sem monitoramento.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um recurso esquecido na nuvem?', 'b', [
          'Um recurso que foi apagado e por isso não pode mais ser cobrado',
          'Um recurso que segue cobrando mesmo sem ter mais utilidade',
          'Um recurso que está em uso intenso e por isso custa mais',
          'Um recurso que só existe na nuvem privada de uma empresa'
        ], 'Recurso esquecido continua cobrando sem gerar valor, como um servidor de teste que ninguém desligou. Apagado não cobra, uso intenso é outro caso e o problema existe em qualquer modelo.'),
        mcq('q2', 'Uma máquina grande passa o mês com uso de processador por volta de 5%. Como se chama o problema?', 'd', [
          'Subdimensionamento, pois a máquina é pequena demais para o trabalho',
          'Elasticidade, pois a capacidade se ajusta sozinha para menos',
          'Lock-in, pois a máquina está presa a um provedor',
          'Superdimensionamento: o tamanho é maior que o trabalho exige'
        ], 'Pagar por mais capacidade do que a carga exige é superdimensionamento. Subdimensionar seria o oposto, elasticidade exige ajuste automático e lock-in é dependência de provedor.'),
        mcq('q3', 'Para que servem as etiquetas (tags) nos recursos?', 'c', [
          'Para aumentar a velocidade do processador dos recursos etiquetados',
          'Para impedir que o recurso seja alcançado pela internet',
          'Identificar o dono de cada gasto e dividir custos por projeto',
          'Para substituir a necessidade de definir orçamentos'
        ], 'Etiquetas dão dono e contexto ao recurso. Não alteram desempenho, não substituem regras de rede e não substituem orçamentos.'),
        fill('q4', 'Complete: o limite de gasto definido para um período, que gera alertas ao ser aproximado, é o ___.', `limite = "___"  # valor máximo de gasto planejado`, ['orçamento', 'orcamento'], 'O orçamento é o limite de gasto; os alertas avisam quando o gasto estimado se aproxima ou o ultrapassa.'),
        mcq('q5', 'Na simulação, por que o alerta foi disparado?', 'd', [
          'Porque algum recurso estava sem etiqueta, e isso dispara o alerta de custo',
          'Porque o orçamento de 300 era maior que o gasto estimado do mês',
          'Porque o uso do processador do servidor da loja chegou a 55%',
          'Porque o gasto estimado de 765 passou de 80% do orçamento de 300'
        ], 'O programa comparou o gasto do mês com 80% do orçamento (240) e 765 é maior. A falta de etiqueta só gerou outro aviso, o orçamento era menor que o gasto e o uso de 55% não entra na regra do alerta.'),
        mcq('q6', 'Um alerta de orçamento disparou. O que se pode afirmar?', 'a', [
          'Apenas avisa; alguém precisa agir, salvo automação criada para isso',
          'Ele desliga sozinho os recursos do projeto, sem configuração prévia',
          'Ele reduz o preço dos recursos até caber no orçamento',
          'Ele apaga os dados que causaram o gasto excessivo'
        ], 'Alertas informam. Desligar recursos exigiria uma automação própria; alertas não alteram preços nem apagam dados.'),
        mcq('q7', 'Qual é um cuidado ao reduzir o tamanho de um recurso superdimensionado?', 'b', [
          'Reduzir ao menor tamanho disponível imediatamente, sem medir nada',
          'Medir o uso real antes de reduzir e manter margem para picos',
          'Aumentar o tamanho para garantir folga contra lentidão',
          'Desligar o recurso sem avisar a equipe que depende dele'
        ], 'O ajuste deve se basear em medição, com margem para picos. Reduzir ao mínimo sem medir pode causar lentidão; aumentar contraria o objetivo e desligar sem avisar gera falhas.'),
        fill('q8', 'Complete: um recurso sem ___ não tem dono identificado, o que dificulta saber a quem cobrar o gasto.', `recurso_sem_dono = "sem ___"  # tag em português`, ['etiqueta', 'etiquetas'], 'A etiqueta identifica dono e finalidade; sem ela, ninguém sabe a quem atribuir o custo.')
      ]
    },
    {
      id: 'mnb-29-responsabilidade-compartilhada',
      title: 'Responsabilidade compartilhada',
      goal: 'Saber o que o provedor cuida e o que continua sendo do cliente em IaaS, PaaS e SaaS, e evitar o erro de achar que a nuvem cuida de tudo.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quem cuida de quê?',
            'Quando você contrata um serviço de nuvem, a segurança e a operação são divididas entre duas partes: o provedor (a empresa que oferece o serviço) e o cliente (você ou a sua organização). Essa divisão se chama modelo de responsabilidade compartilhada. Ela existe porque o provedor controla a estrutura que você não vê (prédios, equipamentos), mas só você sabe quais dados guarda, quem deve acessá-los e como o serviço foi configurado. Analogia: ao alugar um apartamento, o prédio cuida da portaria e da estrutura, mas fechar a porta do seu apartamento é com você.'
          ),
          sl(
            'Segurança DA nuvem e segurança NA nuvem',
            'Uma forma simples de lembrar: o provedor cuida da segurança DA nuvem, isto é, do datacenter (o prédio com os servidores), da energia, dos equipamentos e da virtualização. O cliente cuida da segurança NA nuvem: dos dados que coloca lá, de quem tem acesso (contas e senhas) e de como configura cada serviço. Mesmo no melhor datacenter do mundo, um arquivo configurado como público continua público: a configuração é do cliente.'
          ),
          sl(
            'Como fica em IaaS',
            'IaaS (infraestrutura como serviço) entrega máquinas virtuais e rede: você recebe o equivalente a um computador vazio. O provedor cuida do datacenter, do hardware e da virtualização. Todo o resto é seu: o sistema operacional (Windows, Linux...) e suas atualizações, os programas instalados, os dados e as contas de acesso. Exemplo: se uma falha conhecida no sistema operacional da sua máquina virtual não for corrigida, o provedor não vai corrigir por você.'
          ),
          sl(
            'Como fica em PaaS',
            'PaaS (plataforma como serviço) entrega um ambiente pronto para rodar o seu programa. O provedor passa a cuidar também do sistema operacional e da plataforma de execução, inclusive as atualizações deles. Você cuida do seu código, da configuração da aplicação, dos dados e das contas de acesso. Exemplo: você publica o site e não se preocupa em atualizar o sistema do servidor, mas continua responsável por um erro de segurança escrito no seu próprio código.'
          ),
          sl(
            'Como fica em SaaS',
            'SaaS (software como serviço) é o aplicativo pronto, como um serviço de e-mail ou de planilhas online. O provedor cuida de quase tudo: da aplicação, do sistema e da infraestrutura. Mesmo assim, ficam com o cliente os dados que ele coloca lá, quem tem conta, a força das senhas, o uso da autenticação multifator e as opções de compartilhamento. Exemplo: se um funcionário usa uma senha fraca e a conta é invadida, a responsabilidade pela senha era do cliente, não do provedor.'
          ),
          sl(
            'Quadro de responsabilidades em Python',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: camadas é uma lista com as seis camadas, de cima para baixo. quadro é um dicionário: para cada modelo, uma sequência de letras na mesma ordem das camadas (C = cliente, P = provedor). O primeiro print escreve o cabeçalho; o for percorre cada camada e monta a linha com a letra de cada modelo (quadro[modelo][i]). O último for usa resp.count("C") para contar quantas camadas ficam com o cliente. Repare que dados e acessos são C nos três modelos e que o número de camadas do cliente diminui de IaaS para SaaS. Este quadro é uma simplificação: confira o que vale em cada serviço na documentação do provedor.',
            `# Simulação didática: quem cuida de cada camada (C = cliente, P = provedor)
camadas = [
    "Dados e conteúdo",
    "Contas e acessos",
    "Aplicação",
    "Sistema operacional",
    "Virtualização e hardware",
    "Datacenter físico",
]
quadro = {"IaaS": "CCCCPP", "PaaS": "CCCPPP", "SaaS": "CCPPPP"}

print(f"{'Camada':<26}" + "".join(f"{m:<6}" for m in quadro))
for i, camada in enumerate(camadas):
    linha = f"{camada:<26}"
    for modelo in quadro:
        linha += f"{quadro[modelo][i]:<6}"
    print(linha)

for modelo, resp in quadro.items():
    print(modelo, "- camadas do cliente:", resp.count("C"), "de", len(resp))

# Saída real desta execução (Python 3):
# Camada                    IaaS  PaaS  SaaS  
# Dados e conteúdo          C     C     C     
# Contas e acessos          C     C     C     
# Aplicação                 C     C     P     
# Sistema operacional       C     P     P     
# Virtualização e hardware  P     P     P     
# Datacenter físico         P     P     P     
# IaaS - camadas do cliente: 4 de 6
# PaaS - camadas do cliente: 3 de 6
# SaaS - camadas do cliente: 2 de 6`
          ),
          sl(
            'Erros comuns: “a nuvem cuida de tudo”',
            'O erro mais frequente é achar que contratar nuvem transfere toda a responsabilidade. Casos típicos: deixar um armazenamento aberto ao público por engano; não ativar a autenticação multifator; supor que existe backup sem nunca ter verificado; não revisar quem tem acesso. Quase todos são problemas de configuração e de acesso, que ficam do lado do cliente em qualquer modelo. Antes de usar um serviço, leia a documentação do provedor sobre a divisão de responsabilidades daquele serviço específico e anote o que sobra para você.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa usa uma máquina virtual (IaaS) e uma falha conhecida do sistema operacional não foi corrigida. De quem é a responsabilidade de aplicar a atualização?', 'a', [
          'Do cliente, pois em IaaS o sistema operacional da máquina virtual fica sob sua responsabilidade',
          'Do provedor, pois ele é dono do hardware onde a máquina virtual roda e deve manter tudo atualizado',
          'Dividida em partes iguais, pois o contrato de nuvem costuma tirar do cliente a obrigação de manutenção',
          'De ninguém, pois sistemas operacionais em máquinas virtuais não recebem atualizações de segurança'
        ], 'Em IaaS o provedor cuida de datacenter, hardware e virtualização; o sistema operacional e suas atualizações são do cliente. As outras opções atribuem ao provedor ou a ninguém uma tarefa que fica com quem administra a máquina.'),
        mcq('q2', 'Em PaaS, qual das tarefas abaixo continua com o cliente?', 'b', [
          'Atualizar o sistema operacional do servidor que executa a aplicação',
          'Corrigir um erro de segurança escrito no próprio código da aplicação',
          'Manter os equipamentos e a energia do datacenter funcionando',
          'Cuidar da virtualização que divide o servidor físico em vários ambientes'
        ], 'Em PaaS o provedor assume sistema operacional, plataforma, virtualização e datacenter. O código e a configuração da aplicação seguem sendo do cliente.'),
        mcq('q3', 'Um funcionário usa um serviço de e-mail em nuvem (SaaS) com uma senha muito fraca e a conta é invadida. Qual a leitura correta?', 'd', [
          'O provedor responde sozinho, porque em SaaS tudo é gerenciado por ele, inclusive as senhas dos usuários',
          'Ninguém tem responsabilidade, pois contas invadidas são um risco inevitável do uso de qualquer serviço',
          'A responsabilidade é do fabricante do computador do funcionário, pois a senha foi digitada nele',
          'A força da senha e a ativação da autenticação multifator ficam com o cliente, mesmo em SaaS'
        ], 'Mesmo em SaaS ficam com o cliente os dados, as contas e as senhas. O provedor cuida do software e da infraestrutura, mas não escolhe a senha de cada pessoa.'),
        fill('q4', 'Complete: em qualquer modelo de serviço, os dados colocados na nuvem continuam sendo responsabilidade de quem contrata, o ___.', `Dados e acessos = responsabilidade do ___`, ['cliente', 'contratante'], 'Dados e acessos são do cliente em IaaS, PaaS e SaaS; o provedor cuida da estrutura.'),
        mcq('q5', 'No quadro executado na aula, qual modelo deixa mais camadas sob responsabilidade do cliente?', 'c', [
          'PaaS, com 4 das 6 camadas',
          'SaaS, com 4 das 6 camadas',
          'IaaS, com 4 das 6 camadas',
          'Os três modelos deixam o mesmo número de camadas'
        ], 'A saída mostrou IaaS com 4 camadas do cliente, PaaS com 3 e SaaS com 2: quanto mais pronto o serviço, menos camadas sobram para o cliente.'),
        mcq('q6', 'Uma loja deixou um armazenamento com dados de clientes aberto ao público por engano e os dados vazaram. O datacenter do provedor estava perfeito. De quem foi a falha?', 'd', [
          'Do provedor, pois um datacenter bem protegido deveria impedir qualquer configuração aberta feita pelo cliente',
          'Do órgão regulador, que deveria ter bloqueado o serviço antes do vazamento',
          'De ninguém, pois a segurança física do datacenter foi mantida e isso encerra a questão',
          'Da loja, pois a configuração de acesso do armazenamento é responsabilidade do cliente'
        ], 'Segurança DA nuvem (datacenter) é do provedor, mas segurança NA nuvem, como configurar acesso, é do cliente. A configuração pública foi uma decisão do lado do cliente.'),
        mcq('q7', 'Uma gestora afirma: “contratamos nuvem, então o provedor faz backup de tudo e cuida de tudo”. Qual a melhor resposta?', 'a', [
          'Conferir no contrato e na documentação o que cada serviço cobre, pois backup costuma sobrar para o cliente',
          'Concordar, pois o contrato de nuvem transfere ao provedor a guarda e a recuperação dos dados do cliente',
          'Discordar, pois provedores de nuvem costumam não oferecer recursos de backup ou de recuperação de dados',
          'Aceitar sem conferir, pois detalhes de responsabilidade só interessam à equipe de tecnologia'
        ], 'Cada serviço tem sua divisão de responsabilidades, e backup é um ponto clássico de mal-entendido. A atitude certa é verificar o que está coberto em vez de presumir.'),
        fill('q8', 'Complete: a segurança do prédio do datacenter, dos equipamentos e da energia é responsabilidade do ___.', `Camadas físicas (datacenter) = responsabilidade do ___`, ['provedor', 'fornecedor'], 'O datacenter físico é estrutura do provedor, a segurança DA nuvem.')
      ]
    },
    {
      id: 'mnb-30-seguranca-basica-na-nuvem',
      title: 'Segurança básica na nuvem',
      goal: 'Aplicar o básico que evita a maioria dos problemas: senhas fortes, autenticação multifator, atualizações, cuidado com configurações públicas e o que fazer se algo for exposto.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que o básico importa',
            'Grande parte dos problemas de segurança na nuvem não vem de ataques sofisticados, e sim de falhas simples: senha fraca, conta sem proteção extra, sistema desatualizado e configuração aberta por engano. Como a nuvem é acessada pela internet, um erro de configuração pode deixar um recurso visível para qualquer pessoa. Boa notícia: o básico bem feito reduz muito o risco, e é responsabilidade do cliente (lição anterior).'
          ),
          sl(
            'Senhas fortes',
            'Uma senha forte é longa e difícil de adivinhar: uma frase de várias palavras sem relação entre si costuma ser melhor que uma palavra curta com símbolos. Regras práticas: não reutilize a mesma senha em serviços diferentes (se um vazar, os outros caem junto), não use dados pessoais óbvios (data de nascimento, nome de animal) e use um gerenciador de senhas, programa que guarda senhas únicas e longas para você. Não compartilhe senha por mensagem nem anote em local visível.'
          ),
          sl(
            'Autenticação multifator (MFA)',
            'A autenticação multifator (MFA) exige duas ou mais provas de identidade, de tipos diferentes: algo que você sabe (senha), algo que você tem (um aplicativo no celular ou uma chave física) ou algo que você é (impressão digital). Se a senha vazar, a pessoa mal-intencionada ainda precisa do segundo fator, que ela não tem. Por isso o MFA é uma das medidas mais valiosas, principalmente em contas de administrador, que têm poder sobre tudo. Erro comum: ativar o MFA só para alguns usuários e deixar de fora as contas mais poderosas.'
          ),
          sl(
            'Atualizações',
            'Programas e sistemas têm falhas descobertas com o tempo, e os fabricantes publicam correções chamadas atualizações (ou patches). Quem não atualiza continua com falhas conhecidas que qualquer pessoa pode tentar explorar. Em IaaS você atualiza o sistema operacional da sua máquina; em PaaS e SaaS o provedor atualiza a plataforma, mas você ainda atualiza o seu código e as bibliotecas que ele usa. Dica: ative atualizações automáticas quando possível e teste antes em um ambiente separado se o sistema for crítico.'
          ),
          sl(
            'Configuração pública por engano e segredos',
            'Muitos serviços têm um interruptor de acesso: um armazenamento de arquivos pode ser privado (só quem tem permissão) ou público (qualquer pessoa com o endereço). Deixá-lo público por engano é uma das causas mais comuns de exposição de dados. A regra é começar privado e liberar somente o necessário. Outro erro clássico é colocar segredos (senhas, chaves de acesso) dentro do código ou de repositórios: quem tiver acesso ao código passa a ter acesso ao serviço. Guarde segredos em um cofre de segredos e, em exemplos, use marcadores como <CHAVE-DE-ACESSO>.'
          ),
          sl(
            'Um auditor simples de configuração',
            'Simulação didática em Python puro, com configuração totalmente fictícia: o conceito é o mesmo, as ferramentas reais são muito mais completas. Linha a linha: config_insegura e config_corrigida são dicionários com cinco ajustes. regras é uma lista de pares (descrição, teste); cada teste é uma função curta (lambda) que recebe a configuração e devolve verdadeiro ou falso. A função auditar percorre as regras, imprime [OK] ou [FALHA] e conta as falhas. Os dois últimos comandos auditam as duas configurações. Observe que cada falha da primeira tem uma correção correspondente na segunda: ao mostrar uma configuração insegura, mostre também como corrigi-la.',
            `# Auditor simples de configuração (tudo fictício; simulação didática)
config_insegura = {
    "armazenamento_publico": True,
    "mfa_administradores": False,
    "tamanho_minimo_senha": 6,
    "atualizacoes_automaticas": False,
    "segredo_no_codigo": True,
}
config_corrigida = {
    "armazenamento_publico": False,
    "mfa_administradores": True,
    "tamanho_minimo_senha": 12,
    "atualizacoes_automaticas": True,
    "segredo_no_codigo": False,
}
regras = [
    ("Armazenamento não deve ser público", lambda c: not c["armazenamento_publico"]),
    ("Administradores usam autenticação multifator", lambda c: c["mfa_administradores"]),
    ("Senha com pelo menos 12 caracteres", lambda c: c["tamanho_minimo_senha"] >= 12),
    ("Atualizações aplicadas", lambda c: c["atualizacoes_automaticas"]),
    ("Segredos fora do código", lambda c: not c["segredo_no_codigo"]),
]

def auditar(nome, config):
    print("Auditoria:", nome)
    falhas = 0
    for descricao, regra in regras:
        ok = regra(config)
        print("  [OK]    " if ok else "  [FALHA] ", descricao)
        if not ok:
            falhas += 1
    print("  Total de falhas:", falhas)

auditar("configuração insegura", config_insegura)
auditar("configuração corrigida", config_corrigida)

# Saída real desta execução (Python 3):
# Auditoria: configuração insegura
#   [FALHA]  Armazenamento não deve ser público
#   [FALHA]  Administradores usam autenticação multifator
#   [FALHA]  Senha com pelo menos 12 caracteres
#   [FALHA]  Atualizações aplicadas
#   [FALHA]  Segredos fora do código
#   Total de falhas: 5
# Auditoria: configuração corrigida
#   [OK]     Armazenamento não deve ser público
#   [OK]     Administradores usam autenticação multifator
#   [OK]     Senha com pelo menos 12 caracteres
#   [OK]     Atualizações aplicadas
#   [OK]     Segredos fora do código
#   Total de falhas: 0`
          ),
          sl(
            'E se algo for exposto?',
            'Se você descobrir que um dado ou uma credencial ficou exposto, siga uma ordem simples. 1) Contenha: torne o recurso privado e desative ou troque a credencial exposta na hora. 2) Preserve: guarde os registros (logs) para entender o que foi acessado, sem apagá-los. 3) Avise: informe o responsável de segurança e, se houver dados pessoais, a pessoa responsável pela privacidade, que decidirá sobre comunicações exigidas, conforme orientação jurídica. 4) Corrija a causa e revise outras configurações parecidas. 5) Aprenda: registre o que houve para que não se repita. Esconder o incidente só piora a situação.'
          )
        ]
      },
      questions: [
        mcq('q1', 'A senha de uma conta de administrador vazou, mas a conta usa autenticação multifator. Por que o risco cai bastante?', 'b', [
          'O vazamento de senhas não afeta contas administrativas, pois elas usam outra forma de login',
          'Quem tem só a senha ainda precisa do segundo fator, que fica com o dono da conta',
          'O provedor troca automaticamente a senha vazada antes que alguém consiga usá-la',
          'O segundo fator substitui a senha, que deixa de ser exigida depois da ativação'
        ], 'O MFA exige provas de tipos diferentes. Com a senha vazada, a pessoa mal-intencionada ainda não tem algo que o dono possui ou é.'),
        mcq('q2', 'Qual destas práticas de senha é mais adequada?', 'c', [
          'A mesma senha curta, com alguns símbolos, repetida nos serviços para facilitar a memorização',
          'Uma senha baseada na data de nascimento, trocando só o último dígito a cada mudança',
          'Uma frase longa e única para cada serviço, guardada em um gerenciador de senhas',
          'Uma senha forte compartilhada pela equipe em um grupo de mensagens para facilitar o acesso'
        ], 'Senhas longas e únicas limitam o estrago se uma vazar, e o gerenciador resolve a memorização. Reutilizar, usar dados pessoais ou compartilhar por mensagem aumenta o risco.'),
        mcq('q3', 'Por que aplicar atualizações (patches) é importante?', 'd', [
          'Elas mudam a aparência dos programas e não têm relação com a segurança dos dados',
          'Elas tornam o MFA desnecessário nos sistemas que já foram atualizados nas últimas semanas',
          'Elas são tarefa exclusiva do provedor em qualquer modelo de serviço, inclusive em IaaS',
          'Elas corrigem falhas já conhecidas, que ficam fáceis de explorar em sistemas desatualizados'
        ], 'Atualizações corrigem falhas descobertas após o lançamento. Quem não atualiza fica exposto a problemas já públicos, e em IaaS ou no código próprio a tarefa é do cliente.'),
        fill('q4', 'Complete: MFA significa autenticação ___ (usa mais de uma prova de identidade).', `MFA = autenticação ___`, ['multifator', 'multi-fator', 'multi fator'], 'MFA é a sigla de autenticação multifator: mais de um fator de identidade.'),
        mcq('q5', 'O auditor da aula apontou armazenamento_publico: True como falha. Qual a correção adequada?', 'c', [
          'Manter público e avisar os usuários de que não devem divulgar o endereço',
          'Remover a regra do auditor, já que a falha só aparece porque ele existe',
          'Torná-lo privado e liberar acesso só a quem precisa, por identidade',
          'Ativar a autenticação multifator nas contas e manter o armazenamento aberto ao público'
        ], 'O princípio é começar privado e liberar somente o necessário. Um endereço “secreto” não é proteção, e o MFA protege contas de pessoas, não torna aceitável um recurso aberto.'),
        mcq('q6', 'Você descobre que um arquivo com dados de clientes ficou público. Qual é a primeira ação mais adequada?', 'b', [
          'Apagar os registros de acesso para que ninguém descubra o problema',
          'Restringir o acesso na hora e preservar os registros para investigar o que foi acessado',
          'Esperar o fim da semana para reunir a equipe antes de mexer em qualquer configuração',
          'Avisar só depois de corrigir tudo, sem registrar o que ocorreu para não gerar alarme'
        ], 'Primeiro se contém o problema; os registros são necessários para entender o alcance. Apagar logs ou adiar ações aumenta o dano e esconde o incidente.'),
        mcq('q7', 'Um desenvolvedor colocou a chave de acesso de um serviço direto no código. Qual o problema?', 'a', [
          'Quem vir o código passa a acessar o serviço; o segredo deve ficar em um cofre',
          'Não há problema, pois chaves dentro do código ficam protegidas automaticamente pelo provedor',
          'O código fica mais lento, pois chaves ocupam muito espaço na memória do programa',
          'A chave só funciona uma vez, por isso é preciso gerar uma nova a cada execução'
        ], 'Segredos no código se espalham com ele (repositórios, cópias). O correto é um cofre de segredos, com marcadores nos exemplos.'),
        fill('q8', 'Complete: na configuração corrigida, o valor do ajuste armazenamento_publico é ___.', `armazenamento_publico = ___`, ['false', 'falso'], 'Corrigido, o armazenamento deixa de ser público: armazenamento_publico passa a False.')
      ]
    },
    {
      id: 'mnb-31-identidade-e-acesso-visao-inicial',
      title: 'Identidade e acesso (visão inicial)',
      goal: 'Entender usuários, grupos, papéis, privilégio mínimo e contas de serviço, e como um sistema decide o que cada identidade pode fazer.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Quem é você e o que pode fazer',
            'Identidade e acesso (em inglês IAM) é o conjunto de regras que define quem pode entrar em um serviço e o que cada um pode fazer ali. Há duas perguntas diferentes. Autenticação: quem é você? (senha, MFA). Autorização: o que você tem permissão de fazer? (ler, escrever, apagar, administrar). Analogia: o crachá na portaria prova quem você é; as portas que ele abre dizem o que você pode fazer. Entrar com sucesso não significa poder tudo.'
          ),
          sl(
            'Usuários e grupos',
            'Um usuário é a identidade de uma pessoa (ou de um programa) no serviço. Dar permissões usuário por usuário vira bagunça quando a empresa cresce. Por isso se usam grupos: conjuntos de usuários com as mesmas permissões, como financeiro, suporte ou administradores. A pessoa entra no grupo e recebe as permissões dele; se mudar de setor, troca de grupo. Assim é mais fácil dar acesso, retirar acesso e conferir quem pode o quê.'
          ),
          sl(
            'Papéis e permissões',
            'Uma permissão é uma autorização específica, como ler faturas ou escrever chamados. Um papel (role) é um conjunto de permissões que pode ser atribuído a quem precisa dele, às vezes só por um período. Exemplo: o papel “leitor de relatórios” permite apenas ler relatórios. Nomes variam entre provedores, mas a ideia é a mesma: em vez de pensar em cada permissão solta, você pensa em funções de trabalho.'
          ),
          sl(
            'Privilégio mínimo',
            'O princípio do privilégio mínimo diz: cada pessoa ou programa deve ter somente as permissões necessárias para o seu trabalho, e nada além disso. Exemplo: quem só precisa consultar relatórios não deve poder apagar bancos de dados. Vantagem: se uma conta for invadida ou usada por engano, o estrago fica limitado ao que ela podia fazer. Erro comum: dar poder de administrador para todo mundo “para não dar erro”. Também vale revisar os acessos de tempos em tempos e retirar o que não é mais necessário.'
          ),
          sl(
            'Contas de serviço',
            'Programas também precisam acessar recursos: um robô que gera relatórios todas as noites, por exemplo. Para isso se usa uma conta de serviço: uma identidade criada para um programa, e não para uma pessoa. Boas práticas: dar a ela só as permissões necessárias, guardar suas credenciais em um cofre de segredos (nunca no código), trocá-las de tempos em tempos e desativar a conta quando o programa deixar de existir. Uma conta de serviço com poder demais e credencial vazada é uma porta aberta.'
          ),
          sl(
            'Simulando permissões em Python',
            'Simulação didática em Python puro, com nomes fictícios: o conceito é o mesmo, os serviços reais são muito mais complexos. Linha a linha: grupos associa cada grupo a um conjunto (set) de permissões; usuarios diz em quais grupos cada pessoa está; contas_de_servico dá permissões diretas ao programa. A função permissoes junta as permissões de todos os grupos do usuário (o |= faz a união de conjuntos). A função pode devolve verdadeiro apenas se a ação estiver na lista: o que não está listado é negado. Depois testamos alguns pedidos. Note que o robô só lê faturas, o suporte não gerencia usuários e um nome desconhecido não pode nada.',
            `# Simulação didática de identidade e acesso (nomes e permissões fictícios)
grupos = {
    "financeiro": {"ler:faturas"},
    "suporte": {"ler:chamados", "escrever:chamados"},
    "admins": {"ler:faturas", "ler:chamados", "escrever:chamados", "gerenciar:usuarios"},
}
usuarios = {"ana": ["financeiro"], "bruno": ["suporte"], "carla": ["admins"]}
contas_de_servico = {"robo-relatorio": {"ler:faturas"}}

def permissoes(nome):
    if nome in contas_de_servico:
        return contas_de_servico[nome]
    permitido = set()
    for grupo in usuarios.get(nome, []):
        permitido |= grupos[grupo]
    return permitido

def pode(nome, acao):
    return acao in permissoes(nome)  # o que não está listado é negado

testes = [
    ("ana", "ler:faturas"),
    ("ana", "ler:chamados"),
    ("bruno", "escrever:chamados"),
    ("bruno", "gerenciar:usuarios"),
    ("robo-relatorio", "ler:faturas"),
    ("robo-relatorio", "escrever:chamados"),
    ("visitante", "ler:faturas"),
]
for nome, acao in testes:
    print(f"{nome:<15} {acao:<20}", "PERMITIDO" if pode(nome, acao) else "NEGADO")

# Saída real desta execução (Python 3):
# ana             ler:faturas          PERMITIDO
# ana             ler:chamados         NEGADO
# bruno           escrever:chamados    PERMITIDO
# bruno           gerenciar:usuarios   NEGADO
# robo-relatorio  ler:faturas          PERMITIDO
# robo-relatorio  escrever:chamados    NEGADO
# visitante       ler:faturas          NEGADO`
          ),
          sl(
            'Erros comuns e checklist',
            'Erros frequentes: todo mundo administrador; contas compartilhadas por várias pessoas (ninguém sabe quem fez o quê); ex-funcionários que continuam com acesso; chaves de acesso sem prazo e sem dono; permissões acumuladas por anos. Checklist rápido: use MFA, crie grupos por função, aplique privilégio mínimo, tenha uma conta de serviço por programa, retire acessos de quem saiu ou mudou de função e revise a lista periodicamente. Os registros de quem acessou o quê ajudam na auditoria, mas não devem conter dados pessoais desnecessários.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Maria entra no sistema com senha e código do celular. Depois o sistema decide que ela pode ler faturas, mas não apagá-las. Qual é o nome da segunda etapa?', 'b', [
          'Autenticação, que confirma o que a pessoa pode fazer depois de ter entrado',
          'Autorização, que define o que a pessoa pode fazer depois de identificada',
          'Criptografia, que embaralha as faturas para que Maria não consiga apagá-las',
          'Replicação, que cria cópias das faturas em outro local do provedor'
        ], 'Autenticação prova quem é; autorização define o que pode fazer. A decisão de ler mas não apagar é autorização.'),
        mcq('q2', 'Um estagiário só precisa consultar um relatório mensal. Qual permissão segue o privilégio mínimo?', 'c', [
          'Administrador do serviço, para que não encontre bloqueios durante o trabalho',
          'Leitura e escrita em vários relatórios da empresa, para não pedir ajuda depois',
          'Permissão de leitura desse relatório, sem poder editar ou apagar nada',
          'Sem permissão no serviço, com o relatório enviado por mensagem a cada mês'
        ], 'Privilégio mínimo é dar o necessário para a tarefa. Administrador ou escrita em tudo excede muito a necessidade, e nenhuma permissão impede o trabalho sem ganho de segurança.'),
        mcq('q3', 'Qual a vantagem principal de usar grupos em vez de dar permissões usuário por usuário?', 'd', [
          'Grupos dispensam o uso de senhas e de autenticação multifator pelos membros',
          'Grupos dão às pessoas as mesmas permissões que o administrador, para simplificar',
          'Grupos impedem a invasão de contas, pois dividem a responsabilidade entre os membros',
          'Ao mudar de setor, basta trocar de grupo, o que facilita dar e retirar acessos'
        ], 'Grupos centralizam as permissões por função, o que simplifica conceder, retirar e conferir acessos. Não substituem senha nem MFA e não impedem invasões.'),
        fill('q4', 'Complete: dar a cada pessoa somente o acesso necessário é o princípio do privilégio ___.', `Princípio do privilégio ___`, ['mínimo', 'minimo'], 'O princípio do privilégio mínimo limita o estrago de uma conta comprometida.'),
        mcq('q5', 'Na simulação, robo-relatorio tentou escrever:chamados e recebeu NEGADO. Por que isso aconteceu?', 'a', [
          'A conta só tem a permissão ler:faturas, e o que não está listado é negado',
          'O robô foi bloqueado por usar senha fraca durante o teste',
          'O sistema nega toda ação de escrita feita por programas, sem consultar permissões',
          'A permissão escrever:chamados existe, mas só funciona às sextas-feiras'
        ], 'A função pode só aprova ações presentes na lista de permissões da conta. O robô tem apenas ler:faturas, então a escrita é negada por padrão.'),
        mcq('q6', 'O que é uma conta de serviço?', 'c', [
          'A conta pessoal de um funcionário, usada também pelos programas da empresa',
          'Uma conta que cobra uma taxa de serviço do provedor a cada acesso realizado',
          'Uma identidade criada para um programa, com permissões limitadas ao necessário',
          'Um tipo de backup das contas dos usuários, guardado em outra região'
        ], 'Programas precisam de identidade própria, com poucas permissões e credenciais em cofre. Reaproveitar a conta de uma pessoa dificulta o controle e a auditoria.'),
        mcq('q7', 'Um ex-funcionário continua conseguindo entrar nos sistemas meses depois de sair. Qual falha isso revela?', 'b', [
          'Excesso de grupos, já que cada grupo cria um novo caminho de acesso para ex-membros',
          'Falta de revisão e retirada de acessos de quem muda de função ou sai da empresa',
          'Uso de privilégio mínimo, que mantém acessos antigos por segurança',
          'Falha do provedor, que deveria saber quem trabalha em cada empresa cliente'
        ], 'Cabe ao cliente remover acessos de quem saiu. O provedor não conhece o quadro de pessoas da empresa, e privilégio mínimo justamente pede retirar o que não é mais necessário.'),
        fill('q8', 'Complete: no código da simulação, o que não está na lista de permissões é ___.', `return acao in permissoes(nome)  # o que não está listado é ___`, ['negado', 'negada', 'proibido'], 'A política “negar por padrão” é a base do privilégio mínimo: só passa o que foi explicitamente permitido.')
      ]
    },
    {
      id: 'mnb-32-criptografia-e-backup',
      title: 'Criptografia e backup',
      goal: 'Distinguir dados em repouso e em trânsito, entender o papel das chaves, a diferença entre backup e replicação, a regra 3-2-1 e a importância de testar a restauração.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Criptografia em uma frase',
            'Criptografia é a técnica de embaralhar uma informação usando uma chave, de modo que só quem tem a chave correta consegue voltar ao conteúdo original. Pense num cofre: o conteúdo pode estar à vista de todos, mas ninguém o abre sem a chave. Neste curso você não vai implementar criptografia: ela é feita por serviços e programas já testados (não invente o seu próprio algoritmo). O que importa aqui é saber quando ela é usada e quem cuida das chaves.'
          ),
          sl(
            'Em trânsito e em repouso',
            'Dados em trânsito são os que estão viajando pela rede, por exemplo entre o seu navegador e o serviço de nuvem. A proteção típica é a conexão cifrada (o cadeado no navegador, HTTPS), que impede que alguém no meio do caminho leia ou altere o conteúdo. Dados em repouso são os que estão guardados, em um disco, um banco de dados ou um armazenamento de arquivos. A proteção é cifrar o que fica guardado, para que, se alguém obtiver acesso indevido ao disco ou a uma cópia, não consiga ler. Os dois tipos se complementam: proteger só um deixa o outro aberto.'
          ),
          sl(
            'As chaves',
            'A segurança da criptografia depende de a chave ficar protegida. Ponto 1: se a chave ficar guardada junto dos dados cifrados, quem acessar o lugar leva os dois e a proteção some. Ponto 2: quem controla a chave controla o acesso; alguns serviços deixam o provedor gerenciar as chaves para você e outros permitem que você gerencie as suas, e a documentação de cada serviço diz o que é possível. Ponto 3: se a chave se perder, os dados cifrados podem ficar perdidos, então a chave também precisa de proteção e de cópia segura. Chaves nunca vão no código; em exemplos usamos marcadores como <CHAVE>.'
          ),
          sl(
            'Backup não é replicação',
            'Backup é uma cópia guardada para poder voltar no tempo e recuperar dados perdidos, apagados por engano ou danificados. Replicação mantém uma ou mais cópias sempre iguais à original, para continuar funcionando se uma parte falhar (disponibilidade). O ponto-chave: como a replicação copia tudo o que acontece, se alguém apagar um arquivo por engano, ele também some na réplica. Já o backup guarda versões anteriores. Replicação protege contra falha de equipamento; backup protege também contra erro humano e dados corrompidos. Em geral, é preciso os dois.'
          ),
          sl(
            'A regra 3-2-1',
            'Uma regra simples e muito usada para backups é a 3-2-1: tenha 3 cópias dos dados (a original e duas de backup), em 2 tipos diferentes de armazenamento, com 1 cópia fora do local principal (em outra região ou local). A lógica é não depender de um único ponto de falha: um incêndio, um erro de configuração ou um programa malicioso não deve atingir todas as cópias ao mesmo tempo. Na nuvem, “fora do local” pode significar outra região ou outra conta de armazenamento, conforme as opções do serviço.',
            `Regra 3-2-1

3  cópias dos dados (original + 2 backups)
2  tipos diferentes de armazenamento
1  cópia fora do local principal`
          ),
          sl(
            'Teste de restauração',
            'Um backup que nunca foi restaurado é uma esperança, não uma garantia. Pode estar vazio, corrompido, incompleto ou cifrado com uma chave que ninguém mais tem. Por isso, de tempos em tempos, faça um teste de restauração: recuperar os dados em um ambiente separado e conferir se estão corretos e quanto tempo leva. Também defina por quanto tempo guardar cada backup: backups com dados pessoais devem ser protegidos (acesso restrito, cifrados) e eliminados quando não forem mais necessários, conforme a política da organização.'
          ),
          sl(
            'Erros comuns',
            'Erros frequentes: achar que a replicação substitui o backup; guardar a chave junto do dado cifrado; nunca testar a restauração; manter todas as cópias na mesma conta ou local; esquecer de proteger os backups, que têm os mesmos dados que o original; e guardar backups para sempre, sem política de eliminação. Cada serviço de nuvem oferece recursos diferentes de cópia e retenção: confirme na documentação do provedor, na versão em uso, o que está ativado por padrão.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Um arquivo está guardado de forma cifrada no armazenamento do provedor. Que tipo de proteção é essa?', 'a', [
          'Criptografia em repouso, que protege os dados enquanto estão guardados',
          'Criptografia em trânsito, que protege dados enquanto estão guardados no disco',
          'Replicação, que protege o arquivo copiando-o para outra região',
          'Backup, que guarda uma versão anterior do arquivo'
        ], 'Dados em repouso são os guardados em disco ou banco; cifrá-los é criptografia em repouso. Trânsito se refere ao deslocamento pela rede.'),
        mcq('q2', 'Você acessa um serviço de nuvem e o navegador mostra o cadeado, com a conexão cifrada. Essa proteção é de qual tipo?', 'd', [
          'Em repouso, pois protege os arquivos guardados no seu computador pessoal',
          'De backup, pois cria uma cópia dos dados enviados a cada acesso',
          'De privilégio mínimo, pois limita o que cada usuário pode fazer no serviço',
          'Em trânsito, pois protege os dados viajando entre o navegador e o serviço'
        ], 'A conexão cifrada protege o caminho entre as duas pontas. Não guarda nada em disco nem controla permissões.'),
        mcq('q3', 'Um arquivo foi apagado por engano e, minutos depois, sumiu também da cópia em outra região, que era uma réplica. Por que isso aconteceu?', 'a', [
          'A replicação copia também a exclusão; um backup guardaria a versão anterior',
          'A réplica só funciona se o arquivo original for apagado de propósito pelo administrador',
          'O provedor apagou a réplica para economizar espaço depois de algumas horas',
          'A criptografia em repouso apaga as cópias quando a chave é usada'
        ], 'Replicação mantém cópias iguais, então erros e exclusões se propagam. Por isso ela não substitui o backup, que permite voltar no tempo.'),
        fill('q4', 'Complete a regra: 3 cópias, 2 tipos de armazenamento e ___ cópia fora do local principal.', `Regra 3-2-1: 3 cópias, 2 tipos de armazenamento, ___ cópia fora do local`, ['1', 'uma', 'um'], 'A regra 3-2-1 pede uma cópia fora do local principal, para sobreviver a problemas que atinjam todo o ambiente.'),
        mcq('q5', 'Uma equipe faz backup toda noite, mas nunca tentou restaurar. Qual o principal risco?', 'd', [
          'O backup deixará de funcionar depois de algumas execuções sem restauração',
          'Os dados do backup ficarão cifrados em trânsito de forma permanente',
          'A regra 3-2-1 será automaticamente desativada pelo provedor de nuvem',
          'Descobrir só na emergência que os backups estão corrompidos ou incompletos'
        ], 'Só o teste de restauração mostra se o backup serve. Sem ele, o problema aparece justamente quando se precisa dos dados.'),
        mcq('q6', 'Uma equipe guarda a chave de criptografia no mesmo armazenamento onde estão os dados cifrados. Qual o problema?', 'b', [
          'A chave se desgasta com o tempo e precisa ser trocada pelo provedor',
          'Quem acessar o local leva os dados e a chave, e a proteção se perde',
          'Os dados deixam de poder ser lidos mesmo por quem tem permissão legítima',
          'A criptografia passa a proteger os dados em trânsito e deixa de proteger os guardados'
        ], 'A segurança depende de a chave ficar separada e protegida. Juntas, uma única invasão entrega ambas.'),
        mcq('q7', 'Os backups de uma empresa contêm dados pessoais de clientes. Qual cuidado é adequado?', 'c', [
          'Guardá-los indefinidamente, pois dados antigos não oferecem risco de privacidade',
          'Deixá-los em um armazenamento aberto, já que são cópias dos dados originais',
          'Restringir o acesso, cifrar e eliminar os backups quando não forem mais necessários',
          'Apagar a política de retenção para que ninguém precise decidir o prazo'
        ], 'Backup tem os mesmos dados do original, então exige a mesma proteção, além de prazo definido de guarda e eliminação.'),
        fill('q8', 'Complete: um backup só é confiável depois de passar por um teste de ___.', `Um backup só é confiável após um teste de ___`, ['restauração', 'restauracao', 'restore', 'recuperação'], 'O teste de restauração comprova que os dados podem realmente ser recuperados.')
      ]
    },
    {
      id: 'mnb-33-privacidade-lgpd-e-onde-ficam-os-dados',
      title: 'Privacidade, LGPD e onde ficam os dados',
      goal: 'Reconhecer dado pessoal, entender em visão geral controlador e operador, a importância da localização dos dados, da minimização e dos contratos, e mascarar dados fictícios.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é dado pessoal',
            'Dado pessoal é qualquer informação que identifica uma pessoa ou que pode ser usada para identificá-la: nome, e-mail, CPF, telefone, endereço, e também informações combinadas, como cargo e local de trabalho em uma empresa pequena. Dados sobre saúde, religião ou origem costumam exigir cuidado ainda maior (são chamados de dados sensíveis). Ao colocar dados pessoais na nuvem, a responsabilidade de proteger quem os confiou continua existindo. Neste curso, todos os exemplos usam dados fictícios (como maria@example.com).'
          ),
          sl(
            'A LGPD em visão geral',
            'No Brasil, a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018) define regras para o tratamento de dados pessoais. Em visão geral, ela trata de ter uma finalidade clara para usar os dados, coletar só o necessário, proteger com medidas de segurança, respeitar direitos das pessoas e cuidar de transferências para outros países. Aviso importante: esta aula é uma introdução e não substitui orientação jurídica; para decisões reais, consulte a pessoa ou a área responsável pela privacidade na sua organização.'
          ),
          sl(
            'Controlador e operador',
            'A lei fala de dois papéis principais. O controlador é quem decide para que e como os dados pessoais serão usados, como a loja que guarda o cadastro dos seus clientes. O operador é quem trata os dados em nome do controlador, seguindo as instruções dele. Em muitos casos de nuvem, a empresa cliente é controladora e o provedor atua como operador. Consequência: contratar nuvem não tira a responsabilidade do cliente; o contrato deve deixar claros os papéis e os cuidados de cada parte. A classificação exata de cada caso é questão para orientação jurídica. A pessoa a quem os dados se referem é chamada de titular.'
          ),
          sl(
            'Onde ficam os dados',
            'Dados na nuvem ficam fisicamente em datacenters em alguma região (lembre-se: regiões são áreas geográficas, muitas vezes em países diferentes). Isso importa por dois motivos: a lei do local onde os dados estão pode se aplicar a eles, e enviar dados para outro país é uma transferência internacional, que tem regras próprias. Por isso, ao contratar, verifique em quais regiões os dados ficam, se é possível escolher a região e se o provedor pode movê-los. Também vale saber onde ficam as cópias de backup.'
          ),
          sl(
            'Minimização e finalidade',
            'Finalidade é o motivo claro para usar um dado. Minimização é coletar e guardar só o necessário para essa finalidade. Exemplo: para fazer estatística de vendas por cidade, não é preciso guardar o CPF de ninguém. Quanto menos dado pessoal, menor o risco e menos dano em caso de vazamento. Outras práticas ligadas: mascarar dados quando mostrados a quem não precisa vê-los inteiros, limitar acessos, e não colocar dados pessoais em registros (logs) e mensagens de erro, pois eles se espalham.'
          ),
          sl(
            'Mascarando dados fictícios em Python',
            'Simulação didática em Python puro, com dados totalmente fictícios: o conceito é o mesmo, as ferramentas reais são mais completas. Linha a linha: clientes é uma lista de dicionários com nome, CPF (claramente fictício), e-mail e cidade. mascarar_email mantém só a primeira letra do usuário e o domínio; mascarar_cpf esconde tudo menos os dois últimos dígitos; mascarar_nome mantém o primeiro nome e reduz os demais a iniciais. O primeiro bloco mostra o que o suporte veria; o segundo mostra a minimização: para uma estatística por cidade, só a cidade é usada. Mascarar reduz exposição, mas não é anonimização completa: continue protegendo os dados originais.',
            `# Mascarar e minimizar dados (todos FICTÍCIOS; simulação didática)
clientes = [
    {"nome": "Maria Exemplo Silva", "cpf": "111.111.111-11", "email": "maria@example.com", "cidade": "Cidade Modelo"},
    {"nome": "Joao Teste Souza", "cpf": "222.222.222-22", "email": "joao@example.com", "cidade": "Vila Fictícia"},
]

def mascarar_email(email):
    usuario, dominio = email.split("@")
    return usuario[0] + "***@" + dominio

def mascarar_cpf(cpf):
    return "***.***.***-" + cpf[-2:]

def mascarar_nome(nome):
    partes = nome.split()
    return partes[0] + " " + " ".join(p[0] + "." for p in partes[1:])

print("Para suporte (dados mascarados):")
for c in clientes:
    print(" ", mascarar_nome(c["nome"]), mascarar_cpf(c["cpf"]), mascarar_email(c["email"]))

print("Para estatística por cidade (minimização: só o necessário):")
for c in clientes:
    print(" ", {"cidade": c["cidade"]})

# Saída real desta execução (Python 3):
# Para suporte (dados mascarados):
#   Maria E. S. ***.***.***-11 m***@example.com
#   Joao T. S. ***.***.***-22 j***@example.com
# Para estatística por cidade (minimização: só o necessário):
#   {'cidade': 'Cidade Modelo'}
#   {'cidade': 'Vila Fictícia'}`
          ),
          sl(
            'Contratos e cuidados finais',
            'Antes de colocar dados pessoais em um serviço de nuvem, leia o contrato e os termos: quais papéis cada parte assume, onde os dados ficam, que medidas de segurança são oferecidas, o que acontece se houver um incidente e como os dados são devolvidos ou eliminados ao fim do contrato. Existem normas e certificações de segurança e privacidade (como ISO/IEC 27001, SOC 2 ou, na Europa, o GDPR); elas são referências, e o fato de um provedor citá-las não elimina a necessidade de o cliente verificar o que de fato se aplica. Em caso de dúvida, procure a área jurídica ou de privacidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Qual destas informações é um dado pessoal?', 'c', [
          'O número total de visitas de um site em um mês, sem qualquer identificação',
          'A previsão do tempo exibida na página inicial do aplicativo',
          'Uma lista com o nome e o e-mail de clientes de uma loja',
          'O nome do produto mais vendido da semana na loja'
        ], 'Nome e e-mail identificam pessoas. Totais agregados, previsão do tempo e nome de produto não apontam para uma pessoa.'),
        mcq('q2', 'Uma loja guarda o cadastro de clientes em um serviço de nuvem. Em visão geral, qual é o papel da loja?', 'a', [
          'Controladora, pois decide para que e como os dados serão usados',
          'Operadora, pois só executa instruções recebidas do provedor sobre os dados',
          'Não tem papel, pois dados guardados na nuvem passam a ser do provedor',
          'Titular, pois a loja é a pessoa a quem os dados se referem'
        ], 'O controlador decide finalidade e meios. O titular é a pessoa dona dos dados (os clientes). A classificação exata de cada caso deve ser validada juridicamente.'),
        mcq('q3', 'Um formulário de cadastro de newsletter só precisa enviar e-mails. Qual escolha segue a minimização?', 'd', [
          'Pedir também CPF e endereço, pois dados a mais podem ser úteis no futuro',
          'Pedir o máximo de dados para depois decidir o que fazer com eles',
          'Não pedir nem o e-mail e enviar a newsletter para uma lista comprada',
          'Pedir só o e-mail, porque outros campos não têm finalidade definida'
        ], 'Minimização é guardar só o necessário para a finalidade declarada. Coletar “por precaução” aumenta o risco e a responsabilidade.'),
        fill('q4', 'Complete: coletar apenas o necessário para a finalidade é o princípio da ___.', `Coletar só o necessário = princípio da ___`, ['minimização', 'minimizacao'], 'Minimização reduz a quantidade de dados pessoais e, com ela, o risco de exposição.'),
        mcq('q5', 'Na saída do código, o CPF aparece como ***.***.***-11. Por que isso é útil para o suporte?', 'b', [
          'Torna o CPF anônimo de forma definitiva, e o original pode ser apagado do sistema',
          'Permite confirmar o cliente sem expor o número inteiro a quem não precisa vê-lo',
          'Substitui a necessidade de proteger o banco de dados que guarda o CPF completo',
          'Faz o CPF deixar de ser considerado dado pessoal diante da lei'
        ], 'A máscara reduz exposição em telas e relatórios, mas os dados originais continuam existindo e precisam de proteção.'),
        mcq('q6', 'Por que a região onde os dados ficam armazenados é relevante para a privacidade?', 'd', [
          'Porque dados armazenados em regiões distantes ficam automaticamente anonimizados',
          'Porque a região define o preço do serviço e não tem relação com regras legais',
          'Porque cada região só aceita dados de empresas do mesmo país do datacenter',
          'A lei do local pode se aplicar, e enviar dados a outro país é transferência internacional'
        ], 'Localização afeta qual legislação pode incidir e se há transferência internacional. Por isso se verifica em contrato onde os dados ficam.'),
        mcq('q7', 'Um colega diz: “como usamos nuvem, o provedor responde sozinho pela LGPD”. Qual a melhor resposta?', 'c', [
          'Concordar, pois quem guarda fisicamente os dados no datacenter é o responsável por cumprir a lei',
          'Concordar, desde que o provedor tenha uma certificação de segurança conhecida pelo mercado',
          'O cliente segue responsável como controlador, e o contrato define os papéis; confirme com a área jurídica',
          'Discordar, mas só para dados sensíveis, pois os demais dados pessoais não têm regra'
        ], 'Contratar nuvem não transfere toda a responsabilidade. Certificações são referências, não substituem a verificação do contrato, e a lei trata dados pessoais em geral, não só sensíveis.'),
        fill('q8', 'Complete: uma informação que identifica ou pode identificar uma pessoa é um dado ___.', `Informação que identifica uma pessoa = dado ___`, ['pessoal'], 'Dado pessoal é o que identifica ou pode identificar uma pessoa natural.')
      ]
    },
    {
      id: 'mnb-34-contratos-termos-e-sla',
      title: 'Contratos, termos de serviço e SLA',
      goal: 'Entender termos de serviço, SLA e créditos, propriedade dos dados, encerramento do contrato e o que ler antes de contratar, calculando um crédito fictício.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Termos de serviço: o contrato que quase ninguém lê',
            'Ao criar uma conta em um serviço de nuvem, você aceita termos de serviço: um contrato que define o que o provedor oferece, o que o cliente pode e não pode fazer, como é a cobrança e as responsabilidades de cada lado. Clicar em “aceito” vale como concordância. Em serviços para empresas, pode haver contratos negociados, mas muitos são padronizados. Erro comum: aceitar sem ler nenhuma parte. Você não precisa decorar tudo, mas precisa saber onde estão os pontos que afetam o seu negócio, como os listados nesta aula.'
          ),
          sl(
            'SLA e créditos',
            'SLA (acordo de nível de serviço) é a parte do contrato que diz qual nível de serviço o provedor se compromete a entregar, como a disponibilidade mensal, e o que acontece se não cumprir. Normalmente a consequência é um crédito: um desconto em faturas futuras, proporcional ao tamanho da falha. Atenção: crédito não é indenização pelos prejuízos que a queda causou ao seu negócio, e muitas vezes é preciso solicitá-lo dentro de um prazo. Também existem exclusões, como paradas programadas ou problemas causados pelo próprio cliente. Tudo isso varia por contrato: confira o texto.'
          ),
          sl(
            'Propriedade dos dados',
            'Uma pergunta essencial: de quem são os dados que você coloca na nuvem? Em geral os termos de serviço dizem que o cliente continua dono do conteúdo, mas é preciso conferir: se o provedor pode usar seus dados para outras finalidades (como melhorar produtos ou análises), por quanto tempo os guarda, quem pode acessá-los dentro do provedor e em que situações ele pode ser obrigado a entregá-los a autoridades. Quando há dados pessoais, essas cláusulas se conectam à privacidade da aula anterior.'
          ),
          sl(
            'Encerramento do contrato',
            'Começar é fácil; sair é que revela os problemas. Antes de contratar, descubra: é possível exportar todos os seus dados, em formato utilizável por outros sistemas? Há custo para tirar os dados? Quanto tempo o provedor guarda os dados depois do cancelamento e quando eles são eliminados de fato (inclusive nos backups)? Existe fidelidade ou multa por sair antes do prazo? Planejar a saída reduz o risco de dependência do fornecedor, um tema que voltará na lição sobre vantagens e riscos.'
          ),
          sl(
            'Calculando um crédito de SLA fictício',
            'Simulação didática com números fictícios (um contrato real pode ser diferente em prazos, faixas e exclusões). Linha a linha: minutos_no_mes é 30 dias vezes 24 horas vezes 60 minutos. faixas é uma lista de pares (disponibilidade mínima, crédito em %): se a disponibilidade ficar a partir de 99,9% o crédito é 0; a partir de 99,0% é 10%; abaixo disso, 25%. A função disponibilidade calcula a fração do mês em que o serviço esteve no ar, em porcentagem. A função credito_percentual devolve a primeira faixa que a disponibilidade atinge. O for testa três meses com 20, 60 e 500 minutos fora do ar e calcula o crédito sobre uma mensalidade fictícia de 200 unidades.',
            `# Cálculo de crédito de SLA com números FICTÍCIOS (um contrato real pode ser diferente)
minutos_no_mes = 30 * 24 * 60
faixas = [(99.9, 0), (99.0, 10), (0.0, 25)]  # (disponibilidade mínima %, crédito %)
mensalidade = 200.0  # unidades fictícias

def disponibilidade(minutos_fora):
    return (1 - minutos_fora / minutos_no_mes) * 100

def credito_percentual(disp):
    for minimo, credito in faixas:
        if disp >= minimo:
            return credito

for fora in [20, 60, 500]:
    disp = disponibilidade(fora)
    pct = credito_percentual(disp)
    valor = mensalidade * pct / 100
    print(f"fora do ar: {fora:>3} min | disponibilidade: {disp:.3f}% | crédito: {pct}% = {valor:.2f}")

# Saída real desta execução (Python 3):
# fora do ar:  20 min | disponibilidade: 99.954% | crédito: 0% = 0.00
# fora do ar:  60 min | disponibilidade: 99.861% | crédito: 10% = 20.00
# fora do ar: 500 min | disponibilidade: 98.843% | crédito: 25% = 50.00`
          ),
          sl(
            'O que ler antes de contratar',
            'Checklist de leitura: 1) SLA: qual disponibilidade, como é medida, quais exclusões, como pedir o crédito. 2) Dados: propriedade, uso permitido pelo provedor, região de armazenamento, papéis de controlador e operador. 3) Segurança: medidas descritas e o que é responsabilidade do cliente. 4) Incidentes: como e quando o provedor avisa. 5) Preço: o que gera cobrança e se os valores podem mudar. 6) Encerramento: exportação, prazo de eliminação e custos de saída. 7) Mudanças: se o provedor pode alterar os termos e como avisa. Em contratos importantes, peça apoio jurídico.'
          )
        ]
      },
      questions: [
        mcq('q1', 'O que é um SLA?', 'b', [
          'Um software de monitoramento que o cliente instala para medir o desempenho do provedor',
          'Parte do contrato com o nível de serviço prometido e as consequências de não cumpri-lo',
          'Um tipo de backup mantido pelo provedor em uma região diferente',
          'Uma certificação que garante ao cliente um serviço permanentemente no ar, sem quedas'
        ], 'SLA é um acordo contratual de nível de serviço, em geral com disponibilidade e consequências. Não é programa, não é backup e não garante ausência de falhas.'),
        mcq('q2', 'Na simulação, um mês com 60 minutos fora do ar e mensalidade de 200 unidades fictícias gerou qual crédito?', 'a', [
          '20,00 unidades, pois a disponibilidade de 99,861% cai na faixa de 10%',
          '0,00 unidades, pois qualquer queda abaixo de 100 minutos não gera crédito',
          '50,00 unidades, pois a disponibilidade de 99,861% cai na faixa de 25%',
          '10,00 unidades, pois o crédito é um valor fixo e não um percentual'
        ], 'A saída mostrou 99,861% de disponibilidade, abaixo de 99,9% e acima de 99,0%, o que dá 10% de 200 = 20,00.'),
        mcq('q3', 'Um provedor concede crédito de SLA depois de uma queda longa. Como interpretar esse crédito?', 'a', [
          'Como um desconto em faturas futuras, que não cobre necessariamente o prejuízo do negócio',
          'Como uma indenização integral dos prejuízos que a queda causou ao negócio do cliente',
          'Como um reembolso em dinheiro, pago automaticamente no dia seguinte à queda',
          'Como uma garantia de que o serviço não voltará a falhar nos próximos meses de contrato'
        ], 'Créditos são em geral descontos limitados pelo contrato, às vezes dependentes de solicitação. Não substituem planejamento para quedas nem indenizam todo o prejuízo.'),
        fill('q4', 'Complete: ao encerrar o contrato, a empresa precisa conseguir ___ os dados, isto é, levá-los para outro lugar.', `Ao sair, é preciso conseguir ___ os dados`, ['exportar', 'extrair', 'baixar'], 'Poder exportar os dados em formato utilizável é parte do plano de saída.'),
        mcq('q5', 'Antes de contratar, uma empresa quer reduzir o risco de ficar presa ao fornecedor. Qual verificação ajuda mais?', 'd', [
          'Se o site do provedor tem muitas imagens, uma página inicial bem desenhada e vídeos',
          'Se o provedor possui uma versão do serviço com o nome mais conhecido do mercado',
          'Se o contrato permite que o provedor altere os termos sem avisar os clientes antes',
          'Como exportar os dados, se há custo para isso e quanto tempo levam para serem eliminados'
        ], 'Exportação, custos de saída e eliminação são o que determina se dá para sair com facilidade. As outras opções não tratam da saída; a última, inclusive, aumenta o risco.'),
        mcq('q6', 'Ao ler os termos de serviço, qual cláusula sobre dados merece atenção?', 'b', [
          'Qual a cor da marca do provedor usada nos documentos oficiais do contrato',
          'Se o provedor pode usar os dados para outros fins e por quanto tempo os guarda',
          'Quantos funcionários o provedor tem em cada país onde possui datacenter',
          'Qual o idioma em que o painel de controle mostra as mensagens de erro'
        ], 'Uso permitido e tempo de guarda impactam privacidade e controle sobre os dados. As demais informações não alteram direitos sobre eles.'),
        mcq('q7', 'Uma empresa teve 500 minutos fora do ar, achou que receberia o crédito automaticamente e nada veio. Qual lição se tira?', 'c', [
          'Que créditos de SLA só existem em contratos de provedores de pequeno porte',
          'Que o provedor descumpriu o contrato por não creditar o valor de imediato',
          'Ler as condições do SLA, pois pode ser preciso pedir o crédito dentro de um prazo',
          'Que quedas longas, acima de 400 minutos, deixam de dar direito a crédito'
        ], 'Muitos contratos exigem pedido formal e têm prazo e exclusões. Por isso a leitura prévia é parte do uso responsável do serviço.'),
        fill('q8', 'Complete: com 98,843% de disponibilidade, a tabela fictícia da aula dá um crédito de ___ por cento.', `disponibilidade 98,843% -> crédito de ___ por cento`, ['25', '25%', 'vinte e cinco'], 'Abaixo de 99,0% a faixa fictícia dá 25% de crédito, como mostrou a saída para 500 minutos.')
      ]
    },
    {
      id: 'mnb-35-vantagens-e-riscos-da-nuvem',
      title: 'Vantagens e riscos da nuvem',
      goal: 'Pesar agilidade, escala e custo variável contra dependência do fornecedor, indisponibilidade, custos inesperados e riscos de privacidade.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Um balanço honesto',
            'A nuvem não é boa nem má por si só: ela troca alguns problemas por outros. Para decidir bem, é preciso olhar as vantagens e os riscos juntos. Esta aula faz esse balanço com base nas ideias do curso até aqui. Lembre que o peso de cada ponto depende do seu caso: uma loja pequena e um grande órgão público valorizam coisas diferentes.'
          ),
          sl(
            'Vantagens: agilidade e escala',
            'Agilidade: criar um servidor, um banco de dados ou um armazenamento leva minutos e não exige comprar equipamentos, o que facilita testar ideias. Escala e elasticidade: é possível aumentar ou reduzir recursos conforme a demanda, por exemplo em épocas de pico. Alcance: o serviço fica acessível de qualquer lugar com internet, e é possível usar regiões diferentes para ficar perto dos usuários. Menos manutenção: em PaaS e SaaS, parte do trabalho de operação passa para o provedor.'
          ),
          sl(
            'Vantagens: custo variável e recursos prontos',
            'Em vez de investir antes em equipamentos que podem ficar parados, o cliente paga conforme o uso: é o custo variável. Isso reduz o investimento inicial e permite começar pequeno. Além disso, existem serviços prontos de armazenamento, bancos gerenciados e ferramentas de segurança, que poupam trabalho. Mas custo variável tem outro lado: sem acompanhamento, o gasto também varia para cima, o que nos leva aos riscos.'
          ),
          sl(
            'Riscos: dependência e indisponibilidade',
            'Dependência do fornecedor (lock-in): quanto mais você usa recursos específicos de um provedor, mais difícil e caro fica mudar para outro; planejar a saída ajuda. Indisponibilidade: o provedor pode ter falhas e o seu serviço sai do ar junto, mesmo que o SLA prometa compensações. Para sistemas críticos, considere redundância (como usar mais de uma zona ou região) e backups. Perda de controle: você não decide sobre a infraestrutura física e depende das regras e mudanças do provedor.'
          ),
          sl(
            'Riscos: custo inesperado e privacidade',
            'Custo inesperado: recursos esquecidos ligados, tráfego de dados maior que o previsto ou um sistema que escala demais podem gerar uma fatura alta; use alertas de gasto e desligue o que não usa. Segurança e privacidade: erros de configuração e contas sem proteção expõem dados com facilidade, e dados pessoais em regiões diferentes trazem questões legais (aulas anteriores). Também há o risco de equipes despreparadas: usar nuvem exige conhecimento, e treinamento é parte do custo.'
          ),
          sl(
            'Como usar este balanço',
            'Uma forma prática: liste, para o seu caso, o que mais importa (rapidez, custo, controle, privacidade) e quais riscos são aceitáveis. Depois defina medidas para reduzir cada risco: alertas de custo, backups, MFA, revisão de acessos, plano de saída e leitura do contrato. Mito comum: “nuvem é sempre mais barata”. Nem sempre: depende do uso, da gestão e do tamanho do sistema. Outro mito: “nuvem é insegura” ou “nuvem é segura por natureza”. Depende da configuração e da divisão de responsabilidades.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma startup quer testar uma ideia nesta semana sem comprar equipamentos. Qual vantagem da nuvem atende a esse caso?', 'c', [
          'Controle físico total do datacenter, escolhendo cada equipamento utilizado',
          'Custo zero, pois a nuvem é gratuita para qualquer teste feito por novos clientes',
          'Agilidade: criar os recursos em minutos e pagar só enquanto usa',
          'Garantia de que o sistema não ficará fora do ar durante o teste'
        ], 'A rapidez de criação e o pagamento por uso reduzem a barreira para experimentar. A nuvem não é gratuita por padrão nem garante disponibilidade total.'),
        mcq('q2', 'Qual é a relação entre custo variável e risco de gasto?', 'a', [
          'Pagar pelo uso reduz o investimento inicial, mas o gasto sobe se o uso não for acompanhado',
          'Custo variável significa que a fatura se mantém igual, não importa quanto se use o serviço no mês',
          'Custo variável elimina a necessidade de acompanhar a fatura todo mês',
          'Custo variável só existe em SaaS e não se aplica aos modelos IaaS e PaaS de serviço'
        ], 'Se o custo acompanha o uso, esquecimentos e picos também aparecem na fatura. Por isso alertas de gasto fazem parte da boa prática.'),
        mcq('q3', 'O que é dependência do fornecedor (lock-in)?', 'b', [
          'Um defeito que impede o provedor de atender mais de um cliente ao mesmo tempo',
          'Ficar difícil e caro trocar de provedor por usar muitos recursos específicos dele',
          'Uma cláusula que obriga o provedor a manter os dados na mesma região',
          'Um tipo de backup que depende de uma única cópia guardada no provedor'
        ], 'Quanto mais acoplado a recursos exclusivos, maior o custo da saída. Por isso se planeja exportação de dados e se avalia o grau de dependência.'),
        fill('q4', 'Complete: o risco de ficar preso a um provedor por usar recursos exclusivos dele chama-se dependência do ___ (lock-in).', `Risco de lock-in = dependência do ___`, ['fornecedor', 'provedor'], 'Lock-in é a dependência do fornecedor, que dificulta a migração para outro.'),
        mcq('q5', 'Uma loja esqueceu servidores de teste ligados durante um fim de semana e a fatura veio maior que o esperado. Que risco se materializou?', 'd', [
          'Dependência do fornecedor, pois os servidores de teste só funcionam naquele provedor',
          'Violação da LGPD, pois qualquer fatura alta indica vazamento de dados',
          'Indisponibilidade, pois os servidores de teste ficaram fora do ar',
          'Custo inesperado, evitável com alertas de gasto e desligamento do que não se usa'
        ], 'Recursos ligados sem uso geram cobrança. O risco é de custo, e a prevenção é monitorar e desligar.'),
        mcq('q6', 'Uma empresa tem um sistema que precisa funcionar 24 horas. Qual risco da nuvem ela deve considerar no planejamento?', 'd', [
          'A impossibilidade de usar qualquer tipo de backup em ambiente de nuvem',
          'A obrigação de manter o sistema em uma única máquina virtual para ficar mais barato',
          'A proibição de escolher a região onde o sistema vai funcionar',
          'A possível indisponibilidade do provedor, prevendo redundância e backup'
        ], 'Provedores podem ter falhas, e o SLA não impede que o sistema pare. Redundância e backup reduzem o impacto. As demais opções não são regras da nuvem.'),
        mcq('q7', 'Um gestor afirma: “nuvem é mais barata que servidor próprio em qualquer situação”. Qual a melhor resposta?', 'a', [
          'Depende do padrão de uso, da gestão e do tamanho; é preciso calcular o caso',
          'Está certo, pois pagar pelo uso é mais barato que investir em equipamentos próprios',
          'Está errado, pois a nuvem é mais cara que qualquer solução própria existente',
          'Não faz sentido comparar, porque custos de nuvem não podem ser calculados'
        ], 'O custo depende de como o serviço é usado e administrado. É possível estimar, por exemplo, com contas simples; generalizar nos dois sentidos é erro.'),
        fill('q8', 'Complete: pagar só pelo que se usa é um custo ___, porque muda conforme o uso.', `Pagar pelo que usa = custo ___`, ['variável', 'variavel'], 'Custo variável acompanha o consumo, ao contrário do custo fixo.')
      ]
    },
    {
      id: 'mnb-45-mitos-e-verdades-sobre-a-nuvem',
      title: 'Mitos e verdades sobre a nuvem',
      goal: 'Esclarecer cinco mitos comuns (mais barata, sempre segura, não cai, provedor responsável por tudo, só armazenamento) com base no curso, e ter um checklist de perguntas antes de adotar a nuvem.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Por que existem tantos mitos',
            'A nuvem recebe exageros de dois lados: quem promete milagres e quem teme tudo. A melhor defesa é conferir cada frase com o que você já aprendeu. Nesta lição analisamos cinco mitos: (1) "a nuvem é sempre mais barata"; (2) "dados na nuvem estão sempre seguros"; (3) "nuvem não cai"; (4) "o provedor é responsável por tudo"; (5) "nuvem é só armazenamento". Para cada um, a resposta curta é "depende" ou "não é bem assim", e o motivo está nas lições anteriores.'
          ),
          sl(
            'Mito 1: "a nuvem é sempre mais barata"',
            'Lembre: na nuvem você paga por uso, sem comprar equipamento. Isso é ótimo para uso pequeno, variável ou de curta duração. Mas para uso constante e alto, 24 horas por dia, a soma das horas pode superar o custo de um equipamento próprio. Além disso, recursos esquecidos ligados geram conta (desperdício). Verdade: a nuvem pode ser mais barata e transforma custo fixo em variável, mas depende do padrão de uso e da gestão. A simulação a seguir, com unidades de custo fictícias, mostra isso.'
          ),
          sl(
            'Simulação do custo (fictícia)',
            'Simulação didática em Python puro: o conceito é o mesmo, o serviço real é muito mais complexo. Linha a linha: "custo_fixo_proprio" é o gasto mensal de um servidor próprio ligado o mês todo (300 unidades fictícias); "preco_hora_nuvem" é o preço por hora de uso na nuvem (0,8 unidade fictícia). O laço calcula o custo na nuvem para 100, 360 e 720 horas de uso, compara com o custo próprio e diz qual sai mais barato. A última linha calcula o ponto de equilíbrio, a quantidade de horas em que os dois custos se igualam. Os valores são inventados e não representam nenhum provedor real.',
            `# simulacao didatica: custo em unidades ficticias, servidor proprio x nuvem por hora
custo_fixo_proprio = 300   # por mes, ligado o mes todo
preco_hora_nuvem = 0.8     # por hora de uso

for horas_de_uso in (100, 360, 720):
    custo_nuvem = horas_de_uso * preco_hora_nuvem
    mais_barato = 'nuvem' if custo_nuvem < custo_fixo_proprio else 'proprio'
    print(horas_de_uso, 'h -> nuvem', custo_nuvem, '| proprio', custo_fixo_proprio, '|', mais_barato)

print('ponto de equilibrio:', custo_fixo_proprio / preco_hora_nuvem, 'horas')

# Saída real (executada; determinística):
# 100 h -> nuvem 80.0 | proprio 300 | nuvem
# 360 h -> nuvem 288.0 | proprio 300 | nuvem
# 720 h -> nuvem 576.0 | proprio 300 | proprio
# ponto de equilibrio: 375.0 horas`
          ),
          sl(
            'Mitos 2 e 3: seguros e sem quedas',
            'Mito 2, "dados na nuvem estão sempre seguros": o provedor protege a infraestrutura (prédios, equipamentos, parte da rede), mas, pela responsabilidade compartilhada, o cliente continua responsável por senhas, permissões e configuração. Uma pasta deixada pública por engano expõe dados em qualquer nuvem, e configuração errada é causa comum de exposição. Mito 3, "nuvem não cai": falhas existem. O SLA é uma META de disponibilidade com compensação definida em contrato, e não uma promessa de zero falhas. Para reduzir o impacto, projete com redundância (por exemplo, em mais de uma zona de disponibilidade) e mantenha backup.'
          ),
          sl(
            'Mitos 4 e 5: responsável por tudo e só armazenamento',
            'Mito 4, "o provedor é responsável por tudo": depende do modelo. Em IaaS, o cliente cuida do sistema operacional, dos programas e dos dados; em PaaS, dos programas e dos dados; em SaaS, o provedor cuida de quase tudo, mas o cliente ainda decide quem acessa e quais dados coloca. Em nenhum modelo o cliente deixa de ter responsabilidade pelos próprios dados e acessos. Mito 5, "nuvem é só armazenamento": armazenamento é uma parte. A nuvem também oferece processamento (máquinas virtuais), plataformas, bancos de dados gerenciados, redes, funções sob demanda, software pronto e muito mais, nos modelos IaaS, PaaS, SaaS e variações.'
          ),
          sl(
            'Checklist antes de adotar a nuvem',
            'Faça estas perguntas: (1) Qual problema quero resolver, e a nuvem é a melhor resposta? (2) Qual o padrão de uso (constante ou variável), e qual a estimativa de custo? (3) Que dados vou colocar, são pessoais, onde ficarão e que regras se aplicam (LGPD, em visão geral)? (4) O que é do provedor e o que continua sendo meu neste modelo? (5) Quem terá acesso, com privilégio mínimo e autenticação em dois passos? (6) Qual a disponibilidade prometida no SLA e qual o plano se o serviço cair? (7) Há backup e como saio do serviço se precisar? (8) O que dizem o contrato e os termos de serviço? Se não souber responder, pesquise antes de contratar.'
          ),
          sl(
            'O mito inverso e como decidir',
            'Atenção ao mito do lado oposto: "nuvem é sempre pior ou sempre arriscada". Também é falso: muita gente tem um serviço mais bem protegido e disponível do que conseguiria manter sozinha, desde que use bem as configurações. A conclusão do curso até aqui é de equilíbrio: nuvem é uma ferramenta com vantagens e riscos; a decisão depende do seu caso, e as respostas do checklist devem ser baseadas em evidências (contas feitas, contratos lidos, testes), e não em propaganda nem em medo. Cuidado extra com dados pessoais: isto não substitui orientação jurídica.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa deixa um serviço ligado 720 horas por mês. Pela simulação (300 de custo próprio e 0,8 por hora na nuvem), o que se conclui?', 'd', [
          'Que a nuvem é mais barata em qualquer uso, já que 720 horas ainda custam menos que 300',
          'Que o custo na nuvem é igual ao próprio, porque os valores se compensam ao longo do mês',
          'Que não dá para comparar, porque a nuvem não permite calcular custo por hora de uso',
          'Que a nuvem pode sair mais cara que o equipamento próprio, pois isso depende do uso'
        ], 'Com 720 h a nuvem custa 576 contra 300, então o mito "mais barata sempre" cai; o ponto de equilíbrio é 375 h. Nuvem não é mais barata em qualquer uso, o custo não se iguala automaticamente e a cobrança por hora permite sim o cálculo.'),
        mcq('q2', 'Alguém diz: "meus dados na nuvem estão sempre seguros, o provedor cuida de tudo". Qual é a melhor correção?', 'b', [
          'A afirmação está correta, pois a nuvem usa equipamentos modernos que impedem qualquer exposição',
          'O provedor protege a infraestrutura, mas senhas, permissões e configurações continuam sendo do cliente',
          'A nuvem é insegura por natureza, e o ideal é guardar tudo em equipamentos próprios',
          'A segurança depende do tamanho da empresa que contrata, e não de como o serviço é configurado'
        ], 'Pela responsabilidade compartilhada, o cliente cuida de acessos e configurações; uma pasta pública por engano expõe dados. A nuvem não é infalível nem insegura por natureza, e a configuração pesa muito.'),
        mcq('q3', 'Um gestor afirma que a nuvem não cai. Como o SLA ajuda a corrigir essa ideia?', 'c', [
          'O SLA garante por contrato que o serviço ficará no ar o tempo todo, sem interrupção alguma',
          'O SLA é um programa que impede falhas, desde que o cliente pague uma taxa extra mensal',
          'Ele define uma meta de disponibilidade e compensações, mostrando que falhas podem ocorrer',
          'O SLA só trata de preços e não tem relação com a disponibilidade do serviço contratado'
        ], 'O SLA é uma meta com consequências definidas, o que reconhece a possibilidade de falha. Ele não promete zero interrupção, não é um programa e trata justamente de disponibilidade.'),
        fill('q4', 'Complete com a palavra: o modelo em que provedor e cliente dividem tarefas de segurança chama-se responsabilidade ___.', 'Responsabilidade ___ entre provedor e cliente', ['compartilhada'], 'A responsabilidade compartilhada divide o que é do provedor e o que continua com o cliente, e a divisão muda conforme o modelo.'),
        mcq('q5', 'Quem usa um serviço de software pronto (SaaS) pode dizer que o provedor é responsável por tudo?', 'a', [
          'Não: o provedor cuida de quase toda a pilha, mas o cliente ainda decide quem acessa e quais dados coloca',
          'Sim, pois em SaaS o cliente não tem tarefa nenhuma, nem sobre contas de usuários',
          'Sim, pois o contrato de qualquer nuvem transfere ao provedor a responsabilidade pelos dados',
          'Não, porque em SaaS o cliente precisa instalar e manter o sistema operacional dos servidores'
        ], 'Mesmo em SaaS há tarefas do cliente, como contas, permissões e escolha dos dados. O cliente não administra o sistema operacional em SaaS, e o contrato não transfere tudo ao provedor.'),
        mcq('q6', 'Qual exemplo desmente o mito de que a nuvem é só armazenamento?', 'b', [
          'Guardar fotos de família em uma pasta online que sincroniza com o celular',
          'Alugar máquinas virtuais, usar bancos gerenciados ou executar funções sob demanda',
          'Fazer uma cópia de segurança de documentos para um disco externo guardado em casa',
          'Enviar um arquivo grande por e-mail para um colega de trabalho'
        ], 'Processamento, bancos gerenciados e funções mostram que há muito além de guardar arquivos. Os outros exemplos envolvem só guardar ou enviar arquivos.'),
        mcq('q7', 'Antes de colocar dados de clientes na nuvem, qual pergunta do checklist é essencial?', 'c', [
          'Qual a cor do logotipo do provedor e se ele tem um site bonito para os clientes',
          'Quantos funcionários o provedor tem, já que esse número define a segurança dos meus dados',
          'Que dados serão guardados, onde ficarão e que regras de privacidade valem',
          'Se o preço é o mais baixo, pois o resto pode ser definido depois da contratação'
        ], 'Saber quais dados, onde ficam e que regras (como a LGPD, em visão geral) valem orienta a decisão. Aparência do site, número de funcionários e só o preço não respondem às questões de risco.'),
        fill('q8', 'Pela simulação, a partir de quantas horas de uso o custo da nuvem passa a superar o do servidor próprio? Complete o ponto de equilíbrio (300 / 0,8).', 'ponto de equilibrio = 300 / 0.8 = ___ horas', ['375', '375.0', '375,0'], 'Dividindo 300 por 0,8 obtêm-se 375 horas; acima disso, neste exemplo fictício, o servidor próprio sai mais barato.')
      ]
    },
    {
      id: 'mnb-36-como-escolher-um-servico-de-nuvem',
      title: 'Como escolher um serviço de nuvem',
      goal: 'Escolher com método: partir da necessidade, comparar custo, segurança, conformidade, suporte e facilidade de saída, e usar uma matriz de decisão simples.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Comece pela necessidade, não pela marca',
            'O erro mais comum é começar perguntando “qual serviço está na moda?”. O caminho certo é começar pela necessidade: o que precisamos fazer, quantas pessoas vão usar, que dados serão guardados, quanto podemos gastar e que nível de disponibilidade esperamos. Só depois se compara o que o mercado oferece. Exemplo: uma escola que só precisa de e-mail e documentos compartilhados provavelmente busca um SaaS pronto, e não máquinas virtuais para administrar.'
          ),
          sl(
            'Critérios: custo e segurança',
            'Custo: considere o custo total, e não só o preço de tabela: o que gera cobrança, o que acontece se o uso crescer, custos de tráfego e de saída, e o tempo da equipe para operar. Use estimativas feitas por você, com os seus números de uso. Segurança: veja quais recursos de proteção o serviço oferece (autenticação multifator, controle de acesso por papéis, criptografia, registros de auditoria) e o que continua sendo responsabilidade sua (aula de responsabilidade compartilhada).'
          ),
          sl(
            'Critérios: conformidade, suporte e saída',
            'Conformidade: o serviço atende aos requisitos do seu setor e às regras de proteção de dados, como localização dos dados e papéis de controlador e operador? Verifique documentos e contrato; certificações são referências, não garantias para o seu caso. Suporte: há atendimento adequado ao seu tamanho e horário de funcionamento, e documentação em idioma que sua equipe entende? Saída: dá para exportar dados e migrar depois, em quanto tempo e a que custo? Quanto maior a dependência, mais cuidado na escolha.'
          ),
          sl(
            'A matriz de decisão',
            'Uma matriz de decisão é uma tabela que ajuda a comparar opções de forma organizada. Passos: 1) liste os critérios (custo, segurança, suporte, facilidade de saída). 2) dê um peso a cada critério conforme a importância para você. 3) dê uma nota a cada opção em cada critério. 4) multiplique nota por peso e some. Ela não decide sozinha: é uma conversa estruturada. Duas dicas: use critérios eliminatórios (se não atender, a opção é descartada, não importa a soma) e discuta os pesos antes de ver os resultados, para não ajustar os pesos até a opção preferida ganhar.'
          ),
          sl(
            'Matriz de decisão em Python',
            'Simulação didática com opções e notas fictícias: o conceito é o mesmo, uma decisão real usa critérios e evidências do seu caso. Linha a linha: pesos diz a importância de cada critério (segurança pesa 5). opcoes guarda as notas de 1 a 5 de cada opção. A função pontuacao multiplica cada nota pelo peso do critério e soma. O dicionário resultado calcula o total de cada opção, e o for imprime em ordem do maior para o menor (sorted com reverse=True). O último trecho aplica um critério eliminatório: opções com nota de segurança abaixo de 3 são descartadas mesmo que tenham boa soma. Note que a Opção C, barata, ficou em segundo lugar na soma, mas foi descartada.',
            `# Matriz de decisão simples (opções e notas FICTÍCIAS; simulação didática)
pesos = {"custo": 3, "seguranca": 5, "suporte": 2, "facilidade_de_saida": 3}
opcoes = {
    "Opção A": {"custo": 4, "seguranca": 3, "suporte": 3, "facilidade_de_saida": 2},
    "Opção B": {"custo": 3, "seguranca": 5, "suporte": 4, "facilidade_de_saida": 4},
    "Opção C": {"custo": 5, "seguranca": 2, "suporte": 2, "facilidade_de_saida": 5},
}

def pontuacao(notas):
    return sum(pesos[criterio] * nota for criterio, nota in notas.items())

resultado = {nome: pontuacao(notas) for nome, notas in opcoes.items()}
for nome, total in sorted(resultado.items(), key=lambda par: par[1], reverse=True):
    print(nome, total)

eliminatorio = "seguranca"
for nome, notas in opcoes.items():
    if notas[eliminatorio] < 3:
        print(nome, "descartada: nota de", eliminatorio, "abaixo do mínimo")

# Saída real desta execução (Python 3):
# Opção B 54
# Opção C 44
# Opção A 39
# Opção C descartada: nota de seguranca abaixo do mínimo`
          ),
          sl(
            'Armadilhas e piloto',
            'Armadilhas: escolher só pelo menor preço; ignorar o plano de saída; copiar a escolha de outra empresa sem comparar as necessidades; deixar de ler o contrato; escolher recursos exclusivos demais sem perceber a dependência. Uma boa prática é fazer um piloto: um teste pequeno, com dados fictícios ou de baixo risco, para verificar facilidade de uso, custo real e segurança antes de contratar em larga escala. Documente a decisão e os motivos, para revisá-la quando a necessidade mudar.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma pequena empresa vai escolher um serviço de nuvem. Qual deve ser o primeiro passo?', 'b', [
          'Escolher o provedor mais conhecido e depois descobrir para que ele serve no dia a dia da equipe',
          'Definir a necessidade: o que fazer, que dados terá, quantos usuários e qual orçamento',
          'Comparar os preços de tabela e escolher o menor entre eles, sem olhar o restante',
          'Pedir à equipe que escolha o que for mais moderno e depois ajustar o orçamento'
        ], 'A escolha começa pela necessidade. Sem ela, qualquer comparação (preço, fama ou novidade) é feita no escuro.'),
        mcq('q2', 'Em uma matriz de decisão, o que representam os pesos?', 'c', [
          'A nota que cada opção recebeu na soma dos critérios',
          'O preço mensal estimado de cada serviço comparado',
          'A importância de cada critério para quem está decidindo',
          'A quantidade de usuários que cada opção consegue atender'
        ], 'Pesos expressam prioridades (por exemplo, segurança vale mais que suporte). Notas avaliam cada opção em cada critério; o preço seria apenas um critério.'),
        mcq('q3', 'Na saída do código, qual opção teve a maior pontuação?', 'b', [
          'Opção C, com 54 pontos',
          'Opção B, com 54 pontos',
          'Opção A, com 44 pontos',
          'Opção B, com 39 pontos'
        ], 'A saída lista Opção B 54, Opção C 44 e Opção A 39, ordenadas do maior para o menor.'),
        fill('q4', 'Complete: na matriz fictícia, a opção ___ obteve a maior pontuação (54 pontos).', `A Opção ___ teve a maior pontuação`, ['B', 'b'], 'Opção B somou 54 pontos, a maior da lista.'),
        mcq('q5', 'A Opção C ficou em segundo lugar na soma, mas foi descartada. Por quê?', 'c', [
          'Porque tinha a nota de custo mais alta e isso é proibido na matriz',
          'Porque o código remove a segunda colocada para deixar só duas opções na matriz',
          'Sua nota de segurança ficou abaixo do mínimo do critério eliminatório',
          'Porque notas de facilidade de saída só podem ser dadas à Opção B'
        ], 'Critério eliminatório descarta a opção que não atinge o mínimo, mesmo com boa soma. O código imprimiu a justificativa de nota de segurança abaixo do mínimo.'),
        mcq('q6', 'Uma clínica pretende guardar dados de pacientes em um serviço de nuvem. Qual critério merece atenção especial?', 'd', [
          'A cor e o desenho da interface do painel de controle do serviço',
          'O número de contas gratuitas que o provedor oferece a novos clientes',
          'O tamanho do logotipo e o nome comercial da empresa que fornece o serviço',
          'Conformidade e privacidade: onde os dados ficam, os papéis de cada parte e o contrato'
        ], 'Dados de saúde são sensíveis; localização, contrato e papéis de tratamento são decisivos. Interface e promoções não protegem os dados.'),
        mcq('q7', 'Por que fazer um piloto antes de contratar em larga escala?', 'a', [
          'Para testar uso, custo real e segurança com dados de baixo risco antes de se comprometer',
          'Para evitar a leitura do contrato, já que o piloto substitui os termos de serviço',
          'Para que a equipe aprenda a usar o serviço sem precisar de treinamento formal depois',
          'Para garantir que o provedor não altere o preço em momento algum durante o contrato'
        ], 'O piloto reduz o risco de erro de escolha com baixo custo. Não substitui o contrato, não dispensa treinamento e não congela preços.'),
        fill('q8', 'Complete: um critério que descarta a opção quando não é atendido, mesmo com boa soma, é chamado de critério ___.', `Critério que descarta a opção = critério ___`, ['eliminatório', 'eliminatorio'], 'Critério eliminatório define um mínimo: abaixo dele, a opção sai da disputa.')
      ]
    },
    {
      id: 'mnb-37-migrar-para-a-nuvem-visao-inicial',
      title: 'Migrar para a nuvem (visão inicial)',
      goal: 'Entender por que migrar, o que migrar primeiro, os riscos e as três abordagens clássicas: lift-and-shift, replatform e refactor.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'O que é migrar',
            'Migrar para a nuvem é mover sistemas, dados e processos que hoje rodam em outro lugar (por exemplo, em servidores da própria empresa) para um serviço de nuvem. Motivos comuns: equipamentos envelhecendo, necessidade de escalar, querer reduzir manutenção, ganhar agilidade ou melhorar a disponibilidade. Mas migrar não é um fim em si: se o sistema atual funciona bem e não há ganho claro, pode não valer a pena. Migrar custa tempo, dinheiro e atenção.'
          ),
          sl(
            'O que migrar primeiro',
            'Uma boa regra é começar por sistemas pequenos, de baixo risco e com poucas dependências, como um site institucional, um ambiente de testes ou um sistema interno pouco crítico. Eles servem para a equipe aprender sem grandes consequências se algo der errado. Deixe para depois os sistemas críticos, muito ligados a outros ou com muitos dados pessoais, pois exigem mais planejamento. Erro comum: começar pelo sistema mais crítico “para provar o valor” e gerar uma crise logo no começo.'
          ),
          sl(
            'Lift-and-shift',
            'Lift-and-shift (“levantar e mover”) é migrar o sistema do jeito que está, quase sem alterações, por exemplo copiando um servidor para uma máquina virtual na nuvem (IaaS). Vantagens: é a abordagem mais rápida e simples. Desvantagens: o sistema pode não aproveitar bem os recursos da nuvem e continuar tendo todo o trabalho de manutenção. Pense em mudar de casa levando os móveis exatamente como estão: rápido, mas a casa nova pode não combinar com eles.'
          ),
          sl(
            'Replatform e refactor',
            'Replatform (“trocar a plataforma”) é migrar fazendo ajustes pequenos para aproveitar serviços gerenciados, por exemplo trocar o banco de dados instalado por você por um banco gerenciado do provedor. Exige um pouco mais de esforço e reduz manutenção. Refactor (“refazer”) é reescrever partes do sistema para aproveitar de verdade a nuvem, por exemplo usando funções sob demanda (serverless). É a abordagem mais trabalhosa e de maior retorno potencial. Resumo: lift-and-shift = mover; replatform = mover e ajustar; refactor = redesenhar.'
          ),
          sl(
            'Plano e riscos',
            'Antes de migrar: faça um inventário do que existe (sistemas, dados, quem usa e do que depende cada coisa); identifique dados pessoais e as regras de localização e contrato; defina como proteger acessos (MFA, privilégio mínimo); estime custos com contas simples; planeje testes e um plano de retorno (como voltar atrás se algo der errado). Riscos: parada inesperada do serviço, perda ou corrupção de dados, custo maior que o previsto, desempenho pior que o esperado, falta de conhecimento da equipe e dependência de fornecedor.'
          ),
          sl(
            'Erros comuns e resumo',
            'Erros frequentes: migrar sem inventário, descobrindo dependências só quando algo quebra; mover tudo de uma vez em um fim de semana sem plano de retorno; esquecer de treinar a equipe; levar para a nuvem configurações inseguras antigas; e não desligar o ambiente antigo ao final, pagando duas vezes. Boa prática: migrar em etapas, medir os resultados e aprender a cada passo. Outros cursos da plataforma, como Containers e Redes, aprofundam partes técnicas dessa jornada.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma empresa copiou um servidor para uma máquina virtual na nuvem sem alterar o sistema. Qual abordagem de migração foi essa?', 'a', [
          'Lift-and-shift, que move o sistema do jeito que está, quase sem alterações',
          'Refactor, que reescreve o sistema para aproveitar melhor a nuvem',
          'Replatform, que reescreve o banco de dados e o código inteiro do sistema',
          'Replicação, que cria um backup do sistema em outra região do provedor'
        ], 'Mover sem alterar é lift-and-shift. Refactor exige redesenho e replatform faz ajustes pontuais para usar serviços gerenciados.'),
        mcq('q2', 'Uma equipe trocou o banco de dados que administrava por um banco gerenciado do provedor, mantendo o resto do sistema. Qual abordagem foi usada?', 'b', [
          'Lift-and-shift, que mantém o sistema igual e só muda o lugar onde ele roda',
          'Replatform, que move com ajustes para aproveitar serviços gerenciados',
          'Refactor, que exige reescrever todo o código-fonte do sistema',
          'Multicloud, que divide o sistema entre vários provedores ao mesmo tempo'
        ], 'Ajustes pequenos para usar um serviço gerenciado caracterizam replatform. Refactor seria redesenhar o sistema de forma mais ampla.'),
        mcq('q3', 'Qual característica descreve melhor o refactor?', 'd', [
          'Copiar o sistema sem mudanças, com esforço mínimo e ganho imediato garantido',
          'Trocar o endereço do sistema na internet sem tocar em seus componentes internos',
          'Desligar o sistema antigo antes de ter o ambiente novo funcionando e testado',
          'Reescrever partes do sistema para usar a nuvem, com mais esforço e maior ganho potencial'
        ], 'Refactor redesenha o sistema para a nuvem, por exemplo com serverless. É o mais trabalhoso, mas pode trazer os maiores benefícios.'),
        fill('q4', 'Complete: a migração que move o sistema do jeito que está chama-se lift-and-___.', `lift-and-___`, ['shift'], 'Lift-and-shift: levantar o sistema e movê-lo, sem grandes alterações.'),
        mcq('q5', 'Qual sistema é um bom candidato para ser migrado primeiro?', 'c', [
          'O sistema de pagamentos principal, para demonstrar valor logo no início',
          'O sistema mais ligado aos demais, para resolver as dependências entre sistemas de uma vez só',
          'Um ambiente de testes ou site institucional, de baixo risco e poucas dependências',
          'O sistema com mais dados pessoais, para concluir a parte mais difícil primeiro'
        ], 'Começar pequeno permite aprender com baixo risco. Sistemas críticos, muito conectados ou com muitos dados pessoais exigem mais preparo.'),
        mcq('q6', 'Antes de migrar, a equipe quer saber de quais outros sistemas e dados cada aplicação depende. O que ela deve fazer?', 'd', [
          'Migrar tudo primeiro e descobrir as dependências conforme os problemas surgirem',
          'Pedir ao provedor que descubra as dependências por meio da conta de nuvem',
          'Ignorar os dados pessoais, pois o provedor cuida deles após a migração',
          'Inventariar sistemas, dados e dependências, identificando dados pessoais'
        ], 'O inventário evita surpresas e orienta riscos, localização de dados e segurança. O provedor não conhece os sistemas internos do cliente.'),
        mcq('q7', 'Uma empresa quer migrar todos os sistemas em um único fim de semana e sem plano de retorno. Qual o maior risco?', 'b', [
          'A nuvem não aceita receber vários sistemas ao mesmo tempo, o que impede a migração',
          'Uma falha ficar sem forma de voltar atrás, parando o negócio e arriscando dados',
          'O provedor cobrará multa por qualquer migração feita em fins de semana',
          'A empresa perderá o direito de usar autenticação multifator nos sistemas'
        ], 'Sem etapas e plano de retorno, qualquer problema se espalha e não há como reverter. As demais opções não são regras de migração.'),
        fill('q8', 'Complete: o inventário de sistemas e dados deve ser feito ___ de migrar (antes ou depois?).', `O inventário é feito ___ de migrar`, ['antes'], 'O inventário é parte do planejamento e deve vir antes de qualquer movimentação.')
      ]
    },
    {
      id: 'mnb-38-como-se-usa-a-nuvem-console-cli-e-api',
      title: 'Como se usa a nuvem: console, linha de comando e API',
      goal: 'Reconhecer as três formas de usar serviços de nuvem, entender uma requisição, o papel das credenciais e ler uma simulação de API local.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Três portas de entrada',
            'Há três formas principais de usar um serviço de nuvem. 1) Console (painel web): uma página no navegador com botões e formulários, ótima para aprender e para tarefas ocasionais. 2) Linha de comando (CLI): você digita comandos em um terminal, o que permite repetir tarefas e guardá-las em scripts. 3) API: uma forma de os programas conversarem com o serviço, enviando pedidos e recebendo respostas. Na prática, o console e a CLI usam a API por baixo: a API é a base de tudo. Quanto mais automático o uso, mais se usa CLI e API.'
          ),
          sl(
            'Console: o painel web',
            'No console você faz tudo clicando: criar um armazenamento, ligar uma máquina virtual, ver a fatura. Vantagem: visual e fácil de aprender. Desvantagem: tarefas repetitivas ficam lentas e sujeitas a erro humano (esquecer um clique), e é difícil saber depois exatamente o que foi feito. Por segurança, contas que acessam o console devem usar senha forte e autenticação multifator, principalmente as de administrador.'
          ),
          sl(
            'Linha de comando e API: o que é uma requisição',
            'Uma requisição é um pedido que um programa envia a outro pela rede. Em uma API web ela costuma ter: um método (GET para ler, POST para pedir uma ação, entre outros), um caminho (o que você quer, como /maquinas), uma credencial (a prova de quem está pedindo) e, às vezes, um corpo com dados. A resposta traz um código de status (200 significa sucesso, 401 significa credencial ausente ou inválida, 404 significa caminho não encontrado) e dados. A CLI é só uma ferramenta que monta esses pedidos para você a partir de comandos.',
            `ILUSTRATIVO, NÃO EXECUTADO AQUI (provedor e sintaxe fictícios;
confira a documentação do provedor na versão em uso)

# Linha de comando
provedor-cli maquinas listar --regiao <REGIAO>

# Requisição de API equivalente
GET /v1/maquinas
Authorization: Bearer <TOKEN>

# Resposta (resumo)
200 OK
{ "maquinas": [ { "nome": "app-web", "estado": "ligada" } ] }`
          ),
          sl(
            'Credenciais: a chave da porta',
            'Credencial é a prova de identidade usada por programas e scripts, como uma chave de acesso ou um token (uma senha longa gerada pelo serviço). Cuidados: nunca coloque a credencial no código, em repositórios ou em imagens de tela, pois quem a tiver pode agir como você; guarde-a em um cofre de segredos ou em variáveis de ambiente do sistema; dê a ela só as permissões necessárias (privilégio mínimo); troque-a periodicamente e revogue-a se vazar. Nos exemplos deste curso aparecem sempre marcadores como <TOKEN>, nunca valores reais.'
          ),
          sl(
            'Simulando uma API local (sem rede)',
            'Simulação didática em Python puro, sem rede e com dados fictícios: o conceito é o mesmo, uma API real é muito mais complexa. Linha a linha: TOKEN_VALIDO é um marcador de exemplo, não uma credencial real. maquinas guarda duas máquinas fictícias. A função api faz o papel do servidor: se o token estiver errado, devolve o status 401; se o pedido for GET /maquinas, devolve 200 com a lista; se for POST /maquinas/2/ligar, muda o estado da máquina 2 e devolve 200; qualquer outro caminho devolve 404. Depois, o for envia quatro pedidos e imprime método, caminho, status e resposta.',
            `# Simulação de API local, sem rede: uma função faz o papel do servidor (dados fictícios)
import json

TOKEN_VALIDO = "<TOKEN-DE-EXEMPLO>"
maquinas = {"1": {"nome": "app-web", "estado": "ligada"}, "2": {"nome": "relatorios", "estado": "desligada"}}

def api(metodo, caminho, token, corpo=None):
    if token != TOKEN_VALIDO:
        return 401, {"erro": "credencial ausente ou inválida"}
    if metodo == "GET" and caminho == "/maquinas":
        return 200, maquinas
    if metodo == "POST" and caminho == "/maquinas/2/ligar":
        maquinas["2"]["estado"] = "ligada"
        return 200, maquinas["2"]
    return 404, {"erro": "caminho não encontrado"}

pedidos = [
    ("GET", "/maquinas", TOKEN_VALIDO),
    ("GET", "/maquinas", "token-errado"),
    ("POST", "/maquinas/2/ligar", TOKEN_VALIDO),
    ("GET", "/faturas", TOKEN_VALIDO),
]
for metodo, caminho, token in pedidos:
    status, resposta = api(metodo, caminho, token)
    print(metodo, caminho, "->", status, json.dumps(resposta, ensure_ascii=False))

# Saída real desta execução (Python 3):
# GET /maquinas -> 200 {"1": {"nome": "app-web", "estado": "ligada"}, "2": {"nome": "relatorios", "estado": "desligada"}}
# GET /maquinas -> 401 {"erro": "credencial ausente ou inválida"}
# POST /maquinas/2/ligar -> 200 {"nome": "relatorios", "estado": "ligada"}
# GET /faturas -> 404 {"erro": "caminho não encontrado"}`
          ),
          sl(
            'Lendo respostas e boas práticas',
            'Na saída da simulação, os quatro pedidos mostram: o GET com token válido funciona (200); o mesmo GET com token errado é recusado (401), mesmo que o caminho esteja certo; o POST muda algo (a máquina 2 passa a ligada), por isso exige cuidado e permissão; e um caminho que não existe devolve 404. Boas práticas: prefira CLI e API para tarefas repetidas e para registrar o que foi feito; use o console para explorar e aprender; registre (log) os pedidos sem gravar credenciais nem dados pessoais; e nunca teste em produção algo que pode alterar ou apagar recursos sem ter certeza do que o comando faz.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe precisa repetir todos os dias a mesma tarefa de ligar e desligar máquinas de teste. Qual forma de uso é a mais adequada?', 'a', [
          'CLI ou API, pois tarefas repetitivas podem ser automatizadas em scripts',
          'O console, pois clicar em botões diariamente reduz os erros humanos nas tarefas',
          'Não é possível, pois serviços de nuvem não permitem automatizar tarefas',
          'O e-mail do provedor, que liga e desliga as máquinas a cada pedido recebido'
        ], 'CLI e API permitem automação e registro do que foi feito. O console é bom para explorar, mas repetitivo e sujeito a erro humano.'),
        mcq('q2', 'O que é uma requisição em uma API?', 'c', [
          'Uma cópia de segurança dos dados que o serviço guarda no armazenamento do provedor',
          'Uma regra do contrato que define a disponibilidade mensal e os créditos do serviço',
          'Um pedido enviado a um serviço, com método, caminho e credencial, que recebe um status',
          'Um tipo de máquina virtual criada para atender os usuários de uma mesma região'
        ], 'Requisição é o pedido de um programa a outro pela rede, composto de método, caminho, credencial e eventualmente corpo. A resposta traz status e dados.'),
        mcq('q3', 'Na simulação, o GET /maquinas com token errado retornou 401. O que isso significa?', 'a', [
          'A credencial estava inválida ou ausente, então o pedido foi recusado',
          'O caminho /maquinas não existe no servidor, e por isso o pedido falhou',
          'O pedido foi aceito e a lista de máquinas foi enviada normalmente',
          'O servidor está desligado e não conseguiu ler os pedidos enviados'
        ], 'O status 401 indica falha de credencial. Caminho inexistente seria 404 e sucesso seria 200.'),
        fill('q4', 'Complete: na simulação, o status ___ significa que o pedido foi atendido com sucesso.', `status ___ = sucesso`, ['200'], 'O código 200 indica sucesso; 401 indica credencial inválida e 404, caminho não encontrado.'),
        mcq('q5', 'Um programador colou um token de acesso direto em um arquivo de código que será enviado a um repositório. Qual é o risco?', 'c', [
          'O código ficará mais lento, pois tokens consomem muita memória do computador',
          'Não há risco, pois repositórios apagam credenciais automaticamente ao receber o código',
          'Quem tiver acesso ao repositório poderá usar o token e agir com as permissões dele',
          'O token passará a valer também em outros provedores de nuvem, além do atual'
        ], 'Credenciais no código se espalham junto com ele. O correto é usar cofre de segredos ou variáveis de ambiente, com permissões mínimas e troca periódica.'),
        mcq('q6', 'Na simulação, GET /faturas retornou 404, mesmo com token válido. Por que isso aconteceu?', 'b', [
          'A credencial só era válida para o caminho /maquinas e foi recusada',
          'O caminho /faturas não existe nessa API, apesar de a credencial estar correta',
          'O servidor entendeu que o método GET é proibido em qualquer caminho',
          'A resposta 404 indica que a máquina 2 foi desligada durante o teste'
        ], 'O 404 é de caminho não encontrado: o código da simulação só trata /maquinas e /maquinas/2/ligar. Falha de credencial seria 401.'),
        mcq('q7', 'Qual é a diferença de intenção entre GET /maquinas e POST /maquinas/2/ligar na simulação?', 'd', [
          'GET altera as máquinas e POST só lê os dados, embora tenham aparência igual',
          'Os dois fazem exatamente a mesma coisa e diferem só no nome do método',
          'GET exige credencial e POST dispensa credencial, por ser mais simples',
          'GET lê a lista, enquanto POST pede uma ação que altera o estado da máquina'
        ], 'Na saída, o GET só mostrou os dados e o POST mudou a máquina 2 de desligada para ligada. Ações que alteram exigem mais cuidado e permissões.'),
        fill('q8', 'Complete: o token real nunca deve ficar dentro do ___ do programa; use um cofre de segredos.', `O token real não fica no ___ do programa`, ['código', 'codigo', 'repositório', 'repositorio'], 'Credenciais no código vazam com ele. Em exemplos usamos marcadores como <TOKEN-DE-EXEMPLO>.')
      ]
    },
    {
      id: 'mnb-39-nuvem-e-sustentabilidade',
      title: 'Nuvem e sustentabilidade',
      goal: 'Entender de forma conceitual como compartilhar recursos, utilização e desligar o que não é usado se relacionam com o impacto ambiental da tecnologia.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Tecnologia também consome recursos',
            'Servidores, redes e datacenters consomem energia (para funcionar e para resfriar), água em alguns sistemas de refrigeração, e materiais para serem fabricados. Quando um computador fica ligado sem fazer nada útil, esse consumo continua. Sustentabilidade, neste contexto, é usar a tecnologia reduzindo desperdício e impacto. Esta aula é conceitual: não traz números, porque eles variam muito entre regiões, equipamentos e épocas, e devem ser consultados nas informações do próprio provedor.'
          ),
          sl(
            'Compartilhar recursos',
            'Na nuvem, muitos clientes compartilham a mesma infraestrutura (lembre-se da virtualização: um servidor físico serve vários ambientes). A ideia é que, juntando os usos, os equipamentos fiquem mais ocupados do que ficariam se cada organização tivesse os seus, com folga para o pior caso. Analogia: um ônibus lotado leva mais pessoas com menos veículos do que muitos carros com um passageiro só. Isso pode reduzir desperdício, mas depende de como o provedor opera e de como o cliente usa.'
          ),
          sl(
            'Utilização e ociosidade',
            'Utilização é quanto de um recurso está realmente sendo usado. Um recurso ocioso é aquele que está ligado e reservado, mas quase não faz nada. Em servidores próprios, é comum ter equipamentos dimensionados para o pico e ociosos no resto do tempo. A elasticidade da nuvem (aumentar e diminuir conforme a demanda) ajuda a alinhar o recurso ao uso real. Mas só ajuda se o cliente de fato diminui o que não precisa: máquinas esquecidas ligadas gastam energia e dinheiro.'
          ),
          sl(
            'O que o cliente pode fazer',
            'Medidas simples: desligar ambientes de teste fora do horário de uso; dimensionar certo (máquinas do tamanho necessário, sem exagero); apagar dados e recursos que não servem mais (respeitando prazos de guarda e a privacidade); escolher serviços gerenciados e sem servidor quando fizerem sentido, pois o provedor ocupa os equipamentos de forma mais compartilhada; e acompanhar relatórios de uso e custo. Em muitos casos, economizar recursos também economiza dinheiro, mas não são a mesma coisa: confira os dois.'
          ),
          sl(
            'Cuidado com o efeito colateral',
            'Nuvem não é automaticamente sustentável. Como é muito fácil criar recursos, a organização pode acabar usando mais do que usava antes, anulando o ganho. Também há diferenças entre provedores e regiões em energia e práticas ambientais; os provedores costumam publicar informações a respeito, que devem ser lidas com senso crítico e conforme a documentação na versão em uso. Não compare provedores por afirmações genéricas: peça dados específicos e entenda como foram medidos.'
          ),
          sl(
            'Resumo prático',
            'Ideias para guardar: compartilhar infraestrutura tende a aproveitar melhor os equipamentos; o que importa é a utilização real, não só o que está contratado; desligar e apagar o que não se usa é a ação mais simples e ao alcance de todos; e informação ambiental de provedores deve ser consultada nas fontes oficiais, sem números inventados ou promessas absolutas. Sustentabilidade combina bem com boas práticas já vistas: acompanhar custos, evitar desperdício e dimensionar conforme a necessidade.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Por que compartilhar infraestrutura na nuvem pode reduzir desperdício?', 'a', [
          'Porque juntar a demanda de vários clientes tende a manter os equipamentos mais ocupados',
          'Porque servidores compartilhados consomem pouca energia enquanto estão em uso',
          'Porque cada cliente passa a ocupar um servidor físico inteiro só para si',
          'Porque a virtualização elimina a necessidade de datacenters e de equipamentos'
        ], 'Juntar demandas aumenta a ocupação média dos equipamentos, como um ônibus lotado. Servidores sempre consomem energia, e virtualização não elimina o hardware.'),
        mcq('q2', 'O que é um recurso ocioso?', 'd', [
          'Um recurso que o provedor desligou por falta de pagamento do cliente',
          'Um recurso que só funciona com autenticação multifator ativada',
          'Um recurso usado no limite máximo de sua capacidade o tempo todo',
          'Um recurso ligado e reservado que quase não está sendo usado'
        ], 'Ociosidade é baixa utilização com recurso ligado, gerando consumo e custo sem benefício.'),
        mcq('q3', 'Uma equipe tem ambientes de teste ligados dia e noite, mas só os usa em horário comercial. Qual medida simples ajuda?', 'b', [
          'Aumentar o tamanho das máquinas para que terminem os testes mais depressa',
          'Desligar os ambientes fora do horário de uso, com agendamento automático',
          'Duplicar os ambientes em outra região para garantir a disponibilidade',
          'Manter tudo ligado, pois a nuvem não gasta energia quando ninguém usa'
        ], 'Desligar o que não é usado reduz consumo e custo. Aumentar ou duplicar recursos faz o contrário, e recursos ligados consomem mesmo sem uso.'),
        fill('q4', 'Complete: um servidor ligado e sem uso é um recurso ___.', `Servidor ligado sem uso = recurso ___`, ['ocioso', 'ociosos'], 'Recurso ocioso é o que está ligado e reservado, mas pouco utilizado.'),
        mcq('q5', 'Uma empresa migrou para a nuvem e, por ser fácil criar recursos, passou a usar bem mais do que antes. O que isso ilustra?', 'c', [
          'Que a nuvem é mais sustentável que servidores próprios, por definição, em qualquer uso',
          'Que sustentabilidade e custo são totalmente independentes na nuvem',
          'Que a nuvem não é sustentável por si só: o uso maior pode anular o ganho',
          'Que a elasticidade da nuvem impede qualquer aumento de consumo'
        ], 'Facilidade de criar recursos pode gerar mais consumo. O ganho depende de acompanhar e reduzir o que não é necessário.'),
        mcq('q6', 'Um gestor quer comparar o impacto ambiental de dois provedores. Qual atitude é mais adequada?', 'b', [
          'Escolher pelo provedor que fizer a promessa mais forte em sua propaganda',
          'Consultar as informações oficiais e entender como os dados foram medidos',
          'Usar números divulgados em redes sociais, sem verificar a origem',
          'Concluir que os provedores são iguais e dispensar a comparação entre eles'
        ], 'É preciso dados específicos de fontes oficiais, com a metodologia. Promessas genéricas ou números sem origem não sustentam uma comparação.'),
        mcq('q7', 'Qual ação reduz tanto o impacto ambiental quanto o custo, na maioria dos casos?', 'd', [
          'Contratar mais capacidade do que o necessário para garantir uma folga grande',
          'Criar cópias extras de tudo e mantê-las por tempo indeterminado',
          'Evitar acompanhar relatórios de uso para não gerar preocupação',
          'Dimensionar conforme a necessidade e apagar o que não é mais usado'
        ], 'Menos recurso desperdiçado significa menos energia e menos cobrança. Superdimensionar, copiar sem fim e ignorar relatórios fazem o oposto. Ao apagar dados, respeitam-se prazos de guarda.'),
        fill('q8', 'Complete: o que importa para o desperdício é a ___ real do recurso, isto é, quanto ele é de fato usado.', `Quanto o recurso é de fato usado = ___ real`, ['utilização', 'utilizacao'], 'Utilização é a medida de quanto um recurso é realmente usado.')
      ]
    },
    {
      id: 'mnb-40-casos-de-uso-por-porte-e-setor',
      title: 'Casos de uso por porte e setor',
      goal: 'Ver, em alto nível, como startup, escola, pequena empresa, varejo, saúde e governo costumam combinar modelos de serviço e de implantação e quais cuidados cada um exige.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Como ler estes casos',
            'Os casos a seguir são exemplos didáticos e genéricos, sem estatísticas e sem recomendar marcas. Eles mostram como os conceitos do módulo (SaaS, PaaS, IaaS, modelos de implantação, segurança, privacidade, custos) aparecem em situações diferentes. Não são receitas: cada organização deve avaliar as suas necessidades, o contrato e a legislação aplicável, com apoio jurídico quando necessário.'
          ),
          sl(
            'Startup e escola',
            'Startup: precisa testar ideias rápido e gastar pouco no início. Costuma usar PaaS e serviços gerenciados para publicar o produto sem administrar servidores, e SaaS para e-mail, planilhas e atendimento. Cuidados: acompanhar custos, evitar dependência excessiva de um fornecedor e tratar bem os dados dos usuários desde o começo. Escola: precisa de ferramentas de e-mail, documentos e aulas online, em geral SaaS. Cuidados: dados de alunos, muitos deles menores de idade, exigem atenção redobrada, com acessos por papéis (professor, aluno, secretaria), MFA para quem administra e cuidado com a localização dos dados e o contrato.'
          ),
          sl(
            'Pequena empresa e varejo',
            'Pequena empresa: costuma ter pouca equipe de tecnologia, então prefere SaaS para e-mail, contabilidade e gestão, e backup em nuvem seguindo a regra 3-2-1. Cuidados: senhas fortes, MFA, revisar acessos de quem sai e ler o contrato. Varejo: tem picos de demanda em datas de promoção e se beneficia da elasticidade para a loja virtual; usa PaaS ou IaaS para o sistema próprio e SaaS para outras funções. Cuidados: disponibilidade nos picos, dados de clientes e de pagamentos (que seguem regras específicas do setor) e custos que crescem com o uso.'
          ),
          sl(
            'Saúde e governo',
            'Saúde: lida com dados sensíveis dos pacientes. A nuvem pode ajudar com agendamentos, prontuários e imagens, mas exige proteção reforçada: acessos mínimos e auditados, criptografia, backup testado, atenção à localização dos dados e às regras do setor e da LGPD. Governo: serve muitas pessoas e guarda dados de cidadãos, com exigências de transparência, continuidade e soberania sobre os dados. Costuma avaliar nuvem pública, privada ou híbrida conforme a sensibilidade de cada sistema e as normas aplicáveis. Em ambos, a análise jurídica e de segurança é parte do projeto.'
          ),
          sl(
            'Padrões que se repetem',
            'Observe o que se repete: quanto menos equipe técnica, mais se escolhe SaaS e serviços gerenciados; quanto mais controle é exigido, mais se avalia IaaS, nuvem privada ou híbrida; quanto mais sensíveis os dados, mais cuidado com acessos, criptografia, backup, localização e contrato; e em todos os casos o cliente continua responsável por dados e acessos. Não existe modelo certo para todos: existe o modelo adequado à necessidade, ao risco e ao orçamento.'
          ),
          sl(
            'Erros comuns ao escolher por porte ou setor',
            'Erros frequentes: copiar o que uma organização maior faz sem ter a mesma equipe ou necessidade; escolher só por preço e esquecer segurança e privacidade; achar que o setor “de menos risco” dispensa cuidados básicos; ignorar que a necessidade muda com o crescimento (a startup de hoje pode precisar de mais controle amanhã); e não planejar a saída. Revise a escolha periodicamente e registre os motivos da decisão.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma pequena empresa quase sem equipe de tecnologia precisa de e-mail, planilhas e gestão financeira. Qual abordagem costuma combinar mais com esse perfil?', 'a', [
          'Serviços SaaS prontos, com MFA e backup, pois exigem pouca administração própria',
          'IaaS com sistemas montados do zero em máquinas virtuais administradas pela própria empresa',
          'Uma nuvem privada própria, com datacenter e equipe dedicada de infraestrutura',
          'Evitar ferramentas online e trabalhar só em papel, para eliminar o risco de segurança'
        ], 'SaaS entrega o aplicativo pronto e reduz a administração, ideal para equipes pequenas. Ainda assim, MFA, backup e acessos são do cliente.'),
        mcq('q2', 'Uma loja virtual tem picos fortes de acesso em datas promocionais. Qual característica da nuvem ajuda nesse caso?', 'c', [
          'A criptografia em repouso, que aumenta a velocidade do site nos picos',
          'A regra 3-2-1, que impede qualquer pico de demanda por meio de cópias',
          'A elasticidade, que aumenta os recursos nos picos e os reduz depois',
          'O SLA, que impede o aumento de acessos durante as promoções'
        ], 'Elasticidade ajusta os recursos à demanda. Criptografia e backup protegem dados; SLA define compromissos, mas não controla o número de acessos.'),
        mcq('q3', 'Uma escola usa um serviço online para e-mail e documentos de alunos, muitos menores de idade. Qual cuidado é essencial?', 'a', [
          'Controlar acessos por papéis, usar MFA para administradores e conferir contrato e dados',
          'Dar acesso de administrador aos professores para evitar pedidos de ajuda à secretaria',
          'Compartilhar uma única senha da escola entre alunos e funcionários, por praticidade',
          'Dispensar as regras de privacidade, já que o serviço é gratuito para a escola'
        ], 'Dados de alunos exigem proteção reforçada: privilégio mínimo, MFA em contas poderosas e atenção a contrato e localização. Senha compartilhada e administração para todos fazem o contrário.'),
        fill('q4', 'Complete: em um hospital, os dados dos pacientes são dados pessoais ___, que exigem cuidado ainda maior.', `Dados de saúde = dados pessoais ___`, ['sensíveis', 'sensiveis', 'sensível', 'sensivel'], 'Dados de saúde são tratados como sensíveis e exigem proteção reforçada.'),
        mcq('q5', 'Uma startup quer publicar rapidamente seu aplicativo sem administrar servidores nem sistemas operacionais. Qual modelo de serviço combina mais?', 'b', [
          'IaaS, pois o provedor administra o sistema operacional das máquinas por ela',
          'PaaS, pois o provedor cuida da plataforma e a startup cuida do código e dos dados',
          'SaaS, pois a startup usaria o aplicativo de outra empresa como se fosse o seu produto',
          'Nuvem privada própria, pois exige menos tempo de preparação que um serviço pronto'
        ], 'PaaS entrega o ambiente pronto, e o código continua do cliente. Em IaaS o sistema operacional é do cliente, e SaaS é o aplicativo pronto de terceiros.'),
        mcq('q6', 'Um órgão público avalia onde colocar sistemas com dados sensíveis de cidadãos. Qual abordagem é razoável?', 'c', [
          'Colocar os sistemas na nuvem pública sem distinção, para padronizar o ambiente',
          'Manter os sistemas fora da nuvem, pois uma nuvem não consegue proteger dados',
          'Avaliar nuvem pública, privada ou híbrida conforme a sensibilidade de cada sistema',
          'Escolher pelo menor preço entre os provedores, sem analisar contrato nem localização'
        ], 'A escolha deve considerar sensibilidade, normas e contrato, e pode combinar modelos (híbrida). Nem tudo vai para a nuvem pública, nem tudo precisa ficar fora.'),
        mcq('q7', 'Qual padrão aparece nos casos estudados?', 'd', [
          'Quanto maior a organização, mais ela deve escolher SaaS e abrir mão de qualquer controle',
          'Quanto menor o risco do setor, menos importam senhas, acessos e backup',
          'Quanto mais cara a solução, mais a responsabilidade passa para o provedor',
          'Menos equipe técnica e mais necessidade de rapidez levam a SaaS e serviços gerenciados'
        ], 'Menos equipe técnica favorece serviços prontos; mais exigência de controle leva a IaaS, privada ou híbrida. O cliente segue responsável por dados e acessos, e preço não transfere responsabilidade.'),
        fill('q8', 'Complete: em todos os casos, o cliente continua responsável pelos seus dados e pelos ___.', `O cliente continua responsável por dados e ___`, ['acessos', 'acesso', 'contas'], 'Dados e acessos ficam com o cliente em qualquer modelo (responsabilidade compartilhada).')
      ]
    },
    {
      id: 'mnb-41-glossario-e-proximos-passos',
      title: 'Glossário e próximos passos',
      goal: 'Revisar os termos do nível iniciante, montar um mapa conceitual, saber quando cada modelo se aplica e ver o que vem no nível intermediário.',
      xp: 20,
      intro: {
        slides: [
          sl(
            'Glossário A: base da nuvem',
            'Computação em nuvem: uso de recursos de computação (servidores, armazenamento, redes, programas) pela internet, sob demanda e com pagamento conforme o uso. Provedor: empresa que oferece o serviço; cliente: quem contrata. Região: área geográfica com datacenters; zona: parte isolada dentro de uma região. Virtualização: técnica que divide um servidor físico em vários ambientes independentes. Máquina virtual: um computador simulado por software. Elasticidade: aumentar ou reduzir recursos conforme a demanda. Disponibilidade: o serviço estar acessível quando se precisa; SLA: acordo de nível de serviço.'
          ),
          sl(
            'Glossário B: modelos',
            'IaaS: infraestrutura como serviço (máquinas virtuais e rede; você cuida do sistema operacional para cima). PaaS: plataforma como serviço (ambiente pronto para o seu código). SaaS: software como serviço (aplicativo pronto). Serverless: funções sob demanda, sem administrar servidores. Nuvem pública: infraestrutura compartilhada oferecida por um provedor. Privada: dedicada a uma organização. Híbrida: combinação de pública e privada (ou local) integradas. Multicloud: uso de mais de um provedor. Armazenamento de objetos e banco gerenciado: serviços prontos para guardar arquivos e dados.'
          ),
          sl(
            'Glossário C: segurança, privacidade e contratos',
            'Responsabilidade compartilhada: o provedor cuida da segurança DA nuvem; o cliente, da segurança NA nuvem (dados, acessos, configuração). IAM: identidade e acesso; privilégio mínimo: só as permissões necessárias; MFA: autenticação multifator. Criptografia em repouso e em trânsito: proteger dados guardados e dados em deslocamento. Backup: cópia para voltar no tempo (regra 3-2-1, com teste de restauração); replicação: cópia sempre igual, que não substitui o backup. LGPD: lei brasileira de proteção de dados pessoais; controlador e operador: papéis no tratamento. Lock-in: dependência do fornecedor. API: forma de programas conversarem com o serviço.'
          ),
          sl(
            'Mapa conceitual',
            'Veja como as ideias se conectam: o MODELO DE SERVIÇO (IaaS, PaaS, SaaS) define quanto você administra; o MODELO DE IMPLANTAÇÃO (pública, privada, híbrida, multicloud) define onde e para quem a infraestrutura existe; as CARACTERÍSTICAS (elasticidade, medição de uso) explicam custo e escala; a RESPONSABILIDADE COMPARTILHADA diz o que segurança e privacidade exigem de você; e CONTRATO, SLA e SAÍDA definem as regras do jogo. Uma boa decisão passa por todos esses blocos.',
            `Necessidade
   |
   v
Modelo de serviço (IaaS / PaaS / SaaS)
Modelo de implantação (pública / privada / híbrida / multicloud)
   |
   v
Responsabilidade compartilhada -> segurança, acessos, dados, backup
   |
   v
Contrato, SLA, privacidade (LGPD), custo e plano de saída`
          ),
          sl(
            'Quando usar cada modelo',
            'SaaS: quando você só quer usar uma função pronta (e-mail, planilhas, gestão) com pouca administração. PaaS: quando você desenvolve um aplicativo e quer focar no código, deixando plataforma e sistema para o provedor. IaaS: quando precisa de controle sobre o sistema operacional e a instalação de programas, aceitando mais responsabilidade. Serverless: para tarefas curtas acionadas por eventos, com uso muito variável. Nuvem pública para começar rápido e escalar; privada ou híbrida quando há exigências de controle, regras específicas ou sistemas que não podem sair do local. Multicloud, quando há motivo claro, pois aumenta a complexidade.'
          ),
          sl(
            'Próximos passos',
            'Você concluiu o nível iniciante: sabe o que é nuvem, seus modelos, a divisão de responsabilidades, o básico de segurança, privacidade e contratos, e como escolher e migrar. No nível intermediário, esses conceitos serão aprofundados e aplicados em decisões mais detalhadas, com mais exemplos de custos, segurança, arquitetura e operação. Para consolidar: revise o glossário, refaça as simulações em Python alterando valores, e pratique explicando com suas palavras o que é IaaS, PaaS e SaaS e quem é responsável por quê. Cursos de Containers, Redes e Cibersegurança da plataforma complementam este tema.'
          )
        ]
      },
      questions: [
        mcq('q1', 'Uma equipe quer apenas usar um serviço de e-mail e planilhas, sem administrar nada. Qual modelo de serviço é o mais adequado?', 'a', [
          'SaaS, porque entrega o aplicativo pronto, sem exigir administração de servidores',
          'IaaS, porque dá o computador vazio para instalar o programa de e-mail',
          'PaaS, porque oferece o ambiente para programar um novo aplicativo de e-mail',
          'Serverless, porque o e-mail é uma função executada uma vez por mês'
        ], 'Para usar aplicativos prontos com mínima administração, o modelo é SaaS. IaaS e PaaS exigem construir e administrar mais camadas.'),
        mcq('q2', 'Uma empresa precisa escolher o sistema operacional e instalar programas específicos em seus servidores na nuvem. Qual modelo oferece esse controle?', 'b', [
          'SaaS, pois o cliente instala qualquer programa no aplicativo pronto',
          'IaaS, em que o cliente cuida do sistema operacional e dos programas instalados',
          'PaaS, pois o cliente escolhe e atualiza o sistema operacional da plataforma',
          'Não é possível, pois a nuvem não permite escolher o sistema operacional'
        ], 'IaaS entrega máquinas virtuais e o cliente cuida do sistema operacional para cima. Em PaaS e SaaS, o sistema fica com o provedor.'),
        mcq('q3', 'Uma equipe de desenvolvimento quer publicar um aplicativo focando no código e deixando a plataforma e o sistema com o provedor. Qual modelo combina?', 'c', [
          'IaaS, que exige que o cliente administre o sistema operacional',
          'SaaS, que entrega aplicativos já prontos e fechados ao cliente',
          'PaaS, que entrega o ambiente pronto para o código do cliente',
          'Nuvem privada, que é um modelo de serviço e não de implantação'
        ], 'PaaS é a plataforma para rodar o código do cliente. Nuvem privada é modelo de implantação, não de serviço.'),
        fill('q4', 'Complete: IaaS, PaaS e ___ são os três modelos de serviço do nível iniciante.', `IaaS, PaaS e ___`, ['SaaS', 'saas'], 'Os três modelos de serviço são IaaS, PaaS e SaaS.'),
        mcq('q5', 'Qual alternativa define melhor nuvem híbrida?', 'd', [
          'Uso de dois provedores públicos ao mesmo tempo para o mesmo sistema',
          'Nuvem em que o provedor cuida da estrutura e o cliente só usa o aplicativo',
          'Nuvem dedicada a uma única organização, sem qualquer integração com outras',
          'Combinação integrada de nuvem pública e privada (ou infraestrutura local)'
        ], 'Híbrida mistura ambientes diferentes de forma integrada. Dois provedores públicos é multicloud; aplicativo pronto é SaaS; dedicada a uma organização é privada.'),
        mcq('q6', 'Qual afirmação sobre responsabilidade compartilhada está correta?', 'c', [
          'O provedor cuida de tudo em SaaS, inclusive das senhas escolhidas pelos usuários',
          'O cliente cuida do datacenter físico, e o provedor cuida de dados e acessos',
          'O provedor cuida da segurança da nuvem, e o cliente cuida de dados, acessos e configurações',
          'A divisão de responsabilidades é a mesma em qualquer serviço e dispensa leitura de documentação'
        ], 'Datacenter e infraestrutura são do provedor; dados, acessos e configuração ficam com o cliente em todos os modelos. A divisão exata varia por serviço, por isso se consulta a documentação.'),
        mcq('q7', 'Uma empresa tem backups diários, mas nunca restaurou nenhum. O que o glossário recomenda para ter segurança de que eles funcionam?', 'd', [
          'Aumentar a frequência dos backups e esperar um incidente real para testá-los',
          'Trocar o backup por replicação, já que a réplica é igual ao original',
          'Criptografar o backup e guardar a chave junto dele no mesmo local',
          'Fazer um teste de restauração e manter cópias seguindo a regra 3-2-1'
        ], 'Só um teste de restauração prova que o backup funciona, e a regra 3-2-1 diversifica cópias e locais. Replicação não substitui backup, e chave junto do dado cifrado anula a proteção.'),
        fill('q8', 'Complete: uma função executada sob demanda, sem o cliente administrar servidores, é chamada de ___.', `Função sob demanda sem administrar servidores = ___`, ['serverless', 'faas', 'sem servidor'], 'Serverless (ou FaaS) executa funções sob demanda, sem o cliente administrar servidores.')
      ]
    },
  ]
};

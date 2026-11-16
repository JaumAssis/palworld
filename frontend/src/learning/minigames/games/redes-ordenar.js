export default {
  title: 'Passo a passo da rede',
  summary: 'Ordene camadas, DHCP, encapsulamento, DNS, switch e a abertura de um site, na sequência em que acontecem.',
  phases: [
    {
      title: 'As camadas do modelo OSI',
      intro: 'O modelo OSI divide a comunicação em 7 camadas, numeradas de baixo para cima: a camada 1 é a física e a 7 é a que fala com o programa do usuário.',
      prompt: 'Ordene as camadas do OSI, da camada 7 (topo) até a camada 1 (base).',
      items: [
        'Aplicação',
        'Apresentação',
        'Sessão',
        'Transporte',
        'Rede',
        'Enlace de dados',
        'Física'
      ],
      hint: 'Comece pelo que fica mais perto do programa do usuário e termine no cabo ou no sinal.',
      explanation: 'De cima para baixo: 7 Aplicação, 6 Apresentação, 5 Sessão, 4 Transporte, 3 Rede, 2 Enlace de dados e 1 Física. Transporte cuida de portas e TCP/UDP, Rede cuida do endereço IP e do roteamento, e Enlace cuida da comunicação dentro da mesma rede.'
    },
    {
      title: 'Recebendo um IP por DHCP',
      intro: 'O DHCP entrega IP e configurações automaticamente. A conversa tem 4 mensagens, resumidas na sigla DORA: Discover, Offer, Request e Acknowledge.',
      prompt: 'Coloque as mensagens do DHCP na ordem em que acontecem.',
      items: [
        'Discover: o cliente, sem IP, pergunta em broadcast se há um servidor DHCP',
        'Offer: o servidor oferece um IP e as configurações',
        'Request: o cliente aceita a oferta e a solicita formalmente',
        'Acknowledge: o servidor confirma e o cliente passa a usar o IP'
      ],
      hint: 'A sigla DORA já mostra a sequência.',
      explanation: 'O cliente começa sem IP e descobre servidores (Discover). O servidor oferece (Offer), o cliente pede aquele IP (Request) e o servidor confirma (Acknowledge). Só depois da confirmação o cliente pode usar o endereço.'
    },
    {
      title: 'Envelopes de cada camada',
      intro: 'Ao enviar dados, cada camada coloca seu próprio cabeçalho, como um envelope dentro de outro. Esse processo se chama encapsulamento, e a unidade de dados muda de nome a cada camada.',
      prompt: 'Ordene as unidades de dados na sequência do encapsulamento, de cima para baixo.',
      items: [
        'Dados da aplicação',
        'Segmento (camada de transporte, com portas)',
        'Pacote (camada de rede, com endereços IP)',
        'Quadro (camada de enlace, com endereços MAC)',
        'Bits no meio físico'
      ],
      hint: 'Cada passo acrescenta um cabeçalho de uma camada mais baixa.',
      explanation: 'Os dados descem pelas camadas: o transporte forma o segmento, a rede forma o pacote com o IP, o enlace forma o quadro com o MAC e, por fim, o quadro vira bits no meio físico. No destino ocorre o caminho inverso, o desencapsulamento.'
    },
    {
      title: 'Resolvendo um nome com DNS',
      intro: 'O computador pergunta a um resolver, que faz consultas iterativas: primeiro à raiz, depois ao servidor do TLD (como .br) e por fim ao servidor autoritativo do domínio, que sabe o IP.',
      prompt: 'Ordene a resolução de www.exemplo.com.br quando o resolver ainda não tem a resposta guardada.',
      items: [
        'O computador pergunta ao resolver: qual o IP de www.exemplo.com.br?',
        'O resolver não tem a resposta em cache e consulta um servidor raiz',
        'A raiz indica o servidor do TLD .br; o resolver o consulta',
        'O servidor do TLD indica o servidor autoritativo do domínio',
        'O servidor autoritativo informa o IP do host',
        'O resolver devolve o IP ao computador'
      ],
      hint: 'A pergunta vai do mais genérico (raiz) ao mais específico (autoritativo).',
      explanation: 'O resolver só começa as consultas iterativas porque não tinha a resposta em cache. Cada servidor aponta para o próximo da hierarquia, da raiz ao TLD e ao autoritativo, que finalmente informa o IP. O resolver então responde ao computador e guarda o resultado.'
    },
    {
      title: 'Como o switch aprende',
      intro: 'O switch aprende em qual porta cada dispositivo está lendo o MAC de ORIGEM dos quadros. Se o destino é desconhecido, ele inunda (flooding) todas as portas, menos a de origem.',
      prompt: 'Ordene o que acontece com um switch de tabela vazia quando o PC-A (porta 1) fala com o PC-B (porta 2).',
      items: [
        'O PC-A envia um quadro para o PC-B',
        'O switch aprende que o PC-A está na porta 1',
        'Como o PC-B é desconhecido, o switch inunda as demais portas',
        'O PC-B responde ao PC-A',
        'O switch aprende que o PC-B está na porta 2',
        'O switch envia o quadro apenas pela porta 1, onde está o PC-A'
      ],
      hint: 'O switch só aprende um MAC quando vê um quadro vindo dele.',
      explanation: 'O primeiro quadro ensina onde está o PC-A, mas o PC-B ainda é desconhecido e por isso há flooding. A resposta do PC-B ensina onde ele está e, como o PC-A já era conhecido, o quadro vai só pela porta 1. As próximas conversas já são encaminhadas direto.'
    },
    {
      title: 'Abrindo um site, de ponta a ponta',
      intro: 'Ao abrir um site HTTPS, várias peças trabalham em sequência: o DHCP já deu a configuração, o DNS acha o IP, o TCP abre a conexão, o TLS protege e o HTTP leva a requisição e a página.',
      prompt: 'Ordene as etapas, da configuração do aparelho até a página aparecer.',
      items: [
        'O DHCP já entregou IP, gateway e servidor DNS ao aparelho',
        'O DNS traduz o nome do site em endereço IP',
        'O TCP abre a conexão: SYN, SYN-ACK, ACK',
        'O TLS apresenta o certificado e combina as chaves de criptografia',
        'O navegador envia a requisição HTTP (GET)',
        'O servidor responde 200 OK e o navegador desenha a página'
      ],
      hint: 'Antes de falar HTTP é preciso ter o IP, a conexão e a camada de segurança.',
      explanation: 'Sem configuração de rede não há como perguntar ao DNS, e sem o IP não há como abrir a conexão TCP. O TLS roda sobre a conexão aberta e só então o HTTP trafega, já protegido. Por fim, o servidor responde e o navegador monta a página.'
    }
  ]
}

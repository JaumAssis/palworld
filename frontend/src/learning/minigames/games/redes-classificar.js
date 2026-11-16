export default {
  title: 'Cada peça da rede',
  summary: 'Classifique protocolos por camada, TCP e UDP, tipos de IP, equipamentos e sintomas de problemas de rede.',
  phases: [
    {
      title: 'Protocolo e camada',
      intro: 'HTTP e DNS são protocolos de aplicação. TCP e UDP ficam na camada de transporte, com portas. IP e ICMP ficam na camada de rede.',
      prompt: 'Coloque cada protocolo na camada em que ele atua.',
      buckets: ['Aplicação', 'Transporte', 'Rede'],
      items: [
        { text: 'HTTP', bucket: 0, why: 'HTTP é o protocolo da web, um serviço de aplicação.' },
        { text: 'DNS', bucket: 0, why: 'DNS traduz nomes em IPs e é um protocolo de aplicação.' },
        { text: 'TCP', bucket: 1, why: 'TCP faz a comunicação entre processos, usando portas.' },
        { text: 'UDP', bucket: 1, why: 'UDP também é da camada de transporte, sem conexão.' },
        { text: 'IP', bucket: 2, why: 'IP cuida do endereçamento lógico e do roteamento.' },
        { text: 'ICMP', bucket: 2, why: 'ICMP leva mensagens de controle e erro na camada de rede, como as usadas pelo ping.' }
      ],
      hint: 'Portas são do transporte; endereços IP são da rede; serviços usados por programas são da aplicação.',
      explanation: 'Cada protocolo resolve um problema de uma camada. A aplicação define o serviço, o transporte identifica o processo por meio de portas e a rede leva o pacote de um endereço IP até outro.'
    },
    {
      title: 'TCP ou UDP?',
      intro: 'O TCP abre conexão com o three-way handshake, confirma, reordena e retransmite o que se perde. O UDP não tem conexão nem garantia de entrega, mas é leve e rápido, e por isso serve ao tempo real.',
      prompt: 'Coloque cada característica no protocolo de transporte certo.',
      buckets: ['TCP', 'UDP'],
      items: [
        { text: 'Abre a conexão com SYN, SYN-ACK e ACK', bucket: 0, why: 'Esse é o three-way handshake do TCP.' },
        { text: 'Retransmite segmentos perdidos', bucket: 0, why: 'A confiabilidade do TCP inclui retransmitir o que se perdeu.' },
        { text: 'Entrega os dados em ordem à aplicação', bucket: 0, why: 'O TCP numera os segmentos e reordena no destino.' },
        { text: 'Sem conexão e sem garantia de entrega', bucket: 1, why: 'O UDP simplesmente envia os datagramas.' },
        { text: 'Consultas DNS simples costumam usá-lo na porta 53', bucket: 1, why: 'O DNS costuma usar UDP para perguntas e respostas curtas.' },
        { text: 'Comum em voz e vídeo em tempo real', bucket: 1, why: 'No tempo real, atraso é pior do que perder um pedacinho do fluxo.' }
      ],
      hint: 'Pergunte: essa característica exige conexão e confiabilidade, ou só envia e segue?',
      explanation: 'O TCP troca velocidade por confiabilidade: conexão, confirmação, ordem e retransmissão. O UDP é mais leve e aceita perdas, o que combina com consultas curtas e com tráfego em tempo real.'
    },
    {
      title: 'Público, privado ou loopback?',
      intro: 'IPs privados (RFC 1918) são 10.0.0.0/8, 172.16.0.0 a 172.31.255.255 e 192.168.0.0/16, e não são roteados na internet. A faixa 127.0.0.0/8 é o loopback, que aponta para a própria máquina. O resto é público; neste exercício, os endereços de exemplo 198.51.100.x e 203.0.113.x representam IPs públicos.',
      prompt: 'Classifique cada endereço IPv4.',
      buckets: ['Privado', 'Público', 'Loopback'],
      items: [
        { text: '10.20.30.40', bucket: 0, why: 'Está dentro de 10.0.0.0/8, faixa privada.' },
        { text: '172.20.1.5', bucket: 0, why: '172.16.0.0 a 172.31.255.255 é faixa privada, e 172.20 está nela.' },
        { text: '192.168.0.10', bucket: 0, why: 'Está dentro de 192.168.0.0/16, faixa privada.' },
        { text: '198.51.100.25 (exemplo de IP público)', bucket: 1, why: 'Não pertence a nenhuma faixa privada nem ao loopback.' },
        { text: '172.32.0.1', bucket: 1, why: 'Fica fora de 172.16.0.0 a 172.31.255.255, então é público.' },
        { text: '203.0.113.10 (exemplo de IP público)', bucket: 1, why: 'Fora das faixas privadas e do loopback, é tratado como público.' },
        { text: '127.0.0.1', bucket: 2, why: 'É o localhost, que aponta para a própria máquina.' },
        { text: '127.5.5.5', bucket: 2, why: 'Toda a faixa 127.0.0.0/8 é loopback, não só o 127.0.0.1.' }
      ],
      hint: 'Confira o segundo número do 172: só de 16 a 31 é privado.',
      explanation: 'A RFC 1918 reserva três faixas privadas, que qualquer rede pode reutilizar. O loopback é a faixa inteira 127.0.0.0/8. Endereços como 172.32.0.1 parecem privados, mas ficam fora da faixa 172.16.0.0/12 e por isso são públicos.'
    },
    {
      title: 'Qual equipamento?',
      intro: 'O switch encaminha quadros pelo MAC dentro da LAN. O roteador liga redes diferentes e decide pela tabela de rotas. O firewall filtra o tráfego por regras. O access point conecta clientes Wi-Fi à rede cabeada.',
      prompt: 'Coloque cada função no equipamento que a executa.',
      buckets: ['Switch', 'Roteador', 'Firewall', 'Access point'],
      items: [
        { text: 'Mantém uma tabela de MAC por porta', bucket: 0, why: 'O switch aprende em qual porta cada MAC está.' },
        { text: 'Encaminha quadros dentro da mesma rede local', bucket: 0, why: 'A função do switch é comutar quadros na LAN.' },
        { text: 'Liga redes diferentes e decide o próximo salto pela tabela de rotas', bucket: 1, why: 'Rotear entre redes é a função do roteador.' },
        { text: 'Encaminha pacotes IP de uma rede para outra', bucket: 1, why: 'Levar pacotes entre redes IP diferentes é o trabalho do roteador.' },
        { text: 'Permite ou nega tráfego com base em regras de filtragem', bucket: 2, why: 'Filtrar tráfego por regras é a função do firewall.' },
        { text: 'Bloqueia o que chega da internet e não segue as regras de segurança definidas', bucket: 2, why: 'Aplicar regras de segurança sobre o tráfego é o papel do firewall.' },
        { text: 'Conecta clientes sem fio à rede cabeada', bucket: 3, why: 'Esse é o papel do access point no Wi-Fi.' },
        { text: 'Emite o sinal Wi-Fi com um nome de rede (SSID)', bucket: 3, why: 'O access point anuncia a rede sem fio.' }
      ],
      hint: 'Pense em que endereço cada equipamento olha: MAC, IP, regras ou sinal sem fio.',
      explanation: 'Cada equipamento tem um papel: o switch trabalha com MACs na LAN, o roteador com IPs entre redes, o firewall aplica regras de segurança e o access point leva o Wi-Fi até a rede cabeada. Em casa, vários desses papéis costumam ficar na mesma caixa.'
    },
    {
      title: 'Em que camada está o problema?',
      intro: 'No diagnóstico por camadas, se o cabo falha, nada acima funciona. Problemas de endereço, máscara ou gateway são da camada de rede. Porta bloqueada ou recusada é do transporte. Nomes e respostas de serviço são da aplicação.',
      prompt: 'Classifique cada sintoma na camada mais provável do problema.',
      buckets: ['Física/Enlace', 'Rede', 'Transporte', 'Aplicação'],
      items: [
        { text: 'Cabo de rede rompido', bucket: 0, why: 'Um cabo rompido é falha do meio físico.' },
        { text: 'Porta do switch sem link (LED apagado)', bucket: 0, why: 'Sem link não há nem conexão física entre os equipamentos.' },
        { text: 'Gateway configurado fora da sub-rede do host', bucket: 1, why: 'Gateway e sub-rede são configuração de endereçamento IP (rede).' },
        { text: 'Máscara incorreta no host', bucket: 1, why: 'A máscara define a sub-rede, e isso é da camada de rede.' },
        { text: 'Firewall bloqueando a porta 443', bucket: 2, why: 'Portas pertencem à camada de transporte.' },
        { text: 'Conexão recusada porque o serviço não escuta na porta', bucket: 2, why: 'A recusa acontece na porta TCP, ou seja, no transporte.' },
        { text: 'O nome do site não é resolvido para um IP', bucket: 3, why: 'Resolução de nomes é o DNS, protocolo de aplicação.' },
        { text: 'O servidor responde com erro 404', bucket: 3, why: 'O código 404 é uma resposta do protocolo HTTP, na aplicação.' }
      ],
      hint: 'Pergunte se o problema é cabo, endereço IP, porta ou o próprio serviço.',
      explanation: 'Diagnosticar por camadas, de baixo para cima, evita perder tempo: não adianta investigar DNS com o cabo solto. Cada sintoma aponta para uma camada: link, endereçamento, portas ou serviços.'
    },
    {
      title: 'Todas as peças juntas',
      intro: 'Os conceitos de várias camadas aparecem juntos: MAC e quadros no enlace, IP e TTL na rede, portas e handshake no transporte, e DNS e DHCP na aplicação.',
      prompt: 'Coloque cada item na camada a que ele pertence.',
      buckets: ['Enlace', 'Rede', 'Transporte', 'Aplicação'],
      items: [
        { text: 'Endereço MAC', bucket: 0, why: 'O MAC identifica a interface dentro da rede local, no enlace.' },
        { text: 'Quadro Ethernet', bucket: 0, why: 'Quadro é a unidade de dados do enlace.' },
        { text: 'Endereço IP', bucket: 1, why: 'O IP é o endereço lógico da camada de rede.' },
        { text: 'TTL, reduzido a cada roteador', bucket: 1, why: 'O TTL é um campo do pacote IP.' },
        { text: 'Porta de destino 443', bucket: 2, why: 'Portas identificam o serviço na camada de transporte.' },
        { text: 'SYN, usado para abrir uma conexão', bucket: 2, why: 'O SYN faz parte do handshake do TCP.' },
        { text: 'DNS', bucket: 3, why: 'DNS é um serviço de aplicação.' },
        { text: 'DHCP', bucket: 3, why: 'DHCP é um serviço de aplicação, com a conversa DORA.' }
      ],
      hint: 'Associe cada item à unidade de dados ou ao endereço de sua camada.',
      explanation: 'MAC e quadros pertencem ao enlace, IP e TTL à rede, portas e handshake ao transporte, e serviços como DNS e DHCP à aplicação. Saber a camada de cada item ajuda a ler capturas de pacotes e a diagnosticar problemas.'
    }
  ]
}

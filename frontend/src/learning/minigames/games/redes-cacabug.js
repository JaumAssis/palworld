export default {
  title: 'Caça-bug na configuração de rede',
  summary: 'Ache máscara, gateway, IP, escopo DHCP, rota ou regra de firewall errados em configurações de exemplo.',
  phases: [
    {
      title: 'A máscara fora do padrão',
      intro: 'Todos os hosts de uma mesma sub-rede precisam da mesma máscara. Numa rede 192.0.2.0/24, a máscara correta é 255.255.255.0.',
      prompt: 'A configuração abaixo é de exemplo. Clique na linha do host com a máscara errada.',
      language: 'texto',
      code: `Rede da filial: 192.0.2.0/24
PC-01   IP 192.0.2.10   máscara 255.255.255.0   gateway 192.0.2.1
PC-02   IP 192.0.2.11   máscara 255.255.255.0   gateway 192.0.2.1
PC-03   IP 192.0.2.12   máscara 255.255.0.0     gateway 192.0.2.1
PC-04   IP 192.0.2.13   máscara 255.255.255.0   gateway 192.0.2.1`,
      bugLine: 4,
      options: [
        { text: 'máscara 255.255.255.255', correct: false },
        { text: 'máscara 255.0.0.0', correct: false },
        { text: 'máscara 255.255.255.0', correct: true },
        { text: 'máscara 255.255.0.0, sem alteração', correct: false }
      ],
      hint: 'Compare a máscara do PC-03 com a dos demais hosts da mesma /24.',
      explanation: 'A rede é uma /24, o que equivale a 255.255.255.0. O PC-03 usa 255.255.0.0, que é uma /16, e passa a ter uma ideia errada de quais endereços são locais. A correção é igualar à máscara dos outros hosts. Máscara /32 ou /8 também não corresponde a essa rede.'
    },
    {
      title: 'O gateway fora da sub-rede',
      intro: 'O gateway padrão é o roteador que leva os pacotes para fora da rede, e o host precisa alcançá-lo diretamente. Por isso, o gateway tem de pertencer à mesma sub-rede do host.',
      prompt: 'A configuração abaixo é de exemplo. Clique na linha com o gateway inválido.',
      language: 'texto',
      code: `Rede do escritório: 198.51.100.0/24
Servidor-A  198.51.100.10/24  gateway 198.51.100.1
Servidor-B  198.51.100.11/24  gateway 198.51.100.1
Servidor-C  198.51.100.12/24  gateway 198.51.101.1
Servidor-D  198.51.100.13/24  gateway 198.51.100.1`,
      bugLine: 4,
      options: [
        { text: 'gateway 198.51.101.254', correct: false },
        { text: 'gateway 198.51.100.1', correct: true },
        { text: 'gateway 198.51.100.255', correct: false },
        { text: 'gateway 0.0.0.0', correct: false }
      ],
      hint: 'Observe o terceiro número do gateway do Servidor-C.',
      explanation: 'O Servidor-C está na 198.51.100.0/24, mas seu gateway está na 198.51.101.0/24, que é outra sub-rede e por isso não é alcançável diretamente. O gateway deve ser o mesmo dos demais, 198.51.100.1. O endereço .255 é o de broadcast e 0.0.0.0 não é um gateway válido.'
    },
    {
      title: 'Um endereço reservado',
      intro: 'Em cada sub-rede, o primeiro endereço identifica a própria rede e o último é o broadcast. Nenhum dos dois pode ser atribuído a um host.',
      prompt: 'O inventário abaixo é de exemplo. Clique na linha com um IP que não pode ser de host.',
      language: 'texto',
      code: `Rede: 192.168.10.0/24
pc-01  192.168.10.10/24
pc-02  192.168.10.11/24
pc-03  192.168.10.255/24
pc-04  192.168.10.12/24`,
      bugLine: 4,
      options: [
        { text: 'pc-03  192.168.10.0/24', correct: false },
        { text: 'pc-03  192.168.10.256/24', correct: false },
        { text: 'pc-03  192.168.11.13/24', correct: false },
        { text: 'pc-03  192.168.10.13/24', correct: true }
      ],
      hint: 'Pense no último endereço de uma /24.',
      explanation: 'Na 192.168.10.0/24, o endereço .255 é o de broadcast, usado para falar com todos os hosts da rede, e não pode ser de um host. Usar .0 repetiria o erro com o endereço da rede, .256 não existe e 192.168.11.13 está em outra sub-rede. Um endereço livre como .13 resolve.'
    },
    {
      title: 'IP fixo dentro do escopo DHCP',
      intro: 'O escopo DHCP é a faixa de endereços que o servidor entrega automaticamente. Um IP fixo configurado dentro dela pode ser entregue a outro aparelho e causar conflito, então equipamentos fixos ficam fora do escopo.',
      prompt: 'O plano de endereços abaixo é de exemplo. Clique na linha do IP fixo que pode causar conflito.',
      language: 'texto',
      code: `# Plano de endereços da LAN 192.168.1.0/24
gateway (roteador)                  192.168.1.1
escopo DHCP                         192.168.1.50 a 192.168.1.200
impressora (IP fixo)                192.168.1.20
servidor de arquivos (IP fixo)      192.168.1.120
switch de gerência (IP fixo)        192.168.1.5`,
      bugLine: 5,
      options: [
        { text: 'servidor de arquivos (IP fixo)      192.168.1.200', correct: false },
        { text: 'servidor de arquivos (IP fixo)      192.168.2.120', correct: false },
        { text: 'servidor de arquivos (IP fixo)      192.168.1.50', correct: false },
        { text: 'servidor de arquivos (IP fixo)      192.168.1.10', correct: true }
      ],
      hint: 'Compare cada IP fixo com a faixa do escopo DHCP.',
      explanation: 'O escopo vai de 192.168.1.50 a 192.168.1.200, e o servidor de arquivos usa o .120, dentro dele, então o DHCP poderia entregar o mesmo IP a outro aparelho. Mudar para .200 ou .50 continua dentro do escopo, e 192.168.2.120 sairia da sub-rede. O .10 está livre e fora da faixa.'
    },
    {
      title: 'Rota para o salto errado',
      intro: 'Numa rota estática, o próximo salto (via) precisa ser um endereço alcançável diretamente, ou seja, numa rede à qual o roteador está conectado. Caso contrário, o roteador não sabe como chegar até ele.',
      prompt: 'A tabela abaixo é de exemplo. Clique na rota cujo próximo salto não é alcançável.',
      language: 'texto',
      code: `# Tabela de rotas do roteador R1
rede 192.168.10.0/24  -> conectada, interface LAN-A
rede 192.168.20.0/24  -> conectada, interface LAN-B
rede 203.0.113.0/30   -> conectada, interface WAN
rede 198.51.100.0/24  -> via 192.168.30.2 (roteador da filial)
rede 0.0.0.0/0        -> via 203.0.113.1 (provedor)`,
      bugLine: 5,
      options: [
        { text: 'rede 198.51.100.0/24  -> via 198.51.100.1', correct: false },
        { text: 'rede 198.51.100.0/24  -> via 192.168.10.1, o endereço do próprio R1', correct: false },
        { text: 'rede 198.51.100.0/24  -> interface WAN, sem informar o salto', correct: false },
        { text: 'rede 198.51.100.0/24  -> via 192.168.20.2 (roteador da filial)', correct: true }
      ],
      hint: 'Veja em quais redes o R1 está conectado e se o endereço do próximo salto está em uma delas.',
      explanation: 'O R1 tem interfaces nas redes 192.168.10.0/24, 192.168.20.0/24 e 203.0.113.0/30. O próximo salto 192.168.30.2 está numa rede que o R1 não alcança, então a rota é inútil. A correção é usar um salto numa rede conectada, como 192.168.20.2. Apontar para a própria rede de destino ou para o próprio R1 também não leva o pacote adiante.'
    },
    {
      title: 'A porta errada na regra',
      intro: 'Uma regra de filtragem permite ou nega tráfego por protocolo, endereço e porta. Se o serviço escuta numa porta e a regra libera outra, o tráfego do serviço cai no deny que fecha a lista.',
      prompt: 'A regra abaixo é de exemplo. Clique na linha que impede o serviço de funcionar.',
      language: 'texto',
      code: `# ACL de entrada para o servidor web 192.0.2.10 (HTTPS na porta 443)
1 permit tcp any host 192.0.2.10 eq 8443
2 permit udp any host 192.0.2.53 eq 53
3 deny   ip any any`,
      bugLine: 2,
      options: [
        { text: '1 permit tcp any host 192.0.2.10 eq 80', correct: false },
        { text: '1 permit tcp any host 192.0.2.10 eq 443', correct: true },
        { text: '1 permit ip any any', correct: false },
        { text: '1 deny   tcp any host 192.0.2.10 eq 8443', correct: false }
      ],
      hint: 'Compare a porta do comentário com a porta liberada na regra.',
      explanation: 'O servidor atende HTTPS na porta 443, mas a regra libera a 8443, e o tráfego da 443 acaba negado pela regra 3. A correção é liberar tcp para a porta 443 do servidor. Liberar a 80 não resolve o HTTPS, e liberar tudo ou negar a 8443 deixaria o problema ou abriria demais a rede.'
    },
    {
      title: 'O IP na sub-rede errada',
      intro: 'Um host só fala direto com quem está na mesma sub-rede, e usa o gateway para o resto. Por isso a máscara e o gateway precisam estar coerentes com o endereço IP do host.',
      prompt: 'A configuração abaixo é de exemplo. Clique na linha cujo IP não pertence à sub-rede indicada.',
      language: 'texto',
      code: `Sub-rede da VLAN 20: 192.168.20.0/24 (gateway 192.168.20.1)
notebook-01  192.168.20.15/24
notebook-02  192.168.20.16/24
notebook-03  192.168.2.17/24
notebook-04  192.168.20.18/24`,
      bugLine: 4,
      options: [
        { text: 'notebook-03  192.168.20.17/16', correct: false },
        { text: 'notebook-03  192.168.20.17/24', correct: true },
        { text: 'notebook-03  192.168.2.17/24, com gateway 192.168.2.1', correct: false },
        { text: 'notebook-03  192.168.20.1/24', correct: false }
      ],
      hint: 'Leia o terceiro número do IP do notebook-03 com atenção.',
      explanation: 'O notebook-03 está com 192.168.2.17, que pertence à rede 192.168.2.0/24, e não à VLAN 20. Por isso ele não alcança o gateway 192.168.20.1 diretamente. O certo é 192.168.20.17/24. Mudar a máscara para /16 esconderia a digitação errada e o endereço .1 já é o do gateway.'
    }
  ]
}

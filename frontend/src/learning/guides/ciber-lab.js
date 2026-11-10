export default {
  intro: 'Antes de estudar ataques e defesas, vale proteger o seu próprio computador e as suas contas. Este guia monta um **kit de segurança pessoal**: gerenciador de senhas, autenticação em dois fatores, atualizações automáticas, antivírus nativo, criptografia de disco e um laboratório isolado para os exercícios do curso de Cibersegurança.\n\nO foco é defesa e prática segura. Nada aqui ensina a invadir sistemas. Tudo que envolver testes deve ficar dentro do seu laboratório, sem tocar em redes ou equipamentos de terceiros.',
  requirements: [
    'Computador com Windows, macOS ou Linux e acesso de administrador',
    'Celular com loja oficial de aplicativos (para o autenticador)',
    'Um pendrive ou local seguro e separado para guardar chaves de recuperação (de preferência impresso ou em um cofre de senhas)',
    'Cerca de uma hora de calma: algumas etapas, como criptografia de disco, exigem atenção e backup antes'
  ],
  os: {
    todos: {
      note: 'As etapas (a) a (e) são independentes. Faça uma por vez e anote onde guardou cada chave de recuperação.',
      steps: [
        { title: '(a) Entender o gerenciador de senhas', body: 'É um cofre protegido por uma senha mestra que guarda e preenche uma senha diferente e longa para cada site. Assim, se um site vazar, só aquela senha é afetada. Para escolher um confiável, verifique: se está em loja oficial, se o código ou as auditorias de segurança são publicados, se tem criptografia de ponta a ponta e autenticação em dois fatores, e se o projeto é mantido com atualizações frequentes. Nada de ranking: avalie você mesmo na página oficial.' },
        { title: '(a) Exemplo: Bitwarden', body: 'O site oficial (bitwarden.com, página Download) lista cofre na web, extensões de navegador, aplicativos de desktop e de celular. A página recomenda usar a loja oficial (Apple App Store, Google Play, Microsoft Store e as lojas de extensões dos navegadores). Instale e crie a conta pela própria página oficial. Há outras opções (como KeePassXC e 1Password); avalie com os mesmos critérios.' },
        { title: '(a) Criar a senha mestra', body: 'Use uma frase longa e única, que você nunca usou em outro lugar, fácil de lembrar e difícil de adivinhar. Não a anote no computador. Ela é a chave do cofre: se você a esquecer, o fornecedor pode não conseguir recuperar os dados, então guarde-a em lugar seguro, por exemplo, impressa em um cofre físico.' },
        { title: '(b) Ativar autenticação em dois fatores (2FA)', body: 'Além da senha, o site pede um segundo fator: um código de 6 dígitos gerado por um aplicativo autenticador no celular. A documentação do Bitwarden descreve o caminho em Configurações, Segurança, Two-step login (verificação em duas etapas; o nome exato muda conforme o idioma), escolhendo "Authenticator App" (aplicativo autenticador): você escaneia um QR code e confirma o código. Faça o mesmo nos serviços importantes, como e-mail, banco e redes sociais (os menus variam).' },
        { title: '(b) Guardar os códigos de recuperação', body: 'Ao ativar o 2FA, o serviço gera um código ou lista de códigos de recuperação. Eles são a única saída se você perder o celular. Guarde em local seguro e separado do celular (impressos, em um cofre ou em outro gerenciador seguro). A documentação do Bitwarden chama isso de passo crítico para não ficar sem acesso ao cofre.' },
        { title: '(b) Alternativa: chave de segurança física', body: 'Uma chave de segurança física (um pequeno dispositivo USB ou NFC) é mais resistente a golpes de phishing do que códigos digitados. Se o serviço aceitar, cadastre pelo menos duas chaves e guarde a reserva em outro lugar. Compre somente em canais oficiais do fabricante.' },
        { title: '(c) Atualizações e antivírus no Windows', body: 'No Windows 11, abra Configurações, Windows Update e use "Verificar se há atualizações"; instale o que aparecer e reinicie quando pedir. Confira na página do fabricante se a sua versão do sistema ainda recebe atualizações de segurança: sistemas fora de suporte ficam expostos a falhas já conhecidas. Para o antivírus, procure "Segurança do Windows" no menu Iniciar e abra "Proteção contra vírus e ameaças": confirme que a proteção em tempo real está ligada. Não é preciso instalar outro antivírus para isso, e não desative o que já existe.' },
        { title: '(c) Atualizações no macOS e no Linux', body: 'No macOS, vá em Ajustes do Sistema, Geral, Atualização de Software e deixe as atualizações automáticas ligadas. No Linux (Debian/Ubuntu), mantenha o sistema atualizado pelo gerenciador de pacotes. Os nomes dos menus variam por versão.', code: 'sudo apt update\nsudo apt upgrade' },
        { title: '(d) Criptografia de disco: o que e por que', body: 'Ela embaralha o conteúdo do disco para que ninguém leia seus arquivos se o computador for roubado. A chave de recuperação é o plano B: se você perder a senha e a chave, os dados podem ser perdidos para sempre. ANTES de ativar, faça backup dos arquivos importantes.' },
        { title: '(d) Windows: criptografia de dispositivo ou BitLocker', body: 'Entre com conta de administrador e abra Configurações, Privacidade e segurança, Criptografia de dispositivo. Se a opção não aparecer, o recurso pode não estar disponível no seu aparelho. Com conta Microsoft, a chave de recuperação fica associada à conta. A Microsoft diz que o BitLocker completo existe nas edições Pro, Enterprise e Education. Confira a chave de recuperação e guarde uma cópia fora do computador.' },
        { title: '(d) macOS: FileVault', body: 'Abra Ajustes do Sistema, Privacidade e Segurança, FileVault e ative (é preciso ser administrador). Escolha como destravar o disco se esquecer a senha: com a conta iCloud ou com uma chave de recuperação. A Apple avisa que, se você perder a senha e a chave, seus arquivos serão perdidos para sempre. Guarde a chave fora do Mac e fora do mesmo local físico.' },
        { title: '(d) Linux: LUKS', body: 'O Linux usa o LUKS (dm-crypt). O caminho mais simples e seguro para iniciantes é marcar a opção de criptografar o disco durante a instalação da distribuição, porque criptografar um disco que já contém dados é arriscado. Consulte a documentação da sua distribuição e do projeto cryptsetup. Faça backup antes e guarde a frase-senha em local seguro; sem ela, os dados não são recuperáveis.' },
        { title: '(e) Laboratório isolado com máquina virtual', body: 'Para praticar sem risco, use uma máquina virtual (um computador de mentirinha dentro do seu) com rede apenas entre ela e o seu computador (host-only). Veja o guia de Laboratório de Linux para criar a VM. Tire um snapshot (foto do estado) antes de cada exercício para poder voltar atrás.' },
        { title: '(e) Regras do laboratório', body: 'Mantenha a VM em rede host-only ou interna, sem acesso a outros computadores. Nunca teste nada em redes de terceiros, nem na rede do trabalho, da escola ou do vizinho. Use dados fictícios e apague a VM e os snapshots quando não precisar mais.' }
      ]
    }
  },
  verify: {
    body: 'Faça uma lista de conferência: (1) o gerenciador de senhas abre com a senha mestra, (2) o 2FA pede o código ao entrar em um serviço, (3) o Windows Update ou Atualização de Software mostra que está atualizado, (4) a criptografia de disco aparece como ligada nas configurações do sistema, (5) a VM do laboratório liga e o snapshot existe.',
    expected: 'cada item da lista aparece ativo nas configurações do sistema ou do serviço correspondente'
  },
  firstSteps: [
    { title: 'Trocar as senhas mais importantes', body: 'Comece pelo e-mail principal (é com ele que se recuperam outras contas), depois banco e redes sociais. Gere uma senha longa e única para cada uma e salve no gerenciador. Ative o 2FA em cada conta importante.' },
    { title: 'Testar a recuperação', body: 'Simule o pior caso com calma: confirme que você sabe onde estão os códigos de recuperação do 2FA e a chave de criptografia de disco. Se não souber, resolva agora e não depois do problema.' },
    { title: 'Criar o snapshot inicial do laboratório', body: 'Depois de instalar o sistema da VM, desligue-a e crie um snapshot limpo, com nome claro. Antes de cada exercício, volte a esse estado.' }
  ],
  troubleshooting: [
    { problem: 'Esqueci a senha mestra do gerenciador de senhas.', fix: 'Pode não haver recuperação, porque os dados são criptografados. Tente as opções oficiais do serviço (dica, recuperação por código, se você configurou) e, por prevenção, guarde a senha mestra em lugar seguro.' },
    { problem: 'Perdi o celular com o autenticador.', fix: 'Use os códigos de recuperação que você guardou para entrar e reconfigurar o 2FA em outro aparelho. Por isso eles devem ficar separados do celular.' },
    { problem: 'A opção de criptografia de dispositivo não aparece no Windows.', fix: 'Pode ser que você use uma conta sem permissão de administrador ou que o aparelho não tenha os requisitos, como o TPM. A página oficial da Microsoft explica como verificar o suporte.' },
    { problem: 'A VM não liga ou diz que a virtualização está desligada.', fix: 'Ative a virtualização nas configurações da BIOS/UEFI do computador e tente de novo. O guia de Laboratório de Linux detalha esse ponto.' }
  ],
  safety: [
    'Faça backup antes de ativar qualquer criptografia de disco e guarde a chave de recuperação em local seguro, fora do computador e do celular. Sem a senha e a chave, os arquivos podem ser perdidos para sempre.',
    'Nunca compartilhe a senha mestra, os códigos de recuperação nem as chaves de criptografia, e nunca os guarde em arquivo comum no mesmo computador.',
    'Não desative o antivírus nem as atualizações automáticas para "ganhar desempenho" ou para instalar programas. Instale somente de lojas e sites oficiais.',
    'Faça testes de segurança apenas no seu laboratório isolado (VM em rede host-only). Nunca teste redes, sites ou equipamentos de terceiros sem autorização por escrito.',
    'Ao terminar, apague VMs, snapshots e arquivos de laboratório que não precisa mais, para não acumular dados pessoais por engano.'
  ],
  links: [
    { label: 'Bitwarden: downloads oficiais', url: 'https://bitwarden.com/download/' },
    { label: 'Bitwarden: primeiros passos e verificação em duas etapas', url: 'https://bitwarden.com/help/getting-started-webvault/' },
    { label: 'Microsoft: ativar a criptografia de dispositivo', url: 'https://support.microsoft.com/en-us/windows/turn-on-device-encryption-0c453637-bc88-5f74-5105-741561aae838' },
    { label: 'Microsoft: Segurança do Windows', url: 'https://support.microsoft.com/en-us/windows/stay-protected-with-windows-security-2ae0363d-0ada-c064-8b56-6a39afb6a963' },
    { label: 'Apple: proteger os dados do Mac com o FileVault', url: 'https://support.apple.com/guide/mac-help/protect-data-on-your-mac-with-filevault-mh11785/mac' },
    { label: 'Projeto cryptsetup (LUKS): perguntas frequentes', url: 'https://gitlab.com/cryptsetup/cryptsetup/-/wikis/FrequentlyAskedQuestions' }
  ]
}

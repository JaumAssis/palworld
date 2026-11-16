export default {
  title: 'Caça-bug no shell',
  summary: 'Ache o defeito em comandos e scripts bash e escolha a correção certa.',
  phases: [
    {
      title: 'O espaço que quebra a variável',
      intro: 'No bash, atribuir valor a uma variável exige o formato `nome=valor`, sem espaços ao redor do sinal de igual. Com espaços, o shell entende `nome` como um comando.',
      prompt: 'Este script deveria cumprimentar a pessoa, mas a variável nunca recebe valor. Clique na linha problemática.',
      language: 'bash',
      code: `#!/bin/bash
# saudação simples
nome = "Maria Exemplo"
echo "Olá, $nome"
echo "Bem-vinda ao terminal"`,
      bugLine: 3,
      options: [
        { text: 'nome= "Maria Exemplo"', correct: false },
        { text: '$nome="Maria Exemplo"', correct: false },
        { text: 'nome="Maria Exemplo"', correct: true },
        { text: 'nome =Maria Exemplo', correct: false },
      ],
      hint: 'O bash é exigente: nada de espaços perto do =.',
      explanation: 'Com `nome = "..."` o bash tenta executar um programa chamado `nome` e dá `command not found`, deixando a variável vazia. A atribuição correta é `nome="Maria Exemplo"`, colado ao sinal, e com aspas por causa do espaço no valor. O `$` só é usado para ler a variável, nunca para atribuir.',
    },
    {
      title: 'Caminho com espaço sem aspas',
      intro: 'O shell separa os argumentos de um comando por espaços. Uma variável sem aspas é dividida nos espaços do seu valor. Por isso, caminhos que podem conter espaços devem sempre ir entre aspas.',
      prompt: 'Este backup falha quando a pasta tem espaço no nome. Clique na linha problemática.',
      language: 'bash',
      code: `#!/bin/bash
origem="/home/maria/Meus Documentos"
destino="/backup"
cp -r $origem $destino
echo "Backup concluído"`,
      bugLine: 4,
      options: [
        { text: 'cp -r $origem/* $destino', correct: false },
        { text: 'cp -r "$origem" "$destino"', correct: true },
        { text: 'sudo cp -r $origem $destino', correct: false },
        { text: 'cp $origem $destino', correct: false },
      ],
      hint: 'Veja em quantas palavras o shell divide `$origem`.',
      explanation: 'Sem aspas, `/home/maria/Meus Documentos` vira dois argumentos, `/home/maria/Meus` e `Documentos`, e o `cp` reclama que eles não existem. As aspas em torno de `"$origem"` mantêm o caminho como um argumento só. O `sudo` não resolveria o problema, e tirar o `-r` não ajuda com pastas.',
    },
    {
      title: 'O log que só guarda a última linha',
      intro: 'O operador `>` grava a saída em um arquivo apagando o que havia antes. O `>>` acrescenta ao final. Em um laço que registra vários eventos, a escolha entre os dois muda o resultado.',
      prompt: 'Depois de rodar, o log contém apenas a última linha. Clique na linha problemática.',
      language: 'bash',
      code: `#!/bin/bash
log="/tmp/processamento.log"
for arq in a.txt b.txt c.txt; do
  echo "processando $arq" > "$log"
done
cat "$log"`,
      bugLine: 4,
      options: [
        { text: 'echo "processando $arq" | "$log"', correct: false },
        { text: 'echo "processando $arq" 2> "$log"', correct: false },
        { text: 'echo "processando $arq" >> "$log"', correct: true },
        { text: 'echo "processando $arq" > "$log" &', correct: false },
      ],
      hint: 'A cada volta do laço o arquivo é recriado do zero.',
      explanation: 'O `>` zera o arquivo a cada passada, então só a última mensagem sobra. O `>>` acrescenta cada linha ao final e mantém as três. O `2>` redireciona apenas erros, e usar pipe para um arquivo não é válido.',
    },
    {
      title: 'O rm -rf com variável vazia',
      intro: 'Se uma variável estiver vazia, `$dir/*` vira `/*`, que significa tudo na raiz do sistema. Apagar com `rm -rf` sem verificar a variável é um dos erros mais perigosos do shell. A expansão `${var:?}` interrompe o script se a variável estiver vazia ou não definida.',
      prompt: 'Este script limpa uma pasta de trabalho, mas pode apagar muito mais se o argumento faltar. Clique na linha problemática.',
      language: 'bash',
      code: `#!/bin/bash
# limpa a pasta de trabalho informada como argumento
dir="$1"
rm -rf $dir/*
echo "Limpeza concluída"`,
      bugLine: 4,
      options: [
        { text: 'rm -rf "${dir:?}"/*', correct: true },
        { text: 'rm -rf "$dir"/* para proteger o valor com aspas', correct: false },
        { text: 'sudo rm -rf $dir/* para garantir a remoção', correct: false },
        { text: 'rm -r $dir/* sem a opção de forçar', correct: false },
      ],
      hint: 'Pense no que acontece se o script for chamado sem nenhum argumento.',
      explanation: 'Sem argumento, `dir` fica vazia e o comando se torna `rm -rf /*`. Colocar aspas, como em `"$dir"/*`, não resolve, pois o resultado continua sendo `/*`. O `${dir:?}` aborta o script com um erro quando a variável está vazia, e nenhum arquivo é tocado.',
    },
    {
      title: 'Permissão aberta em configuração',
      intro: 'O modo `777` dá leitura, escrita e execução a todos os usuários. Em um arquivo de configuração isso significa que qualquer conta pode ler segredos e alterar o comportamento do serviço.',
      prompt: 'O arquivo de configuração é instalado com permissão excessiva. Clique na linha problemática.',
      language: 'bash',
      code: `#!/bin/bash
sudo cp app.conf /etc/app/app.conf
sudo chown root:app /etc/app/app.conf
sudo chmod 777 /etc/app/app.conf
sudo systemctl restart app`,
      bugLine: 4,
      options: [
        { text: 'sudo chmod 666 /etc/app/app.conf, para todos lerem e escreverem', correct: false },
        { text: 'sudo chmod 640 /etc/app/app.conf', correct: true },
        { text: 'sudo chmod -R 777 /etc/app, aplicando em toda a pasta', correct: false },
        { text: 'sudo chmod +x /etc/app/app.conf, tornando-o executável', correct: false },
      ],
      hint: 'O dono edita, o grupo do serviço lê e os outros não acessam.',
      explanation: 'Com `chown root:app`, o `640` dá leitura e escrita ao root, só leitura ao grupo `app` e nada aos demais. É o necessário para o serviço ler a configuração. `666` ainda libera a escrita para todos, `-R 777` piora o problema e `+x` torna executável um arquivo que não é programa.',
    },
    {
      title: 'Sudo onde não precisa',
      intro: 'O `sudo` executa um comando como root. Os arquivos criados assim pertencem ao root, mesmo dentro da sua pasta pessoal, e você passa a precisar de privilégio para mexer neles. Use `sudo` apenas quando a tarefa realmente exigir.',
      prompt: 'Depois de rodar este backup, o usuário não consegue apagar nem alterar a cópia. Clique na linha problemática.',
      language: 'bash',
      code: `#!/bin/bash
# backup das notas do próprio usuário
mkdir -p "$HOME/backup"
sudo cp "$HOME/documentos/notas.txt" "$HOME/backup/"
echo "Backup salvo em $HOME/backup"`,
      bugLine: 4,
      options: [
        { text: 'sudo chmod 777 "$HOME/backup/notas.txt"', correct: false },
        { text: 'su cp "$HOME/documentos/notas.txt" "$HOME/backup/"', correct: false },
        { text: 'sudo -s cp "$HOME/documentos/notas.txt" "$HOME/backup/"', correct: false },
        { text: 'cp "$HOME/documentos/notas.txt" "$HOME/backup/"', correct: true },
      ],
      hint: 'Copiar entre pastas do próprio usuário não exige privilégio especial.',
      explanation: 'A pasta de origem e a de destino pertencem ao usuário, então um `cp` simples basta. Com `sudo`, a cópia fica com dono root e o usuário perde o controle sobre ela. Corrigir isso com `chmod 777` seria trocar um problema por outro, e `su` ou `sudo -s` continuam usando privilégios desnecessários.',
    },
  ],
};

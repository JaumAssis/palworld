# Servidor do Palidle no Discord

O programa `criar-servidor.mjs` monta tudo: cargos, canais, permissões, regras, mensagens, ícone e proteção contra spam. Ele não apaga nada.

## 1. Criar o servidor

No Discord: botão **+**, na lista de servidores → **Criar o meu** → **Para um clube ou comunidade** → nome `Palidle`.

Antes, ligue a verificação em duas etapas na sua conta: Configurações → Minha conta. Quem entra na sua conta manda no servidor.

## 2. Criar o bot que vai montar

Crie um só para isto, separado do que faz o login do jogo.

1. Abra https://discord.com/developers/applications → **New Application** → nome `Palidle Montador`.
2. Em **Bot**, clique em **Reset Token** e copie. **O token é como uma senha: não mande por chat.**
3. Em **OAuth2**, copie o **Client ID**.
4. Abra este endereço, com o seu Client ID no lugar, e escolha o servidor Palidle:

```
https://discord.com/oauth2/authorize?client_id=CLIENT_ID&scope=bot&permissions=8
```

Ele entra como administrador, que é o que o Discord exige para ligar o modo Comunidade. Por isso sai no passo 5.

## 3. Guardar o token

1. No Discord: Configurações → Avançado → ligue o **Modo desenvolvedor**. Depois, clique com o botão direito no ícone do servidor → **Copiar ID do servidor**.
2. Crie o arquivo `deploy/discord/.env` (ele não vai para o Git):

```
DISCORD_BOT_TOKEN=...
DISCORD_SERVIDOR=...
```

## 4. Montar

Na pasta do projeto, primeiro veja o que será feito:

```
node --env-file=deploy/discord/.env deploy/discord/criar-servidor.mjs
```

Se estiver tudo certo, monte:

```
node --env-file=deploy/discord/.env deploy/discord/criar-servidor.mjs --montar
```

No fim aparece o convite do servidor, que não vence.

## 5. Tirar o bot

1. No servidor, clique com o botão direito no bot → **Expulsar**.
2. Em Developer Portal, apague o aplicativo `Palidle Montador`.
3. Apague as duas linhas do `deploy/discord/.env`.

O servidor continua funcionando igual sem ele.

## 6. Conferir

- Apague os canais que o Discord criou sozinho e que sobraram (como `general` e `Lounge`), se não quiser.
- Dê o cargo **Moderador** só a quem você confia. Peça a essa pessoa a verificação em duas etapas.
- Abra o servidor com outra conta: ela não pode ver **Equipe** nem escrever em **regras**.

## Dados pessoais (LGPD)

Os tópicos privados de **atendimento** podem ter dados das pessoas. Apague cada um depois de resolver. Para pedidos sobre dados de uma conta, confirme pelo Suporte do jogo que a conta é mesmo da pessoa.

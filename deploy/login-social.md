# Ligar o login com Google e Discord

O código já está pronto. Falta cadastrar o site nos dois serviços e colocar as chaves no `backend/.env`. Enquanto um deles não tiver chaves, o botão dele continua como "em breve".

**As chaves "Secret" são como senhas:** elas ficam só no `backend/.env` (que não vai para o Git). Não mande por chat nem coloque no código.

## Endereços de retorno

Cadastre exatamente assim, sem barra no fim:

| | Site | No seu computador |
|---|---|---|
| Google | `https://paltcg.game-box.live/api/auth/social/google/callback` | `http://localhost:3001/api/auth/social/google/callback` |
| Discord | `https://paltcg.game-box.live/api/auth/social/discord/callback` | `http://localhost:3001/api/auth/social/discord/callback` |

## Discord

1. Abra https://discord.com/developers/applications e clique em **New Application**. O nome aparece para quem for entrar.
2. No menu **OAuth2**, em **Redirects**, adicione os dois endereços do Discord da tabela e salve.
3. Na mesma página, copie o **Client ID** e gere o **Client Secret** (Reset Secret).

## Google

1. Abra https://console.cloud.google.com e crie um projeto.
2. Procure por **Google Auth Platform** e siga o começo: nome do app, um e-mail de suporte e público **Externo**. O Google mostra esse e-mail para quem entra, então prefira um que não seja o pessoal.
3. Em **Clientes**, crie um cliente do tipo **Aplicativo da Web**.
4. Em **URIs de redirecionamento autorizados**, adicione os dois endereços do Google da tabela.
5. Copie o **ID do cliente** e a **chave secreta**.
6. Em **Público-alvo**, publique o app. Enquanto ele estiver em teste, só entram as contas que você listar ali.

Não precisa pedir nenhum escopo a mais: o site usa só `openid`.

## No backend/.env

```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
DISCORD_CLIENT_ID=...
DISCORD_CLIENT_SECRET=...
```

Na VM, o mesmo arquivo precisa ter também o endereço do site. Sem ele, o login social fica desligado:

```
CLIENT_ORIGIN=https://paltcg.game-box.live
```

Depois, reinicie o backend.

## Vincular a uma conta que já existe

Quem já tem usuário e senha vincula pelo jogo, em Configurações > Contas. Usa os mesmos endereços de retorno: não há nada a mais para cadastrar.

## O prêmio do servidor do Discord

No jogo, quem entra no servidor do Palidle com a conta vinculada ganha 5 Orbes. Usa as mesmas chaves e os mesmos endereços: não há nada a mais para cadastrar, e nenhum bot é preciso. Se um dia o servidor mudar, troque o número dele (`CLUB`, em `backend/auth/social.js`) e o convite (`frontend/src/idle/links.js`).

## O que fica guardado

Só o número da conta no Google ou no Discord (tabela `user_logins`), para reconhecer a pessoa. E-mail não é pedido. Os tokens, o nome e a foto que o Discord manda não são gravados. Apagar a conta em `users` apaga o vínculo junto, e desvincular apaga na hora.

# Prêmio por voto no IdleHub

Quando alguém vota no Palidle em https://idlehub.io, o site deles avisa o nosso servidor, e **a cada 2 votos** a pessoa ganha **1 Orbe de Dragão Valioso**. Cada nickname vota no máximo 1 vez a cada 24 horas; quem conta isso é o IdleHub.

**A chave é como uma senha:** quem a tiver consegue criar Orbes. Ela fica só no `backend/.env`, que não vai para o Git. Não mande por chat nem coloque no código.

## 1. Publicar e pôr a chave na VM

1. Publique o jogo como sempre.
2. No `backend/.env` da VM, acrescente uma linha (a chave está no painel do IdleHub, em Meus jogos → Recompensa por voto):

```
IDLEHUB_CHAVE=ih_...
```

3. Reinicie o backend: `sudo systemctl restart palworld-backend`

Não precisa mudar o Nginx: o endereço fica dentro de `/api`, que já vai para o backend.

## 2. Ligar no painel do IdleHub

1. Marque **Meu jogo dá recompensa para quem vota**.
2. Em **Endereço do webhook**, escreva `https://paltcg.game-box.live/api/idlehub`.
3. Em **Como o jogo chama o nick**, deixe **Seu nick no jogo**.
4. Clique em **Salvar** e depois em **Enviar teste**. O teste confere a ligação e não dá prêmio.

## Se o teste falhar

| Resposta | O que é |
|---|---|
| 404 | A versão nova ainda não está publicada, ou o endereço está errado |
| 401 | A chave da VM não é a mesma do painel, ou o relógio da VM está errado |
| 500 | A chave falta no `.env` da VM ou está incompleta, ou o backend não foi reiniciado |
| 502 ou 503 | O backend está parado ou com erro. Veja `journalctl -u palworld-backend -n 50` |

## Trocar a chave

Gere outra no painel (a antiga para na hora), troque a linha no `.env` da VM, reinicie o backend e clique em **Enviar teste** de novo.

Sem a chave, o botão **Vote e Ganhe** não aparece no jogo.

## Mudar o prêmio ou o botão

- **Quantos votos e quantos Orbes:** `VOTES_NEEDED` e `PRIZE`, em `backend/idle/idlehub.js`. Os textos que dizem "2 votos" e "1 Orbe" ficam em `frontend/src/idle/strings.js` (`tipVote` e `voteHalf`, em português e inglês) e na wiki (`frontend/src/idle/wiki/pages.js`, página `money`).
- **Link do botão:** `VOTE`, em `frontend/src/idle/links.js`.
- **Texto do botão:** `vote`, em `frontend/src/idle/strings.js`.

## O que é guardado

- `idle_votes`: o número de cada aviso pago, a conta, a data, quando a pessoa pode votar de novo e se o voto ainda espera outro para dar o Orbe. Apagado depois de 180 dias. Ao reiniciar a conta, fica só o número do aviso, sem a pessoa.
- Para o IdleHub vai só o nickname, e só quando a pessoa clica no botão. Está escrito na wiki, em Conta e privacidade.

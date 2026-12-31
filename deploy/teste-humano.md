# Ligar o teste de humano (Cloudflare Turnstile)

O código já está pronto. Sem as chaves, o login funciona como antes: o teste não aparece, e a lista **Suspeitos** do admin só avisa.

**A "Secret Key" é como uma senha:** ela fica só no `backend/.env` (que não vai para o Git). Não mande por chat nem coloque no código.

## 1. Criar as chaves

1. Entre em https://dash.cloudflare.com e crie uma conta, se ainda não tiver. O site não precisa usar a Cloudflare para mais nada.
2. Abra a página **Turnstile** e clique em **Add widget**.
3. Em **Widget name**, escreva `Palidle`.
4. Se aparecer **Region**, escolha **Rest of World**. Isso não dá para mudar depois.
5. Em **Hostname management**, adicione `paltcg.game-box.live`. Não coloque `localhost`.
6. Em **Widget mode**, escolha **Managed**.
7. Deixe **Pre-clearance** desligado.
8. Clique em **Create** e copie a **Site Key** e a **Secret Key**.

## 2. Conferir o Nginx, antes das chaves

Só vale se a VM já usa o `nginx-seguranca.conf` desta pasta. A linha `Content-Security-Policy` precisa ter `https://challenges.cloudflare.com` em `script-src` e em `frame-src`. O arquivo daqui já está atualizado.

Sem isso, o navegador bloqueia o teste e **ninguém consegue entrar com usuário e senha**. Se você nunca aplicou esse arquivo na VM, pule este passo.

## 3. Pôr as chaves na VM

No `backend/.env` da VM, acrescente as duas linhas e reinicie o backend:

```
TURNSTILE_SITE_KEY=...
TURNSTILE_SECRET_KEY=...
```

Com só uma das duas, o teste continua desligado, e o registro do servidor avisa.

## 4. Testar

1. Abra uma janela anônima e entre na conta. O quadro da Cloudflare aparece no formulário.
2. No admin, em **Suspeitos**, o aviso "O teste de humano está desligado" some.

Deu errado? Apague as duas linhas do `.env` e reinicie: o login volta a ser como antes.

## Testar no seu computador

A Cloudflare tem chaves públicas só para teste, que sempre aprovam. No `backend/.env` local:

```
TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
```

Nunca use essas chaves na VM: elas aprovam qualquer um.

## O que é guardado

- `idle_signs`: contagens por conta e por dia, apagadas em 30 dias. Não há teclas, posição do mouse, horários nem lista de extensões.
- `idle_checks`: quando o teste foi pedido e respondido. Também some em 30 dias.
- Para conferir a resposta, o servidor manda à Cloudflare só o código do teste. O navegador da pessoa fala direto com a Cloudflare, que recebe o IP e dados do navegador. Isso está escrito na wiki, em Conta e privacidade.

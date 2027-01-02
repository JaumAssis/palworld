# Venda de Orbes por Pix (Mercado Pago)

A pessoa escolhe um pacote na Loja, aba **Orbes**, em **Comprar Orbes**, paga na página do Mercado Pago, e os Orbes chegam sozinhos, como um presente.

**O token é como a senha do seu dinheiro.** Ele fica só no `backend/.env`, que não vai para o Git. Não mande por chat e não deixe aparecer em prints.

## 1. Testar no seu computador, sem dinheiro

1. No `backend/.env`, `MERCADOPAGO_TOKEN=` com o Access Token das **credenciais de teste**.
2. Reinicie o backend e abra o jogo.
3. Loja → Orbes → Comprar Orbes. Deve aparecer "Modo de teste".
4. Escolha um pacote, aceite os Termos, clique em **Ir para o pagamento** e depois em **Pagar no Mercado Pago**. Use uma janela anônima: o Mercado Pago não deixa pagar para a sua própria conta.
5. Pague com o cartão de teste Mastercard `5480 8328 0103 3311`, código `123`, validade `11/30`, nome `APRO`, CPF `12345678909`.
6. Volte ao jogo. Em alguns segundos a compra fica como **Pago** e os Orbes chegam.

Um token de teste **só funciona no seu computador**. Na VM ele deixa a venda desligada, para ninguém ganhar Orbes com um cartão de mentira. Cartão só aparece no teste; de verdade, é só Pix (e o saldo da conta Mercado Pago).

## 2. Antes de vender de verdade

- Leia os Termos de Uso e a página de privacidade (`/idle/termos` e `/idle/privacidade`). Eles já falam da compra, da devolução e dos dados.
- Converse com um contador sobre imposto e CNPJ.
- O jogo usa nomes e desenhos do Palworld sem licença. Vender aumenta o risco de pedirem para tirar do ar.

## 3. Ligar na VM

1. Publique o jogo como sempre.
2. No painel do Mercado Pago, ative as **credenciais de produção** e copie o Access Token.
3. No `backend/.env` da VM, acrescente `MERCADOPAGO_TOKEN=...`. Confira que `CLIENT_ORIGIN` é `https://paltcg.game-box.live`.
4. Reinicie o backend: `sudo systemctl restart palworld-backend`
5. Compre o menor pacote com outra conta do Mercado Pago, veja os Orbes chegarem e devolva pelo admin.

Não precisa mudar o Nginx nem cadastrar Webhooks no painel: cada pedido já leva o endereço do aviso (`/api/mercadopago`). Se o aviso se perder, o servidor pergunta ao Mercado Pago sozinho.

**Opcional:** se você cadastrar Webhooks no painel, ele mostra uma **assinatura secreta**. Com `MERCADOPAGO_SEGREDO=...` no `.env`, avisos sem essa assinatura são recusados.

**Desligar a venda:** apague a linha do token e reinicie. Quem já comprou continua vendo as compras. Pedidos em aberto só serão entregues quando o token voltar.

## 4. Devolver uma compra

Admin → jogador → **Compras** → **Devolver o dinheiro**. Os Orbes saem da conta e o dinheiro volta. Só funciona se os Orbes ainda não foram gastos e se há saldo no Mercado Pago.

Se você devolver direto no site do Mercado Pago, ou a pessoa contestar no banco, os Orbes também saem da conta, até onde houver.

## Se algo falhar

Veja `journalctl -u palworld-backend -n 50` e procure `[pagamento]`.

| Mensagem | O que é |
|---|---|
| respondeu 401 | Token errado ou vencido |
| respondeu nada | O Mercado Pago está fora do ar, ou a VM está sem internet |
| o pagamento não confere com o pedido | Valor, moeda ou vendedor diferentes. Nada foi entregue; veja o pagamento no painel |

## Mudar os preços

`ORB_SALES`, em `frontend/src/idle/orbRules.js`: `[Orbes, centavos]`. Quem escreve outra quantidade, de 3 a 2.000, paga por Orbe o mesmo que no maior pacote que cabe nela.

## O que é guardado

`idle_orders`: a conta do jogo, o pacote, o valor, as datas e o número do pagamento, por 5 anos. Os pedidos não pagos somem em 30 dias. Nome, CPF, e-mail e banco de quem paga **não** são guardados nem vão para o registro do servidor.

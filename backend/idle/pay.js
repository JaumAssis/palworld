// Venda de Orbes de Dragão Valiosos por Pix, pelo Checkout Pro do Mercado Pago. Passo a passo em deploy/pagamento-mercadopago.md.
//
// - O preço sai de saleCents (frontend/src/idle/orbRules.js), lido aqui: o navegador só diz quantos Orbes quer.
// - O aviso de pagamento nunca vale sozinho: o servidor pergunta ao Mercado Pago sobre aquele pagamento e confere pedido, valor, moeda e vendedor.
// - Cada pagamento entrega uma vez (payment_id é único), pela fila de presentes, e guard.js aceita os Orbes que vierem dela.
// - Com um token de teste os cartões de mentira também "pagam": por isso ele só funciona neste computador (CLIENT_ORIGIN em localhost).
// - De quem paga não guardamos nada: nome, CPF e banco ficam com o Mercado Pago. O token fica só no .env e nunca vai para o registro.
const express = require('express');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const { prepareSchema, CHANGED_SESSION } = require('./schema');

const API = 'https://api.mercadopago.com';
const TIMEOUT_MS = 10 * 1000;
const HOUR = 60 * 60 * 1000;
const PAY_MS = HOUR; // quanto tempo a página de pagamento fica aberta
const CHECK_MS = 8 * 1000; // no mínimo entre duas perguntas ao Mercado Pago pela mesma pessoa
const SWEEP_MS = 10 * 60 * 1000;
const HISTORY = 20;
const SOURCE = 'orbPix'; // o nome desse presente, em strings.js
const ONLY_PIX = ['credit_card', 'debit_card', 'prepaid_card', 'ticket', 'atm'].map((id) => ({ id }));
const GONE = ['refunded', 'charged_back'];

const readToken = () => process.env.MERCADOPAGO_TOKEN?.trim() || null;
const siteOf = () => (process.env.CLIENT_ORIGIN || 'http://localhost:5173').replace(/\/$/, '');
const isHome = () => ['localhost', '127.0.0.1'].includes(new URL(siteOf()).hostname);
const isNumber = (v) => /^\d{1,20}$/.test(String(v ?? ''));

class PayError extends Error {
  constructor(status) {
    super(`Mercado Pago respondeu ${status || 'nada'}`);
    this.status = status; // 0: não respondeu
  }
}

// O corpo da resposta pode ter dados de quem pagou, então ele não entra em erro nem em registro.
async function ask(path, body, key) {
  let res;
  try {
    res = await fetch(API + path, {
      method: body ? 'POST' : 'GET',
      headers: { authorization: `Bearer ${readToken()}`, ...(body && { 'content-type': 'application/json' }), ...(key && { 'x-idempotency-key': key }) },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
  } catch {
    throw new PayError(0);
  }
  if (!res.ok) throw new PayError(res.status);
  return res.json();
}

// De quem é o token, e se é de teste. Guardado enquanto o token for o mesmo.
let known = { token: null, seller: null };
async function readSeller() {
  const token = readToken();
  if (!token) return null;
  if (known.token !== token) {
    const { id, tags } = await ask('/users/me');
    known = { token, seller: { id: String(id), test: token.startsWith('TEST-') || (Array.isArray(tags) && tags.includes('test_user')) } };
  }
  return known.seller;
}
// O vendedor, ou null com a venda desligada.
async function openSeller() {
  const seller = await readSeller();
  return seller && (!seller.test || isHome()) ? seller : null;
}

// A assinatura do aviso, conferida só quando MERCADOPAGO_SEGREDO está no .env. É uma trava a mais: quem garante o pagamento é a pergunta ao Mercado Pago.
function isSigned(req, id) {
  const secret = process.env.MERCADOPAGO_SEGREDO?.trim();
  if (!secret) return true;
  const { ts, v1 } = Object.fromEntries((req.get('x-signature') ?? '').split(',').map((part) => part.trim().split('=')));
  if (!/^\d{1,16}$/.test(ts ?? '') || !/^[0-9a-f]{64}$/.test(v1 ?? '')) return false;
  const mine = crypto.createHmac('sha256', secret).update(`id:${id};request-id:${req.get('x-request-id') ?? ''};ts:${ts};`).digest();
  return crypto.timingSafeEqual(mine, Buffer.from(v1, 'hex'));
}

function createPay(db) {
  prepareSchema(db);
  const rules = import('../../frontend/src/idle/orbRules.js');
  rules.catch((err) => console.error('[pagamento] venda desligada, regras não carregaram:', err.message));

  const addOrder = db.prepare("INSERT INTO idle_orders (id, player_id, orbs, cents, status, url, at) VALUES (?, ?, ?, ?, 'open', ?, ?)");
  const orderOf = db.prepare('SELECT * FROM idle_orders WHERE id = ?');
  const orderPaidBy = db.prepare('SELECT * FROM idle_orders WHERE payment_id = ?');
  const openOf = db.prepare("SELECT * FROM idle_orders WHERE player_id = ? AND status = 'open' AND at > ? ORDER BY at DESC LIMIT 3");
  const openAll = db.prepare("SELECT * FROM idle_orders WHERE status = 'open' AND at > ? ORDER BY at DESC LIMIT 20");
  const sameOf = db.prepare("SELECT url FROM idle_orders WHERE player_id = ? AND orbs = ? AND cents = ? AND status = 'open' AND at > ? ORDER BY at DESC").pluck();
  const listOf = db.prepare("SELECT id, orbs, cents, status, at, url, paid_at AS paidAt FROM idle_orders WHERE player_id = ? AND (status <> 'open' OR at > ?) ORDER BY at DESC LIMIT ?");
  const payOrder = db.prepare("UPDATE idle_orders SET status = 'paid', payment_id = ?, gift_id = ?, paid_at = ?, url = NULL WHERE id = ?");
  const copyOrder = db.prepare("INSERT INTO idle_orders (id, player_id, orbs, cents, status, at) VALUES (?, ?, ?, ?, 'open', ?)");
  const setStatus = db.prepare('UPDATE idle_orders SET status = ? WHERE id = ?');
  const addGift = db.prepare(`INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, '', '${SOURCE}')`);
  const dropGift = db.prepare(`DELETE FROM idle_gifts WHERE id = ? AND source = '${SOURCE}' AND delivered_at IS NULL`);
  const orbsIn = db.prepare("SELECT json_extract(data, '$.orbs') FROM idle_saves WHERE player_id = ? AND data IS NOT NULL").pluck();
  const setOrbs = db.prepare("UPDATE idle_saves SET data = json_set(data, '$.orbs', ?), session = ? WHERE player_id = ? AND data IS NOT NULL");

  // Tira os Orbes de uma compra devolvida: o presente que ainda não chegou, ou do saldo. false se já foram gastos; com force, tira o que houver.
  function takeBack(order, force) {
    if (order.gift_id && dropGift.run(order.gift_id).changes > 0) return true;
    const has = orbsIn.get(order.player_id) ?? 0;
    if (has < order.orbs && !force) return false;
    if (has > 0) setOrbs.run(Math.max(0, has - order.orbs), CHANGED_SESSION, order.player_id); // a aba aberta para, como nas mudanças do admin
    return true;
  }

  // Um pagamento como o Mercado Pago o descreve. Pode chegar várias vezes, por caminhos diferentes, e só a primeira entrega.
  const settle = db.transaction((payment, seller) => {
    const paymentId = String(payment.id);
    const done = orderPaidBy.get(paymentId);
    if (done) {
      if (!GONE.includes(payment.status) || done.status === 'refunded') return;
      if (done.status === 'paid') takeBack(done, true); // devolvido direto no Mercado Pago, ou contestado no banco
      setStatus.run('refunded', done.id);
      return;
    }
    if (payment.status !== 'approved' || typeof payment.external_reference !== 'string') return;
    let order = orderOf.get(payment.external_reference);
    if (!order) return;
    const right = Math.round(Number(payment.transaction_amount) * 100) === order.cents && payment.currency_id === 'BRL'
      && String(payment.collector_id) === seller.id && (seller.test || payment.live_mode !== false);
    if (!right) {
      console.error(`[pagamento] pedido ${order.id}: o pagamento não confere com o pedido, e nada foi entregue.`);
      return;
    }
    if (order.status !== 'open') { // a mesma página paga duas vezes: os dois valem
      const id = crypto.randomUUID();
      copyOrder.run(id, order.player_id, order.orbs, order.cents, Date.now());
      order = orderOf.get(id);
    }
    const gift = addGift.run(order.player_id, JSON.stringify([{ kind: 'orb', amount: order.orbs }]));
    payOrder.run(paymentId, gift.lastInsertRowid, Date.now(), order.id);
  });

  // Procura os pagamentos de um pedido. Assim ele é entregue mesmo que o aviso se perca.
  async function check(order, seller) {
    const { results } = await ask(`/v1/payments/search?external_reference=${encodeURIComponent(order.id)}&sort=date_created&criteria=desc`);
    for (const payment of Array.isArray(results) ? results : []) if (isNumber(payment.id)) settle(payment, seller);
  }

  const lastCheck = new Map();
  async function checkPlayer(playerId, seller) {
    const now = Date.now();
    if (now - (lastCheck.get(playerId) ?? 0) < CHECK_MS) return;
    const orders = openOf.all(playerId, now - 24 * HOUR);
    if (orders.length === 0) return;
    for (const [id, at] of lastCheck) if (now - at > CHECK_MS) lastCheck.delete(id);
    lastCheck.set(playerId, now);
    for (const order of orders) await check(order, seller);
  }

  const shown = ({ id, orbs, cents, status, at, url, paidAt }) => ({ id, orbs, cents, status, at, ...(url && { url }), ...(paidAt && { paidAt }) });
  const ordersOf = (playerId) => listOf.all(playerId, Date.now() - PAY_MS, HISTORY).map(shown);
  const answer = (playerId, seller) => ({ on: seller !== null, test: seller?.test ?? false, orders: ordersOf(playerId) });

  const router = express.Router();
  router.get('/', async (req, res) => {
    let seller = null;
    try {
      seller = await openSeller();
      if (seller) await checkPlayer(req.playerId, seller);
    } catch (err) {
      console.error('[pagamento]', err.message);
    }
    res.json(answer(req.playerId, seller));
  });

  const buyLimiter = rateLimit({
    windowMs: HOUR, max: 15, standardHeaders: true, legacyHeaders: false,
    keyGenerator: (req) => `pay:${req.playerId}`,
    message: { error: 'pay_many' }
  });
  router.post('/', buyLimiter, async (req, res) => {
    const { orbs, agree } = req.body || {};
    const { saleCents } = await rules;
    const cents = saleCents(orbs);
    if (cents === null || agree !== true) return res.status(400).json({ error: 'invalid_request' });
    const now = Date.now();
    try {
      const seller = await openSeller();
      if (!seller) return res.status(409).json({ error: 'pay_off' });
      if (!sameOf.get(req.playerId, orbs, cents, now - PAY_MS / 2)) { // quem volta atrás e clica de novo continua no mesmo pedido
        const id = crypto.randomUUID();
        const until = new Date(now + PAY_MS).toISOString();
        const site = siteOf();
        const { init_point: url } = await ask('/checkout/preferences', {
          items: [{ id: `orbs_${orbs}`, title: `Palidle: ${orbs} Orbes`, category_id: 'virtual_goods', quantity: 1, unit_price: cents / 100, currency_id: 'BRL' }],
          external_reference: id,
          payment_methods: { excluded_payment_types: seller.test ? [] : ONLY_PIX, installments: 1 }, // no teste, os cartões de mentira podem
          expires: true, expiration_date_to: until, date_of_expiration: until,
          ...(site.startsWith('https://') && { notification_url: `${site}/api/mercadopago?source_news=webhooks` })
        });
        if (typeof url !== 'string' || !/^https:\/\/([\w-]+\.)*mercadopago\.com(\.br)?\//.test(url)) throw new PayError(0);
        addOrder.run(id, req.playerId, orbs, cents, url, now);
      }
      res.json(answer(req.playerId, seller));
    } catch (err) {
      if (!(err instanceof PayError)) throw err;
      console.error('[pagamento]', err.message);
      res.status(503).json({ error: 'pay_down' });
    }
  });

  // O aviso do Mercado Pago (POST /api/mercadopago). Erro 500 faz ele tentar de novo mais tarde.
  const notice = express.Router();
  notice.use(rateLimit({ windowMs: 60 * 1000, max: 300, standardHeaders: false, legacyHeaders: false }));
  notice.post('/', async (req, res) => {
    const body = req.body !== null && typeof req.body === 'object' ? req.body : {};
    const id = String(req.query['data.id'] ?? body.data?.id ?? '');
    if ((req.query.type ?? body.type) !== 'payment' || !isNumber(id)) return res.sendStatus(200); // outros assuntos não interessam
    if (!isSigned(req, id)) return res.sendStatus(401);
    try {
      const seller = await openSeller();
      if (seller) settle(await ask(`/v1/payments/${id}`), seller);
      res.sendStatus(200);
    } catch (err) {
      if (!(err instanceof PayError)) throw err;
      if (err.status === 404) return res.sendStatus(200); // o "teste" do painel usa um pagamento que não existe
      console.error('[pagamento]', err.message);
      res.sendStatus(500);
    }
  });

  // De tempos em tempos, os pedidos recentes que ninguém confirmou.
  function watch() {
    setInterval(async () => {
      const orders = openAll.all(Date.now() - 3 * HOUR);
      if (orders.length === 0) return;
      try {
        const seller = await openSeller();
        if (seller) for (const order of orders) await check(order, seller);
      } catch (err) {
        console.error('[pagamento]', err.message);
      }
    }, SWEEP_MS).unref();
  }

  // Devolução pelo admin: primeiro os Orbes saem da conta, depois o dinheiro volta. Devolve null, ou o código do erro.
  const hold = db.transaction((id, playerId) => {
    const order = orderOf.get(id);
    if (!order || order.player_id !== playerId || !['paid', 'refunding'].includes(order.status)) return { error: 'order_not_found' };
    if (order.status === 'paid') { // 'refunding': uma tentativa ficou sem resposta, e os Orbes já saíram
      if (!takeBack(order, false)) return { error: 'orbs_spent' };
      setStatus.run('refunding', id);
    }
    return { order };
  });
  const giveBack = db.transaction(({ id, player_id: playerId, orbs }) => {
    if (orderOf.get(id).status !== 'refunding') return;
    const gift = addGift.run(playerId, JSON.stringify([{ kind: 'orb', amount: orbs }]));
    db.prepare("UPDATE idle_orders SET status = 'paid', gift_id = ? WHERE id = ?").run(gift.lastInsertRowid, id);
  });
  async function refund(id, playerId) {
    if (!readToken()) return 'pay_off';
    const { error, order } = hold(id, playerId);
    if (error) return error;
    try {
      await ask(`/v1/payments/${order.payment_id}/refunds`, {}, `palidle-${id}`);
    } catch (err) {
      if (!(err instanceof PayError)) throw err;
      console.error('[pagamento] devolução:', err.message);
      if (err.status < 400 || err.status >= 500 || err.status === 429) return 'refund_wait'; // pode ter dado certo: tentar de novo não devolve duas vezes
      const gone = await ask(`/v1/payments/${order.payment_id}`).then(({ status }) => GONE.includes(status), () => null);
      if (gone === null) return 'refund_wait';
      if (!gone) {
        giveBack(order);
        return 'refund_failed';
      } // já tinha sido devolvido no site do Mercado Pago
    }
    setStatus.run('refunded', id);
    return null;
  }

  return { router, notice, watch, refund, ordersOf };
}

module.exports = { createPay };

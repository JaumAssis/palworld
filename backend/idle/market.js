// Mercado Clandestino do Palidle: vender Pals ao mercador e anunciar Pals para outros jogadores.
//
// Nada do que o navegador diz sobre um Pal ou um preço de venda vale aqui: o Pal, as moedas e o nível são os do progresso gravado, já
// conferido por guard.js. O jogo grava, para de gravar, faz o pedido e só depois continua (saveStore.js, trade), então o que muda aqui no
// progresso muda igual lá. O que a pessoa recebe de outra (o Pal comprado, o pagamento) vai pela fila de idle_gifts, para valer uma vez só,
// mesmo com o jogo dela fechado.
//
// De quem vende não sai nada para os outros, nem o nickname.
const express = require('express');

const DAY = 24 * 60 * 60 * 1000;
const SHOWN = 300; // anúncios mais novos que a tela recebe
const PALS_AT_ONCE = 10000; // a caixa inteira

const fail = (status, code) => { throw Object.assign(new Error(code), { status, code }); };

function createMarket(db) {
  let rules = null;
  const ready = Promise.all(['balance', 'marketRules'].map((name) => import(`../../frontend/src/idle/${name}.js`))).then((parts) => { rules = Object.assign({}, ...parts); });
  ready.catch((err) => console.error('[idle] mercado desligado:', err.message));

  const saveRow = db.prepare('SELECT session, data FROM idle_saves WHERE player_id = ?');
  const setData = db.prepare('UPDATE idle_saves SET data = ? WHERE player_id = ?');
  const addGift = db.prepare('INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, ?, ?)');
  const add = db.prepare('INSERT INTO idle_market (seller_id, pal, coins, doge, at) VALUES (@me, @pal, @coins, @doge, @now)');
  const byId = db.prepare('SELECT * FROM idle_market WHERE id = ?');
  const remove = db.prepare('DELETE FROM idle_market WHERE id = ?');
  const countOf = db.prepare('SELECT COUNT(*) FROM idle_market WHERE seller_id = ?').pluck();
  const old = db.prepare('SELECT * FROM idle_market WHERE at < ?');
  const isBanned = db.prepare('SELECT 1 FROM idle_bans WHERE player_id = ?');
  const mine = db.prepare('SELECT * FROM idle_market WHERE seller_id = ? ORDER BY id DESC');
  const others = db.prepare(`SELECT * FROM idle_market m WHERE seller_id <> ? AND NOT EXISTS (SELECT 1 FROM idle_bans b WHERE b.player_id = m.seller_id) ORDER BY id DESC LIMIT ${SHOWN}`);

  // O progresso gravado, só para a aba que está jogando agora.
  function openSave(me, session) {
    const row = saveRow.get(me);
    if (!row?.data || typeof session !== 'string' || row.session !== session) fail(409, 'opened_elsewhere');
    return JSON.parse(row.data);
  }
  const give = (to, pal, source) => addGift.run(to, JSON.stringify([{ kind: 'pal', traded: true, ...pal }]), pal.species, source);

  // Anúncio velho: o Pal volta para o dono.
  const expire = db.transaction(() => {
    for (const { id, seller_id: owner, pal } of old.all(Date.now() - rules.LISTING_DAYS * DAY)) {
      remove.run(id);
      give(owner, JSON.parse(pal), 'unsold');
    }
  });

  function list(me) {
    expire();
    const show = (isMine) => ({ id, pal, coins, doge, at }) => ({ id, ...JSON.parse(pal), coins, doge, mine: isMine, days: Math.max(1, Math.ceil((at + rules.LISTING_DAYS * DAY - Date.now()) / DAY)) });
    return { listings: [...mine.all(me).map(show(true)), ...others.all(me).map(show(false))].sort((a, b) => b.id - a.id) };
  }

  const sell = db.transaction((me, { session, pals }) => {
    const save = openSave(me, session);
    const ids = new Set(Array.isArray(pals) ? pals.slice(0, PALS_AT_ONCE) : []);
    const sold = save.box.filter((pal) => ids.has(pal.id) && rules.canSell(pal));
    if (sold.length === 0 || sold.length !== ids.size) fail(409, 'market_pal');
    const coins = sold.reduce((sum, pal) => sum + rules.valueOf(pal), 0);
    save.box = save.box.filter((pal) => !ids.has(pal.id));
    save.coins = Math.min(1e12, save.coins + coins);
    setData.run(JSON.stringify(save), me);
    return { coins };
  });

  const announce = db.transaction((me, { session, pal: palId, coins = 0, doge = 0 }) => {
    if (!rules.priceOk(coins, doge)) fail(400, 'market_price');
    const save = openSave(me, session);
    const pal = save.box.find(({ id }) => id === palId);
    if (!pal || !rules.canTrade(pal)) fail(409, 'market_pal');
    if (countOf.get(me) >= rules.LISTINGS_MAX) fail(409, 'market_full');
    save.box = save.box.filter((one) => one !== pal);
    setData.run(JSON.stringify(save), me);
    const { species, level, xp = 0 } = pal;
    add.run({ me, pal: JSON.stringify({ species, level, xp, iv: rules.talentsOf(pal), born: rules.bornOf(pal), lucky: pal.kind === 'lucky', ...(pal.plus && { plus: pal.plus }) }), coins, doge, now: Date.now() });
    return {};
  });

  const cancel = db.transaction((me, { id }) => {
    const listing = byId.get(Number(id) || 0);
    if (!listing || listing.seller_id !== me) fail(404, 'market_gone');
    remove.run(listing.id);
    give(me, JSON.parse(listing.pal), 'unsold');
    return {};
  });

  // price é o que a tela mostrava: um anúncio nunca muda de preço, então serve só para o jogo e o servidor descontarem o mesmo.
  const buy = db.transaction((me, { session, id, coins, doge }) => {
    const listing = byId.get(Number(id) || 0);
    if (!listing || isBanned.get(listing.seller_id) || listing.coins !== coins || listing.doge !== doge) fail(404, 'market_gone');
    if (listing.seller_id === me) fail(409, 'market_own');
    const save = openSave(me, session);
    const pal = JSON.parse(listing.pal);
    if (pal.level > save.level + rules.LEVEL_OVER) fail(409, 'market_level');
    if (save.coins < listing.coins || save.doge < listing.doge) fail(409, 'market_poor');
    save.coins -= listing.coins;
    save.doge -= listing.doge;
    setData.run(JSON.stringify(save), me);
    remove.run(listing.id);
    give(me, pal, 'bought');
    addGift.run(listing.seller_id, JSON.stringify(['coins', 'doge'].filter((kind) => listing[kind] > 0).map((kind) => ({ kind, amount: listing[kind] }))), pal.species, 'sold');
    return {};
  });

  const router = express.Router();
  router.use((_req, res, next) => (rules ? next() : ready.then(() => next(), () => res.status(503).json({ error: 'offline' }))));
  const answer = (act) => (req, res) => {
    try {
      res.json(act(req.playerId, req.body ?? {}));
    } catch (err) {
      if (!err.status) throw err;
      res.status(err.status).json({ error: err.code });
    }
  };
  router.get('/', answer(list));
  for (const [path, act] of Object.entries({ sell, announce, cancel, buy })) router.post(`/${path}`, answer(act));
  return router;
}

module.exports = { createMarket };

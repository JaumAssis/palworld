// Painel do admin do /idle. Entrada própria (idle_admins, criada por setAdmin.js), separada das contas de jogador.
const express = require('express');
const rateLimit = require('express-rate-limit');
const { verifyPassword, unusableHash } = require('../auth/passwords');
const { prepareSchema, RESET_SESSION, CHANGED_SESSION } = require('./schema');
const { createLeave } = require('./guilds');
const { cleanText, TEXT_MAX } = require('./support');
const { createTitles, cleanTitle } = require('./titles');
const { createBonuses, cleanBonus } = require('./bonuses');
const { createNotices, cleanNotice, untilOf } = require('./notices');
const { createSuspects } = require('./suspects');
const { createPay } = require('./pay');
const { createHuman } = require('../auth/human');

const SESSION_MS = 8 * 60 * 60 * 1000;
const PAGE = 20;
const HISTORY = 20;
const TICKETS = 30; // pedidos de suporte por vez
const NOTE_MAX = 200;
const LEVEL_MAX = 99999; // igual ao de frontend/src/idle/balance.js
const PLUS_MAX = 1000; // idem
const TALENT_MAX = 100; // idem
const ITEMS_MAX = 10;
const ID_RE = /^[a-z][a-z_]{0,31}$/;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const whole = (v, hi) => Number.isInteger(v) && v >= 1 && v <= hi;
const isId = (v) => typeof v === 'string' && ID_RE.test(v);
const text = (v) => (typeof v === 'string' ? v.trim().slice(0, NOTE_MAX) : '');

// Cada item do presente é remontado só com o que se espera. null = inválido. Os ids são conferidos de novo pelo jogo.
function cleanItem(raw) {
  if (!isObject(raw)) return null;
  const { kind, id, amount, species, level } = raw;
  if (kind === 'coins' || kind === 'doge') return whole(amount, 1e9) ? { kind, amount } : null;
  if (kind === 'orb') return whole(amount, 1e6) ? { kind, amount } : null; // Orbe de Dragão Valioso, a moeda que será paga
  if (kind === 'token') return whole(amount, 999) ? { kind, amount } : null; // ficha de entrada do Boss
  if (kind === 'sphere' || kind === 'potion') return isId(id) && whole(amount, 1e4) ? { kind, id, amount } : null;
  if (kind === 'skin') return isId(id) ? { kind, id } : null;
  if (kind === 'egg') return isId(id) && whole(amount, 100) ? { kind, id, amount } : null;
  if (kind === 'boost') return ['playerXp', 'palXp', 'loot', 'capture', 'lucky', 'champion'].includes(id) && whole(amount, 600) ? { kind, id, amount } : null; // minutos
  if (kind === 'pal' && raw.made === true) { // criado do zero: o jogo e guard.js o recebem como está, sem sorteio
    const three = (list, top) => Array.isArray(list) && list.length === 3 && list.every((n) => Number.isInteger(n) && n >= 0 && n <= top);
    if (!isId(species) || !whole(level, LEVEL_MAX) || !three(raw.iv, TALENT_MAX) || !three(raw.plus, PLUS_MAX)) return null;
    const iv = raw.iv.every((n) => n === 50) ? [50, 50, 51] : raw.iv; // 50 nos três é a marca de um Pal antigo, que ganha outro sorteio
    return { kind, traded: true, made: true, species, level, xp: 0, born: level, iv, lucky: raw.lucky === true, ...(raw.plus.some((n) => n > 0) && { plus: raw.plus }) };
  }
  if (kind === 'pal') return isId(species) && whole(level, LEVEL_MAX) ? { kind, species, level, lucky: raw.lucky === true } : null;
  return null;
}

// accounts vem de quem conhece as contas (server.js): find(ids, busca, limite, pulo), count(ids, busca) e get(id).
// Só chegam aqui contas que já abriram o /idle.
function createIdleAdminRouter(db, accounts, human = createHuman()) {
  prepareSchema(db);
  const suspects = createSuspects(db, human);
  const adminByName = db.prepare('SELECT * FROM idle_admins WHERE username = ?');
  const adminByKey = db.prepare('SELECT username FROM idle_admins WHERE session_key = ?');
  const playerIds = db.prepare('SELECT player_id FROM idle_saves').pluck();
  const summary = db.prepare(`
    SELECT s.updated_at AS lastSaved, (SELECT n.nick FROM idle_nicks n WHERE n.player_id = s.player_id) AS nick, json_extract(s.data, '$.level') AS level,
      EXISTS (SELECT 1 FROM idle_bans b WHERE b.player_id = s.player_id) AS banned
    FROM idle_saves s WHERE s.player_id = ?
  `);
  const details = db.prepare(`
    SELECT json_extract(data, '$.coins') AS coins, json_extract(data, '$.doge') AS doge, json_extract(data, '$.orbs') AS orbs, json_extract(data, '$.defeated') AS defeated,
      json_extract(data, '$.tower') AS tower, json_extract(data, '$.hunt') AS hunt,
      json_array_length(data, '$.team') AS team, json_array_length(data, '$.box') AS box
    FROM idle_saves WHERE player_id = ?
  `);
  const banOf = db.prepare('SELECT reason, created_at AS at FROM idle_bans WHERE player_id = ?');
  const giftsOf = db.prepare("SELECT id, items, note, created_at AS at, delivered_at AS deliveredAt FROM idle_gifts WHERE player_id = ? AND source = '' ORDER BY id DESC LIMIT ?");
  const logOf = db.prepare('SELECT id, admin, action, created_at AS at FROM idle_admin_log WHERE player_id = ? ORDER BY id DESC LIMIT ?');
  const addLog = db.prepare('INSERT INTO idle_admin_log (admin, player_id, action) VALUES (?, ?, ?)');
  const addBan = db.prepare('INSERT INTO idle_bans (player_id, reason) VALUES (?, ?) ON CONFLICT(player_id) DO UPDATE SET reason = excluded.reason');
  const removeBan = db.prepare('DELETE FROM idle_bans WHERE player_id = ?');
  const addGift = db.prepare('INSERT INTO idle_gifts (player_id, items, note) VALUES (?, ?, ?)');
  const clearSave = db.prepare('UPDATE idle_saves SET data = NULL, updated_at = NULL, session = ? WHERE player_id = ?');
  const saveOf = db.prepare('SELECT data FROM idle_saves WHERE player_id = ?').pluck();
  const setSave = db.prepare('UPDATE idle_saves SET data = ?, session = ? WHERE player_id = ?');
  const clearNick = db.prepare('DELETE FROM idle_nicks WHERE player_id = ?');
  const clearFriends = db.prepare('DELETE FROM idle_friends WHERE from_id = @id OR to_id = @id');
  const clearGifts = db.prepare("DELETE FROM idle_gifts WHERE player_id = ? AND source <> 'orbPix'");
  const clearVotes = db.prepare('UPDATE idle_votes SET player_id = NULL, next_at = 0, waiting = 0 WHERE player_id = ?'); // o aviso continua pago
  const clearTickets = db.prepare('DELETE FROM idle_tickets WHERE player_id = ?');
  const clearMember = db.prepare('DELETE FROM idle_guild_people WHERE player_id = ?');

  const clearArena = db.prepare('DELETE FROM idle_arena WHERE player_id = ?');
  const clearRaids = db.prepare('DELETE FROM idle_raids WHERE from_id = @id OR to_id = @id');
  const { leave: leaveGuild, dissolve } = createLeave(db);
  const guildOf = db.prepare('SELECT g.id, g.name, g.tag, g.about, p.role FROM idle_guild_people p JOIN idle_guilds g ON g.id = p.guild_id WHERE p.player_id = ?');
  const clearBank = ['DELETE FROM idle_guild_bank WHERE player_id = @id', 'UPDATE idle_guild_fights SET a_id = NULL WHERE a_id = @id', 'UPDATE idle_guild_fights SET b_id = NULL WHERE b_id = @id', 'UPDATE idle_guilds SET banker = NULL WHERE banker = @id'].map((sql) => db.prepare(sql));
  const clearAsks = db.prepare('DELETE FROM idle_guild_asks WHERE player_id = ?');
  const clearMarket = db.prepare('DELETE FROM idle_market WHERE seller_id = ?');
  const clearColosseum = ['DELETE FROM idle_colosseum WHERE player_id = @id', 'DELETE FROM idle_colosseum_fights WHERE a_id = @id OR b_id = @id', 'DELETE FROM idle_colosseum_winners WHERE player_id = @id'].map((sql) => db.prepare(sql));
  const clearDuels = db.prepare('DELETE FROM idle_duels WHERE player_id = @id OR foe_id = @id');
  const clearDiscord = db.prepare('DELETE FROM idle_discord WHERE player_id = ?'); // os Orbes do prêmio também se foram
  const clearFeats = db.prepare('DELETE FROM idle_feats WHERE player_id = ?');
  const clearPvp = db.prepare('DELETE FROM idle_pvp WHERE player_id = ?');

  const guardOf = db.prepare("SELECT refused, reason, datetime(refused_at / 1000, 'unixepoch') AS at FROM idle_guard WHERE player_id = ? AND refused > 0");
  const clearGuard = db.prepare('DELETE FROM idle_guard WHERE player_id = ?');

  const titles = createTitles(db);
  const pay = createPay(db);
  const bonuses = createBonuses(db);
  const notices = createNotices(db);

  const router = express.Router();
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  // Só as tentativas erradas contam, para dificultar adivinhar a senha.
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false, skipSuccessfulRequests: true,
    message: { error: 'too_many_attempts' }
  });

  // Nome que não existe também confere uma senha, para a demora da resposta não revelar os nomes.
  const nobody = unusableHash();
  router.post('/login', loginLimiter, async (req, res, next) => {
    try {
      const { username, password } = req.body || {};
      if (typeof username !== 'string' || typeof password !== 'string' || password.length > 200) return res.status(401).json({ error: 'invalid_credentials' });
      const admin = adminByName.get(username);
      const valid = await verifyPassword(password, admin ? admin.password_hash : nobody);
      if (!admin || !valid) return res.status(401).json({ error: 'invalid_credentials' });
      // Sessão nova a cada entrada. Quem também estava jogando neste navegador continua na conta de jogador.
      const { userId } = req.session;
      req.session.regenerate((err) => {
        if (err) return next(err);
        if (userId) req.session.userId = userId;
        req.session.idleAdmin = { key: admin.session_key, until: Date.now() + SESSION_MS };
        res.json({ admin: admin.username });
      });
    } catch (err) {
      next(err);
    }
  });

  // Daqui para baixo, só o admin. Conferido no banco a cada pedido: trocar a senha ou apagar o admin vale na hora.
  router.use((req, res, next) => {
    const pass = req.session.idleAdmin;
    const admin = pass && pass.until > Date.now() && adminByKey.get(pass.key);
    if (!admin) return res.status(401).json({ error: 'not_admin' });
    req.admin = admin.username;
    next();
  });
  router.use(rateLimit({
    windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false,
    keyGenerator: (req) => `admin:${req.admin}`,
    message: { error: 'too_many_requests' }
  }));

  router.get('/me', (req, res) => res.json({ admin: req.admin }));

  router.post('/logout', (req, res) => {
    delete req.session.idleAdmin;
    res.json({ loggedOut: true });
  });

  router.get('/players', (req, res) => {
    const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 24) : '';
    const page = Math.min(1e5, Math.max(0, Math.floor(Number(req.query.page)) || 0));
    const ids = playerIds.all();
    const players = accounts.find(ids, search, PAGE, page * PAGE).map((account) => ({ ...account, ...summary.get(account.id) }));
    res.json({ players, total: accounts.count(ids, search), pageSize: PAGE });
  });

  // Pedidos de suporte sem resposta, do mais antigo para o mais novo.
  const openTickets = db.prepare('SELECT id, player_id AS playerId, subject, message, created_at AS at FROM idle_tickets WHERE answered_at IS NULL ORDER BY id LIMIT ?');
  const countTickets = db.prepare('SELECT COUNT(*) FROM idle_tickets WHERE answered_at IS NULL').pluck();
  const answer = db.prepare('UPDATE idle_tickets SET reply = ?, answered_at = CURRENT_TIMESTAMP WHERE id = ? AND answered_at IS NULL RETURNING player_id').pluck();
  const waiting = () => ({
    tickets: openTickets.all(TICKETS).map((ticket) => ({ ...ticket, username: accounts.get(ticket.playerId)?.username ?? null })),
    total: countTickets.get()
  });
  router.get('/tickets', (req, res) => res.json(waiting()));
  router.post('/tickets/:ticket/answer', (req, res) => {
    const id = /^\d{1,15}$/.test(req.params.ticket) ? Number(req.params.ticket) : 0;
    const reply = cleanText(req.body?.reply);
    if (!reply || reply.length > TEXT_MAX) return res.status(400).json({ error: 'invalid_reply' });
    const found = db.transaction(() => {
      const playerId = answer.get(reply, id);
      if (playerId) addLog.run(req.admin, playerId, 'ticket');
      return playerId;
    })();
    if (!found) return res.status(404).json({ error: 'ticket_not_found' });
    res.json(waiting());
  });

  // Títulos especiais. Quem usa um que foi apagado fica sem título.
  const titleId = (raw) => (/^\d{1,9}$/.test(raw) ? Number(raw) : 0);
  const everyTitle = (res) => res.json({ titles: titles.all() });
  router.get('/titles', (_req, res) => everyTitle(res));
  router.post('/titles', (req, res) => {
    const title = cleanTitle(req.body);
    if (!title) return res.status(400).json({ error: 'invalid_title' });
    if (titles.full()) return res.status(409).json({ error: 'titles_full' });
    titles.add(title);
    everyTitle(res);
  });
  router.post('/titles/:title', (req, res) => {
    const title = cleanTitle(req.body);
    if (!title) return res.status(400).json({ error: 'invalid_title' });
    if (!titles.change(titleId(req.params.title), title)) return res.status(404).json({ error: 'title_not_found' });
    everyTitle(res);
  });
  router.post('/titles/:title/delete', (req, res) => {
    if (!isObject(req.body)) return res.status(400).json({ error: 'invalid_request' });
    if (!titles.remove(titleId(req.params.title))) return res.status(404).json({ error: 'title_not_found' });
    everyTitle(res);
  });

  // Bônus do servidor, para todos. Quem está jogando recebe na próxima gravação, em poucos segundos.
  router.get('/bonuses', (_req, res) => res.json(bonuses.all()));
  router.post('/bonuses', (req, res) => {
    const bonus = cleanBonus(req.body, Date.now());
    if (!bonus) return res.status(400).json({ error: 'invalid_bonus' });
    if (bonuses.full()) return res.status(409).json({ error: 'bonuses_full' });
    bonuses.add(bonus, req.admin);
    res.json(bonuses.all());
  });
  router.post('/bonuses/:bonus/end', (req, res) => {
    if (!isObject(req.body)) return res.status(400).json({ error: 'invalid_request' });
    const id = /^\d{1,9}$/.test(req.params.bonus) ? Number(req.params.bonus) : 0;
    if (!bonuses.end(id)) return res.status(404).json({ error: 'bonus_not_found' });
    res.json(bonuses.all());
  });

  // Avisos no letreiro do jogo.
  const noticeId = (req) => (/^\d{1,9}$/.test(req.params.notice) ? Number(req.params.notice) : 0);
  const noticeDone = (res, done) => (done ? res.json(notices.all()) : res.status(404).json({ error: 'notice_not_found' }));
  router.get('/notices', (_req, res) => res.json(notices.all()));
  router.post('/notices', (req, res) => {
    const notice = cleanNotice(req.body);
    const until = untilOf(req.body?.minutes, Date.now());
    if (!notice || until === undefined) return res.status(400).json({ error: 'invalid_notice' });
    if (notices.full() || notices.crowded()) return res.status(409).json({ error: notices.full() ? 'notices_full' : 'notices_crowded' });
    notices.add(notice, until, req.admin);
    noticeDone(res, true);
  });
  router.post('/notices/:notice', (req, res) => {
    const notice = cleanNotice(req.body);
    if (!notice) return res.status(400).json({ error: 'invalid_notice' });
    noticeDone(res, notices.change(noticeId(req), notice));
  });
  router.post('/notices/:notice/on', (req, res) => {
    const until = untilOf(req.body?.minutes, Date.now());
    if (until === undefined) return res.status(400).json({ error: 'invalid_notice' });
    if (notices.crowded(noticeId(req))) return res.status(409).json({ error: 'notices_crowded' });
    noticeDone(res, notices.turnOn(noticeId(req), until, req.admin));
  });
  for (const [path, change] of [['off', notices.turnOff], ['delete', notices.remove]]) {
    router.post(`/notices/:notice/${path}`, (req, res) => {
      if (!isObject(req.body)) return res.status(400).json({ error: 'invalid_request' });
      noticeDone(res, change(noticeId(req)));
    });
  }

  // Toda ação é sobre uma conta que existe e já abriu o /idle.
  router.param('id', (req, res, next, raw) => {
    const id = /^\d{1,15}$/.test(raw) ? Number(raw) : 0;
    const known = id && summary.get(id);
    req.target = known ? accounts.get(id) : undefined;
    if (!req.target) return res.status(404).json({ error: 'player_not_found' });
    next();
  });

  // Contas com sinais de robô. ready: o teste de humano está ligado neste servidor.
  const suspectList = () => ({
    ready: suspects.on,
    suspects: suspects.list().flatMap((one) => {
      const username = accounts.get(one.id)?.username;
      const { nick, banned } = summary.get(one.id) ?? {};
      return username ? [{ ...one, username, nick, banned }] : [];
    })
  });
  router.get('/suspects', (_req, res) => res.json(suspectList()));
  for (const action of ['ask', 'clear']) {
    router.post(`/suspects/:id/${action}`, (req, res) => {
      if (!isObject(req.body)) return res.status(400).json({ error: 'invalid_request' });
      if (action === 'ask' && !suspects.on) return res.status(409).json({ error: 'human_off' });
      suspects[action](req.target.id);
      addLog.run(req.admin, req.target.id, action);
      res.json(suspectList());
    });
  }

  const squadOf = (id) => (JSON.parse(saveOf.get(id) ?? 'null')?.team ?? []).map(({ id: pal, species, level, kind }) => ({ id: pal, species, level, lucky: kind === 'lucky' }));

  const profile = ({ id, username, since }) => ({
    id, username, since, ...summary.get(id), ...details.get(id),
    squad: squadOf(id),
    ban: banOf.get(id) ?? null,
    guild: guildOf.get(id) ?? null,
    titles: titles.of(id),
    refused: guardOf.get(id) ?? null, // gravações que guard.js recusou
    gifts: giftsOf.all(id, HISTORY).map((gift) => ({ ...gift, items: JSON.parse(gift.items) })),
    orders: pay.ordersOf(id).filter(({ status }) => status !== 'open').map(({ id: order, orbs, cents, status, at }) => ({ id: order, orbs, cents, status, at: new Date(at).toISOString().slice(0, 19) })),
    log: logOf.all(id, HISTORY)
  });

  router.get('/players/:id', (req, res) => res.json({ player: profile(req.target) }));

  // Faz a mudança e o registro juntos, e devolve a ficha já atualizada.
  const act = (req, res, action, change) => {
    db.transaction(() => {
      change();
      addLog.run(req.admin, req.target.id, action);
    })();
    res.json({ player: profile(req.target) });
  };

  router.post('/players/:id/ban', (req, res) => {
    if (!isObject(req.body)) return res.status(400).json({ error: 'invalid_request' });
    act(req, res, 'ban', () => addBan.run(req.target.id, text(req.body.reason)));
  });

  router.post('/players/:id/unban', (req, res) => {
    if (!isObject(req.body)) return res.status(400).json({ error: 'invalid_request' });
    act(req, res, 'unban', () => removeBan.run(req.target.id));
  });

  // Muda o progresso gravado. A sessão muda junto: se o jogo estiver aberto, a aba para e pede para continuar, já com a mudança; sem isso, a
  // próxima gravação dela desfaria tudo. change devolve false quando não há o que mudar.
  function edit(req, res, action, change) {
    const save = JSON.parse(saveOf.get(req.target.id) ?? 'null');
    if (!save?.active || !change(save)) return res.status(409).json({ error: 'not_there' });
    act(req, res, action, () => setSave.run(JSON.stringify(save), CHANGED_SESSION, req.target.id));
  }

  router.post('/players/:id/level', (req, res) => {
    const level = isObject(req.body) ? req.body.level : 0;
    if (!whole(level, LEVEL_MAX)) return res.status(400).json({ error: 'invalid_level' });
    edit(req, res, 'level', (save) => {
      Object.assign(save, { level, xp: 0 });
      return true;
    });
  });

  // Um Pal do time. A espécie vem junto porque os ids mudam quando o jogo é aberto: assim nunca se muda o Pal errado.
  router.post('/players/:id/pal', (req, res) => {
    const { level, pal: palId, species } = isObject(req.body) ? req.body : {};
    if (!whole(level, LEVEL_MAX)) return res.status(400).json({ error: 'invalid_level' });
    edit(req, res, 'pal', (save) => {
      const pal = (save.team ?? []).find((one) => one.id === palId && one.species === species);
      if (!pal) return false;
      Object.assign(pal, { level, xp: 0 });
      if (pal.born > level) pal.born = level;
      delete pal.hp; // sem ele, o jogo entende vida cheia
      return true;
    });
  });

  // A conta volta a ser como na primeira vez no Palidle: a pessoa escolhe nickname, personagem e primeiro Pal de novo. Sai tudo o que é do
  // jogo: nickname, amigos, rankings, histórico, pedidos de suporte. Ficam o login, uma suspensão, o registro do que os admins fizeram, as
  // compras (idle_orders) e os Orbes comprados que ainda não chegaram ao jogo.
  // Não tem volta, então o nome da conta precisa vir junto.
  router.post('/players/:id/reset', (req, res) => {
    if (!isObject(req.body) || req.body.confirm !== req.target.username) return res.status(400).json({ error: 'confirm_mismatch' });
    act(req, res, 'reset', () => {
      clearSave.run(RESET_SESSION, req.target.id);
      clearGifts.run(req.target.id);
      clearTickets.run(req.target.id);
      clearVotes.run(req.target.id);
      clearArena.run(req.target.id);
      clearGuard.run(req.target.id);
      suspects.drop(req.target.id);
      clearRaids.run({ id: req.target.id });
      clearDuels.run({ id: req.target.id });
      clearPvp.run(req.target.id);
      clearFeats.run(req.target.id);
      clearDiscord.run(req.target.id);
      clearColosseum.forEach((clear) => clear.run({ id: req.target.id }));
      clearMarket.run(req.target.id);
      clearAsks.run(req.target.id);
      clearBank.forEach((one) => one.run({ id: req.target.id })); // antes de sair: se a guilda acabar, o cofre não volta para esta conta
      leaveGuild(req.target.id); // antes de apagar a linha, para a guilda ganhar outro líder
      clearMember.run(req.target.id);
      clearFriends.run({ id: req.target.id });
      clearNick.run(req.target.id);
      titles.clear(req.target.id);
    });
  });

  // Para um nome ou texto ofensivo: acaba com a guilda inteira. A sigla precisa vir junto.
  router.post('/players/:id/guild', (req, res) => {
    const guild = guildOf.get(req.target.id);
    if (!guild || !isObject(req.body) || req.body.confirm !== guild.tag) return res.status(400).json({ error: 'confirm_mismatch' });
    act(req, res, 'guild', () => dissolve(guild.id));
  });

  router.post('/players/:id/gifts', (req, res) => {
    const list = isObject(req.body) && Array.isArray(req.body.items) ? req.body.items : [];
    const items = list.map(cleanItem);
    if (items.length === 0 || items.length > ITEMS_MAX || items.includes(null)) return res.status(400).json({ error: 'invalid_gift' });
    act(req, res, 'gift', () => addGift.run(req.target.id, JSON.stringify(items), text(req.body.note)));
  });

  // Devolve o dinheiro de uma compra de Orbes. Só quando os Orbes dela ainda estão na conta.
  router.post('/players/:id/refund', (req, res, next) => {
    const order = isObject(req.body) && typeof req.body.order === 'string' ? req.body.order : '';
    pay.refund(order, req.target.id).then((error) => {
      if (error) return res.status(error === 'order_not_found' ? 404 : 409).json({ error });
      act(req, res, 'refund', () => {});
    }).catch(next);
  });

  // Dar também manda um presente, que é como a pessoa fica sabendo.
  router.post('/players/:id/title', (req, res) => {
    const title = Number.isInteger(req.body?.title) ? titles.byId(req.body.title) : null;
    if (!title) return res.status(404).json({ error: 'title_not_found' });
    if (titles.of(req.target.id).some(({ id }) => id === `s${title.id}`)) return res.status(409).json({ error: 'title_has' });
    act(req, res, 'title', () => {
      titles.give(title.id, req.target.id);
      addGift.run(req.target.id, JSON.stringify([{ kind: 'title', ...titles.card(title) }]), text(req.body.note));
    });
  });
  router.post('/players/:id/untitle', (req, res) => {
    const title = Number.isInteger(req.body?.title) ? req.body.title : 0;
    if (!titles.of(req.target.id).some(({ id }) => id === `s${title}`)) return res.status(404).json({ error: 'title_not_found' });
    act(req, res, 'untitle', () => titles.take(title, req.target.id));
  });

  return router;
}

module.exports = { createIdleAdminRouter };

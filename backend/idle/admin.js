// Painel do admin do /idle. Entrada própria (idle_admins, criada por setAdmin.js), separada das contas de jogador.
const express = require('express');
const rateLimit = require('express-rate-limit');
const { verifyPassword, unusableHash } = require('../auth/passwords');
const { prepareSchema, RESET_SESSION } = require('./schema');
const { createLeave } = require('./guilds');
const { cleanText, TEXT_MAX } = require('./support');

const SESSION_MS = 8 * 60 * 60 * 1000;
const PAGE = 20;
const HISTORY = 20;
const TICKETS = 30; // pedidos de suporte por vez
const NOTE_MAX = 200;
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
  if (kind === 'token') return whole(amount, 999) ? { kind, amount } : null; // ficha de entrada do Boss
  if (kind === 'sphere' || kind === 'potion') return isId(id) && whole(amount, 1e4) ? { kind, id, amount } : null;
  if (kind === 'egg') return isId(id) && whole(amount, 100) ? { kind, id, amount } : null;
  if (kind === 'boost') return ['playerXp', 'palXp', 'capture'].includes(id) && whole(amount, 600) ? { kind, id, amount } : null; // minutos
  if (kind === 'pal') return isId(species) && whole(level, 99999) ? { kind, species, level, lucky: raw.lucky === true } : null;
  return null;
}

// accounts vem de quem conhece as contas (server.js): find(ids, busca, limite, pulo), count(ids, busca) e get(id).
// Só chegam aqui contas que já abriram o /idle.
function createIdleAdminRouter(db, accounts) {
  prepareSchema(db);
  const adminByName = db.prepare('SELECT * FROM idle_admins WHERE username = ?');
  const adminByKey = db.prepare('SELECT username FROM idle_admins WHERE session_key = ?');
  const playerIds = db.prepare('SELECT player_id FROM idle_saves').pluck();
  const summary = db.prepare(`
    SELECT s.updated_at AS lastSaved, (SELECT n.nick FROM idle_nicks n WHERE n.player_id = s.player_id) AS nick, json_extract(s.data, '$.level') AS level,
      EXISTS (SELECT 1 FROM idle_bans b WHERE b.player_id = s.player_id) AS banned
    FROM idle_saves s WHERE s.player_id = ?
  `);
  const details = db.prepare(`
    SELECT json_extract(data, '$.coins') AS coins, json_extract(data, '$.doge') AS doge, json_extract(data, '$.defeated') AS defeated,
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
  const cancelGifts = db.prepare('DELETE FROM idle_gifts WHERE player_id = ? AND delivered_at IS NULL');

  const clearArena = db.prepare('DELETE FROM idle_arena WHERE player_id = ?');
  const clearRaids = db.prepare('DELETE FROM idle_raids WHERE from_id = @id OR to_id = @id');
  const { leave: leaveGuild, dissolve } = createLeave(db);
  const guildOf = db.prepare('SELECT g.id, g.name, g.tag, g.about, p.role FROM idle_guild_people p JOIN idle_guilds g ON g.id = p.guild_id WHERE p.player_id = ?');
  const clearAsks = db.prepare('DELETE FROM idle_guild_asks WHERE player_id = ?');
  const clearMarket = db.prepare('DELETE FROM idle_market WHERE seller_id = ?');
  const clearDuels = db.prepare('DELETE FROM idle_duels WHERE player_id = @id OR foe_id = @id');

  const guardOf = db.prepare("SELECT refused, reason, datetime(refused_at / 1000, 'unixepoch') AS at FROM idle_guard WHERE player_id = ? AND refused > 0");
  const clearGuard = db.prepare('DELETE FROM idle_guard WHERE player_id = ?');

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

  // Toda ação é sobre uma conta que existe e já abriu o /idle.
  router.param('id', (req, res, next, raw) => {
    const id = /^\d{1,15}$/.test(raw) ? Number(raw) : 0;
    const known = id && summary.get(id);
    req.target = known ? accounts.get(id) : undefined;
    if (!req.target) return res.status(404).json({ error: 'player_not_found' });
    next();
  });

  const profile = ({ id, username, since }) => ({
    id, username, since, ...summary.get(id), ...details.get(id),
    ban: banOf.get(id) ?? null,
    guild: guildOf.get(id) ?? null,
    refused: guardOf.get(id) ?? null, // gravações que guard.js recusou
    gifts: giftsOf.all(id, HISTORY).map((gift) => ({ ...gift, items: JSON.parse(gift.items) })),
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

  // Apaga o progresso do Palidle e os presentes ainda não recebidos. A conta e a senha continuam.
  // Não tem volta, então o nome da conta precisa vir junto.
  router.post('/players/:id/reset', (req, res) => {
    if (!isObject(req.body) || req.body.confirm !== req.target.username) return res.status(400).json({ error: 'confirm_mismatch' });
    act(req, res, 'reset', () => {
      clearSave.run(RESET_SESSION, req.target.id);
      cancelGifts.run(req.target.id);
      clearArena.run(req.target.id);
      clearGuard.run(req.target.id);
      clearRaids.run({ id: req.target.id });
      clearDuels.run({ id: req.target.id });
      clearMarket.run(req.target.id);
      clearAsks.run(req.target.id);
      leaveGuild(req.target.id);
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

  return router;
}

module.exports = { createIdleAdminRouter };

// Progresso do Palidle, um por conta. Só lê `req.playerId`, já anexado pelo server.js: o cliente
// nunca diz de quem é o progresso, então ninguém lê nem grava o de outra conta.
//
// O jogo roda no navegador, então os números são os que o cliente manda: aqui só se garante o
// formato e os limites. Não use este progresso para liberar nada que valha no resto do site.
const express = require('express');
const rateLimit = require('express-rate-limit');
const { prepareSchema, RESET_SESSION } = require('./schema');
const { createFriendsRouter } = require('./friends');
const { createRanking } = require('./ranking');
const { createSupportRouter } = require('./support');
const { cleanNick, nickKey } = require('./nicks');
const crypto = require('crypto');

const ID_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/;
const MAX_ENTRIES = 400; // espécies na Palpédia
const MAX_GEAR = 1200; // peças de equipamento diferentes, contando a raridade
const TEAM_MAX = 5;
const BOX_MAX = 480;
const DEPTH = 100; // andares das Masmorras; igual ao de frontend/src/idle/dungeonRules.js
const MOVE_SLOTS = 3;
const LEVEL_MAX = 99999; // igual ao de frontend/src/idle/balance.js
const XP_MAX = Number.MAX_SAFE_INTEGER; // do nível 770 em diante, um nível pede mais de 1 bilhão
// Formato do progresso. Suba junto com o de frontend/src/idle/saveStore.js quando um campo mudar de forma:
// páginas antigas ainda abertas param de gravar, em vez de apagar o que não conhecem.
const SAVE_VERSION = 3;
const ONLINE_MS = 90 * 1000; // o jogo aberto grava a cada poucos segundos; em segundo plano, o navegador deixa só uma vez por minuto

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const int = (v, lo, hi) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : lo);
const id = (v) => (typeof v === 'string' && ID_RE.test(v) ? v : null);
const map = (v, clean, max = MAX_ENTRIES) => Object.fromEntries(
  Object.entries(isObject(v) ? v : {}).filter(([key]) => ID_RE.test(key)).slice(0, max).map(([key, value]) => [key, clean(value)])
);

const pals = (v, max) => (Array.isArray(v) ? v : []).filter(isObject).slice(0, max).map((p) => ({
  id: int(p.id, 0, 1e9), species: id(p.species), level: int(p.level, 1, LEVEL_MAX), xp: int(p.xp, 0, XP_MAX),
  ...(Array.isArray(p.iv) && { iv: [0, 1, 2].map((n) => int(p.iv[n], 0, 100)) }), // talentos: vida, ataque e defesa
  ...(p.kind === 'lucky' && { kind: 'lucky' }),
  ...(p.kept === true && { kept: true }), // no depósito: está na coleção, e não na caixa
  ...(Array.isArray(p.moves) && { moves: p.moves.map(id).filter(Boolean).slice(0, MOVE_SLOTS) }), // golpes escolhidos; sem isso, os mais fortes
  ...(Number.isFinite(p.hp) && { hp: int(p.hp, 0, 1e9) }), // sem ele, o jogo entende vida cheia
  ...(Number.isFinite(p.slot) && { slot: int(p.slot, 0, TEAM_MAX - 1) }) // vaga na equipe; quem está no depósito não tem
}));

// Monta o progresso campo a campo: o que não está aqui não é gravado. Campo novo no jogo
// (frontend/src/idle/engine.js, newSave) precisa entrar aqui também. O nickname vem de idle_nicks, e não do cliente.
function cleanSave(raw) {
  return {
    active: Number.isFinite(raw.active) ? int(raw.active, 0, 1e9) : null,
    hunt: id(raw.hunt),
    trainer: id(raw.trainer),
    sphere: id(raw.sphere),
    look: map(raw.look, id),
    tour: raw.tour === true,
    level: int(raw.level, 1, LEVEL_MAX),
    xp: int(raw.xp, 0, XP_MAX),
    coins: int(raw.coins, 0, 1e12),
    doge: int(raw.doge, 0, 1e12),
    boosts: map(raw.boosts, (n) => int(n, 0, 36000)), // segundos que restam, até 10 horas
    defeated: int(raw.defeated, 0, 1e9),
    auto: raw.auto === true,
    restock: raw.restock === true,
    base: raw.base === true,
    ...(isObject(raw.at) && { at: { x: int(raw.at.x, 0, 1e4), y: int(raw.at.y, 0, 1e4) } }), // posição no mapa
    autoPotion: raw.autoPotion === true,
    restockPotion: raw.restockPotion === true,
    ...(Number.isFinite(raw.potionAmount) && { potionAmount: int(raw.potionAmount, 1, 999) }),
    potion: id(raw.potion),
    ...(Number.isFinite(raw.potionAt) && { potionAt: int(raw.potionAt, 1, 99) }),
    ...(Number.isFinite(raw.restockAmount) && { restockAmount: int(raw.restockAmount, 1, 999) }),
    spheres: map(raw.spheres, (n) => int(n, 0, 1e6)),
    potions: map(raw.potions, (n) => int(n, 0, 1e6)),
    caught: map(raw.caught, (n) => int(n, 0, 1e6)),
    tower: int(raw.tower, 0, 100), // andares vencidos
    bossAt: map(raw.bossAt, (n) => int(n, 0, 1e14)), // quando cada chefe volta
    seen: map(raw.seen, (n) => int(n, 0, 1e6)),
    lucky: map(raw.lucky, (n) => int(n, 0, 1e6)), // Lucky capturados, por espécie
    predators: map(raw.predators, (n) => int(n, 0, 1e6)), // Predadores vencidos, por espécie
    tokens: int(raw.tokens, 0, 999), // fichas de entrada do Boss
    ...(isObject(raw.missions) && {
      missions: { day: int(raw.missions.day, 0, 1e6), week: int(raw.missions.week, 0, 1e6), count: map(raw.missions.count, (n) => int(n, 0, 1e6)), done: map(raw.missions.done, (n) => int(n, 0, 1)) }
    }),
    // Masmorras: a última entrada, o melhor andar da semana (é o que vai para o ranking), o recorde e a descida em andamento.
    ...(isObject(raw.dungeon) && {
      dungeon: {
        day: int(raw.dungeon.day, 0, 1e6), week: int(raw.dungeon.week, 0, 1e6), best: int(raw.dungeon.best, 0, DEPTH), time: int(raw.dungeon.time, 0, 1e7), record: int(raw.dungeon.record, 0, DEPTH),
        run: isObject(raw.dungeon.run) ? Object.fromEntries(['day', 'goal', 'floor', 'kills', 'time'].map((key) => [key, int(raw.dungeon.run[key], 0, 1e7)])) : null
      }
    }),
    gear: map(raw.gear, (n) => int(n, 0, 999), MAX_GEAR), // equipamento guardado: peça e raridade -> quantas
    worn: map(raw.worn, id, 9), // o que está vestido em cada vaga
    mats: map(raw.mats, (n) => int(n, 0, 1e6)),
    title: id(raw.title) ?? '',
    giftId: int(raw.giftId, 0, 1e12), // último presente que o jogo já entregou
    team: pals(raw.team, TEAM_MAX),
    box: pals(raw.box, BOX_MAX)
  };
}

// A conta está suspensa do Palidle? Também usado pelo chat, em server.js.
const createBanCheck = (db) => {
  prepareSchema(db);
  const banOf = db.prepare('SELECT reason FROM idle_bans WHERE player_id = ?');
  return (playerId) => banOf.get(playerId);
};

function createIdleRouter(db) {
  prepareSchema(db);
  const openStmt = db.prepare(`
    INSERT INTO idle_saves (player_id, session) VALUES (?, ?)
    ON CONFLICT(player_id) DO UPDATE SET session = excluded.session
    RETURNING data
  `);
  const saveStmt = db.prepare('UPDATE idle_saves SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE player_id = ? AND session = ?');
  const sessionOf = db.prepare('SELECT session FROM idle_saves WHERE player_id = ?').pluck();
  const banOf = createBanCheck(db);
  const giftsDone = db.prepare('UPDATE idle_gifts SET delivered_at = CURRENT_TIMESTAMP WHERE player_id = ? AND delivered_at IS NULL AND id <= ?');
  const giftsWaiting = db.prepare('SELECT id, items, note FROM idle_gifts WHERE player_id = ? AND delivered_at IS NULL ORDER BY id LIMIT 20');
  // O presente só sai da fila quando chega um progresso que já o contém, na mesma transação.
  const saveAndConfirm = db.transaction((playerId, session, save) => {
    if (!saveStmt.run(JSON.stringify(save), playerId, session).changes) return false;
    giftsDone.run(playerId, save.giftId);
    return true;
  });

  const nickOf = db.prepare('SELECT nick FROM idle_nicks WHERE player_id = ?').pluck();
  const setNick = db.prepare(`
    INSERT INTO idle_nicks (player_id, nick, nick_key) VALUES (?, ?, ?)
    ON CONFLICT(player_id) DO UPDATE SET nick = excluded.nick, nick_key = excluded.nick_key
  `);
  const isPlaying = db.prepare("SELECT 1 FROM idle_saves WHERE player_id = ? AND json_extract(data, '$.active') IS NOT NULL");

  // Quem está com o jogo aberto agora. Só na memória: não fica histórico de quando cada um jogou.
  const lastSeen = new Map();
  const isOnline = (playerId) => Date.now() - (lastSeen.get(playerId) ?? 0) < ONLINE_MS && !banOf(playerId);
  const friends = createFriendsRouter(db, isOnline);

  const router = express.Router();
  router.use((req, res, next) => {
    if (!req.playerId) return res.status(401).json({ error: 'not_authenticated' });
    res.set('Cache-Control', 'no-store');
    const ban = banOf(req.playerId);
    if (ban) return res.status(403).json({ error: 'banned', reason: ban.reason });
    next();
  });
  // Por conta, e não por IP: várias pessoas podem jogar na mesma rede.
  router.use(rateLimit({
    windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false,
    keyGenerator: (req) => String(req.playerId),
    message: { error: 'too_many_requests' }
  }));

  // Abre o jogo: devolve o progresso e passa a gravação para esta aba. Sem isso, duas abas da mesma
  // conta ficariam apagando o progresso uma da outra.
  router.post('/open', (req, res) => {
    const session = crypto.randomUUID();
    const { data } = openStmt.get(req.playerId, session);
    const nick = nickOf.get(req.playerId) ?? '';
    lastSeen.set(req.playerId, Date.now());
    res.json({ version: SAVE_VERSION, session, nick, save: data ? { ...JSON.parse(data), nick } : null });
  });

  // Reserva o nickname. Dá para mudar de ideia até escolher o primeiro Pal; depois disso é definitivo.
  const nickLimiter = rateLimit({
    windowMs: 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false,
    keyGenerator: (req) => `nick:${req.playerId}`,
    message: { error: 'too_many_requests' }
  });
  router.post('/nick', nickLimiter, (req, res) => {
    const nick = cleanNick(req.body?.nick);
    if (!nick) return res.status(400).json({ error: 'invalid_nick' });
    const current = nickOf.get(req.playerId);
    if (current && current !== nick && isPlaying.get(req.playerId)) return res.status(409).json({ error: 'nick_set' });
    try {
      setNick.run(req.playerId, nick, nickKey(nick));
    } catch (err) {
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'nick_taken' });
      throw err;
    }
    res.json({ nick });
  });

  router.use('/friends', friends.router);

  const support = createSupportRouter(db);
  router.use('/support', support.router);

  const ranking = createRanking(db);
  router.get('/ranking', (req, res) => res.json(ranking(req.playerId)));

  router.put('/save', (req, res) => {
    const { version, session, save } = req.body || {};
    if (version !== SAVE_VERSION) return res.status(409).json({ error: 'outdated' });
    if (typeof session !== 'string' || !isObject(save)) return res.status(400).json({ error: 'invalid_save' });
    if (!saveAndConfirm(req.playerId, session, { ...cleanSave(save), nick: nickOf.get(req.playerId) ?? '' })) {
      return res.status(409).json({ error: sessionOf.get(req.playerId) === RESET_SESSION ? 'reset' : 'opened_elsewhere' });
    }
    lastSeen.set(req.playerId, Date.now());
    res.json({
      saved: true,
      gifts: giftsWaiting.all(req.playerId).map((gift) => ({ ...gift, items: JSON.parse(gift.items) })),
      requests: friends.waiting(req.playerId), // convites de amizade esperando resposta
      answers: support.answers(req.playerId) // respostas do suporte ainda não lidas
    });
  });

  return router;
}

module.exports = { createIdleRouter, createBanCheck };

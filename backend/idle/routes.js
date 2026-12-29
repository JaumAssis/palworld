// Progresso do Palidle, um por conta. Só lê `req.playerId`, já anexado pelo server.js: o cliente
// nunca diz de quem é o progresso, então ninguém lê nem grava o de outra conta.
//
// O jogo roda no navegador, então os números são os que o cliente manda: aqui só se garante o
// formato e os limites. Não use este progresso para liberar nada que valha no resto do site.
const express = require('express');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');

const ID_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/;
const NICK_RE = /^[\p{L}\p{N}_]{3,16}$/u;
const MAX_ENTRIES = 400; // espécies na Palpédia
const TEAM_MAX = 5;
const BOX_MAX = 480;
// Formato do progresso. Suba junto com o de frontend/src/idle/saveStore.js quando um campo mudar de forma:
// páginas antigas ainda abertas param de gravar, em vez de apagar o que não conhecem.
const SAVE_VERSION = 3;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const int = (v, lo, hi) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : lo);
const id = (v) => (typeof v === 'string' && ID_RE.test(v) ? v : null);
const map = (v, clean) => Object.fromEntries(
  Object.entries(isObject(v) ? v : {}).filter(([key]) => ID_RE.test(key)).slice(0, MAX_ENTRIES).map(([key, value]) => [key, clean(value)])
);

const pals = (v, max) => (Array.isArray(v) ? v : []).filter(isObject).slice(0, max).map((p) => ({
  id: int(p.id, 0, 1e9), species: id(p.species), level: int(p.level, 1, 999), xp: int(p.xp, 0, 1e9),
  ...(Array.isArray(p.iv) && { iv: [0, 1, 2].map((n) => int(p.iv[n], 0, 100)) }), // talentos: vida, ataque e defesa
  ...(p.kind === 'lucky' && { kind: 'lucky' }),
  ...(p.kept === true && { kept: true }), // no depósito: está na coleção, e não na caixa
  ...(Number.isFinite(p.hp) && { hp: int(p.hp, 0, 1e6) }), // sem ele, o jogo entende vida cheia
  ...(Number.isFinite(p.slot) && { slot: int(p.slot, 0, TEAM_MAX - 1) }) // vaga na equipe; quem está no depósito não tem
}));

// Monta o progresso campo a campo: o que não está aqui não é gravado. Campo novo no jogo
// (frontend/src/idle/engine.js, newSave) precisa entrar aqui também.
function cleanSave(raw) {
  return {
    active: Number.isFinite(raw.active) ? int(raw.active, 0, 1e9) : null,
    hunt: id(raw.hunt),
    trainer: id(raw.trainer),
    sphere: id(raw.sphere),
    nick: typeof raw.nick === 'string' && NICK_RE.test(raw.nick) ? raw.nick : '',
    look: map(raw.look, id),
    tour: raw.tour === true,
    level: int(raw.level, 1, 999),
    xp: int(raw.xp, 0, 1e9),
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
    team: pals(raw.team, TEAM_MAX),
    box: pals(raw.box, BOX_MAX)
  };
}

function createIdleRouter(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS idle_saves (
      player_id INTEGER PRIMARY KEY,
      session TEXT NOT NULL,      -- quem abriu o jogo por último; só essa aba grava
      data TEXT,                  -- NULL até a primeira gravação
      updated_at TEXT
    )
  `);
  const openStmt = db.prepare(`
    INSERT INTO idle_saves (player_id, session) VALUES (?, ?)
    ON CONFLICT(player_id) DO UPDATE SET session = excluded.session
    RETURNING data
  `);
  const saveStmt = db.prepare('UPDATE idle_saves SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE player_id = ? AND session = ?');

  const router = express.Router();
  router.use((req, res, next) => {
    if (!req.playerId) return res.status(401).json({ error: 'not_authenticated' });
    res.set('Cache-Control', 'no-store');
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
    res.json({ version: SAVE_VERSION, session, save: data ? JSON.parse(data) : null });
  });

  router.put('/save', (req, res) => {
    const { version, session, save } = req.body || {};
    if (version !== SAVE_VERSION) return res.status(409).json({ error: 'outdated' });
    if (typeof session !== 'string' || !isObject(save)) return res.status(400).json({ error: 'invalid_save' });
    const { changes } = saveStmt.run(JSON.stringify(cleanSave(save)), req.playerId, session);
    if (!changes) return res.status(409).json({ error: 'opened_elsewhere' });
    res.json({ saved: true });
  });

  return router;
}

module.exports = { createIdleRouter };

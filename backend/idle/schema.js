// Tabelas do /idle. Só o número da conta (player_id) fica aqui; o nome mora em palworld.db.
const crypto = require('crypto');
const firstAdmin = require('./firstAdmin');
const { cleanNick, nickKey } = require('./nicks');

const KEEP_DAYS = 180; // depois disso o histórico do admin, os presentes já entregues, os pedidos de suporte respondidos e os convites sem resposta são apagados (LGPD: guardar só o necessário)

function prepareSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS idle_saves (
      player_id INTEGER PRIMARY KEY,
      session TEXT NOT NULL,      -- quem abriu o jogo por último; só essa aba grava
      data TEXT,                  -- NULL até a primeira gravação
      updated_at TEXT
    );
    -- Quem administra não é jogador: não existe em users nem em players.
    CREATE TABLE IF NOT EXISTS idle_admins (
      username TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      session_key TEXT NOT NULL   -- muda junto com a senha e derruba quem estava dentro
    );
    CREATE TABLE IF NOT EXISTS idle_bans (
      player_id INTEGER PRIMARY KEY,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    -- Presentes: ficam na fila até o jogo da pessoa confirmar que recebeu.
    CREATE TABLE IF NOT EXISTS idle_gifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER NOT NULL,
      items TEXT NOT NULL,
      note TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      delivered_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_idle_gifts_player ON idle_gifts(player_id, delivered_at);
    CREATE TABLE IF NOT EXISTS idle_admin_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin TEXT NOT NULL,
      player_id INTEGER NOT NULL,
      action TEXT NOT NULL,       -- ban | unban | reset | gift | ticket
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_idle_admin_log_player ON idle_admin_log(player_id);
    -- Pedidos de suporte: o texto é da pessoa, então some depois de respondido (KEEP_DAYS) ou quando ela apagar.
    CREATE TABLE IF NOT EXISTS idle_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER NOT NULL,
      subject TEXT NOT NULL,      -- lost | bug | account | other
      message TEXT NOT NULL,
      reply TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      answered_at TEXT,           -- NULL enquanto espera resposta
      read INTEGER NOT NULL DEFAULT 0  -- a pessoa já viu a resposta
    );
    CREATE INDEX IF NOT EXISTS idx_idle_tickets_player ON idle_tickets(player_id, answered_at);
    CREATE TABLE IF NOT EXISTS idle_nicks (
      player_id INTEGER PRIMARY KEY,
      nick TEXT NOT NULL,
      nick_key TEXT NOT NULL UNIQUE  -- sem acento e em minúsculas (nicks.js): é o que impede dois iguais
    );
    -- Uma linha por par de pessoas: quem convidou e quem foi convidado.
    CREATE TABLE IF NOT EXISTS idle_friends (
      from_id INTEGER NOT NULL,
      to_id INTEGER NOT NULL,
      accepted INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (from_id, to_id)
    );
    CREATE INDEX IF NOT EXISTS idx_idle_friends_to ON idle_friends(to_id, accepted);
  `);
  // Só uma vez por banco (user_version marca): um admin apagado de propósito não volta sozinho.
  if (db.pragma('user_version', { simple: true }) < 1) {
    db.prepare(`
      INSERT INTO idle_admins (username, password_hash, session_key)
      SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM idle_admins)
    `).run(firstAdmin.username, firstAdmin.passwordHash, crypto.randomBytes(32).toString('hex'));
    db.pragma('user_version = 1');
  }
  // Quem já jogava fica com o nickname que tinha. Se dois tinham o mesmo, vale a conta mais antiga; a outra escolhe um novo ao abrir o jogo.
  if (db.pragma('user_version', { simple: true }) < 2) {
    const keep = db.prepare('INSERT OR IGNORE INTO idle_nicks (player_id, nick, nick_key) VALUES (?, ?, ?)');
    db.transaction(() => {
      for (const { id, raw } of db.prepare("SELECT player_id AS id, json_extract(data, '$.nick') AS raw FROM idle_saves WHERE data IS NOT NULL ORDER BY player_id").all()) {
        const nick = cleanNick(raw);
        if (nick) keep.run(id, nick, nickKey(nick));
      }
      db.pragma('user_version = 2');
    })();
  }
  db.prepare(`DELETE FROM idle_admin_log WHERE created_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
  db.prepare(`DELETE FROM idle_friends WHERE accepted = 0 AND created_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
  db.prepare(`DELETE FROM idle_tickets WHERE answered_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
  db.prepare(`DELETE FROM idle_gifts WHERE delivered_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
}

// O valor de session de uma conta reiniciada: nenhuma aba tem esse, então a que estava aberta para de gravar.
const RESET_SESSION = 'reset';

module.exports = { prepareSchema, RESET_SESSION };

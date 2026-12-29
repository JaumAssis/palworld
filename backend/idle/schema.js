// Tabelas do /idle. Só o número da conta (player_id) fica aqui; o nome mora em palworld.db.
const crypto = require('crypto');
const firstAdmin = require('./firstAdmin');

const KEEP_DAYS = 180; // depois disso o histórico do admin e os presentes já entregues são apagados (LGPD: guardar só o necessário)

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
      action TEXT NOT NULL,       -- ban | unban | reset | gift
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_idle_admin_log_player ON idle_admin_log(player_id);
  `);
  // Só uma vez por banco (user_version marca): um admin apagado de propósito não volta sozinho.
  if (db.pragma('user_version', { simple: true }) < 1) {
    db.prepare(`
      INSERT INTO idle_admins (username, password_hash, session_key)
      SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM idle_admins)
    `).run(firstAdmin.username, firstAdmin.passwordHash, crypto.randomBytes(32).toString('hex'));
    db.pragma('user_version = 1');
  }
  db.prepare(`DELETE FROM idle_admin_log WHERE created_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
  db.prepare(`DELETE FROM idle_gifts WHERE delivered_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
}

// O valor de session de uma conta reiniciada: nenhuma aba tem esse, então a que estava aberta para de gravar.
const RESET_SESSION = 'reset';

module.exports = { prepareSchema, RESET_SESSION };

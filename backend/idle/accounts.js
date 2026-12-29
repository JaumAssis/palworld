// O que o painel do admin do /idle pode saber das contas do site: número, nome e data de criação. Bots ficam de fora.
const FROM = 'FROM users u JOIN players p ON p.user_id = u.id WHERE u.is_bot = 0';
// ids: só quem já abriu o /idle.
const LISTED = `${FROM} AND p.id IN (SELECT value FROM json_each(?)) AND u.username LIKE ? ESCAPE '!'`;
const COLUMNS = 'p.id, u.username, u.created_at AS since';
const like = (search) => `%${search.replace(/[!%_]/g, '!$&')}%`;

// As consultas são montadas na hora do uso: server.js só cria as tabelas depois de ligar as rotas.
const createAccounts = (db) => ({
  find: (ids, search, limit, offset) => db.prepare(`SELECT ${COLUMNS} ${LISTED} ORDER BY u.id DESC LIMIT ? OFFSET ?`).all(JSON.stringify(ids), like(search), limit, offset),
  count: (ids, search) => db.prepare(`SELECT COUNT(*) ${LISTED}`).pluck().get(JSON.stringify(ids), like(search)),
  get: (id) => db.prepare(`SELECT ${COLUMNS} ${FROM} AND p.id = ?`).get(id)
});

module.exports = { createAccounts };

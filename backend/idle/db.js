// Banco SQLite dedicado ao /idle (Palidle), separado de palworld.db pelo mesmo motivo do /learning.
// *.db já está no .gitignore da raiz do projeto.
const path = require('path');
const Database = require('better-sqlite3');

const db = new Database(path.join(__dirname, 'idle.db'));
db.pragma('journal_mode = WAL');

module.exports = db;

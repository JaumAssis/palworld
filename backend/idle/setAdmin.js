// Cria o admin do /idle ou troca a senha dele. Rode no servidor, dentro de backend/:
//   node idle/setAdmin.js            pergunta o nome e a senha
//   node idle/setAdmin.js --remove   apaga um admin
// A senha não aparece na tela e só o hash dela é guardado. Trocar a senha encerra as sessões abertas.
const crypto = require('crypto');
const readline = require('readline');
const { Writable } = require('stream');
const { hashPassword } = require('../auth/passwords');
const { prepareSchema } = require('./schema');
const firstAdmin = require('./firstAdmin');

const NAME_RE = /^[a-zA-Z0-9_]{3,24}$/;
const PASSWORD_MIN = 12;

async function setAdmin(db, username, password) {
  if (!NAME_RE.test(username)) throw new Error('Nome inválido: use de 3 a 24 letras, números ou _.');
  if (password.length < PASSWORD_MIN || password.length > 200) throw new Error(`A senha precisa ter de ${PASSWORD_MIN} a 200 caracteres.`);
  prepareSchema(db);
  db.prepare(`
    INSERT INTO idle_admins (username, password_hash, session_key) VALUES (?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET password_hash = excluded.password_hash, session_key = excluded.session_key
  `).run(username, await hashPassword(password), crypto.randomBytes(32).toString('hex'));
  // O primeiro admin, com a senha gerada, deixa de valer.
  db.prepare('DELETE FROM idle_admins WHERE password_hash = ?').run(firstAdmin.passwordHash);
}

async function main() {
  let hidden = false;
  const output = new Writable({ write(chunk, _encoding, done) { if (!hidden) process.stdout.write(chunk); done(); } });
  const rl = readline.createInterface({ input: process.stdin, output, terminal: true });
  const ask = (question, secret) => new Promise((resolve) => {
    rl.question(question, (answer) => {
      if (hidden) process.stdout.write('\n');
      hidden = false;
      resolve(answer);
    });
    hidden = secret; // só depois de a pergunta aparecer
  });
  try {
    const db = require('./db');
    const username = (await ask('Nome do admin: ', false)).trim();
    if (process.argv.includes('--remove')) {
      prepareSchema(db);
      const { changes } = db.prepare('DELETE FROM idle_admins WHERE username = ?').run(username);
      console.log(changes ? 'Admin apagado.' : 'Não existe admin com esse nome.');
      return;
    }
    const password = await ask(`Senha (mínimo ${PASSWORD_MIN} caracteres, não aparece na tela): `, true);
    if (password !== await ask('Repita a senha: ', true)) throw new Error('As senhas são diferentes.');
    await setAdmin(db, username, password);
    console.log('Pronto. Entre em /idle/admin com esse nome e essa senha.');
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  } finally {
    rl.close();
  }
}

if (require.main === module) main();

module.exports = { setAdmin };

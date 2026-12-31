const express = require('express');
const rateLimit = require('express-rate-limit');
const { hashPassword, verifyPassword, needsRehash, unusableHash, PASSWORD_MAX } = require('./passwords');
const { createSocialRouter } = require('./social');
const { createHuman } = require('./human');

const USERNAME_RE = /^[a-zA-Z0-9_]{3,24}$/;

// Rejeita tentativas erradas de login/cadastro em excesso — dificulta força bruta.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'too_many_attempts' }
});

// As senhas que todo robô tenta primeiro, e o próprio nome da conta.
const COMMON = new Set(['12345678', '123456789', '1234567890', '87654321', '11111111', '00000000', 'password', 'password1', 'password123', 'senha123', 'senha1234', 'senhasenha', 'qwerty123', 'qwertyuiop', 'abc12345', 'iloveyou', 'palworld', 'palworld1', 'palidle1', 'brasil123']);
const isWeak = (password, username) => password.length < 8 || password.length > PASSWORD_MAX || COMMON.has(password.toLowerCase()) || password.toLowerCase() === username.toLowerCase();

function safeUser(row) {
  return { id: row.id, username: row.username };
}

// onUserCreated(userId) é chamado logo após o registro pra que o server.js (que é quem
// conhece a tabela `players`) crie/vincule o perfil de jogo — o módulo de auth não precisa
// saber nada sobre gold_coins, cartas, etc.
// Sem e-mail de propósito: só usuário + senha, pra não guardar dado pessoal (e-mail) que
// não é usado pra nada no jogo — menos exposição em caso de vazamento.
// social: só para os testes, que trocam o Google e o Discord de verdade por falsos.
// human: idem, o teste de humano (human.js).
function createAuthRouter(db, { onUserCreated, social, human = createHuman() }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      is_bot INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
  // Upgrade de banco já existente: schema antigo tinha e-mail obrigatório. Reconstrói a
  // tabela sem essa coluna (usuários já criados são preservados, só perdem o e-mail salvo).
  // Cuidado: `players.user_id` referencia `users(id)` — renomear a tabela `users` faz o
  // SQLite reescrever essa referência automaticamente pro nome temporário, e ela fica
  // "perdida" depois. Por isso construímos a tabela nova com outro nome e só ela é renomeada
  // (nada referencia `users_new`, então não tem o que o SQLite reescrever).
  const hasEmailColumn = !!db.prepare('SELECT 1 FROM pragma_table_info(?) WHERE name = ?').get('users', 'email');
  if (hasEmailColumn) {
    db.exec(`
      CREATE TABLE users_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        is_bot INTEGER NOT NULL DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    db.exec('INSERT INTO users_new (id, username, password_hash, created_at) SELECT id, username, password_hash, created_at FROM users');
    db.exec('DROP TABLE users');
    db.exec('ALTER TABLE users_new RENAME TO users');
  }
  // Marca as 3 contas dos bots permanentes (ver seedBotPlayers em server.js) — elas têm um hash
  // sintaticamente válido mas inalcançável (unusableHash), e essa flag é a 2ª camada de defesa: o
  // /login abaixo rejeita explicitamente qualquer tentativa de logar numa conta de bot. Fica DEPOIS
  // da migração de e-mail acima de propósito — se ela rodasse, recriaria `users` sem essa coluna.
  try { db.exec('ALTER TABLE users ADD COLUMN is_bot INTEGER NOT NULL DEFAULT 0'); } catch (e) {}

  // Insere o usuário e vincula o perfil de jogo (onUserCreated) na mesma transação —
  // se a 2ª parte falhar, a 1ª também é desfeita (sem usuário "órfão" sem perfil).
  const addUser = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)');
  const createUser = db.transaction((username, passwordHash, also) => {
    const id = Number(addUser.run(username, passwordHash).lastInsertRowid);
    onUserCreated(id);
    also?.(id);
    return { id, username };
  });

  // Mesma resposta (null) tanto pra "usuário não existe" quanto "senha errada" — não dá pra um
  // atacante distinguir as duas coisas. Conta de bot cai no mesmo caso, de propósito: não existe
  // combinação de usuário+senha que logue nela (ver unusableHash).
  const nobody = unusableHash(); // conta que não existe também confere uma senha, para a demora da resposta não revelar os nomes
  const byName = db.prepare('SELECT * FROM users WHERE username = ?');
  const setHash = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?');
  async function checkPassword(username, password) {
    if (typeof username !== 'string' || typeof password !== 'string' || password.length > PASSWORD_MAX) return null;
    const user = byName.get(username);
    const valid = await verifyPassword(password, user?.password_hash ?? nobody);
    if (!user || user.is_bot || !valid) return null;
    if (needsRehash(user.password_hash)) setHash.run(await hashPassword(password), user.id);
    return user;
  }

  // Sessão nova a cada entrada. entered: quando e como a pessoa provou ser a dona, para mudanças na conta (ver social.js).
  function enter(req, user, done, byPassword = true) {
    req.session.regenerate((err) => {
      if (!err) {
        req.session.userId = user.id;
        req.session.entered = { at: Date.now(), byPassword };
      }
      done(err);
    });
  }

  const router = express.Router();

  // A chave pública do teste de humano, ou null se ele está desligado.
  router.get('/human', (_req, res) => res.json({ siteKey: human.siteKey }));

  router.post('/register', authLimiter, human.guard, async (req, res, next) => {
    try {
      const { username, password } = req.body || {};

      if (typeof username !== 'string' || !USERNAME_RE.test(username)) {
        return res.status(400).json({ error: 'invalid_username' });
      }
      if (typeof password !== 'string' || isWeak(password, username)) {
        return res.status(400).json({ error: 'invalid_password' });
      }

      let user;
      try {
        user = createUser(username, await hashPassword(password));
      } catch (err) {
        if (String(err.message).includes('users.username')) {
          return res.status(409).json({ error: 'username_taken' });
        }
        throw err;
      }

      enter(req, user, (err) => (err ? next(err) : res.json({ user: safeUser(user) })));
    } catch (err) {
      next(err);
    }
  });

  router.post('/login', authLimiter, human.guard, async (req, res, next) => {
    try {
      const { username, password } = req.body || {};
      if (typeof username !== 'string' || typeof password !== 'string' || password.length > PASSWORD_MAX) {
        return res.status(400).json({ error: 'invalid_credentials' });
      }
      const user = await checkPassword(username, password);
      if (!user) return res.status(401).json({ error: 'invalid_credentials' });
      enter(req, user, (err) => (err ? next(err) : res.json({ user: safeUser(user) })));
    } catch (err) {
      next(err);
    }
  });

  router.use('/social', createSocialRouter(db, {
    checkPassword, enter, limiter: authLimiter, human: human.guard, ...social,
    nameOk: (name) => typeof name === 'string' && USERNAME_RE.test(name),
    createUser: (username, linkTo) => createUser(username, unusableHash(), linkTo)
  }));

  router.post('/logout', (req, res, next) => {
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie('connect.sid');
      res.json({ loggedOut: true });
    });
  });

  router.get('/me', (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: 'not_authenticated' });
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.session.userId);
    if (!user) return res.status(401).json({ error: 'not_authenticated' });
    res.json({ user: safeUser(user) });
  });

  return router;
}

function requireAuth(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'not_authenticated' });
  next();
}

module.exports = { createAuthRouter, requireAuth };

// Entrar com o Google ou com o Discord (OAuth 2.0, código de autorização com PKCE).
// Só pedimos o número da conta lá (openid no Google, identify no Discord): nem e-mail, nem nome, nem foto. O Discord manda também o nome e
// a foto junto com o número; eles são descartados aqui, sem gravar. Os tokens também não são guardados.
// No prêmio do servidor do Discord (club), pedimos também para ver se a pessoa está nele (guilds.members.read). Os outros servidores não aparecem.
const crypto = require('crypto');
const express = require('express');
const rateLimit = require('express-rate-limit');

const WAIT_MS = 10 * 60 * 1000; // para voltar do Google ou do Discord, e depois para escolher o nome da conta
const FRESH_MS = 10 * 60 * 1000; // logo depois de entrar, mudar os vínculos não pede a senha de novo
const TIMEOUT_MS = 10 * 1000;
const SUBJECT_RE = /^[\w.-]{1,255}$/;

const CLUB = '1588581962640130182'; // o servidor do Palidle no Discord; é um número público, o do convite em frontend/src/idle/links.js
const CLUB_SCOPE = 'identify guilds.members.read';

const PROVIDERS = {
  google: {
    issuer: 'https://accounts.google.com', authorize: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token',
    scope: 'openid', extra: { prompt: 'select_account' }, id: 'GOOGLE_CLIENT_ID', secret: 'GOOGLE_CLIENT_SECRET',
    // O id_token vem direto do Google, por HTTPS, em resposta ao nosso pedido: aí o OpenID Connect dispensa conferir a assinatura (3.1.3.7).
    async subject({ id_token: token }, { clientId, nonce }) {
      const claims = JSON.parse(Buffer.from(String(token).split('.')[1] ?? '', 'base64url').toString());
      const ours = ['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss) && claims.aud === clientId && claims.nonce === nonce && claims.exp * 1000 > Date.now();
      return ours ? claims.sub : null;
    }
  },
  discord: {
    issuer: 'https://discord.com', authorize: 'https://discord.com/oauth2/authorize', token: 'https://discord.com/api/oauth2/token',
    scope: 'identify', extra: {}, id: 'DISCORD_CLIENT_ID', secret: 'DISCORD_CLIENT_SECRET',
    async subject({ access_token: token }, { ask }) {
      return (await ask('https://discord.com/api/v10/users/@me', { headers: { Authorization: `Bearer ${token}` } })).id;
    }
  }
};

const random = () => crypto.randomBytes(32).toString('base64url');
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Os endereços vêm do .env, nunca do pedido. Em produção, sem CLIENT_ORIGIN não dá para saber para onde voltar, e o login social fica desligado.
function settings(env) {
  const site = (env.CLIENT_ORIGIN || (env.COOKIE_SECURE === 'true' ? '' : 'http://localhost:5173')).replace(/\/$/, '');
  const local = /^http:\/\/localhost(:\d+)?$/.test(site);
  const api = local ? 'http://localhost:3001' : site; // em produção o Nginx atende os dois no mesmo endereço
  const ready = Object.keys(PROVIDERS).filter((name) => env[PROVIDERS[name].id] && env[PROVIDERS[name].secret]);
  if (ready.length > 0 && !site) console.error('[auth] login com Google/Discord desligado: falta CLIENT_ORIGIN no backend/.env');
  return { site, api, ready: site ? ready : [] };
}

// checkPassword(username, password) devolve a conta ou null; createUser(username, vincular) cria uma conta sem senha; enter(req, conta, depois, comSenha)
// abre uma sessão nova. nameOk diz se o nome serve. limiter é o mesmo das tentativas de senha, e human, o teste de humano.
// club.prize é o prêmio do servidor do Discord (backend/idle/discordPrize.js); sem ele, a janela do jogo só mostra o convite.
function createSocialRouter(db, { checkPassword, createUser, enter, nameOk, limiter, human = (_req, _res, next) => next(), club = {}, env = process.env, fetch = globalThis.fetch }) {
  db.exec(`
    -- Que conta do Google ou do Discord abre cada conta daqui. subject é o número dela lá.
    CREATE TABLE IF NOT EXISTS user_logins (
      provider TEXT NOT NULL,
      subject TEXT NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY (provider, subject),
      UNIQUE (provider, user_id)
    )
  `);
  const ownerOf = db.prepare('SELECT u.id, u.username FROM user_logins l JOIN users u ON u.id = l.user_id WHERE l.provider = ? AND l.subject = ? AND u.is_bot = 0');
  const link = db.prepare('INSERT INTO user_logins (provider, subject, user_id) VALUES (?, ?, ?)');
  const linksOf = db.prepare('SELECT provider FROM user_logins WHERE user_id = ?').pluck();
  const unlink = db.prepare('DELETE FROM user_logins WHERE provider = ? AND user_id = ?');
  const byId = db.prepare('SELECT id, username FROM users WHERE id = ? AND is_bot = 0');
  // Tira o vínculo da conta que ele abria e põe na de quem pediu. As duas coisas ou nenhuma.
  const move = db.transaction(({ provider, subject, from }, userId) => {
    if (ownerOf.get(provider, subject)?.id !== from) return false; // mudou enquanto a pessoa decidia
    unlink.run(provider, from);
    link.run(provider, subject, userId);
    return true;
  });
  const { site, api, ready } = settings(env);
  const backTo = (name) => `${api}/api/auth/social/${name}/callback`;

  async function ask(url, options) {
    const res = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: 'application/json', 'User-Agent': 'Palidle', ...options.headers } });
    if (!res.ok) throw Object.assign(new Error(`${new URL(url).host} respondeu ${res.status}`), { status: res.status });
    return res.json();
  }

  const router = express.Router();
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  const waiting = (req) => (req.session.socialNew?.until > Date.now() ? req.session.socialNew : null);

  // O que a tela de login mostra: os botões ligados e se falta escolher o nome da conta.
  router.get('/', (req, res) => res.json({ providers: ready, waiting: waiting(req)?.provider ?? null }));

  const trips = rateLimit({
    windowMs: 15 * 60 * 1000, max: 40, standardHeaders: true, legacyHeaders: false,
    handler: (req, res) => res.redirect(`${site}/idle?entrar=muitas`)
  });
  router.param('provider', (req, res, next, name) => (ready.includes(name) ? next() : res.status(404).json({ error: 'not_found' })));

  // Quem ainda não entrou não precisa de uma sessão longa guardada só por ter clicado no botão.
  const brief = (req) => {
    if (!req.session.userId && !req.session.idleAdmin) req.session.cookie.maxAge = WAIT_MS;
  };

  // A pessoa está no servidor? O Discord responde 404 quando não está. O que mais vier (apelido, cargos) é descartado.
  const inClub = (token) => ask(`https://discord.com/api/v10/users/@me/guilds/${CLUB}/member`, { headers: { Authorization: `Bearer ${token}` } }).then(
    () => true,
    (err) => { if (err.status === 404) return false; throw err; }
  );

  // Guarda a ida na sessão e devolve o endereço do Google ou do Discord. linkTo: a conta que vai ganhar o vínculo; sem ela, é para entrar.
  // prize: a ida também confere se a pessoa está no servidor do Discord.
  function depart(req, name, linkTo, prize = false) {
    const provider = PROVIDERS[name];
    const trip = { provider: name, state: random(), verifier: random(), nonce: random(), until: Date.now() + WAIT_MS, linkTo, prize };
    req.session.social = trip;
    delete req.session.socialNew;
    delete req.session.socialMove;
    brief(req);
    const query = new URLSearchParams({
      response_type: 'code', client_id: env[provider.id], redirect_uri: backTo(name), scope: prize ? CLUB_SCOPE : provider.scope, state: trip.state,
      code_challenge: crypto.createHash('sha256').update(trip.verifier).digest('base64url'), code_challenge_method: 'S256',
      ...(name === 'google' && { nonce: trip.nonce }), ...provider.extra
    });
    return `${provider.authorize}?${query}`;
  }

  router.get('/:provider/start', trips, (req, res) => res.redirect(depart(req, req.params.provider)));

  router.get('/:provider/callback', trips, async (req, res) => {
    const { provider: name } = req.params;
    const provider = PROVIDERS[name];
    const trip = req.session.social;
    delete req.session.social; // vale uma vez só
    const linkTo = trip?.linkTo;
    const end = (result) => res.redirect(trip?.prize ? `${site}/idle/app?discord=${result}` : linkTo ? `${site}/idle/app?contas=${result}` : `${site}/idle?entrar=${result}`);
    // Sem o state desta sessão, o pedido não começou aqui: pode ser alguém tentando pôr a pessoa na conta dele.
    if (!trip || trip.provider !== name || trip.until < Date.now() || !same(req.query.state, trip.state)) return end('erro');
    if (linkTo && linkTo !== req.session.userId) return end('erro'); // saiu ou trocou de conta no meio do caminho
    if (req.query.iss !== undefined && req.query.iss !== provider.issuer) return end('erro');
    if (req.query.error === 'access_denied') return end('cancelado');
    if (typeof req.query.code !== 'string') return end('erro');
    try {
      const clientId = env[provider.id];
      const tokens = await ask(provider.token, {
        method: 'POST',
        body: new URLSearchParams({ grant_type: 'authorization_code', code: req.query.code, redirect_uri: backTo(name), client_id: clientId, client_secret: env[provider.secret], code_verifier: trip.verifier })
      });
      const subject = await provider.subject(tokens, { clientId, nonce: trip.nonce, ask });
      if (typeof subject !== 'string' || !SUBJECT_RE.test(subject)) throw new Error('resposta sem o número da conta');
      const user = ownerOf.get(name, subject);
      const linked = async () => {
        if (!trip.prize) return end('ok');
        return end(await inClub(tokens.access_token) ? club.prize.give(linkTo, subject) : 'fora');
      };
      if (linkTo) {
        if (user?.id === linkTo) return await linked();
        if (linksOf.all(linkTo).includes(name)) return end(trip.prize ? 'outra' : 'tem');
        if (user) {
          req.session.socialMove = { provider: name, subject, from: user.id, username: user.username, to: linkTo, until: Date.now() + WAIT_MS };
          return res.redirect(`${site}/idle/app?contas=usada`); // quem decide é a pessoa, em Configurações
        }
        link.run(name, subject, linkTo);
        return await linked();
      }
      if (user) return enter(req, user, (err) => (err ? end('erro') : res.redirect(`${site}/idle/app`)), false);
      // Primeira vez: a pessoa escolhe o nome da conta, ou liga a uma que já tem.
      req.session.regenerate((err) => {
        if (err) return end('erro');
        req.session.socialNew = { provider: name, subject, until: Date.now() + WAIT_MS };
        brief(req);
        end('novo');
      });
    } catch (err) {
      console.error(`[auth] login com ${name} falhou:`, err.message);
      end('erro');
    }
  });

  const finish = (req, res, next, user, byPassword) => enter(req, user, (err) => (err ? next(err) : res.json({ user: { id: user.id, username: user.username } })), byPassword);
  const needWaiting = (req, res, next) => {
    req.waiting = waiting(req);
    if (!req.waiting) return res.status(409).json({ error: 'social_expired' });
    next();
  };
  const taken = (err, column) => String(err.message).includes(column);

  // Conta nova, sem senha: só se entra nela pelo Google ou pelo Discord.
  router.post('/new', limiter, needWaiting, human, (req, res, next) => {
    const username = req.body?.username;
    if (!nameOk(username)) return res.status(400).json({ error: 'invalid_username' });
    const { provider, subject } = req.waiting;
    let user;
    try {
      user = createUser(username, (id) => link.run(provider, subject, id));
    } catch (err) {
      if (taken(err, 'users.username')) return res.status(409).json({ error: 'username_taken' });
      if (taken(err, 'user_logins.')) return res.status(409).json({ error: 'social_expired' });
      return next(err);
    }
    finish(req, res, next, user, false);
  });

  // Ligar a uma conta que a pessoa já tem. A senha dela prova que é a dona.
  router.post('/link', limiter, needWaiting, human, async (req, res, next) => {
    try {
      const { username, password } = req.body ?? {};
      const user = await checkPassword(username, password);
      if (!user) return res.status(401).json({ error: 'invalid_credentials' });
      try {
        link.run(req.waiting.provider, req.waiting.subject, user.id);
      } catch (err) {
        if (taken(err, 'user_logins.')) return res.status(409).json({ error: 'social_linked' });
        throw err;
      }
      finish(req, res, next, user, true);
    } catch (err) {
      next(err);
    }
  });

  // Daqui para baixo, os vínculos de quem já está dentro da conta (Configurações, aba Contas).
  const mine = (req, res, next) => {
    req.owner = req.session.userId ? byId.get(req.session.userId) : null;
    if (!req.owner) return res.status(401).json({ error: 'not_authenticated' });
    next();
  };
  const isFresh = (req) => req.session.entered?.at > Date.now() - FRESH_MS;
  const moving = (req) => (req.session.socialMove?.until > Date.now() && req.session.socialMove.to === req.owner.id ? req.session.socialMove : null);
  const state = (req) => {
    const linked = linksOf.all(req.owner.id);
    const wanted = moving(req);
    return {
      username: req.owner.username, fresh: isFresh(req), move: wanted && { provider: wanted.provider, username: wanted.username },
      providers: Object.keys(PROVIDERS).map((id) => ({ id, ready: ready.includes(id), linked: linked.includes(id) }))
    };
  };

  // Quem acha um navegador aberto não pode pôr o próprio Google na conta de outra pessoa: pede a senha, ou ter acabado de entrar.
  // Conta criada pelo Google ou pelo Discord não tem senha; para ela, o caminho é sair e entrar de novo.
  const prove = async (req, res, next) => {
    try {
      const password = req.body?.password;
      if (password) {
        if (!(await checkPassword(req.owner.username, password))) return res.status(401).json({ error: 'invalid_credentials' });
        req.hasPassword = true;
      } else if (!isFresh(req)) return res.status(403).json({ error: 'confirm_login' });
      else req.hasPassword = req.session.entered.byPassword;
      next();
    } catch (err) {
      next(err);
    }
  };

  router.get('/mine', mine, (req, res) => res.json(state(req)));

  // O prêmio do servidor do Discord. Quem já vinculou só vai conferir, e não muda nada na conta: não precisa da senha.
  const hasPrize = () => Boolean(club.prize) && ready.includes('discord');
  const hasDiscord = (req) => linksOf.all(req.owner.id).includes('discord');
  router.get('/club', mine, (req, res) => res.json({ ready: hasPrize(), linked: hasDiscord(req), fresh: isFresh(req), claimed: hasPrize() && club.prize.claimed(req.owner.id) }));
  const unless = (test, step) => (req, res, next) => (test(req) ? next() : step(req, res, next));
  router.post('/club', mine, (_req, res, next) => (hasPrize() ? next() : res.status(404).json({ error: 'not_found' })),
    unless(hasDiscord, limiter), unless(hasDiscord, prove), // conferir de novo não gasta as tentativas de senha; a volta tem o limite dela (trips)
    (req, res) => res.json({ url: depart(req, 'discord', req.owner.id, true) }));

  router.post('/:provider/connect', limiter, mine, prove, (req, res) => {
    const { provider } = req.params;
    if (linksOf.all(req.owner.id).includes(provider)) return res.status(409).json({ error: 'social_linked' });
    res.json({ url: depart(req, provider, req.owner.id) });
  });

  router.post('/:provider/disconnect', limiter, mine, prove, (req, res) => {
    const { provider } = req.params;
    // Sem senha e sem outro vínculo que funcione, ninguém mais entraria nesta conta.
    if (!req.hasPassword && !linksOf.all(req.owner.id).some((other) => other !== provider && ready.includes(other))) return res.status(409).json({ error: 'last_login' });
    unlink.run(provider, req.owner.id);
    res.json(state(req));
  });

  // Aquela conta do Google ou do Discord já abria outra conta daqui. As duas são da pessoa: provou esta em connect, e a outra na volta de lá.
  router.post('/move', limiter, mine, (req, res, next) => {
    const wanted = moving(req);
    delete req.session.socialMove;
    if (!wanted) return res.status(409).json({ error: 'social_expired' });
    if (req.body?.accept !== true) return res.json(state(req));
    try {
      if (!move(wanted, req.owner.id)) return res.status(409).json({ error: 'social_expired' });
    } catch (err) {
      return taken(err, 'user_logins.') ? res.status(409).json({ error: 'social_linked' }) : next(err);
    }
    res.json(state(req));
  });

  return router;
}

module.exports = { createSocialRouter };

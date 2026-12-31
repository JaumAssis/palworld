// O teste de "há uma pessoa aqui" (Cloudflare Turnstile). Só liga com as duas chaves no .env; sem elas, tudo segue como antes.
// Para a Cloudflare vai só o código que o próprio teste deu ao navegador. Não mandamos IP, conta nem nome.
const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TIMEOUT_MS = 8 * 1000;
const TOKEN_MAX = 2048;

// fetch e env são trocados nos testes.
function createHuman({ env = process.env, fetch = globalThis.fetch } = {}) {
  const siteKey = env.TURNSTILE_SITE_KEY || null;
  const secret = env.TURNSTILE_SECRET_KEY || null;
  const on = Boolean(siteKey && secret);
  if (!on && (siteKey || secret)) console.error('[auth] teste de humano desligado: falta uma das duas chaves TURNSTILE no backend/.env');

  // 'yes', 'no' ou 'down' (a Cloudflare não respondeu, ou a nossa chave está errada).
  async function check(token) {
    if (!on) return 'yes';
    if (typeof token !== 'string' || !token || token.length > TOKEN_MAX) return 'no';
    try {
      const res = await fetch(VERIFY, { method: 'POST', body: new URLSearchParams({ secret, response: token }), redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS) });
      const { success, 'error-codes': codes = [] } = await res.json();
      if (success === true) return 'yes';
      if (codes.some((code) => code.includes('secret') || code === 'internal-error')) throw new Error(codes.join(', '));
      return 'no';
    } catch (err) {
      console.error('[auth] teste de humano sem resposta:', err.message);
      return 'down';
    }
  }

  // Antes de entrar ou criar conta. Se a Cloudflare cair, a pessoa entra assim mesmo: o limite de tentativas continua valendo.
  async function guard(req, res, next) {
    try {
      if ((await check(req.body?.human)) === 'no') return res.status(403).json({ error: 'human_failed' });
      next();
    } catch (err) {
      next(err);
    }
  }

  return { on, siteKey: on ? siteKey : null, check, guard };
}

module.exports = { createHuman };

// Proteções que valem para o site inteiro (TCG, /learning e /idle). O que é de cada rota fica nela.
const rateLimit = require('express-rate-limit');

const SAFE = ['GET', 'HEAD', 'OPTIONS'];

// Devolve uma função que diz se o pedido veio do próprio site. O navegador conta de onde ele vem em Sec-Fetch-Site; os mais antigos só
// mandam Origin. Sem nenhum dos dois não é um navegador, e aí não há cookie de outra pessoa para abusar.
// No socket.io a conexão é um GET, mas também age em nome da pessoa: por isso é conferida igual (upgrade).
function createOriginCheck(clientOrigin) {
  const allowed = clientOrigin.replace(/\/$/, '');
  return (req) => {
    const connecting = !req.app; // pedido cru do Node, vindo do socket.io
    if (!connecting && SAFE.includes(req.method)) return true;
    const { origin, host, 'sec-fetch-site': site } = req.headers;
    if (origin === allowed) return true;
    if (site) return site !== 'cross-site';
    if (!origin) return true;
    const from = URL.canParse(origin) ? new URL(origin) : null;
    return from !== null && (from.host === host || from.host === req.headers['x-forwarded-host'] || from.hostname === host?.split(':')[0]);
  };
}

// Folgado: o jogo aberto faz um pedido por segundo, e várias pessoas podem dividir o mesmo endereço.
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, max: 1500, standardHeaders: false, legacyHeaders: false,
  message: { error: 'too_many_requests' }
});

// Mensagens demais em pouco tempo pela mesma conexão são ignoradas; insistindo, ela cai.
const EVENTS = 300;
const EVENTS_MS = 10 * 1000;
function limitSocket(socket) {
  let count = 0;
  let until = 0;
  socket.use((_event, next) => {
    const now = Date.now();
    if (now > until) {
      until = now + EVENTS_MS;
      count = 0;
    }
    count += 1;
    if (count <= EVENTS) next();
    else if (count > EVENTS * 5) socket.disconnect(true);
  });
}

// O erro completo fica no registro do servidor; quem pediu recebe só um código, sem caminhos nem detalhes do programa.
function handleErrors(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(`[erro] ${req.method} ${req.baseUrl}${req.path}:`, err);
  res.status(status).json({ error: status === 500 ? 'server_error' : status === 413 ? 'too_large' : 'invalid_request' });
}

module.exports = { createOriginCheck, apiLimiter, limitSocket, handleErrors };

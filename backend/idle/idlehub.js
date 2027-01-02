// Prêmio por voto do IdleHub (https://idlehub.io/desenvolvedores): a cada voto no Palidle, o IdleHub avisa aqui, com uma assinatura, e a
// cada VOTES_NEEDED votos a pessoa ganha 1 presente. O limite de 1 voto premiado por nickname a cada 24 h é dele. Passo a passo em deploy/voto-idlehub.md.
//
// A chave (IDLEHUB_CHAVE) assina os avisos: quem a tiver consegue criar prêmios. Ela fica só no .env e nunca vai para o registro.
const express = require('express');
const crypto = require('crypto');
const { prepareSchema } = require('./schema');
const { cleanNick, nickKey } = require('./nicks');

const KEY_RE = /^ih_[0-9A-Za-z]{40}$/;
const EVENT_RE = /^[\w-]{1,100}$/;
const SIGN_RE = /^sha256=[0-9a-f]{64}$/;
const LATE = 300; // segundos de diferença aceitos entre o aviso e o relógio do servidor
const DAY = 24 * 60 * 60 * 1000;
const VOTES_NEEDED = 2; // votos para cada prêmio; não precisam ser em dias seguidos
const PRIZE = [{ kind: 'orb', amount: 1 }]; // Orbe de Dragão Valioso

// null sem chave, ou com uma que não serve: nada é conferido com ela.
const readKey = () => (KEY_RE.test(process.env.IDLEHUB_CHAVE ?? '') ? process.env.IDLEHUB_CHAVE : null);
const sign = (key, ...parts) => parts.reduce((hmac, part) => hmac.update(part), crypto.createHmac('sha256', key)).digest('hex');

function isGenuine(key, body, moment, signature) {
  if (!/^\d{1,12}$/.test(moment ?? '') || Math.abs(Date.now() / 1000 - Number(moment)) > LATE) return false;
  if (!SIGN_RE.test(signature ?? '')) return false;
  return crypto.timingSafeEqual(Buffer.from(signature.slice(7), 'hex'), Buffer.from(sign(key, `${moment}.`, body), 'hex'));
}

function readNotice(body) {
  try {
    const notice = JSON.parse(body.toString('utf8'));
    return notice !== null && typeof notice === 'object' ? notice : {};
  } catch {
    return {};
  }
}

// Quando o voto volta a dar prêmio, como o IdleHub disse. Sem uma data que faça sentido, 24 h.
function nextVote(raw) {
  const at = Date.parse(raw);
  const now = Date.now();
  return at > now && at < now + 7 * DAY ? at : now + DAY;
}

// Precisa vir antes de express.json() em server.js: a assinatura é sobre os bytes exatos que chegaram.
function createVoteRouter(db) {
  prepareSchema(db);
  const addVote = db.prepare('INSERT OR IGNORE INTO idle_votes (event, at) VALUES (?, ?)');
  const ownVote = db.prepare('UPDATE idle_votes SET player_id = ?, next_at = ?, waiting = 1 WHERE event = ?');
  const waitingOf = db.prepare('SELECT COUNT(*) FROM idle_votes WHERE player_id = ? AND waiting = 1').pluck();
  const useVotes = db.prepare('UPDATE idle_votes SET waiting = 0 WHERE player_id = ?');
  const playerOf = db.prepare('SELECT player_id FROM idle_nicks WHERE nick_key = ?').pluck();
  const addGift = db.prepare("INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, '', 'votePrize')");

  class Unknown extends Error {}
  // O voto e o prêmio entram juntos ou não entram. Com nickname desconhecido nada fica gravado: o mesmo aviso volta depois de corrigido.
  const pay = db.transaction((event, nick, nextAt) => {
    if (addVote.run(event, Date.now()).changes === 0) return 409;
    const playerId = nick && playerOf.get(nickKey(nick));
    if (!playerId) throw new Unknown();
    ownVote.run(playerId, nextAt, event);
    if (waitingOf.get(playerId) >= VOTES_NEEDED) {
      useVotes.run(playerId);
      addGift.run(playerId, JSON.stringify(PRIZE));
    }
    return 200;
  });

  const router = express.Router();
  router.post('/', express.raw({ type: () => true, limit: '64kb', inflate: false }), (req, res) => {
    const key = readKey();
    if (!key) {
      console.error('[idlehub] aviso recusado: IDLEHUB_CHAVE não está no .env, ou não é "ih_" mais 40 letras e números.');
      return res.sendStatus(500);
    }
    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!isGenuine(key, body, req.get('X-IdleHub-Momento'), req.get('X-IdleHub-Assinatura'))) return res.sendStatus(401);
    const { tipo, desafio, teste, evento, jogador, proximoVotoEm } = readNotice(body);
    if (tipo === 'verificacao') return typeof desafio === 'string' ? res.json({ resposta: sign(key, `verificacao.${desafio}`) }) : res.sendStatus(400);
    if (teste === true || tipo === 'teste') return res.sendStatus(200);
    if (tipo !== 'voto' || typeof evento !== 'string' || !EVENT_RE.test(evento)) return res.sendStatus(400);
    try {
      return res.sendStatus(pay(evento, cleanNick(jogador), nextVote(proximoVotoEm)));
    } catch (err) {
      if (err instanceof Unknown) return res.sendStatus(404);
      throw err;
    }
  });
  return router;
}

// Para o botão de votar: quando o voto da pessoa volta a dar prêmio, ou 0 se já dá. null sem a chave: votar não daria nada, e o botão some.
function createVotes(db) {
  const nextOf = db.prepare('SELECT MAX(next_at) FROM idle_votes WHERE player_id = ?').pluck();
  const waitingOf = db.prepare('SELECT COUNT(*) FROM idle_votes WHERE player_id = ? AND waiting = 1').pluck();
  const votesOf = db.prepare('SELECT COUNT(*) FROM idle_votes WHERE player_id = ?').pluck();
  const prizesOf = db.prepare("SELECT COUNT(*) FROM idle_gifts WHERE player_id = ? AND source = 'votePrize'").pluck();
  return {
    // Para a janela do voto, só os da própria pessoa. Os registros duram 180 dias (schema.js), e a conta também.
    totalsOf: (playerId) => ({ votes: votesOf.get(playerId), orbs: prizesOf.get(playerId) * PRIZE[0].amount }),
    nextFor: (playerId) => (readKey() ? nextOf.get(playerId) ?? 0 : null),
    countFor: (playerId) => waitingOf.get(playerId) // votos já contados para o próximo prêmio
  };
}

module.exports = { createVoteRouter, createVotes };

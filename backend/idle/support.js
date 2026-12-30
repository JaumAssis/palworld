// Suporte do Palidle: a pessoa abre um pedido e o admin responde (admin.js). Guarda só o número da conta, o assunto e o
// texto; pedido respondido é apagado depois de um tempo (schema.js), e a pessoa pode apagar o dela quando quiser.
const express = require('express');
const rateLimit = require('express-rate-limit');

const SUBJECTS = ['lost', 'bug', 'account', 'other'];
const TEXT_MIN = 10;
const TEXT_MAX = 1000;
const OPEN_MAX = 3; // esperando resposta, por conta
const KEPT = 20;

// Quebra de linha fica; os outros caracteres de controle, não.
// eslint-disable-next-line no-control-regex
const cleanText = (v) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim() : '');

function createSupportRouter(db) {
  const mine = db.prepare('SELECT id, subject, message, reply, created_at AS at, answered_at AS answeredAt FROM idle_tickets WHERE player_id = ? ORDER BY id DESC LIMIT ?');
  const countOpen = db.prepare('SELECT COUNT(*) FROM idle_tickets WHERE player_id = ? AND answered_at IS NULL').pluck();
  const add = db.prepare('INSERT INTO idle_tickets (player_id, subject, message) VALUES (?, ?, ?)');
  const remove = db.prepare('DELETE FROM idle_tickets WHERE id = ? AND player_id = ?');
  const markRead = db.prepare('UPDATE idle_tickets SET read = 1 WHERE player_id = ? AND answered_at IS NOT NULL AND read = 0');
  const countNew = db.prepare('SELECT COUNT(*) FROM idle_tickets WHERE player_id = ? AND answered_at IS NOT NULL AND read = 0').pluck();
  const listOf = (playerId) => ({ tickets: mine.all(playerId, KEPT) });

  const router = express.Router();
  router.get('/', (req, res) => {
    markRead.run(req.playerId);
    res.json(listOf(req.playerId));
  });
  const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false, skipFailedRequests: true, // só os aceitos contam
    keyGenerator: (req) => `ticket:${req.playerId}`,
    message: { error: 'too_many_requests' }
  });
  router.post('/', limiter, (req, res) => {
    const { subject, text } = req.body || {};
    const message = cleanText(text);
    if (!SUBJECTS.includes(subject) || message.length < TEXT_MIN || message.length > TEXT_MAX) return res.status(400).json({ error: 'invalid_ticket' });
    if (countOpen.get(req.playerId) >= OPEN_MAX) return res.status(409).json({ error: 'too_many_tickets' });
    add.run(req.playerId, subject, message);
    res.json(listOf(req.playerId));
  });
  // Só apaga pedido da própria conta.
  router.delete('/:ticket', (req, res) => {
    const id = /^\d{1,15}$/.test(req.params.ticket) ? Number(req.params.ticket) : 0;
    if (!remove.run(id, req.playerId).changes) return res.status(404).json({ error: 'ticket_not_found' });
    res.json(listOf(req.playerId));
  });
  return { router, answers: (playerId) => countNew.get(playerId) };
}

module.exports = { createSupportRouter, cleanText, TEXT_MAX };

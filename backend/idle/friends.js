// Amigos do Palidle. As pessoas só são citadas pelo nickname: o número da conta e o nome de usuário nunca saem daqui.
// Nível, personagem e quem está online só aparecem para quem foi aceito.
const express = require('express');
const rateLimit = require('express-rate-limit');
const { cleanNick, nickKey } = require('./nicks');

const MAX_FRIENDS = 100; // amigos mais convites enviados, por conta
const MAX_RECEIVED = 50; // convites esperando resposta

const fail = (status, code) => { throw Object.assign(new Error(code), { status, code }); };

function createFriendsRouter(db, isOnline) {
  const idOf = db.prepare('SELECT player_id FROM idle_nicks WHERE nick_key = ?').pluck();
  const link = db.prepare('SELECT * FROM idle_friends WHERE (from_id = @me AND to_id = @other) OR (from_id = @other AND to_id = @me)');
  const invite = db.prepare('INSERT INTO idle_friends (from_id, to_id) VALUES (?, ?)');
  const accept = db.prepare('UPDATE idle_friends SET accepted = 1 WHERE from_id = ? AND to_id = ?');
  const unlink = db.prepare('DELETE FROM idle_friends WHERE (from_id = @me AND to_id = @other) OR (from_id = @other AND to_id = @me)');
  const countMine = db.prepare('SELECT COUNT(*) FROM idle_friends WHERE from_id = @id OR (to_id = @id AND accepted = 1)').pluck();
  const countReceived = db.prepare('SELECT COUNT(*) FROM idle_friends WHERE to_id = ? AND accepted = 0').pluck();
  const friendsOf = db.prepare(`
    SELECT n.player_id AS id, n.nick, json_extract(s.data, '$.level') AS level, json_extract(s.data, '$.trainer') AS trainer, json_extract(s.data, '$.look') AS look
    FROM idle_friends f
    JOIN idle_nicks n ON n.player_id = CASE f.from_id WHEN @id THEN f.to_id ELSE f.from_id END
    LEFT JOIN idle_saves s ON s.player_id = n.player_id
    WHERE f.accepted = 1 AND (f.from_id = @id OR f.to_id = @id)
    ORDER BY n.nick_key
  `);
  const received = db.prepare('SELECT n.nick FROM idle_friends f JOIN idle_nicks n ON n.player_id = f.from_id WHERE f.to_id = ? AND f.accepted = 0 ORDER BY f.created_at').pluck();
  const sent = db.prepare('SELECT n.nick FROM idle_friends f JOIN idle_nicks n ON n.player_id = f.to_id WHERE f.from_id = ? AND f.accepted = 0 ORDER BY f.created_at').pluck();

  const listOf = (me) => ({
    friends: friendsOf.all({ id: me }).map(({ id, nick, level, trainer, look }) => ({ nick, level: level ?? 1, trainer, look: look ? JSON.parse(look) : null, online: isOnline(id) })),
    received: received.all(me),
    sent: sent.all(me)
  });

  function acceptFrom(me, other) {
    if (countMine.get({ id: me }) >= MAX_FRIENDS) fail(409, 'friends_full');
    accept.run(other, me);
  }

  const ACTIONS = {
    add(me, other) {
      if (me === other) fail(400, 'friend_self');
      const known = link.get({ me, other });
      if (known?.accepted) fail(409, 'friend_already');
      if (known) return known.from_id === me ? fail(409, 'friend_waiting') : acceptFrom(me, other); // os dois se convidaram
      if (countMine.get({ id: me }) >= MAX_FRIENDS) fail(409, 'friends_full');
      if (countReceived.get(other) >= MAX_RECEIVED) fail(409, 'friend_busy');
      invite.run(me, other);
    },
    // Só quem recebeu o convite aceita.
    accept(me, other) {
      const known = link.get({ me, other });
      if (!known || known.to_id !== me) fail(404, 'request_gone');
      if (!known.accepted) acceptFrom(me, other);
    },
    // Recusa, cancela o convite ou desfaz a amizade.
    remove: (me, other) => { unlink.run({ me, other }); }
  };

  const router = express.Router();
  router.get('/', (req, res) => res.json(listOf(req.playerId)));

  // Procurar nicknames em série não é o uso normal.
  const addLimiter = rateLimit({
    windowMs: 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false,
    keyGenerator: (req) => `friend:${req.playerId}`,
    skip: (req) => req.params.action !== 'add',
    message: { error: 'too_many_requests' }
  });
  router.post('/:action', addLimiter, (req, res) => {
    const action = Object.hasOwn(ACTIONS, req.params.action) && ACTIONS[req.params.action];
    if (!action) return res.status(404).json({ error: 'not_found' });
    const nick = cleanNick(req.body?.nick);
    if (!nick) return res.status(400).json({ error: 'invalid_nick' });
    const other = idOf.get(nickKey(nick));
    if (!other) return res.status(404).json({ error: 'friend_unknown' });
    try {
      db.transaction(action)(req.playerId, other);
    } catch (err) {
      if (!err.status) throw err;
      return res.status(err.status).json({ error: err.code });
    }
    res.json(listOf(req.playerId));
  });

  return { router, waiting: (playerId) => countReceived.get(playerId) };
}

module.exports = { createFriendsRouter };

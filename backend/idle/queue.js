// Fila do PvP do Palidle, sempre ranqueada: dois jogadores com o jogo aberto, ao mesmo tempo. Quando a fila acha um par, os dois veem os
// Pals um do outro e têm PREP_SECONDS para arrumar o tabuleiro e avisar que estão prontos. Quem não avisa perde pontos como em uma
// derrota, e o outro volta para a frente da fila: ninguém luta contra quem saiu de perto. O servidor roda a luta (duelRules.js) e dá os pontos.
//
// Os Pals são os do progresso gravado ao entrar na fila. Do oponente só saem o nickname, o nível, o personagem, os pontos e os Pals do
// tabuleiro. A fila e as partidas ficam na memória; no banco, só os pontos, a conta de vitórias e
// derrotas e as últimas partidas de cada pessoa.
const crypto = require('crypto');
const { dayNow } = require('./ranking');

const TICK_MS = 1000;
const NEAR = 150; // diferença de pontos aceita ao entrar na fila
const WIDER = 15; // e quanto ela cresce por segundo
const ANYONE_MS = 40 * 1000; // depois disso, qualquer oponente serve
const KEEP_DUELS = 10; // partidas guardadas de cada pessoa, para a lista da janela do PvP
const LIMIT = [40, 10 * 1000]; // pedidos em quanto tempo, por conta

const fail = (code) => { throw Object.assign(new Error(code), { code, known: true }); };
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const load = (name) => import(`../../frontend/src/idle/${name}.js`);

function createQueue(db, banOf) {
  let rules = null;
  Promise.all(['balance', 'duelRules', 'arenaRules'].map(load)).then((parts) => { rules = Object.assign({}, ...parts); }, (err) => console.error('[idle] fila do PvP desligada:', err.message));

  const saveOf = db.prepare('SELECT data FROM idle_saves WHERE player_id = ?').pluck();
  const nickOf = db.prepare('SELECT nick FROM idle_nicks WHERE player_id = ?').pluck();
  const ratingOf = db.prepare('SELECT rating FROM idle_arena WHERE player_id = ?').pluck();
  const setRating = db.prepare('UPDATE idle_arena SET rating = @rating, wins = wins + @won, losses = losses + @lost WHERE player_id = @id');
  const addDuel = db.prepare('INSERT INTO idle_duels (player_id, foe_id, won, change, at) VALUES (@id, @foe, @won, @change, @now)');
  const trimDuels = db.prepare(`DELETE FROM idle_duels WHERE player_id = @id AND id NOT IN (SELECT id FROM idle_duels WHERE player_id = @id ORDER BY id DESC LIMIT ${KEEP_DUELS})`);

  const here = new Map(); // conta -> conexão com o jogo aberto
  const queue = new Map(); // conta -> { id, save, nick, since }, na ordem de chegada
  const matchOf = new Map(); // conta -> partida em preparação
  const used = new Map(); // conta -> { count, until }
  let met = { day: 0, pairs: new Map() }; // quantas vezes cada par já se enfrentou hoje
  let timer = null;

  const send = (id, event, data) => here.get(id)?.emit(`duel:${event}`, data);
  const seconds = (ms) => Math.max(0, Math.ceil(ms / 1000));

  function limit(id) {
    const now = Date.now();
    const mine = used.get(id)?.until > now ? used.get(id) : used.set(id, { count: 0, until: now + LIMIT[1] }).get(id);
    mine.count += 1;
    if (mine.count > LIMIT[0]) fail('too_many_requests');
  }

  const cardOf = ({ species, level, kind }) => ({ species, level, ...(kind && { kind }) });
  const palsOf = (save) => rules.boardOf(save).map(([, pal]) => pal);

  // A partida como um dos lados a vê. As casas do oponente ficam escondidas até a luta.
  function view(match, id) {
    const side = match.players.findIndex((one) => one.id === id);
    const [me, foe] = [match.players[side], match.players[1 - side]];
    return {
      id: match.id, left: seconds(match.until - Date.now()), ready: me.ready,
      arena: Object.fromEntries(rules.boardOf(me.save).map(([cell, pal]) => [cell, pal.id])),
      pals: palsOf(me.save).map((pal) => ({ id: pal.id, ...cardOf(pal) })),
      foe: {
        nick: foe.nick, level: foe.save.level ?? 1, trainer: foe.save.trainer ?? null, look: foe.save.look ?? null, worn: foe.save.worn ?? null,
        rating: ratingOf.get(foe.id) ?? 0, power: rules.totalPower(foe.save, palsOf(foe.save)), pals: palsOf(foe.save).map(cardOf), ready: foe.ready
      }
    };
  }

  const tellCount = () => { for (const id of queue.keys()) send(id, 'count', { count: queue.size }); };

  // Anota a partida, muda os pontos de uma pessoa e devolve quanto mudou de verdade: ninguém fica abaixo de zero.
  const score = db.transaction((id, foe, points, won) => {
    const before = ratingOf.get(id) ?? 0;
    const rating = Math.max(0, before + points);
    setRating.run({ id, rating, won: won ? 1 : 0, lost: won ? 0 : 1 });
    addDuel.run({ id, foe, won: won ? 1 : 0, change: rating - before, now: Date.now() });
    trimDuels.run({ id });
    return { rating, change: rating - before };
  });

  // As partidas de hoje entre as duas pessoas, contando esta.
  function meet(a, b) {
    if (met.day !== dayNow()) met = { day: dayNow(), pairs: new Map() };
    const key = [a, b].sort((x, y) => x - y).join(' ');
    const times = (met.pairs.get(key) ?? 0) + 1;
    met.pairs.set(key, times);
    return times;
  }

  function endMatch(match) {
    clearTimeout(match.timer);
    for (const { id } of match.players) matchOf.delete(id);
  }

  function fight(match) {
    endMatch(match);
    const [a, b] = match.players;
    const setup = rules.arenaSetup(a.save, b.save, crypto.randomInt(2 ** 32));
    const winner = rules.runDuel(setup).winner;
    const ratings = [a, b].map(({ id }) => ratingOf.get(id) ?? 0);
    const counts = meet(a.id, b.id) <= rules.DUEL_REPEATS;
    const results = db.transaction(() => match.players.map(({ id }, side) => {
      const won = winner === side;
      const points = !counts ? 0 : won ? rules.winPoints(ratings[side], ratings[1 - side]) : -rules.lossPoints(ratings[side], ratings[1 - side]);
      return { won, ...score(id, match.players[1 - side].id, points, won) };
    }))();
    match.players.forEach(({ id }, side) => send(id, 'fight', { setup, side, counts, foe: match.players[1 - side].nick, ...results[side] }));
  }

  // O tempo de preparação acabou. Quem não ficou pronto perde; quem ficou volta para a fila com o tempo que já tinha esperado.
  function timeUp(match) {
    endMatch(match);
    for (const [side, one] of match.players.entries()) {
      if (one.ready) {
        if (here.has(one.id)) enqueue(one);
        send(one.id, 'off', { reason: 'duelFoeAway', queued: queue.has(one.id), count: queue.size });
      } else {
        const rating = ratingOf.get(one.id) ?? 0;
        send(one.id, 'off', { reason: 'duelYouAway', queued: false, count: 0, ...score(one.id, match.players[1 - side].id, -rules.lossPoints(rating, rating), false) });
      }
    }
  }

  function startMatch(a, b) {
    queue.delete(a.id);
    queue.delete(b.id);
    const time = rules.PREP_SECONDS * 1000;
    const match = { id: crypto.randomUUID(), until: Date.now() + time, players: [a, b].map((one) => ({ ...one, ready: false })) };
    match.timer = setTimeout(() => timeUp(match), time);
    match.timer.unref?.();
    for (const { id } of match.players) matchOf.set(id, match);
    for (const { id } of match.players) send(id, 'match', view(match, id));
  }

  // Quem espera há mais tempo escolhe primeiro, e fica com quem tem os pontos mais próximos.
  function pair() {
    const now = Date.now();
    const list = [...queue.values()].sort((a, b) => a.since - b.since).map((one) => ({ ...one, rating: ratingOf.get(one.id) ?? 0 }));
    const size = queue.size;
    for (const one of list) {
      if (!queue.has(one.id)) continue;
      const waited = now - one.since;
      const reach = waited >= ANYONE_MS ? Infinity : NEAR + (WIDER * waited) / 1000;
      const [best] = list
        .filter((other) => other.id !== one.id && queue.has(other.id) && Math.abs(other.rating - one.rating) <= reach)
        .sort((x, y) => Math.abs(x.rating - one.rating) - Math.abs(y.rating - one.rating) || x.since - y.since);
      if (best) startMatch(one, best);
    }
    if (queue.size !== size) tellCount();
    if (queue.size === 0) {
      clearInterval(timer);
      timer = null;
    }
  }

  function enqueue({ id, save, nick, since }) {
    queue.set(id, { id, save, nick, since });
    if (!timer) {
      timer = setInterval(pair, TICK_MS);
      timer.unref?.();
    }
    tellCount();
  }
  function dequeue(id) {
    if (queue.delete(id)) tellCount();
  }

  const HANDLERS = {
    // O jogo abriu ou voltou. Uma partida em preparação continua de onde estava.
    here(id, _data, socket) {
      if (here.get(id) !== socket) dequeue(id);
      here.set(id, socket);
      const match = matchOf.get(id);
      return { match: match ? view(match, id) : null };
    },
    join(id) {
      if (!rules) fail('offline');
      if (matchOf.has(id)) fail('duel_busy');
      const save = { arena: {}, caught: {}, team: [], box: [], ...JSON.parse(saveOf.get(id) ?? '{}') };
      const nick = nickOf.get(id);
      if (!nick || ratingOf.get(id) === undefined) fail('arena_not_ready');
      if (rules.boardOf(save).length === 0) fail('arena_empty');
      enqueue({ id, save, nick, since: Date.now() });
      return { count: queue.size };
    },
    leave(id) {
      dequeue(id);
      return {};
    },
    // arena: { casa: id do Pal }. Só vale se tiver os mesmos Pals com que a pessoa entrou na fila.
    ready(id, { arena }) {
      const match = matchOf.get(id) ?? fail('duel_gone');
      const me = match.players.find((one) => one.id === id);
      if (me.ready) return {};
      const ids = (save) => palsOf(save).map((pal) => pal.id).sort((a, b) => a - b).join();
      const moved = { ...me.save, arena: isObject(arena) ? arena : {} };
      if (ids(moved) === ids(me.save)) me.save = moved;
      me.ready = true;
      const foe = match.players.find((one) => one.id !== id);
      if (foe.ready) setImmediate(() => { if (matchOf.get(id) === match) fight(match); }); // a resposta deste pedido sai antes
      else send(foe.id, 'ready', { id: match.id });
      return {};
    }
  };

  // socket já é de uma conta conhecida (server.js).
  return function attach(socket, id) {
    for (const [name, handler] of Object.entries(HANDLERS)) {
      socket.on(`duel:${name}`, (payload, reply) => {
        const answer = typeof reply === 'function' ? reply : () => {};
        try {
          if (banOf(id)) {
            dequeue(id);
            fail('banned');
          }
          limit(id);
          if (name !== 'here' && here.get(id) !== socket) fail('duel_gone'); // outra aba assumiu
          answer(handler(id, isObject(payload) ? payload : {}, socket));
        } catch (err) {
          if (!err.known) console.error('[idle] fila do PvP:', err.message);
          answer({ error: err.known ? err.code : 'offline' });
        }
      });
    }
    socket.on('disconnect', () => {
      if (here.get(id) !== socket) return;
      here.delete(id);
      used.delete(id);
      dequeue(id); // sem conexão não há como avisar que achou alguém
    });
  };
}

module.exports = { createQueue };

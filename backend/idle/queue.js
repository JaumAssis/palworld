// Fila do PvP do Palidle, sempre ranqueada: dois jogadores com o jogo aberto, ao mesmo tempo. Quando a fila acha um par, a luta começa na
// hora: o servidor a roda inteira (duelRules.js), dá os pontos e manda aos dois, que a veem ou só recebem o resultado (duels.js).
//
// Os Pals são os do progresso gravado no momento da luta, então dá para mudar o time enquanto se espera. Ao oponente vão só o nickname e, na
// luta, os Pals do tabuleiro. A fila fica na memória; no banco, só os pontos, a conta de vitórias e derrotas e as últimas partidas de cada
// pessoa.
const crypto = require('crypto');
const { createFeats } = require('./feats');
const { createPvpCounts } = require('./pvpCounts');
const { dayNow } = require('./ranking');
const { dressed } = require('./palWorn');

const TICK_MS = 1000;
const NEAR = 150; // diferença de pontos aceita ao entrar na fila
const WIDER = 15; // e quanto ela cresce por segundo
const ANYONE_MS = 40 * 1000; // depois disso, qualquer oponente serve
const KEEP_DUELS = 10; // partidas guardadas de cada pessoa, para a lista da janela do PvP
const LIMIT = [40, 10 * 1000]; // pedidos em quanto tempo, por conta

const fail = (code) => { throw Object.assign(new Error(code), { code, known: true }); };
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const load = (name) => import(`../../frontend/src/idle/${name}.js`);

function createQueue(db, banOf, needsCheck = () => false) {
  const missions = createPvpCounts(db);
  const feats = createFeats(db);
  let rules = null;
  Promise.all(['balance', 'duelRules', 'arenaRules', 'sky', 'orbRules'].map(load)).then((parts) => { rules = Object.assign({}, ...parts); }, (err) => console.error('[idle] fila do PvP desligada:', err.message));

  const saveOf = db.prepare('SELECT data FROM idle_saves WHERE player_id = ?').pluck();
  const nickOf = db.prepare('SELECT nick FROM idle_nicks WHERE player_id = ?').pluck();
  const ratingOf = db.prepare('SELECT rating FROM idle_arena WHERE player_id = ?').pluck();
  const setRating = db.prepare('UPDATE idle_arena SET rating = @rating, wins = wins + @won, losses = losses + @lost WHERE player_id = @id');
  const addDuel = db.prepare('INSERT INTO idle_duels (player_id, foe_id, won, change, at) VALUES (@id, @foe, @won, @change, @now)');
  const trimDuels = db.prepare(`DELETE FROM idle_duels WHERE player_id = @id AND id NOT IN (SELECT id FROM idle_duels WHERE player_id = @id ORDER BY id DESC LIMIT ${KEEP_DUELS})`);

  const here = new Map(); // conta -> conexão com o jogo aberto
  const queue = new Map(); // conta -> { id, nick, since }, na ordem de chegada
  const used = new Map(); // conta -> { count, until }
  let met = { day: 0, pairs: new Map() }; // quantas vezes cada par já se enfrentou hoje
  let timer = null;

  const send = (id, event, data) => here.get(id)?.emit(`duel:${event}`, data);

  function limit(id) {
    const now = Date.now();
    const mine = used.get(id)?.until > now ? used.get(id) : used.set(id, { count: 0, until: now + LIMIT[1] }).get(id);
    mine.count += 1;
    if (mine.count > LIMIT[0]) fail('too_many_requests');
  }

  const readSave = (id) => ({ arena: {}, caught: {}, team: [], box: [], ...dressed(JSON.parse(saveOf.get(id) ?? '{}')) });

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

  // As partidas de hoje entre as duas pessoas.
  const pairOf = (a, b) => [a, b].sort((x, y) => x - y).join(' ');
  function metToday(a, b) {
    if (met.day !== dayNow()) met = { day: dayNow(), pairs: new Map() };
    return met.pairs.get(pairOf(a, b)) ?? 0;
  }

  // Tira os dois da fila e luta. Quem ficou sem ninguém no tabuleiro enquanto esperava sai, e o outro continua esperando.
  function fight(a, b) {
    const sides = [a, b].map((one) => ({ ...one, save: readSave(one.id) }));
    const missing = sides.filter(({ save }) => rules.boardOf(save).length === 0);
    if (missing.length > 0) {
      for (const { id } of missing) {
        queue.delete(id);
        send(id, 'off', { reason: 'arena_empty' });
      }
      return;
    }
    for (const { id } of sides) queue.delete(id);
    const setup = rules.arenaSetup(sides[0].save, sides[1].save, crypto.randomInt(2 ** 32), rules.skyOf(Date.now()));
    const end = rules.runDuel(setup);
    const { winner } = end;
    const ratings = sides.map(({ id }) => ratingOf.get(id) ?? 0);
    const times = metToday(a.id, b.id) + 1;
    met.pairs.set(pairOf(a.id, b.id), times);
    const counts = times <= rules.DUEL_REPEATS;
    const results = db.transaction(() => sides.map(({ id }, side) => {
      const won = winner === side;
      const points = !counts ? 0 : won ? rules.winPoints(ratings[side], ratings[1 - side]) : -rules.lossPoints(ratings[side], ratings[1 - side]);
      return { won, ...score(id, sides[1 - side].id, points, won) };
    }))();
    sides.forEach(({ id }, side) => missions.note(id, setup, side, end));
    if (counts && sides[winner]) feats.noteDuel(sides[winner].id, setup, winner); // só as que valem pontos, para dois amigos não ficarem se revezando
    sides.forEach(({ id }, side) => send(id, 'fight', { setup, side, counts, foe: sides[1 - side].nick, ...results[side] }));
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
      // Na fila automática, quem já lutou todas as que valem pontos com alguém espera outra pessoa: senão dois ficariam repetindo o dia todo.
      const [best] = list
        .filter((other) => other.id !== one.id && queue.has(other.id) && Math.abs(other.rating - one.rating) <= reach && !((one.auto || other.auto) && metToday(one.id, other.id) >= rules.DUEL_REPEATS))
        .sort((x, y) => Math.abs(x.rating - one.rating) - Math.abs(y.rating - one.rating) || x.since - y.since);
      if (best) fight(one, best);
    }
    if (queue.size !== size) tellCount();
    if (queue.size === 0) {
      clearInterval(timer);
      timer = null;
    }
  }

  function enqueue(one) {
    queue.set(one.id, one);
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
    // O jogo abriu ou voltou.
    here(id, _data, socket) {
      if (here.get(id) !== socket) dequeue(id);
      here.set(id, socket);
      return {};
    },
    // auto: a pessoa deixou a fila ligada e volta para ela sozinha. É do VIP.
    join(id, { auto }) {
      if (!rules) fail('offline');
      if (needsCheck(id)) fail('human_needed'); // suspects.js
      const nick = nickOf.get(id);
      if (!nick || ratingOf.get(id) === undefined) fail('arena_not_ready');
      const save = readSave(id);
      if (auto === true && !rules.isVip({ vip: save.vip ?? 0 }, Date.now())) fail('vip_needed');
      if (rules.boardOf(save).length === 0) fail('arena_empty');
      enqueue({ id, nick, auto: auto === true, since: queue.get(id)?.since ?? Date.now() });
      return { count: queue.size };
    },
    leave(id) {
      dequeue(id);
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

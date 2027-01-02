// Arena do Palidle, o evento da semana: a fila, a escolha dos Pals, o tabuleiro, a luta, o ranking e o prêmio. As regras estão em
// frontend/src/idle/colosseumRules.js. A semana vira no domingo, à 00:00 de Brasília.
//
// Tudo é decidido aqui: o sorteio, o tempo e a luta. O jogo só manda qual opção escolheu e onde pôs cada Pal, e só recebe as opções da vez.
// Do oponente vão o nickname e quantos já escolheu; os Pals dele, só quando a luta começa. Quem sai no meio perde a vez, e não a partida:
// o que faltar é sorteado, e o resultado vale.
//
// Filas e partidas ficam na memória. No banco: os pontos da semana, quem já se enfrentou (apagado em dias) e quem ganhou cada semana.
const crypto = require('crypto');
const express = require('express');
const { createFeats } = require('./feats');
const { createPvpCounts } = require('./pvpCounts');

const TICK_MS = 1000;
const WEEK_CHECK_MS = 30 * 1000;
const NEAR = 100; // diferença de pontos aceita ao entrar na fila
const WIDER = 10; // e quanto ela cresce por segundo
const ANYONE_MS = 20 * 1000; // depois disso, qualquer oponente serve
const GRACE_MS = 700; // para a última escolha não se perder no caminho
const SHOWN = 20; // no ranking
const LIMIT = [60, 10 * 1000]; // pedidos em quanto tempo, por conta

const fail = (code) => { throw Object.assign(new Error(code), { code, known: true }); };
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const load = (name) => import(`../../frontend/src/idle/${name}.js`);
const random = () => crypto.randomInt(2 ** 32) / 2 ** 32;

// needsCheck(id): a conta ainda precisa responder ao teste de humano (suspects.js).
function createColosseum(db, banOf, needsCheck = () => false) {
  const missions = createPvpCounts(db);
  const feats = createFeats(db);
  let rules = null;
  const ready = Promise.all([...['duelRules', 'missionRules', 'colosseumRules', 'sky'].map(load), feats.ready]).then((parts) => {
    rules = Object.assign({}, ...parts);
    settle();
    setInterval(settle, WEEK_CHECK_MS).unref?.();
  });
  ready.catch((err) => console.error('[idle] Arena desligada:', err.message));

  const nickOf = db.prepare('SELECT nick FROM idle_nicks WHERE player_id = ?').pluck();
  const playing = db.prepare("SELECT 1 FROM idle_saves WHERE player_id = ? AND json_extract(data, '$.active') IS NOT NULL").pluck();
  const rowOf = db.prepare('SELECT * FROM idle_colosseum WHERE week = ? AND player_id = ?');
  const setRow = db.prepare(`INSERT INTO idle_colosseum (week, player_id, points, wins, losses, at) VALUES (@week, @id, @points, @won, @lost, @now)
    ON CONFLICT(week, player_id) DO UPDATE SET points = @points, wins = wins + @won, losses = losses + @lost, at = CASE WHEN @counts THEN @now ELSE at END`);
  // Com os mesmos pontos, fica na frente quem chegou lá antes. As vitórias não desempatam: elas contam também sem valer pontos.
  const ranking = db.prepare(`SELECT c.player_id AS id, n.nick, c.points, c.wins, c.losses FROM idle_colosseum c JOIN idle_nicks n ON n.player_id = c.player_id
    WHERE c.week = ? AND NOT EXISTS (SELECT 1 FROM idle_bans b WHERE b.player_id = c.player_id) ORDER BY c.points DESC, c.at, c.player_id`);
  const addFight = db.prepare('INSERT INTO idle_colosseum_fights (a_id, b_id, day) VALUES (?, ?, ?)');
  const fightsToday = db.prepare('SELECT COUNT(*) FROM idle_colosseum_fights WHERE a_id = ? AND b_id = ? AND day = ?').pluck();
  const oldWeeks = db.prepare('SELECT DISTINCT week FROM idle_colosseum WHERE week < ? ORDER BY week').pluck();
  const addWinner = db.prepare('INSERT OR IGNORE INTO idle_colosseum_winners (week, player_id, points) VALUES (?, ?, ?)');
  const winnerOf = db.prepare('SELECT n.nick, w.points FROM idle_colosseum_winners w JOIN idle_nicks n ON n.player_id = w.player_id WHERE w.week = ? AND NOT EXISTS (SELECT 1 FROM idle_bans b WHERE b.player_id = w.player_id)');
  const addGift = db.prepare("INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, ?, 'colosseumPrize')");
  const clearWeek = db.prepare('DELETE FROM idle_colosseum WHERE week = ?');
  const clearFights = db.prepare('DELETE FROM idle_colosseum_fights WHERE day < ?');
  const clearWinners = db.prepare('DELETE FROM idle_colosseum_winners WHERE week < ?');

  const today = () => rules.dayOf(Date.now());
  const weekNow = () => rules.eventWeekOf(today());

  // ---- A virada: cada semana que já acabou dá o prêmio uma vez e é apagada. Vale também para o tempo em que o servidor esteve desligado.
  const closeWeeks = db.transaction(() => {
    const week = weekNow();
    for (const over of oldWeeks.all(week)) {
      const [best] = ranking.all(over);
      if (best?.points > 0 && addWinner.run(over, best.id, best.points).changes > 0) {
        addGift.run(best.id, JSON.stringify(rules.PRIZE), String(best.points));
        feats.add(best.id, 'champion'); // a skin vem depois de algumas
      }
      clearWeek.run(over);
    }
    clearFights.run(today());
    clearWinners.run(week - rules.CHAMPION_WEEKS);
  });
  function settle() {
    try {
      closeWeeks();
    } catch (err) {
      console.error('[idle] virada da Arena:', err.message);
    }
  }

  function stateOf(me) {
    settle();
    const rows = ranking.all(weekNow());
    const at = rows.findIndex(({ id }) => id === me);
    const mine = rows[at];
    return {
      left: rules.eventLeft(Date.now()), // minutos
      points: mine?.points ?? 0, wins: mine?.wins ?? 0, losses: mine?.losses ?? 0, place: mine ? at + 1 : null,
      ranking: rows.slice(0, SHOWN).map(({ nick, points, wins, losses }) => ({ nick, points, wins, losses })),
      champion: winnerOf.get(weekNow() - 1) ?? null
    };
  }

  // ---- Quem está aqui
  const here = new Map(); // conta -> conexão com o jogo aberto
  const queue = new Map(); // conta -> { id, nick, since }
  const matches = new Map(); // conta -> { match, side }
  const used = new Map(); // conta -> { count, until }
  let timer = null;

  const send = (id, event, data) => here.get(id)?.emit(`draft:${event}`, data);
  const tellCount = () => { for (const id of queue.keys()) send(id, 'count', { count: queue.size }); };

  function limit(id) {
    const now = Date.now();
    const mine = used.get(id)?.until > now ? used.get(id) : used.set(id, { count: 0, until: now + LIMIT[1] }).get(id);
    mine.count += 1;
    if (mine.count > LIMIT[0]) fail('too_many_requests');
  }

  // ---- A partida: { offers, phase, until, timer, sides: [{ id, nick, picks, cells, ready }] }
  function viewOf(match, side) {
    const mine = match.sides[side];
    const foe = match.sides[1 - side];
    return {
      phase: match.phase, left: Math.max(0, match.until - Date.now()), foe: foe.nick, foePicks: foe.picks.length, foeReady: foe.ready, counts: match.counts,
      picks: mine.picks, cells: mine.cells, ready: mine.ready,
      offer: match.phase === 'pick' ? match.offers[mine.picks.length] ?? null : null
    };
  }
  const tell = (match) => match.sides.forEach(({ id }, side) => send(id, 'match', viewOf(match, side)));

  function enter(match, phase, seconds, next) {
    clearTimeout(match.timer);
    match.phase = phase;
    match.until = Date.now() + seconds * 1000;
    match.timer = setTimeout(() => {
      try {
        next(match);
      } catch (err) {
        console.error('[idle] partida da Arena:', err.message);
        close(match);
        match.sides.forEach(({ id }) => send(id, 'gone', {}));
      }
    }, seconds * 1000 + GRACE_MS);
    match.timer.unref?.();
    tell(match);
  }

  function close(match) {
    clearTimeout(match.timer);
    for (const { id } of match.sides) matches.delete(id);
  }

  function start(a, b) {
    const match = { counts: worth(a.id, b.id), offers: rules.drawOffers(random), sides: [a, b].map(({ id, nick }) => ({ id, nick, picks: [], cells: rules.FIRST_CELLS, ready: false })) };
    match.sides.forEach(({ id }, side) => {
      queue.delete(id);
      matches.set(id, { match, side });
    });
    enter(match, 'pick', rules.PICK_TIME, arrange);
  }

  function arrange(match) {
    for (const { picks } of match.sides) while (picks.length < rules.PICKS) picks.push(match.offers[picks.length][crypto.randomInt(rules.OFFER)]);
    enter(match, 'place', rules.PLACE_TIME, fight);
  }

  // A partida vale pontos? Só as primeiras do dia entre as mesmas duas pessoas; vitória e derrota entram no placar sempre.
  const worth = (a, b) => fightsToday.get(Math.min(a, b), Math.max(a, b), today()) < rules.DRAFT_REPEATS;

  const score = db.transaction((sides, winner) => {
    const week = weekNow();
    const now = Date.now();
    const pair = sides.map(({ id }) => id).sort((x, y) => x - y);
    const counts = worth(...pair);
    addFight.run(...pair, today());
    const before = sides.map(({ id }) => rowOf.get(week, id)?.points ?? 0);
    return sides.map(({ id }, side) => {
      const won = winner === side;
      const gain = !counts ? 0 : won ? rules.draftWin(before[side], before[1 - side]) : -rules.draftLoss(before[side], before[1 - side]);
      const points = Math.max(0, before[side] + gain); // ninguém fica abaixo de zero
      // Conta suspensa no meio da partida não pontua.
      if (!banOf(id)) setRow.run({ week, id, points, won: won ? 1 : 0, lost: won ? 0 : 1, counts: counts ? 1 : 0, now });
      return { won, points, change: points - before[side], counts };
    });
  });

  function fight(match) {
    close(match);
    settle(); // se a semana virou durante a partida, os pontos já são da nova
    const { sides } = match;
    const setup = rules.draftSetup(sides[0], sides[1], crypto.randomInt(2 ** 32), rules.skyOf(Date.now()));
    const end = rules.runDuel(setup);
    const results = score(sides, end.winner);
    sides.forEach(({ id }, side) => missions.note(id, setup, side, end));
    sides.forEach(({ id }, side) => send(id, 'fight', { setup, side, foe: sides[1 - side].nick, ...results[side] }));
  }

  // Quem espera há mais tempo escolhe primeiro, e fica com quem tem os pontos mais próximos.
  function pair() {
    const now = Date.now();
    const week = weekNow();
    const list = [...queue.values()].sort((a, b) => a.since - b.since).map((one) => ({ ...one, points: rowOf.get(week, one.id)?.points ?? 0 }));
    const size = queue.size;
    for (const one of list) {
      if (!queue.has(one.id)) continue;
      const waited = now - one.since;
      const reach = waited >= ANYONE_MS ? Infinity : NEAR + (WIDER * waited) / 1000;
      const [best] = list
        .filter((other) => other.id !== one.id && queue.has(other.id) && Math.abs(other.points - one.points) <= reach)
        .sort((x, y) => Math.abs(x.points - one.points) - Math.abs(y.points - one.points) || x.since - y.since);
      if (best) start(one, best);
    }
    if (queue.size !== size) tellCount();
    if (queue.size === 0) {
      clearInterval(timer);
      timer = null;
    }
  }
  const safePair = () => {
    try {
      pair();
    } catch (err) {
      console.error('[idle] fila da Arena:', err.message);
    }
  };

  function dequeue(id) {
    if (queue.delete(id)) tellCount();
  }

  const matchOf = (id, phase) => {
    const found = matches.get(id);
    return found?.match.phase === phase ? { ...found, mine: found.match.sides[found.side] } : null;
  };

  // Pedido atrasado, ou sem sentido, não muda nada: a resposta leva como a partida está.
  const now = (id) => ({ match: matches.has(id) ? viewOf(matches.get(id).match, matches.get(id).side) : null });

  const HANDLERS = {
    // O jogo abriu ou voltou: se há uma partida em andamento, ela continua.
    here(id, _data, socket) {
      if (here.get(id) !== socket) dequeue(id);
      here.set(id, socket);
      return now(id);
    },
    join(id) {
      if (!rules) fail('offline');
      if (matches.has(id)) return now(id);
      if (needsCheck(id)) fail('human_needed');
      const nick = nickOf.get(id);
      if (!nick || !playing.get(id)) fail('arena_not_ready');
      if (!queue.has(id)) queue.set(id, { id, nick, since: Date.now() });
      if (!timer) {
        timer = setInterval(safePair, TICK_MS);
        timer.unref?.();
      }
      tellCount();
      return { count: queue.size };
    },
    leave(id) {
      dequeue(id);
      return {};
    },
    // round: em qual escolha a pessoa estava, para um clique repetido não valer para a seguinte.
    pick(id, { round, n }) {
      const at = matchOf(id, 'pick');
      if (at && at.mine.picks.length === round && Number.isInteger(n) && n >= 0 && n < rules.OFFER && round < rules.PICKS) {
        at.mine.picks.push(at.match.offers[round][n]);
        if (at.match.sides.every(({ picks }) => picks.length === rules.PICKS)) arrange(at.match);
        else tell(at.match);
      }
      return now(id);
    },
    place(id, { cells }) {
      const at = matchOf(id, 'place');
      if (at && !at.mine.ready && rules.validCells(cells)) at.mine.cells = [...cells];
      return now(id);
    },
    // Com os dois prontos, a luta não espera o tempo acabar.
    ready(id) {
      const at = matchOf(id, 'place');
      if (at && !at.mine.ready) {
        at.mine.ready = true;
        if (at.match.sides.every((side) => side.ready)) fight(at.match);
        else tell(at.match);
      }
      return now(id);
    }
  };

  // socket já é de uma conta conhecida (server.js).
  function attach(socket, id) {
    for (const [name, handler] of Object.entries(HANDLERS)) {
      socket.on(`draft:${name}`, (payload, reply) => {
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
          if (!err.known) console.error('[idle] Arena:', err.message);
          answer({ error: err.known ? err.code : 'offline' });
        }
      });
    }
    socket.on('disconnect', () => {
      if (here.get(id) !== socket) return;
      here.delete(id);
      used.delete(id);
      dequeue(id); // a partida que já começou segue sem a pessoa
    });
  }

  const router = express.Router();
  router.get('/colosseum', (req, res) => ready.then(() => res.json(stateOf(req.playerId))).catch(() => res.status(503).json({ error: 'offline' })));
  return { router, attach, ready, settle };
}

module.exports = { createColosseum };

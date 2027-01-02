// Invasão do Palidle, e os pontos do PvP (as partidas ficam em queue.js). Na Invasão, quem defende é o que a pessoa deixou gravado, então
// ela não precisa estar online. O servidor roda a luta
// com as mesmas regras do jogo (frontend/src/idle/*Rules.js) e guarda o resultado; a tela só a mostra de novo.
//
// Os níveis dos Pals vêm do progresso já conferido por guard.js. Aqui ficam os limites por dia e quem pode enfrentar quem.
//
// Dos outros só saem o nickname, o nível, o personagem, o poder e os Pals da formação. O que foi roubado e o debuff chegam pela fila de
// idle_gifts, para valerem uma vez só, mesmo que a pessoa esteja com o jogo fechado.
const crypto = require('crypto');
const express = require('express');
const { cleanNick, nickKey } = require('./nicks');
const { createPvpCounts } = require('./pvpCounts');
const { dayNow } = require('./ranking');
const { dressed } = require('./palWorn');

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const ACTIVE_DAYS = 14; // quem não joga há mais tempo não aparece como oponente
const TARGETS = 5;
const SHOWN = 20; // no ranking
const TOUCH_MS = 10 * 60 * 1000; // de quanto em quanto tempo anota que a pessoa jogou, se nada mudou

const fail = (status, code) => { throw Object.assign(new Error(code), { status, code }); };
const load = (name) => import(`../../frontend/src/idle/${name}.js`);

function createArena(db, banOf) {
  const missions = createPvpCounts(db);
  let rules = null;
  const ready = Promise.all(['balance', 'duelRules', 'raidRules', 'sky'].map(load)).then((parts) => { rules = Object.assign({}, ...parts); });
  ready.catch((err) => console.error('[idle] PvP e Invasão desligados:', err.message));

  const rowOf = db.prepare('SELECT * FROM idle_arena WHERE player_id = ?');
  const addRow = db.prepare('INSERT INTO idle_arena (player_id, level, team, guard, shield, seen) VALUES (@id, @level, @team, @guard, @shield, @now)');
  const setRow = db.prepare('UPDATE idle_arena SET level = @level, team = @team, guard = @guard, shield = @shield, seen = @now WHERE player_id = @id');
  const saveOf = db.prepare('SELECT data FROM idle_saves WHERE player_id = ?').pluck();
  const nickOf = db.prepare('SELECT nick FROM idle_nicks WHERE player_id = ?').pluck();
  const idOf = db.prepare('SELECT player_id FROM idle_nicks WHERE nick_key = ?').pluck();
  const addGift = db.prepare('INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, ?, ?)');
  const pending = db.prepare("SELECT items FROM idle_gifts WHERE player_id = ? AND delivered_at IS NULL AND source = 'robbed'").pluck();

  const others = `FROM idle_arena a JOIN idle_nicks n ON n.player_id = a.player_id
    WHERE a.player_id <> @me AND a.seen > @since AND NOT EXISTS (SELECT 1 FROM idle_bans b WHERE b.player_id = a.player_id)`;
  const targets = db.prepare(`SELECT a.player_id AS id ${others}
    AND a.level >= @open AND a.shield <= @now
    AND NOT EXISTS (SELECT 1 FROM idle_raids r WHERE r.from_id = @me AND r.to_id = a.player_id AND r.day = @day)
    ORDER BY RANDOM() LIMIT ${TARGETS}`);
  // Só tem escudo quem foi roubado há pouco. Tira o que sobrou do antigo escudo de quem chegava ao nível das invasões.
  ready.then(() => {
    const now = Date.now();
    db.prepare('UPDATE idle_arena SET shield = 0 WHERE shield > @now AND NOT EXISTS (SELECT 1 FROM idle_raids r WHERE r.to_id = idle_arena.player_id AND r.won = 1 AND r.at > @since)').run({ now, since: now - rules.SHIELD_HOURS * HOUR });
  }, () => {});
  const useRaid = db.prepare('UPDATE idle_arena SET day = @day, raids = CASE WHEN day = @day THEN raids ELSE 0 END + 1 WHERE player_id = @me');
  const setThief = db.prepare('UPDATE idle_arena SET thief = ?, thief_times = ? WHERE player_id = ?');
  const setShield = db.prepare('UPDATE idle_arena SET shield = ? WHERE player_id = ?');
  const ranking = db.prepare(`SELECT a.player_id AS id, n.nick, a.rating, a.wins, a.losses FROM idle_arena a JOIN idle_nicks n ON n.player_id = a.player_id
    WHERE a.wins + a.losses > 0 AND NOT EXISTS (SELECT 1 FROM idle_bans b WHERE b.player_id = a.player_id) ORDER BY a.rating DESC, a.wins DESC, a.player_id`);
  const duels = db.prepare(`SELECT d.id, d.won, d.change, d.at, n.nick FROM idle_duels d LEFT JOIN idle_nicks n ON n.player_id = d.foe_id
    WHERE d.player_id = @me AND d.at > @since ORDER BY d.id DESC`);
  const addRaid = db.prepare('INSERT INTO idle_raids (from_id, to_id, won, items, day, at) VALUES (@me, @other, @won, @items, @day, @now)');
  const history = db.prepare(`SELECT r.*, n.nick FROM idle_raids r LEFT JOIN idle_nicks n ON n.player_id = CASE r.from_id WHEN @me THEN r.to_id ELSE r.from_id END
    WHERE r.from_id = @me OR r.to_id = @me ORDER BY r.id DESC LIMIT 20`);
  const revenge = db.prepare('SELECT id FROM idle_raids WHERE from_id = @other AND to_id = @me AND won = 1 AND avenged = 0 AND at > @since ORDER BY id DESC').pluck();
  const avenge = db.prepare('UPDATE idle_raids SET avenged = 1 WHERE from_id = @other AND to_id = @me AND won = 1');
  const raidedToday = db.prepare('SELECT 1 FROM idle_raids WHERE from_id = @me AND to_id = @other AND day = @day');
  const forgetRaids = db.prepare('DELETE FROM idle_raids WHERE at < ?');

  const full = (id) => ({ arena: {}, guard: {}, fort: {}, mats: {}, caught: {}, team: [], box: [], level: 1, ...dressed(JSON.parse(saveOf.get(id) ?? '{}')) });
  const palsOf = (list) => list.map(([, { species, level, kind, skin }]) => ({ species, level, ...(kind && { kind }), ...(skin && { skin }) }));
  const personOf = (id, save) => ({ nick: nickOf.get(id), level: save.level, trainer: save.trainer ?? null, look: save.look ?? null, worn: save.worn ?? null });

  // Guarda os poderes de quem acabou de gravar, para achar oponentes sem abrir todos os progressos.
  // before: o progresso anterior. Quem tomou a Poção dos pecados deixa de ser Ladrão aqui também.
  function note(id, save, before) {
    if (!rules || !save.active) return;
    const now = Date.now();
    const row = rowOf.get(id);
    if (row?.thief > now && before?.thief > now && before.thief >= row.thief - 60000 && !save.thief) setThief.run(0, 0, id);
    const { guardOf, raidersOf, totalPower, RAID_LEVEL } = rules;
    const team = raidersOf({ team: save.team.filter((pal) => pal.species && Object.hasOwn(rules.SPECIES, pal.species)) });
    const power = (list) => totalPower(save, list.map(([, pal]) => pal));
    const next = { id, now, level: save.level, team: totalPower(save, team), guard: power(guardOf(save)), shield: row?.shield ?? 0 };
    if (!row) addRow.run(next);
    else if (now - row.seen > TOUCH_MS || ['level', 'team', 'guard'].some((key) => row[key] !== next[key])) setRow.run(next);
  }

  const usedToday = (row, key) => (row?.day === dayNow() ? row[key] : 0);
  const mine = (id) => rowOf.get(id) ?? fail(409, 'arena_not_ready');

  function otherFrom(req) {
    const nick = cleanNick(req.body?.nick);
    const other = nick && idOf.get(nickKey(nick));
    if (!other || other === req.playerId || banOf(other) || !rowOf.get(other)) fail(404, 'rival_gone');
    return other;
  }

  // ---- PvP: os pontos e o ranking. As partidas ficam em queue.js.
  function arenaState(me) {
    const row = rowOf.get(me);
    const rows = ranking.all();
    const at = rows.findIndex(({ id }) => id === me);
    const now = Date.now();
    return {
      rating: row?.rating ?? 0, wins: row?.wins ?? 0, losses: row?.losses ?? 0,
      place: at < 0 ? null : at + 1,
      ranking: rows.slice(0, SHOWN).map(({ nick, rating, wins, losses }) => ({ nick, rating, wins, losses })),
      duels: duels.all({ me, since: now - rules.HISTORY_DAYS * DAY }).map(({ id, won, change, at: when, nick }) => ({ id, nick: nick ?? '?', won: won === 1, change, minutes: Math.max(0, Math.floor((now - when) / 60000)) }))
    };
  }

  // ---- Invasão
  // O que já foi levado e o jogo da pessoa ainda não descontou.
  function takenFrom(id) {
    const sum = {};
    for (const items of pending.all(id)) for (const { kind, id: material, amount } of JSON.parse(items)) if (kind === 'stolen') sum[material] = (sum[material] ?? 0) + amount;
    return sum;
  }
  const lootFrom = (id, save) => rules.lootOf(save, takenFrom(id));
  const countOf = (loot) => Object.values(loot).reduce((sum, n) => sum + n, 0);
  const canAvenge = (me, other) => revenge.get({ me, other, since: Date.now() - rules.REVENGE_DAYS * DAY });

  function targetOf(id) {
    const save = full(id);
    const guards = rules.guardOf(save);
    return { ...personOf(id, save), power: rowOf.get(id).guard, wall: rules.fortLevel(save, 'wall'), tower: rules.fortLevel(save, 'tower'), pals: palsOf(guards), loot: countOf(lootFrom(id, save)) };
  }

  function raidState(me) {
    const now = Date.now();
    forgetRaids.run(now - rules.HISTORY_DAYS * DAY);
    const row = rowOf.get(me);
    const open = row?.level >= rules.RAID_LEVEL;
    return {
      open,
      left: Math.max(0, rules.RAID_DAILY - usedToday(row, 'raids')),
      shield: Math.max(0, (row?.shield ?? 0) - now),
      targets: !open ? [] : targets.all({ me, now, open: rules.RAID_LEVEL, since: now - ACTIVE_DAYS * DAY, day: dayNow() }).map(({ id }) => targetOf(id)),
      history: history.all({ me }).map((raid) => ({
        id: raid.id, at: raid.at, mine: raid.from_id === me, won: raid.won === 1, nick: raid.nick ?? '?', items: JSON.parse(raid.items),
        revenge: raid.to_id === me && raid.won === 1 && raid.avenged === 0 && Boolean(canAvenge(me, raid.from_id))
      }))
    };
  }

  function raid(me, other) {
    const now = Date.now();
    const day = dayNow();
    const row = mine(me);
    const target = rowOf.get(other);
    const back = canAvenge(me, other);
    if (row.level < rules.RAID_LEVEL) fail(409, 'raid_closed');
    if (usedToday(row, 'raids') >= rules.RAID_DAILY) fail(409, 'raid_daily');
    if (raidedToday.get({ me, other, day })) fail(409, 'raid_again');
    // Do nível das invasões em diante, qualquer um pode invadir qualquer um. O escudo é só para não ser invadido: quem está com ele invade.
    if (target.level < rules.RAID_LEVEL || target.shield > now) fail(409, 'raid_shield');
    const [a, b] = [full(me), full(other)];
    a.team = rules.raidersOf({ team: a.team.filter((pal) => Object.hasOwn(rules.SPECIES, pal.species ?? '')) });
    if (a.team.length === 0) fail(409, 'arena_empty');
    const setup = rules.raidSetup(a, b, crypto.randomInt(2 ** 32), rules.skyOf(now));
    const end = rules.runDuel(setup);
    const won = end.winner === 0;
    const loot = won ? lootFrom(other, b) : {};
    const items = (kind) => JSON.stringify(Object.entries(loot).map(([id, amount]) => ({ kind, id, amount })));
    const { until, times } = rules.thiefAgain({ until: row.thief, times: row.thief_times }, now);
    db.transaction(() => {
      useRaid.run({ me, day });
      if (back) avenge.run({ me, other });
      addRaid.run({ me, other, won: won ? 1 : 0, items: JSON.stringify(loot), day, now });
      if (won) {
        setShield.run(now + rules.SHIELD_HOURS * HOUR, other);
        addGift.run(me, items('material'), nickOf.get(other), 'raidWon');
        addGift.run(other, items('stolen'), nickOf.get(me), 'robbed');
      } else {
        setThief.run(until, times, me);
        addGift.run(me, JSON.stringify([{ kind: 'thief', until, times }]), nickOf.get(other), 'raidLost');
        addGift.run(other, '[]', nickOf.get(me), 'raidHeld');
      }
    })();
    missions.note(me, setup, 0, end, true);
    return { setup, won, loot, nick: nickOf.get(other) };
  }

  const router = express.Router();
  router.use(['/arena', '/raid'], (_req, res, next) => (rules ? next() : ready.then(() => next(), () => res.status(503).json({ error: 'offline' }))));
  const answer = (act) => (req, res) => {
    try {
      res.json(act(req));
    } catch (err) {
      if (!err.status) throw err;
      res.status(err.status).json({ error: err.code });
    }
  };
  router.get('/arena', answer((req) => arenaState(req.playerId)));
  router.get('/raid', answer((req) => raidState(req.playerId)));
  router.post('/raid', answer((req) => raid(req.playerId, otherFrom(req))));
  return { router, note, ready };
}

module.exports = { createArena };

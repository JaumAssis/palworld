// Sinais de que um robô joga no lugar da pessoa. Um sinal nunca pune: ele põe a conta na lista do admin e, com o teste de humano ligado
// (backend/auth/human.js), pede que ela prove que está ali. Até responder, só PvP, Arena, Invasão e mercado esperam; a caçada continua.
//
// O navegador é quem conta (frontend/src/idle/signs.js), então quem mexe no jogo pode esconder: isto complementa guard.js, não o substitui.
// Guardado por dia e apagado em SIGN_DAYS: só contagens. Nada de teclas, posição do mouse, horários ou extensões instaladas.
const { prepareSchema } = require('./schema');

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const SIGN_DAYS = 30; // igual ao de frontend/src/idle/signs.js, que a wiki mostra
const AGAIN_MS = 12 * HOUR_MS; // depois de passar no teste, quanto tempo sem pedir outro sozinho
const SHOWN = 50;
const FAKE = 30; // cliques feitos por programa em um dia
const STEADY = 3; // sequências de cliques com intervalo igual demais, em um dia
const HOURS = 20; // horas diferentes do dia com cliques
const REFUSED = 3; // gravações que guard.js recusou
const COUNT_MAX = 100000;

const whole = (v) => (Number.isInteger(v) && v > 0 ? Math.min(v, COUNT_MAX) : 0);
const dayOf = (ms) => Math.floor(ms / DAY_MS);

function createSuspects(db, human, clock = Date.now) {
  prepareSchema(db);
  const addSigns = db.prepare(`INSERT INTO idle_signs (player_id, day, driver, fake, steady, hours) VALUES (@id, @day, @driver, @fake, @steady, @hours)
    ON CONFLICT(player_id, day) DO UPDATE SET driver = MAX(driver, @driver), fake = MIN(fake + @fake, ${COUNT_MAX}), steady = MIN(steady + @steady, ${COUNT_MAX}), hours = MIN(hours + @hours, 24)`);
  const totals = 'MAX(driver) AS driver, MAX(fake) AS fake, MAX(steady) AS steady, MAX(hours) AS hours'; // o pior dia de cada sinal
  const signsOf = db.prepare(`SELECT ${totals} FROM idle_signs WHERE player_id = ? AND day >= ?`);
  const refusedOf = db.prepare('SELECT refused FROM idle_guard WHERE player_id = ? AND refused_at > ?').pluck();
  const checkOf = db.prepare('SELECT asked_at AS asked, passed_at AS passed, cleared_at AS cleared, cleared_refused AS seen FROM idle_checks WHERE player_id = ?');
  const everyone = db.prepare(`SELECT player_id FROM idle_signs WHERE driver > 0 OR fake >= ${FAKE} OR steady >= ${STEADY} OR hours >= ${HOURS}
    UNION SELECT player_id FROM idle_guard WHERE refused >= ${REFUSED} UNION SELECT player_id FROM idle_checks WHERE asked_at > 0`).pluck();
  const ask = db.prepare('INSERT INTO idle_checks (player_id, asked_at) VALUES (@id, @now) ON CONFLICT(player_id) DO UPDATE SET asked_at = @now');
  const pass = db.prepare('INSERT INTO idle_checks (player_id, passed_at) VALUES (@id, @now) ON CONFLICT(player_id) DO UPDATE SET asked_at = 0, passed_at = @now');
  const clearCheck = db.prepare(`INSERT INTO idle_checks (player_id, cleared_at, cleared_refused) VALUES (@id, @now, @refused)
    ON CONFLICT(player_id) DO UPDATE SET asked_at = 0, cleared_at = @now, cleared_refused = @refused`);
  const allRefused = db.prepare('SELECT refused FROM idle_guard WHERE player_id = ?').pluck();
  const dropSigns = db.prepare('DELETE FROM idle_signs WHERE player_id = ?');
  const dropCheck = db.prepare('DELETE FROM idle_checks WHERE player_id = ?');
  const oldSigns = db.prepare('DELETE FROM idle_signs WHERE day < ?');
  const oldChecks = db.prepare('DELETE FROM idle_checks WHERE MAX(asked_at, passed_at, cleared_at) < ?');

  const forget = () => {
    oldSigns.run(dayOf(clock()) - SIGN_DAYS + 1);
    oldChecks.run(clock() - SIGN_DAYS * DAY_MS);
  };
  forget();
  setInterval(forget, HOUR_MS).unref();

  // Por que a conta parece suspeita: { sinal: quanto }. days: quantos dias olhar.
  function reasons(id, days = SIGN_DAYS) {
    const signs = signsOf.get(id, dayOf(clock()) - days + 1);
    const refused = (refusedOf.get(id, clock() - days * DAY_MS) ?? 0) - (checkOf.get(id)?.seen ?? 0);
    const found = { driver: signs.driver > 0 && 1, fake: signs.fake >= FAKE && signs.fake, steady: signs.steady >= STEADY && signs.steady, hours: signs.hours >= HOURS && signs.hours, refused: refused >= REFUSED && refused };
    return Object.fromEntries(Object.entries(found).filter(([, n]) => n));
  }

  const needs = (id) => human.on && (checkOf.get(id)?.asked ?? 0) > 0;

  // Um sinal novo chegou: se já é o bastante, pede o teste.
  function consider(id) {
    if (!human.on || needs(id)) return;
    const { passed = 0, cleared = 0 } = checkOf.get(id) ?? {};
    if (clock() - Math.max(passed, cleared) < AGAIN_MS) return;
    if (Object.keys(reasons(id, 1)).length > 0) ask.run({ id, now: clock() });
  }

  // A última hora em que cada conta clicou. Só na memória: no banco fica a quantidade de horas, e não quais foram.
  const lastHour = new Map();
  function note(id, { driver, fake, steady } = {}) {
    const hour = Math.floor(clock() / HOUR_MS);
    const hours = lastHour.get(id) === hour ? 0 : 1;
    lastHour.set(id, hour);
    addSigns.run({ id, day: dayOf(clock()), driver: driver === true ? 1 : 0, fake: whole(fake), steady: whole(steady), hours });
    consider(id);
  }

  return {
    on: human.on, reasons, needs, consider, note,
    pass: (id) => pass.run({ id, now: clock() }),
    ask: (id) => ask.run({ id, now: clock() }),
    // O admin olhou e está tudo bem: a conta sai da lista até haver sinais novos.
    clear: db.transaction((id) => {
      dropSigns.run(id);
      clearCheck.run({ id, now: clock(), refused: allRefused.get(id) ?? 0 });
    }),
    drop: (id) => {
      dropSigns.run(id);
      dropCheck.run(id);
    },
    list: () => everyone.all()
      .map((id) => ({ id, reasons: reasons(id), waiting: (checkOf.get(id)?.asked ?? 0) > 0, passed: checkOf.get(id)?.passed || null }))
      .filter((one) => one.waiting || Object.keys(one.reasons).length > 0)
      .sort((a, b) => Object.keys(b.reasons).length - Object.keys(a.reasons).length || a.id - b.id)
      .slice(0, SHOWN)
  };
}

module.exports = { createSuspects, SIGN_DAYS };

// Avisos do admin no letreiro do jogo, ao lado dos bônus do servidor. Cada um fica por um tempo ou, sem ele, até o admin desligar.
const { cleanName } = require('./titles');

const TEXT_MAX = 160;
const MINUTES_MAX = 30 * 24 * 60;
const KEEP_MAX = 20; // guardados no painel, ligados ou não
const OPEN_MAX = 5; // no letreiro ao mesmo tempo

// O texto que o admin escreveu, ou null. Sem inglês, vale o português.
function cleanNotice(raw) {
  const pt = cleanName(raw?.pt);
  const en = cleanName(raw?.en) || pt;
  return pt.length < 2 || pt.length > TEXT_MAX || en.length > TEXT_MAX ? null : { pt, en };
}
// Até quando fica: minutes null é sempre ativo (until null). undefined = inválido.
function untilOf(minutes, now) {
  if (minutes === null) return null;
  return Number.isInteger(minutes) && minutes >= 1 && minutes <= MINUTES_MAX ? now + minutes * 60 * 1000 : undefined;
}

function createNotices(db) {
  const every = db.prepare('SELECT id, pt, en, shown, ends_at AS endsAt, admin FROM idle_notices ORDER BY id DESC');
  const live = db.prepare('SELECT id, pt, en, ends_at AS endsAt FROM idle_notices WHERE shown = 1 AND (ends_at IS NULL OR ends_at > ?) ORDER BY id');
  const add = db.prepare('INSERT INTO idle_notices (pt, en, shown, ends_at, admin) VALUES (@pt, @en, 1, @until, @admin)');
  const change = db.prepare('UPDATE idle_notices SET pt = @pt, en = @en WHERE id = @id');
  const turnOn = db.prepare('UPDATE idle_notices SET shown = 1, ends_at = @until, admin = @admin WHERE id = @id');
  const turnOff = db.prepare('UPDATE idle_notices SET shown = 0 WHERE id = ?');
  const remove = db.prepare('DELETE FROM idle_notices WHERE id = ?');
  return {
    all: (now = Date.now()) => ({ now, notices: every.all().map(({ shown, ...one }) => ({ ...one, on: shown === 1 && (one.endsAt === null || one.endsAt > now) })) }),
    full: () => every.all().length >= KEEP_MAX,
    crowded: (id = 0, now = Date.now()) => live.all(now).filter((one) => one.id !== id).length >= OPEN_MAX,
    add: (notice, until, admin) => add.run({ ...notice, until, admin }),
    change: (id, notice) => change.run({ ...notice, id }).changes > 0,
    turnOn: (id, until, admin) => turnOn.run({ id, until, admin }).changes > 0,
    turnOff: (id) => turnOff.run(id).changes > 0,
    remove: (id) => remove.run(id).changes > 0,
    // Para quem joga, no formato dos bônus (bonuses.js). left null: sempre ativo.
    shown: (now = Date.now()) => live.all(now).map(({ id, pt, en, endsAt }) => ({ id: `n${id}`, notice: true, pt, en, bonus: {}, places: [], wait: 0, left: endsAt === null ? null : Math.ceil((endsAt - now) / 1000) }))
  };
}

module.exports = { createNotices, cleanNotice, untilOf };

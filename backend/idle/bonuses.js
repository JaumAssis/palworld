// Bônus do servidor: o admin liga (admin.js), e vale para todos ao mesmo tempo. Quem aplica é o jogo (frontend/src/idle/serverBonus.js), e
// guard.js aceita o que foi ganho a mais enquanto ele valeu.
const { cleanName } = require('./titles');

const KINDS = ['xp', 'coins', 'loot', 'catch', 'lucky', 'egg']; // iguais aos de serverBonus.js
const PLACES = ['hunt', 'boss', 'tower', 'leaders', 'wanted', 'dungeon']; // iguais aos de serverBonus.js
const HUNT_ONLY = ['lucky', 'egg'];
const TOP = 900; // % a mais; igual ao de serverBonus.js
const NAME_MAX = 40;
const MINUTES_MAX = 30 * 24 * 60; // um bônus dura no máximo 30 dias
const AHEAD_MS = 60 * 24 * 60 * 60 * 1000; // e pode ser marcado com até 60 dias de antecedência
const OPEN_MAX = 20; // valendo ou marcados ao mesmo tempo
const PAST = 10; // quantos já acabados o painel mostra
const SOON_MS = 24 * 60 * 60 * 1000; // quem joga vê um bônus marcado um dia antes
const LATE_MS = 2 * 60 * 1000; // o jogo só sabe que um bônus foi encerrado na gravação seguinte

// O que o admin mandou, pronto para gravar, ou null. Sem startsAt, começa agora; sem nome, o jogo usa um padrão; sem places, vale em tudo.
function cleanBonus(raw, now) {
  const { minutes, startsAt = null, bonus, places = [] } = raw ?? {};
  const pt = cleanName(raw?.pt);
  const en = cleanName(raw?.en) || pt;
  if (pt.length > NAME_MAX || en.length > NAME_MAX) return null;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > MINUTES_MAX) return null;
  if (startsAt !== null && (!Number.isInteger(startsAt) || startsAt > now + AHEAD_MS)) return null;
  if (bonus === null || typeof bonus !== 'object' || Array.isArray(bonus)) return null;
  const given = Object.entries(bonus);
  if (given.length === 0 || given.some(([kind, n]) => !KINDS.includes(kind) || !Number.isInteger(n) || n < 1 || n > TOP)) return null;
  if (!Array.isArray(places) || places.some((place) => !PLACES.includes(place))) return null;
  const where = PLACES.filter((place) => places.includes(place));
  // Lucky e ovo só existem na caçada: em outro lugar, o bônus não faria nada.
  if (where.length > 0 && !where.includes('hunt') && given.some(([kind]) => HUNT_ONLY.includes(kind))) return null;
  const from = Math.max(now, startsAt ?? now);
  return { pt, en, bonus: JSON.stringify(Object.fromEntries(given)), places: where.length === PLACES.length ? '' : where.join(), from, until: from + minutes * 60 * 1000 };
}

function createBonuses(db) {
  const columns = 'id, pt, en, bonus, places, starts_at AS startsAt, ends_at AS endsAt';
  const open = db.prepare(`SELECT ${columns}, admin FROM idle_bonuses WHERE ends_at > ? ORDER BY starts_at, id`);
  const past = db.prepare(`SELECT ${columns}, admin FROM idle_bonuses WHERE ends_at <= ? ORDER BY ends_at DESC, id DESC LIMIT ${PAST}`);
  const shown = db.prepare(`SELECT ${columns} FROM idle_bonuses WHERE ends_at > @now AND starts_at < @soon ORDER BY starts_at, id`);
  const within = db.prepare('SELECT bonus, places FROM idle_bonuses WHERE starts_at < @to AND ends_at > @from');
  const count = db.prepare('SELECT COUNT(*) FROM idle_bonuses WHERE ends_at > ?').pluck();
  const add = db.prepare('INSERT INTO idle_bonuses (pt, en, bonus, places, starts_at, ends_at, admin) VALUES (@pt, @en, @bonus, @places, @from, @until, @admin)');
  const stop = db.prepare('UPDATE idle_bonuses SET ends_at = @now WHERE id = @id AND starts_at <= @now AND ends_at > @now');
  const cancel = db.prepare('DELETE FROM idle_bonuses WHERE id = @id AND starts_at > @now');
  const read = (row) => ({ ...row, bonus: JSON.parse(row.bonus), places: row.places ? row.places.split(',') : [] });

  return {
    // Para o painel: os que valem, os marcados e os últimos que acabaram.
    all: (now = Date.now()) => ({ now, open: open.all(now).map(read), past: past.all(now).map(read) }),
    full: (now = Date.now()) => count.get(now) >= OPEN_MAX,
    add: (bonus, admin) => add.run({ ...bonus, admin }),
    // Encerra o que está valendo ou desmarca o que ainda não começou. false se não há o que encerrar.
    end: (id, now = Date.now()) => stop.run({ id, now }).changes + cancel.run({ id, now }).changes > 0,
    // Para quem joga, em segundos: wait até começar (0, já vale) e left até acabar.
    shown: (now = Date.now()) => shown.all({ now, soon: now + SOON_MS }).map(read).map(({ startsAt, endsAt, ...one }) => ({
      ...one, wait: Math.max(0, Math.ceil((startsAt - now) / 1000)), left: Math.ceil((endsAt - now) / 1000)
    })),
    // Os que valeram em algum momento entre duas gravações, para guard.js.
    between: (from, to) => within.all({ from: from - LATE_MS, to }).map(read)
  };
}

module.exports = { createBonuses, cleanBonus };

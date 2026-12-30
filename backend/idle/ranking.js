// Ranking da semana nas Masmorras. Dos outros só saem o nickname, o andar e o tempo; o número da conta fica aqui.
const SHOWN = 20;
const KEEP_MS = 60 * 1000; // ler todos os progressos é caro: a mesma lista vale por um minuto

// A mesma conta de frontend/src/idle/missionRules.js: vira na segunda-feira, à meia-noite de Brasília.
const DAY_MS = 24 * 60 * 60 * 1000;
const dayNow = () => Math.floor((Date.now() - 3 * 60 * 60 * 1000) / DAY_MS);
const weekNow = () => Math.floor((dayNow() + 3) / 7);

function createRanking(db) {
  const read = db.prepare(`
    SELECT s.player_id AS id, n.nick, json_extract(s.data, '$.dungeon.best') AS floor, json_extract(s.data, '$.dungeon.time') AS time
    FROM idle_saves s
    JOIN idle_nicks n ON n.player_id = s.player_id
    WHERE json_extract(s.data, '$.dungeon.week') = ? AND json_extract(s.data, '$.dungeon.best') > 0
      AND NOT EXISTS (SELECT 1 FROM idle_bans b WHERE b.player_id = s.player_id)
    ORDER BY floor DESC, time ASC, s.player_id
  `);
  let rows = [];
  let readAt = -Infinity;
  let week = null;
  return (me) => {
    if (week !== weekNow() || Date.now() - readAt > KEEP_MS) {
      week = weekNow();
      rows = read.all(week);
      readAt = Date.now();
    }
    const at = rows.findIndex(({ id }) => id === me);
    return {
      list: rows.slice(0, SHOWN).map(({ nick, floor, time }) => ({ nick, floor, time })),
      mine: at < 0 ? null : { place: at + 1, floor: rows[at].floor, time: rows[at].time }
    };
  };
}

module.exports = { createRanking, dayNow, weekNow };

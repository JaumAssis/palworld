// Skins para quem entrou no jogo em certos dias, uma vez por conta. Ela vai pela fila de presentes. Não guarda nada a mais sobre a pessoa:
// para não repetir, basta ver se ela já tem a skin ou se o presente já está na fila.
// until é a hora em que acaba, já fora do prazo. source é também o texto da janela (strings.js).
const EVENTS = [
  { source: 'login2027', skin: 'lamball_tiara', from: Date.UTC(2026, 11, 29, 3), until: Date.UTC(2027, 0, 9, 2) }, // de 29/12/2026 a 08/01/2027, 23:00 de Brasília
];

function createLoginGifts(db) {
  const give = (which) => db.prepare(`
    INSERT INTO idle_gifts (player_id, items, note, source)
    SELECT s.player_id, @items, '', @source FROM idle_saves s
    WHERE ${which}
      AND NOT EXISTS (SELECT 1 FROM idle_gifts g WHERE g.player_id = s.player_id AND g.source = @source)
      AND NOT EXISTS (SELECT 1 FROM json_each(s.data, '$.skins') WHERE value = @skin)`);
  const giveOne = give('s.player_id = @id');
  const giveAll = give("s.updated_at >= datetime(@from / 1000, 'unixepoch') AND s.updated_at < datetime(@until / 1000, 'unixepoch')");
  const gift = ({ source, skin }) => ({ source, skin, items: JSON.stringify([{ kind: 'skin', id: skin }]) });

  return {
    // A pessoa abriu o jogo agora.
    opened(id, now = Date.now()) {
      for (const event of EVENTS) if (now >= event.from && now < event.until) giveOne.run({ ...gift(event), id });
    },
    // Ao ligar o servidor: quem jogou nos dias certos antes de o presente existir. A última gravação diz quando foi.
    catchUp() {
      for (const event of EVENTS) giveAll.run({ ...gift(event), from: event.from, until: event.until });
    }
  };
}

module.exports = { createLoginGifts };

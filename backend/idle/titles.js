// Títulos especiais: o admin cria, dá e tira (admin.js). No progresso ficam como "s" e o número deles; os outros títulos se ganham jogando
// (frontend/src/idle/titleRules.js). Os ícones do chat moram na mesma tabela, com icon preenchido: não se escolhem, aparecem sempre.
// Daqui também sai a tag do nome no chat.
const NAME_MAX = 24;
const TITLES_MAX = 100;
const COLORS = ['gold', 'red', 'orange', 'green', 'cyan', 'blue', 'purple', 'pink']; // iguais às de TITLE_COLORS em titleRules.js
const ICON = /^(shield|circle|hexagon|square)-(star|sword|crown|flame|drop|leaf|paw|skull|moon|bolt|heart|gem|hammer|bug|check|code)$/; // iguais às de badgeArt.js
const BADGES_SHOWN = 3;
const SPECIAL = /^s([1-9]\d{0,8})$/;

// Uma linha de texto comum: sem quebras, caracteres invisíveis nem os que invertem a leitura.
const cleanName = (raw) => (typeof raw === 'string' ? raw.normalize('NFC').replace(/\p{C}/gu, '').replace(/\s+/gu, ' ').trim() : '');
const nameOk = (name) => name.length >= 2 && name.length <= NAME_MAX;

// O que o admin mandou, pronto para gravar, ou null. Sem o texto em inglês, vale o mesmo nas duas línguas.
function cleanTitle(raw) {
  const pt = cleanName(raw?.pt);
  const en = cleanName(raw?.en) || pt;
  const icon = raw?.icon ?? '';
  const iconOk = icon === '' || (typeof icon === 'string' && ICON.test(icon));
  return nameOk(pt) && nameOk(en) && iconOk && COLORS.includes(raw?.color) ? { pt, en, color: raw.color, icon } : null;
}

function createTitles(db) {
  const all = db.prepare('SELECT id, pt, en, color, icon, (SELECT COUNT(*) FROM idle_title_people p WHERE p.title_id = t.id) AS people FROM idle_titles t ORDER BY id DESC');
  const count = db.prepare('SELECT COUNT(*) FROM idle_titles').pluck();
  const add = db.prepare('INSERT INTO idle_titles (pt, en, color, icon) VALUES (@pt, @en, @color, @icon)');
  const change = db.prepare('UPDATE idle_titles SET pt = @pt, en = @en, color = @color, icon = @icon WHERE id = @id');
  const drop = db.prepare('DELETE FROM idle_titles WHERE id = ?');
  const dropPeople = db.prepare('DELETE FROM idle_title_people WHERE title_id = ?');
  const byId = db.prepare('SELECT id, pt, en, color, icon FROM idle_titles WHERE id = ?');
  const give = db.prepare('INSERT OR IGNORE INTO idle_title_people (title_id, player_id) VALUES (?, ?)');
  const take = db.prepare('DELETE FROM idle_title_people WHERE title_id = ? AND player_id = ?');
  const clear = db.prepare('DELETE FROM idle_title_people WHERE player_id = ?');
  const heldBy = db.prepare('SELECT t.id, t.pt, t.en, t.color, t.icon FROM idle_title_people p JOIN idle_titles t ON t.id = p.title_id WHERE p.player_id = ? ORDER BY t.id');
  const held = db.prepare("SELECT t.id, t.pt, t.en, t.color FROM idle_title_people p JOIN idle_titles t ON t.id = p.title_id WHERE p.player_id = ? AND t.id = ? AND t.icon = ''");
  const wornBy = db.prepare("SELECT json_extract(data, '$.title') FROM idle_saves WHERE player_id = ?").pluck();
  const guildOf = db.prepare('SELECT g.tag FROM idle_guild_people p JOIN idle_guilds g ON g.id = p.guild_id WHERE p.player_id = ?').pluck();

  const card = ({ id, icon, ...title }) => ({ id: `s${id}`, ...title, ...(icon && { icon }) });
  const numberOf = (key) => Number(SPECIAL.exec(typeof key === 'string' ? key : '')?.[1] ?? 0);
  // O título com texto e cor se for especial e ainda for da pessoa; um dos outros, só o nome dele. null = nenhum.
  function show(playerId, key) {
    if (!key || typeof key !== 'string') return null;
    if (!numberOf(key)) return key;
    const row = held.get(playerId, numberOf(key));
    return row ? card(row) : null;
  }
  return {
    all: () => all.all(),
    byId: (id) => byId.get(id),
    of: (playerId) => heldBy.all(playerId).map(card), // títulos e ícones
    wearable: (playerId) => heldBy.all(playerId).filter(({ icon }) => !icon).map(card),
    owns: (playerId, key) => Boolean(numberOf(key) && held.get(playerId, numberOf(key))),
    show,
    // O que vai ao lado do nome no chat: os ícones, a sigla da guilda e o título em uso. Quem não quer mostrar título escolhe "Nenhum".
    tagOf(playerId) {
      const guild = guildOf.get(playerId) ?? null;
      const title = show(playerId, wornBy.get(playerId));
      const badges = heldBy.all(playerId).filter(({ icon }) => icon).slice(0, BADGES_SHOWN).map(card);
      return guild || title || badges.length ? { guild, title, badges } : null;
    },
    full: () => count.get() >= TITLES_MAX,
    add: (title) => add.run(title),
    change: (id, title) => change.run({ ...title, id }).changes > 0,
    remove: db.transaction((id) => {
      dropPeople.run(id);
      return drop.run(id).changes > 0;
    }),
    give: (id, playerId) => give.run(id, playerId).changes > 0,
    take: (id, playerId) => take.run(id, playerId).changes > 0,
    clear: (playerId) => clear.run(playerId),
    card
  };
}

module.exports = { createTitles, cleanTitle, cleanName, SPECIAL };

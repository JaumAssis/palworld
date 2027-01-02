// Tabelas do /idle. Só o número da conta (player_id) fica aqui; o nome mora em palworld.db.
const crypto = require('crypto');
const firstAdmin = require('./firstAdmin');
const { cleanNick, nickKey } = require('./nicks');

const KEEP_DAYS = 180; // depois disso o histórico do admin, os presentes já entregues, os pedidos de suporte respondidos e os convites sem resposta são apagados (LGPD: guardar só o necessário)
const ORDER_YEARS = 5; // as compras pagas
const OPEN_DAYS = 30; // e as que ninguém pagou
const RAID_DAYS = 30; // o mesmo para o histórico das invasões e das partidas do PvP, que citam o nickname de outra pessoa; igual a HISTORY_DAYS de raidRules.js

function prepareSchema(db) {
  const hadFeats = db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'idle_feats'").get();
  db.exec(`
    CREATE TABLE IF NOT EXISTS idle_saves (
      player_id INTEGER PRIMARY KEY,
      session TEXT NOT NULL,      -- quem abriu o jogo por último; só essa aba grava
      data TEXT,                  -- NULL até a primeira gravação
      updated_at TEXT
    );
    -- Quem administra não é jogador: não existe em users nem em players.
    CREATE TABLE IF NOT EXISTS idle_admins (
      username TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      session_key TEXT NOT NULL   -- muda junto com a senha e derruba quem estava dentro
    );
    CREATE TABLE IF NOT EXISTS idle_bans (
      player_id INTEGER PRIMARY KEY,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    -- Presentes: ficam na fila até o jogo da pessoa confirmar que recebeu.
    CREATE TABLE IF NOT EXISTS idle_gifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER NOT NULL,
      items TEXT NOT NULL,
      note TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      delivered_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_idle_gifts_player ON idle_gifts(player_id, delivered_at);
    -- Votos do IdleHub já pagos (idlehub.js): o mesmo aviso pode chegar de novo. Ao reiniciar a conta, a linha fica, mas sem a pessoa.
    CREATE TABLE IF NOT EXISTS idle_votes (
      event TEXT PRIMARY KEY,
      player_id INTEGER,
      next_at INTEGER NOT NULL DEFAULT 0, -- quando o próximo voto dela dá prêmio
      at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_idle_votes_player ON idle_votes(player_id, next_at);
    CREATE TABLE IF NOT EXISTS idle_admin_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin TEXT NOT NULL,
      player_id INTEGER NOT NULL,
      action TEXT NOT NULL,       -- ban | unban | reset | gift | ticket | title | untitle
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_idle_admin_log_player ON idle_admin_log(player_id);
    -- Pedidos de suporte: o texto é da pessoa, então some depois de respondido (KEEP_DAYS) ou quando ela apagar.
    CREATE TABLE IF NOT EXISTS idle_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER NOT NULL,
      subject TEXT NOT NULL,      -- lost | bug | account | other
      message TEXT NOT NULL,
      reply TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      answered_at TEXT,           -- NULL enquanto espera resposta
      read INTEGER NOT NULL DEFAULT 0  -- a pessoa já viu a resposta
    );
    CREATE INDEX IF NOT EXISTS idx_idle_tickets_player ON idle_tickets(player_id, answered_at);
    CREATE TABLE IF NOT EXISTS idle_nicks (
      player_id INTEGER PRIMARY KEY,
      nick TEXT NOT NULL,
      nick_key TEXT NOT NULL UNIQUE  -- sem acento e em minúsculas (nicks.js): é o que impede dois iguais
    );
    -- Uma linha por par de pessoas: quem convidou e quem foi convidado.
    CREATE TABLE IF NOT EXISTS idle_friends (
      from_id INTEGER NOT NULL,
      to_id INTEGER NOT NULL,
      accepted INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (from_id, to_id)
    );
    CREATE INDEX IF NOT EXISTS idx_idle_friends_to ON idle_friends(to_id, accepted);
    -- PvP e Invasão: o poder de cada um, para achar oponentes, e o que já usou no dia. Datas em ms.
    CREATE TABLE IF NOT EXISTS idle_arena (
      player_id INTEGER PRIMARY KEY,
      level INTEGER NOT NULL,
      team INTEGER NOT NULL,      -- da equipe, que é quem invade
      guard INTEGER NOT NULL,     -- da defesa da base
      day INTEGER NOT NULL DEFAULT 0,
      raids INTEGER NOT NULL DEFAULT 0,
      rating INTEGER NOT NULL DEFAULT 0,  -- pontos do PvP
      wins INTEGER NOT NULL DEFAULT 0,
      losses INTEGER NOT NULL DEFAULT 0,
      thief INTEGER NOT NULL DEFAULT 0,   -- até quando está com o debuff Ladrão
      thief_times INTEGER NOT NULL DEFAULT 0, -- quantas vezes ele somou
      shield INTEGER NOT NULL DEFAULT 0,  -- até quando a base não pode ser invadida
      seen INTEGER NOT NULL               -- última vez que jogou, com folga de minutos
    );
    CREATE TABLE IF NOT EXISTS idle_raids (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_id INTEGER NOT NULL,
      to_id INTEGER NOT NULL,
      won INTEGER NOT NULL,       -- quem invadiu venceu
      items TEXT NOT NULL,
      day INTEGER NOT NULL,
      at INTEGER NOT NULL,        -- apagado depois de RAID_DAYS
      avenged INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_idle_raids_from ON idle_raids(from_id, day);
    CREATE INDEX IF NOT EXISTS idx_idle_raids_to ON idle_raids(to_id, from_id);
    -- As últimas partidas do PvP, como cada pessoa as viu: uma linha para cada lado. Só as KEEP_DUELS mais novas ficam (queue.js).
    CREATE TABLE IF NOT EXISTS idle_duels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_id INTEGER NOT NULL,
      foe_id INTEGER NOT NULL,
      won INTEGER NOT NULL,
      change INTEGER NOT NULL,    -- pontos ganhos ou perdidos
      at INTEGER NOT NULL         -- em ms; apagado depois de RAID_DAYS
    );
    CREATE INDEX IF NOT EXISTS idx_idle_duels_player ON idle_duels(player_id, id);
    -- O que cada pessoa fez contra outros jogadores em um dia (d123) ou semana (w45), para as missões de PvP (pvpCounts.js). Apagado depois de RAID_DAYS.
    CREATE TABLE IF NOT EXISTS idle_pvp (
      player_id INTEGER NOT NULL,
      period TEXT NOT NULL,
      deeds TEXT NOT NULL,
      at INTEGER NOT NULL,
      PRIMARY KEY (player_id, period)
    );
    -- Arena, o evento da semana (colosseum.js): os pontos, apagados quando a semana vira.
    CREATE TABLE IF NOT EXISTS idle_colosseum (
      week INTEGER NOT NULL,
      player_id INTEGER NOT NULL,
      points INTEGER NOT NULL,
      wins INTEGER NOT NULL,
      losses INTEGER NOT NULL,
      at INTEGER NOT NULL,        -- a última partida que valeu pontos, em ms: desempata
      PRIMARY KEY (week, player_id)
    );
    -- Quem já se enfrentou no dia, para o limite de partidas que valem pontos. a_id < b_id. Apagado no dia seguinte.
    CREATE TABLE IF NOT EXISTS idle_colosseum_fights (
      a_id INTEGER NOT NULL,
      b_id INTEGER NOT NULL,
      day INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_idle_colosseum_fights ON idle_colosseum_fights(a_id, b_id, day);
    -- Quem ganhou cada semana. A chave garante um prêmio só. Apagado depois de algumas semanas.
    CREATE TABLE IF NOT EXISTS idle_colosseum_winners (
      week INTEGER PRIMARY KEY,
      player_id INTEGER NOT NULL,
      points INTEGER NOT NULL
    );
    -- Vitórias que dão skin (feats.js): semanas da Arena em 1º lugar (champion) e vitórias no PvP com o time todo de um elemento. Ficam para sempre.
    CREATE TABLE IF NOT EXISTS idle_feats (
      player_id INTEGER NOT NULL,
      skin TEXT NOT NULL,
      wins INTEGER NOT NULL,
      PRIMARY KEY (player_id, skin)
    );
    -- Quem já ganhou o prêmio do servidor do Discord (discordPrize.js). mark: uma marca da conta do Discord, e não o número dela.
    CREATE TABLE IF NOT EXISTS idle_discord (
      mark TEXT PRIMARY KEY,
      player_id INTEGER NOT NULL UNIQUE
    );
    -- Guildas (guilds.js). name_key e tag_key: sem acento, maiúscula nem espaço, para não haver duas iguais.
    CREATE TABLE IF NOT EXISTS idle_guilds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      name_key TEXT NOT NULL UNIQUE,
      tag TEXT NOT NULL,
      tag_key TEXT NOT NULL UNIQUE,
      emblem TEXT NOT NULL,
      about TEXT NOT NULL DEFAULT '',
      notice TEXT NOT NULL DEFAULT '',  -- só os membros veem
      open INTEGER NOT NULL DEFAULT 0,
      points REAL NOT NULL DEFAULT 0,
      week INTEGER NOT NULL,            -- a semana das contas abaixo
      size INTEGER NOT NULL,            -- membros quando ela começou
      defeated INTEGER NOT NULL DEFAULT 0,
      captured INTEGER NOT NULL DEFAULT 0,
      donated INTEGER NOT NULL DEFAULT 0,
      reached INTEGER NOT NULL DEFAULT 0, -- metas cumpridas, um bit cada
      created_at INTEGER NOT NULL
    );
    -- Quem está ou já esteve em uma guilda. A linha fica depois de sair (guild_id nulo) para o limite do dia e os prêmios da semana valerem uma vez só.
    CREATE TABLE IF NOT EXISTS idle_guild_people (
      player_id INTEGER PRIMARY KEY,
      guild_id INTEGER,
      role INTEGER NOT NULL DEFAULT 0,  -- 0 membro, 1 oficial, 2 líder
      joined_at INTEGER NOT NULL,
      week INTEGER NOT NULL DEFAULT 0,
      defeated INTEGER NOT NULL DEFAULT 0,
      captured INTEGER NOT NULL DEFAULT 0,
      donated INTEGER NOT NULL DEFAULT 0,
      claimed INTEGER NOT NULL DEFAULT 0,
      day INTEGER NOT NULL DEFAULT 0,
      given INTEGER NOT NULL DEFAULT 0, -- pontos doados no dia
      total REAL NOT NULL DEFAULT 0     -- pontos que já deu a esta guilda
    );
    CREATE INDEX IF NOT EXISTS idx_idle_guild_people ON idle_guild_people(guild_id);
    -- Pedidos de entrada (invited 0) e convites (1), apagados depois de ASK_DAYS.
    CREATE TABLE IF NOT EXISTS idle_guild_asks (
      guild_id INTEGER NOT NULL,
      player_id INTEGER NOT NULL,
      invited INTEGER NOT NULL,
      at INTEGER NOT NULL,
      PRIMARY KEY (guild_id, player_id)
    );
    -- Pontos doados ao cofre de cada guilda, em Orbes ou, com coins = 1, em moedas. As do cofre ainda aberto voltam para quem doou se a guilda acabar.
    CREATE TABLE IF NOT EXISTS idle_guild_bank (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guild_id INTEGER NOT NULL,
      player_id INTEGER NOT NULL,
      amount INTEGER NOT NULL,
      bank INTEGER NOT NULL,      -- em qual cofre: 0 é o primeiro
      full INTEGER NOT NULL DEFAULT 0, -- 1: foi a que completou
      at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_idle_guild_bank ON idle_guild_bank(guild_id, id);
    -- A guerra e o chefe de cada dia (guildWar.js). place nulo: não foi à guerra; boss nulo: não tinha reservas.
    CREATE TABLE IF NOT EXISTS idle_guild_days (
      day INTEGER NOT NULL,
      guild_id INTEGER NOT NULL,
      place INTEGER,
      guilds INTEGER,
      killed INTEGER NOT NULL DEFAULT 0,
      lost INTEGER NOT NULL DEFAULT 0,
      survive REAL NOT NULL DEFAULT 0,
      defeat REAL NOT NULL DEFAULT 0,
      boss TEXT,
      hp INTEGER NOT NULL DEFAULT 0,
      taken INTEGER NOT NULL DEFAULT 0,
      people INTEGER NOT NULL DEFAULT 0,
      bonus INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, guild_id)
    );
    -- As lutas do último dia, para assistir. b nulo: contra o chefe.
    CREATE TABLE IF NOT EXISTS idle_guild_fights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      a_guild INTEGER NOT NULL,
      a_id INTEGER,
      b_guild INTEGER,
      b_id INTEGER,
      winner INTEGER NOT NULL,
      a_down INTEGER NOT NULL,
      b_down INTEGER NOT NULL,
      taken INTEGER NOT NULL DEFAULT 0,
      setup TEXT NOT NULL
    );
    -- Uma linha só: o último dia de guerra que já rodou e o mês dos pontos.
    CREATE TABLE IF NOT EXISTS idle_guild_clock (id INTEGER PRIMARY KEY CHECK (id = 1), day INTEGER NOT NULL, month INTEGER NOT NULL);
    -- Pals anunciados no Mercado Clandestino. Enquanto está aqui, o Pal não está no progresso de ninguém.
    CREATE TABLE IF NOT EXISTS idle_market (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seller_id INTEGER NOT NULL,
      pal TEXT NOT NULL,          -- espécie, nível, XP, talentos, nível de captura e se é Lucky
      coins INTEGER NOT NULL,
      doge INTEGER NOT NULL,
      at INTEGER NOT NULL         -- em ms; depois de LISTING_DAYS (marketRules.js) o Pal volta para o dono
    );
    CREATE INDEX IF NOT EXISTS idx_idle_market_seller ON idle_market(seller_id);
    -- Títulos especiais criados pelo admin (titles.js), e quem tem cada um.
    CREATE TABLE IF NOT EXISTS idle_titles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,  -- nunca reaproveitado: um título apagado não vira outro
      pt TEXT NOT NULL,
      en TEXT NOT NULL,
      color TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT ''  -- vazio, um título; "forma-símbolo", um ícone do chat
    );
    CREATE TABLE IF NOT EXISTS idle_title_people (
      title_id INTEGER NOT NULL,
      player_id INTEGER NOT NULL,
      PRIMARY KEY (title_id, player_id)
    );
    CREATE INDEX IF NOT EXISTS idx_idle_title_people ON idle_title_people(player_id);
    -- Bônus do servidor, para todos (bonuses.js). Horas em ms.
    CREATE TABLE IF NOT EXISTS idle_bonuses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pt TEXT NOT NULL,
      en TEXT NOT NULL,
      bonus TEXT NOT NULL,        -- { xp: 100, coins: 50, ... }, em %
      starts_at INTEGER NOT NULL,
      ends_at INTEGER NOT NULL,
      admin TEXT NOT NULL
    );
    -- Avisos do admin no letreiro (notices.js).
    CREATE TABLE IF NOT EXISTS idle_notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pt TEXT NOT NULL,
      en TEXT NOT NULL,
      shown INTEGER NOT NULL DEFAULT 1,  -- 0: desligado pelo admin, guardado para usar de novo
      ends_at INTEGER,                   -- em ms; NULL fica sempre ativo
      admin TEXT NOT NULL
    );
    -- Compras de Orbes (pay.js). De quem pagou, só a conta do jogo: nome, CPF e banco ficam com o Mercado Pago. Datas em ms.
    -- As pagas ficam por ORDER_YEARS, por causa do imposto e de devoluções, mesmo que a conta seja reiniciada.
    CREATE TABLE IF NOT EXISTS idle_orders (
      id TEXT PRIMARY KEY,        -- sorteado; é o external_reference do Mercado Pago
      player_id INTEGER NOT NULL,
      orbs INTEGER NOT NULL,
      cents INTEGER NOT NULL,     -- o preço, em centavos
      status TEXT NOT NULL,       -- open | paid | refunding | refunded
      payment_id TEXT UNIQUE,     -- um pagamento entrega uma vez só
      gift_id INTEGER,            -- o presente que levou os Orbes
      url TEXT,                   -- a página de pagamento, enquanto está aberto
      at INTEGER NOT NULL,        -- quando pediu e aceitou os Termos
      paid_at INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_idle_orders_player ON idle_orders(player_id, at);
    CREATE INDEX IF NOT EXISTS idx_idle_bonuses ON idle_bonuses(ends_at);
    -- O que cada conta ainda pode ganhar (guard.js) e quantas gravações foram recusadas. Some quando a conta é reiniciada.
    CREATE TABLE IF NOT EXISTS idle_guard (
      player_id INTEGER PRIMARY KEY,
      at INTEGER NOT NULL,        -- última gravação aceita, ou quando o jogo foi aberto; em ms
      ledger TEXT NOT NULL,
      refused INTEGER NOT NULL DEFAULT 0,
      reason TEXT,
      refused_at INTEGER
    );
    -- Sinais de robô (suspects.js), por dia: só contagens. Apagados em 30 dias.
    CREATE TABLE IF NOT EXISTS idle_signs (
      player_id INTEGER NOT NULL,
      day INTEGER NOT NULL,
      driver INTEGER NOT NULL DEFAULT 0,  -- navegador controlado por programa
      fake INTEGER NOT NULL DEFAULT 0,    -- cliques feitos por programa
      steady INTEGER NOT NULL DEFAULT 0,  -- sequências de cliques com intervalo igual demais
      hours INTEGER NOT NULL DEFAULT 0,   -- em quantas horas do dia houve clique
      PRIMARY KEY (player_id, day)
    );
    -- O teste de humano de cada conta, em ms; 0 = não. asked_at: pedido e ainda sem resposta.
    CREATE TABLE IF NOT EXISTS idle_checks (
      player_id INTEGER PRIMARY KEY,
      asked_at INTEGER NOT NULL DEFAULT 0,
      passed_at INTEGER NOT NULL DEFAULT 0,
      cleared_at INTEGER NOT NULL DEFAULT 0,      -- o admin olhou e está tudo bem
      cleared_refused INTEGER NOT NULL DEFAULT 0  -- quantas recusas já havia nessa hora
    );
  `);
  // Só uma vez por banco (user_version marca): um admin apagado de propósito não volta sozinho.
  if (db.pragma('user_version', { simple: true }) < 1) {
    db.prepare(`
      INSERT INTO idle_admins (username, password_hash, session_key)
      SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM idle_admins)
    `).run(firstAdmin.username, firstAdmin.passwordHash, crypto.randomBytes(32).toString('hex'));
    db.pragma('user_version = 1');
  }
  // Quem já jogava fica com o nickname que tinha. Se dois tinham o mesmo, vale a conta mais antiga; a outra escolhe um novo ao abrir o jogo.
  if (db.pragma('user_version', { simple: true }) < 2) {
    const keep = db.prepare('INSERT OR IGNORE INTO idle_nicks (player_id, nick, nick_key) VALUES (?, ?, ?)');
    db.transaction(() => {
      for (const { id, raw } of db.prepare("SELECT player_id AS id, json_extract(data, '$.nick') AS raw FROM idle_saves WHERE data IS NOT NULL ORDER BY player_id").all()) {
        const nick = cleanNick(raw);
        if (nick) keep.run(id, nick, nickKey(nick));
      }
      db.pragma('user_version = 2');
    })();
  }
  // O PvP deixou de ser por semana e contra times gravados: os pontos continuam, e o resto sai.
  if (db.prepare("SELECT 1 FROM pragma_table_info('idle_arena') WHERE name = 'points'").get()) {
    db.exec(`ALTER TABLE idle_arena RENAME COLUMN points TO rating;
      ALTER TABLE idle_arena ADD COLUMN wins INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE idle_arena ADD COLUMN losses INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE idle_arena DROP COLUMN arena; ALTER TABLE idle_arena DROP COLUMN fights; ALTER TABLE idle_arena DROP COLUMN week;`);
  }
  if (!db.prepare("SELECT 1 FROM pragma_table_info('idle_arena') WHERE name = 'thief_times'").get()) db.exec('ALTER TABLE idle_arena ADD COLUMN thief_times INTEGER NOT NULL DEFAULT 0');
  if (!db.prepare("SELECT 1 FROM pragma_table_info('idle_titles') WHERE name = 'icon'").get()) db.exec("ALTER TABLE idle_titles ADD COLUMN icon TEXT NOT NULL DEFAULT ''");
  // Quem já tinha vencido semanas da Arena antes de haver a conta começa com as que ainda estavam guardadas.
  if (!hadFeats) db.exec("INSERT INTO idle_feats (player_id, skin, wins) SELECT player_id, 'champion', COUNT(*) FROM idle_colosseum_winners GROUP BY player_id");
  // De onde veio cada item da fila: '' é presente do admin; os outros, da Invasão (arena.js), do Mercado (market.js) e da guilda (guilds.js).
  if (!db.prepare("SELECT 1 FROM pragma_table_info('idle_gifts') WHERE name = 'source'").get()) db.exec("ALTER TABLE idle_gifts ADD COLUMN source TEXT NOT NULL DEFAULT ''");
  db.prepare("DELETE FROM idle_gifts WHERE source <> '' AND delivered_at < datetime('now', ?)").run(`-${RAID_DAYS} days`);
  for (const table of ['idle_raids', 'idle_duels', 'idle_pvp']) db.prepare(`DELETE FROM ${table} WHERE at < ?`).run(Date.now() - RAID_DAYS * 24 * 60 * 60 * 1000);
  db.prepare(`DELETE FROM idle_admin_log WHERE created_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
  // 1: o voto ainda espera outro para completar um Orbe (idlehub.js). Os de antes já foram pagos.
  if (!db.prepare("SELECT 1 FROM pragma_table_info('idle_votes') WHERE name = 'waiting'").get()) db.exec('ALTER TABLE idle_votes ADD COLUMN waiting INTEGER NOT NULL DEFAULT 0');
  const ago = (days) => Date.now() - days * 24 * 60 * 60 * 1000;
  db.prepare("DELETE FROM idle_orders WHERE (status = 'open' AND at < ?) OR at < ?").run(ago(OPEN_DAYS), ago(ORDER_YEARS * 366));
  db.prepare('DELETE FROM idle_votes WHERE at < ?').run(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000);
  // O cofre, a guerra e o chefe das reservas (guildWar.js) vieram depois das guildas.
  const grow = (table, columns) => {
    const have = db.prepare(`SELECT name FROM pragma_table_info('${table}')`).pluck().all();
    for (const [name, type] of Object.entries(columns)) if (!have.includes(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
  };
  const hadSquad = db.prepare("SELECT 1 FROM pragma_table_info('idle_guild_people') WHERE name = 'squad'").get();
  const number = 'INTEGER NOT NULL DEFAULT 0';
  // bank: pontos no cofre; banks: quantas vezes encheu; boost: até quando vale; banker: quem completou; gp: pontos de guerra do mês;
  // rank e raid: bônus em %; enrolled: vai à guerra; min_level: nível para entrar.
  grow('idle_guilds', { bank: number, banks: number, boost: number, banker: 'INTEGER', gp: number, rank: number, raid: number, raid_until: number, enrolled: 'INTEGER NOT NULL DEFAULT 1', min_level: number });
  grow('idle_guild_bank', { coins: number }); // 1: pago com moedas
  db.exec('CREATE INDEX IF NOT EXISTS idx_idle_guild_bank_person ON idle_guild_bank(player_id, at)');
  grow('idle_guild_people', { squad: number, wars: number }); // squad: está no time; wars: guerras em que lutou no mês
  if (!hadSquad) db.exec('UPDATE idle_guild_people SET squad = 1 WHERE role = 2 AND guild_id IS NOT NULL');
  db.prepare('DELETE FROM idle_guild_days WHERE day < ?').run(Math.floor(ago(KEEP_DAYS) / (24 * 60 * 60 * 1000)));
  // Onde o bônus vale (bonuses.js): '' é em todo lugar.
  if (!db.prepare("SELECT 1 FROM pragma_table_info('idle_bonuses') WHERE name = 'places'").get()) db.exec("ALTER TABLE idle_bonuses ADD COLUMN places TEXT NOT NULL DEFAULT ''");
  db.prepare('DELETE FROM idle_bonuses WHERE ends_at < ?').run(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000);
  db.prepare(`DELETE FROM idle_friends WHERE accepted = 0 AND created_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
  db.prepare(`DELETE FROM idle_tickets WHERE answered_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
  db.prepare(`DELETE FROM idle_gifts WHERE delivered_at < datetime('now', ?)`).run(`-${KEEP_DAYS} days`);
}

// O valor de session de uma conta reiniciada: nenhuma aba tem esse, então a que estava aberta para de gravar.
const RESET_SESSION = 'reset';
// E o de uma conta que o admin mudou: a aba aberta também para, para não gravar o progresso de antes por cima.
const CHANGED_SESSION = 'changed';

module.exports = { prepareSchema, RESET_SESSION, CHANGED_SESSION };

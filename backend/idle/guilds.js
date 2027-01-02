// Guildas do Palidle: membros e cargos, convites e pedidos, doações, metas da semana, nível com bônus e a conversa.
//
// Os números vêm do progresso já conferido por guard.js (note) e de moedas tiradas do progresso gravado aqui mesmo: nada do que o
// navegador diz conta. As pessoas são citadas só pelo nickname. Quem está na mesma guilda vê nickname, nível, personagem, contribuição e se
// a pessoa está online ou há quantos dias não joga; quem está fora vê só o nome, a bandeira, o texto, o nível, os pontos, a força somada e o
// número de membros. Os Orbes doados ao cofre são tirados do progresso gravado, e a guilda inteira vê quem doou quanto.
// A conversa fica na memória, no máximo por CHAT_MS, como a do chat Global.
const express = require('express');
const rateLimit = require('express-rate-limit');
const { cleanNick, nickKey } = require('./nicks');
const { cleanText } = require('./support');
const { dayNow, weekNow } = require('./ranking');
const { createGuildWar, createPerks } = require('./guildWar');

const DAY = 24 * 60 * 60 * 1000;
const SHOWN = 60; // guildas na lista
const HISTORY = 30; // doações ao cofre na lista
const SORTS = { gp: 'place', people: 'people DESC, place', power: 'power DESC, place', level: 'points DESC, place' };
const ASKS_MINE = 5; // pedidos de entrada ao mesmo tempo, por pessoa
const ASKS_GUILD = 50; // pedidos e convites ao mesmo tempo, por guilda
const CHAT_MS = 2 * 60 * 60 * 1000;
const CHAT_KEPT = 50;
const CHAT_LIMIT = [8, 10 * 1000]; // mensagens em quanto tempo, por conta
const RESERVED = /admin|moderador|moderator|palidle|suporte|support|staff/;

const fail = (status, code) => { throw Object.assign(new Error(code), { status, code }); };
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const line = (raw, max) => cleanText(raw).replace(/\s+/g, ' ').slice(0, max);

const RANKED = 'ORDER BY role DESC, joined_at, player_id';

// Tira a conta da guilda. Se era quem lidera, passa para a pessoa de maior cargo e mais antiga; sem ninguém, a guilda acaba.
function createLeave(db) {
  const rowOf = db.prepare('SELECT * FROM idle_guild_people WHERE player_id = ? AND guild_id IS NOT NULL');
  const out = db.prepare('UPDATE idle_guild_people SET guild_id = NULL, role = 0, defeated = 0, captured = 0, donated = 0, total = 0, squad = 0, wars = 0 WHERE player_id = ?');
  const heir = db.prepare(`SELECT player_id FROM idle_guild_people WHERE guild_id = ? ${RANKED} LIMIT 1`).pluck();
  const crown = db.prepare('UPDATE idle_guild_people SET role = 2 WHERE player_id = ?');
  const empty = db.prepare('UPDATE idle_guild_people SET guild_id = NULL, role = 0, defeated = 0, captured = 0, donated = 0, total = 0, squad = 0, wars = 0 WHERE guild_id = ?');
  const noAsks = db.prepare('DELETE FROM idle_guild_asks WHERE guild_id = ?');
  const drop = db.prepare('DELETE FROM idle_guilds WHERE id = ?');
  // O cofre que não encheu volta para quem doou.
  const waiting = db.prepare('SELECT b.player_id AS id, SUM(b.amount * (b.coins = 0)) AS orbs, SUM(b.amount * b.coins) AS coins FROM idle_guild_bank b JOIN idle_guilds g ON g.id = b.guild_id WHERE b.guild_id = ? AND b.bank = g.banks GROUP BY b.player_id');
  const giveBack = db.prepare("INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, '', 'guildReturn')");
  const noHistory = ['idle_guild_bank', 'idle_guild_days'].map((table) => db.prepare(`DELETE FROM ${table} WHERE guild_id = ?`));
  let price = 0; // quantas moedas vale um ponto do cofre
  const ready = import('../../frontend/src/idle/guildWarRules.js').then(({ BANK_COINS }) => { price = BANK_COINS; });
  ready.catch((err) => console.error('[idle] cofre das guildas:', err.message));
  function dissolve(guildId) {
    for (const { id, orbs, coins } of waiting.all(guildId)) {
      const items = [{ kind: 'orb', amount: orbs }, { kind: 'coins', amount: coins * price }].filter(({ amount }) => amount > 0);
      if (items.length > 0) giveBack.run(id, JSON.stringify(items));
    }
    noHistory.forEach((one) => one.run(guildId));
    empty.run(guildId);
    noAsks.run(guildId);
    drop.run(guildId);
  }
  function leave(playerId) {
    const row = rowOf.get(playerId);
    if (!row) return;
    out.run(playerId);
    const next = heir.get(row.guild_id);
    if (next === undefined) dissolve(row.guild_id);
    else if (row.role === 2) crown.run(next);
  }
  return { leave, dissolve };
}

function createGuilds(db, banOf, isOnline, tagOf = () => null) {
  let r = null;
  const ready = Promise.all(['balance', 'guildRules', 'guildWarRules', 'missionRules'].map((name) => import(`../../frontend/src/idle/${name}.js`))).then((parts) => { r = Object.assign({}, ...parts); });
  ready.catch((err) => console.error('[idle] guildas desligadas:', err.message));
  const { leave, dissolve } = createLeave(db);
  const perksOf = createPerks(db);
  const war = createGuildWar(db, banOf);

  const saveRow = db.prepare('SELECT session, data FROM idle_saves WHERE player_id = ?');
  const setData = db.prepare('UPDATE idle_saves SET data = ? WHERE player_id = ?');
  const addGift = db.prepare("INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, '', 'guildPrize')");
  const idOf = db.prepare('SELECT player_id FROM idle_nicks WHERE nick_key = ?').pluck();
  const nickOf = db.prepare('SELECT nick FROM idle_nicks WHERE player_id = ?').pluck();

  const guildById = db.prepare('SELECT * FROM idle_guilds WHERE id = ?');
  const addGuild = db.prepare('INSERT INTO idle_guilds (name, name_key, tag, tag_key, emblem, about, open, week, size, created_at) VALUES (@name, @nameKey, @tag, @tagKey, @emblem, @about, @open, @week, 1, @now)');
  const editGuild = db.prepare('UPDATE idle_guilds SET emblem = @emblem, about = @about, open = @open, min_level = @minLevel WHERE id = @id');
  const setNotice = db.prepare('UPDATE idle_guilds SET notice = ? WHERE id = ?');
  const newWeek = db.prepare('UPDATE idle_guilds SET week = @week, size = @size, defeated = 0, captured = 0, donated = 0, reached = 0 WHERE id = @id');
  const grow = db.prepare('UPDATE idle_guilds SET defeated = defeated + @defeated, captured = captured + @captured, donated = donated + @donated, points = points + @points WHERE id = @id');
  const reach = db.prepare('UPDATE idle_guilds SET reached = @reached, points = points + @points WHERE id = @id');

  const personOf = db.prepare('SELECT * FROM idle_guild_people WHERE player_id = ?');
  const countOf = db.prepare('SELECT COUNT(*) FROM idle_guild_people WHERE guild_id = ?').pluck();
  const enter = db.prepare(`INSERT INTO idle_guild_people (player_id, guild_id, role, joined_at, squad) VALUES (@id, @guild, @role, @now, @squad)
    ON CONFLICT(player_id) DO UPDATE SET guild_id = excluded.guild_id, role = excluded.role, joined_at = excluded.joined_at, squad = excluded.squad, defeated = 0, captured = 0, donated = 0, total = 0, wars = 0`);
  const setRole = db.prepare('UPDATE idle_guild_people SET role = ? WHERE player_id = ?');
  const personWeek = db.prepare('UPDATE idle_guild_people SET week = @week, defeated = 0, captured = 0, donated = 0, claimed = 0 WHERE player_id = @id');
  const help = db.prepare('UPDATE idle_guild_people SET defeated = defeated + @defeated, captured = captured + @captured, donated = donated + @donated, total = total + @points WHERE player_id = @id');
  const setGiven = db.prepare('UPDATE idle_guild_people SET day = ?, given = ? WHERE player_id = ?');
  const setClaimed = db.prepare('UPDATE idle_guild_people SET claimed = ? WHERE player_id = ?');
  const members = db.prepare(`
    SELECT p.*, n.nick, CAST(strftime('%s', s.updated_at) AS INTEGER) * 1000 AS seen,
      json_extract(s.data, '$.level') AS level, json_extract(s.data, '$.trainer') AS trainer, json_extract(s.data, '$.look') AS look, json_extract(s.data, '$.worn') AS worn, COALESCE(a.team, 0) AS power
    FROM idle_guild_people p JOIN idle_nicks n ON n.player_id = p.player_id LEFT JOIN idle_saves s ON s.player_id = p.player_id LEFT JOIN idle_arena a ON a.player_id = p.player_id
    WHERE p.guild_id = ? ${RANKED}`);

  const askOf = db.prepare('SELECT * FROM idle_guild_asks WHERE guild_id = ? AND player_id = ?');
  const addAsk = db.prepare('INSERT INTO idle_guild_asks (guild_id, player_id, invited, at) VALUES (@guild, @id, @invited, @now)');
  const dropAsk = db.prepare('DELETE FROM idle_guild_asks WHERE guild_id = ? AND player_id = ?');
  const dropAsks = db.prepare('DELETE FROM idle_guild_asks WHERE player_id = ?');
  const oldAsks = db.prepare('DELETE FROM idle_guild_asks WHERE at < ?');
  const countAsks = db.prepare('SELECT COUNT(*) FROM idle_guild_asks WHERE guild_id = ?').pluck();
  const countAsked = db.prepare('SELECT COUNT(*) FROM idle_guild_asks WHERE guild_id = ? AND invited = 0').pluck();
  const countMine = db.prepare('SELECT COUNT(*) FROM idle_guild_asks WHERE player_id = ? AND invited = ?').pluck();
  const asksOf = db.prepare("SELECT n.nick, a.invited, json_extract(s.data, '$.level') AS level FROM idle_guild_asks a JOIN idle_nicks n ON n.player_id = a.player_id LEFT JOIN idle_saves s ON s.player_id = a.player_id WHERE a.guild_id = ? ORDER BY a.at");
  const counted = `g.*, (SELECT COUNT(*) FROM idle_guild_people p WHERE p.guild_id = g.id) AS people,
    (SELECT COALESCE(SUM(a.team), 0) FROM idle_guild_people p JOIN idle_arena a ON a.player_id = p.player_id WHERE p.guild_id = g.id) AS power`;
  const asksBy = db.prepare(`SELECT ${counted}, a.invited FROM idle_guild_asks a JOIN idle_guilds g ON g.id = a.guild_id WHERE a.player_id = ? ORDER BY a.at DESC`);
  const found = Object.fromEntries(Object.entries(SORTS).map(([sort, order]) => [sort, db.prepare(`
    SELECT * FROM (SELECT ${counted}, ROW_NUMBER() OVER (ORDER BY g.gp DESC, g.points DESC, g.id) AS place FROM idle_guilds g)
    WHERE name_key LIKE @q ESCAPE '\\' OR tag_key = @tag ORDER BY ${order} LIMIT ${SHOWN}`)]));
  const countGuilds = db.prepare('SELECT COUNT(*) FROM idle_guilds').pluck();
  const placeOf = db.prepare('SELECT COUNT(*) + 1 FROM idle_guilds WHERE (gp, points) > (@gp, @points) OR ((gp, points) = (@gp, @points) AND id < @id)').pluck();

  // O cofre
  const addOrbs = db.prepare('INSERT INTO idle_guild_bank (guild_id, player_id, amount, bank, full, at, coins) VALUES (@guild, @id, @amount, @bank, @full, @now, @coins)');
  const setBank = db.prepare('UPDATE idle_guilds SET bank = @orbs WHERE id = @guild');
  const fillBank = db.prepare('UPDATE idle_guilds SET bank = 0, banks = banks + 1, banker = @id, boost = @until WHERE id = @guild');
  const givenSince = db.prepare('SELECT COALESCE(SUM(amount), 0) FROM idle_guild_bank WHERE player_id = ? AND at >= ?').pluck();
  const bankToday = (id) => givenSince.get(id, r.claimStart(Date.now()));
  const donors = db.prepare('SELECT n.nick, SUM(b.amount) AS amount FROM idle_guild_bank b LEFT JOIN idle_nicks n ON n.player_id = b.player_id WHERE b.guild_id = ? AND b.bank = ? GROUP BY b.player_id ORDER BY amount DESC, MIN(b.id)');
  const gifts = db.prepare(`SELECT b.id, n.nick, b.amount, b.coins, b.full, b.at FROM idle_guild_bank b LEFT JOIN idle_nicks n ON n.player_id = b.player_id WHERE b.guild_id = ? ORDER BY b.id DESC LIMIT ${HISTORY}`);
  const oldGifts = db.prepare('DELETE FROM idle_guild_bank WHERE guild_id = ? AND bank < ? AND at < ?');

  // A guerra
  const setSquad = db.prepare('UPDATE idle_guild_people SET squad = ? WHERE player_id = ?');
  const clearSquad = db.prepare('UPDATE idle_guild_people SET squad = 0 WHERE guild_id = ?');
  const countSquad = db.prepare('SELECT COUNT(*) FROM idle_guild_people WHERE guild_id = ? AND squad = 1').pluck();
  const setEnrolled = db.prepare('UPDATE idle_guilds SET enrolled = ? WHERE id = ?');
  const lastDay = db.prepare('SELECT * FROM idle_guild_days WHERE guild_id = ? ORDER BY day DESC LIMIT 1');
  const warDay = db.prepare('SELECT MAX(day) FROM idle_guild_days WHERE place IS NOT NULL').pluck();
  const standings = db.prepare('SELECT g.id, g.name, g.tag, g.emblem, d.place, d.killed, d.lost, d.survive, d.defeat FROM idle_guild_days d JOIN idle_guilds g ON g.id = d.guild_id WHERE d.day = ? AND d.place IS NOT NULL ORDER BY d.place');
  const fightsOf = db.prepare(`SELECT f.*, a.nick AS aNick, b.nick AS bNick, ga.tag AS aTag, gb.tag AS bTag FROM idle_guild_fights f
    LEFT JOIN idle_nicks a ON a.player_id = f.a_id LEFT JOIN idle_nicks b ON b.player_id = f.b_id LEFT JOIN idle_guilds ga ON ga.id = f.a_guild LEFT JOIN idle_guilds gb ON gb.id = f.b_guild
    WHERE (f.a_guild = @guild OR f.b_guild = @guild) AND (@id IS NULL OR f.id = @id) ORDER BY f.id`);

  // ---- Leitura. A semana vira na primeira vez que alguém mexe na guilda.
  function guildNow(id) {
    const guild = guildById.get(id);
    if (guild.week === weekNow()) return guild;
    newWeek.run({ id, week: weekNow(), size: countOf.get(id) });
    return guildById.get(id);
  }
  function personNow(id) {
    const person = personOf.get(id);
    if (!person || person.week === weekNow()) return person;
    personWeek.run({ id, week: weekNow() });
    return personOf.get(id);
  }
  const inGuild = (me) => {
    const person = personNow(me);
    if (!person?.guild_id) fail(409, 'guild_none');
    return { person, guild: guildNow(person.guild_id) };
  };
  function asRole(me, role) {
    const mine = inGuild(me);
    if (mine.person.role < role) fail(403, 'guild_role');
    return mine;
  }
  function other(nickRaw) {
    const nick = cleanNick(nickRaw);
    const id = nick && idOf.get(nickKey(nick));
    if (!id) fail(404, 'friend_unknown');
    return id;
  }
  function mate(guildId, nick) {
    const row = personNow(other(nick));
    if (row?.guild_id !== guildId) fail(404, 'guild_left');
    return row;
  }

  // Pontos para a guilda, e a conta de cada meta. Quem fecha uma meta dá GOAL_POINTS uma vez.
  function contribute(person, amounts) {
    const all = { defeated: 0, captured: 0, donated: 0, ...amounts };
    const points = all.defeated / r.KILLS_POINT + all.captured / r.CATCHES_POINT + all.donated;
    help.run({ ...all, points, id: person.player_id });
    guildNow(person.guild_id);
    grow.run({ ...all, points, id: person.guild_id });
    const guild = guildById.get(person.guild_id);
    const reached = r.GOALS.reduce((bits, goal, n) => (guild[goal.id] >= r.targetOf(goal, guild.size) ? bits | (1 << n) : bits), guild.reached);
    const news = [...reached.toString(2)].filter((bit) => bit === '1').length - [...guild.reached.toString(2)].filter((bit) => bit === '1').length;
    if (news > 0) reach.run({ id: guild.id, reached, points: news * r.GOAL_POINTS });
  }

  // Chamado a cada gravação aceita (routes.js), na mesma transação.
  function note(playerId, prev, next) {
    if (!r || !prev) return;
    const row = personOf.get(playerId);
    if (!row?.guild_id) return;
    const caught = (save) => Object.values(save.caught ?? {}).reduce((sum, n) => sum + n, 0);
    const defeated = Math.max(0, (next.defeated ?? 0) - (prev.defeated ?? 0));
    const captured = Math.max(0, caught(next) - caught(prev));
    if (defeated + captured > 0) contribute(personNow(playerId), { defeated, captured });
  }

  const claimable = (guild, person) => (r.helpedIn(person) ? r.GOALS.filter((_, n) => guild.reached & (1 << n) && !(person.claimed & (1 << n))).length : 0);

  // Os bônus, para o jogo aplicar; guard.js lê os mesmos.
  const perksShown = (me) => {
    const { boost, rank, raid, raidUntil } = perksOf(me);
    return { boost, rank, raid, raidUntil };
  };

  // O resumo que vai com cada gravação: o que aparece fora da janela da guilda.
  function card(me) {
    if (!r) return { guild: null, news: 0 };
    const person = personNow(me);
    if (!person?.guild_id) return { guild: null, news: countMine.get(me, 1) };
    const guild = guildNow(person.guild_id);
    return {
      guild: { id: guild.id, name: guild.name, tag: guild.tag, emblem: JSON.parse(guild.emblem), level: r.levelOf(guild.points).level, perks: perksShown(me) },
      news: claimable(guild, person) + (person.role >= r.OFFICER ? countAsked.get(guild.id) : 0)
    };
  }

  // O que qualquer pessoa vê de uma guilda.
  const outside = (guild) => ({ id: guild.id, name: guild.name, tag: guild.tag, emblem: JSON.parse(guild.emblem), about: guild.about, open: guild.open === 1, minLevel: guild.min_level, gp: guild.gp, power: guild.power, boosted: guild.boost > Date.now(), level: r.levelOf(guild.points).level, people: guild.people, seats: r.seatsAt(r.levelOf(guild.points).level), ...(guild.place && { place: guild.place }) });

  function view(me) {
    oldAsks.run(Date.now() - r.ASK_DAYS * DAY);
    const person = personNow(me);
    if (!person?.guild_id) {
      const asks = asksBy.all(me);
      return { ...card(me), full: null, invites: asks.filter((one) => one.invited).map(outside), asked: asks.filter((one) => !one.invited).map(({ id }) => id) };
    }
    const guild = guildNow(person.guild_id);
    const people = members.all(guild.id);
    const squad = people.filter((one) => one.squad === 1);
    const officer = person.role >= r.OFFICER;
    const leader = people.find((one) => one.role === r.LEADER);
    const asks = officer ? asksOf.all(guild.id) : [];
    const thisWeek = (one, key) => (one.week === guild.week ? one[key] : 0);
    const points = (one) => Math.floor(thisWeek(one, 'defeated') / r.KILLS_POINT + thisWeek(one, 'captured') / r.CATCHES_POINT + thisWeek(one, 'donated'));
    return {
      ...card(me),
      full: {
        ...outside({ ...guild, people: people.length, power: people.reduce((sum, one) => sum + one.power, 0) }), notice: guild.notice, points: Math.floor(guild.points), place: placeOf.get(guild), size: guild.size,
        week: { defeated: guild.defeated, captured: guild.captured, donated: guild.donated },
        bank: bankOf(guild),
        war: { enrolled: guild.enrolled === 1, left: r.warLeft(Date.now()), squad: squad.length, power: squad.reduce((sum, one) => sum + one.power, 0), boss: r.raidBossOf(r.warDay(Date.now()) + 1), last: dayOf(guild.id), rank: guild.rank, raid: guild.raid_until > Date.now() ? guild.raid : 0 },
        members: people.map((one) => ({ nick: one.nick, squad: one.squad === 1, wars: one.wars, power: one.power, days: Math.max(0, Math.floor((Date.now() - (one.seen ?? one.joined_at)) / DAY)), role: one.role, level: one.level ?? 1, trainer: one.trainer, look: one.look && JSON.parse(one.look), worn: one.worn && JSON.parse(one.worn), online: isOnline(one.player_id), week: points(one), total: Math.floor(one.total), me: one.player_id === me })),
        asks: asks.filter((one) => !one.invited).map(({ nick, level }) => ({ nick, level: level ?? 1 })),
        invited: asks.filter((one) => one.invited).map(({ nick }) => nick)
      },
      me: {
        role: person.role, squad: person.squad === 1, wars: person.wars, defeated: person.defeated, captured: person.captured, donated: person.donated, helped: r.helpedIn(person),
        banked: bankToday(me),
        given: person.day === dayNow() ? person.given : 0, claimed: r.GOALS.filter((_, n) => person.claimed & (1 << n)).map(({ id }) => id), reached: r.GOALS.filter((_, n) => guild.reached & (1 << n)).map(({ id }) => id),
        canLead: person.role === r.OFFICER && away(leader)
      }
    };
  }
  function bankOf(guild) {
    const now = Date.now();
    oldGifts.run(guild.id, guild.banks, now - r.HISTORY_DAYS * DAY);
    return {
      orbs: guild.bank, banks: guild.banks, banker: guild.banker && (nickOf.get(guild.banker) ?? null),
      donors: donors.all(guild.id, guild.banks).map(({ nick, amount }) => ({ nick: nick ?? '?', amount })),
      history: gifts.all(guild.id).map(({ id, nick, amount, coins, full, at }) => ({ id, nick: nick ?? '?', amount, coins: coins === 1, full: full === 1, minutes: Math.max(0, Math.floor((now - at) / 60000)) }))
    };
  }
  function dayOf(guildId) {
    const row = lastDay.get(guildId);
    if (!row) return null;
    const { day, guild_id: _, ...rest } = row;
    return { ...rest, days: r.warDay(Date.now()) - day };
  }
  // A última guerra: a classificação e as lutas desta guilda. setup, só quando alguém vai assistir.
  function warView(guildId) {
    const day = warDay.get();
    return {
      standings: day === null ? [] : standings.all(day).map(({ id, emblem, ...one }) => ({ ...one, emblem: JSON.parse(emblem), mine: id === guildId })),
      fights: fightsOf.all({ guild: guildId, id: null }).map((one) => fightView(one, guildId))
    };
  }
  function fightView(one, guildId) {
    const side = one.a_guild === guildId ? 0 : 1;
    const names = [{ nick: one.aNick ?? '?', tag: one.aTag ?? '?' }, { nick: one.bNick ?? '?', tag: one.bTag ?? '?' }];
    const downs = [one.a_down, one.b_down];
    return { id: one.id, boss: one.b_guild === null, side, mine: names[side], foe: names[1 - side], won: one.winner === side, killed: downs[1 - side], lost: downs[side], taken: one.taken };
  }
  const away = (leader) => Boolean(banOf(leader.player_id)) || Date.now() - (leader.seen ?? 0) > r.LEADER_AWAY * DAY;

  function join(guild, playerId, role = 0) {
    if (countOf.get(guild.id) >= r.seatsAt(r.levelOf(guild.points).level)) fail(409, 'guild_full');
    personNow(playerId);
    enter.run({ id: playerId, guild: guild.id, role, now: Date.now(), squad: role === r.LEADER ? 1 : 0 });
    dropAsks.run(playerId);
  }

  // O progresso gravado, só para a aba que está jogando agora: criar e doar gastam moedas (ver market.js).
  function pay(me, session, { coins = 0, orbs = 0 }, level = 1) {
    const row = saveRow.get(me);
    if (!row?.data || typeof session !== 'string' || row.session !== session) fail(409, 'opened_elsewhere');
    const save = JSON.parse(row.data);
    if (save.level < level) fail(409, 'guild_level');
    if (save.coins < coins) fail(409, 'market_poor');
    if ((save.orbs ?? 0) < orbs) fail(409, 'guild_orbs');
    save.coins -= coins;
    save.orbs = (save.orbs ?? 0) - orbs;
    setData.run(JSON.stringify(save), me);
  }
  const levelOf = (id) => JSON.parse(saveRow.get(id)?.data ?? '{}').level;
  const textKey = (text) => nickKey(text).replaceAll(' ', '');

  const ACTIONS = {
    create(me, { session, name: rawName, tag: rawTag, emblem, about, open }) {
      if (personOf.get(me)?.guild_id) fail(409, 'guild_already');
      const [name, tag] = [r.cleanName(rawName), r.cleanTag(rawTag)];
      if (!name || RESERVED.test(textKey(name))) fail(400, 'guild_name');
      if (!tag || RESERVED.test(textKey(tag))) fail(400, 'guild_tag');
      if (!nickOf.get(me)) fail(409, 'invalid_nick');
      pay(me, session, { coins: r.GUILD_COST }, r.GUILD_LEVEL);
      let id;
      try {
        id = addGuild.run({ name, nameKey: textKey(name), tag, tagKey: textKey(tag), emblem: JSON.stringify(r.cleanEmblem(emblem)), about: line(about, r.ABOUT_MAX), open: open === true ? 1 : 0, week: weekNow(), now: Date.now() }).lastInsertRowid;
      } catch (err) {
        if (err.code !== 'SQLITE_CONSTRAINT_UNIQUE') throw err;
        fail(409, err.message.includes('tag_key') ? 'guild_tag_taken' : 'guild_name_taken');
      }
      join(guildById.get(id), me, r.LEADER);
    },
    // Entra na hora se a guilda é aberta ou se a pessoa foi convidada; senão, vira um pedido.
    join(me, { id }) {
      if (personOf.get(me)?.guild_id) fail(409, 'guild_already');
      const guild = guildById.get(Number(id) || 0) ?? fail(404, 'guild_gone');
      const ask = askOf.get(guild.id, me);
      if (!ask?.invited && guild.min_level > (levelOf(me) ?? 1)) fail(409, 'guild_min');
      if (guild.open || ask?.invited) return join(guild, me);
      if (ask) return undefined;
      if (!nickOf.get(me)) fail(409, 'invalid_nick');
      if (countMine.get(me, 0) >= ASKS_MINE) fail(409, 'guild_asks');
      if (countAsks.get(guild.id) >= ASKS_GUILD) fail(409, 'guild_busy');
      return void addAsk.run({ guild: guild.id, id: me, invited: 0, now: Date.now() });
    },
    // Desiste do pedido ou recusa o convite.
    decline: (me, { id }) => { dropAsk.run(Number(id) || 0, me); },
    invite(me, { nick }) {
      const { guild } = asRole(me, r.OFFICER);
      const id = other(nick);
      const row = personOf.get(id);
      if (row?.guild_id === guild.id) fail(409, 'guild_mate');
      if (row?.guild_id) fail(409, 'guild_taken');
      const ask = askOf.get(guild.id, id);
      if (ask?.invited) fail(409, 'friend_waiting');
      if (ask) return join(guild, id); // a pessoa já tinha pedido
      if (countAsks.get(guild.id) >= ASKS_GUILD) fail(409, 'guild_busy');
      return void addAsk.run({ guild: guild.id, id, invited: 1, now: Date.now() });
    },
    accept(me, { nick }) {
      const { guild } = asRole(me, r.OFFICER);
      const id = other(nick);
      if (askOf.get(guild.id, id)?.invited !== 0) fail(404, 'request_gone');
      join(guild, id);
    },
    // Recusa um pedido ou cancela um convite.
    refuse(me, { nick }) { dropAsk.run(asRole(me, r.OFFICER).guild.id, other(nick)); },
    kick(me, { nick }) {
      const { person, guild } = asRole(me, r.OFFICER);
      const target = mate(guild.id, nick);
      if (target.role >= person.role) fail(403, 'guild_role');
      leave(target.player_id);
    },
    role(me, { nick, role }) {
      const { guild } = asRole(me, r.LEADER);
      const target = mate(guild.id, nick);
      if (target.player_id === me || ![r.MEMBER, r.OFFICER].includes(role)) fail(400, 'guild_role');
      setRole.run(role, target.player_id);
    },
    // Passa a liderança; quem liderava vira oficial.
    lead(me, { nick }) {
      const { guild } = asRole(me, r.LEADER);
      const target = mate(guild.id, nick);
      if (target.player_id === me) fail(400, 'guild_role');
      setRole.run(r.OFFICER, me);
      setRole.run(r.LEADER, target.player_id);
    },
    // Um oficial assume quando quem lidera sumiu ou foi suspenso.
    takeover(me) {
      const { guild, person } = asRole(me, r.OFFICER);
      const leader = members.all(guild.id).find((one) => one.role === r.LEADER);
      if (person.role === r.LEADER || !away(leader)) fail(403, 'guild_role');
      setRole.run(r.OFFICER, leader.player_id);
      setRole.run(r.LEADER, me);
    },
    leave(me) {
      const { person, guild } = inGuild(me);
      if (person.role === r.LEADER && countOf.get(guild.id) > 1) fail(409, 'guild_leader');
      leave(me);
    },
    dissolve(me, { name }) {
      const { guild } = asRole(me, r.LEADER);
      if (name !== guild.name) fail(400, 'guild_confirm');
      dissolve(guild.id);
    },
    edit(me, { emblem, about, open, minLevel }) {
      const { guild } = asRole(me, r.LEADER);
      editGuild.run({ id: guild.id, emblem: JSON.stringify(r.cleanEmblem(emblem)), about: line(about, r.ABOUT_MAX), open: open === true ? 1 : 0, minLevel: r.cleanMin(minLevel) });
    },
    notice(me, { text }) { setNotice.run(line(text, r.NOTICE_MAX), asRole(me, r.OFFICER).guild.id); },
    donate(me, { session, points }) {
      const { person } = inGuild(me);
      if (!r.DONATIONS.includes(points)) fail(400, 'guild_donation');
      const given = person.day === dayNow() ? person.given : 0;
      if (given + points > r.DONATE_DAY) fail(409, 'guild_donated');
      pay(me, session, { coins: points * r.COINS_POINT });
      setGiven.run(dayNow(), given + points, me);
      contribute(person, { donated: points });
    },
    // Orbes ou moedas para o cofre, em pontos. Quem completa liga o Boost; se já há um valendo, os dias somam.
    bank(me, { session, points, coins }) {
      const { guild } = inGuild(me);
      if (!Number.isInteger(points) || points < 1 || points > r.BANK - guild.bank) fail(409, 'guild_bank');
      if (points + bankToday(me) > r.BANK_DAY) fail(409, 'guild_bankDay');
      const inCoins = coins === true;
      pay(me, session, inCoins ? { coins: points * r.BANK_COINS } : { orbs: points });
      const now = Date.now();
      const full = guild.bank + points === r.BANK;
      addOrbs.run({ guild: guild.id, id: me, amount: points, bank: guild.banks, full: full ? 1 : 0, now, coins: inCoins ? 1 : 0 });
      if (full) fillBank.run({ guild: guild.id, id: me, until: Math.max(now, guild.boost) + r.BANK_DAYS * DAY });
      else setBank.run({ guild: guild.id, orbs: guild.bank + points });
    },
    // Põe alguém no time da guerra ou manda para as reservas.
    squad(me, { nick, on }) {
      const { guild } = asRole(me, r.OFFICER);
      const target = mate(guild.id, nick);
      if (on === true && target.squad !== 1 && countSquad.get(guild.id) >= r.SQUAD) fail(409, 'guild_squad');
      setSquad.run(on === true ? 1 : 0, target.player_id);
    },
    // Os mais fortes no time.
    fill(me) {
      const { guild } = asRole(me, r.OFFICER);
      clearSquad.run(guild.id);
      [...members.all(guild.id)].sort((a, b) => b.power - a.power || a.player_id - b.player_id).slice(0, r.SQUAD).forEach((one) => setSquad.run(1, one.player_id));
    },
    enroll(me, { on }) { setEnrolled.run(on === true ? 1 : 0, asRole(me, r.OFFICER).guild.id); },
    // O prêmio de uma meta, uma vez por semana, mesmo trocando de guilda.
    prize(me, { goal }) {
      const { person, guild } = inGuild(me);
      const bit = 1 << r.GOALS.findIndex(({ id }) => id === goal);
      if (!r.GOALS.some(({ id }) => id === goal) || !(guild.reached & bit)) fail(409, 'guild_goal');
      if (!r.helpedIn(person)) fail(409, 'guild_help');
      if (person.claimed & bit) fail(409, 'guild_claimed');
      setClaimed.run(person.claimed | bit, me);
      const level = JSON.parse(saveRow.get(me)?.data ?? '{}').level ?? 1;
      addGift.run(me, JSON.stringify([{ kind: 'coins', amount: Math.round(r.coinsOf(level) * r.GOAL_KILLS) }, { kind: 'doge', amount: r.GOAL_DOGE }]));
    }
  };

  const router = express.Router();
  router.use((_req, res, next) => (r ? next() : ready.then(() => next(), () => res.status(503).json({ error: 'offline' }))));
  router.get('/', (req, res) => res.json(db.transaction(view)(req.playerId)));
  router.get('/list', (req, res) => {
    const q = typeof req.query.q === 'string' ? textKey(req.query.q.slice(0, 40)) : '';
    const sort = Object.hasOwn(SORTS, String(req.query.sort)) ? req.query.sort : 'gp';
    res.json({ list: found[sort].all({ q: `%${q.replace(/[\\%_]/g, '\\$&')}%`, tag: q }).map(outside), total: countGuilds.get() });
  });
  // A última guerra e uma luta dela. Só as da própria guilda: as outras mostrariam os Pals de quem não tem nada com isso.
  const mineOnly = (act) => (req, res) => {
    const guildId = personOf.get(req.playerId)?.guild_id;
    const answer = guildId && act(guildId, req);
    if (!answer) return res.status(404).json({ error: guildId ? 'guild_fight' : 'guild_none' });
    res.json(answer);
  };
  router.get('/war', mineOnly(warView));
  router.get('/fight/:id', mineOnly((guildId, req) => {
    const one = fightsOf.get({ guild: guildId, id: Number(req.params.id) || 0 });
    return one && { ...fightView(one, guildId), setup: JSON.parse(one.setup) };
  }));
  // Convidar em série não é o uso normal, e serviria para descobrir nicknames.
  const inviteLimiter = rateLimit({
    windowMs: 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false,
    keyGenerator: (req) => `guild:${req.playerId}`,
    skip: (req) => !['invite', 'create', 'join'].includes(req.params.action),
    message: { error: 'too_many_requests' }
  });
  router.post('/:action', inviteLimiter, (req, res) => {
    const act = Object.hasOwn(ACTIONS, req.params.action) && ACTIONS[req.params.action];
    if (!act) return res.status(404).json({ error: 'not_found' });
    try {
      db.transaction(() => act(req.playerId, isObject(req.body) ? req.body : {}))();
    } catch (err) {
      if (!err.status) throw err;
      return res.status(err.status).json({ error: err.code });
    }
    res.json(db.transaction(view)(req.playerId));
  });

  // ---- A conversa.
  const here = new Map(); // conta -> conexão com o jogo aberto
  const talks = new Map(); // guilda -> mensagens
  const used = new Map(); // conta -> { count, until }
  const guildOf = db.prepare('SELECT guild_id FROM idle_guild_people WHERE player_id = ?').pluck();
  const peopleOf = db.prepare('SELECT player_id FROM idle_guild_people WHERE guild_id = ?').pluck();
  const roleOf = db.prepare('SELECT role FROM idle_guild_people WHERE player_id = ?').pluck();
  function talkOf(guildId) {
    const since = Date.now() - CHAT_MS;
    const talk = (talks.get(guildId) ?? []).filter(({ at }) => at > since).slice(-CHAT_KEPT);
    if (talk.length > 0) talks.set(guildId, talk);
    else talks.delete(guildId);
    return talk;
  }
  let nextId = 1;
  const CHAT = {
    here(me, _data, socket) {
      here.set(me, socket);
      const guildId = guildOf.get(me);
      return { messages: guildId ? talkOf(guildId) : [] };
    },
    say(me, { text: raw }) {
      const guildId = guildOf.get(me);
      if (!guildId) fail(409, 'guild_none');
      const text = r ? line(raw, r.CHAT_MAX) : '';
      if (!text) fail(400, 'guild_text');
      const now = Date.now();
      const mine = used.get(me)?.until > now ? used.get(me) : used.set(me, { count: 0, until: now + CHAT_LIMIT[1] }).get(me);
      mine.count += 1;
      if (mine.count > CHAT_LIMIT[0]) fail(429, 'too_many_requests');
      const tag = tagOf(me);
      const message = { id: nextId++, nick: nickOf.get(me), text, at: now, role: roleOf.get(me), title: tag?.title ?? null, badges: tag?.badges ?? [] };
      talks.set(guildId, [...talkOf(guildId), message]);
      for (const id of peopleOf.all(guildId)) here.get(id)?.emit('guild:message', message);
      return {};
    }
  };
  // socket já é de uma conta conhecida (server.js).
  function attach(socket, playerId) {
    for (const [name, handler] of Object.entries(CHAT)) {
      socket.on(`guild:${name}`, (payload, reply) => {
        const answer = typeof reply === 'function' ? reply : () => {};
        try {
          if (banOf(playerId)) fail(403, 'banned');
          answer(handler(playerId, isObject(payload) ? payload : {}, socket));
        } catch (err) {
          if (!err.status) console.error('[idle] conversa da guilda:', err.message);
          answer({ error: err.status ? err.code : 'offline' });
        }
      });
    }
    socket.on('disconnect', () => {
      if (here.get(playerId) !== socket) return;
      here.delete(playerId);
      used.delete(playerId);
    });
  }

  const nameOf = db.prepare('SELECT g.name, g.tag, g.emblem FROM idle_guild_people p JOIN idle_guilds g ON g.id = p.guild_id WHERE p.player_id = ?');
  return { router, attach, note, war, card: (me) => db.transaction(card)(me), badge: (id) => { const row = nameOf.get(id); return row ? { ...row, emblem: JSON.parse(row.emblem) } : null; } };
}

module.exports = { createGuilds, createLeave };

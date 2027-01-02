// Progresso do Palidle, um por conta. Só lê `req.playerId`, já anexado pelo server.js: o cliente
// nunca diz de quem é o progresso, então ninguém lê nem grava o de outra conta.
//
// O jogo roda no navegador, então os números são os que o cliente manda: aqui se garante o formato e os limites, e
// guard.js recusa o que ninguém conseguiria ganhar desde a gravação anterior.
const express = require('express');
const rateLimit = require('express-rate-limit');
const { prepareSchema, RESET_SESSION, CHANGED_SESSION } = require('./schema');
const { createFriendsRouter } = require('./friends');
const { createRanking } = require('./ranking');
const { createSupportRouter } = require('./support');
const { createArena } = require('./arena');
const { createColosseum } = require('./colosseum');
const { createFeats } = require('./feats');
const { createLoginGifts } = require('./loginGifts');
const { createGuilds } = require('./guilds');
const { createMarket } = require('./market');
const { createGuard } = require('./guard');
const { createTitles } = require('./titles');
const { createBonuses } = require('./bonuses');
const { createNotices } = require('./notices');
const { BUILD } = require('./build');
const { createPvpCounts } = require('./pvpCounts');
const { createVotes } = require('./idlehub');
const { createPay } = require('./pay');
const { createSuspects } = require('./suspects');
const { createHuman } = require('../auth/human');
const { cleanNick, nickKey } = require('./nicks');
const crypto = require('crypto');

const ID_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/;
const MAX_ENTRIES = 400; // espécies na Palpédia
const MAX_GEAR = 1200; // peças de equipamento diferentes, contando a raridade
const TEAM_MAX = 5;
const BOX_MAX = 10000; // igual ao BOX_TOP de frontend/src/idle/storageRules.js; quanto cabe em cada nível, guard.js confere
const DEPTH = 100; // andares das Masmorras; igual ao de frontend/src/idle/dungeonRules.js
const EGG_KINDS = 40; // ovos diferentes
const NEST_MAX = 4; // vagas da incubadora; igual ao de frontend/src/idle/eggRules.js
const EFFIGY_KINDS = 20;
const SKINS_MAX = 200;
const GOODS = 100; // itens da loja de Orbes (frontend/src/idle/orbRules.js), com folga
const CELLS = 15; // casas do tabuleiro do PvP
const MOVE_SLOTS = 3;
const LEVEL_MAX = 99999; // igual ao de frontend/src/idle/balance.js
const XP_MAX = Number.MAX_SAFE_INTEGER; // do nível 770 em diante, um nível pede mais de 1 bilhão
// Formato do progresso. Suba junto com o de frontend/src/idle/saveStore.js quando um campo mudar de forma:
// páginas antigas ainda abertas param de gravar, em vez de apagar o que não conhecem.
const SAVE_VERSION = 3;
const ONLINE_MS = 90 * 1000; // o jogo aberto grava a cada poucos segundos; em segundo plano, o navegador deixa só uma vez por minuto

const ONLINE_EXTRA = 7; // somado ao contador de pessoas online, a pedido do dono do jogo; 0 mostra o número de verdade

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const int = (v, lo, hi) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : lo);
const id = (v) => (typeof v === 'string' && ID_RE.test(v) ? v : null);
const map = (v, clean, max = MAX_ENTRIES) => Object.fromEntries(
  Object.entries(isObject(v) ? v : {}).filter(([key]) => ID_RE.test(key)).slice(0, max).map(([key, value]) => [key, clean(value)])
);

const PLUS_MAX = 1000; // igual ao de frontend/src/idle/balance.js
const pals = (v, max) => (Array.isArray(v) ? v : []).filter(isObject).slice(0, max).map((p) => ({
  id: int(p.id, 0, 1e9), species: id(p.species), level: int(p.level, 1, LEVEL_MAX), xp: int(p.xp, 0, XP_MAX),
  ...(Array.isArray(p.iv) && { iv: [0, 1, 2].map((n) => int(p.iv[n], 0, 100)) }), // talentos: vida, ataque e defesa
  ...(Array.isArray(p.plus) && { plus: [0, 1, 2].map((n) => int(p.plus[n], 0, PLUS_MAX)) }), // % a mais em vida, ataque e defesa: só em Pal criado pelo admin
  ...(Number.isFinite(p.born) && { born: int(p.born, 1, LEVEL_MAX) }), // nível em que foi capturado; é o que conta no preço
  ...(p.kind === 'lucky' && { kind: 'lucky' }),
  ...(p.kept === true && { kept: true }), // no depósito: está na coleção, e não na caixa
  ...(Array.isArray(p.moves) && { moves: p.moves.map(id).filter(Boolean).slice(0, MOVE_SLOTS) }), // golpes escolhidos; sem isso, os mais fortes
  ...(Number.isFinite(p.hp) && { hp: int(p.hp, 0, 1e9) }), // sem ele, o jogo entende vida cheia
  ...(Number.isFinite(p.slot) && { slot: int(p.slot, 0, TEAM_MAX - 1) }) // vaga na equipe; quem está no depósito não tem
}));

// Monta o progresso campo a campo: o que não está aqui não é gravado. Campo novo no jogo
// (frontend/src/idle/engine.js, newSave) precisa entrar aqui também. O nickname vem de idle_nicks, e não do cliente.
function cleanSave(raw) {
  return {
    active: Number.isFinite(raw.active) ? int(raw.active, 0, 1e9) : null,
    hunt: id(raw.hunt),
    trainer: id(raw.trainer),
    sphere: id(raw.sphere),
    look: map(raw.look, id),
    tour: raw.tour === true,
    level: int(raw.level, 1, LEVEL_MAX),
    xp: int(raw.xp, 0, XP_MAX),
    coins: int(raw.coins, 0, 1e12),
    doge: int(raw.doge, 0, 1e12),
    orbs: int(raw.orbs, 0, 1e9), // Orbes de Dragão Valiosos; guard.js decide quantos são
    orders: map(raw.orders, (n) => int(n, 0, 1e6), GOODS), // compras da loja de Orbes: item -> quantas vezes. guard.js confere
    supply: int(raw.supply, 0, 1e6), // a última semana em que o pacote semanal foi comprado
    vip: int(raw.vip, 0, 1e14), // até quando o VIP vale; guard.js decide
    sure: { time: int(raw.sure?.time, 0, 3600), n: int(raw.sure?.n, 0, 1e6) }, // a garantia do boost de Lucky (orbRules.js); guard.js confere
    boosts: map(raw.boosts, (n) => int(n, 0, 1e12)), // segundos que restam, sem limite
    defeated: int(raw.defeated, 0, 1e9),
    auto: raw.auto === true,
    restock: raw.restock === true,
    autoKeep: raw.autoKeep === true,
    autoSell: raw.autoSell === true,
    autoTravel: raw.autoTravel === true,
    autoReturn: raw.autoReturn === true,
    areas: map(raw.areas, (one) => ({ defeated: int(one?.defeated, 0, 1e9), captured: int(one?.captured, 0, 1e9), seen: int(one?.seen, 0, 1e9) })), // contas de cada área, só para mostrar
    keep: map(raw.keep, (n) => int(n, 0, 100), 12), // regras da Auto Coleção
    sold: { n: int(raw.sold?.n, 0, 1e9), coins: int(raw.sold?.coins, 0, 1e15) }, // o que a Auto Venda já vendeu; guard.js confere
    base: raw.base === true,
    ...(isObject(raw.at) && { at: { x: int(raw.at.x, 0, 1e4), y: int(raw.at.y, 0, 1e4) } }), // posição no mapa
    autoPotion: raw.autoPotion === true,
    restockPotion: raw.restockPotion === true,
    ...(Number.isFinite(raw.potionAmount) && { potionAmount: int(raw.potionAmount, 1, 999) }),
    potion: id(raw.potion),
    ...(Number.isFinite(raw.potionAt) && { potionAt: int(raw.potionAt, 1, 99) }),
    ...(Number.isFinite(raw.restockAmount) && { restockAmount: int(raw.restockAmount, 1, 999) }),
    spheres: map(raw.spheres, (n) => int(n, 0, 1e6)),
    potions: map(raw.potions, (n) => int(n, 0, 1e6)),
    caught: map(raw.caught, (n) => int(n, 0, 1e6)),
    tower: int(raw.tower, 0, 100), // andares vencidos
    bossAt: map(raw.bossAt, (n) => int(n, 0, 1e14)), // quando cada chefe volta
    seen: map(raw.seen, (n) => int(n, 0, 1e6)),
    lucky: map(raw.lucky, (n) => int(n, 0, 1e6)), // Lucky capturados, por espécie
    predators: map(raw.predators, (n) => int(n, 0, 1e6)), // Predadores vencidos, por espécie
    tokens: int(raw.tokens, 0, 999), // fichas de entrada do Boss
    ...(isObject(raw.missions) && {
      missions: { day: int(raw.missions.day, 0, 1e6), week: int(raw.missions.week, 0, 1e6), count: map(raw.missions.count, (n) => int(n, 0, 1e6)), done: map(raw.missions.done, (n) => int(n, 0, 1)) }
    }),
    ...(isObject(raw.gift) && { gift: { day: int(raw.gift.day, 0, 1e6), step: int(raw.gift.step, 0, 7) } }), // presente diário; guard.js confere
    // Masmorras: a última entrada, o melhor andar da semana (é o que vai para o ranking), o recorde e a descida em andamento.
    ...(isObject(raw.dungeon) && {
      dungeon: {
        day: int(raw.dungeon.day, 0, 1e6), again: int(raw.dungeon.again, 0, 1000), week: int(raw.dungeon.week, 0, 1e6), best: int(raw.dungeon.best, 0, DEPTH), time: int(raw.dungeon.time, 0, 1e7), record: int(raw.dungeon.record, 0, DEPTH),
        run: isObject(raw.dungeon.run) ? Object.fromEntries(['day', 'goal', 'floor', 'kills', 'time'].map((key) => [key, int(raw.dungeon.run[key], 0, 1e7)])) : null
      }
    }),
    gear: map(raw.gear, (n) => int(n, 0, 999), MAX_GEAR), // equipamento guardado: peça e raridade -> quantas
    ...(typeof raw.raidTold === 'boolean' && { raidTold: raw.raidTold }), // já viu o aviso de que as invasões abriram
    newGear: (Array.isArray(raw.newGear) ? raw.newGear : []).slice(-200).map(id).filter(Boolean), // as que ainda mostram "Novo"
    worn: map(raw.worn, id, 9), // o que está vestido em cada vaga
    mats: map(raw.mats, (n) => int(n, 0, 1e6)),
    skins: (Array.isArray(raw.skins) ? raw.skins : []).slice(0, SKINS_MAX).map(id).filter(Boolean), // a em uso é look.costume; guard.js confere
    palWorn: map(raw.palWorn, id), // a skin em uso de cada espécie de Pal; guard.js confere
    pet: Number.isFinite(raw.pet) ? int(raw.pet, 0, 1e9) : null, // id do companheiro, só para ver
    eggs: map(raw.eggs, (n) => int(n, 0, 999), EGG_KINDS),
    // Vagas abertas da incubadora: vazia ou com um ovo e quando ele fica pronto.
    nests: (Array.isArray(raw.nests) ? raw.nests : []).slice(0, NEST_MAX).map((nest) => (isObject(nest) && id(nest.egg) ? { egg: id(nest.egg), until: int(nest.until, 0, 1e14) } : null)),
    effigies: map(raw.effigies, (n) => int(n, 0, 999), EFFIGY_KINDS), // efígies ainda não entregues
    statue: map(raw.statue, (n) => int(n, 0, 99), EFFIGY_KINDS), // nível de cada uma na estátua de Anubis
    ...(isObject(raw.bless) && { bless: { day: int(raw.bless.day, 0, 1e6), stat: id(raw.bless.stat) ?? '', tier: int(raw.bless.tier, 0, 5), until: int(raw.bless.until, 0, 1e14) } }),
    ...(isObject(raw.ritual) && { ritual: { fright: int(raw.ritual.fright, 0, 1e14), butcher: int(raw.ritual.butcher, 0, 1e14), scares: int(raw.ritual.scares, 0, 100) } }), // até quando valem os efeitos do Sacrifício, e quantas vezes o susto somou
    ...(isObject(raw.wanted) && { wanted: { until: int(raw.wanted.until, 0, 1e14), day: int(raw.wanted.day, 0, 1e6), week: int(raw.wanted.week, 0, 1e6), dayRank: int(raw.wanted.dayRank, 0, LEVEL_MAX), weekRank: int(raw.wanted.weekRank, 0, LEVEL_MAX), wins: int(raw.wanted.wins, 0, 1e6) } }), // Procurados; guard.js confere
    camps: map(raw.camps, (one) => ({ wins: int(one?.wins, 0, 1e6), until: int(one?.until, 0, 1e14), won: int(one?.won, 0, 1), pals: (Array.isArray(one?.pals) ? one.pals : []).slice(0, 3).map((n) => int(n, 0, 1e9)) }), 7), // Acampamentos
    leaders: map(raw.leaders, (n) => int(n, 0, 3), 9), // quantas dificuldades de cada líder já venceu
    guests: map(raw.guests, (n) => int(n, 0, 1), 9), // líderes capturados, que passeiam na base
    arena: map(raw.arena, (n) => int(n, 0, 1e9), CELLS), // PvP: casa do tabuleiro -> id do Pal
    guard: map(raw.guard, (n) => int(n, 0, 1e9), 5), // Invasão: posto da base -> id do Pal
    fort: map(raw.fort, (n) => int(n, 0, 10), 3), // nível do muro, da torre e do cofre
    space: map(raw.space, (n) => int(n, 0, 20), 2), // nível do depósito e do armário
    thief: int(raw.thief, 0, 1e14), // até quando vale o debuff Ladrão
    thiefTimes: int(raw.thiefTimes, 0, 100),
    title: id(raw.title) ?? '',
    giftId: int(raw.giftId, 0, 1e12), // último presente que o jogo já entregou
    team: pals(raw.team, TEAM_MAX),
    box: pals(raw.box, BOX_MAX)
  };
}

// Com muitos Pals guardados, o jogo manda só o que mudou no depósito desde a última gravação aceita: put, os novos e os mudados; out, os
// ids que saíram; count, quantos ficam. Devolve a lista inteira, ou null se ela não bater: aí o jogo manda tudo.
function mergeBox(before, { put, out, count }) {
  const gone = new Set(Array.isArray(out) ? out.slice(0, BOX_MAX) : []);
  const changed = new Map(pals(put, BOX_MAX).map((pal) => [pal.id, pal]));
  const box = before.filter((pal) => !gone.has(pal.id)).map((pal) => {
    const next = changed.get(pal.id) ?? pal;
    changed.delete(pal.id);
    return next;
  });
  box.push(...changed.values());
  return box.length === count && count <= BOX_MAX ? box : null;
}

// A conta está suspensa do Palidle? Também usado pelo chat, em server.js.
const createBanCheck = (db) => {
  prepareSchema(db);
  const banOf = db.prepare('SELECT reason FROM idle_bans WHERE player_id = ?');
  return (playerId) => banOf.get(playerId);
};

function createIdleRouter(db, guard = createGuard(db), human = createHuman()) {
  prepareSchema(db);
  const suspects = createSuspects(db, human);
  const openStmt = db.prepare(`
    INSERT INTO idle_saves (player_id, session) VALUES (?, ?)
    ON CONFLICT(player_id) DO UPDATE SET session = excluded.session
    RETURNING data
  `);
  const saveStmt = db.prepare('UPDATE idle_saves SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE player_id = ? AND session = ?');
  const setData = db.prepare('UPDATE idle_saves SET data = ? WHERE player_id = ?');
  const banOf = createBanCheck(db);
  const giftsDone = db.prepare('UPDATE idle_gifts SET delivered_at = CURRENT_TIMESTAMP WHERE player_id = ? AND delivered_at IS NULL AND id <= ?');
  const giftsWaiting = db.prepare('SELECT id, items, note, source FROM idle_gifts WHERE player_id = ? AND delivered_at IS NULL ORDER BY id LIMIT 20');
  // O presente só sai da fila quando chega um progresso que já o contém, na mesma transação.
  const savedRow = db.prepare("SELECT session, data, CAST(strftime('%s', updated_at) AS INTEGER) * 1000 AS savedAt FROM idle_saves WHERE player_id = ?");
  // Devolve o progresso gravado, ou o erro. A sessão vem antes da conferência: uma aba antiga não é trapaça.
  const saveAndConfirm = db.transaction((playerId, session, save, changes) => {
    const row = savedRow.get(playerId);
    if (!row || row.session !== session) return { error: [RESET_SESSION, CHANGED_SESSION].includes(row?.session) ? row.session : 'opened_elsewhere' };
    const before = row.data && JSON.parse(row.data);
    if (changes) {
      save.box = mergeBox(before?.box ?? [], changes);
      if (!save.box) return { error: 'resync' };
    }
    const checked = guard.check(playerId, before, save, row.savedAt);
    if (checked.refused) return { error: 'refused' };
    saveStmt.run(JSON.stringify(checked.save), playerId, session);
    checked.commit();
    guilds.note(playerId, before, checked.save);
    giftsDone.run(playerId, checked.save.giftId);
    return { save: checked.save, before };
  });
  // Os ids dos Pals são refeitos aqui do mesmo jeito que o jogo faz ao abrir (engine.js, loadSave), para guard.js saber qual é qual.
  const loginGifts = createLoginGifts(db);
  loginGifts.catchUp();
  const openGame = db.transaction((playerId, session) => {
    const { data } = openStmt.get(playerId, session);
    loginGifts.opened(playerId);
    guard.opened(playerId);
    if (!data) return null;
    const save = guard.renumber(JSON.parse(data));
    setData.run(JSON.stringify(save), playerId);
    return save;
  });

  const nickOf = db.prepare('SELECT nick FROM idle_nicks WHERE player_id = ?').pluck();
  const setNick = db.prepare(`
    INSERT INTO idle_nicks (player_id, nick, nick_key) VALUES (?, ?, ?)
    ON CONFLICT(player_id) DO UPDATE SET nick = excluded.nick, nick_key = excluded.nick_key
  `);
  const isPlaying = db.prepare("SELECT 1 FROM idle_saves WHERE player_id = ? AND json_extract(data, '$.active') IS NOT NULL");

  // Quem está com o jogo aberto agora. Só na memória: não fica histórico de quando cada um jogou.
  const lastSeen = new Map();
  const isOnline = (playerId) => Date.now() - (lastSeen.get(playerId) ?? 0) < ONLINE_MS && !banOf(playerId);
  function onlineCount() {
    const since = Date.now() - ONLINE_MS;
    for (const [playerId, at] of lastSeen) if (at < since) lastSeen.delete(playerId);
    return ONLINE_EXTRA + lastSeen.size;
  }
  const titles = createTitles(db);
  const bonuses = createBonuses(db);
  const notices = createNotices(db);
  const sign = () => [...notices.shown(), ...bonuses.shown()]; // o letreiro do jogo
  const votes = createVotes(db);
  const pvpCounts = createPvpCounts(db);
  const guilds = createGuilds(db, banOf, isOnline, titles.tagOf);
  const friends = createFriendsRouter(db, isOnline, guilds.badge, titles.show);

  const router = express.Router();
  router.use((req, res, next) => {
    if (!req.playerId) return res.status(401).json({ error: 'not_authenticated' });
    res.set('Cache-Control', 'no-store');
    const ban = banOf(req.playerId);
    if (ban) return res.status(403).json({ error: 'banned', reason: ban.reason });
    next();
  });
  // Por conta, e não por IP: várias pessoas podem jogar na mesma rede.
  router.use(rateLimit({
    windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false,
    keyGenerator: (req) => String(req.playerId),
    message: { error: 'too_many_requests' }
  }));

  // Sem as regras não há como conferir, então nada é lido nem gravado; o jogo tenta de novo sozinho.
  router.use(['/open', '/save'], (_req, res, next) => guard.ready.then(() => next(), () => res.status(503).json({ error: 'offline' })));

  // Abre o jogo: devolve o progresso e passa a gravação para esta aba. Sem isso, duas abas da mesma
  // conta ficariam apagando o progresso uma da outra.
  router.post('/open', (req, res) => {
    const session = crypto.randomUUID();
    const save = openGame(req.playerId, session);
    const nick = nickOf.get(req.playerId) ?? '';
    lastSeen.set(req.playerId, Date.now());
    res.json({ version: SAVE_VERSION, build: BUILD, now: Date.now(), session, nick, online: onlineCount(), guild: guilds.card(req.playerId), titles: titles.wearable(req.playerId), bonuses: sign(), vote: votes.nextFor(req.playerId), voteCount: votes.countFor(req.playerId), pvp: pvpCounts.shown(req.playerId), save: save && { ...save, nick } });
  });

  // Reserva o nickname. Dá para mudar de ideia até escolher o primeiro Pal; depois disso é definitivo.
  const nickLimiter = rateLimit({
    windowMs: 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false,
    keyGenerator: (req) => `nick:${req.playerId}`,
    message: { error: 'too_many_requests' }
  });
  router.post('/nick', nickLimiter, (req, res) => {
    const nick = cleanNick(req.body?.nick);
    if (!nick) return res.status(400).json({ error: 'invalid_nick' });
    const current = nickOf.get(req.playerId);
    if (current && current !== nick && isPlaying.get(req.playerId)) return res.status(409).json({ error: 'nick_set' });
    try {
      setNick.run(req.playerId, nick, nickKey(nick));
    } catch (err) {
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'nick_taken' });
      throw err;
    }
    res.json({ nick });
  });

  router.use('/friends', friends.router);
  router.use('/guild', guilds.router);
  router.tagOf = titles.tagOf; // a tag do nome no chat Global (server.js)
  router.attachGuild = guilds.attach; // a conversa da guilda, por socket (server.js)

  // Sinais de robô contados pelo jogo, e a resposta do teste de humano (suspects.js).
  router.post('/signs', (req, res) => {
    suspects.note(req.playerId, isObject(req.body) ? req.body : {});
    res.json({ check: suspects.needs(req.playerId) });
  });
  router.post('/human', (req, res, next) => {
    human.check(req.body?.human).then((answer) => {
      if (answer === 'down') return res.status(503).json({ error: 'offline' });
      if (answer === 'no') return res.status(403).json({ error: 'human_failed' });
      suspects.pass(req.playerId);
      res.json({ check: false });
    }).catch(next);
  });
  // Enquanto o teste não for respondido, o que mexe com os outros jogadores espera.
  router.post(['/raid', '/market/sell', '/market/announce', '/market/buy'], (req, res, next) => (suspects.needs(req.playerId) ? res.status(403).json({ error: 'human_needed' }) : next()));
  router.needsCheck = suspects.needs; // o mesmo para a fila do PvP, em server.js

  const support = createSupportRouter(db);
  router.use('/support', support.router);

  const ranking = createRanking(db);
  const pay = createPay(db); // a venda de Orbes
  router.use('/pay', pay.router);
  router.payNotice = pay.notice; // o aviso do Mercado Pago não tem conta nem login (server.js)
  router.payWatch = pay.watch;
  router.get('/votes', (req, res) => res.json(votes.totalsOf(req.playerId))); // para a janela do voto
  router.get('/ranking', (req, res) => res.json(ranking(req.playerId)));

  const arena = createArena(db, banOf);
  router.use(arena.router);
  const colosseum = createColosseum(db, banOf, suspects.needs);
  router.use(colosseum.router);
  router.use(createFeats(db).router);
  router.attachColosseum = colosseum.attach; // a fila e as partidas da Arena, por socket (server.js)
  router.use('/market', createMarket(db));

  router.put('/save', (req, res) => {
    const { version, build, session, save, box } = req.body || {};
    if (version !== SAVE_VERSION) return res.status(409).json({ error: 'outdated' });
    if (typeof session !== 'string' || !isObject(save)) return res.status(400).json({ error: 'invalid_save' });
    const clean = { ...cleanSave(save), nick: nickOf.get(req.playerId) ?? '' };
    const { error, save: saved, before } = saveAndConfirm(req.playerId, session, clean, isObject(box) ? box : null);
    // Página aberta antes de uma atualização: as regras dela são outras, e ela só precisa recarregar.
    // Mesmo assim entra na conta das recusas: build vem do navegador, e quem trapaceia pode inventar qualquer um.
    if (error === 'refused') suspects.consider(req.playerId);
    if (error === 'refused' && build !== BUILD) return res.status(409).json({ error: 'outdated' });
    if (error) return res.status(409).json({ error });
    lastSeen.set(req.playerId, Date.now());
    arena.note(req.playerId, saved, before);
    res.json({
      saved: true,
      now: Date.now(), // o jogo segue este relógio
      build: BUILD, // mudou: a página se recarrega (useFreshPage.js)
      parts: true, // aceita só as mudanças do depósito (mergeBox); um servidor antigo não diz isto, e o jogo manda tudo
      online: onlineCount(),
      // Uma página antiga perderia o que ela ainda não conhece: os presentes esperam ela se recarregar.
      gifts: build === BUILD ? giftsWaiting.all(req.playerId).map((gift) => ({ ...gift, items: JSON.parse(gift.items) })) : [],
      titles: titles.wearable(req.playerId), // os especiais, dados pelo admin
      bonuses: sign(), // os do servidor e os avisos do admin, para todos
      vote: votes.nextFor(req.playerId), // quando o voto no IdleHub volta a dar prêmio
      voteCount: votes.countFor(req.playerId), // e quantos já contam para o próximo prêmio
      pvp: pvpCounts.shown(req.playerId), // as lutas contra outros jogadores hoje e na semana, para as missões
      guild: guilds.card(req.playerId), // a guilda da pessoa e quantas novidades há nela
      check: suspects.needs(req.playerId), // falta provar que há uma pessoa aqui
      requests: friends.waiting(req.playerId), // convites de amizade esperando resposta
      answers: support.answers(req.playerId) // respostas do suporte ainda não lidas
    });
  });

  return router;
}

module.exports = { createIdleRouter, createBanCheck, cleanSave };

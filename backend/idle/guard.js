// Guarda do progresso do Palidle. O jogo roda no navegador, então quem sabe mexer nele pode mandar o número que quiser. Aqui cada gravação
// é comparada com a anterior e com o relógio do servidor: nível, XP, Pals, moedas e itens novos têm de caber no que as regras do jogo
// (frontend/src/idle/*Rules.js) deixam ganhar naquele tempo. O que não cabe é recusado, e a pessoa volta ao último progresso aceito.
//
// Cada coisa que depende de sorte tem um saldo (bucket): enche com o tempo ou com os derrotados, sempre com folga, e o que aparece no
// progresso gasta dele. O que vem de um acontecimento (chefe, missão, presente, ovo) só vale se ele aconteceu, uma vez.
//
// Isto não prova que a pessoa jogou: um robô no ritmo máximo passa. Só impede o que ninguém conseguiria.
const { prepareSchema } = require('./schema');
const { createPvpCounts } = require('./pvpCounts');
const { createTitles } = require('./titles');
const { createBonuses } = require('./bonuses');
const { createPerks } = require('./guildWar');

const CLIMB_MS = 15 * 60 * 1000; // mais que a luta mais longa dos Procurados
const RULES = ['balance', 'serverBonus', 'peopleRules', 'wantedRules', 'campRules', 'guildRules', 'guildWarRules', 'palSkins', 'marketRules', 'gearRules', 'craftRules', 'missionRules', 'dungeonRules', 'eggRules', 'sacrificeRules', 'blessRules', 'statueRules', 'leaderRules', 'raidRules', 'storageRules', 'titleRules', 'skins', 'orbRules', 'engine', 'gear/gear', 'gear/recipes'];
const load = (name) => import(`../../frontend/src/idle/${name}.js`);

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const LONG_MS = 15 * 1000; // gravações mais espaçadas que isto (sem internet, aba em segundo plano) podem ter passado por várias áreas
const MAX_MS = 7 * DAY; // o que uma gravação só pode cobrir: a internet pode passar dias fora, com o jogo aberto
const SKEW_MS = 26 * HOUR; // relógio errado no aparelho
const GROUP_MS = 7 * HOUR; // depois de uma sala começar, os amigos podem carregar a pessoa
const LEVELS_AT_ONCE = 3000;
const FIELD_RATE = 1.1 / 2.4; // derrotados por segundo: igual a SPAWN_EVERY e DUNGEON_SPAWN de engine.js, com folga
const DUNGEON_RATE = 1.1 / 0.7;
const LUCK = 2; // quantas vezes a média ainda é sorte
const LUMPS = 1.12; // Lucky e Predadores, que valem muitos selvagens
const DONE = 0.8; // parte da meta de uma missão que o servidor precisa ter visto
const OVER = 4; // até quantas vezes o nível do melhor Pal um inimigo pode ter, sem ajuda de amigos

// Quanto cada saldo guarda no máximo e com quanto começa. Dois cuidados, para nunca recusar quem só deixou a aba aberta:
// kills, dive e FLOORS cobrem o que o motor recupera de uma vez quando a aba acorda (MAX_CATCHUP de engine.js, 90 s), que pode chegar logo depois de outra gravação;
// os da sorte (ovos, efígies, Lucky, peças) são folgados, porque achar vários raros seguidos acontece. Com 5 ou menos, um dia de caçada já podia ser recusado.
const FLOORS = 160;
const CAPS = { kills: [60, 60], dive: [160, 160], xp: [200, 60], pal: [200, 60], coin: [200, 60], caught: [40, 40], sale: [20, 8], lucky: [9, 6], one90: [20, 14], two90: [10, 7], three90: [4, 3], egg: [9, 6], egg_rare: [7, 5], effigy: [14, 8], effigy_rare: [9, 6], bless4: [8, 5], bless5: [6, 4] };
const GEAR_CAPS = [[24, 14], [18, 11], [14, 9], [11, 7], [9, 6]];
const LUCKY_ONES = [...['one90', 'two90', 'three90', 'lucky', 'egg', 'egg_rare', 'effigy', 'effigy_rare', 'bless4', 'bless5'].map((name) => [name, CAPS[name][1]]), ...GEAR_CAPS.map(([, start], rarity) => [`g${rarity}`, start])];
const SOLD_TALENT = 85; // daí para cima a qualidade é Perfeita, que a Auto Venda não vende
const SPHERES_BACK = 10; // quantas Exotic Spheres podem voltar de uma vez, com a efígie que devolve as que falharam
const DROPS = 12; // quantas vezes um material pode cair em seguida

const sum = (list) => list.reduce((total, n) => total + n, 0);
const count = (map, id) => map?.[id] ?? 0;
const add = (map, id, n) => { map[id] = (map[id] ?? 0) + n; };

const setPlus = (pal, plus) => { if (plus) pal.plus = plus; else delete pal.plus; };

class Refused extends Error {}
// detail só serve para entender uma recusa injusta: vai para o registro do servidor, nunca para o navegador.
const refuse = (reason, detail = '') => { throw Object.assign(new Refused(reason), { detail }); };

function createGuard(db) {
  prepareSchema(db);
  const titles = createTitles(db);
  const bonuses = createBonuses(db);
  const pvpCounts = createPvpCounts(db);
  const rowOf = db.prepare('SELECT at, ledger FROM idle_guard WHERE player_id = ?');
  const setRow = db.prepare('INSERT INTO idle_guard (player_id, at, ledger) VALUES (@id, @at, @ledger) ON CONFLICT(player_id) DO UPDATE SET at = excluded.at, ledger = excluded.ledger');
  const addRefused = db.prepare(`INSERT INTO idle_guard (player_id, at, ledger, refused, reason, refused_at) VALUES (@id, @at, '{}', 1, @reason, @now)
    ON CONFLICT(player_id) DO UPDATE SET refused = refused + 1, reason = excluded.reason, refused_at = excluded.refused_at`);
  const guildPerks = createPerks(db);
  const giftsBetween = db.prepare('SELECT id, items FROM idle_gifts WHERE player_id = ? AND id > ? AND id <= ? AND delivered_at IS NULL');

  let r = null;
  const ready = Promise.all(RULES.map(load)).then((parts) => {
    r = Object.assign({}, ...parts);
    prepare();
  });
  ready.catch((err) => console.error('[idle] progresso não pode ser gravado, regras não carregaram:', err.message));


  // ---- Tabelas montadas uma vez, a partir das regras.
  let hunts; // por área: o que cada derrotado dela pode deixar, em média
  let foes; // chave do chefe -> luta
  function prepare() {
    const { HUNTS, HUNT_IDS, SPECIES, PREDATOR, LUCKY, rareShare, rarityBonus } = r;
    hunts = Object.fromEntries(HUNT_IDS.map((id) => {
      const { day, night, tier } = HUNTS[id];
      const species = [...new Set([...day, ...night])];
      const shareOf = (one) => Math.max(...[day, night].map((ids) => (ids[1] === one ? rareShare(ids[1]) : ids[0] === one ? 1 - rareShare(ids[1]) : 0)));
      return [id, { id, species, worth: tier * Math.max(...species.map(rarityBonus)), ...dropsOf(species.map((one) => [one, shareOf(one)]), id, PREDATOR.chance * Number(species.some((one) => SPECIES[one].floor[3])), LUCKY.chance) }];
    }));
    foes = new Map([...r.BOSSES, ...r.FLOORS, ...r.LEADER_FOES.flat()].map((foe) => [foe.key, foe]));
  }

  // Materiais e peças por derrotado: { mats: { id: média }, high: { id: maior queda }, gear: [média por raridade], keys: Set }.
  function dropsOf(shares, hunt, predators = 0, luckies = 0) {
    const { MATERIALS, MATERIAL_RATE, HUNTS } = r;
    const mats = {};
    const high = {};
    const drop = (id, chance, low, top) => {
      add(mats, id, (chance * (low + top)) / 2);
      high[id] = Math.max(high[id] ?? 0, top);
    };
    for (const [species, share] of shares) for (const { id, chance, low, high: top } of r.materialsOf(species)) drop(id, Math.min(1, share * MATERIAL_RATE + predators + luckies) * chance, low, top);
    for (const [id, { found, any }] of Object.entries(MATERIALS)) {
      if (found && (!found[0] || found[0].includes(HUNTS[hunt]?.biome))) drop(id, found[1] * (MATERIAL_RATE + predators + luckies), found[2], found[3]);
      if (any === 'predator' && predators > 0) drop(id, predators, 1, 1);
    }
    const gear = [0, 0, 0, 0, 0];
    const keys = new Set();
    const pieces = (ids, chance) => ids.forEach((id) => r.GEAR[id].rars.forEach((rarity) => {
      gear[rarity] += (chance / ids.length) * r.rarityShare(id, rarity, false);
      keys.add(`${id}_${rarity}`);
    }));
    if (hunt) pieces(r.gearIn(hunt), r.AREA_CHANCE);
    for (const [species, share] of shares) pieces(r.gearFrom(species), r.SPECIES_CHANCE * Math.min(1, share + predators));
    return { mats, high, gear, keys };
  }

  // A média de várias origens: em cada coisa, a melhor delas.
  function merge(list) {
    const all = { mats: {}, high: {}, gear: [0, 0, 0, 0, 0], keys: new Set() };
    for (const one of list) {
      for (const id of Object.keys(one.mats)) {
        all.mats[id] = Math.max(all.mats[id] ?? 0, one.mats[id]);
        all.high[id] = Math.max(all.high[id] ?? 0, one.high[id]);
      }
      all.gear = all.gear.map((n, rarity) => Math.max(n, one.gear[rarity]));
      one.keys.forEach((key) => all.keys.add(key));
    }
    return all;
  }

  const topOf = (id, level) => {
    const [lo, hi] = r.HUNTS[id].levels;
    return id === r.LAST_HUNT ? Math.max(lo + 1, level + 2) : Math.min(hi, Math.max(lo + 1, level + 2));
  };
  const openAt = (level) => r.HUNT_IDS.filter((id) => r.HUNTS[id].minLevel <= level);

  // ---- O progresso como o jogo o entende.
  const known = (list) => list.filter((pal) => pal.species && Object.hasOwn(r.SPECIES, pal.species));
  const palsIn = (save) => [...save.team, ...save.box];
  const blank = () => ({ wanted: r.newWanted(), camps: {}, active: null, hunt: r.HUNT_IDS[0], level: 1, xp: 0, coins: r.STARTER_COINS, doge: 0, orbs: 0, orders: {}, supply: 0, vip: 0, sure: { time: 0, n: 0 }, tokens: 0, defeated: 0, tower: 0, giftId: 0, base: false, spheres: { pal: r.STARTER_SPHERES }, potions: {}, boosts: {}, caught: {}, bossAt: {}, gear: {}, worn: {}, mats: {}, skins: [], palWorn: {}, pet: null, eggs: {}, nests: [], effigies: {}, statue: {}, leaders: {}, guests: {}, fort: {}, space: {}, sold: { n: 0, coins: 0 }, team: [], box: [] });
  function full(raw) {
    const save = { ...blank(), ...raw };
    save.team = known(save.team);
    save.box = known(save.box);
    save.dungeon = { day: 0, again: 0, week: 0, best: 0, time: 0, record: 0, run: null, ...save.dungeon };
    save.missions = { day: 0, week: 0, count: {}, done: {}, ...save.missions };
    save.gift = { ...r.newGift(), ...save.gift };
    save.bless = { day: 0, stat: '', tier: 0, until: 0, ...save.bless };
    save.ritual = { fright: 0, butcher: 0, scares: 0, ...save.ritual };
    save.wanted = { ...r.newWanted(), ...save.wanted };
    if (save.nests.length === 0) save.nests = [null];
    save.hunt = r.huntOf(save.hunt) ?? r.HUNT_IDS[0];
    return save;
  }

  // Tira o que não existe no jogo ou não combina com o resto, sem recusar: é o que o próprio jogo faria ao abrir.
  function tidy(clean) {
    const save = full(clean);
    const only = (map, has) => Object.fromEntries(Object.entries(map).filter(([id, n]) => has(id) && n !== 0));
    save.gear = only(save.gear, (key) => r.pieceOf(key));
    save.skins = r.loadSkins(save.skins);
    save.palWorn = r.loadPalWorn(save.palWorn, save.skins);
    save.orders = r.loadOrders(save.orders);
    save.mats = only(save.mats, (id) => Object.hasOwn(r.MATERIALS, id));
    save.spheres = only(save.spheres, (id) => Object.hasOwn(r.SPHERES, id));
    save.potions = only(save.potions, (id) => Object.hasOwn(r.POTION_COSTS, id));
    save.caught = only(save.caught, (id) => Object.hasOwn(r.SPECIES, id));
    save.eggs = only(save.eggs, (id) => r.EGG_KEYS.includes(id));
    save.nests = save.nests.map((nest) => (nest && r.EGG_KEYS.includes(nest.egg) ? nest : null));
    save.bossAt = only(save.bossAt, (key) => foes.has(key));
    save.statue = r.loadStatue(save.statue);
    save.leaders = r.loadLeaders(save.leaders);
    save.camps = only(save.camps, (id) => r.campOf(id));
    const isPal = ({ species }) => !r.isHuman(species);
    if (save.active !== null && !save.team.some((pal) => pal.id === save.active && isPal(pal))) save.active = save.team.find(isPal)?.id ?? null; // humano nunca fica em campo
    save.guests = r.loadGuests(save.guests, save.leaders);
    const worn = {};
    for (const slot of r.SLOTS) if (save.worn[slot] && r.canWear({ ...save, worn }, slot, save.worn[slot])) worn[slot] = save.worn[slot];
    save.worn = worn;
    if (!r.earnedTitles(save.dungeon.record, save.leaders).some(({ id }) => id === save.title)) save.title = '';
    return save;
  }

  // Ao abrir, o jogo refaz os ids dos Pals em sequência. O servidor faz o mesmo antes, para saber qual é qual na próxima gravação.
  function renumber(save) {
    if (!r || !save || !Array.isArray(save.team)) return save;
    let next = 1;
    const ids = new Map();
    const pals = (list) => known(list ?? []).map((pal) => {
      const id = next++;
      if (!ids.has(pal.id)) ids.set(pal.id, id);
      return { ...pal, id };
    });
    const out = { ...save, team: pals(save.team), box: pals(save.box) };
    out.active = ids.get(save.active) ?? null;
    if (save.pet !== undefined) out.pet = ids.get(save.pet) ?? null;
    for (const kind of ['arena', 'guard']) if (save[kind]) out[kind] = Object.fromEntries(Object.entries(save[kind]).filter(([, id]) => ids.has(id)).map(([place, id]) => [place, ids.get(id)]));
    if (save.camps) out.camps = Object.fromEntries(Object.entries(save.camps).map(([id, camp]) => [id, { ...camp, pals: (camp.pals ?? []).filter((pal) => ids.has(pal)).map((pal) => ids.get(pal)) }]));
    return out;
  }

  // Os humanos que podem ter tomado a área entre duas gravações. O relógio do aparelho pode estar errado, então as noites em volta também valem.
  function raidersNear(hunt, from, now) {
    const found = new Set();
    for (let night = r.nightOf(from - SKEW_MS / 2); night <= r.nightOf(now + SKEW_MS / 2); night++) r.raidersOn(hunt, night)?.forEach((id) => found.add(id));
    return [...found];
  }

  // ---- A conferência. prev e next são progressos completos; devolve o saldo novo ou lança Refused.
  function compare(id, prev, next, old, from, now) {
    const span = Math.min(MAX_MS, Math.max(0, now - from));
    const seconds = span / 1000;
    const long = span > LONG_MS;
    const ledger = structuredClone(old);
    const left = (ledger.left ??= {});
    if (!ledger.roomy) { // saldos da época dos limites apertados: sobem uma vez para o começo novo
      for (const [name, start] of LUCKY_ONES) if (left[name] < start) left[name] = start;
      ledger.roomy = true;
    }
    const group = now - (ledger.group ?? 0) < GROUP_MS;

    // Um saldo: enche com gain, gasta use. Só o que sobra é limitado, para uma gravação longa valer inteira.
    function take(name, gain, use, reason, [cap, start] = CAPS[name]) {
      const have = Math.min(cap, left[name] ?? start) + gain;
      if (use > have + 1e-6) refuse(reason, `${name} ${use} > ${have}`);
      const rest = Math.min(cap, have - Math.max(0, use));
      left[name] = Math.round(rest * 1e4) / 1e4;
    }

    // O relógio do aparelho pode estar um dia adiantado. O que é do dia vira às 18h; as semanas, à meia-noite.
    const lastClaim = r.claimDayOf(now) + 1;
    const lastWeek = r.weekOf(r.dayOf(now) + 1);
    const grant = { boosts: {}, exotic: 0, skins: [], coins: 0, doge: 0, orbs: 0, tokens: 0, wealth: 0, xp: 0, mats: {}, any: [], gear: {}, pieces: [], eggs: [0, 0], pals: [], traded: [], caught: 0 };

    function reward(items, level) {
      for (const item of items) {
        const { kind, id: key, amount = 1, rare, species, level: at, lucky } = item;
        if (kind === 'coins') grant.wealth += amount;
        else if (kind === 'doge') grant.doge += amount;
        else if (kind === 'orb') grant.orbs += amount;
        else if (kind === 'token') grant.tokens += amount;
        else if (kind === 'sphere' && key === r.ORB_SPHERE) grant.exotic += amount; // não se compra com moedas: tem conta própria, como os boosts
        else if (kind === 'sphere') grant.wealth += (r.SPHERES[key]?.cost ?? 0) * amount;
        else if (kind === 'potion') grant.wealth += (r.POTION_COSTS[key] ?? 0) * amount;
        else if (kind === 'boost') add(grant.boosts, key, amount * 60);
        else if (kind === 'skin') grant.skins.push(key);
        else if (kind === 'egg') grant.eggs[(key ? r.eggOf(key).rare : rare) ? 1 : 0] += amount;
        else if (kind === 'material') add(grant.mats, key, amount);
        else if (kind === 'gear') add(grant.gear, key, amount);
        else if (kind === 'pal' && item.traded) grant.traded.push(item);
        else if (kind === 'pal') {
          grant.pals.push({ fits: (one) => one === species, level: at ?? level, lucky: lucky === true });
          grant.caught += 1;
        }
      }
    }

    // ---- Presentes: só os que o servidor deu e a pessoa ainda não tinha recebido.
    if (next.giftId < prev.giftId) refuse('gift');
    if (next.giftId > prev.giftId) {
      const gifts = giftsBetween.all(id, prev.giftId, next.giftId);
      if (!gifts.some((gift) => gift.id === next.giftId)) refuse('gift');
      gifts.forEach((gift) => reward(JSON.parse(gift.items), 1));
    }

    if (count(next.boosts, 'champion') > count(prev.boosts, 'champion') + count(grant.boosts, 'champion') + 1) refuse('gift');
    // Skins novas: as de presente, ou compradas com Orbes, que saem da conta mais abaixo.
    const bought = next.skins.filter((skin) => !prev.skins.includes(skin) && !grant.skins.includes(skin));
    if (bought.some((skin) => !r.SKIN_PRICES[skin])) refuse('gift');
    const spentIn = (coin) => sum(bought.map((skin) => r.SKIN_PRICES[skin]).filter((price) => price.coin === coin).map(({ cost }) => cost));
    let spentOrbs = spentIn('orbs');
    // A loja de Orbes: cada compra aparece em orders. O que ela dá entra na conta como um presente, e o preço sai dos Orbes.
    let vip = prev.vip;
    for (const [good, { cost, items, days, weekly }] of Object.entries(r.ORB_GOODS)) {
      const times = Math.max(0, count(next.orders, good) - count(prev.orders, good));
      if (times === 0) { // um jogo aberto em uma versão antiga não manda a lista: o que já foi comprado continua lá
        if (count(prev.orders, good) > 0) next.orders[good] = prev.orders[good];
        continue;
      }
      spentOrbs += cost * times;
      if (items) for (let n = 0; n < Math.min(times, 1000); n++) reward(items, 1);
      if (days) vip = r.vipAfter(vip, days * times, now);
      if (weekly) {
        if (times > 1 || next.supply > r.supplyWeek(now + SKEW_MS) || next.supply <= (ledger.supply ?? prev.supply)) refuse('orbs');
        ledger.supply = next.supply;
      }
    }
    next.supply = Math.max(prev.supply, ledger.supply ?? 0);
    next.vip = vip; // a data é sempre a daqui, com o relógio do servidor
    if (next.look?.costume && !r.mayWear(next, now, next.look.costume)) delete next.look.costume;
    const orbsNow = prev.orbs + grant.orbs - spentOrbs;
    if (orbsNow < 0) refuse('orbs');
    const boosting = (key) => count(prev.boosts, key) > 0 || count(grant.boosts, key) > 0;
    const champion = boosting('champion');

    // ---- A garantia do boost de Lucky: cada vez que paga gasta uma hora dele.
    next.sure.n = Math.max(next.sure.n, prev.sure.n); // um jogo aberto em uma versão antiga não manda a conta
    const sure = next.sure.n - prev.sure.n;
    take('sure', boosting('lucky') ? seconds * 1.05 : 0, sure * r.SURE.seconds, 'gift', [1.2 * r.SURE.seconds, 600]);
    grant.exotic += sure * r.SURE.amount;

    // ---- Quantos foram derrotados, e onde.
    const run = next.dungeon.run;
    const was = prev.dungeon.run;
    const newDay = next.dungeon.day !== prev.dungeon.day;
    if (!newDay) next.dungeon.again = Math.max(next.dungeon.again, prev.dungeon.again);
    const paidFrom = newDay ? 0 : prev.dungeon.again; // as entradas a mais do dia, que custam Dogecoins
    const paidEntries = next.dungeon.again - paidFrom;
    const entered = newDay || paidEntries > 0;
    if (entered) {
      if (newDay && (next.dungeon.day > lastClaim || next.dungeon.day <= (ledger.dive ?? prev.dungeon.day))) refuse('dungeon');
      if (newDay) ledger.dive = next.dungeon.day;
      delete left.dive;
      delete left.floors;
    } else if (run && (!was || was.goal !== run.goal || was.day !== run.day)) refuse('dungeon');
    const diving = Boolean(run || was || entered);
    const beaten = Math.max(0, next.defeated - prev.defeated);
    let inDive = 0;
    if (diving) {
      const room = Math.min(CAPS.dive[0], left.dive ?? CAPS.dive[1]) + seconds * DUNGEON_RATE;
      inDive = Math.floor(Math.min(beaten, room));
      take('dive', seconds * DUNGEON_RATE, inDive, 'kills');
    }
    const inField = beaten - inDive;
    // Em uma gravação longa não se vê quantos foram nas áreas: para a sorte e a experiência, pode ter sido qualquer um que o tempo deixe.
    const fielded = long ? Math.floor(Math.min(beaten, Math.min(CAPS.kills[0], left.kills ?? CAPS.kills[1]) + seconds * FIELD_RATE)) : inField;
    take('kills', seconds * FIELD_RATE, inField, 'kills');

    // As áreas por onde a pessoa pode ter passado desde a última gravação.
    const open = openAt(next.level);
    const seen = (long ? open : [prev.hunt, next.hunt]).filter((one, n, all) => all.indexOf(one) === n && r.HUNTS[one].minLevel <= next.level);
    const places = (seen.length > 0 ? seen : [open.at(-1)]).map((one) => {
      const people = raidersNear(one, from, now);
      const place = hunts[one];
      return people.length === 0 ? place : { ...place, species: [...place.species, ...people], worth: Math.max(place.worth, r.HUNTS[one].tier * Math.max(...people.map(r.rarityBonus))) };
    });

    const given = bonuses.between(from, now); // o que o admin ligou para todos; alguns só valem em um tipo de luta
    const server = r.sumOf(given, 'hunt');
    const gain = (kind, place) => 1 + r.sumOf(given, place)[kind] / 100;
    const bonus = (() => {
      const of = (save, at) => r.totalOf(save.worn, [...r.statueBonuses(save.statue), r.blessBonus(save.bless.tier > 0 ? save.bless : r.newBless(), at), r.ritualBonus(save.ritual, at), r.bountyBonus(save.wanted, at)]);
      const both = [of(prev, from), of(next, now)];
      return { xp: Math.max(...both.map(({ xp }) => xp)), coins: Math.max(...both.map(({ coins }) => coins)), loot: Math.max(...both.map(({ loot }) => loot)), sphere: Math.max(...both.map(({ sphere }) => sphere)) };
    })();
    const vipOn = next.vip > from || prev.vip > from;
    const boosted = (key) => (1 + (boosting(key) ? r.XP_BOOST : 0) + (champion ? r.CHAMPION.xp : 0)) * (vipOn ? 1 + r.VIP_XP : 1);
    // O boost de Loot não vale para os chefes, mas aqui não se separa.
    const looting = boosting('loot') ? 1 + r.LOOT_BOOST : 1;
    // Os da guilda. O jogo só sabe que um acabou na gravação seguinte, então valem também os de antes.
    const guild = guildPerks(id);
    const perks = r.perksAt(guild, now);
    const before = ledger.guild ?? { xp: 0, coins: 0 };
    const shared = { xp: Math.max(perks.xp, before.xp), coins: Math.max(perks.coins, before.coins) };
    if (perks.xp + perks.coins > 0) ledger.guild = perks;
    else delete ledger.guild;
    const moreAt = (place) => (1 + (bonus.xp + shared.xp) / 100) * gain('xp', place);
    const more = moreAt('hunt');
    const richerAt = (place) => (1 + (bonus.coins + (champion ? r.CHAMPION.coins : 0) + shared.coins + (guild ? r.coinBonus(r.levelOf(guild.points).level) : 0)) / 100) * gain('coins', place) * looting;
    const richer = richerAt('hunt');
    // O melhor derrotado comum, para quem está em um nível.
    const bestXp = (level) => Math.max(...places.filter(({ id: hunt }) => r.HUNTS[hunt].minLevel <= level || !long).map(({ id: hunt, worth }) => r.xpOf(topOf(hunt, level)) * worth)) * more + 1;
    const bestCoins = Math.max(...places.map(({ id: hunt, worth }) => r.coinsOf(topOf(hunt, next.level)) * worth)) * richer + 1;

    const bestPal = Math.max(1, ...palsIn(next).map(({ level }) => level));
    const tooStrong = (level) => !group && level > OVER * bestPal + 30;
    const extra = { mats: {}, xp: 0 }; // o que não veio de derrotados comuns
    const bossDrops = (species) => {
      for (const { id: mat, high } of r.materialsOf(species)) add(extra.mats, mat, high);
      for (const [mat, { any }] of Object.entries(r.MATERIALS)) if (any === 'boss' || any === 'bossRare') add(extra.mats, mat, 1);
    };

    // ---- Chefes, Torre e Líderes. Uma vitória aparece quando a espera do chefe recomeça.
    const wins = [];
    ledger.wins ??= {};
    ledger.prey ??= {}; // chefes vencidos que ainda podem ser capturados: a esfera costuma cair depois da gravação da vitória
    for (const [key, until] of Object.entries(next.bossAt)) {
      if (until <= count(prev.bossAt, key) + 60 * 1000) continue;
      const foe = foes.get(key);
      const last = ledger.wins[key];
      if (last ? now - last < foe.wait * 0.9 : count(prev.bossAt, key) > now + HOUR) refuse('boss');
      if (foe.leader !== undefined ? r.lockOf(next.leaders, foe.leader, foe.grade) : foe.floor > next.tower) refuse('boss');
      if (foe.floor ? tooStrong(foe.level) : next.level < foe.level) refuse('boss');
      ledger.wins[key] = Math.min(now, Math.max(from, until - foe.wait)); // a hora da vitória, que pode ser bem antes desta gravação
      wins.push(foe);
      const first = foe.floor > prev.tower || (foe.leader !== undefined && count(prev.leaders, r.LEADERS[foe.leader].id) <= foe.grade);
      const worth = foe.reward * r.rarityBonus(foe.species) * (first ? r.FIRST_CLEAR : 1);
      extra.xp += r.xpOf(foe.level) * worth * moreAt(r.placeOfFoe(foe)) + 1;
      grant.wealth += r.coinsOf(foe.level) * worth * richerAt(r.placeOfFoe(foe)) + 1;
      if (foe.leader !== undefined) (ledger.rivals ??= {})[r.LEADERS[foe.leader].id] = true; // pode ser capturado: a esfera costuma cair depois
      if (foe.leader === undefined) {
        bossDrops(foe.species);
        grant.pieces.push((from_) => from_.boss?.includes(key));
        if (foe.catch) ledger.prey[key] = true; // uma vitória, uma captura
        else {
          grant.pals.push({ fits: (one) => one === foe.species, level: 1 });
          grant.caught += 1;
        }
      } else if (first) reward(foe.prizes, next.level);
    }
    for (const key of Object.keys(ledger.prey)) {
      const { species, level } = foes.get(key);
      grant.pals.push({ fits: (one) => one === species, level, prey: key });
    }
    for (let floor = prev.tower + 1; floor <= next.tower; floor++) if (!wins.some((foe) => foe.floor === floor)) refuse('boss');
    r.LEADERS.forEach(({ id: leader }, n) => {
      for (let grade = count(prev.leaders, leader); grade < count(next.leaders, leader); grade++) if (!wins.some((foe) => foe.leader === n && foe.grade === grade)) refuse('boss');
    });

    // Um líder só vai para a base depois de vencido aqui, uma vitória para cada um.
    for (const leader of Object.keys(next.guests)) {
      if (prev.guests[leader]) continue;
      if (!ledger.rivals?.[leader]) refuse('boss');
      delete ledger.rivals[leader];
    }

    // ---- Procurados: um por dia e um por semana, de um nível que a pessoa já tem. Sem internet na virada, dois ou mais podem chegar juntos.
    const { wanted } = next;
    // O nível da luta é comparado com o da pessoa. Se ela subiu há pouco, a luta pode ter começado antes.
    const climbing = now - (ledger.climb?.at ?? 0) < CLIMB_MS;
    const lowest = climbing ? Math.min(prev.level, ledger.climb.was) : prev.level;
    if (next.level > prev.level) ledger.climb = { was: lowest, at: now };
    let bountyHours = 0;
    let wantedWins = 0;
    [['day', 'dayRank'], ['week', 'weekRank']].forEach(([key, rank], grade) => {
      if (wanted[key] === prev.wanted[key]) return;
      const last = Math.max(ledger[`wanted_${key}`] ?? 0, prev.wanted[key]);
      const foe = r.wantedFoe(wanted[rank], grade, wanted[key]);
      if (wanted[key] <= last || wanted[key] > r.periodOf(now + DAY, grade) || !foe || r.isHelp(foe, lowest) || next.level < foe.level || tooStrong(foe.level)) refuse('wanted');
      const times = Math.min(wanted[key] - last, Math.max(1, wanted[key] - r.periodOf(from, grade) + 1));
      ledger[`wanted_${key}`] = wanted[key];
      const worth = foe.reward * r.rarityBonus(foe.species) * times;
      extra.xp += r.xpOf(foe.level) * worth * moreAt('wanted') + 1;
      grant.wealth += r.coinsOf(foe.level) * worth * richerAt('wanted') + 1;
      for (let n = 0; n < times; n++) reward(r.prizesFor(foe, lowest), next.level);
      bountyHours += r.BOUNTY.hours[grade] * times;
      wantedWins += times;
    });
    wanted.wins = prev.wanted.wins + wantedWins;
    if (wanted.until > prev.wanted.until + 60 * 1000 && (bountyHours === 0 || wanted.until > Math.max(prev.wanted.until, now + SKEW_MS) + bountyHours * HOUR)) refuse('wanted');
    if (wanted.until > now + r.BOUNTY.max * HOUR + SKEW_MS) refuse('wanted');

    // ---- Acampamentos: cada esquadrão só volta depois do tempo dele, e uma viagem paga uma vez. A sorte não se vê daqui: conta como vitória.
    ledger.camps ??= {};
    const NOBODY = { wins: 0, until: 0 };
    if (Object.values(next.camps).filter(({ until }) => until > 0).length > r.CAMPS_AT_ONCE) refuse('camp');
    for (const { id: camp, open: opens } of r.CAMPS) {
      const [a, b] = [prev.camps[camp] ?? NOBODY, next.camps[camp] ?? NOBODY];
      if (a.until === b.until && a.wins === b.wins) continue;
      if (next.level < opens) refuse('camp');
      const away = a.until > 0 && b.until > 0 && b.until <= a.until; // ainda é a mesma viagem
      let trips = 0;
      if (!away) {
        const since = ledger.camps[camp];
        if (a.until > 0) {
          if (since ? now - since < r.CAMP_MS - 2 * 60 * 1000 : a.until > now + HOUR) refuse('camp');
          trips += 1;
        }
        trips += Math.floor(span / r.CAMP_MS);
        if (b.until > now + r.CAMP_MS + SKEW_MS) refuse('camp');
        if (b.until > 0) ledger.camps[camp] = from;
        else delete ledger.camps[camp];
      }
      if (b.wins > a.wins + trips) refuse('camp');
      for (let n = 0; n < trips; n++) reward(r.campPrize(camp, a.wins + n, 1), next.level);
    }

    // ---- Masmorras: até que andar o tempo deixa chegar, e o que há até lá.
    // A descida pode ter começado e acabado sem o servidor ver: até onde ela ia, dizem as fichas gastas.
    const unseen = entered && !run ? r.GOALS.findLast((goal) => r.costOf(goal) <= Math.max(1, prev.tokens - next.tokens)) : 0;
    const spentTokens = entered ? r.costOf(run?.goal ?? unseen) : 0;
    let cleared = 0; // o último andar vencido nesta descida
    let diveDrops = null;
    let hunted = { xp: 0, coins: 0 }; // o melhor comum das descidas
    // Sem internet, dá para acabar uma descida e começar a do dia seguinte: as duas valem.
    const legs = [];
    if (was) legs.push({ start: was, run: entered ? null : run, goal: was.goal, day: was.day });
    const entries = (newDay ? 1 : 0) + paidEntries;
    // Mais de uma entrada sem gravar no meio: das primeiras não se vê nada, e contam como as outras que não se viram.
    for (let n = 1; n < Math.min(entries, 10); n++) legs.push({ start: { floor: 1, kills: 0 }, run: null, goal: unseen || run.goal, day: next.dungeon.day });
    if (entered) legs.push({ start: { floor: 1, kills: 0 }, run, goal: run?.goal ?? unseen, day: run?.day ?? next.dungeon.day });
    for (const { start, run, goal, day } of legs) {
      if (!r.GOALS.includes(goal) || day > lastClaim || day < 1) refuse('dungeon');
      let reached = 0;
      const needOf = (floor) => r.needOn(day, floor);
      const at = (one) => sum(Array.from({ length: Math.min(goal, one.floor) - 1 }, (_, n) => needOf(n + 1))) + Math.min(needOf(Math.min(goal, one.floor)), one.kills);
      const have = Math.min(FLOORS, left.floors ?? FLOORS) + seconds * DUNGEON_RATE;
      if (run) {
        const moved = Math.max(0, at(run) - at(start));
        if (run.floor > goal || moved > have) refuse('dungeon');
        left.floors = Math.min(FLOORS, have - moved);
        reached = run.floor - 1;
      } else {
        // Acabou neste intervalo: não se vê onde, mas não passou do que o tempo deixa.
        reached = Math.min(goal, start.floor) - 1;
        while (reached < goal && at({ floor: reached + 1, kills: Infinity }) - at(start) <= have) reached += 1;
        delete left.floors;
      }
      const shown = Math.max(run ? run.floor : 0, next.dungeon.record > prev.dungeon.record ? next.dungeon.record : 0, next.dungeon.best > prev.dungeon.best ? next.dungeon.best : 0);
      if (shown > start.floor && tooStrong(r.levelAt(shown - 1))) refuse('dungeon');
      if (tooStrong(r.levelAt(reached))) while (reached > start.floor && tooStrong(r.levelAt(reached))) reached -= 1;
      cleared = Math.max(cleared, reached);
      const top = Math.max(start.floor, Math.min(goal, reached + 1));
      const species = [];
      let best = 0;
      for (let floor = start.floor; floor <= top; floor++) {
        const pays = 3 + (5 * floor) / r.DEPTH; // iguais aos de foeOn, em dungeonRules.js
        if (!r.isBossFloor(floor)) {
          best = Math.max(best, r.xpOf(r.levelAt(floor)) * pays * 1.5);
          grant.wealth += 0;
          species.push(...r.DUNGEONS[r.dungeonOn(day)].find(({ to }) => floor <= to).commons);
        } else {
          for (const boss of r.bossesOn(day)[floor]) {
            extra.xp += r.xpOf(r.levelAt(floor)) * pays * 5 * r.rarityBonus(boss) * moreAt('dungeon') + 1;
            grant.wealth += r.coinsOf(r.levelAt(floor)) * pays * 5 * r.rarityBonus(boss) * richerAt('dungeon') + 1;
            bossDrops(boss);
          }
          if (floor <= reached) {
            grant.wealth += r.coinsOf(r.levelAt(floor)) * r.CHEST_KILLS + 1;
            reward(r.chestOf(floor), next.level);
            grant.pieces.push((from_) => from_.chest <= floor);
          }
        }
      }
      hunted = { xp: Math.max(hunted.xp, best * moreAt('dungeon') + 1), coins: Math.max(hunted.coins, r.coinsOf(r.levelAt(top)) * (3 + (5 * top) / r.DEPTH) * 1.5 * richerAt('dungeon') + 1) };
      const drops = dropsOf([...new Set(species)].map((one) => [one, 1]), null);
      diveDrops = diveDrops ? merge([diveDrops, drops]) : drops;
    }
    extra.xp += inDive * hunted.xp;
    grant.wealth += inDive * hunted.coins;
    if (next.dungeon.record > Math.max(prev.dungeon.record, cleared)) refuse('dungeon');
    const newWeek = next.dungeon.week !== prev.dungeon.week;
    if (next.dungeon.week > lastWeek || next.dungeon.best > Math.max(newWeek ? 0 : prev.dungeon.best, cleared)) refuse('dungeon');
    if (next.dungeon.best > 0 && (newWeek || next.dungeon.best !== prev.dungeon.best || next.dungeon.time !== prev.dungeon.time)) {
      const least = 0.35 * sum(Array.from({ length: next.dungeon.best }, (_, n) => r.needOn(next.dungeon.day || lastClaim - 1, n + 1)));
      if (next.dungeon.time < least) refuse('dungeon');
    }

    // ---- Missões: cada uma paga uma vez por dia ou por semana, e só se o servidor viu derrotados o bastante.
    const { missions } = next;
    const seenOf = (prefix, kinds) => Math.max(0, ...kinds.map((kind) => count(prev.missions.count, `${prefix}_${kind}`)));
    const HUNTED = ['defeat', 'night', 'day', 'rare', 'best', 'throw'];
    const tally = (ledger.tally ??= { day: prev.missions.day, week: prev.missions.week, d: seenOf('d', HUNTED), w: seenOf('w', HUNTED), tower: seenOf('w', ['tower']), daily: seenOf('w', ['daily']) });
    const paid = (ledger.paid ??= {});
    if (missions.day > lastClaim || missions.week > lastWeek) refuse('mission');
    const doneOnce = (mission, period) => {
      const daily = mission.group === 'daily';
      if ((paid[mission.id] ?? -1) >= period) return false;
      if (mission.type === 'pvp') return pvpCounts.countOf(id, mission, period) >= mission.goal; // essas é o servidor que conta
      const saw = daily ? tally.d : mission.kind === 'tower' ? tally.tower : mission.kind === 'daily' ? tally.daily : tally.w;
      const visible = mission.kind !== 'potion'; // as poções bebidas não deixam rastro
      return !visible || saw >= mission.goal * DONE;
    };
    const pay = (mission, period) => {
      paid[mission.id] = period;
      if (mission.group === 'daily' && mission.type === 'hunt') tally.daily += 1;
      reward(r.rewardOf(mission, next.level), next.level);
    };
    tally.d += beaten;
    tally.w += beaten;
    tally.tower += wins.filter(({ floor }) => floor).length;
    const turned = { daily: missions.day !== prev.missions.day, weekly: missions.week !== prev.missions.week }; // cada grupo vira na sua hora
    if (turned.daily || turned.weekly) {
      // Na virada, o que ficou completo é entregue sozinho.
      const over = r.missionsOn(prev.missions.day).filter(({ group: kind }) => turned[kind]);
      for (const mission of prev.missions.day > 0 ? over : []) {
        const period = mission.group === 'daily' ? prev.missions.day : prev.missions.week;
        const near = long || count(prev.missions.count, mission.id) >= mission.goal * DONE;
        if (!count(prev.missions.done, mission.id) && near && doneOnce(mission, period)) pay(mission, period);
      }
      // Dias inteiros sem internet no meio: as missões de cada um também foram entregues pelo jogo.
      for (let day = Math.max(prev.missions.day + 1, missions.day - MAX_MS / DAY); long && prev.missions.day > 0 && day < missions.day; day++) {
        tally.d = beaten;
        for (const mission of r.missionsOn(day)) if (mission.group === 'daily' && doneOnce(mission, day)) pay(mission, day);
      }
      if (turned.daily) tally.d = beaten;
      if (turned.weekly) Object.assign(tally, { w: beaten, tower: 0, daily: 0 });
      Object.assign(tally, { day: missions.day, week: missions.week });
    }
    for (const mission of r.missionsOn(missions.day).sort((a, b) => (a.group === b.group ? 0 : a.group === 'daily' ? -1 : 1))) {
      const before = turned[mission.group] ? 0 : count(prev.missions.done, mission.id);
      if (before || !count(missions.done, mission.id)) continue;
      const period = mission.group === 'daily' ? missions.day : missions.week;
      if (!doneOnce(mission, period)) refuse('mission');
      pay(mission, period);
    }

    // ---- Presente diário: um por dia, na ordem. Sem internet na virada, dois ou mais podem chegar juntos.
    const { gift } = next;
    if (gift.day !== prev.gift.day || gift.step !== prev.gift.step) {
      const size = r.GIFT_DAYS.length;
      const last = Math.max(ledger.gift ?? 0, prev.gift.day);
      const took = (gift.step - prev.gift.step + size) % size || size;
      if (gift.step < 1 || gift.day <= last || gift.day > lastClaim || took > Math.min(gift.day - last, Math.max(1, gift.day - r.claimDayOf(from) + 1))) refuse('daily');
      ledger.gift = gift.day;
      for (let n = 0; n < took; n++) reward(r.rewardOf(r.GIFT_DAYS[(prev.gift.step + n) % size], next.level), next.level);
    }

    // ---- Sacrifício: Pals da caixa que saíram, da mesma espécie.
    const nextIds = new Set(palsIn(next).map((pal) => pal.id));
    if (nextIds.size !== next.team.length + next.box.length) refuse('pals');
    const gone = {};
    for (const pal of palsIn(prev)) if (!nextIds.has(pal.id) && r.canOffer(pal)) add(gone, pal.species, 1);
    const offered = Object.entries(gone).filter(([, n]) => n >= r.HEADS_MIN);
    // Cada giro soma uma duração do Açougueiro, até o máximo. Em uma ausência longa, também entram Pals capturados nela.
    const heads = sum(offered.map(([, n]) => n)) + (long ? sum(Object.entries(next.caught).map(([species, n]) => Math.max(0, n - count(prev.caught, species)))) : 0);
    const spins = Math.floor(heads / r.HEADS_MIN);
    if (next.ritual.butcher > prev.ritual.butcher) {
      if (spins === 0 && !long) refuse('ritual');
      if (next.ritual.butcher > Math.max(prev.ritual.butcher, now + SKEW_MS) + spins * r.BUTCHER.minutes * 60 * 1000) refuse('ritual');
    }
    if (next.ritual.butcher > now + r.RITUAL_HOURS * HOUR + SKEW_MS) refuse('ritual');
    for (const [species, n] of offered) {
      const own = r.itemsFrom(species);
      grant.any.push({ has: own.length > 0 ? (mat) => own.includes(mat) : () => true, amount: n * r.ITEMS_EACH });
    }

    // ---- Bless e incubadora, que gastam Dogecoins.
    let spentDoge = spentIn('doge');
    for (let n = 1; n <= paidEntries; n++) spentDoge += r.againCost(paidFrom + n);
    const { bless } = next;
    if (bless.tier > 0 && (bless.until > prev.bless.until + 60 * 1000 || bless.tier !== prev.bless.tier || bless.stat !== prev.bless.stat)) {
      if (bless.until > now + r.BLESS_MS + SKEW_MS || bless.day > lastClaim) refuse('bless');
      if (bless.day > (ledger.bless ?? prev.bless.day)) ledger.bless = bless.day;
      else spentDoge += r.BLESS_COST;
      take('bless4', 0.16, bless.tier >= 4 ? 1 : 0, 'bless');
      take('bless5', 0.04, bless.tier >= 5 ? 1 : 0, 'bless');
    }
    for (let n = prev.nests.length; n < next.nests.length; n++) spentDoge += r.NEST_COSTS[n];
    if (next.nests.length < prev.nests.length) refuse('nest');
    const eggsIn = (save) => [0, 1].map((rare) => sum(Object.entries(save.eggs).map(([key, n]) => (Number(r.eggOf(key).rare) === rare ? n : 0))) + save.nests.filter((nest) => nest && Number(r.eggOf(nest.egg).rare) === rare).length);
    const hatched = [0, 0];
    ledger.nests ??= [];
    next.nests.forEach((nest, n) => {
      const old_ = prev.nests[n];
      const same = old_ && nest && nest.egg === old_.egg && nest.until <= old_.until + 10 * 60 * 1000;
      if (same) return;
      if (old_) {
        const since = ledger.nests[n];
        const time = r.hatchTime(old_.egg);
        if (since ? now - since < time - 2 * 60 * 1000 : old_.until > now + HOUR) refuse('nest');
        hatched[Number(r.eggOf(old_.egg).rare)] += 1;
        const born = new Set(r.hatchesOf(old_.egg).map(([species]) => species));
        grant.pals.push({ fits: (one) => born.has(one), level: 1 });
        grant.caught += 1;
      }
      ledger.nests[n] = nest ? from : null; // pode ter sido logo depois da gravação anterior
    });
    const [eggsWere, eggsAre] = [eggsIn(prev), eggsIn(next)];
    ['egg', 'egg_rare'].forEach((name, rare) => take(name, fielded * r.WILD_EGG * (1 + server.egg / 100) * LUCK * (rare ? r.WILD_RARE : 1), eggsAre[rare] - eggsWere[rare] + hatched[rare] - grant.eggs[rare], 'egg'));

    // ---- Efígies.
    const spentOn = (statue, key) => sum(r.EFFIGIES[key].costs.slice(0, count(statue, key)));
    const found = [0, 0];
    for (const key of r.EFFIGY_IDS) {
      if (key === 'mimog') {
        if (spentOn(next.statue, key) > Object.values(next.caught).filter((n) => n >= r.MIMOG_AT).length) refuse('effigy');
        continue;
      }
      found[r.EFFIGIES[key].rare ? 1 : 0] += Math.max(0, count(next.effigies, key) + spentOn(next.statue, key) - count(prev.effigies, key) - spentOn(prev.statue, key));
    }
    take('effigy', fielded * r.EFFIGY_CHANCE * LUCK, found[0], 'effigy');
    take('effigy_rare', fielded * r.RARE_CHANCE * LUCK, found[1], 'effigy');

    // ---- Materiais e peças. O que a bancada, a base e as vendas gastaram conta como material achado a mais.
    const drops = merge([...places, ...(diveDrops ? [diveDrops] : [])]);
    const loot = (1 + bonus.loot / 100) * looting * Math.max(gain('loot', 'hunt'), diveDrops ? gain('loot', 'dungeon') : 1);
    let spentCoins = 0;
    if (prev.thief > now + 60 * 1000 && (next.thief < prev.thief - 60 * 1000 || next.thiefTimes < prev.thiefTimes)) spentCoins += r.POTION_COSTS[r.SIN_POTION]; // deixou de ser Ladrão, ou perde menos, antes da hora
    let base = {};
    for (const part of r.FORT) {
      for (let level = count(prev.fort, part); level < count(next.fort, part); level++) {
        const cost = r.fortCost(part, level);
        if (!cost || next.level < r.RAID_LEVEL) refuse('fort');
        spentCoins += cost.coins;
        for (const [mat, n] of Object.entries(cost.needs)) add(base, mat, n);
      }
    }
    for (const id of r.SPACES) {
      if (count(next.space, id) > r.spaceTop(id)) refuse('space');
      for (let level = count(prev.space, id); level < count(next.space, id); level++) {
        const cost = r.spaceCost(id, level);
        spentCoins += cost.coins;
        for (const [mat, n] of Object.entries(cost.needs)) add(base, mat, n);
      }
    }
    // Quem já tinha mais do que cabe não perde nada, só não guarda outro.
    if (next.box.length > Math.max(prev.box.length, r.spaceOf(next, 'box'))) refuse('space', `${next.box.length} Pals`);
    // made: quais ganhos são tratados como feitos na bancada. Devolve o saldo que sobra, ou null se não couber.
    // mixed: do que a bancada também faz, primeiro conta como achado o que couber.
    function settle(made, mixed = false) {
      const used = { ...base };
      const left_ = { ...left };
      const pieces = [...grant.pieces];
      const free = { ...grant.gear };
      const rarities = [0, 0, 0, 0, 0];
      const canDrop = (rarity) => Math.min(GEAR_CAPS[rarity][0], left[`g${rarity}`] ?? GEAR_CAPS[rarity][1]) + beaten * drops.gear[rarity] * LUCK * loot;
      const lost = {}; // peças gastas para melhorar outra
      const ups = Object.keys(next.gear).map((key) => [key, next.gear[key] - count(prev.gear, key)]);
      // Da maior raridade para a menor: a peça anterior pode ter sido achada, usada e já não aparecer.
      for (const [key, gain] of ups.sort((a, b) => r.pieceOf(b[0]).rarity - r.pieceOf(a[0]).rarity)) {
        let n = gain + count(lost, key);
        const gift = Math.min(Math.max(0, n), count(free, key));
        n -= gift;
        const { rarity } = r.pieceOf(key);
        const { from: source } = r.GEAR[r.pieceOf(key).id];
        for (; mixed && n > 0; n--) {
          const event = pieces.findIndex((fits) => fits(source));
          if (event >= 0) pieces.splice(event, 1);
          else if (drops.keys.has(key) && rarities[rarity] + 1 <= canDrop(rarity)) rarities[rarity] += 1;
          else break;
          found_.wealth += r.priceOf(key);
        }
        const recipe = n > 0 && r.recipeOf(key);
        if (recipe && made(recipe.needs)) {
          for (const [mat, each] of Object.entries(recipe.needs)) add(used, mat, each * n);
          if (recipe.from) add(lost, recipe.from, n);
          n = 0;
        }
        for (; n > 0; n--) {
          const event = pieces.findIndex((fits) => fits(source));
          if (event >= 0) pieces.splice(event, 1);
          else if (drops.keys.has(key)) rarities[rarity] += 1;
          else return `gear ${key}`;
          found_.wealth += r.priceOf(key);
        }
        if (gift > 0) found_.wealth += r.priceOf(key) * gift;
      }
      for (const [key, n] of Object.entries(lost)) if (count(next.gear, key) === 0 && count(prev.gear, key) < n) return `gear ${key} gasta`;
      for (let rarity = 0; rarity < 5; rarity++) {
        const have = canDrop(rarity);
        if (rarities[rarity] > have) return `gear raridade ${rarity}`;
        left_[`g${rarity}`] = Math.round(Math.min(GEAR_CAPS[rarity][0], have - rarities[rarity]) * 1e4) / 1e4;
      }
      // Materiais feitos na bancada, dos mais trabalhados para os mais simples.
      const any = grant.any.map((one) => ({ ...one }));
      const wants = {};
      const canFind = (mat) => {
        const cap = DROPS * (drops.high[mat] ?? 0);
        return (cap ? Math.min(cap, left_[`m_${mat}`] ?? cap) : 0) + beaten * (drops.mats[mat] ?? 0) * LUCK * loot;
      };
      const want = (mat) => count(next.mats, mat) - count(prev.mats, mat) + count(used, mat);
      const order = [...madeOrder(), ...Object.keys(r.MATERIALS).filter((mat) => !Object.hasOwn(r.MADE, mat))];
      for (const mat of order) {
        let n = want(mat);
        if (n <= 0) continue;
        const recipe = r.MADE[mat];
        if (recipe && made(recipe.needs)) {
          const picked = mixed ? Math.min(n, Math.floor(canFind(mat) + count(grant.mats, mat) + count(extra.mats, mat))) : 0;
          const times = Math.ceil((n - picked) / recipe.gives);
          for (const [part, each] of Object.entries(recipe.needs)) add(used, part, each * times);
          n = picked;
          if (n <= 0) continue;
        }
        found_.wealth += r.MATERIALS[mat].price * n;
        n -= count(grant.mats, mat) + count(extra.mats, mat);
        for (const one of any) {
          if (n <= 0 || !one.has(mat)) continue;
          const part = Math.min(n, one.amount);
          one.amount -= part;
          n -= part;
        }
        if (n > 0) wants[mat] = n;
      }
      for (const [mat, n] of Object.entries(wants)) {
        if (n > canFind(mat)) return `material ${mat} ${n} > ${canFind(mat)}`;
      }
      for (const mat of Object.keys(drops.mats)) {
        const cap = DROPS * drops.high[mat];
        if (!wants[mat] && left_[`m_${mat}`] === undefined) continue;
        const rest = Math.min(cap, left_[`m_${mat}`] ?? cap) + beaten * drops.mats[mat] * LUCK * loot - (wants[mat] ?? 0);
        if (rest >= cap) delete left_[`m_${mat}`];
        else left_[`m_${mat}`] = Math.round(rest * 100) / 100;
      }
      return left_;
    }
    let found_ = { wealth: 0 };
    const fell = (needs) => Object.keys(needs).every((mat) => count(next.mats, mat) < count(prev.mats, mat));
    let settled = settle(fell);
    for (const mixed of [false, true]) {
      if (typeof settled !== 'string') break;
      found_ = { wealth: 0 };
      settled = settle(() => true, mixed);
    }
    if (typeof settled === 'string') refuse(settled.split(' ')[0], settled);
    Object.assign(left, settled);
    for (const key of Object.keys(left)) if (key.startsWith('m_') && !(key in settled)) delete left[key];

    // ---- Dogecoins e fichas.
    if (next.doge > prev.doge + grant.doge - spentDoge) refuse('doge');
    // Orbes de Dragão Valiosos serão vendidos: só entram por presente do servidor e só saem na loja de Skins. Vale sempre a conta daqui.
    if (next.orbs > orbsNow) refuse('orbs');
    next.orbs = orbsNow;
    // A ficha do Boss sai no começo da luta, muitas vezes em uma gravação antes da vitória.
    const usedTokens = prev.tokens + grant.tokens - spentTokens - next.tokens;
    if (usedTokens < 0) refuse('tokens');
    ledger.entries = (ledger.entries ?? 1) + usedTokens - wins.filter((foe) => foe.group === 'legendary' || foe.group === 'raid').length;
    if (ledger.entries < 0) refuse('tokens');

    // ---- Experiência do jogador: quantos derrotados cada nível pediria.
    if (next.level - prev.level > LEVELS_AT_ONCE) refuse('level');
    let units = 0;
    for (let level = prev.level; level <= next.level; level++) {
      const start = level === prev.level ? prev.xp : 0;
      const end = level === next.level ? next.xp : r.xpToNext(level);
      units += Math.max(0, end - start) / (bestXp(level) * boosted('playerXp'));
    }
    if (next.xp >= r.xpToNext(next.level)) refuse('level');
    take('xp', fielded * LUMPS + extra.xp / bestXp(prev.level), units, 'level');

    // ---- Pals: quem já existia só ganha experiência; quem é novo tem de ter vindo de algum lugar.
    const old_ = new Map(palsIn(prev).map((pal) => [pal.id, pal]));
    const owned = {};
    for (const pal of palsIn(prev)) add(owned, pal.species, 1);
    for (const { species } of grant.traded) add(owned, species, 1); // um Pal do mercado não conta como captura
    const caught = {};
    for (const [species, n] of Object.entries(next.caught)) {
      const gain = n - Math.max(count(prev.caught, species), count(owned, species));
      if (gain > 0) caught[species] = gain;
    }
    const wild = new Map(); // espécie -> maior nível em que aparece
    for (const { id: hunt, species } of places) for (const one of species) wild.set(one, Math.max(wild.get(one) ?? 0, topOf(hunt, next.level)));
    const reserves = (long ? r.TEAM_MAX : Math.max(prev.team.length, next.team.length)) - 1; // também ganham uma parte
    let gained = 0;
    const between = (level, xp, pal) => {
      if (pal.level - level > LEVELS_AT_ONCE) refuse('pals');
      if (pal.xp >= r.xpToNext(pal.level)) refuse('pals');
      let total = pal.xp - xp;
      for (let at = level; at < pal.level; at++) total += r.xpToNext(at);
      return pal.level < level ? 0 : Math.max(0, total);
    };
    const talents = (list) => list.filter((n) => n >= 90).length;
    const fresh = [];
    let luckies = 0;
    const fromMarket = new Set();
    let begun = prev.active === null;
    for (const pal of palsIn(next)) {
      const before = old_.get(pal.id);
      if (before) {
        if (before.species !== pal.species || (before.kind ?? null) !== (pal.kind ?? null)) refuse('pals');
        if (r.hasOldTalents(before)) fresh.push(pal); // ganha um sorteio ao abrir o jogo
        else if (!Array.isArray(pal.iv) || pal.iv.some((n, at) => n !== before.iv[at])) refuse('talents');
        pal.born = r.bornOf(before);
        setPlus(pal, before.plus); // só quem dá é o admin, e não muda mais
        gained += between(before.level, before.xp ?? 0, pal);
        continue;
      }
      // Do Mercado Clandestino: tem de ser exatamente o Pal que saiu do anúncio.
      const deal = grant.traded.find((one) => one.species === pal.species && one.lucky === (pal.kind === 'lucky') && one.iv.every((n, at) => n === pal.iv?.[at]) && String(one.plus) === String(pal.plus));
      if (deal) {
        grant.traded.splice(grant.traded.indexOf(deal), 1);
        fromMarket.add(pal.id);
        pal.born = deal.born;
        gained += between(deal.level, deal.xp, pal);
        continue;
      }
      setPlus(pal);
      fresh.push(pal);
      if (begun && r.STARTERS.includes(pal.species)) { // o primeiro Pal da pessoa
        begun = false;
        pal.born = 1;
        gained += between(r.STARTER_LEVEL, 0, pal);
        if (count(caught, pal.species) > 0) grant.caught += 1;
        continue;
      }
      if (!(count(caught, pal.species) > 0)) refuse('pals', `${pal.species} sem captura`);
      const lucky = pal.kind === 'lucky';
      if (lucky && r.isHuman(pal.species)) refuse('pals', `${pal.species} lucky`);
      const sources = grant.pals.filter((one) => one.fits(pal.species) && (!lucky || one.lucky || one.wild));
      if (wild.has(pal.species)) sources.push({ level: wild.get(pal.species), wild: true });
      if (sources.length === 0) refuse('pals', `${pal.species} sem origem`);
      sources.sort((a, b) => a.level - b.level);
      const source = sources.find((one) => one.level >= pal.level) ?? sources.at(-1);
      if (!source.wild) grant.pals.splice(grant.pals.indexOf(source), 1);
      if (source.prey) {
        delete ledger.prey[source.prey];
        grant.caught += 1;
      }
      pal.born = Math.min(pal.born ?? pal.level, source.level); // é o que o mercador paga
      if (lucky && source.wild) luckies += 1;
      gained += between(source.level, 0, pal);
    }
    const newOnes = {};
    for (const pal of palsIn(next)) if (!old_.has(pal.id) && !fromMarket.has(pal.id)) add(newOnes, pal.species, 1);
    for (const [species, n] of Object.entries(newOnes)) if (n > count(caught, species)) refuse('pals', `${n} ${species}, ${count(caught, species)} capturados`);
    for (const species of Object.keys(caught)) if (!wild.has(species) && !r.STARTERS.includes(species) && !newOnes[species] && !grant.pals.some((one) => one.fits(species))) refuse('pals', `${species} fora da área`);
    // Com o depósito cheio, o chefe capturado conta, mas é solto.
    for (const key of Object.keys(ledger.prey)) {
      const { species } = foes.get(key);
      if (wild.has(species) || !(count(caught, species) > count(newOnes, species))) continue;
      delete ledger.prey[key];
      grant.caught += 1;
    }
    take('caught', fielded * r.CATCH_MAX * 1.1, sum(Object.values(caught)) - grant.caught, 'pals');
    take('lucky', fielded * r.LUCKY.chance * (1 + server.lucky / 100) * (boosting('lucky') ? r.LUCKY_BOOST : 1) * LUCK, luckies, 'lucky');
    take('pal', fielded * LUMPS + extra.xp / bestXp(next.level), gained / (bestXp(next.level) * boosted('palXp') * (1 + r.SHARED_XP * reserves)), 'palLevel');

    // ---- Auto Venda: só de quem foi capturado agora numa área e não ficou, e pelo preço do mercador. Os que ela nunca vende: keepRules.js.
    const sold = Math.max(0, next.sold.n - prev.sold.n);
    const paidFor = Math.max(0, next.sold.coins - prev.sold.coins);
    if (sold > 0 || paidFor > 0) {
      // Ela é do VIP. Quem estava com o jogo aberto quando ela deixou de ser de todos ainda vende por um dia, até a página se atualizar.
      if (prev.vip < from - SKEW_MS && next.vip <= from) {
        ledger.freeSale ??= now;
        if (now - ledger.freeSale > DAY) refuse('sale', 'sem VIP');
      }
      const gone = Object.entries(caught).filter(([species]) => wild.has(species)).flatMap(([species, n]) => Array(Math.min(sold, Math.max(0, n - count(newOnes, species)))).fill(species));
      const worthOf = (iv) => sum(gone.map((species) => r.valueOf({ species, level: wild.get(species), born: wild.get(species), iv: [iv, iv, iv] }) + 1).sort((one, two) => two - one).slice(0, sold));
      if (gone.length < sold || paidFor > worthOf(SOLD_TALENT)) refuse('sale', `${sold} por ${paidFor}, de ${gone.length}: ${JSON.stringify(caught)} novos ${JSON.stringify(newOnes)} em ${[...wild.keys()]}, até ${worthOf(SOLD_TALENT)}`);
      // Cada venda pode ter tido sorte nos talentos; muitas seguidas, não.
      take('sale', sold * 1.15, (sold * paidFor) / worthOf(40), 'sale');
      grant.wealth += paidFor;
    }

    // ---- Exotic Spheres e boosts: nada aqui se compra com moedas. O que passa do que a pessoa tinha mais o que ganhou não é gravado.
    // Com a efígie de Lunaris, uma esfera jogada antes da última gravação pode voltar depois dela: back guarda quantas ainda podem.
    const mine = count(prev.spheres, r.ORB_SPHERE) + grant.exotic;
    const gone_ = mine - count(next.spheres, r.ORB_SPHERE);
    const odds = Math.min(0.9, bonus.sphere / 100);
    const returns = odds > 0 ? Math.min(SPHERES_BACK, ledger.back ?? SPHERES_BACK) : 0;
    const returned = Math.floor(Math.min(returns, Math.max(0, -gone_)));
    if (odds > 0) ledger.back = Math.round((returns - returned + Math.max(0, gone_) * 1.2 * (odds / (1 - odds))) * 100) / 100;
    const exotics = Math.min(count(next.spheres, r.ORB_SPHERE), mine + returned);
    if (exotics > 0) next.spheres[r.ORB_SPHERE] = exotics;
    else delete next.spheres[r.ORB_SPHERE];
    for (const key of r.BOOST_EFFECTS) next.boosts[key] = Math.min(count(next.boosts, key), count(prev.boosts, key) + count(grant.boosts, key) + 1);

    // ---- Moedas e tudo o que se compra e vende por elas, em uma conta só.
    const wealthOf = (save) => save.coins
      + sum(Object.entries(save.spheres).map(([key, n]) => (r.SPHERES[key]?.cost ?? 0) * n))
      + sum(Object.entries(save.potions).map(([key, n]) => (r.POTION_COSTS[key] ?? 0) * n))
      + sum(Object.entries(save.mats).map(([key, n]) => (r.MATERIALS[key]?.price ?? 0) * n))
      + sum(Object.entries(save.gear).map(([key, n]) => (r.pieceOf(key) ? r.priceOf(key) : 0) * n));
    const [had, has] = [wealthOf(prev), wealthOf(next)];
    const earned = has - had + spentCoins - grant.wealth - found_.wealth - 100 - had * 1e-9;
    take('coin', fielded * LUMPS, Math.max(0, earned) / bestCoins, 'coins');

    // Talentos altos são raros: 90 ou mais sai em 3% dos sorteios (um pouco mais no Lucky, no ovo e com a estátua).
    // Conta todo Pal capturado, e não só os que ficaram: a Auto Venda vende os comuns e, com o depósito cheio, eles são soltos. Sobrando só os
    // bons, a pessoa pareceria ter sorte demais.
    const rolls = Math.max(fresh.length + sold, sum(Object.values(caught)));
    if (rolls > 0) {
      const high = fresh.map((pal) => talents(pal.iv ?? []));
      take('one90', rolls * 0.3, sum(high), 'talents');
      take('two90', rolls * 0.025, high.filter((n) => n >= 2).length, 'talents');
      take('three90', rolls * 0.001, high.filter((n) => n >= 3).length, 'talents');
    }
    return ledger;
  }

  // Os materiais da bancada em uma ordem em que cada um vem antes dos que ele gasta.
  let orderCache = null;
  function madeOrder() {
    if (orderCache) return orderCache;
    const done = new Set();
    const list = [];
    const visit = (mat) => {
      if (done.has(mat) || !Object.hasOwn(r.MADE, mat)) return;
      done.add(mat);
      Object.keys(r.MADE[mat].needs).forEach(visit);
      list.unshift(mat);
    };
    Object.keys(r.MADE).forEach(visit);
    orderCache = list;
    return list;
  }

  // Confere e devolve o progresso a gravar, já sem o que não existe no jogo, ou { refused: motivo }. savedAt: a gravação anterior, em ms.
  function check(id, prevRaw, nextRaw, savedAt, now = Date.now()) {
    const row = rowOf.get(id);
    const next = tidy(nextRaw);
    if (titles.owns(id, nextRaw.title)) next.title = nextRaw.title; // dado pelo admin: não se ganha jogando
    const from = row?.at ?? savedAt ?? now;
    try {
      const ledger = compare(id, full(prevRaw ?? {}), next, row ? JSON.parse(row.ledger) : {}, from, now);
      return { save: next, commit: () => setRow.run({ id, at: now, ledger: JSON.stringify(ledger) }) };
    } catch (err) {
      if (!(err instanceof Refused)) throw err;
      addRefused.run({ id, at: from, reason: err.message, now });
      console.warn(`[idle] progresso recusado, conta ${id}: ${err.message}${err.detail && ` (${err.detail})`}`);
      return { refused: err.message, detail: err.detail };
    }
  }

  return {
    ready,
    check,
    renumber,
    // O tempo com o jogo fechado não rende nada.
    opened: (id, now = Date.now()) => setRow.run({ id, at: now, ledger: rowOf.get(id)?.ledger ?? '{}' }),
    // Começou uma luta em grupo. Fica gravado, para valer também depois que o servidor reinicia.
    group(id, now = Date.now()) {
      const row = rowOf.get(id);
      setRow.run({ id, at: row?.at ?? now, ledger: JSON.stringify({ ...JSON.parse(row?.ledger ?? '{}'), group: now }) });
    }
  };
}

module.exports = { createGuard };

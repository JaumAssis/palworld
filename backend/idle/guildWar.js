// A guerra das guildas e o chefe das reservas, todo dia às 19:00 de Brasília. As regras estão em frontend/src/idle/guildWarRules.js.
//
// Ninguém precisa estar online: o servidor lê o progresso gravado de cada um, roda as lutas e guarda o resultado. As lutas ficam guardadas só
// até a guerra seguinte, para quem é de uma das duas guildas assistir.
//
// Na guerra, as guildas se enfrentam em rodadas, duas a duas. Cada uma manda uma pessoa por vez, da mais fraca à mais forte. Quem perde sai, e
// quem vence continua com os Pals que sobraram, com a vida que tinham. A guilda cai quando não tem mais ninguém.
const crypto = require('crypto');
const { dressed } = require('./palWorn');

const TICK_MS = 20 * 1000;
const TRIES = 3; // depois disso, o dia passa sem guerra: um erro não pode travar os seguintes
const GRACE_MS = 10 * 60 * 1000; // o bônus do chefe só acaba depois de o seguinte sair

const load = (name) => import(`../../frontend/src/idle/${name}.js`);
const pause = () => new Promise((done) => { setImmediate(done); }); // entre uma luta e outra, o servidor atende os pedidos

// Os bônus de guilda de alguém, para o jogo (guilds.js) e para guard.js. null: sem guilda.
function createPerks(db) {
  const rowOf = db.prepare('SELECT g.points, g.boost, g.raid, g.raid_until AS raidUntil, CASE p.squad WHEN 1 THEN g.rank ELSE 0 END AS rank FROM idle_guild_people p JOIN idle_guilds g ON g.id = p.guild_id WHERE p.player_id = ?');
  return (playerId) => rowOf.get(playerId) ?? null;
}

function createGuildWar(db, banOf) {
  let r = null;
  const ready = Promise.all(['balance', 'guildWarRules', 'sky'].map(load)).then((parts) => {
    r = Object.assign({}, ...parts);
    setInterval(() => { tick(); }, TICK_MS).unref?.();
  });
  ready.catch((err) => console.error('[idle] guerra das guildas desligada:', err.message));

  const clockOf = db.prepare('SELECT day, month FROM idle_guild_clock WHERE id = 1');
  const startClock = db.prepare('INSERT OR IGNORE INTO idle_guild_clock (id, day, month) VALUES (1, ?, ?)');
  const setDay = db.prepare('UPDATE idle_guild_clock SET day = ? WHERE id = 1');
  const setMonth = db.prepare('UPDATE idle_guild_clock SET month = ? WHERE id = 1');

  const everyGuild = db.prepare('SELECT id, enrolled FROM idle_guilds ORDER BY gp DESC, points DESC, id');
  const peopleOf = db.prepare('SELECT player_id AS id, squad FROM idle_guild_people WHERE guild_id = ?');
  const saveOf = db.prepare('SELECT data FROM idle_saves WHERE player_id = ?').pluck();
  const exists = db.prepare('SELECT 1 FROM idle_guilds WHERE id = ?');
  const addDay = db.prepare(`INSERT OR REPLACE INTO idle_guild_days (day, guild_id, place, guilds, killed, lost, survive, defeat, boss, hp, taken, people, bonus)
    VALUES (@day, @id, @place, @guilds, @killed, @lost, @survive, @defeat, @boss, @hp, @taken, @people, @bonus)`);
  const noFights = db.prepare('DELETE FROM idle_guild_fights');
  const addFight = db.prepare('INSERT INTO idle_guild_fights (a_guild, a_id, b_guild, b_id, winner, a_down, b_down, taken, setup) VALUES (@aGuild, @aId, @bGuild, @bId, @winner, @aDown, @bDown, @taken, @setup)');
  const addPoints = db.prepare('UPDATE idle_guilds SET gp = gp + ? WHERE id = ?');
  const setRaid = db.prepare('UPDATE idle_guilds SET raid = ?, raid_until = ? WHERE id = ?');
  const setRank = db.prepare('UPDATE idle_guilds SET rank = ? WHERE id = ?');
  const ranked = db.prepare('SELECT id FROM idle_guilds WHERE gp > 0 ORDER BY gp DESC, points DESC, id').pluck();
  const noRank = db.prepare('UPDATE idle_guilds SET rank = 0');
  const fought = db.prepare('UPDATE idle_guild_people SET wars = wars + 1 WHERE player_id = ? AND guild_id = ?');
  const winners = db.prepare('SELECT player_id FROM idle_guild_people WHERE guild_id = ? AND squad = 1 AND wars >= ?').pluck();
  const addGift = db.prepare("INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, ?, 'guildMonth')");
  const newMonth = [db.prepare('UPDATE idle_guilds SET gp = 0'), db.prepare('UPDATE idle_guild_people SET wars = 0')];

  const seed = () => crypto.randomInt(2 ** 32);
  const downIn = (units, from, to) => units.slice(from, to).filter((hp) => hp <= 0).length;

  // Quem de uma guilda tem com o que lutar, do mais fraco ao mais forte.
  async function fightersOf(guildId, squad, sky) {
    const list = [];
    for (const { id, squad: in_ } of peopleOf.all(guildId)) {
      if (in_ !== squad || banOf(id)) continue;
      const data = saveOf.get(id);
      const save = data && JSON.parse(data);
      await pause();
      if (!save?.active) continue;
      const units = r.warUnits(dressed(save), sky);
      if (units.length > 0) list.push({ id, guild: guildId, units, power: r.warPower(save) });
    }
    return list.sort((a, b) => a.power - b.power || a.id - b.id);
  }

  async function war(guilds, sky) {
    const sides = [];
    for (const { id } of guilds.filter(({ enrolled }) => enrolled)) {
      if (sides.length >= r.WAR_GUILDS) break;
      const people = (await fightersOf(id, 1, sky)).slice(-r.SQUAD);
      if (people.length > 0) sides.push({ id, people, ids: people.map((one) => one.id), killed: 0, lost: 0, fell: Infinity });
    }
    if (sides.length < r.WAR_MIN) return { sides: [], fights: [] };
    const fights = [];
    const standing = () => sides.filter(({ people }) => people.length > 0);
    for (let round = 1, left = standing(); left.length > 1; round++, left = standing()) {
      const order = left.map((side) => [seed(), side]).sort((a, b) => a[0] - b[0]).map(([, side]) => side);
      for (let n = 0; n + 1 < order.length; n += 2) {
        const pair = [order[n], order[n + 1]];
        const [a, b] = pair.map(({ people }) => people[0]);
        const setup = r.warSetup(a.units, b.units, seed(), sky);
        const { winner, hp } = r.runWar(setup);
        const cut = a.units.length;
        const downs = [downIn(hp, 0, cut), downIn(hp, cut)];
        pair.forEach((side, i) => {
          side.lost += downs[i];
          side.killed += downs[1 - i];
        });
        fights.push({ aGuild: a.guild, aId: a.id, bGuild: b.guild, bId: b.id, winner, aDown: downs[0], bDown: downs[1], taken: 0, setup: JSON.stringify(setup) });
        const best = winner === 0 ? a : b;
        best.units = best.units.map((unit, i) => ({ ...unit, hp: hp[winner === 0 ? i : cut + i] })).filter((unit) => unit.hp > 0);
        const beaten = pair[1 - winner];
        beaten.people.shift();
        if (beaten.people.length === 0) beaten.fell = round;
        await pause();
      }
    }
    // Quem caiu por último fica na frente. Na mesma rodada, quem derrubou mais.
    sides.sort((a, b) => (b.fell === a.fell ? b.killed - a.killed || a.id - b.id : b.fell - a.fell));
    sides.forEach((side, n) => {
      side.place = n + 1;
      side.survive = r.surviveScore(n + 1);
      side.defeat = r.defeatScore(1 + sides.filter(({ killed }) => killed > side.killed).length, side.killed);
    });
    return { sides, fights };
  }

  async function raid(guildId, species, sky) {
    const fights = [];
    let taken = 0;
    for (const { id, units } of await fightersOf(guildId, 0, sky)) {
      const setup = r.raidSetupOf(units, species, seed(), sky);
      const { winner, hp } = r.runWar(setup);
      const hurt = r.RAID_HP - hp.at(-1);
      taken += hurt;
      fights.push({ aGuild: guildId, aId: id, bGuild: null, bId: null, winner, aDown: downIn(hp, 0, units.length), bDown: winner === 0 ? 1 : 0, taken: hurt, setup: JSON.stringify(setup) });
      await pause();
    }
    const total = fights.length * r.RAID_HP;
    return { fights, people: fights.length, hp: total, taken, bonus: fights.length > 0 ? r.raidBonus(taken, total) : 0 };
  }

  const finish = db.transaction((day, { sides, fights }, raids, species, until) => {
    noFights.run();
    for (const one of fights) addFight.run(one);
    const places = new Map(sides.map((side) => [side.id, side]));
    for (const [id, boss] of raids) {
      if (!exists.get(id)) continue; // acabou no meio da guerra
      const side = places.get(id);
      for (const one of boss.fights) addFight.run(one);
      setRaid.run(boss.bonus, until, id);
      if (side) {
        addPoints.run(Math.round(side.survive + side.defeat), id);
        for (const one of side.ids) fought.run(one, id);
      }
      if (!side && boss.people === 0) continue;
      addDay.run({
        day, id, place: side?.place ?? null, guilds: side ? sides.length : null, killed: side?.killed ?? 0, lost: side?.lost ?? 0, survive: side?.survive ?? 0, defeat: side?.defeat ?? 0,
        boss: boss.people > 0 ? species : null, hp: boss.hp, taken: boss.taken, people: boss.people, bonus: boss.bonus
      });
    }
    noRank.run();
    ranked.all().forEach((id, n) => setRank.run(r.rankBonus(n + 1), id));
    setDay.run(day);
  });

  async function fightDay(day, now) {
    const sky = r.skyOf(now);
    const species = r.raidBossOf(day);
    const guilds = everyGuild.all();
    const result = await war(guilds, sky);
    const raids = new Map();
    for (const { id } of guilds) raids.set(id, await raid(id, species, sky));
    finish(day, result, raids, species, now + r.warLeft(now) + GRACE_MS);
  }

  // O mês virou: os times das primeiras guildas recebem o prêmio, e os pontos de guerra recomeçam.
  const closeMonth = db.transaction((month) => {
    ranked.all().slice(0, r.MONTH_PRIZES.at(-1)[0]).forEach((id, n) => {
      for (const person of winners.all(id, r.MONTH_WARS)) addGift.run(person, JSON.stringify([{ kind: 'doge', amount: r.monthPrize(n + 1) }]), String(n + 1));
    });
    newMonth.forEach((one) => one.run());
    setMonth.run(month);
  });

  let busy = false;
  let failed = 0;
  async function tick(now = Date.now()) {
    if (busy || !r) return;
    busy = true;
    const day = r.warDay(now);
    try {
      startClock.run(day, r.monthOf(now));
      const clock = clockOf.get();
      if (clock.month < r.monthOf(now)) closeMonth(r.monthOf(now));
      if (clock.day < day) await fightDay(day, now);
      failed = 0;
    } catch (err) {
      console.error('[idle] guerra das guildas:', err.message);
      failed += 1;
      if (failed >= TRIES) {
        setDay.run(day);
        failed = 0;
      }
    } finally {
      busy = false;
    }
  }

  return { ready, tick };
}

module.exports = { createGuildWar, createPerks };

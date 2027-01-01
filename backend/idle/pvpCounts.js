// Quanto cada pessoa já lutou contra outros jogadores hoje e nesta semana, para as missões de PvP: o PvP (queue.js), a Arena (colosseum.js) e
// a Invasão (arena.js) anotam aqui, o jogo mostra e guard.js confere antes de aceitar o prêmio. Só números, sem dizer contra quem.
const load = (name) => import(`../../frontend/src/idle/${name}.js`);

function createPvpCounts(db) {
  let rules = null;
  const ready = Promise.all(['missionRules', 'pvpDeeds'].map(load)).then((parts) => { rules = Object.assign({}, ...parts); });
  ready.catch((err) => console.error('[idle] missões de PvP desligadas:', err.message));

  const rowOf = db.prepare('SELECT deeds FROM idle_pvp WHERE player_id = ? AND period = ?').pluck();
  const setRow = db.prepare('INSERT INTO idle_pvp (player_id, period, deeds, at) VALUES (@id, @period, @deeds, @now) ON CONFLICT(player_id, period) DO UPDATE SET deeds = excluded.deeds, at = excluded.at');

  const read = (id, period) => JSON.parse(rowOf.get(id, period) ?? '{}');
  const periodsAt = (now) => ({ day: rules.claimDayOf(now), week: rules.weekOf(rules.dayOf(now)) });

  const add = db.transaction((id, deeds, now) => {
    const { day, week } = periodsAt(now);
    for (const period of [`d${day}`, `w${week}`]) {
      const sum = read(id, period);
      for (const kind of rules.DEEDS) if (deeds[kind] > 0) sum[kind] = (sum[kind] ?? 0) + deeds[kind];
      setRow.run({ id, period, deeds: JSON.stringify(sum), now });
    }
  });

  return {
    ready,
    // Uma luta que acabou. Um erro aqui não pode desfazer a luta.
    note(id, setup, side, end, raid = false) {
      if (!rules) return;
      try {
        add(id, rules.deedsOf(setup, side, end, raid), Date.now());
      } catch (err) {
        console.error('[idle] missões de PvP:', err.message);
      }
    },
    shown(id) {
      if (!rules) return null;
      const { day, week } = periodsAt(Date.now());
      return { day, week, daily: read(id, `d${day}`), weekly: read(id, `w${week}`) };
    },
    countOf: (id, { group, kind }, period) => read(id, `${group[0]}${period}`)[kind] ?? 0
  };
}

module.exports = { createPvpCounts };

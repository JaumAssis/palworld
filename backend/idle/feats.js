// As vitórias que dão skin: semanas da Arena em 1º lugar (colosseum.js) e, no PvP (queue.js), vitórias com o time todo de um elemento só. Quantas
// cada uma pede está em frontend/src/idle/skins.js. Só números, sem dizer contra quem, e ficam guardados enquanto a conta existir. A skin vai
// uma vez, pela fila de idle_gifts, na vitória que completa a conta.
const express = require('express');

const load = (name) => import(`../../frontend/src/idle/${name}.js`);

function createFeats(db) {
  let rules = null;
  const ready = Promise.all(['skins', 'balance', 'arenaRules'].map(load)).then((parts) => { rules = Object.assign({}, ...parts); });
  ready.catch((err) => console.error('[idle] skins por vitórias desligadas:', err.message));

  const addOne = db.prepare('INSERT INTO idle_feats (player_id, skin, wins) VALUES (?, ?, 1) ON CONFLICT(player_id, skin) DO UPDATE SET wins = wins + 1 RETURNING wins').pluck();
  const winsOf = db.prepare('SELECT skin, wins FROM idle_feats WHERE player_id = ?');
  const addGift = db.prepare("INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, '', 'skinWon')");

  // Mais uma vitória na conta daquela skin. Chame dentro de uma transação.
  function add(id, skin) {
    if (addOne.get(id, skin) === rules.winsFor(skin)) addGift.run(id, JSON.stringify([{ kind: 'skin', id: skin }]));
  }

  // Os elementos que todos os Pals daquele lado têm. Precisa do time completo.
  function elementsOf({ units }, side) {
    const team = units.filter((unit) => unit.side === side && !unit.wall);
    return team.length < rules.ARENA_TEAM ? [] : rules.ELEMENT_SKINS.filter((el) => team.every(({ species }) => rules.SPECIES[species].el.includes(el)));
  }
  const addAll = db.transaction((id, skins) => skins.forEach((skin) => add(id, skin)));

  const router = express.Router();
  router.get('/feats', (req, res) => res.json(Object.fromEntries(winsOf.all(req.playerId).map(({ skin, wins }) => [skin, wins]))));

  return {
    router, ready, add,
    // Quem venceu uma partida do PvP. Um erro aqui não pode desfazer a luta.
    noteDuel(id, setup, side) {
      if (!rules) return;
      try {
        addAll(id, elementsOf(setup, side));
      } catch (err) {
        console.error('[idle] skins por vitórias:', err.message);
      }
    }
  };
}

module.exports = { createFeats };

// O prêmio de quem entra no servidor do Palidle no Discord com a conta vinculada: uma vez por conta do jogo e uma vez por conta do Discord.
// Quem confere se a pessoa está no servidor é backend/auth/social.js.
//
// Para o mesmo Discord não ganhar em várias contas, fica guardada uma marca dele: um código embaralhado com o segredo do servidor, do qual não
// se tira o número da conta. O número em si só existe no vínculo (user_logins), e desvincular o apaga.
const crypto = require('crypto');
const { prepareSchema } = require('./schema');

const PRIZE = [{ kind: 'orb', amount: 5 }]; // Orbes de Dragão Valiosos. O texto da janela (Discord.jsx) diz o mesmo número

// playerOf(userId): a conta do jogo de quem entrou no site.
function createDiscordPrize(db, { playerOf, secret }) {
  prepareSchema(db);
  const claimedBy = db.prepare('SELECT 1 FROM idle_discord WHERE player_id = ?').pluck();
  const claim = db.prepare('INSERT OR IGNORE INTO idle_discord (mark, player_id) VALUES (?, ?)');
  const addGift = db.prepare("INSERT INTO idle_gifts (player_id, items, note, source) VALUES (?, ?, '', 'discordPrize')");
  const markOf = (subject) => crypto.createHmac('sha256', secret).update(`palidle-discord:${subject}`).digest('hex');

  return {
    claimed: (userId) => Boolean(claimedBy.get(playerOf(userId))),
    // ganhou, ja (esta conta do jogo já tinha ganhado) ou repetido (este Discord já deu o prêmio a outra conta).
    give: db.transaction((userId, subject) => {
      const playerId = playerOf(userId);
      if (!playerId) throw new Error('conta sem jogador');
      if (claimedBy.get(playerId)) return 'ja';
      if (claim.run(markOf(subject), playerId).changes === 0) return 'repetido';
      addGift.run(playerId, JSON.stringify(PRIZE));
      return 'ganhou';
    })
  };
}

module.exports = { createDiscordPrize };

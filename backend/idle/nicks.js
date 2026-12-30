// Nickname do Palidle: um por conta, e nunca dois iguais.
const NICK_RE = /^[\p{L}\p{N}_]{3,16}$/u; // igual ao de frontend/src/idle/look.js

// O nickname pronto para gravar, ou '' se não servir.
function cleanNick(raw) {
  const nick = typeof raw === 'string' ? raw.trim().normalize('NFC') : '';
  return NICK_RE.test(nick) ? nick : '';
}

// O que é comparado para saber se já existe: maiúscula e acento não contam, então João, joao e JOAO são o mesmo.
const nickKey = (nick) => nick.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();

module.exports = { cleanNick, nickKey };

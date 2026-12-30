const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);
const KEY_LENGTH = 64;

// O custo recomendado pela OWASP para scrypt com 16 MB de memória é p = 5. O hash guarda o p que usou ("salt:hash:p"); os
// antigos, sem ele, valem p = 1 e são trocados no próximo login (ver needsRehash).
const COST = 5;
const PASSWORD_MAX = 200; // senha enorme só serve para gastar processamento

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, KEY_LENGTH, { p: COST });
  return `${salt}:${derivedKey.toString('hex')}:${COST}`;
}

async function verifyPassword(password, stored) {
  const [salt, hashHex, cost] = stored.split(':');
  const hashBuffer = Buffer.from(hashHex, 'hex');
  const candidateBuffer = await scrypt(password, salt, KEY_LENGTH, { p: Number(cost) || 1 });
  return crypto.timingSafeEqual(hashBuffer, candidateBuffer);
}

const needsRehash = (stored) => Number(stored.split(':')[2] || 1) !== COST;

// Hash sintaticamente válido (mesmo formato "salt:hash" em hex de hashPassword, mesmo KEY_LENGTH)
// mas sem senha correspondente nenhuma — usado só pelos bots permanentes (ver seedBotPlayers em
// server.js), que precisam de uma linha em `users` mas nunca devem conseguir logar de verdade. O
// formato exato importa: sem o ":" o login estoura em Buffer.from(undefined,'hex'); um hash de
// tamanho errado faz timingSafeEqual LANÇAR (500 em vez de 401 — um oráculo de "essa conta é bot").
function unusableHash() {
  const salt = crypto.randomBytes(16).toString('hex');
  const fakeHash = crypto.randomBytes(KEY_LENGTH).toString('hex');
  return `${salt}:${fakeHash}:${COST}`;
}

module.exports = { hashPassword, verifyPassword, needsRehash, unusableHash, PASSWORD_MAX };

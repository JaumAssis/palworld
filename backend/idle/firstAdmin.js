// Primeiro admin do /idle, criado sozinho uma única vez, na primeira subida do servidor (schema.js).
// Aqui só fica o hash. A senha é aleatória, com 24 letras e números, então o hash não serve para descobri-la.
// Nunca coloque aqui o hash de uma senha escolhida por uma pessoa: essa dá para adivinhar. Para trocar, rode setAdmin.js no servidor.
module.exports = {
  username: 'admin',
  passwordHash: 'd6826b048911bb9e48257bfebf633f01:36626c74f3689be5165d834d27eb5f7440c8513562ec10fcfcf95de335e10bfaaa6cd6bdff9e54af80e7f75e4c653a94075dd8a427d6b9000f9f0fbd7a1b1bde'
};

// Qual versão do jogo está no ar: muda quando algum arquivo dele muda. A página aberta compara com a que ela carregou e se recarrega
// (frontend/src/idle/useFreshPage.js). É só um resumo dos arquivos: não diz nada de quem joga nem do servidor.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '../../frontend/src/idle');

function readBuild() {
  const hash = crypto.createHash('sha256');
  const files = fs.readdirSync(ROOT, { recursive: true }).map(String).filter((name) => /\.(jsx?|css|json)$/.test(name)).sort();
  for (const name of files) hash.update(name).update(fs.readFileSync(path.join(ROOT, name)));
  return hash.digest('hex').slice(0, 12);
}

module.exports = { BUILD: readBuild() };

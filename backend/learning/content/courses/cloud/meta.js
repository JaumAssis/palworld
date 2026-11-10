// Metadados do curso de Computação em Nuvem — usados no catálogo e no cabeçalho da trilha. `id`
// precisa bater com o nome desta pasta (courses/cloud), checado no boot por validateAll em
// ../../index.js. order: 20 — depois de Infraestrutura como Código no catálogo (a ordem visual é
// manual, ver LearningCatalog.jsx). Ângulo técnico e de arquitetura: como os serviços de nuvem
// (computação, armazenamento, redes, bancos, filas, contêineres, funções, identidade e
// observabilidade) funcionam por dentro e como combiná-los. Os exemplos executáveis são simulações
// em Python (biblioteca padrão), sem conta de nuvem real; todo dado, custo e segredo é fictício.
module.exports = {
  id: 'cloud',
  order: 20,
  title: 'Computação em Nuvem',
  subtitle: 'Como os serviços de nuvem funcionam por dentro e como combiná-los: computação, armazenamento, redes, dados, mensageria e segurança, da primeira aplicação à arquitetura resiliente.',
  accent: '#65a30d'
};

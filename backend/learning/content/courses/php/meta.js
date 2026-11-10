// Metadados do curso de PHP — usados no catálogo e no cabeçalho da trilha. `id` precisa bater com
// o nome desta pasta (courses/php), checado no boot por validateAll em ../../index.js.
// order: 16 — depois de Frameworks Frontend no catálogo (a ordem visual é manual, ver
// LearningCatalog.jsx). Ensina PHP moderno (família 8.x); o código PHP puro dos slides foi
// executado de verdade com o PHP do XAMPP da máquina de autoria, o que depende de Composer,
// frameworks ou serviços externos está marcado como ilustrativo.
module.exports = {
  id: 'php',
  order: 16,
  title: 'PHP',
  subtitle: 'Back-end com PHP moderno: da primeira linha a aplicações seguras, APIs, frameworks e operação em produção.',
  accent: '#777bb4'
};

// Metadados do curso de Big Data — usados no catálogo e no cabeçalho da trilha. `id` precisa bater
// com o nome desta pasta (courses/bigdata), checado no boot por validateAll em ../../index.js.
// order: 17 — depois de PHP no catálogo (a ordem visual é manual, ver LearningCatalog.jsx).
// Curso conceitual de dados em escala: os exemplos executáveis usam Python (biblioteca padrão) e
// SQLite e todo dado é fictício; sistemas como Spark, Kafka e Hive aparecem como ilustrativos.
module.exports = {
  id: 'bigdata',
  order: 17,
  title: 'Big Data',
  subtitle: 'Dados em escala: armazenamento, processamento, pipelines, governança e privacidade, do conceito à arquitetura de plataforma.',
  accent: '#f59e0b'
};

// Metadados do curso de Infraestrutura como Código — usados no catálogo e no cabeçalho da trilha.
// `id` precisa bater com o nome desta pasta (courses/iac), checado no boot por validateAll em
// ../../index.js. order: 19 — depois de Modelos de Nuvem no catálogo (a ordem visual é manual, ver
// LearningCatalog.jsx). Curso sobre a prática de declarar, versionar, revisar, testar e aplicar
// infraestrutura por código: os exemplos executáveis são simulações em Python (biblioteca padrão) e
// comandos reais de Git; arquivos e comandos de ferramentas (Terraform, Ansible etc.) aparecem como
// ilustrativos e todo dado, custo e segredo é fictício.
module.exports = {
  id: 'iac',
  order: 19,
  title: 'Infraestrutura como Código',
  subtitle: 'Declarar, versionar, revisar, testar e aplicar infraestrutura por código: do estado desejado a pipelines, políticas e plataformas seguras.',
  accent: '#e11d48'
};

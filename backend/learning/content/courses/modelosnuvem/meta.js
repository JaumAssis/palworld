// Metadados do curso de Modelos de Nuvem — usados no catálogo e no cabeçalho da trilha. `id` precisa
// bater com o nome desta pasta (courses/modelosnuvem), checado no boot por validateAll em ../../index.js.
// order: 18 — depois de Big Data no catálogo (a ordem visual é manual, ver LearningCatalog.jsx).
// Curso conceitual sobre computação em nuvem (SaaS, IaaS, PaaS e variações): os exemplos executáveis
// são simulações em Python (biblioteca padrão), todo dado e todo custo é fictício e nada acessa
// contas de nuvem reais; comandos e arquivos de provedores aparecem como ilustrativos.
module.exports = {
  id: 'modelosnuvem',
  order: 18,
  title: 'Modelos de Nuvem (SaaS, IaaS, PaaS)',
  subtitle: 'Como a nuvem funciona e como consumi-la: modelos de serviço e de implantação, responsabilidades, custos, segurança, privacidade e migração.',
  accent: '#06b6d4'
};

// Dados do catálogo de cursos (/learning/catalogo): ordem de exibição, ícone, textos (chaves de
// learningI18n.js) e TEMAS de cada curso. Os temas alimentam o filtro e a busca do catálogo, e
// aparecem como etiquetas pequenas nos cartões. Um curso pode ter mais de um tema (ex.: Rust é
// "linguagem" e também "sistemas"). Adicionar um curso = uma linha em CATALOG_COURSES + as chaves
// course<Nome>Title/Description em learningI18n.js (e, se for tema novo, theme_<id> lá também).
// A rota do curso é /learning/<id>.

export const CATALOG_THEMES = [
  { id: 'fundamentos', labelKey: 'theme_fundamentos' },
  { id: 'linguagens', labelKey: 'theme_linguagens' },
  { id: 'web', labelKey: 'theme_web' },
  { id: 'sistemas', labelKey: 'theme_sistemas' },
  { id: 'nuvem', labelKey: 'theme_nuvem' },
  { id: 'seguranca', labelKey: 'theme_seguranca' },
  { id: 'dados', labelKey: 'theme_dados' },
  { id: 'eletronica_jogos', labelKey: 'theme_eletronica_jogos' },
  { id: 'fiscal', labelKey: 'theme_fiscal' }
]

export const CATALOG_COURSES = [
  { id: 'logica', icon: '🧠', titleKey: 'courseLogicaTitle', descKey: 'courseLogicaDescription', themes: ['fundamentos'] },
  { id: 'python', icon: '🐍', iconImage: 'python', titleKey: 'coursePythonTitle', descKey: 'coursePythonDescription', themes: ['fundamentos', 'linguagens', 'dados'] },
  { id: 'rust', icon: '🦀', titleKey: 'courseRustTitle', descKey: 'courseRustDescription', themes: ['linguagens', 'sistemas'] },
  { id: 'arduino', icon: '🔌', titleKey: 'courseArduinoTitle', descKey: 'courseArduinoDescription', themes: ['eletronica_jogos'] },
  { id: 'gamemaker', icon: '🕹️', titleKey: 'courseGamemakerTitle', descKey: 'courseGamemakerDescription', themes: ['eletronica_jogos'] },
  { id: 'sped', icon: '🧾', titleKey: 'courseSpedTitle', descKey: 'courseSpedDescription', themes: ['fiscal'] },
  { id: 'containers', icon: '🐳', titleKey: 'courseContainersTitle', descKey: 'courseContainersDescription', themes: ['nuvem', 'sistemas'] },
  { id: 'redes', icon: '🌐', titleKey: 'courseRedesTitle', descKey: 'courseRedesDescription', themes: ['fundamentos', 'sistemas'] },
  { id: 'csharp', icon: '🔷', titleKey: 'courseCsharpTitle', descKey: 'courseCsharpDescription', themes: ['linguagens'] },
  { id: 'distribuida', icon: '🕸️', titleKey: 'courseDistribuidaTitle', descKey: 'courseDistribuidaDescription', themes: ['sistemas', 'dados'] },
  { id: 'linux', icon: '🐧', titleKey: 'courseLinuxTitle', descKey: 'courseLinuxDescription', themes: ['fundamentos', 'sistemas'] },
  { id: 'owasp', icon: '🛡️', titleKey: 'courseOwaspTitle', descKey: 'courseOwaspDescription', themes: ['seguranca', 'web'] },
  { id: 'ciberseguranca', icon: '🔐', titleKey: 'courseCiberTitle', descKey: 'courseCiberDescription', themes: ['seguranca'] },
  { id: 'nodejs', icon: '🟢', titleKey: 'courseNodejsTitle', descKey: 'courseNodejsDescription', themes: ['linguagens', 'web'] },
  { id: 'frontend', icon: '🖥️', titleKey: 'courseFrontendTitle', descKey: 'courseFrontendDescription', themes: ['web'] },
  { id: 'php', icon: '🐘', titleKey: 'coursePhpTitle', descKey: 'coursePhpDescription', themes: ['linguagens', 'web'] },
  { id: 'bigdata', icon: '📊', titleKey: 'courseBigdataTitle', descKey: 'courseBigdataDescription', themes: ['dados'] },
  { id: 'modelosnuvem', icon: '☁️', titleKey: 'courseModelosnuvemTitle', descKey: 'courseModelosnuvemDescription', themes: ['nuvem'] },
  { id: 'iac', icon: '🏗️', titleKey: 'courseIacTitle', descKey: 'courseIacDescription', themes: ['nuvem', 'sistemas'] },
  { id: 'cloud', icon: '⛅', titleKey: 'courseCloudTitle', descKey: 'courseCloudDescription', themes: ['nuvem', 'sistemas'] }
]

// Texto de comparação da busca: minúsculas, sem acento e com qualquer pontuação virando espaço
// (mantém # + . porque aparecem em "C#", "Node.js", ".NET"). Assim "logica" acha "Lógica",
// "sped escrituracao" acha "SPED: Escrituração" e a ordem das palavras não importa.
export function normalizeSearchText(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9#+.]+/g, ' ')
    .trim()
}

// Verdadeiro se TODAS as palavras da busca aparecem em algum lugar do texto do cartão
// (título, descrição ou temas). Busca vazia casa com tudo.
export function matchesSearch(haystackParts, query) {
  const terms = normalizeSearchText(query).split(' ').filter(Boolean)
  if (terms.length === 0) return true
  const haystack = normalizeSearchText(haystackParts.join(' '))
  return terms.every(term => haystack.includes(term))
}

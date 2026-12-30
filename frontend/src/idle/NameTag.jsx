import './tags.css'

// A etiqueta ao lado de um nome: um título ou um cargo. color é uma cor de TITLE_COLORS.
export default function NameTag({ color, title, children }) {
  return <span className="ph-name-tag" title={title} style={{ '--tag': color }}>{children}</span>
}

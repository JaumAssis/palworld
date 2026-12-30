import { clock } from './clock'
import { useSettings } from './preferences'
import { useTitles } from './specialTitles'
import { useIdleText } from './strings'

// Quem escreveu: [SIGLA] da guilda, nome, título em uso e hora. role é o cargo, só na conversa da guilda. Quem não quer ver as tags desliga em
// Configurações, Painéis.
export default function ChatName({ name, tag, role, at }) {
  const { t } = useIdleText()
  const { showTitle } = useTitles()
  const { chatTags } = useSettings()
  const title = chatTags ? showTitle(tag?.title) : null
  return (
    <small className="ph-chat-name">
      {chatTags && tag?.guild && <span className="ph-chat-guild" title={t('guild')}>[{tag.guild}]</span>}
      <span>{name}</span>
      {chatTags && role && <span className="ph-tag">{t(`role_${role}`)}</span>}
      {title && <span className="ph-tag" title={t('title')} style={{ '--tag': title.color }}>{title.text}</span>}
      <span>· {clock(at)}</span>
    </small>
  )
}

import ChatIcon from './ChatIcon'
import NameTag from './NameTag'
import { clock } from './clock'
import { useSettings } from './preferences'
import { useTitles } from './specialTitles'
import { useIdleText } from './strings'

// Quem escreveu: ícones, [SIGLA] da guilda, nome, título em uso e hora. role é o cargo, só na conversa da guilda. Quem não quer ver as tags desliga em
// Configurações, Painéis.
export default function ChatName({ name, tag, role, at }) {
  const { t, lang } = useIdleText()
  const { showTitle } = useTitles()
  const { chatTags } = useSettings()
  const title = chatTags ? showTitle(tag?.title) : null
  return (
    <small className="ph-chat-name">
      {chatTags && tag?.badges?.map((badge) => <ChatIcon key={badge.id} icon={badge.icon} color={badge.color} title={badge[lang] || badge.pt} />)}
      {chatTags && tag?.guild && <span className="ph-chat-guild" title={t('guild')}>[{tag.guild}]</span>}
      <strong>{name}</strong>
      {title && <NameTag color={title.color} title={t('title')}>{title.text}</NameTag>}
      {chatTags && role && <NameTag>{t(`role_${role}`)}</NameTag>}
      <time>{clock(at)}</time>
    </small>
  )
}

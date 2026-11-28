import { useI18n } from '../i18n/LanguageProvider'
import type { ChatRole } from '../types'

type ChatMessageProps = {
  role: ChatRole
  text: string
}

export function ChatMessage({ role, text }: ChatMessageProps) {
  const { t } = useI18n()

  return (
    <article
      className={
        role === 'user' ? 'chat-message is-user' : 'chat-message is-assistant'
      }
    >
      <p className="chat-role">{role === 'user' ? t('assistant.you') : 'RouteMate AI'}</p>
      <p>{text}</p>
    </article>
  )
}

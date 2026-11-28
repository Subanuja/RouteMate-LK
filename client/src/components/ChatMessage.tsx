import type { ChatRole } from '../types'

type ChatMessageProps = {
  role: ChatRole
  text: string
}

export function ChatMessage({ role, text }: ChatMessageProps) {
  return (
    <article
      className={
        role === 'user' ? 'chat-message is-user' : 'chat-message is-assistant'
      }
    >
      <p className="chat-role">{role === 'user' ? 'You' : 'RouteMate AI'}</p>
      <p>{text}</p>
    </article>
  )
}

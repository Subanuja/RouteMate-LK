import { Send } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { suggestedQuestions } from '../data/samples'
import { Button } from './Button'
import { LoadingState } from './LoadingState'

type ChatMessage = {
  id: number
  role: 'user' | 'assistant'
  text: string
}

const welcome: ChatMessage = {
  id: 0,
  role: 'assistant',
  text: 'Hello. Ask a question to preview the chat. Replies on this page are sample messages, not guidance from the assistant.',
}

export function AIChatInterface() {
  const inputId = useId()
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([welcome])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const log = logRef.current
    if (!log) return
    log.scrollTop = log.scrollHeight
  }, [messages, loading])

  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => {
      const reply: ChatMessage = {
        id: nextId.current,
        role: 'assistant',
        text: 'Preview reply. RouteMate AI is not connected yet, so this is not travel advice. A later phase will answer questions like the one you sent.',
      }
      nextId.current += 1
      setMessages((current) => [...current, reply])
      setLoading(false)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [loading])

  function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || loading) return
    const message: ChatMessage = {
      id: nextId.current,
      role: 'user',
      text: trimmed,
    }
    nextId.current += 1
    setMessages((current) => [...current, message])
    setDraft('')
    setLoading(true)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendMessage(draft)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage(draft)
    }
  }

  function useQuestion(question: string) {
    setDraft(question)
    inputRef.current?.focus()
  }

  return (
    <div className="chat-layout">
      <section className="chat-panel" aria-label="Chat preview">
        <div className="chat-log" ref={logRef} role="log" aria-live="polite">
          {messages.map((message) => (
            <article
              key={message.id}
              className={
                message.role === 'user'
                  ? 'chat-message is-user'
                  : 'chat-message is-assistant'
              }
            >
              <p className="chat-role">
                {message.role === 'user' ? 'You' : 'RouteMate AI preview'}
              </p>
              <p>{message.text}</p>
            </article>
          ))}
          {loading ? (
            <LoadingState label="Preparing a preview reply" />
          ) : null}
        </div>
        <form className="composer" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor={inputId}>Message</label>
            <textarea
              id={inputId}
              ref={inputRef}
              rows={3}
              value={draft}
              placeholder="Ask about a bus or train journey"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <Button type="submit" disabled={!draft.trim() || loading}>
            <Send size={18} aria-hidden="true" />
            Send
          </Button>
        </form>
      </section>

      <aside className="suggestions" aria-label="Suggested questions">
        <h2>Suggested questions</h2>
        <ul>
          {suggestedQuestions.map((question) => (
            <li key={question}>
              <button type="button" onClick={() => useQuestion(question)}>
                {question}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}

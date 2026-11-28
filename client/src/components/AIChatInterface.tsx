import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import type { MessageKey } from '../i18n/messages'
import { ApiError } from '../services/api'
import { sendChatMessage } from '../services/chatService'
import type { ChatMessageItem } from '../types'
import { toJourneyCard } from '../utils/journeyResults'
import { ChatInput } from './ChatInput'
import { ChatMessage } from './ChatMessage'
import { EmptyState } from './EmptyState'
import { JourneyCard } from './JourneyCard'

const questionKeys: MessageKey[] = [
  'assistant.q1',
  'assistant.q2',
  'assistant.q3',
  'assistant.q4',
  'assistant.q5',
  'assistant.q6',
]

export function AIChatInterface() {
  const { language, t, tx } = useI18n()
  const logRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)
  const requestId = useRef(0)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [retryText, setRetryText] = useState('')
  const [loading, setLoading] = useState(false)
  const [interactionId, setInteractionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessageItem[]>([])

  useEffect(() => {
    const log = logRef.current
    if (!log) return
    log.scrollTop = log.scrollHeight
  }, [messages, loading, error])

  async function deliver(text: string, addUserMessage: boolean) {
    const trimmed = text.trim()
    if (!trimmed || loading) return
    if (trimmed.length > 1000) {
      setError('Please keep the question under 1000 characters.')
      return
    }

    const currentRequest = requestId.current + 1
    requestId.current = currentRequest
    if (addUserMessage) {
      setMessages((current) => [
        ...current,
        { id: nextId.current, role: 'user', text: trimmed },
      ])
      nextId.current += 1
    }
    setDraft('')
    setError('')
    setRetryText('')
    setLoading(true)

    try {
      const data = await sendChatMessage({
        message: trimmed,
        previousInteractionId: interactionId,
        language,
      })
      if (currentRequest !== requestId.current) return
      setInteractionId(data.interactionId)
      setMessages((current) => [
        ...current,
        {
          id: nextId.current,
          role: 'assistant',
          text: data.reply,
          journeys: data.journeys.map(toJourneyCard),
          disclaimer: data.disclaimer,
        },
      ])
      nextId.current += 1
    } catch (caught) {
      if (currentRequest !== requestId.current) return
      setRetryText(trimmed)
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'The assistant could not reply. Please try again.',
      )
    } finally {
      if (currentRequest === requestId.current) setLoading(false)
    }
  }

  function clearConversation() {
    requestId.current += 1
    setMessages([])
    setDraft('')
    setError('')
    setRetryText('')
    setLoading(false)
    setInteractionId(null)
  }

  return (
    <div className="chat-layout">
      <section className="chat-panel" aria-label={t('assistant.chat')}>
        <div className="chat-banner">
          <p>RouteMate AI</p>
          <h2>{t('assistant.ask')}</h2>
        </div>
        <div className="chat-toolbar">
          <p className="chat-toolbar-label">{t('assistant.conversation')}</p>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={clearConversation}
            disabled={messages.length === 0 && !loading}
          >
            {t('assistant.clear')}
          </button>
        </div>
        <div className="chat-log" ref={logRef} role="log" aria-live="polite" aria-busy={loading}>
          {messages.length === 0 && !loading ? (
            <EmptyState
              title={t('assistant.helloTitle')}
              description={t('assistant.helloText')}
            />
          ) : null}
          {messages.map((message) => (
            <div className="chat-results" key={message.id}>
              <ChatMessage role={message.role} text={message.text} />
              {message.journeys && message.journeys.length > 0
                ? message.journeys.map((journey) => (
                    <JourneyCard key={journey.id} journey={journey} />
                  ))
                : null}
              {message.disclaimer ? <p className="chat-status">{tx(message.disclaimer)}</p> : null}
            </div>
          ))}
          {loading ? <p className="chat-status chat-thinking">{t('assistant.thinking')}</p> : null}
        </div>
        <ChatInput
          value={draft}
          error={error ? tx(error) : ''}
          disabled={loading}
          onChange={(value) => {
            setDraft(value)
            setError('')
          }}
          onSend={(value) => {
            void deliver(value, true)
          }}
        />
        {retryText && !loading ? (
          <button className="btn btn-secondary" type="button" onClick={() => void deliver(retryText, false)}>
            {t('assistant.retry')}
          </button>
        ) : null}
      </section>

      <aside className="suggestions" aria-label={t('assistant.suggestions')}>
        <h2>{t('assistant.suggestions')}</h2>
        <ul>
          {questionKeys.map((question) => (
            <li key={question}>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  void deliver(t(question), true)
                }}
              >
                {t(question)}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}

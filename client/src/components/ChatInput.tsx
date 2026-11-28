import { Send } from 'lucide-react'
import { useId } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import { Button } from './Button'
import { FormError } from './FormError'

type ChatInputProps = {
  value: string
  onChange: (value: string) => void
  onSend: (value: string) => void
  error?: string
  disabled?: boolean
}

export function ChatInput({
  value,
  onChange,
  onSend,
  error,
  disabled = false,
}: ChatInputProps) {
  const { t } = useI18n()
  const inputId = useId()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSend(value)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      onSend(value)
    }
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor={inputId}>{t('assistant.message')}</label>
        <textarea
          id={inputId}
          rows={3}
          value={value}
          placeholder={t('assistant.placeholder')}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>
      {error ? <FormError message={error} /> : null}
      <Button type="submit" disabled={disabled}>
        <Send size={18} aria-hidden="true" />
        {t('assistant.send')}
      </Button>
    </form>
  )
}

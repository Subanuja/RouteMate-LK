import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { translatePhrase } from './glossary'
import { messages, type MessageKey } from './messages'
import type { LanguageCode } from '../types'

type I18nValue = {
  language: LanguageCode
  setLanguage: (language: LanguageCode) => void
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
  tx: (text: string) => string
}

const LanguageContext = createContext<I18nValue | null>(null)
const STORAGE_KEY = 'routemate-language'

function readLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'si' || saved === 'ta') return saved
  } catch {
    // Storage can be blocked. English stays available.
  }
  return 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<LanguageCode>(readLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // The choice still applies for this visit.
    }
  }, [language])

  const value = useMemo<I18nValue>(
    () => ({
      language,
      setLanguage,
      t(key, vars) {
        const template = messages[language][key] ?? messages.en[key]
        if (!vars) return template
        return template.replace(/\{(\w+)\}/g, (_match, name: string) =>
          String(vars[name] ?? ''),
        )
      },
      tx(text) {
        return translatePhrase(text, language)
      },
    }),
    [language],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(LanguageContext)
  if (!value) {
    throw new Error('useI18n must be used inside LanguageProvider')
  }
  return value
}

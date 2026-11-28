import { Languages } from 'lucide-react'
import { useId } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import type { LanguageCode } from '../types'

const languages: { value: LanguageCode; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'si', label: 'සිංහල' },
  { value: 'ta', label: 'தமிழ்' },
]

function isLanguageCode(value: string): value is LanguageCode {
  return value === 'en' || value === 'si' || value === 'ta'
}

export function LanguageSelector() {
  const { language, setLanguage, t } = useI18n()
  const selectId = useId()

  return (
    <div className="language-selector">
      <label htmlFor={selectId}>
        <Languages size={18} aria-hidden="true" />
        <span>{t('nav.language')}</span>
      </label>
      <select
        id={selectId}
        value={language}
        onChange={(event) => {
          if (isLanguageCode(event.target.value)) setLanguage(event.target.value)
        }}
      >
        {languages.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  )
}

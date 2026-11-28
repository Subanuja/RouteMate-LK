import { Languages } from 'lucide-react'
import { useId } from 'react'
import type { LanguageCode } from '../types'

type LanguageSelectorProps = {
  value: LanguageCode
  onChange: (language: LanguageCode) => void
}

const languages: { value: LanguageCode; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'si', label: 'සිංහල' },
  { value: 'ta', label: 'தமிழ்' },
]

function isLanguageCode(value: string): value is LanguageCode {
  return value === 'en' || value === 'si' || value === 'ta'
}

export function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  const selectId = useId()
  const helpId = useId()

  return (
    <div className="language-selector">
      <label htmlFor={selectId}>
        <Languages size={18} aria-hidden="true" />
        <span>Language</span>
      </label>
      <select
        id={selectId}
        value={value}
        aria-describedby={helpId}
        onChange={(event) => {
          if (isLanguageCode(event.target.value)) onChange(event.target.value)
        }}
      >
        {languages.map((language) => (
          <option key={language.value} value={language.value}>
            {language.label}
          </option>
        ))}
      </select>
      <span id={helpId} className="visually-hidden">
        Sinhala and Tamil translations are not available yet. The pages stay in
        English.
      </span>
    </div>
  )
}

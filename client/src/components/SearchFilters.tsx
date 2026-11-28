import type { ReactNode } from 'react'
import { useI18n } from '../i18n/LanguageProvider'

type SearchFiltersProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  onClear?: () => void
  children?: ReactNode
}

export function SearchFilters({
  id,
  label,
  value,
  onChange,
  placeholder,
  onClear,
  children,
}: SearchFiltersProps) {
  const { t } = useI18n()

  return (
    <form
      className="filter-bar"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="field">
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      {children}
      {onClear ? (
        <div className="filter-actions">
          <button className="btn btn-ghost" type="button" onClick={onClear}>
            {t('search.clear')}
          </button>
        </div>
      ) : null}
    </form>
  )
}

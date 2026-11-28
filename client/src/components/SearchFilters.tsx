import type { ReactNode } from 'react'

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
            Clear search
          </button>
        </div>
      ) : null}
    </form>
  )
}

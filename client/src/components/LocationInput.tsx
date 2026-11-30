import { MapPin } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import type { TransportStop } from '../types/transport'

type LocationInputProps = {
  id: string
  label: string
  value: string
  suggestions: TransportStop[]
  loading?: boolean
  onChange: (value: string) => void
  onSelect: (stop: TransportStop) => void
  placeholder?: string
  required?: boolean
  error?: string
}

export function LocationInput({
  id,
  label,
  value,
  suggestions,
  loading = false,
  onChange,
  onSelect,
  placeholder,
  required = false,
  error,
}: LocationInputProps) {
  const { tx } = useI18n()
  const listId = useId()
  const errorId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const matches = (suggestions ?? []).filter((stop) => {
    const needle = value.trim().toLowerCase()
    if (!needle) return true
    const names = [stop.name, tx(stop.name), stop.district, tx(stop.district)]
    return names.some((name) => (name || '').toLowerCase().includes(needle))
  })
  const shown = matches.slice(0, 40)
  const shownValue = (suggestions ?? []).some((stop) => stop.name === value) ? tx(value) : value

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  function choose(stop: TransportStop) {
    onSelect(stop)
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setOpen(true)
      return
    }

    if (event.key === 'Escape') {
      setOpen(false)
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((current) => Math.min(current + 1, Math.max(shown.length - 1, 0)))
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((current) => Math.max(current - 1, 0))
    }

    if (event.key === 'Enter' && open && shown[activeIndex]) {
      event.preventDefault()
      choose(shown[activeIndex])
    }
  }

  return (
    <div className="field location-input" ref={rootRef}>
      <label className="field-label" htmlFor={id}>
        <MapPin size={16} aria-hidden="true" />
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        role="combobox"
        value={shownValue}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        aria-activedescendant={
          open && shown[activeIndex] ? `${listId}-${activeIndex}` : undefined
        }
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          onChange(event.target.value)
          setOpen(true)
          setActiveIndex(0)
        }}
        onKeyDown={handleKeyDown}
      />
      {open && shown.length > 0 ? (
        <ul id={listId} className="suggestion-list" role="listbox">
          {shown.map((stop, index) => (
            <li key={stop.id} role="presentation">
              <button
                id={`${listId}-${index}`}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                className={index === activeIndex ? 'is-active' : undefined}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(stop)}
              >
                <strong>{tx(stop.name)}</strong>
                <small>{tx(stop.district)}</small>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {open && !loading && value.trim() && shown.length === 0 ? (
        <p className="suggestion-empty">{tx('No matching stops. Choose a name from the list.')}</p>
      ) : null}
      {error ? (
        <p id={errorId} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}

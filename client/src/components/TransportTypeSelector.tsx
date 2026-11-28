import { useId } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import type { TransportMode } from '../types'

type TransportTypeSelectorProps = {
  value: TransportMode
  onChange: (value: TransportMode) => void
}

const modes: { value: TransportMode; label: 'search.bus' | 'search.train' | 'search.both' }[] = [
  { value: 'bus', label: 'search.bus' },
  { value: 'train', label: 'search.train' },
  { value: 'both', label: 'search.both' },
]

export function TransportTypeSelector({
  value,
  onChange,
}: TransportTypeSelectorProps) {
  const { t } = useI18n()
  const name = useId()

  return (
    <fieldset className="mode-picker">
      <legend>{t('search.transport')}</legend>
      <div className="mode-options">
        {modes.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {t(option.label)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

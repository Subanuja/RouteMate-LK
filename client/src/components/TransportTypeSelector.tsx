import { useId } from 'react'
import type { TransportMode } from '../types'

type TransportTypeSelectorProps = {
  value: TransportMode
  onChange: (value: TransportMode) => void
}

const modes: { value: TransportMode; label: string }[] = [
  { value: 'bus', label: 'Bus' },
  { value: 'train', label: 'Train' },
  { value: 'both', label: 'Both' },
]

export function TransportTypeSelector({
  value,
  onChange,
}: TransportTypeSelectorProps) {
  const name = useId()

  return (
    <fieldset className="mode-picker">
      <legend>Transport type</legend>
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
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

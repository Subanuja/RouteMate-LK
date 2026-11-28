import { ArrowLeftRight } from 'lucide-react'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import type { JourneySearchValues, TransportMode } from '../types'
import { Button } from './Button'
import { Input } from './Input'

type SearchPanelProps = {
  submitLabel: string
  showTime?: boolean
  onSubmit: (values: JourneySearchValues) => void
}

const modes: { value: TransportMode; label: string }[] = [
  { value: 'bus', label: 'Bus' },
  { value: 'train', label: 'Train' },
  { value: 'both', label: 'Both' },
]

export function SearchPanel({
  submitLabel,
  showTime = false,
  onSubmit,
}: SearchPanelProps) {
  const baseId = useId()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [mode, setMode] = useState<TransportMode>('both')
  const [formError, setFormError] = useState('')

  function swapLocations() {
    setFrom(to)
    setTo(from)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!from.trim() || !to.trim()) {
      setFormError('Enter both a starting location and a destination.')
      return
    }
    setFormError('')
    onSubmit({
      from: from.trim(),
      to: to.trim(),
      date,
      time,
      mode,
    })
  }

  return (
    <form className="search-panel" onSubmit={handleSubmit}>
      <div className="search-places">
        <div className="from-field">
          <Input
            id={`${baseId}-from`}
            label="From location"
            value={from}
            onChange={(value) => {
              setFrom(value)
              setFormError('')
            }}
            placeholder="Colombo Fort"
            required
          />
        </div>
        <div className="swap-wrap">
          <Button
            type="button"
            variant="secondary"
            iconOnly
            ariaLabel="Swap starting location and destination"
            onClick={swapLocations}
          >
            <ArrowLeftRight size={18} aria-hidden="true" />
          </Button>
        </div>
        <div className="to-field">
          <Input
            id={`${baseId}-to`}
            label="Destination"
            value={to}
            onChange={(value) => {
              setTo(value)
              setFormError('')
            }}
            placeholder="Kandy"
            required
          />
        </div>
      </div>

      <div className={showTime ? 'search-options has-time' : 'search-options'}>
        <Input
          id={`${baseId}-date`}
          label="Travel date"
          type="date"
          value={date}
          onChange={setDate}
        />
        {showTime ? (
          <Input
            id={`${baseId}-time`}
            label="Departure time"
            type="time"
            value={time}
            onChange={setTime}
          />
        ) : null}
        <fieldset className="mode-picker">
          <legend>Transport type</legend>
          <div className="mode-options">
            {modes.map((option) => (
              <label key={option.value}>
                <input
                  type="radio"
                  name={`${baseId}-mode`}
                  value={option.value}
                  checked={mode === option.value}
                  onChange={() => setMode(option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit">{submitLabel}</Button>
      </div>

      {formError ? (
        <p className="form-error" role="alert">
          {formError}
        </p>
      ) : null}
    </form>
  )
}

import { ArrowLeftRight } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import type { FormEvent } from 'react'
import { useI18n } from '../i18n/LanguageProvider'
import { getStops } from '../services/transportService'
import type { JourneySearchErrors, JourneySearchValues } from '../types'
import type { TransportStop } from '../types/transport'
import { todayIsoDate } from '../utils/dates'
import { emptyJourneySearch } from '../utils/journeySearch'
import { hasJourneyErrors, validateJourneySearch } from '../utils/validation'
import { Button } from './Button'
import { FormError } from './FormError'
import { Input } from './Input'
import { LocationInput } from './LocationInput'
import { TransportTypeSelector } from './TransportTypeSelector'

type JourneySearchFormProps = {
  submitLabel: string
  initialValues?: JourneySearchValues
  onSubmit: (values: JourneySearchValues) => void
  onClear?: () => void
}

export function JourneySearchForm({
  submitLabel,
  initialValues = emptyJourneySearch,
  onSubmit,
  onClear,
}: JourneySearchFormProps) {
  const { t, tx } = useI18n()
  const baseId = useId()
  const [values, setValues] = useState<JourneySearchValues>(initialValues)
  const [errors, setErrors] = useState<JourneySearchErrors>({})
  const [stops, setStops] = useState<TransportStop[]>([])
  const [stopsLoading, setStopsLoading] = useState(true)
  const [stopsError, setStopsError] = useState('')

  useEffect(() => {
    let cancelled = false

    getStops({ include: 'official' })
      .then((data) => {
        if (cancelled) return
        setStops(data)
        setStopsLoading(false)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setStopsError(
          error instanceof Error
            ? error.message
            : 'Locations could not be loaded from the server.',
        )
        setStopsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  function resolveStop(name: string, stopId: string): TransportStop | null {
    const typed = name.trim().toLowerCase()
    const selected = stops.find((stop) => stop.id === stopId)
    if (
      selected &&
      (selected.name.toLowerCase() === typed || tx(selected.name).toLowerCase() === typed)
    ) {
      return selected
    }

    const matches = stops.filter(
      (stop) => stop.name.toLowerCase() === typed || tx(stop.name).toLowerCase() === typed,
    )
    return matches.length === 1 ? matches[0] : null
  }

  function update<Key extends keyof JourneySearchValues>(
    key: Key,
    value: JourneySearchValues[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }))
  }

  function swapLocations() {
    setValues((current) => ({
      ...current,
      from: current.to,
      to: current.from,
      fromStopId: current.toStopId,
      toStopId: current.fromStopId,
    }))
    setErrors((current) => ({ ...current, from: undefined, to: undefined, form: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fromStop = resolveStop(values.from, values.fromStopId)
    const toStop = resolveStop(values.to, values.toStopId)
    const nextValues: JourneySearchValues = {
      ...values,
      from: fromStop?.name ?? values.from.trim(),
      to: toStop?.name ?? values.to.trim(),
      fromStopId: fromStop?.id ?? '',
      toStopId: toStop?.id ?? '',
    }
    const nextErrors = validateJourneySearch(nextValues)
    if (hasJourneyErrors(nextErrors)) {
      setValues(nextValues)
      setErrors(nextErrors)
      return
    }
    setValues(nextValues)
    setErrors({})
    onSubmit(nextValues)
  }

  function handleClear() {
    setValues(emptyJourneySearch)
    setErrors({})
    onClear?.()
  }

  return (
    <form className="search-panel" onSubmit={handleSubmit} noValidate>
      <div className="search-places">
        <div className="from-field">
          <LocationInput
            id={`${baseId}-from`}
            label={t('search.from')}
            value={values.from}
            suggestions={stops}
            loading={stopsLoading}
            onChange={(value) => {
              setValues((current) => ({ ...current, from: value, fromStopId: '' }))
              setErrors((current) => ({ ...current, from: undefined, form: undefined }))
            }}
            onSelect={(stop) => {
              setValues((current) => ({
                ...current,
                from: stop.name,
                fromStopId: stop.id,
              }))
              setErrors((current) => ({ ...current, from: undefined, form: undefined }))
            }}
            placeholder={t('search.fromPlaceholder')}
            required
            error={errors.from ? tx(errors.from) : undefined}
          />
        </div>
        <div className="swap-wrap">
          <Button
            type="button"
            variant="secondary"
            iconOnly
            ariaLabel={t('search.swap')}
            onClick={swapLocations}
          >
            <ArrowLeftRight size={18} aria-hidden="true" />
          </Button>
        </div>
        <div className="to-field">
          <LocationInput
            id={`${baseId}-to`}
            label={t('search.to')}
            value={values.to}
            suggestions={stops}
            loading={stopsLoading}
            onChange={(value) => {
              setValues((current) => ({ ...current, to: value, toStopId: '' }))
              setErrors((current) => ({ ...current, to: undefined, form: undefined }))
            }}
            onSelect={(stop) => {
              setValues((current) => ({
                ...current,
                to: stop.name,
                toStopId: stop.id,
              }))
              setErrors((current) => ({ ...current, to: undefined, form: undefined }))
            }}
            placeholder={t('search.toPlaceholder')}
            required
            error={errors.to ? tx(errors.to) : undefined}
          />
        </div>
      </div>

      <div className="search-options has-time">
        <Input
          id={`${baseId}-date`}
          label={t('search.date')}
          type="date"
          value={values.date}
          min={todayIsoDate()}
          required
          error={errors.date ? tx(errors.date) : undefined}
          onChange={(value) => update('date', value)}
        />
        <Input
          id={`${baseId}-time`}
          label={t('search.time')}
          type="time"
          value={values.time}
          error={errors.time ? tx(errors.time) : undefined}
          onChange={(value) => update('time', value)}
        />
        <TransportTypeSelector
          value={values.mode}
          onChange={(value) => update('mode', value)}
        />
        <div className="search-actions">
          <Button type="submit">{submitLabel}</Button>
          {onClear ? (
            <Button type="button" variant="ghost" onClick={handleClear}>
              {t('search.clear')}
            </Button>
          ) : null}
        </div>
      </div>

      {stopsLoading ? <p className="result-note">{t('search.loading')}</p> : null}
      {stopsError ? <FormError message={tx(stopsError)} /> : null}
      {errors.form ? <FormError message={tx(errors.form)} /> : null}
    </form>
  )
}

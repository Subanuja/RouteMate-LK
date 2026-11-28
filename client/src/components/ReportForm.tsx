import { useEffect, useState, type FormEvent } from 'react'
import { Button } from './Button'
import { FormError } from './FormError'
import { ApiError } from '../services/api'
import { submitReport, type ReportDraft, type ReportType } from '../services/reportService'
import { getServices, getStops } from '../services/transportService'
import { useI18n } from '../i18n/LanguageProvider'
import type { TransportService, TransportStop } from '../types/transport'

const reportTypes: { value: ReportType; label: string }[] = [
  { value: 'DELAY', label: 'Delay' },
  { value: 'CANCELLATION', label: 'Cancellation' },
  { value: 'OVERCROWDING', label: 'Overcrowding' },
  { value: 'ROUTE_CHANGE', label: 'Route Change' },
  { value: 'OTHER', label: 'Other' },
]

const emptyDraft: ReportDraft = {
  transportMode: 'bus',
  reportType: 'DELAY',
  serviceId: '',
  stopId: '',
  description: '',
}

type ReportFormProps = {
  onSubmitted: () => void
}

export function ReportForm({ onSubmitted }: ReportFormProps) {
  const { t, tx } = useI18n()
  const [draft, setDraft] = useState<ReportDraft>(emptyDraft)
  const [stops, setStops] = useState<TransportStop[]>([])
  const [services, setServices] = useState<TransportService[]>([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([getStops(), getServices({ mode: draft.transportMode })])
      .then(([stopData, serviceData]) => {
        if (cancelled) return
        setStops(stopData)
        setServices(serviceData)
      })
      .catch(() => {
        if (!cancelled) setError('Stops and services could not be loaded.')
      })
    return () => {
      cancelled = true
    }
  }, [draft.transportMode])

  function update(patch: Partial<ReportDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
    setError('')
    setSuccess('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    if (!draft.serviceId && !draft.stopId) {
      setError('Choose a service or a stop, or both.')
      return
    }
    if (draft.description.trim().length > 240) {
      setError('Description must be 240 characters or fewer.')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccess('')
    try {
      await submitReport(draft)
      setDraft(emptyDraft)
      setSuccess('Report submitted successfully. It is pending review.')
      onSubmitted()
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'The report could not be submitted. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="report-form" onSubmit={(event) => void handleSubmit(event)}>
      <div className="field">
        <label htmlFor="report-mode">{t('alerts.mode')}</label>
        <select
          id="report-mode"
          value={draft.transportMode}
          disabled={submitting}
          onChange={(event) =>
            update({
              transportMode: event.target.value === 'train' ? 'train' : 'bus',
              serviceId: '',
            })
          }
        >
          <option value="bus">{t('search.bus')}</option>
          <option value="train">{t('search.train')}</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="report-type">{t('alerts.typeGroup')}</label>
        <select
          id="report-type"
          value={draft.reportType}
          disabled={submitting}
          onChange={(event) => update({ reportType: event.target.value as ReportType })}
        >
          {reportTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {tx(type.label)}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="report-service">{t('alerts.service')}</label>
        <select
          id="report-service"
          value={draft.serviceId}
          disabled={submitting}
          onChange={(event) => update({ serviceId: event.target.value })}
        >
          <option value="">{tx('No service selected')}</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {tx(service.serviceName)}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="report-stop">{t('alerts.stop')}</label>
        <select
          id="report-stop"
          value={draft.stopId}
          disabled={submitting}
          onChange={(event) => update({ stopId: event.target.value })}
        >
          <option value="">{tx('No stop selected')}</option>
          {stops.map((stop) => (
            <option key={stop.id} value={stop.id}>
              {tx(stop.name)} · {tx(stop.district)}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="report-description">{t('alerts.descriptionLabel')}</label>
        <textarea
          id="report-description"
          rows={3}
          maxLength={240}
          value={draft.description}
          disabled={submitting}
          placeholder={t('alerts.note')}
          onChange={(event) => update({ description: event.target.value })}
        />
        <p className="char-count">{draft.description.length} / 240</p>
      </div>
      {error ? <FormError message={tx(error)} /> : null}
      {success ? <p className="form-success">{tx(success)}</p> : null}
      <div className="report-actions">
        <Button type="submit" disabled={submitting}>
          {submitting ? t('alerts.submitting') : t('alerts.submit')}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={submitting}
          onClick={() =>
            update({
              transportMode: 'bus',
              reportType: 'DELAY',
              serviceId: 'bus-colombo-kandy-0645',
              stopId: 'colombo-fort',
              description: t('alerts.exampleText'),
            })
          }
        >
          {t('alerts.example')}
        </Button>
      </div>
    </form>
  )
}

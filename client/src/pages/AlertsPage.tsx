import { useEffect, useState } from 'react'
import { DemoNotice } from '../components/DemoNotice'
import { EmptyState } from '../components/EmptyState'
import { FormError } from '../components/FormError'
import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { PassengerReportCard } from '../components/PassengerReportCard'
import { ReportForm } from '../components/ReportForm'
import { Button } from '../components/Button'
import { ApiError } from '../services/api'
import {
  getReports,
  type PassengerReport,
  type ReportMode,
  type ReportType,
} from '../services/reportService'
import { getServices, getStops } from '../services/transportService'
import { useI18n } from '../i18n/LanguageProvider'
import type { MessageKey } from '../i18n/messages'

type ModeFilter = 'all' | ReportMode
type TypeFilter = 'all' | ReportType

const modeFilters: { value: ModeFilter; label: MessageKey }[] = [
  { value: 'all', label: 'alerts.allReports' },
  { value: 'bus', label: 'search.bus' },
  { value: 'train', label: 'search.train' },
]

const typeFilters: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'DELAY', label: 'Delay' },
  { value: 'CANCELLATION', label: 'Cancellation' },
  { value: 'OVERCROWDING', label: 'Overcrowding' },
  { value: 'ROUTE_CHANGE', label: 'Route change' },
  { value: 'OTHER', label: 'Other' },
]

export function AlertsPage() {
  const { t, tx } = useI18n()
  const [mode, setMode] = useState<ModeFilter>('all')
  const [reportType, setReportType] = useState<TypeFilter>('all')
  const [reports, setReports] = useState<PassengerReport[]>([])
  const [names, setNames] = useState({ stops: new Map<string, string>(), services: new Map<string, string>() })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    Promise.all([
      getReports({
        transportMode: mode === 'all' ? undefined : mode,
        reportType: reportType === 'all' ? undefined : reportType,
      }),
      getStops(),
      getServices(),
    ])
      .then(([reportData, stopData, serviceData]) => {
        if (cancelled) return
        setReports(reportData)
        setNames({
          stops: new Map(stopData.map((stop) => [stop.id, stop.name])),
          services: new Map(serviceData.map((service) => [service.id, service.serviceName])),
        })
        setLoading(false)
      })
      .catch((loadError: unknown) => {
        if (cancelled) return
        setError(
          loadError instanceof ApiError
            ? loadError.message
            : 'Passenger reports could not be loaded.',
        )
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [mode, reportType, reloadKey])

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="alerts"
          eyebrow={t('alerts.eyebrow')}
          title={t('alerts.title')}
          description={t('alerts.description')}
        />
        <DemoNotice>{t('alerts.notice')}</DemoNotice>
        <div className="report-actions">
          <Button
            type="button"
            ariaExpanded={formOpen}
            ariaControls="report-form-panel"
            onClick={() => setFormOpen((open) => !open)}
          >
            {formOpen ? t('alerts.hide') : t('alerts.report')}
          </Button>
        </div>
        {formOpen ? (
          <div id="report-form-panel">
            <ReportForm
              onSubmitted={() => {
                setReloadKey((value) => value + 1)
              }}
            />
          </div>
        ) : null}

        <div className="chip-row" role="group" aria-label={t('alerts.mode')}>
          {modeFilters.map((item) => (
            <button
              key={item.value}
              type="button"
              className={mode === item.value ? 'chip is-selected' : 'chip'}
              aria-pressed={mode === item.value}
              onClick={() => setMode(item.value)}
            >
              {t(item.label)}
            </button>
          ))}
        </div>
        <div className="chip-row" role="group" aria-label={t('alerts.typeGroup')}>
          {typeFilters.map((item) => (
            <button
              key={item.value}
              type="button"
              className={reportType === item.value ? 'chip is-selected' : 'chip'}
              aria-pressed={reportType === item.value}
              onClick={() => setReportType(item.value)}
            >
              {item.value === 'all' ? t('alerts.allTypes') : tx(item.label)}
            </button>
          ))}
        </div>

        {!loading && !error ? (
          <section className="summary-grid" aria-label={t('alerts.counts')}>
            <article className="summary-card">
              <p>{t('alerts.inList')}</p>
              <strong>{reports.length}</strong>
            </article>
            <article className="summary-card summary-pending">
              <p>{t('alerts.pending')}</p>
              <strong>{reports.filter((report) => report.status === 'PENDING_REVIEW').length}</strong>
            </article>
            <article className="summary-card summary-verified">
              <p>{t('alerts.verified')}</p>
              <strong>{reports.filter((report) => report.status !== 'PENDING_REVIEW').length}</strong>
            </article>
            <article className="summary-card summary-bus">
              <p>{t('alerts.busReports')}</p>
              <strong>{reports.filter((report) => report.transportMode === 'bus').length}</strong>
            </article>
            <article className="summary-card summary-train">
              <p>{t('alerts.trainReports')}</p>
              <strong>{reports.filter((report) => report.transportMode === 'train').length}</strong>
            </article>
          </section>
        ) : null}

        <section className="stack" aria-labelledby="report-list-heading">
          <h2 id="report-list-heading" className="results-title">
            {loading
              ? t('alerts.loadingTitle')
              : t('alerts.count', {
                  count: reports.length,
                  reports: reports.length === 1 ? t('alerts.reportWord') : t('alerts.reportsWord'),
                })}
          </h2>
          {loading ? <LoadingState label={t('alerts.loading')} /> : null}
          {error ? <FormError message={tx(error)} /> : null}
          {!loading && !error && reports.length === 0 ? (
            <EmptyState
              title={t('alerts.emptyTitle')}
              description={t('alerts.emptyText')}
            />
          ) : null}
          {!loading && !error
            ? reports.map((report) => (
                <PassengerReportCard
                  key={report.id}
                  report={report}
                  serviceName={
                    report.serviceId
                      ? tx(names.services.get(report.serviceId) ?? 'Listed demonstration service')
                      : tx('No service selected')
                  }
                  stopName={
                    report.stopId
                      ? tx(names.stops.get(report.stopId) ?? 'Listed demonstration stop')
                      : tx('No stop selected')
                  }
                />
              ))
            : null}
        </section>
      </div>
    </div>
  )
}

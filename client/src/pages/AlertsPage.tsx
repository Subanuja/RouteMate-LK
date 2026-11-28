import { useEffect, useState } from 'react'
import { AlertCard } from '../components/AlertCard'
import { DemoNotice } from '../components/DemoNotice'
import { EmptyState } from '../components/EmptyState'
import { FormError } from '../components/FormError'
import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { PassengerReportCard } from '../components/PassengerReportCard'
import { ReportForm } from '../components/ReportForm'
import { Button } from '../components/Button'
import { demoAlerts } from '../data/demoAlerts'
import { ApiError } from '../services/api'
import {
  getReports,
  type PassengerReport,
  type ReportMode,
  type ReportType,
} from '../services/reportService'
import { getServices, getStops } from '../services/transportService'

type ModeFilter = 'all' | ReportMode
type TypeFilter = 'all' | ReportType

const modeFilters: { value: ModeFilter; label: string }[] = [
  { value: 'all', label: 'All reports' },
  { value: 'bus', label: 'Bus' },
  { value: 'train', label: 'Train' },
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
          eyebrow="Stay Informed. Travel Confidently."
          title="Transport Alerts & Reports"
          description="Stay informed about reported transport disruptions and share travel updates. Passenger reports stay pending until a future review process exists."
        />
        <DemoNotice>
          Passenger reports are community-submitted information and may not be
          independently verified.
        </DemoNotice>
        <div className="report-actions">
          <Button
            type="button"
            ariaExpanded={formOpen}
            ariaControls="report-form-panel"
            onClick={() => setFormOpen((open) => !open)}
          >
            {formOpen ? 'Hide report form' : 'Report Issue'}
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

        <div className="chip-row" role="group" aria-label="Transport mode">
          {modeFilters.map((item) => (
            <button
              key={item.value}
              type="button"
              className={mode === item.value ? 'chip is-selected' : 'chip'}
              aria-pressed={mode === item.value}
              onClick={() => setMode(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="chip-row" role="group" aria-label="Report type">
          {typeFilters.map((item) => (
            <button
              key={item.value}
              type="button"
              className={reportType === item.value ? 'chip is-selected' : 'chip'}
              aria-pressed={reportType === item.value}
              onClick={() => setReportType(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {!loading && !error ? (
          <section className="summary-grid" aria-label="Report counts in this list">
            <article className="summary-card">
              <p>In this list</p>
              <strong>{reports.length}</strong>
            </article>
            <article className="summary-card summary-pending">
              <p>Pending review</p>
              <strong>{reports.filter((report) => report.status === 'PENDING_REVIEW').length}</strong>
            </article>
            <article className="summary-card summary-verified">
              <p>Verified</p>
              <strong>{reports.filter((report) => report.status !== 'PENDING_REVIEW').length}</strong>
            </article>
            <article className="summary-card summary-bus">
              <p>Bus reports</p>
              <strong>{reports.filter((report) => report.transportMode === 'bus').length}</strong>
            </article>
            <article className="summary-card summary-train">
              <p>Train reports</p>
              <strong>{reports.filter((report) => report.transportMode === 'train').length}</strong>
            </article>
          </section>
        ) : null}

        <section className="stack" aria-labelledby="report-list-heading">
          <h2 id="report-list-heading" className="results-title">
            {loading ? 'Loading reports' : `${reports.length} passenger ${reports.length === 1 ? 'report' : 'reports'}`}
          </h2>
          {loading ? <LoadingState label="Loading passenger reports" /> : null}
          {error ? <FormError message={error} /> : null}
          {!loading && !error && reports.length === 0 ? (
            <EmptyState
              title="No passenger reports"
              description="No pending report matches these filters. Submitted reports will appear here newest first."
            />
          ) : null}
          {!loading && !error
            ? reports.map((report) => (
                <PassengerReportCard
                  key={report.id}
                  report={report}
                  serviceName={
                    report.serviceId
                      ? names.services.get(report.serviceId) ?? 'Listed demonstration service'
                      : 'No service selected'
                  }
                  stopName={
                    report.stopId
                      ? names.stops.get(report.stopId) ?? 'Listed demonstration stop'
                      : 'No stop selected'
                  }
                />
              ))
            : null}
        </section>

        <details className="sample-alerts">
          <summary>Design examples, not real alerts</summary>
          <p>
            These cards show the earlier sample layout. They are not passenger
            reports and they do not describe real delays.
          </p>
          {demoAlerts.map((alert) => (
            <AlertCard key={alert.id} alert={alert} />
          ))}
        </details>
      </div>
    </div>
  )
}

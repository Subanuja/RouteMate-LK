import { Bus, Clock, TrainFront } from 'lucide-react'
import type { PassengerReport, ReportType } from '../services/reportService'
import { useI18n } from '../i18n/LanguageProvider'

const typeLabel: Record<ReportType, string> = {
  DELAY: 'Delay',
  CANCELLATION: 'Cancellation',
  OVERCROWDING: 'Overcrowding',
  ROUTE_CHANGE: 'Route Change',
  OTHER: 'Other',
}

type PassengerReportCardProps = {
  report: PassengerReport
  serviceName: string
  stopName: string
}

export function PassengerReportCard({
  report,
  serviceName,
  stopName,
}: PassengerReportCardProps) {
  const { t, tx } = useI18n()
  const ModeIcon = report.transportMode === 'bus' ? Bus : TrainFront
  const reported = new Date(report.reportedAt)

  return (
    <article className="alert-card">
      <div className="card-kicker">
        <span className={`badge badge-${report.transportMode}`}>
          <ModeIcon size={16} aria-hidden="true" />
          {report.transportMode === 'bus' ? t('search.bus') : t('search.train')}
        </span>
        <span className="badge badge-pending">
          <Clock size={16} aria-hidden="true" />
          {tx('Pending Review')}
        </span>
      </div>
      <h3>{tx(typeLabel[report.reportType])}</h3>
      <p className="alert-route">{tx(serviceName)}</p>
      <p>{tx(stopName)}</p>
      {report.description ? <p>{report.description}</p> : null}
      <p className="reported-time">
        <span className="meta-label">{t('alerts.reported')}</span>
        {Number.isNaN(reported.getTime()) ? report.reportedAt : reported.toLocaleString()}
      </p>
      <p>{t('alerts.waiting')}</p>
    </article>
  )
}

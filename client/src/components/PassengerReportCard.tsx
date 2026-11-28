import { Bus, Clock, TrainFront } from 'lucide-react'
import type { PassengerReport, ReportType } from '../services/reportService'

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
  const ModeIcon = report.transportMode === 'bus' ? Bus : TrainFront
  const reported = new Date(report.reportedAt)

  return (
    <article className="alert-card">
      <div className="card-kicker">
        <span className={`badge badge-${report.transportMode}`}>
          <ModeIcon size={16} aria-hidden="true" />
          {report.transportMode === 'bus' ? 'Bus' : 'Train'}
        </span>
        <span className="badge badge-pending">
          <Clock size={16} aria-hidden="true" />
          Pending Review
        </span>
      </div>
      <h3>{typeLabel[report.reportType]}</h3>
      <p className="alert-route">{serviceName}</p>
      <p>{stopName}</p>
      {report.description ? <p>{report.description}</p> : null}
      <p className="reported-time">
        <span className="meta-label">Reported time</span>
        {Number.isNaN(reported.getTime()) ? report.reportedAt : reported.toLocaleString()}
      </p>
      <p>This passenger report is waiting for review. It is not an official alert.</p>
    </article>
  )
}

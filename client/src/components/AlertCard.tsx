import { BadgeCheck, Bus, Clock, Info, TrainFront } from 'lucide-react'
import { demoDataLabel } from '../data/labels'
import type { AlertSample, AlertStatus } from '../types'

type AlertCardProps = {
  alert: AlertSample
}

const statusLabel: Record<AlertStatus, string> = {
  sample: 'Demonstration report',
  pending: 'Pending verification',
  verified: 'Verified report',
}

const statusIcon = {
  sample: Info,
  pending: Clock,
  verified: BadgeCheck,
}

export function AlertCard({ alert }: AlertCardProps) {
  const ModeIcon = alert.mode === 'bus' ? Bus : TrainFront
  const StatusIcon = statusIcon[alert.status]

  return (
    <article className="alert-card">
      <div className="card-kicker">
        <span className={`badge badge-${alert.mode}`}>
          <ModeIcon size={16} aria-hidden="true" />
          {alert.mode === 'bus' ? 'Bus' : 'Train'}
        </span>
        <span className={`badge badge-${alert.status}`}>
          <StatusIcon size={16} aria-hidden="true" />
          {statusLabel[alert.status]}
        </span>
        <span className="badge">{demoDataLabel}</span>
      </div>
      <h3>{alert.title}</h3>
      <p className="alert-route">{alert.route}</p>
      <p>{alert.detail}</p>
      <p className="reported-time">
        <span className="meta-label">Reported time</span>
        {alert.reportedAt} sample
      </p>
    </article>
  )
}

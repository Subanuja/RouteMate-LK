import { BadgeCheck, Bus, Clock, Info, TrainFront } from 'lucide-react'
import { demoDataLabel } from '../data/labels'
import { useI18n } from '../i18n/LanguageProvider'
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
  const { t, tx } = useI18n()
  const ModeIcon = alert.mode === 'bus' ? Bus : TrainFront
  const StatusIcon = statusIcon[alert.status]

  return (
    <article className="alert-card">
      <div className="card-kicker">
        <span className={`badge badge-${alert.mode}`}>
          <ModeIcon size={16} aria-hidden="true" />
          {alert.mode === 'bus' ? t('search.bus') : t('search.train')}
        </span>
        <span className={`badge badge-${alert.status}`}>
          <StatusIcon size={16} aria-hidden="true" />
          {tx(statusLabel[alert.status])}
        </span>
        <span className="badge">{tx(demoDataLabel)}</span>
      </div>
      <h3>{tx(alert.title)}</h3>
      <p className="alert-route">{tx(alert.route)}</p>
      <p>{tx(alert.detail)}</p>
      <p className="reported-time">
        <span className="meta-label">{t('alerts.reported')}</span>
        {alert.reportedAt}
      </p>
    </article>
  )
}

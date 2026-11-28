import { Bus, TrainFront } from 'lucide-react'
import { demoDataLabel, transportLabels } from '../data/labels'
import { useI18n } from '../i18n/LanguageProvider'
import type { ScheduleSample } from '../types'

type ScheduleCardProps = {
  entry: ScheduleSample
}

export function ScheduleCard({ entry }: ScheduleCardProps) {
  const { t, tx } = useI18n()
  const Icon = entry.mode === 'bus' ? Bus : TrainFront

  return (
    <article className={`schedule-card schedule-card-${entry.mode}`}>
      <p className="schedule-route">
        <Icon size={16} aria-hidden="true" />
        <span>{tx(entry.route)}</span>
      </p>
      <p>
        <span className="meta-label">{t('schedules.stop')}</span>
        {tx(entry.stop)}
      </p>
      <p>
        <span className="meta-label">{t('schedules.toward')}</span>
        {tx(entry.destination)}
      </p>
      <p className="time-value">
        <span className="meta-label">
          {entry.timeKind === 'arrival' ? t('planner.arrival') : t('planner.departure')}
        </span>
        {entry.departure}
      </p>
      <p className={`badge badge-${entry.mode}`}>{tx(transportLabels[entry.mode])}</p>
      <p className="badge">{tx(demoDataLabel)}</p>
    </article>
  )
}

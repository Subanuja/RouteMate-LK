import { Bus, TrainFront } from 'lucide-react'
import { demoDataLabel, transportLabels } from '../data/labels'
import type { ScheduleSample } from '../types'

type ScheduleCardProps = {
  entry: ScheduleSample
}

export function ScheduleCard({ entry }: ScheduleCardProps) {
  const Icon = entry.mode === 'bus' ? Bus : TrainFront

  return (
    <article className={`schedule-card schedule-card-${entry.mode}`}>
      <p className="schedule-route">
        <Icon size={16} aria-hidden="true" />
        <span>{entry.route}</span>
      </p>
      <p>
        <span className="meta-label">Stop</span>
        {entry.stop}
      </p>
      <p>
        <span className="meta-label">Toward</span>
        {entry.destination}
      </p>
      <p className="time-value">
        <span className="meta-label">
          {entry.timeKind === 'arrival' ? 'Arrival' : 'Departure'}
        </span>
        {entry.departure}
      </p>
      <p className={`badge badge-${entry.mode}`}>{transportLabels[entry.mode]}</p>
      <p className="badge">{demoDataLabel}</p>
    </article>
  )
}

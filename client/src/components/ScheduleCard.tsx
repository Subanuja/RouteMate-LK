import { Bus, TrainFront } from 'lucide-react'
import { transportLabels } from '../data/samples'
import type { ScheduleSample } from '../types'

type ScheduleCardProps = {
  entry: ScheduleSample
}

export function ScheduleCard({ entry }: ScheduleCardProps) {
  const Icon = entry.mode === 'bus' ? Bus : TrainFront

  return (
    <article className="schedule-card">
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
      <p>
        <span className="meta-label">Departure</span>
        {entry.departure}
      </p>
      <p className={`badge badge-${entry.mode}`}>{transportLabels[entry.mode]}</p>
      <p className="badge">Demonstration</p>
    </article>
  )
}

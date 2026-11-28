import { Bus, Repeat, TrainFront } from 'lucide-react'
import { useId, useState } from 'react'
import { transportLabels } from '../data/samples'
import type { JourneySample } from '../types'
import { Button } from './Button'

type JourneyCardProps = {
  journey: JourneySample
}

const modeIcon = {
  bus: Bus,
  train: TrainFront,
  mixed: Repeat,
}

export function JourneyCard({ journey }: JourneyCardProps) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const Icon = modeIcon[journey.mode]
  const transferLabel =
    journey.transfers === 1 ? '1 transfer' : `${journey.transfers} transfers`

  return (
    <article className="journey-card">
      <div className="journey-main">
        <div className="card-kicker">
          <span className={`badge badge-${journey.mode}`}>
            <Icon size={16} aria-hidden="true" />
            {transportLabels[journey.mode]}
          </span>
          <span className="badge">Demonstration</span>
        </div>
        <h3>{journey.route}</h3>
        <p className="journey-stops">
          From {journey.fromStop} to {journey.toStop}
        </p>
        <dl className="meta-list">
          <div>
            <dt>Departure</dt>
            <dd>{journey.departs}</dd>
          </div>
          <div>
            <dt>Arrival</dt>
            <dd>{journey.arrives}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{journey.duration}</dd>
          </div>
          <div>
            <dt>Transfers</dt>
            <dd>{transferLabel}</dd>
          </div>
          {journey.fareLkr !== undefined ? (
            <div>
              <dt>Sample fare</dt>
              <dd>LKR {journey.fareLkr}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="journey-actions">
        <p className="duration-callout">{journey.duration}</p>
        <Button
          type="button"
          variant="secondary"
          ariaExpanded={open}
          ariaControls={detailsId}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? 'Hide details' : 'View details'}
        </Button>
      </div>
      {open ? (
        <div className="journey-details" id={detailsId}>
          <p>
            Demonstration details for this sample card. The times, duration,
            transfers
            {journey.fareLkr !== undefined ? ', and fare' : ''} are
            placeholders for the layout. They are not live or verified.
          </p>
        </div>
      ) : null}
    </article>
  )
}

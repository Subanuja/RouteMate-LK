import { Bus, Repeat, TrainFront } from 'lucide-react'
import { useId, useState } from 'react'
import { demoDataLabel, transportLabels } from '../data/labels'
import type { JourneySample } from '../types'
import { Button } from './Button'

type JourneyCardProps = {
  journey: JourneySample
  selected?: boolean
  recommended?: boolean
  onSelect?: (id: string) => void
}

const modeIcon = {
  bus: Bus,
  train: TrainFront,
  mixed: Repeat,
}

export function JourneyCard({
  journey,
  selected = false,
  recommended = false,
  onSelect,
}: JourneyCardProps) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const Icon = modeIcon[journey.mode]
  const transferLabel =
    journey.transfers === 1 ? '1 transfer' : `${journey.transfers} transfers`

  return (
    <article
      className={[
        'journey-card',
        recommended ? 'is-recommended' : '',
        selected ? 'is-selected' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="journey-main">
        {recommended ? <p className="recommend-flag">Fastest option</p> : null}
        <div className="card-kicker">
          <span className={`badge badge-${journey.mode}`}>
            <Icon size={16} aria-hidden="true" />
            {transportLabels[journey.mode]}
          </span>
          <span className="badge">{demoDataLabel}</span>
        </div>
        <h3>{journey.route}</h3>
        <p className="journey-stops">
          <span className="stop-point stop-origin">
            <span className="meta-label">From</span>
            {journey.fromStop}
          </span>
          <span className="stop-point stop-destination">
            <span className="meta-label">To</span>
            {journey.toStop}
          </span>
        </p>
        <ol className="route-timeline">
          <li>
            <span>{journey.departs}</span>
            <strong>{journey.fromStop}</strong>
          </li>
          {journey.transfers > 0 ? (
            <li className="is-transfer">
              <span>Transfer</span>
              <strong>{transferLabel}</strong>
            </li>
          ) : (
            <li className="is-direct">
              <span>Direct</span>
              <strong>No change of service</strong>
            </li>
          )}
          <li>
            <span>{journey.arrives}</span>
            <strong>{journey.toStop}</strong>
          </li>
        </ol>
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
            <dd className="transfer-value">{transferLabel}</dd>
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
          variant={selected ? 'primary' : 'secondary'}
          onClick={() => onSelect?.(journey.id)}
        >
          {selected ? 'Selected' : 'Select journey'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          ariaExpanded={open}
          ariaControls={detailsId}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? 'Hide details' : 'View details'}
        </Button>
      </div>
      {open ? (
        <div className="journey-details" id={detailsId}>
          <p>{journey.description}</p>
          <p>
            These times, transfers
            {journey.fareLkr !== undefined ? ', and fare' : ''} are demonstration
            values. They are not live or verified.
          </p>
        </div>
      ) : null}
    </article>
  )
}

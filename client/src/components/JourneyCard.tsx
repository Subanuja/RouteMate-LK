import { Bus, Repeat, TrainFront } from 'lucide-react'
import { useId, useState } from 'react'
import { demoDataLabel, transportLabels } from '../data/labels'
import { useI18n } from '../i18n/LanguageProvider'
import type { JourneySample } from '../types'
import { Button } from './Button'

type JourneyCardProps = {
  journey: JourneySample
  selected?: boolean
  recommended?: boolean
  recommendLabel?: string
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
  recommendLabel,
  onSelect,
}: JourneyCardProps) {
  const { t, tx } = useI18n()
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const Icon = modeIcon[journey.mode]
  const transferLabel =
    journey.transfers === 1
      ? t('planner.transferOne')
      : t('planner.transfers', { count: journey.transfers })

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
        {recommended ? (
          <p className="recommend-flag">{recommendLabel || t('planner.fastest')}</p>
        ) : null}
        <div className="card-kicker">
          <span className={`badge badge-${journey.mode}`}>
            <Icon size={16} aria-hidden="true" />
            {tx(transportLabels[journey.mode])}
          </span>
          {journey.dataStatus === 'OFFICIAL' ? (
            <span className="badge badge-official">{t('planner.official')}</span>
          ) : (
            <span className="badge">{tx(demoDataLabel)}</span>
          )}
        </div>
        <h3>{tx(journey.route)}</h3>
        <p className="journey-stops">
          <span className="stop-point stop-origin">
            <span className="meta-label">{t('planner.from')}</span>
            {tx(journey.fromStop)}
          </span>
          <span className="stop-point stop-destination">
            <span className="meta-label">{t('planner.to')}</span>
            {tx(journey.toStop)}
          </span>
        </p>
        <ol className="route-timeline">
          <li>
            <span>{journey.departs || t('planner.notPublished')}</span>
            <strong>{tx(journey.fromStop)}</strong>
          </li>
          {journey.transfers > 0 ? (
            <li className="is-transfer">
              <span>{t('planner.transfersLabel')}</span>
              <strong>{transferLabel}</strong>
            </li>
          ) : (
            <li className="is-direct">
              <span>{t('planner.direct')}</span>
              <strong>{t('planner.noChange')}</strong>
            </li>
          )}
          <li>
            <span>{journey.arrives || t('planner.notPublished')}</span>
            <strong>{tx(journey.toStop)}</strong>
          </li>
        </ol>
        <dl className="meta-list">
          <div>
            <dt>{t('planner.departure')}</dt>
            <dd>{journey.departs || t('planner.notPublished')}</dd>
          </div>
          <div>
            <dt>{t('planner.arrival')}</dt>
            <dd>{journey.arrives || t('planner.notPublished')}</dd>
          </div>
          <div>
            <dt>{t('planner.duration')}</dt>
            <dd>{journey.duration ? tx(journey.duration) : t('planner.notPublished')}</dd>
          </div>
          <div>
            <dt>{t('planner.transfersLabel')}</dt>
            <dd className="transfer-value">{transferLabel}</dd>
          </div>
          {journey.fareStatus === 'VERIFIED' && journey.fareLkr != null ? (
            <div>
              <dt>{t('planner.verifiedFare')}</dt>
              <dd>LKR {journey.fareLkr}</dd>
            </div>
          ) : journey.dataStatus === 'OFFICIAL' ? (
            <div>
              <dt>{t('planner.verifiedFare')}</dt>
              <dd>{t('planner.notPublished')}</dd>
            </div>
          ) : journey.fareLkr !== undefined ? (
            <div>
              <dt>{t('planner.sampleFare')}</dt>
              <dd>LKR {journey.fareLkr}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="journey-actions">
        <p className="duration-callout">
          {journey.duration ? tx(journey.duration) : t('planner.notPublished')}
        </p>
        <Button
          type="button"
          variant={selected ? 'primary' : 'secondary'}
          onClick={() => onSelect?.(journey.id)}
        >
          {selected ? t('planner.selected') : t('planner.select')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          ariaExpanded={open}
          ariaControls={detailsId}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? t('planner.hide') : t('planner.view')}
        </Button>
      </div>
      {open ? (
        <div className="journey-details" id={detailsId}>
          <p>{tx(journey.description)}</p>
          {journey.dataStatus === 'OFFICIAL' ? (
            <>
              <p>
                {t('planner.operator')}: {journey.operator || t('planner.notPublished')}
              </p>
              <p>
                {t('planner.busType')}: {journey.busType || t('planner.notPublished')}
              </p>
              <p>
                {t('planner.stops')}:{' '}
                {journey.intermediateStops && journey.intermediateStops.length
                  ? journey.intermediateStops.join(', ')
                  : t('planner.notPublished')}
              </p>
              <p>
                {t('planner.verification')}:{' '}
                {journey.verificationStatus === 'SCHEDULE_VERIFIED'
                  ? t('planner.scheduleVerified')
                  : t('planner.timetableMissing')}
              </p>
              {journey.sourceUrl ? (
                <p>
                  <a href={journey.sourceUrl} rel="noreferrer" target="_blank">
                    {journey.sourceUrl}
                  </a>
                </p>
              ) : null}
            </>
          ) : (
            <p>{journey.fareLkr !== undefined ? t('planner.demoFare') : t('planner.demoTimes')}</p>
          )}
        </div>
      ) : null}
    </article>
  )
}

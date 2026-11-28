import { useState } from 'react'
import { AlertCard } from '../components/AlertCard'
import { DemoNotice } from '../components/DemoNotice'
import { PageHeader } from '../components/PageHeader'
import { alertSamples } from '../data/samples'

type AlertFilter = 'all' | 'bus' | 'train'

const filters: { value: AlertFilter; label: string }[] = [
  { value: 'all', label: 'All alerts' },
  { value: 'bus', label: 'Bus alerts' },
  { value: 'train', label: 'Train alerts' },
]

export function AlertsPage() {
  const [filter, setFilter] = useState<AlertFilter>('all')
  const visible = alertSamples.filter(
    (alert) => filter === 'all' || alert.mode === filter,
  )

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          eyebrow="Alerts"
          title="Transport alerts"
          description="See how bus and train alerts will be presented. Every card on this page is a sample."
        />
        <DemoNotice>
          These are not real incidents. Sample report, pending verification,
          and verified labels show the future design only.
        </DemoNotice>
        <div className="chip-row" role="group" aria-label="Alert type">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              className={filter === item.value ? 'chip is-selected' : 'chip'}
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <section className="stack" aria-labelledby="alert-list-heading">
          <h2 id="alert-list-heading" className="results-title">
            {visible.length} sample {visible.length === 1 ? 'alert' : 'alerts'}
          </h2>
          {visible.map((alert) => (
            <AlertCard key={alert.id} alert={alert} />
          ))}
        </section>
      </div>
    </div>
  )
}

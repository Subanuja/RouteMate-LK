import { Bus, TrainFront } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DemoNotice } from '../components/DemoNotice'
import { EmptyState } from '../components/EmptyState'
import { FormError } from '../components/FormError'
import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { ScheduleCard } from '../components/ScheduleCard'
import { SearchFilters } from '../components/SearchFilters'
import { demoDataLabel } from '../data/labels'
import { ApiError } from '../services/api'
import { getSchedules } from '../services/transportService'
import type { ScheduleSample } from '../types'
import type { ScheduleRecord } from '../types/transport'

type ScheduleMode = 'bus' | 'train'

function toScheduleCard(record: ScheduleRecord): ScheduleSample {
  return {
    id: record.id,
    mode: record.transportMode,
    route: record.routeName,
    stop: record.stopName,
    destination: record.towardStopName,
    departure: record.departureTime ?? record.arrivalTime ?? '—',
    timeKind: record.departureTime ? 'departure' : 'arrival',
  }
}

export function SchedulesPage() {
  const [mode, setMode] = useState<ScheduleMode>('bus')
  const [query, setQuery] = useState('')
  const [route, setRoute] = useState('all')
  const [records, setRecords] = useState<ScheduleRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    getSchedules({ mode })
      .then((data) => {
        if (cancelled) return
        setRecords(data)
        setLoading(false)
      })
      .catch((loadError: unknown) => {
        if (cancelled) return
        setRecords([])
        setError(
          loadError instanceof ApiError
            ? loadError.message
            : 'Schedules could not be loaded. Check that the backend is running.',
        )
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [mode])

  const routeOptions = useMemo(
    () => [...new Set(records.map((entry) => entry.routeName))],
    [records],
  )

  function selectMode(next: ScheduleMode) {
    setMode(next)
    setRoute('all')
  }

  function clearSearch() {
    setQuery('')
    setRoute('all')
  }

  const results = records.filter((entry) => {
    if (route !== 'all' && entry.routeName !== route) return false
    const needle = query.trim().toLowerCase()
    if (!needle) return true
    return (
      entry.stopName.toLowerCase().includes(needle) ||
      entry.routeName.toLowerCase().includes(needle) ||
      entry.serviceName.toLowerCase().includes(needle) ||
      entry.towardStopName.toLowerCase().includes(needle)
    )
  })

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="schedules"
          eyebrow="Your Travel Schedule, Made Simple."
          title="Bus & Train Schedules"
          description="Explore available transport schedules and plan your next trip. These entries are demonstration data, not a confirmed timetable."
        />
        <DemoNotice>
          {demoDataLabel}. Departures on this page come from the demonstration
          dataset, not a verified timetable.
        </DemoNotice>

        <div className="tablist" role="tablist" aria-label="Schedule type">
          <button
            type="button"
            role="tab"
            id="bus-tab"
            aria-selected={mode === 'bus'}
            aria-controls="schedule-panel"
            className={mode === 'bus' ? 'is-selected' : undefined}
            onClick={() => selectMode('bus')}
          >
            <Bus size={18} aria-hidden="true" />
            Bus schedules
          </button>
          <button
            type="button"
            role="tab"
            id="train-tab"
            aria-selected={mode === 'train'}
            aria-controls="schedule-panel"
            className={mode === 'train' ? 'is-selected' : undefined}
            onClick={() => selectMode('train')}
          >
            <TrainFront size={18} aria-hidden="true" />
            Train schedules
          </button>
        </div>

        <SearchFilters
          id="schedule-query"
          label="Search by stop or station"
          value={query}
          placeholder="Try Colombo Fort, Kandy, Galle, or Ella"
          onChange={setQuery}
          onClear={clearSearch}
        >
          <div className="field">
            <label htmlFor="schedule-route">Route</label>
            <select
              id="schedule-route"
              value={route}
              onChange={(event) => setRoute(event.target.value)}
            >
              <option value="all">All demonstration routes</option>
              {routeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </SearchFilters>

        <div
          role="tabpanel"
          id="schedule-panel"
          aria-labelledby={mode === 'bus' ? 'bus-tab' : 'train-tab'}
          className={mode === 'bus' ? 'stack schedule-panel is-bus' : 'stack schedule-panel is-train'}
        >
          {loading ? <LoadingState label="Loading demonstration schedules" /> : null}
          {error ? <FormError message={error} /> : null}
          {!loading && !error && results.length === 0 ? (
            <EmptyState
              title="No demonstration entries"
              description="Nothing in the demonstration dataset matches that stop, station, or route."
            />
          ) : null}
          {!loading && !error && results.length > 0 ? (
            <section aria-labelledby="schedule-results">
              <h2 id="schedule-results" className="results-title">
                {results.length} demonstration{' '}
                {results.length === 1 ? 'entry' : 'entries'}
              </h2>
              <div className="schedule-list">
                <p className="schedule-head">
                  <span>Route</span>
                  <span>Stop</span>
                  <span>Toward</span>
                  <span>Time</span>
                  <span>Type</span>
                  <span>Data</span>
                </p>
                {results.map((entry) => (
                  <ScheduleCard key={entry.id} entry={toScheduleCard(entry)} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { DemoNotice } from '../components/DemoNotice'
import { EmptyState } from '../components/EmptyState'
import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { ScheduleCard } from '../components/ScheduleCard'
import { scheduleSamples } from '../data/samples'

type ScheduleMode = 'bus' | 'train'
type Phase = 'idle' | 'loading' | 'done'

export function SchedulesPage() {
  const [mode, setMode] = useState<ScheduleMode>('bus')
  const [query, setQuery] = useState('')
  const [route, setRoute] = useState('all')
  const [phase, setPhase] = useState<Phase>('idle')
  const [token, setToken] = useState(0)

  const routeOptions = useMemo(
    () => [
      ...new Set(
        scheduleSamples
          .filter((entry) => entry.mode === mode)
          .map((entry) => entry.route),
      ),
    ],
    [mode],
  )

  useEffect(() => {
    if (phase !== 'loading') return
    const timer = window.setTimeout(() => setPhase('done'), 550)
    return () => window.clearTimeout(timer)
  }, [phase, token])

  function beginLoading() {
    setPhase('loading')
    setToken((current) => current + 1)
  }

  function selectMode(next: ScheduleMode) {
    setMode(next)
    setRoute('all')
    if (phase !== 'idle') beginLoading()
  }

  const results = scheduleSamples.filter((entry) => {
    if (entry.mode !== mode) return false
    if (route !== 'all' && entry.route !== route) return false
    const needle = query.trim().toLowerCase()
    if (!needle) return true
    return (
      entry.stop.toLowerCase().includes(needle) ||
      entry.route.toLowerCase().includes(needle) ||
      entry.destination.toLowerCase().includes(needle)
    )
  })

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          eyebrow="Schedules"
          title="Bus and train schedules"
          description="Search the sample timetable layout by stop, station, or route. Nothing here is a live departure board."
        />
        <DemoNotice>
          Demonstration data only. Departures on this page are examples for the
          interface, not verified timetable times.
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
            Train schedules
          </button>
        </div>

        <form
          className="filter-bar"
          onSubmit={(event) => {
            event.preventDefault()
            beginLoading()
          }}
        >
          <div className="field">
            <label htmlFor="schedule-query">Search by stop or station</label>
            <input
              id="schedule-query"
              type="search"
              value={query}
              placeholder="Try Colombo, Kandy, Galle, or Polonnaruwa"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="schedule-route">Route</label>
            <select
              id="schedule-route"
              value={route}
              onChange={(event) => setRoute(event.target.value)}
            >
              <option value="all">All sample routes</option>
              {routeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="filter-actions">
            <button className="btn btn-primary" type="submit">
              Show demonstration schedules
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setQuery('')
                setRoute('all')
                setPhase('idle')
              }}
            >
              Clear
            </button>
          </div>
        </form>

        <div
          role="tabpanel"
          id="schedule-panel"
          aria-labelledby={mode === 'bus' ? 'bus-tab' : 'train-tab'}
          className="stack"
        >
          {phase === 'idle' ? (
            <EmptyState
              title="No schedule selected"
              description="Choose a stop, station, or sample route, then show the demonstration schedules."
            />
          ) : null}
          {phase === 'loading' ? (
            <LoadingState label="Loading demonstration schedules" />
          ) : null}
          {phase === 'done' && results.length === 0 ? (
            <EmptyState
              title="No demonstration entries"
              description="Nothing in the sample list matches that stop, station, or route. Try Colombo, Kandy, Galle, or Polonnaruwa."
            />
          ) : null}
          {phase === 'done' && results.length > 0 ? (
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
                  <span>Departure</span>
                  <span>Type</span>
                  <span>Data</span>
                </p>
                {results.map((entry) => (
                  <ScheduleCard key={entry.id} entry={entry} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  )
}

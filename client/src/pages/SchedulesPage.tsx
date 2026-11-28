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
import { useI18n } from '../i18n/LanguageProvider'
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
  const { t, tx } = useI18n()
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
      tx(entry.stopName).toLowerCase().includes(needle) ||
      entry.routeName.toLowerCase().includes(needle) ||
      tx(entry.routeName).toLowerCase().includes(needle) ||
      entry.serviceName.toLowerCase().includes(needle) ||
      tx(entry.serviceName).toLowerCase().includes(needle) ||
      entry.towardStopName.toLowerCase().includes(needle) ||
      tx(entry.towardStopName).toLowerCase().includes(needle)
    )
  })

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="schedules"
          eyebrow={t('schedules.eyebrow')}
          title={t('schedules.title')}
          description={t('schedules.description')}
        />
        <DemoNotice>
          {tx(demoDataLabel)}. {t('schedules.notice')}
        </DemoNotice>

        <div className="tablist" role="tablist" aria-label={t('schedules.type')}>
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
            {t('schedules.bus')}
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
            {t('schedules.train')}
          </button>
        </div>

        <SearchFilters
          id="schedule-query"
          label={t('schedules.search')}
          value={query}
          placeholder={t('schedules.placeholder')}
          onChange={setQuery}
          onClear={clearSearch}
        >
          <div className="field">
            <label htmlFor="schedule-route">{t('schedules.route')}</label>
            <select
              id="schedule-route"
              value={route}
              onChange={(event) => setRoute(event.target.value)}
            >
              <option value="all">{t('schedules.allRoutes')}</option>
              {routeOptions.map((option) => (
                <option key={option} value={option}>
                  {tx(option)}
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
          {loading ? <LoadingState label={t('schedules.loading')} /> : null}
          {error ? <FormError message={tx(error)} /> : null}
          {!loading && !error && results.length === 0 ? (
            <EmptyState
              title={t('schedules.emptyTitle')}
              description={t('schedules.emptyText')}
            />
          ) : null}
          {!loading && !error && results.length > 0 ? (
            <section aria-labelledby="schedule-results">
              <h2 id="schedule-results" className="results-title">
                {t('schedules.count', {
                  count: results.length,
                  entries: results.length === 1 ? t('schedules.entry') : t('schedules.entries'),
                })}
              </h2>
              <div className="schedule-list">
                <p className="schedule-head">
                  <span>{t('schedules.route')}</span>
                  <span>{t('schedules.stop')}</span>
                  <span>{t('schedules.toward')}</span>
                  <span>{t('schedules.time')}</span>
                  <span>{t('schedules.kind')}</span>
                  <span>{t('schedules.data')}</span>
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

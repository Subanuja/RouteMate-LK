import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DemoNotice } from '../components/DemoNotice'
import { PageHeader } from '../components/PageHeader'
import { routeDirectory } from '../data/routeDirectory'
import { sriLankaLocations } from '../data/sriLankaLocations'
import { todayIsoDate } from '../utils/dates'
import { journeyPlannerPath } from '../utils/journeySearch'

export function RoutesPage() {
  const [params] = useSearchParams()
  const initialMode = params.get('mode') === 'train' ? 'train' : params.get('mode') === 'bus' ? 'bus' : 'all'
  const [mode, setMode] = useState<'all' | 'bus' | 'train'>(initialMode)
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('all')

  const provinces = useMemo(
    () => [...new Set(sriLankaLocations.map((place) => place.province))],
    [],
  )

  const places = sriLankaLocations.filter(
    (place) => province === 'all' || place.province === province,
  )

  const routes = routeDirectory.filter((route) => {
    const matchesMode = mode === 'all' || route.mode === mode
    const haystack = `${route.name} ${route.from} ${route.to} ${route.via.join(' ')}`.toLowerCase()
    return matchesMode && haystack.includes(query.trim().toLowerCase())
  })

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="schedules"
          eyebrow="Route index"
          title="Bus and train corridors"
          description="These are route names for discovery. Distance, duration, operator, and departure times are left empty until a verified source is added."
        />
        <DemoNotice>
          A search button appears only when both ends already exist in the demonstration timetable. Otherwise this page does not invent a journey.
        </DemoNotice>

        <div className="tablist" role="tablist" aria-label="Corridor type">
          {(['all', 'bus', 'train'] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={mode === item}
              className={mode === item ? 'is-selected' : ''}
              onClick={() => setMode(item)}
            >
              {item === 'all' ? 'All corridors' : item === 'bus' ? 'Bus names' : 'Train names'}
            </button>
          ))}
        </div>

        <label className="field">
          <span className="field-label">Search a place or corridor</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try Kandy, Jaffna, or Coast Line"
          />
        </label>

        <section className="stack" aria-labelledby="corridor-heading">
          <h2 id="corridor-heading">{routes.length} named corridors</h2>
          {routes.length === 0 ? (
            <p className="directory-empty">No corridor matches that search.</p>
          ) : (
            <div className="directory-grid">
              {routes.map((route) => (
                <article key={route.id} className="directory-card">
                  <p className={`mode-pill is-${route.mode}`}>{route.mode === 'bus' ? 'Bus' : 'Train'}</p>
                  <h2>{route.name}</h2>
                  <p>
                    {route.from} to {route.to}
                  </p>
                  <p className="directory-meta">
                    {route.via.length > 0 ? `Via ${route.via.join(', ')}` : 'No intermediate names stored'}
                  </p>
                  <p className="directory-meta">No verified distance, duration, operator, or timetable.</p>
                  {route.searchStopIds ? (
                    <Link
                      className="btn btn-secondary"
                      to={journeyPlannerPath({
                        from: route.from,
                        to: route.to,
                        fromStopId: route.searchStopIds.fromId,
                        toStopId: route.searchStopIds.toId,
                        date: todayIsoDate(),
                        time: '06:00',
                        mode: route.mode,
                      })}
                    >
                      Search demonstration journeys
                    </Link>
                  ) : (
                    <p className="connection-no">One end is not in the demonstration timetable, so no journey is offered.</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="stack" aria-labelledby="places-directory-heading">
          <h2 id="places-directory-heading">Places</h2>
          <p className="directory-meta">
            {sriLankaLocations.length} city and town names. Map pins are not drawn for these places because coordinates are null.
          </p>
          <label className="field">
            <span className="field-label">Province</span>
            <select value={province} onChange={(event) => setProvince(event.target.value)}>
              <option value="all">All provinces</option>
              {provinces.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <ul className="place-index">
            {places.map((place) => (
              <li key={place.id}>
                <strong>{place.name}</strong>
                <span>
                  {place.district}, {place.province}
                  {place.listedStopId ? ' · listed stop' : ' · no timetable stop'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

import { MapPin } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DemoNotice } from '../components/DemoNotice'
import { EmptyState } from '../components/EmptyState'
import { FormError } from '../components/FormError'
import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { SearchFilters } from '../components/SearchFilters'
import { TransportMap } from '../components/TransportMap'
import { demoDataLabel, transportLabels } from '../data/labels'
import { ApiError } from '../services/api'
import { getServices, getStops } from '../services/transportService'
import type { TransportService, TransportStop } from '../types/transport'
import { displayPosition, routeLine } from '../utils/coordinates'

type StopFilter = 'all' | 'bus_station' | 'railway_station'

const coordinateMessage =
  'Markers use approximate city positions so you can browse the demonstration network. They are not surveyed stop coordinates, and vehicles are not tracked.'

export function MapPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<StopFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [stops, setStops] = useState<TransportStop[]>([])
  const [services, setServices] = useState<TransportService[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    getStops()
      .then((data) => {
        if (cancelled) return
        setStops(data)
        setLoading(false)
      })
      .catch((loadError: unknown) => {
        if (cancelled) return
        setError(
          loadError instanceof ApiError
            ? loadError.message
            : 'Stops could not be loaded. Check that the backend is running.',
        )
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!selectedId) {
      setServices([])
      return
    }

    let cancelled = false
    getServices({ stopId: selectedId })
      .then((data) => {
        if (!cancelled) setServices(data)
      })
      .catch(() => {
        if (!cancelled) setServices([])
      })

    return () => {
      cancelled = true
    }
  }, [selectedId])

  const visibleStops = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return stops.filter((stop) => {
      if (category !== 'all' && stop.stopType !== category) return false
      if (!needle) return true
      return (
        stop.name.toLowerCase().includes(needle) ||
        stop.district.toLowerCase().includes(needle)
      )
    })
  }, [category, query, stops])

  const selected = stops.find((stop) => stop.id === selectedId) ?? null
  const markerCount = stops.filter((stop) => displayPosition(stop)).length
  const routePositions =
    services
      .map((service) => routeLine(service.stops.map((item) => item.stopId), stops))
      .find((line) => line.length > 1) ?? []

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="map"
          eyebrow="Explore Routes Across Sri Lanka."
          title="Explore Transport Map"
          description="Discover available transport stops and explore locations across Sri Lanka. Markers are approximate, and vehicles are not tracked."
        />
        <DemoNotice>
          {demoDataLabel}. OpenStreetMap provides the background map. Markers use
          approximate city positions, not surveyed stop coordinates.
        </DemoNotice>

        <div className="map-layout">
          <SearchFilters
            id="map-query"
            label="Search location"
            value={query}
            placeholder="Search by stop name or district"
            onChange={setQuery}
            onClear={() => {
              setQuery('')
              setCategory('all')
              setSelectedId(null)
            }}
          />

          <aside className="map-sidebar" aria-label="Transport stops">
            <div className="chip-row" role="group" aria-label="Transport type">
              <FilterChip
                label="All"
                pressed={category === 'all'}
                onClick={() => setCategory('all')}
              />
              <FilterChip
                label="Bus stops"
                pressed={category === 'bus_station'}
                onClick={() => setCategory('bus_station')}
              />
              <FilterChip
                label="Railway stations"
                pressed={category === 'railway_station'}
                onClick={() => setCategory('railway_station')}
              />
            </div>
            {loading ? <LoadingState label="Loading demonstration stops" /> : null}
            {error ? <FormError message={error} /> : null}
            {!loading && !error && visibleStops.length === 0 ? (
              <EmptyState
                title="No matching stops"
                description="No demonstration stop matches that search or category."
                icon={<MapPin size={22} aria-hidden="true" />}
              />
            ) : null}
            {!loading && !error && visibleStops.length > 0 ? (
              <ul className="stop-list">
                {visibleStops.map((stop) => (
                  <li key={stop.id}>
                    <button
                      type="button"
                      className={stop.id === selectedId ? 'is-selected' : undefined}
                      aria-pressed={stop.id === selectedId}
                      onClick={() => setSelectedId(stop.id)}
                    >
                      <span
                        className={`dot dot-${stop.stopType === 'bus_station' ? 'bus' : 'station'}`}
                        aria-hidden="true"
                      />
                      <span>
                        <strong>{stop.name}</strong>
                        <small>
                          {stop.stopType === 'bus_station'
                            ? transportLabels.bus
                            : transportLabels.station}{' '}
                          · {stop.district}
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </aside>

          <div className="map-stage">
            <div className="map-canvas">
              {error ? (
                <p className="map-fallback" role="alert">
                  The stop list could not be loaded. The map is still available.
                </p>
              ) : null}
              <TransportMap
                stops={visibleStops}
                selectedId={selectedId}
                routePositions={routePositions}
                onSelect={setSelectedId}
              />
            </div>
            <p className="result-note">{markerCount === 0 ? 'No map markers are available for the current filter.' : coordinateMessage}</p>
            <ul className="legend">
              <li><span className="dot dot-bus" aria-hidden="true" /> Bus stop</li>
              <li><span className="dot dot-station" aria-hidden="true" /> Railway station</li>
            </ul>
            <p className="result-note">
              Map data © OpenStreetMap contributors. Tiles are loaded while you
              view the map. They are not downloaded for offline use.
            </p>
          </div>

          <aside className="details-panel" aria-live="polite">
            <h2>Selected location</h2>
            {selected ? (
              <StopDetails stop={selected} services={services} />
            ) : (
              <EmptyState
                title="No location selected"
                description="Choose a demonstration bus stop or railway station to see its details."
              />
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}

function FilterChip({
  label,
  pressed,
  onClick,
}: {
  label: string
  pressed: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={pressed ? 'chip is-selected' : 'chip'}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

function StopDetails({
  stop,
  services,
}: {
  stop: TransportStop
  services: TransportService[]
}) {
  const position = displayPosition(stop)

  return (
    <div className="stop-details">
      <p className="badge">{demoDataLabel}</p>
      <h3>{stop.name}</h3>
      <dl className="meta-list">
        <div>
          <dt>Category</dt>
          <dd>
            {stop.stopType === 'bus_station' ? transportLabels.bus : transportLabels.station}
          </dd>
        </div>
        <div>
          <dt>District</dt>
          <dd>{stop.district}</dd>
        </div>
        <div>
          <dt>Data status</dt>
          <dd>{stop.dataStatus}</dd>
        </div>
        <div>
          <dt>Map marker</dt>
          <dd>
            {position
              ? position.approximate
                ? 'Approximate demonstration position'
                : 'Shown from supplied coordinates'
              : 'Not shown'}
          </dd>
        </div>
      </dl>
      <h3>Related demonstration services</h3>
      {services.length === 0 ? (
        <p>No demonstration service in the dataset lists this stop.</p>
      ) : (
        <ul className="report-links">
          {services.map((service) => (
            <li key={service.id}>
              {service.transportMode === 'bus' ? 'Bus' : 'Train'} · {service.serviceName}
            </li>
          ))}
        </ul>
      )}
      <p>These are demonstration records. They are not a live map location.</p>
    </div>
  )
}

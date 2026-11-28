import { MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DemoNotice } from '../components/DemoNotice'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { mapStops, transportLabels } from '../data/samples'
import type { MapStop } from '../types'

type StopFilter = 'all' | 'bus' | 'station'

export function MapPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<StopFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const visibleStops = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return mapStops.filter((stop) => {
      if (category !== 'all' && stop.kind !== category) return false
      if (!needle) return true
      return (
        stop.name.toLowerCase().includes(needle) ||
        stop.area.toLowerCase().includes(needle)
      )
    })
  }, [category, query])

  const selected = mapStops.find((stop) => stop.id === selectedId) ?? null

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          eyebrow="Map"
          title="Stops and stations"
          description="Preview the map layout. This schematic is not a geographic map, and it does not track vehicles."
        />
        <DemoNotice>
          Map preview only. A live map is planned for a later phase. Pins are
          sample places, not GPS positions.
        </DemoNotice>

        <div className="map-layout">
          <div className="field map-search">
            <label htmlFor="map-query">Search location</label>
            <input
              id="map-query"
              type="search"
              value={query}
              placeholder="Search sample stops and stations"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <aside className="map-sidebar" aria-label="Transport stops">
            <div className="chip-row" role="group" aria-label="Stop category">
              <FilterChip
                label="All"
                pressed={category === 'all'}
                onClick={() => setCategory('all')}
              />
              <FilterChip
                label="Bus stops"
                pressed={category === 'bus'}
                onClick={() => setCategory('bus')}
              />
              <FilterChip
                label="Railway stations"
                pressed={category === 'station'}
                onClick={() => setCategory('station')}
              />
            </div>
            {visibleStops.length === 0 ? (
              <EmptyState
                title="No sample stops"
                description="No demonstration stop matches that search or category."
                icon={<MapPin size={22} aria-hidden="true" />}
              />
            ) : (
              <ul className="stop-list">
                {visibleStops.map((stop) => (
                  <li key={stop.id}>
                    <button
                      type="button"
                      className={stop.id === selectedId ? 'is-selected' : undefined}
                      aria-pressed={stop.id === selectedId}
                      onClick={() => setSelectedId(stop.id)}
                    >
                      <span className={`dot dot-${stop.kind}`} aria-hidden="true" />
                      <span>
                        <strong>{stop.name}</strong>
                        <small>
                          {transportLabels[stop.kind]} · {stop.area}
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          <div className="map-stage">
            <div className="map-canvas">
              <svg viewBox="0 0 640 480" aria-hidden="true">
                <rect width="640" height="480" fill="#E8EEF5" />
                <path
                  d="M250 40c70 10 120 40 150 90 28 48 40 90 30 150-12 70-50 120-110 150-70 34-130 20-180-20-48-38-70-90-60-150 12-70 70-140 170-220z"
                  fill="#D7E6DF"
                />
                <path
                  d="M180 360c40-80 80-120 130-150 40-24 90-20 140 10"
                  fill="none"
                  stroke="#142B45"
                  strokeWidth="3"
                  strokeDasharray="7 8"
                />
                <path
                  d="M200 340c50-40 90-30 140-70"
                  fill="none"
                  stroke="#0D9488"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
              {visibleStops.map((stop) => (
                <button
                  key={stop.id}
                  type="button"
                  className={
                    stop.id === selectedId
                      ? `pin pin-${stop.kind} is-selected`
                      : `pin pin-${stop.kind}`
                  }
                  style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
                  aria-label={stop.name}
                  aria-pressed={stop.id === selectedId}
                  onClick={() => setSelectedId(stop.id)}
                >
                  <span className="pin-label" aria-hidden="true">
                    {stop.name}
                  </span>
                </button>
              ))}
            </div>
            <ul className="legend" aria-label="Map legend">
              <li>
                <span className="dot dot-bus" aria-hidden="true" />
                Bus stop
              </li>
              <li>
                <span className="dot dot-station" aria-hidden="true" />
                Railway station
              </li>
              <li>Schematic preview, not live tracking</li>
            </ul>
          </div>

          <aside className="details-panel" aria-live="polite">
            <h2>Selected location</h2>
            {selected ? <StopDetails stop={selected} /> : (
              <EmptyState
                title="No location selected"
                description="Choose a sample bus stop or railway station to see its details."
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

function StopDetails({ stop }: { stop: MapStop }) {
  return (
    <div className="stop-details">
      <p className="badge">Sample place</p>
      <h3>{stop.name}</h3>
      <dl className="meta-list">
        <div>
          <dt>Category</dt>
          <dd>{transportLabels[stop.kind]}</dd>
        </div>
        <div>
          <dt>Area</dt>
          <dd>{stop.area}</dd>
        </div>
      </dl>
      <p>{stop.note}</p>
    </div>
  )
}

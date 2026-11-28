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
import { useI18n } from '../i18n/LanguageProvider'
import { ApiError } from '../services/api'
import { getServices, getStops } from '../services/transportService'
import type { TransportService, TransportStop } from '../types/transport'
import { displayPosition, routeLine } from '../utils/coordinates'

type StopFilter = 'all' | 'bus_station' | 'railway_station'

export function MapPage() {
  const { t, tx } = useI18n()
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
        tx(stop.name).toLowerCase().includes(needle) ||
        stop.district.toLowerCase().includes(needle) ||
        tx(stop.district).toLowerCase().includes(needle)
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
          eyebrow={t('map.eyebrow')}
          title={t('map.title')}
          description={t('map.description')}
        />
        <DemoNotice>
          {tx(demoDataLabel)}. {t('map.notice')}
        </DemoNotice>

        <div className="map-layout">
          <SearchFilters
            id="map-query"
            label={t('map.search')}
            value={query}
            placeholder={t('map.placeholder')}
            onChange={setQuery}
            onClear={() => {
              setQuery('')
              setCategory('all')
              setSelectedId(null)
            }}
          />

          <aside className="map-sidebar" aria-label={t('map.stops')}>
            <div className="chip-row" role="group" aria-label={t('map.type')}>
              <FilterChip
                label={t('map.all')}
                pressed={category === 'all'}
                onClick={() => setCategory('all')}
              />
              <FilterChip
                label={t('map.busStops')}
                pressed={category === 'bus_station'}
                onClick={() => setCategory('bus_station')}
              />
              <FilterChip
                label={t('map.stations')}
                pressed={category === 'railway_station'}
                onClick={() => setCategory('railway_station')}
              />
            </div>
            {loading ? <LoadingState label={t('map.loading')} /> : null}
            {error ? <FormError message={tx(error)} /> : null}
            {!loading && !error && visibleStops.length === 0 ? (
              <EmptyState
                title={t('map.emptyTitle')}
                description={t('map.emptyText')}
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
                        <strong>{tx(stop.name)}</strong>
                        <small>
                          {stop.stopType === 'bus_station'
                            ? tx(transportLabels.bus)
                            : tx(transportLabels.station)}{' '}
                          · {tx(stop.district)}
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
                  {t('map.listFallback')}
                </p>
              ) : null}
              <TransportMap
                stops={visibleStops}
                selectedId={selectedId}
                routePositions={routePositions}
                onSelect={setSelectedId}
              />
            </div>
            <p className="result-note">{markerCount === 0 ? t('map.noMarkers') : t('map.coordinate')}</p>
            <ul className="legend">
              <li><span className="dot dot-bus" aria-hidden="true" /> {t('map.busLegend')}</li>
              <li><span className="dot dot-station" aria-hidden="true" /> {t('map.stationLegend')}</li>
            </ul>
            <p className="result-note">{t('map.osm')}</p>
          </div>

          <aside className="details-panel" aria-live="polite">
            <h2>{t('map.selected')}</h2>
            {selected ? (
              <StopDetails stop={selected} services={services} />
            ) : (
              <EmptyState
                title={t('map.noneTitle')}
                description={t('map.noneText')}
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
  const { t, tx } = useI18n()
  const position = displayPosition(stop)

  return (
    <div className="stop-details">
      <p className="badge">{tx(demoDataLabel)}</p>
      <h3>{tx(stop.name)}</h3>
      <dl className="meta-list">
        <div>
          <dt>{t('map.category')}</dt>
          <dd>
            {stop.stopType === 'bus_station' ? tx(transportLabels.bus) : tx(transportLabels.station)}
          </dd>
        </div>
        <div>
          <dt>{t('map.district')}</dt>
          <dd>{tx(stop.district)}</dd>
        </div>
        <div>
          <dt>{t('map.dataStatus')}</dt>
          <dd>{tx(stop.dataStatus)}</dd>
        </div>
        <div>
          <dt>{t('map.marker')}</dt>
          <dd>
            {position
              ? position.approximate
                ? tx('Approximate demonstration position')
                : tx('Shown from supplied coordinates')
              : tx('Not shown')}
          </dd>
        </div>
      </dl>
      <h3>{t('map.services')}</h3>
      {services.length === 0 ? (
        <p>{t('map.noService')}</p>
      ) : (
        <ul className="report-links">
          {services.map((service) => (
            <li key={service.id}>
              {service.transportMode === 'bus' ? t('search.bus') : t('search.train')} · {tx(service.serviceName)}
            </li>
          ))}
        </ul>
      )}
      <p>{t('map.notLive')}</p>
    </div>
  )
}

import 'leaflet/dist/leaflet.css'
import { divIcon, type LatLngExpression } from 'leaflet'
import { Component, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, Popup, useMap } from 'react-leaflet'
import { useI18n } from '../i18n/LanguageProvider'
import { transportLabels } from '../data/labels'
import type { TransportStop } from '../types/transport'
import { displayPosition, mapTileUrl, SRI_LANKA_VIEW } from '../utils/coordinates'

type TransportMapProps = {
  stops: TransportStop[]
  selectedId: string | null
  onSelect: (stopId: string) => void
  routePositions: LatLngExpression[]
  onTileError?: () => void
}

type BoundaryState = {
  failed: boolean
}

const busIcon = divIcon({
  className: 'map-marker map-marker-bus',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -10],
})

const railIcon = divIcon({
  className: 'map-marker map-marker-rail',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -10],
})

class MapErrorBoundary extends Component<{ children: ReactNode; fallback: string }, BoundaryState> {
  state: BoundaryState = { failed: false }

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <p className="map-fallback" role="alert">
          {this.props.fallback}
        </p>
      )
    }
    return this.props.children
  }
}

function WatchTiles({ onTileError }: { onTileError?: () => void }) {
  const map = useMap()

  useEffect(() => {
    if (!onTileError) return
    const handle = () => onTileError()
    map.on('tileerror', handle)
    return () => {
      map.off('tileerror', handle)
    }
  }, [map, onTileError])

  return null
}

function FixMapSize() {
  const map = useMap()

  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 150)
    return () => window.clearTimeout(timer)
  }, [map])

  return null
}

function FocusSelected({ position }: { position: LatLngExpression | null }) {
  const map = useMap()

  useEffect(() => {
    if (!position) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    map.flyTo(position, Math.max(map.getZoom(), 10), { duration: reduced ? 0 : 0.6 })
  }, [map, position])

  return null
}

function LeafletMap({
  stops,
  selectedId,
  onSelect,
  routePositions,
  onTileError,
}: TransportMapProps) {
  const { t, tx } = useI18n()
  const tileUrl = mapTileUrl()
  const selected = stops.find((stop) => stop.id === selectedId) ?? null
  const selectedPosition = selected ? displayPosition(selected) : null
  const focus = selectedPosition
    ? ([selectedPosition.latitude, selectedPosition.longitude] as LatLngExpression)
    : null

  const markers = useMemo(
    () =>
      stops.flatMap((stop) => {
        const position = displayPosition(stop)
        if (!position) return []
        return [
          {
            stop,
            approximate: position.approximate,
            position: [position.latitude, position.longitude] as LatLngExpression,
          },
        ]
      }),
    [stops],
  )

  return (
    <MapContainer
      center={SRI_LANKA_VIEW.center}
      zoom={SRI_LANKA_VIEW.zoom}
      scrollWheelZoom
      className="sri-lanka-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url={tileUrl}
      />
      <WatchTiles onTileError={onTileError} />
      <FixMapSize />
      <FocusSelected position={focus} />
      {routePositions.length > 1 ? (
        <Polyline positions={routePositions} pathOptions={{ color: '#00B8A9', weight: 4 }} />
      ) : null}
      {markers.map(({ stop, position, approximate }) => (
        <Marker
          key={stop.id}
          position={position}
          icon={stop.stopType === 'bus_station' ? busIcon : railIcon}
          eventHandlers={{ click: () => onSelect(stop.id) }}
        >
          <Popup>
            <strong>{tx(stop.name)}</strong>
            <br />
            {tx(stop.district)}
            <br />
            {stop.stopType === 'bus_station' ? tx(transportLabels.bus) : tx(transportLabels.station)}
            <br />
            {t('map.statusLine', { status: tx(stop.dataStatus) })}
            {approximate ? (
              <>
                <br />
                {t('map.approximate')}
              </>
            ) : null}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

export function TransportMap(props: TransportMapProps) {
  const { t } = useI18n()
  const [tileError, setTileError] = useState(false)

  return (
    <>
      <MapErrorBoundary fallback={t('map.unavailable')}>
        <LeafletMap
          {...props}
          onTileError={() => {
            setTileError(true)
            props.onTileError?.()
          }}
        />
      </MapErrorBoundary>
      {tileError ? (
        <p className="map-fallback" role="alert">
          {t('map.tiles')}
        </p>
      ) : null}
    </>
  )
}

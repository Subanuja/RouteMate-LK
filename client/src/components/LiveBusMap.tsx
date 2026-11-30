import { useEffect, useRef, useState } from 'react'
import type { LiveBus } from '../types/tracking'

type GoogleMarker = {
  setPosition: (position: { lat: number; lng: number }) => void
  setIcon: (icon: unknown) => void
  setMap: (map: unknown) => void
}

type GoogleMap = {
  fitBounds: (bounds: unknown) => void
  panTo: (position: { lat: number; lng: number }) => void
}

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (element: HTMLElement, options: Record<string, unknown>) => GoogleMap
        Marker: new (options: Record<string, unknown>) => GoogleMarker
        Polyline: new (options: Record<string, unknown>) => { setMap: (map: unknown) => void }
        LatLngBounds: new () => { extend: (position: { lat: number; lng: number }) => void }
        SymbolPath: { FORWARD_CLOSED_ARROW: number }
      }
    }
  }
}

type LiveBusMapProps = {
  apiKey: string
  buses: LiveBus[]
  onError: () => void
}

function loadGoogleMaps(apiKey: string) {
  if (window.google?.maps) return Promise.resolve()
  const selector = 'script[data-google-maps="true"]'
  const existing = document.querySelector(selector)
  if (existing) {
    return new Promise<void>((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('map')), { once: true })
    })
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`
    script.async = true
    script.dataset.googleMaps = 'true'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('map'))
    document.head.appendChild(script)
  })
}

function markerIcon(bus: LiveBus) {
  const maps = window.google?.maps
  if (!maps) return undefined
  const color = bus.status === 'MOVING' ? '#176bff' : bus.status === 'STOPPED' ? '#ff7849' : '#64748b'
  return {
    path: maps.SymbolPath.FORWARD_CLOSED_ARROW,
    scale: 5,
    rotation: bus.heading ?? 0,
    fillColor: color,
    fillOpacity: 1,
    strokeColor: '#ffffff',
    strokeWeight: 1,
  }
}

export function LiveBusMap({ apiKey, buses, onError }: LiveBusMapProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<GoogleMap | null>(null)
  const markersRef = useRef(new Map<string, GoogleMarker>())
  const lineRef = useRef<{ setMap: (map: unknown) => void } | null>(null)
  const onErrorRef = useRef(onError)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    onErrorRef.current = onError
  }, [onError])

  useEffect(() => {
    let cancelled = false
    loadGoogleMaps(apiKey)
      .then(() => {
        if (cancelled || !canvasRef.current || !window.google?.maps || mapRef.current) return
        const first = buses[0]
        mapRef.current = new window.google.maps.Map(canvasRef.current, {
          center: { lat: first?.latitude ?? 7.8731, lng: first?.longitude ?? 80.7718 },
          zoom: first ? 12 : 7,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        })
        setReady(true)
      })
      .catch(() => {
        if (!cancelled) onErrorRef.current()
      })
    return () => {
      cancelled = true
    }
  }, [apiKey, buses])

  useEffect(() => {
    const maps = window.google?.maps
    const map = mapRef.current
    if (!ready || !maps || !map) return

    const seen = new Set<string>()
    const bounds = new maps.LatLngBounds()

    for (const bus of buses) {
      seen.add(bus.vehicleId)
      const position = { lat: bus.latitude, lng: bus.longitude }
      bounds.extend(position)
      const current = markersRef.current.get(bus.vehicleId)
      if (current) {
        current.setPosition(position)
        current.setIcon(markerIcon(bus))
      } else {
        markersRef.current.set(
          bus.vehicleId,
          new maps.Marker({
            map,
            position,
            title: `${bus.routeNumber} ${bus.vehicleId}`,
            icon: markerIcon(bus),
          }),
        )
      }
    }

    for (const [id, marker] of markersRef.current) {
      if (!seen.has(id)) {
        marker.setMap(null)
        markersRef.current.delete(id)
      }
    }

    const path = buses.find((bus) => bus.routePath && bus.routePath.length > 1)?.routePath
    lineRef.current?.setMap(null)
    lineRef.current = null
    if (path) {
      lineRef.current = new maps.Polyline({
        map,
        path: path.map((point) => ({ lat: point.latitude, lng: point.longitude })),
        strokeColor: '#176bff',
        strokeOpacity: 0.85,
        strokeWeight: 4,
      })
      for (const point of path) bounds.extend({ lat: point.latitude, lng: point.longitude })
    }

    if (buses.length === 1) map.panTo({ lat: buses[0].latitude, lng: buses[0].longitude })
    else if (buses.length > 1) map.fitBounds(bounds)
  }, [buses, ready])

  return <div ref={canvasRef} className="tracking-map" />
}

import { demoMapPositions } from '../data/demoMapPositions'

export type MapPosition = {
  latitude: number
  longitude: number
  approximate: boolean
}

type MaybeCoordinates = {
  latitude?: unknown
  longitude?: unknown
}

export const SRI_LANKA_VIEW = {
  center: [7.6, 80.7] as [number, number],
  zoom: 7,
}

const DEFAULT_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

export function mapTileUrl(): string {
  const configured = import.meta.env.VITE_MAP_TILE_URL?.trim()
  if (
    configured &&
    configured.startsWith('https://') &&
    configured.includes('{z}') &&
    configured.includes('{x}') &&
    configured.includes('{y}')
  ) {
    return configured
  }
  return DEFAULT_TILE_URL
}

export function routeLine(
  stopIds: string[],
  stops: Array<{ id: string } & MaybeCoordinates>,
): [number, number][] {
  const byId = new Map(stops.map((stop) => [stop.id, stop]))
  const line: [number, number][] = []

  for (const stopId of stopIds) {
    const stop = byId.get(stopId)
    const position = stop ? displayPosition(stop) : null
    if (!position) return []
    line.push([position.latitude, position.longitude])
  }

  return line.length > 1 ? line : []
}

export function readCoordinates(record: MaybeCoordinates): MapPosition | null {
  if (typeof record.latitude !== 'number' || typeof record.longitude !== 'number') {
    return null
  }
  if (!Number.isFinite(record.latitude) || !Number.isFinite(record.longitude)) return null
  if (record.latitude < -90 || record.latitude > 90) return null
  if (record.longitude < -180 || record.longitude > 180) return null
  return {
    latitude: record.latitude,
    longitude: record.longitude,
    approximate: false,
  }
}

export function displayPosition(
  stop: { id: string } & MaybeCoordinates,
): MapPosition | null {
  const supplied = readCoordinates(stop)
  if (supplied) return supplied

  const approximate = demoMapPositions[stop.id]
  if (!approximate) return null
  return {
    latitude: approximate[0],
    longitude: approximate[1],
    approximate: true,
  }
}

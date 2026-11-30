import { io, type Socket } from 'socket.io-client'
import { API_BASE_URL, getJson } from './api'
import type { LiveBus, TrackingSnapshot } from '../types/tracking'

type TrackingResponse = {
  success: boolean
  message: string
  data: TrackingSnapshot
}

const FRESH_MS = 90_000

function inSriLanka(latitude: number, longitude: number) {
  return latitude >= 5.9 && latitude <= 9.9 && longitude >= 79.5 && longitude <= 81.95
}

export function isLiveBus(value: unknown): value is LiveBus {
  if (!value || typeof value !== 'object') return false
  const bus = value as LiveBus
  const recordedAt = Date.parse(bus.recordedAt)
  return (
    bus.dataKind === 'LIVE_GPS' &&
    typeof bus.vehicleId === 'string' &&
    typeof bus.routeNumber === 'string' &&
    typeof bus.latitude === 'number' &&
    typeof bus.longitude === 'number' &&
    inSriLanka(bus.latitude, bus.longitude) &&
    Number.isFinite(recordedAt) &&
    Date.now() - recordedAt <= FRESH_MS &&
    recordedAt - Date.now() <= 15_000
  )
}

export async function getTrackingStatus(): Promise<TrackingSnapshot> {
  const body = await getJson<TrackingResponse>('/api/tracking/status')
  return {
    ...body.data,
    buses: body.data.buses.filter(isLiveBus),
    liveTrackingAvailable: body.data.liveTrackingAvailable && body.data.buses.some(isLiveBus),
  }
}

export async function getLiveBuses(routeNumber: string): Promise<TrackingSnapshot> {
  const query = new URLSearchParams({ routeNumber })
  const body = await getJson<TrackingResponse>(`/api/tracking/buses?${query}`)
  const buses = body.data.buses.filter(isLiveBus)
  return {
    ...body.data,
    buses,
    liveTrackingAvailable: body.data.reason === 'LIVE' && buses.length > 0,
  }
}

export function watchRoute(routeNumber: string, onBuses: (buses: LiveBus[]) => void) {
  const socket: Socket = io(API_BASE_URL || window.location.origin, {
    transports: ['websocket', 'polling'],
  })

  socket.on('connect', () => {
    socket.emit('tracking:subscribe', routeNumber)
  })

  socket.on('tracking:positions', (payload: { buses?: unknown[] }) => {
    const buses = Array.isArray(payload?.buses) ? payload.buses.filter(isLiveBus) : []
    const matching = buses.filter((bus) => bus.routeNumber === routeNumber)
    if (matching.length > 0) onBuses(matching)
  })

  return () => {
    socket.disconnect()
  }
}

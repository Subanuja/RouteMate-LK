export type BusMotion = 'MOVING' | 'STOPPED' | 'DATA_UNAVAILABLE'

export type TrackingReason = 'NO_DATABASE' | 'NO_PROVIDER' | 'NO_POSITIONS' | 'STALE' | 'LIVE'

export type ProviderEstimate = {
  stopName: string
  minutes: number
  kind: 'PROVIDER_ESTIMATE'
}

export type ProviderDeparture = {
  stopName: string
  departedAt: string
  kind: 'PROVIDER_REPORTED'
}

export type LiveBus = {
  vehicleId: string
  routeNumber: string
  latitude: number
  longitude: number
  heading: number | null
  direction: string | null
  speedKmh: number | null
  status: BusMotion
  recordedAt: string
  providerId: string
  dataKind: 'LIVE_GPS'
  eta: ProviderEstimate | null
  departure: ProviderDeparture | null
  routePath: { latitude: number; longitude: number }[] | null
}

export type TrackingSnapshot = {
  liveTrackingAvailable: boolean
  reason: TrackingReason
  buses: LiveBus[]
  freshnessSeconds: number
}

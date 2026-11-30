import type { TransportMode } from './index'

export type TransportStop = {
  id: string
  name: string
  district: string
  stopType: 'bus_station' | 'railway_station'
  dataStatus: 'DEMO' | 'OFFICIAL'
  latitude?: number
  longitude?: number
}

export type TransportServiceStop = {
  stopId: string
  departureTime: string | null
  arrivalTime: string | null
}

export type TransportService = {
  id: string
  serviceName: string
  transportMode: 'bus' | 'train'
  routeName: string
  stops: TransportServiceStop[]
  dataStatus: 'DEMO'
}

export type ScheduleRecord = {
  id: string
  serviceId: string
  serviceName: string
  routeName: string
  transportMode: 'bus' | 'train'
  stopId: string
  stopName: string
  arrivalTime: string | null
  departureTime: string | null
  towardStopId: string | null
  towardStopName: string
  dataStatus: 'DEMO'
}

export type JourneyPlace = {
  id: string
  name: string
}

export type JourneyLeg = {
  serviceId: string
  serviceName: string
  transportMode: 'bus' | 'train'
  origin: JourneyPlace
  destination: JourneyPlace
  departureTime: string | null
  arrivalTime: string | null
  durationMinutes: number | null
  operator?: string | null
  busType?: string | null
  intermediateStops?: string[]
}

export type PlannedJourney = {
  id: string
  origin: JourneyPlace
  destination: JourneyPlace
  legs: JourneyLeg[]
  departureTime: string | null
  arrivalTime: string | null
  totalDurationMinutes: number | null
  transferCount: number
  totalTransferWaitMinutes: number
  dataStatus: 'DEMO' | 'OFFICIAL'
  dataDisclaimer: string
  routeNumber?: string
  operator?: string | null
  busType?: string | null
  fareLkr?: number | null
  fareStatus?: 'VERIFIED' | 'NOT_PUBLISHED'
  intermediateStops?: string[]
  verificationStatus?: string
  sourceUrl?: string | null
  verifiedOn?: string | null
}

export type JourneySearchRequest = {
  originStopId: string
  destinationStopId: string
  departureTime: string
  transportMode: TransportMode
  maxTransfers: 0 | 1
  sortBy: 'FASTEST' | 'FEWEST_TRANSFERS'
  busSort?: 'earliest' | 'shortest' | 'fare'
}

export type ApiSuccess<T> = {
  success: true
  message: string
  data: T
}

export type JourneySearchResponse = {
  success: true
  message: string
  data: {
    origin: JourneyPlace | null
    destination: JourneyPlace | null
    journeys: PlannedJourney[]
    totalResults: number
  }
  meta: {
    dataStatus: 'DEMO' | 'OFFICIAL' | 'MIXED'
    disclaimer: string
    engineDisclaimer?: string
  }
}

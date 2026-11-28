import type { TransportMode } from './index'

export type TransportStop = {
  id: string
  name: string
  district: string
  stopType: 'bus_station' | 'railway_station'
  dataStatus: 'DEMO'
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
  departureTime: string
  arrivalTime: string
  durationMinutes: number
}

export type PlannedJourney = {
  id: string
  origin: JourneyPlace
  destination: JourneyPlace
  legs: JourneyLeg[]
  departureTime: string
  arrivalTime: string
  totalDurationMinutes: number
  transferCount: number
  totalTransferWaitMinutes: number
  dataStatus: 'DEMO'
  dataDisclaimer: string
}

export type JourneySearchRequest = {
  originStopId: string
  destinationStopId: string
  departureTime: string
  transportMode: TransportMode
  maxTransfers: 0 | 1
  sortBy: 'FASTEST' | 'FEWEST_TRANSFERS'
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
    dataStatus: 'DEMO'
    disclaimer: string
    engineDisclaimer?: string
  }
}

export type LanguageCode = 'en' | 'si' | 'ta'

export type TransportMode = 'bus' | 'train' | 'both'

export type JourneyMode = 'bus' | 'train' | 'mixed'

export type AlertStatus = 'sample' | 'pending' | 'verified'

export type JourneySearchValues = {
  from: string
  to: string
  date: string
  time: string
  mode: TransportMode
}

export type JourneySample = {
  id: string
  mode: JourneyMode
  route: string
  fromStop: string
  toStop: string
  departs: string
  arrives: string
  duration: string
  transfers: number
  fareLkr?: number
}

export type ScheduleSample = {
  id: string
  mode: 'bus' | 'train'
  route: string
  stop: string
  destination: string
  departure: string
}

export type AlertSample = {
  id: string
  mode: 'bus' | 'train'
  route: string
  title: string
  detail: string
  reportedAt: string
  status: AlertStatus
}

export type MapStop = {
  id: string
  name: string
  kind: 'bus' | 'station'
  area: string
  note: string
  x: number
  y: number
}

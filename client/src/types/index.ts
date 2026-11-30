export type LanguageCode = 'en' | 'si' | 'ta'

export type TransportMode = 'bus' | 'train' | 'both'

export type JourneyMode = 'bus' | 'train' | 'mixed'

export type AlertStatus = 'sample' | 'pending' | 'verified'

export type JourneySearchValues = {
  from: string
  to: string
  fromStopId: string
  toStopId: string
  date: string
  time: string
  mode: TransportMode
}

export type JourneySearchErrors = {
  from?: string
  to?: string
  date?: string
  time?: string
  form?: string
}

export type JourneySample = {
  id: string
  mode: JourneyMode
  route: string
  from: string
  to: string
  fromStop: string
  toStop: string
  departs: string
  arrives: string
  duration: string
  transfers: number
  fareLkr?: number
  description: string
  dataStatus?: 'DEMO' | 'OFFICIAL'
  operator?: string | null
  busType?: string | null
  fareStatus?: 'VERIFIED' | 'NOT_PUBLISHED'
  verificationStatus?: string
  intermediateStops?: string[]
  sourceUrl?: string | null
  routeNumber?: string
}

export type ScheduleSample = {
  id: string
  mode: 'bus' | 'train'
  route: string
  stop: string
  destination: string
  departure: string
  timeKind?: 'departure' | 'arrival'
}

export type AlertSample = {
  id: string
  mode: 'bus' | 'train'
  route: string
  title: string
  detail: string
  reportedAt: string
  status: AlertStatus
  location: string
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

export type ChatRole = 'user' | 'assistant' | 'system'

export type ChatMessageItem = {
  id: number
  role: ChatRole
  text: string
  journeys?: JourneySample[]
  disclaimer?: string | null
}

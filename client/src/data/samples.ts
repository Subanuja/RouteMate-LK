import type {
  AlertSample,
  JourneySample,
  MapStop,
  ScheduleSample,
} from '../types'

// Layout samples only. These are not live schedules, fares, or incident reports.

export const journeySamples: JourneySample[] = [
  {
    id: 'bus-colombo-kandy',
    mode: 'bus',
    route: 'Route 1 · Colombo – Kandy',
    fromStop: 'Colombo Fort Bus Stand',
    toStop: 'Kandy Goods Shed Bus Stand',
    departs: '06:30',
    arrives: '09:45',
    duration: '3 h 15 min',
    transfers: 0,
    fareLkr: 850,
  },
  {
    id: 'train-colombo-kandy',
    mode: 'train',
    route: 'Main Line · Colombo Fort – Kandy',
    fromStop: 'Colombo Fort Railway Station',
    toStop: 'Kandy Railway Station',
    departs: '07:00',
    arrives: '09:40',
    duration: '2 h 40 min',
    transfers: 0,
    fareLkr: 1200,
  },
  {
    id: 'mixed-kaduwela-galle',
    mode: 'mixed',
    route: 'Bus to Colombo Fort, then train toward Galle',
    fromStop: 'Kaduwela',
    toStop: 'Galle Railway Station',
    departs: '08:10',
    arrives: '12:05',
    duration: '3 h 55 min',
    transfers: 1,
  },
]

export const scheduleSamples: ScheduleSample[] = [
  {
    id: 'b1',
    mode: 'bus',
    route: 'Route 100',
    stop: 'Colombo Fort',
    destination: 'Kandy',
    departure: '07:15',
  },
  {
    id: 'b2',
    mode: 'bus',
    route: 'Route 177',
    stop: 'Kaduwela',
    destination: 'Colombo',
    departure: '08:05',
  },
  {
    id: 'b3',
    mode: 'bus',
    route: 'Route 2',
    stop: 'Galle Bus Stand',
    destination: 'Colombo',
    departure: '09:30',
  },
  {
    id: 'b4',
    mode: 'bus',
    route: 'Route 100',
    stop: 'Kandy',
    destination: 'Colombo Fort',
    departure: '14:40',
  },
  {
    id: 't1',
    mode: 'train',
    route: 'Main Line',
    stop: 'Colombo Fort',
    destination: 'Kandy',
    departure: '07:00',
  },
  {
    id: 't2',
    mode: 'train',
    route: 'Coast Line',
    stop: 'Colombo Fort',
    destination: 'Galle',
    departure: '08:35',
  },
  {
    id: 't3',
    mode: 'train',
    route: 'Main Line',
    stop: 'Kandy',
    destination: 'Colombo Fort',
    departure: '15:10',
  },
  {
    id: 't4',
    mode: 'train',
    route: 'Batticaloa Line',
    stop: 'Polonnaruwa',
    destination: 'Colombo Fort',
    departure: '13:20',
  },
]

export const alertSamples: AlertSample[] = [
  {
    id: 'a1',
    mode: 'bus',
    route: 'Route 100 · Colombo – Kandy',
    title: 'Sample report of a late departure',
    detail:
      'This card shows how a bus alert will look. It does not describe a real delay.',
    reportedAt: '08:15',
    status: 'sample',
  },
  {
    id: 'a2',
    mode: 'train',
    route: 'Main Line · Colombo Fort – Kandy',
    title: 'Sample report waiting for a check',
    detail:
      'This card shows the pending verification label. It is not a real disruption.',
    reportedAt: '09:05',
    status: 'pending',
  },
  {
    id: 'a3',
    mode: 'bus',
    route: 'Route 2 · Galle – Colombo',
    title: 'Sample of a verified label',
    detail:
      'The verified badge here is only a design example. Nothing on this page has been checked against a real event.',
    reportedAt: '07:40',
    status: 'verified',
  },
]

export const mapStops: MapStop[] = [
  {
    id: 'fort-bus',
    name: 'Colombo Fort Bus Stand',
    kind: 'bus',
    area: 'Colombo',
    note: 'Sample bus stop used to show the details panel.',
    x: 32,
    y: 66,
  },
  {
    id: 'fort-rail',
    name: 'Colombo Fort Railway Station',
    kind: 'station',
    area: 'Colombo',
    note: 'Sample station. This map does not track vehicles.',
    x: 38,
    y: 60,
  },
  {
    id: 'kaduwela',
    name: 'Kaduwela',
    kind: 'bus',
    area: 'Western Province',
    note: 'Sample bus stop marker on the schematic.',
    x: 46,
    y: 56,
  },
  {
    id: 'kandy-rail',
    name: 'Kandy Railway Station',
    kind: 'station',
    area: 'Kandy',
    note: 'Sample station marker. Positions are not geographic coordinates.',
    x: 52,
    y: 36,
  },
  {
    id: 'galle-bus',
    name: 'Galle Bus Stand',
    kind: 'bus',
    area: 'Galle',
    note: 'Sample bus stop marker on the schematic.',
    x: 34,
    y: 82,
  },
  {
    id: 'polonnaruwa',
    name: 'Polonnaruwa Railway Station',
    kind: 'station',
    area: 'Polonnaruwa',
    note: 'Sample station marker on the schematic.',
    x: 68,
    y: 46,
  },
]

export const suggestedQuestions = [
  'How can I travel from Colombo Fort to Kandy?',
  'Find bus and train options to Polonnaruwa.',
  'Explain how to change buses during my journey.',
  'Help me plan a journey with fewer transfers.',
]

export const transportLabels = {
  bus: 'Bus',
  train: 'Train',
  mixed: 'Bus and train',
  both: 'Bus and train',
  station: 'Railway station',
} as const

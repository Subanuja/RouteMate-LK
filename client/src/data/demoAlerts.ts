import type { AlertSample } from '../types'

// Demonstration alerts only. These are not real incidents.

export const demoAlerts: AlertSample[] = [
  {
    id: 'a1',
    mode: 'bus',
    route: 'Route 1 · Colombo Fort – Kandy',
    location: 'Colombo Fort',
    title: 'Demonstration of a late-departure card',
    detail:
      'This card shows how a bus alert will look. It does not describe a real delay.',
    reportedAt: '08:15',
    status: 'sample',
  },
  {
    id: 'a2',
    mode: 'train',
    route: 'Main Line · Colombo Fort – Kandy',
    location: 'Kandy',
    title: 'Demonstration of a pending check',
    detail:
      'This card shows the pending verification label. It is not a real disruption.',
    reportedAt: '09:05',
    status: 'pending',
  },
  {
    id: 'a3',
    mode: 'bus',
    route: 'Route 2 · Galle – Colombo Fort',
    location: 'Galle',
    title: 'Demonstration of a verified label',
    detail:
      'The verified badge here is only a design example. Nothing on this page has been checked against a real event.',
    reportedAt: '07:40',
    status: 'verified',
  },
  {
    id: 'a4',
    mode: 'train',
    route: 'Coast Line · Colombo Fort – Matara',
    location: 'Matara',
    title: 'Demonstration of a coastal train notice',
    detail:
      'Use this card to see how a train alert would be listed. It is not an incident report.',
    reportedAt: '11:20',
    status: 'sample',
  },
  {
    id: 'a5',
    mode: 'bus',
    route: 'Route 49 · Colombo Fort – Trincomalee',
    location: 'Trincomalee',
    title: 'Demonstration of a long-distance bus notice',
    detail:
      'This sample exists so search by location can return a matching card.',
    reportedAt: '06:10',
    status: 'pending',
  },
  {
    id: 'a6',
    mode: 'train',
    route: 'Main Line · Kandy – Ella',
    location: 'Ella',
    title: 'Demonstration of a hill-country notice',
    detail:
      'This is a layout sample for Ella. It is not a verified or live report.',
    reportedAt: '12:45',
    status: 'verified',
  },
]

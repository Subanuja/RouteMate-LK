/**
 * Named corridors only. No distance, duration, operator, or departure time is
 * stored, because those figures are not verified in this project.
 * searchStopIds is set only when both ends already exist in the demonstration timetable.
 */

export type RouteDirectoryEntry = {
  id: string
  name: string
  from: string
  to: string
  via: string[]
  mode: 'bus' | 'train'
  distanceKm: null
  durationMinutes: null
  operator: null
  schedule: null
  dataSource: 'Route name index'
  searchStopIds: { fromId: string; toId: string } | null
}

const corridor = (
  entry: Omit<RouteDirectoryEntry, 'distanceKm' | 'durationMinutes' | 'operator' | 'schedule' | 'dataSource'>,
): RouteDirectoryEntry => ({
  ...entry,
  distanceKm: null,
  durationMinutes: null,
  operator: null,
  schedule: null,
  dataSource: 'Route name index',
})

export const routeDirectory: RouteDirectoryEntry[] = [
  corridor({
    id: 'bus-colombo-kandy',
    name: 'Colombo – Kandy',
    from: 'Colombo',
    to: 'Kandy',
    via: [],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'kandy' },
  }),
  corridor({
    id: 'bus-colombo-galle',
    name: 'Colombo – Galle',
    from: 'Colombo',
    to: 'Galle',
    via: ['Kalutara'],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'galle' },
  }),
  corridor({
    id: 'bus-colombo-matara',
    name: 'Colombo – Matara',
    from: 'Colombo',
    to: 'Matara',
    via: ['Galle'],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'matara' },
  }),
  corridor({
    id: 'bus-colombo-badulla',
    name: 'Colombo – Badulla',
    from: 'Colombo',
    to: 'Badulla',
    via: ['Kandy'],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'badulla' },
  }),
  corridor({
    id: 'bus-colombo-anuradhapura',
    name: 'Colombo – Anuradhapura',
    from: 'Colombo',
    to: 'Anuradhapura',
    via: ['Kurunegala'],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'anuradhapura' },
  }),
  corridor({
    id: 'bus-colombo-polonnaruwa',
    name: 'Colombo – Polonnaruwa',
    from: 'Colombo',
    to: 'Polonnaruwa',
    via: ['Dambulla'],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'polonnaruwa' },
  }),
  corridor({
    id: 'bus-colombo-trincomalee',
    name: 'Colombo – Trincomalee',
    from: 'Colombo',
    to: 'Trincomalee',
    via: [],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'trincomalee' },
  }),
  corridor({
    id: 'bus-colombo-batticaloa',
    name: 'Colombo – Batticaloa',
    from: 'Colombo',
    to: 'Batticaloa',
    via: [],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'batticaloa' },
  }),
  corridor({
    id: 'bus-colombo-jaffna',
    name: 'Colombo – Jaffna',
    from: 'Colombo',
    to: 'Jaffna',
    via: ['Anuradhapura'],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'jaffna' },
  }),
  corridor({
    id: 'bus-colombo-kurunegala',
    name: 'Colombo – Kurunegala',
    from: 'Colombo',
    to: 'Kurunegala',
    via: [],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'kurunegala' },
  }),
  corridor({
    id: 'bus-kandy-nuwara',
    name: 'Kandy – Nuwara Eliya',
    from: 'Kandy',
    to: 'Nuwara Eliya',
    via: [],
    mode: 'bus',
    searchStopIds: null,
  }),
  corridor({
    id: 'bus-kandy-badulla',
    name: 'Kandy – Badulla',
    from: 'Kandy',
    to: 'Badulla',
    via: ['Ella'],
    mode: 'bus',
    searchStopIds: { fromId: 'kandy', toId: 'badulla' },
  }),
  corridor({
    id: 'bus-galle-matara',
    name: 'Galle – Matara',
    from: 'Galle',
    to: 'Matara',
    via: [],
    mode: 'bus',
    searchStopIds: { fromId: 'galle', toId: 'matara' },
  }),
  corridor({
    id: 'bus-batticaloa-ampara',
    name: 'Batticaloa – Ampara',
    from: 'Batticaloa',
    to: 'Ampara',
    via: ['Kalmunai'],
    mode: 'bus',
    searchStopIds: null,
  }),
  corridor({
    id: 'bus-polonnaruwa-batticaloa',
    name: 'Polonnaruwa – Batticaloa',
    from: 'Polonnaruwa',
    to: 'Batticaloa',
    via: [],
    mode: 'bus',
    searchStopIds: { fromId: 'polonnaruwa', toId: 'batticaloa' },
  }),
  corridor({
    id: 'bus-anuradhapura-jaffna',
    name: 'Anuradhapura – Jaffna',
    from: 'Anuradhapura',
    to: 'Jaffna',
    via: ['Vavuniya'],
    mode: 'bus',
    searchStopIds: { fromId: 'anuradhapura', toId: 'jaffna' },
  }),
  corridor({
    id: 'bus-akkaraipattu-colombo',
    name: 'Akkaraipattu – Colombo',
    from: 'Akkaraipattu',
    to: 'Colombo',
    via: ['Batticaloa'],
    mode: 'bus',
    searchStopIds: null,
  }),
  corridor({
    id: 'train-main-line',
    name: 'Main Line · Colombo Fort – Kandy',
    from: 'Colombo Fort',
    to: 'Kandy',
    via: [],
    mode: 'train',
    searchStopIds: { fromId: 'colombo-fort', toId: 'kandy' },
  }),
  corridor({
    id: 'train-coast',
    name: 'Coast Line · Colombo Fort – Matara',
    from: 'Colombo Fort',
    to: 'Matara',
    via: ['Galle'],
    mode: 'train',
    searchStopIds: { fromId: 'colombo-fort', toId: 'matara' },
  }),
  corridor({
    id: 'train-ella',
    name: 'Main Line · Kandy – Ella',
    from: 'Kandy',
    to: 'Ella',
    via: ['Nanu Oya', 'Badulla'],
    mode: 'train',
    searchStopIds: { fromId: 'kandy', toId: 'ella' },
  }),
  corridor({
    id: 'train-northern',
    name: 'Northern Line · Anuradhapura – Jaffna',
    from: 'Anuradhapura',
    to: 'Jaffna',
    via: [],
    mode: 'train',
    searchStopIds: { fromId: 'anuradhapura', toId: 'jaffna' },
  }),
]

/**
 * Named corridors. Each entry opens a demonstration journey that the planner
 * can actually calculate. searchNote explains when the listed place name is
 * not itself a timetable stop.
 */

export type RouteDirectoryEntry = {
  id: string
  name: string
  from: string
  to: string
  via: string[]
  mode: 'bus' | 'train'
  searchStopIds: { fromId: string; toId: string }
  searchNote: string | null
}

const corridor = (
  entry: Omit<RouteDirectoryEntry, 'searchNote'> & { searchNote?: string | null },
): RouteDirectoryEntry => ({
  searchNote: null,
  ...entry,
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
    mode: 'train',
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
    via: ['Polonnaruwa'],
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
    name: 'Kandy – Nanu Oya',
    from: 'Kandy',
    to: 'Nanu Oya',
    via: ['Nanu Oya'],
    mode: 'train',
    searchStopIds: { fromId: 'kandy', toId: 'nanu-oya' },
    searchNote:
      'Nuwara Eliya is not a listed stop. This opens the Kandy to Nanu Oya demonstration train.',
  }),
  corridor({
    id: 'bus-kandy-badulla',
    name: 'Kandy – Badulla',
    from: 'Kandy',
    to: 'Badulla',
    via: ['Ella'],
    mode: 'train',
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
    to: 'Polonnaruwa',
    via: [],
    mode: 'bus',
    searchStopIds: { fromId: 'batticaloa', toId: 'polonnaruwa' },
    searchNote:
      'Ampara is not a listed stop. This opens the Batticaloa to Polonnaruwa demonstration bus.',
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
    from: 'Colombo',
    to: 'Batticaloa',
    via: ['Polonnaruwa'],
    mode: 'bus',
    searchStopIds: { fromId: 'colombo-fort', toId: 'batticaloa' },
    searchNote:
      'Akkaraipattu is not a listed stop. This opens the Colombo Fort to Batticaloa demonstration journey.',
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

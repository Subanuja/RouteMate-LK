/**
 * University directory. A listed stop means the demonstration timetable already
 * has a stop in that same city. It does not mean a campus gate, a shuttle, or
 * a surveyed walking connection.
 */

export type UniversityConnection =
  | {
      kind: 'same-city'
      listedStopId: string
      listedStopName: string
    }
  | {
      kind: 'none'
      note: string
    }

export type UniversityRecord = {
  id: string
  name: string
  shortName: string
  province: string
  district: string
  city: string
  campus: string
  address: string | null
  coordinates: null
  connection: UniversityConnection
}

export type UniversityDemo = {
  from: string
  to: string
  fromId: string
  toId: string
  mode: 'bus' | 'train' | 'both'
}

const colomboKandy: UniversityDemo = {
  from: 'Colombo Fort',
  to: 'Kandy',
  fromId: 'colombo-fort',
  toId: 'kandy',
  mode: 'both',
}
const coast: UniversityDemo = {
  from: 'Colombo Fort',
  to: 'Galle',
  fromId: 'colombo-fort',
  toId: 'galle',
  mode: 'train',
}
const hill: UniversityDemo = {
  from: 'Kandy',
  to: 'Ella',
  fromId: 'kandy',
  toId: 'ella',
  mode: 'train',
}
const north: UniversityDemo = {
  from: 'Anuradhapura',
  to: 'Jaffna',
  fromId: 'anuradhapura',
  toId: 'jaffna',
  mode: 'train',
}
const east: UniversityDemo = {
  from: 'Polonnaruwa',
  to: 'Batticaloa',
  fromId: 'polonnaruwa',
  toId: 'batticaloa',
  mode: 'bus',
}

const universityDemos: Record<string, UniversityDemo> = {
  uoc: colomboKandy,
  uom: coast,
  usj: colomboKandy,
  uok: colomboKandy,
  uop: hill,
  uoj: north,
  seusl: east,
  eusl: east,
  rjt: north,
  susl: hill,
  wyb: {
    from: 'Colombo Fort',
    to: 'Kurunegala',
    fromId: 'colombo-fort',
    toId: 'kurunegala',
    mode: 'bus',
  },
  uwu: {
    from: 'Kandy',
    to: 'Badulla',
    fromId: 'kandy',
    toId: 'badulla',
    mode: 'train',
  },
  uov: north,
  ousl: colomboKandy,
  bpu: coast,
}

export function universityDemo(id: string): UniversityDemo {
  return universityDemos[id] ?? colomboKandy
}

export const universities: UniversityRecord[] = [
  {
    id: 'uoc',
    name: 'University of Colombo',
    shortName: 'UoC',
    province: 'Western',
    district: 'Colombo',
    city: 'Colombo',
    campus: 'Main campus',
    address: null,
    coordinates: null,
    connection: { kind: 'same-city', listedStopId: 'colombo-fort', listedStopName: 'Colombo Fort' },
  },
  {
    id: 'uom',
    name: 'University of Moratuwa',
    shortName: 'UoM',
    province: 'Western',
    district: 'Colombo',
    city: 'Moratuwa',
    campus: 'Main campus',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Moratuwa is not in the demonstration timetable.' },
  },
  {
    id: 'usj',
    name: 'University of Sri Jayewardenepura',
    shortName: 'USJ',
    province: 'Western',
    district: 'Colombo',
    city: 'Nugegoda',
    campus: 'Gangodawila',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Nugegoda is not in the demonstration timetable.' },
  },
  {
    id: 'uok',
    name: 'University of Kelaniya',
    shortName: 'UoK',
    province: 'Western',
    district: 'Gampaha',
    city: 'Kelaniya',
    campus: 'Dalugama',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Kelaniya is not in the demonstration timetable.' },
  },
  {
    id: 'uop',
    name: 'University of Peradeniya',
    shortName: 'UoP',
    province: 'Central',
    district: 'Kandy',
    city: 'Peradeniya',
    campus: 'Peradeniya',
    address: null,
    coordinates: null,
    connection: {
      kind: 'none',
      note: 'Peradeniya is not a timetable stop. Kandy is a separate listed stop and is not shown as the campus.',
    },
  },
  {
    id: 'uoj',
    name: 'University of Jaffna',
    shortName: 'UoJ',
    province: 'Northern',
    district: 'Jaffna',
    city: 'Jaffna',
    campus: 'Main campus',
    address: null,
    coordinates: null,
    connection: { kind: 'same-city', listedStopId: 'jaffna', listedStopName: 'Jaffna' },
  },
  {
    id: 'seusl',
    name: 'South Eastern University of Sri Lanka',
    shortName: 'SEUSL',
    province: 'Eastern',
    district: 'Ampara',
    city: 'Oluvil',
    campus: 'Oluvil',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Oluvil is not in the demonstration timetable.' },
  },
  {
    id: 'eusl',
    name: 'Eastern University, Sri Lanka',
    shortName: 'EUSL',
    province: 'Eastern',
    district: 'Batticaloa',
    city: 'Batticaloa',
    campus: 'Vantharumoolai',
    address: null,
    coordinates: null,
    connection: { kind: 'same-city', listedStopId: 'batticaloa', listedStopName: 'Batticaloa' },
  },
  {
    id: 'rjt',
    name: 'Rajarata University of Sri Lanka',
    shortName: 'RUSL',
    province: 'North Central',
    district: 'Anuradhapura',
    city: 'Mihintale',
    campus: 'Mihintale',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Mihintale is not in the demonstration timetable.' },
  },
  {
    id: 'susl',
    name: 'Sabaragamuwa University of Sri Lanka',
    shortName: 'SUSL',
    province: 'Sabaragamuwa',
    district: 'Ratnapura',
    city: 'Belihuloya',
    campus: 'Belihuloya',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Belihuloya is not in the demonstration timetable.' },
  },
  {
    id: 'wyb',
    name: 'Wayamba University of Sri Lanka',
    shortName: 'WUSL',
    province: 'North Western',
    district: 'Kurunegala',
    city: 'Kuliyapitiya',
    campus: 'Kuliyapitiya',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Kuliyapitiya is not in the demonstration timetable.' },
  },
  {
    id: 'uwu',
    name: 'Uva Wellassa University',
    shortName: 'UWU',
    province: 'Uva',
    district: 'Badulla',
    city: 'Badulla',
    campus: 'Badulla',
    address: null,
    coordinates: null,
    connection: { kind: 'same-city', listedStopId: 'badulla', listedStopName: 'Badulla' },
  },
  {
    id: 'uov',
    name: 'University of Vavuniya',
    shortName: 'UoV',
    province: 'Northern',
    district: 'Vavuniya',
    city: 'Vavuniya',
    campus: 'Vavuniya',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Vavuniya is not in the demonstration timetable.' },
  },
  {
    id: 'ousl',
    name: 'The Open University of Sri Lanka',
    shortName: 'OUSL',
    province: 'Western',
    district: 'Colombo',
    city: 'Nawala',
    campus: 'Nawala',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Nawala is not in the demonstration timetable.' },
  },
  {
    id: 'bpu',
    name: 'Buddhist and Pali University of Sri Lanka',
    shortName: 'BPU',
    province: 'Western',
    district: 'Colombo',
    city: 'Homagama',
    campus: 'Homagama',
    address: null,
    coordinates: null,
    connection: { kind: 'none', note: 'Homagama is not in the demonstration timetable.' },
  },
]

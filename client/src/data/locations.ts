export const sriLankanLocations = [
  'Colombo Fort',
  'Kandy',
  'Galle',
  'Matara',
  'Jaffna',
  'Anuradhapura',
  'Polonnaruwa',
  'Batticaloa',
  'Trincomalee',
  'Nuwara Eliya',
  'Ella',
] as const

export type SriLankanLocation = (typeof sriLankanLocations)[number]

/**
 * Turns a passenger's place name into one existing demonstration stop.
 * Gemini is not allowed to invent stop IDs.
 */

import { transportStops } from '../data/transportStops.js'

const aliases = new Map([
  ['colombo', 'colombo-fort'],
  ['fort', 'colombo-fort'],
  ['colombo fort station', 'colombo-fort'],
  ['colombo fort railway station', 'colombo-fort'],
])

export function normalizeLocationName(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[.,]/g, ' ')
    .replace(/\b(railway station|bus station|bus stand|station)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function place(stop) {
  return { id: stop.id, name: stop.name }
}

function notFound(stops) {
  return {
    ok: false,
    message: 'Location not found',
    availableLocations: stops.map((stop) => stop.name),
  }
}

function ambiguous(matches) {
  return {
    ok: false,
    message: 'More than one location matches. Please choose one.',
    matches: matches.map(place),
    availableLocations: matches.map((stop) => stop.name),
  }
}

export function resolveStopName(rawName, stops = transportStops) {
  const original = typeof rawName === 'string' ? rawName.trim() : ''
  if (!original) return notFound(stops)

  const exact = stops.filter((stop) => stop.name.toLowerCase() === original.toLowerCase())
  if (exact.length === 1) return { ok: true, stop: exact[0] }
  if (exact.length > 1) return ambiguous(exact)

  const normalized = normalizeLocationName(original)
  const normalizedMatches = stops.filter(
    (stop) => normalizeLocationName(stop.name) === normalized,
  )
  if (normalizedMatches.length === 1) return { ok: true, stop: normalizedMatches[0] }
  if (normalizedMatches.length > 1) return ambiguous(normalizedMatches)

  const aliasId = aliases.get(normalized)
  if (aliasId) {
    const alias = stops.find((stop) => stop.id === aliasId)
    if (alias) return { ok: true, stop: alias }
  }

  return notFound(stops)
}

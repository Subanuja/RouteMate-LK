/**
 * Small retrieval index for RouteMate AI.
 * It searches the project's own records. It does not call the public web.
 */

import { transportServices } from '../data/transportServices.js'
import { transportStops } from '../data/transportStops.js'
import { routeDirectory } from '../../../client/src/data/routeDirectory.ts'
import { sriLankaLocations } from '../../../client/src/data/sriLankaLocations.ts'
import { universities } from '../../../client/src/data/universities.ts'

const STOPWORDS = new Set([
  'the', 'a', 'an', 'to', 'from', 'how', 'can', 'i', 'my', 'me', 'is', 'are',
  'what', 'where', 'when', 'please', 'do', 'does', 'of', 'in', 'on', 'for',
  'and', 'or', 'with', 'about', 'tell', 'find', 'show', 'help', 'your', 'you',
])

function tokens(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((word) => word.length > 2 && !STOPWORDS.has(word))
}

function buildDocuments() {
  const stopNames = new Map(transportStops.map((stop) => [stop.id, stop.name]))
  const documents = []

  for (const stop of transportStops) {
    documents.push({
      id: `stop:${stop.id}`,
      title: stop.name,
      text: `Demonstration stop ${stop.name} in ${stop.district}. Type ${stop.stopType.replaceAll('_', ' ')}. Coordinates are not stored.`,
    })
  }

  for (const service of transportServices) {
    const times = service.stops
      .map((stop) => {
        const name = stopNames.get(stop.stopId) ?? stop.stopId
        if (stop.departureTime && stop.arrivalTime) {
          return `${name} arrives ${stop.arrivalTime} and departs ${stop.departureTime}`
        }
        if (stop.departureTime) return `${name} departs ${stop.departureTime}`
        return `${name} arrives ${stop.arrivalTime}`
      })
      .join('; ')
    documents.push({
      id: `service:${service.id}`,
      title: service.serviceName,
      text: `${service.transportMode} service ${service.serviceName}. Route ${service.routeName}. ${times}. Demonstration data, not a live timetable.`,
    })
  }

  for (const university of universities) {
    const link =
      university.connection.kind === 'same-city'
        ? `Listed demonstration stop in the same city: ${university.connection.listedStopName}. This is not a campus shuttle.`
        : university.connection.note
    documents.push({
      id: `university:${university.id}`,
      title: university.name,
      text: `${university.name} (${university.shortName}), campus ${university.campus}, ${university.city}, ${university.district}, ${university.province}. Address and coordinates are not stored. ${link}`,
    })
  }

  for (const place of sriLankaLocations) {
    const listed = place.listedStopId
      ? `A demonstration stop is listed for this city (${place.listedStopId}).`
      : 'No demonstration timetable stop is listed.'
    documents.push({
      id: `place:${place.id}`,
      title: place.name,
      text: `${place.name} is a ${place.category} in ${place.district}, ${place.province}. Coordinates are not stored. ${listed}`,
    })
  }

  for (const route of routeDirectory) {
    const via = route.via.length > 0 ? route.via.join(', ') : 'no intermediate names stored'
    documents.push({
      id: `route:${route.id}`,
      title: route.name,
      text: `${route.mode} corridor ${route.name}, from ${route.from} to ${route.to}, via ${via}. Demonstration search stops: ${route.searchStopIds.fromId} to ${route.searchStopIds.toId}. ${route.searchNote ?? 'Times are demonstration data, not an official timetable.'}`,
    })
  }

  return documents.map((document) => ({
    ...document,
    tokens: tokens(`${document.title} ${document.text}`),
  }))
}

let cachedDocuments

function allDocuments() {
  if (!cachedDocuments) cachedDocuments = buildDocuments()
  return cachedDocuments
}

const FOCUS_ALIASES = [
  ['south eastern university of sri lanka', 'seusl'],
  ['south eastern university', 'seusl'],
  ['south eastern', 'seusl'],
  ['seusl', 'seusl'],
  ['oluvil', 'seusl'],
  ['university of peradeniya', 'uop'],
  ['peradeniya university', 'uop'],
  ['university of moratuwa', 'uom'],
  ['moratuwa university', 'uom'],
  ['university of colombo', 'uoc'],
  ['university of jaffna', 'uoj'],
]

export function findUniversityFocus(message) {
  const lower = String(message ?? '').toLowerCase()
  const alias = FOCUS_ALIASES.find(([phrase]) => lower.includes(phrase))
  if (alias) return universities.find((item) => item.id === alias[1]) ?? null
  return (
    universities.find((item) => {
      const shortName = item.shortName.toLowerCase()
      const name = item.name.toLowerCase()
      if (lower.includes(name)) return true
      const pattern = new RegExp(`\\b${shortName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
      return pattern.test(lower)
    }) ?? null
  )
}

export function retrieveKnowledge(message, limit = 6) {
  const query = [...new Set(tokens(message))]
  const focus = findUniversityFocus(message)
  if (focus) {
    query.push(...tokens(`${focus.name} ${focus.shortName} ${focus.city} ${focus.campus}`))
  }
  if (query.length === 0) return []

  const minimum = 1
  return allDocuments()
    .map((document) => ({
      document,
      overlap: query.filter((word) => document.tokens.includes(word)).length,
    }))
    .filter((item) => item.overlap >= minimum)
    .sort(
      (left, right) =>
        right.overlap - left.overlap || left.document.title.localeCompare(right.document.title),
    )
    .slice(0, limit)
    .map((item) => item.document)
}

export function formatRetrievedKnowledge(documents) {
  if (!documents.length) return ''
  return documents.map((document, index) => `${index + 1}. ${document.text}`).join('\n')
}

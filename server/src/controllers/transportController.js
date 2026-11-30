/**
 * HTTP handlers for demonstration transport data.
 * Journey results come from searchJourneys(). This file does not plan routes itself.
 */

import { transportServices } from '../data/transportServices.js'
import { transportStops } from '../data/transportStops.js'
import { canonicalKey, officialDatabase, officialStops, searchOfficialBuses } from '../official/catalog.js'
import {
  DATA_DISCLAIMER,
  searchJourneys,
} from '../services/journeyPlanner.js'

const ALLOWED_STOP_TYPES = new Set(['bus_station', 'railway_station'])
const ALLOWED_MODES = new Set(['bus', 'train', 'both'])

const stopById = new Map(transportStops.map((stop) => [stop.id, stop]))

function queryValue(value) {
  if (Array.isArray(value)) {
    return String(value[0] ?? '').trim()
  }
  if (typeof value === 'string') {
    return value.trim()
  }
  return ''
}

function fail(res, statusCode, message, errors = [message]) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  })
}

function place(stopId) {
  const stop = stopById.get(stopId)
  if (!stop) return null
  return { id: stop.id, name: stop.name }
}

export function getStops(req, res) {
  const search = queryValue(req.query.search).toLowerCase()
  const district = queryValue(req.query.district).toLowerCase()
  const type = queryValue(req.query.type)

  if (type && !ALLOWED_STOP_TYPES.has(type)) {
    return fail(res, 400, 'Stop type must be bus_station or railway_station.')
  }

  const seen = new Set()
  const data = []

  for (const stop of transportStops) {
    if (seen.has(stop.id)) continue
    if (type && stop.stopType !== type) continue
    if (district && stop.district.toLowerCase() !== district) continue
    if (search) {
      const haystack = `${stop.name} ${stop.district} ${stop.id}`.toLowerCase()
      if (!haystack.includes(search)) continue
    }
    seen.add(stop.id)
    data.push(stop)
  }

  if (queryValue(req.query.include) === 'official') {
    for (const stop of officialStops(officialDatabase())) {
      if (seen.has(stop.id)) continue
      if (type && stop.stopType !== type) continue
      if (district && stop.district.toLowerCase() !== district) continue
      if (search) {
        const haystack = `${stop.name} ${stop.district} ${stop.id}`.toLowerCase()
        if (!haystack.includes(search)) continue
      }
      seen.add(stop.id)
      data.push(stop)
    }
  }

  return res.json({
    success: true,
    data,
    message: 'Transport stops retrieved successfully',
  })
}

export function getServices(req, res) {
  const mode = queryValue(req.query.mode) || 'both'
  const stopId = queryValue(req.query.stopId)

  if (!ALLOWED_MODES.has(mode)) {
    return fail(res, 400, 'Mode must be bus, train, or both.')
  }

  if (stopId && !stopById.has(stopId)) {
    return fail(res, 400, `Stop "${stopId}" is not in the demonstration dataset.`)
  }

  const data = transportServices.filter((service) => {
    if (mode !== 'both' && service.transportMode !== mode) return false
    if (stopId && !service.stops.some((item) => item.stopId === stopId)) return false
    return true
  })

  return res.json({
    success: true,
    data,
    message: 'Transport services retrieved successfully',
  })
}

function buildScheduleRecords() {
  const records = []

  for (const service of transportServices) {
    service.stops.forEach((stopTime, index) => {
      const nextStop = service.stops[index + 1]
      records.push({
        id: `${service.id}:${stopTime.stopId}:${index}`,
        serviceId: service.id,
        serviceName: service.serviceName,
        routeName: service.routeName,
        transportMode: service.transportMode,
        stopId: stopTime.stopId,
        stopName: stopById.get(stopTime.stopId)?.name ?? stopTime.stopId,
        arrivalTime: stopTime.arrivalTime ?? null,
        departureTime: stopTime.departureTime ?? null,
        towardStopId: nextStop?.stopId ?? null,
        towardStopName: nextStop
          ? stopById.get(nextStop.stopId)?.name ?? nextStop.stopId
          : 'End of service',
        dataStatus: service.dataStatus ?? DATA_STATUS,
      })
    })
  }

  return records
}

export function getSchedules(req, res) {
  const mode = queryValue(req.query.mode) || 'both'
  const stopId = queryValue(req.query.stopId)
  const search = queryValue(req.query.search).toLowerCase()

  if (!ALLOWED_MODES.has(mode)) {
    return fail(res, 400, 'Mode must be bus, train, or both.')
  }

  if (stopId && !stopById.has(stopId)) {
    return fail(res, 400, `Stop "${stopId}" is not in the demonstration dataset.`)
  }

  const data = buildScheduleRecords().filter((record) => {
    if (mode !== 'both' && record.transportMode !== mode) return false
    if (stopId && record.stopId !== stopId) return false
    if (!search) return true
    const haystack = [
      record.serviceName,
      record.routeName,
      record.stopName,
      record.towardStopName,
      record.stopId,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(search)
  })

  return res.json({
    success: true,
    data,
    message: 'Demonstration schedules retrieved successfully',
  })
}

function namedStop(stopId) {
  const official = officialDatabase()
    .prepare('SELECT name FROM bus_stops WHERE id = ?')
    .get(stopId)
  if (official?.name) return official.name
  return stopById.get(stopId)?.name ?? ''
}

function toOfficialJourney(result) {
  const origin = { id: result.originId, name: result.origin }
  const destination = { id: result.destinationId, name: result.destination }
  return {
    id: result.id,
    origin,
    destination,
    legs: [
      {
        serviceId: result.id,
        serviceName: `Route ${result.routeNumber}`,
        transportMode: 'bus',
        origin,
        destination,
        departureTime: result.departureTime,
        arrivalTime: result.arrivalTime,
        durationMinutes: result.durationMinutes,
        operator: result.operator,
        busType: result.busType,
        intermediateStops: result.intermediateStops,
      },
    ],
    departureTime: result.departureTime,
    arrivalTime: result.arrivalTime,
    totalDurationMinutes: result.durationMinutes,
    transferCount: 0,
    totalTransferWaitMinutes: 0,
    dataStatus: 'OFFICIAL',
    dataDisclaimer:
      'Official published bus record. A time or fare is included only when the source printed it.',
    routeNumber: result.routeNumber,
    operator: result.operator,
    busType: result.busType,
    fareLkr: result.fareLkr,
    fareStatus: result.fareStatus,
    operatingDays: result.operatingDays,
    registrationNumber: result.registrationNumber,
    intermediateStops: result.intermediateStops,
    verificationStatus: result.verificationStatus,
    sourceUrl: result.sourceUrl,
    verifiedOn: result.verifiedOn,
  }
}

export function searchJourneyOptions(req, res) {
  const body =
    req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? { ...req.body } : {}
  const mode = body.transportMode ?? 'both'
  const originName = namedStop(typeof body.originStopId === 'string' ? body.originStopId.trim() : '')
  const destinationName = namedStop(
    typeof body.destinationStopId === 'string' ? body.destinationStopId.trim() : '',
  )

  if (!originName || !destinationName) {
    return fail(res, 400, 'Choose a starting place and a destination from the list.')
  }
  if (canonicalKey(originName) === canonicalKey(destinationName)) {
    return fail(res, 400, 'Starting stop and destination must be different.')
  }

  const departureTime =
    typeof body.departureTime === 'string' && body.departureTime.trim()
      ? body.departureTime.trim()
      : '00:00'
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(departureTime)) {
    return fail(res, 400, 'Departure time must use the HH:mm format, for example 06:30.')
  }
  if (!['bus', 'train', 'both'].includes(mode)) {
    return fail(res, 400, 'Transport type must be bus, train, or both.')
  }

  const busSort = ['earliest', 'shortest', 'fare'].includes(body.busSort) ? body.busSort : 'earliest'
  const busJourneys =
    mode === 'train'
      ? []
      : searchOfficialBuses(officialDatabase(), {
          originName,
          destinationName,
          departureTime,
          sort: busSort,
        }).map(toOfficialJourney)

  let trainJourneys = []
  if (mode !== 'bus' && stopById.has(body.originStopId) && stopById.has(body.destinationStopId)) {
    const demo = searchJourneys({
      ...body,
      transportMode: 'train',
      departureTime,
      maxTransfers: body.maxTransfers ?? 1,
      sortBy: body.sortBy ?? 'FASTEST',
    })
    if (demo.ok) {
      trainJourneys = demo.journeys.filter((journey) =>
        journey.legs.every((leg) => leg.transportMode === 'train'),
      )
    }
  }

  const journeys = [...busJourneys, ...trainJourneys]
  const hasOfficial = busJourneys.length > 0
  const hasDemo = trainJourneys.length > 0
  const message = journeys.length
    ? 'Journey options retrieved successfully'
    : 'No verified bus route was published between these places in the imported official sources.'

  return res.json({
    success: true,
    message,
    data: {
      origin: { id: body.originStopId, name: originName },
      destination: { id: body.destinationStopId, name: destinationName },
      journeys,
      totalResults: journeys.length,
    },
    meta: {
      dataStatus: hasOfficial && hasDemo ? 'MIXED' : hasOfficial ? 'OFFICIAL' : 'DEMO',
      disclaimer: hasOfficial
        ? 'Bus routes and fares come from the National Transport Commission list effective 6 July 2026. A time is shown only when a timetable published it. Train results are demonstration data.'
        : 'No verified bus route was published for this search. Train results, when shown, are demonstration data.',
      engineDisclaimer: DATA_DISCLAIMER,
      busSort,
    },
  })
}

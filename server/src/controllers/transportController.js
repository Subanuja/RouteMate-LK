/**
 * HTTP handlers for demonstration transport data.
 * Journey results come from searchJourneys(). This file does not plan routes itself.
 */

import { transportServices } from '../data/transportServices.js'
import { transportStops } from '../data/transportStops.js'
import {
  DATA_DISCLAIMER,
  DATA_STATUS,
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

export function searchJourneyOptions(req, res) {
  const body =
    req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? { ...req.body } : {}

  if (typeof body.maxTransfers === 'string' && body.maxTransfers.trim() !== '') {
    body.maxTransfers = Number(body.maxTransfers)
  }

  const result = searchJourneys(body)

  if (!result.ok) {
    return fail(
      res,
      400,
      result.message || 'Invalid journey search request',
      result.errors ?? ['Invalid journey search request'],
    )
  }

  const journeys = result.journeys
  const message =
    result.errorType === 'NO_ROUTE'
      ? result.message
      : 'Journey options retrieved successfully'

  return res.json({
    success: true,
    message,
    data: {
      origin: journeys[0]?.origin ?? place(body.originStopId),
      destination: journeys[0]?.destination ?? place(body.destinationStopId),
      journeys,
      totalResults: journeys.length,
    },
    meta: {
      dataStatus: DATA_STATUS,
      disclaimer: 'Demonstration schedules only. Not live or officially verified.',
      engineDisclaimer: DATA_DISCLAIMER,
    },
  })
}

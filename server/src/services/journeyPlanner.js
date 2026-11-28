/**
 * Journey-planning engine for RouteMate LK.
 *
 * This module is independent of Express. Phase 05 can import searchJourneys()
 * and expose it through an API route. It does not talk to the React frontend.
 *
 * Demo data only: results are calculated from the demonstration dataset,
 * not from live timetables.
 */

import { transportStops } from '../data/transportStops.js'
import { transportServices } from '../data/transportServices.js'
import { assertValidTransportData } from '../validators/transportDataValidator.js'
import {
  calculateDurationMinutes,
  compareTimes,
  parseTimeToMinutes,
} from '../utils/timeUtils.js'

assertValidTransportData()

export const MIN_TRANSFER_WAIT_MINUTES = 15
export const MAX_JOURNEY_RESULTS = 10
export const DATA_STATUS = 'DEMO'
export const DATA_DISCLAIMER =
  'Demonstration data – not live or officially verified'
export const SORT_FASTEST = 'FASTEST'
export const SORT_FEWEST_TRANSFERS = 'FEWEST_TRANSFERS'

const ALLOWED_MODES = new Set(['bus', 'train', 'both'])
const ALLOWED_SORT = new Set([SORT_FASTEST, SORT_FEWEST_TRANSFERS])

const stopById = new Map(transportStops.map((stop) => [stop.id, stop]))

function place(stopId) {
  const stop = stopById.get(stopId)
  return {
    id: stop.id,
    name: stop.name,
  }
}

function serviceMatchesMode(service, transportMode) {
  if (transportMode === 'both') {
    return true
  }
  return service.transportMode === transportMode
}

function findStopIndex(service, stopId) {
  return service.stops.findIndex((item) => item.stopId === stopId)
}

function buildLeg(service, fromIndex, toIndex) {
  const fromStop = service.stops[fromIndex]
  const toStop = service.stops[toIndex]
  const durationMinutes = calculateDurationMinutes(
    fromStop.departureTime,
    toStop.arrivalTime,
  )

  if (durationMinutes == null) {
    return null
  }

  return {
    serviceId: service.id,
    serviceName: service.serviceName,
    transportMode: service.transportMode,
    origin: place(fromStop.stopId),
    destination: place(toStop.stopId),
    departureTime: fromStop.departureTime,
    arrivalTime: toStop.arrivalTime,
    durationMinutes,
  }
}

function buildJourney(originStopId, destinationStopId, legs) {
  if (!Array.isArray(legs) || legs.length === 0 || legs.some((leg) => !leg)) {
    return null
  }

  const firstLeg = legs[0]
  const lastLeg = legs[legs.length - 1]
  const totalDurationMinutes = calculateDurationMinutes(
    firstLeg.departureTime,
    lastLeg.arrivalTime,
  )

  if (totalDurationMinutes == null) {
    return null
  }

  let totalTransferWaitMinutes = 0
  for (let index = 1; index < legs.length; index += 1) {
    const waitMinutes = calculateDurationMinutes(
      legs[index - 1].arrivalTime,
      legs[index].departureTime,
    )

    if (waitMinutes == null || waitMinutes < MIN_TRANSFER_WAIT_MINUTES) {
      return null
    }

    totalTransferWaitMinutes += waitMinutes
  }

  const transferCount = legs.length - 1
  const id = [
    transferCount === 0 ? 'direct' : 'transfer',
    ...legs.map((leg) => `${leg.serviceId}-${leg.departureTime}`),
    originStopId,
    destinationStopId,
  ].join('_')

  return {
    id,
    origin: place(originStopId),
    destination: place(destinationStopId),
    legs,
    departureTime: firstLeg.departureTime,
    arrivalTime: lastLeg.arrivalTime,
    totalDurationMinutes,
    transferCount,
    totalTransferWaitMinutes,
    dataStatus: DATA_STATUS,
    dataDisclaimer: DATA_DISCLAIMER,
  }
}

function departsOnOrAfter(stopTime, requestedTime) {
  const comparison = compareTimes(stopTime.departureTime, requestedTime)
  return comparison != null && comparison >= 0
}

export function findDirectJourneys({
  originStopId,
  destinationStopId,
  departureTime,
  transportMode,
}) {
  const results = []

  for (const service of transportServices) {
    if (!serviceMatchesMode(service, transportMode)) {
      continue
    }

    const fromIndex = findStopIndex(service, originStopId)
    const toIndex = findStopIndex(service, destinationStopId)
    if (fromIndex < 0 || toIndex <= fromIndex) {
      continue
    }

    if (!departsOnOrAfter(service.stops[fromIndex], departureTime)) {
      continue
    }

    const journey = buildJourney(originStopId, destinationStopId, [
      buildLeg(service, fromIndex, toIndex),
    ])
    if (journey) {
      results.push(journey)
    }
  }

  return results
}

export function findOneTransferJourneys({
  originStopId,
  destinationStopId,
  departureTime,
  transportMode,
}) {
  const results = []

  for (const firstService of transportServices) {
    if (!serviceMatchesMode(firstService, transportMode)) {
      continue
    }

    const originIndex = findStopIndex(firstService, originStopId)
    if (originIndex < 0) {
      continue
    }

    if (!departsOnOrAfter(firstService.stops[originIndex], departureTime)) {
      continue
    }

    for (
      let transferIndex = originIndex + 1;
      transferIndex < firstService.stops.length;
      transferIndex += 1
    ) {
      const transferStopId = firstService.stops[transferIndex].stopId
      if (transferStopId === originStopId || transferStopId === destinationStopId) {
        continue
      }

      const firstArrival = firstService.stops[transferIndex].arrivalTime
      if (!firstArrival) {
        continue
      }

      const firstLeg = buildLeg(firstService, originIndex, transferIndex)
      if (!firstLeg) {
        continue
      }

      for (const secondService of transportServices) {
        if (secondService.id === firstService.id) {
          continue
        }

        if (!serviceMatchesMode(secondService, transportMode)) {
          continue
        }

        const secondTransferIndex = findStopIndex(secondService, transferStopId)
        if (secondTransferIndex < 0) {
          continue
        }

        const destIndex = findStopIndex(secondService, destinationStopId)
        if (destIndex <= secondTransferIndex) {
          continue
        }

        const secondDeparture = secondService.stops[secondTransferIndex].departureTime
        if (!secondDeparture) {
          continue
        }

        const waitMinutes = calculateDurationMinutes(firstArrival, secondDeparture)
        if (waitMinutes == null || waitMinutes < MIN_TRANSFER_WAIT_MINUTES) {
          continue
        }

        const journey = buildJourney(originStopId, destinationStopId, [
          firstLeg,
          buildLeg(secondService, secondTransferIndex, destIndex),
        ])
        if (journey) {
          results.push(journey)
        }
      }
    }
  }

  return results
}

export function rankJourneys(journeys, sortBy = SORT_FASTEST) {
  const unique = []
  const seen = new Set()

  for (const journey of journeys) {
    if (!journey || journey.totalDurationMinutes == null) {
      continue
    }

    const key = journey.legs
      .map((leg) => `${leg.serviceId}@${leg.departureTime}-${leg.arrivalTime}`)
      .join('|')

    if (seen.has(key)) {
      continue
    }

    seen.add(key)
    unique.push(journey)
  }

  unique.sort((first, second) => {
    if (sortBy === SORT_FEWEST_TRANSFERS && first.transferCount !== second.transferCount) {
      return first.transferCount - second.transferCount
    }

    if (first.totalDurationMinutes !== second.totalDurationMinutes) {
      return first.totalDurationMinutes - second.totalDurationMinutes
    }

    return compareTimes(first.departureTime, second.departureTime) ?? 0
  })

  return unique.slice(0, MAX_JOURNEY_RESULTS)
}

export function validateSearchRequest(searchRequest) {
  if (searchRequest == null || typeof searchRequest !== 'object' || Array.isArray(searchRequest)) {
    return {
      ok: false,
      message: 'Search details are missing.',
      errors: ['Search details are missing.'],
    }
  }

  const originStopId =
    typeof searchRequest.originStopId === 'string' ? searchRequest.originStopId.trim() : ''
  const destinationStopId =
    typeof searchRequest.destinationStopId === 'string'
      ? searchRequest.destinationStopId.trim()
      : ''
  let departureTime =
    typeof searchRequest.departureTime === 'string' ? searchRequest.departureTime.trim() : ''
  const transportMode = searchRequest.transportMode ?? 'both'
  const maxTransfers = searchRequest.maxTransfers ?? 1
  const sortBy = searchRequest.sortBy ?? SORT_FASTEST
  const errors = []

  if (!originStopId) {
    errors.push('A starting stop is required.')
  } else if (!stopById.has(originStopId)) {
    errors.push(`Starting stop "${originStopId}" is not in the demonstration dataset.`)
  }

  if (!destinationStopId) {
    errors.push('A destination stop is required.')
  } else if (!stopById.has(destinationStopId)) {
    errors.push(
      `Destination stop "${destinationStopId}" is not in the demonstration dataset.`,
    )
  }

  if (originStopId && destinationStopId && originStopId === destinationStopId) {
    errors.push('Starting stop and destination must be different.')
  }

  if (!departureTime) {
    // An empty time means the passenger wants every demonstration departure that day.
    departureTime = '00:00'
  } else if (parseTimeToMinutes(departureTime) == null) {
    errors.push('Departure time must use the HH:mm format, for example 06:30.')
  }

  if (!ALLOWED_MODES.has(transportMode)) {
    errors.push('Transport type must be bus, train, or both.')
  }

  if (!Number.isInteger(maxTransfers) || maxTransfers < 0 || maxTransfers > 1) {
    errors.push('This version supports 0 or 1 transfers only.')
  }

  if (!ALLOWED_SORT.has(sortBy)) {
    errors.push('Sort order must be FASTEST or FEWEST_TRANSFERS.')
  }

  if (errors.length > 0) {
    return {
      ok: false,
      message: errors[0],
      errors,
    }
  }

  return {
    ok: true,
    value: {
      originStopId,
      destinationStopId,
      departureTime,
      transportMode,
      maxTransfers,
      sortBy,
    },
  }
}

export function searchJourneys(searchRequest = {}) {
  const validation = validateSearchRequest(searchRequest)
  if (!validation.ok) {
    return {
      ok: false,
      errorType: 'INVALID_SEARCH',
      message: validation.message,
      errors: validation.errors,
      journeys: [],
    }
  }

  const query = validation.value
  const journeys = findDirectJourneys(query)

  if (query.maxTransfers >= 1) {
    journeys.push(...findOneTransferJourneys(query))
  }

  const ranked = rankJourneys(journeys, query.sortBy)

  if (ranked.length === 0) {
    return {
      ok: true,
      errorType: 'NO_ROUTE',
      message:
        'No demonstration journey was found between these stops for the selected time and transport type.',
      journeys: [],
    }
  }

  return {
    ok: true,
    errorType: null,
    message: null,
    journeys: ranked,
  }
}

/**
 * Runs the registered Gemini tool against the Phase 04 journey engine.
 * This file does not call the public HTTP API.
 */

import { DATA_DISCLAIMER, DATA_STATUS, searchJourneys } from './journeyPlanner.js'
import { resolveStopName } from './stopResolver.js'
import { transportStops } from '../data/transportStops.js'

function locationFailure(field, result) {
  return {
    success: false,
    field,
    message: result.message,
    matches: result.matches ?? [],
    availableLocations: result.availableLocations ?? [],
  }
}

const MODES = new Set(['bus', 'train', 'both'])
const SORTS = new Set(['FASTEST', 'FEWEST_TRANSFERS'])

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function executeSearchTransportJourneys(rawArguments = {}) {
  const args =
    rawArguments && typeof rawArguments === 'object' && !Array.isArray(rawArguments)
      ? rawArguments
      : {}

  const originName = cleanString(args.originName)
  const destinationName = cleanString(args.destinationName)
  const transportMode = cleanString(args.transportMode) || 'both'
  const sortBy = cleanString(args.sortBy) || 'FASTEST'
  const suppliedTime = cleanString(args.departureTime)
  const departureTime = suppliedTime || '00:00'
  const maxTransfers =
    args.maxTransfers == null || args.maxTransfers === '' ? 1 : Number(args.maxTransfers)

  if (!originName || !destinationName) {
    return {
      journeys: [],
      toolPayload: {
        success: false,
        message: 'Both a starting location and a destination are required.',
        availableLocations: transportStops.map((stop) => stop.name),
      },
    }
  }

  if (!MODES.has(transportMode) || !SORTS.has(sortBy) || !Number.isInteger(maxTransfers)) {
    return {
      journeys: [],
      toolPayload: {
        success: false,
        message:
          'Transport mode must be bus, train, or both. Transfers must be 0 or 1. Sort must be FASTEST or FEWEST_TRANSFERS.',
      },
    }
  }

  const origin = resolveStopName(originName)
  if (!origin.ok) {
    return {
      journeys: [],
      toolPayload: locationFailure('originName', origin),
    }
  }

  const destination = resolveStopName(destinationName)
  if (!destination.ok) {
    return {
      journeys: [],
      toolPayload: locationFailure('destinationName', destination),
    }
  }

  const result = searchJourneys({
    originStopId: origin.stop.id,
    destinationStopId: destination.stop.id,
    departureTime,
    transportMode,
    maxTransfers,
    sortBy,
  })

  return {
    journeys: result.journeys,
    toolPayload: {
      success: result.ok,
      message: result.message,
      errorType: result.errorType,
      origin: { id: origin.stop.id, name: origin.stop.name },
      destination: { id: destination.stop.id, name: destination.stop.name },
      transportMode,
      departureTimeUsed: departureTime,
      departureTimeNote: suppliedTime
        ? null
        : 'No departure time was provided, so 00:00 was used to compare all sample departures. This is not a live recommendation.',
      journeys: result.journeys,
      dataStatus: DATA_STATUS,
      disclaimer: 'Demonstration schedules only. Not live or officially verified.',
      engineDisclaimer: DATA_DISCLAIMER,
    },
  }
}

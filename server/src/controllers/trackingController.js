/**
 * Live bus positions.
 * A report is saved only for an authorized provider, and only a fresh GPS time is returned.
 * Demonstration timetables are never turned into live buses.
 */

import { timingSafeEqual } from 'node:crypto'
import { publishLivePosition } from '../realtime/trackingHub.js'
import {
  getTrackingStore,
  isTrackingDatabaseConnected,
  isTrackingProviderConfigured,
} from '../services/trackingDatabase.js'
import { LIVE_POSITION_MAX_AGE_MS, validateLivePosition } from '../services/trackingValidation.js'

export const LIVE_TRACKING_UNAVAILABLE = 'Live Tracking Currently Unavailable'

function unavailable(reason) {
  return {
    success: true,
    message: LIVE_TRACKING_UNAVAILABLE,
    data: {
      liveTrackingAvailable: false,
      reason,
      buses: [],
      freshnessSeconds: LIVE_POSITION_MAX_AGE_MS / 1000,
    },
  }
}

function keysMatch(provided, expected) {
  const left = Buffer.from(provided)
  const right = Buffer.from(expected)
  if (left.length === 0 || left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

function providedKey(req) {
  const header = req.get('authorization') ?? ''
  const bearer = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : ''
  return bearer || (req.get('x-tracking-key') ?? '').trim()
}

function publicBus(position) {
  return {
    vehicleId: position.vehicleId,
    routeNumber: position.routeNumber,
    latitude: position.latitude,
    longitude: position.longitude,
    heading: position.heading,
    direction: position.direction,
    speedKmh: position.speedKmh,
    status: position.status,
    recordedAt: position.recordedAt,
    providerId: position.providerId,
    dataKind: 'LIVE_GPS',
    eta: position.eta,
    departure: position.departure,
    routePath: position.routePath,
  }
}

export function createTrackingHandlers({
  getStore = getTrackingStore,
  databaseConnected = isTrackingDatabaseConnected,
  providerConfigured = isTrackingProviderConfigured,
  now = () => new Date(),
  broadcast = publishLivePosition,
  expectedKey = () => process.env.TRACKING_INGEST_KEY?.trim() ?? '',
} = {}) {
  async function readFresh(routeNumber) {
    const store = getStore()
    if (!databaseConnected() || !store) return { reason: 'NO_DATABASE', buses: [] }
    if (!providerConfigured()) return { reason: 'NO_PROVIDER', buses: [] }

    const current = now()
    const cutoff = new Date(current.getTime() - LIVE_POSITION_MAX_AGE_MS)
    const fresh = await store.findFresh({ routeNumber, cutoff })
    const buses = fresh
      .filter((position) => position.dataKind === 'LIVE_GPS')
      .map(publicBus)
      .sort((left, right) => right.recordedAt.localeCompare(left.recordedAt))

    if (buses.length > 0) return { reason: 'LIVE', buses }
    const latest = await store.findLatest({ routeNumber })
    if (latest) return { reason: 'STALE', buses: [] }
    return { reason: 'NO_POSITIONS', buses: [] }
  }

  return {
    async getStatus(_req, res) {
      const result = await readFresh('')
      if (result.reason !== 'LIVE') return res.json(unavailable(result.reason))
      return res.json({
        success: true,
        message: 'Live positions retrieved',
        data: {
          liveTrackingAvailable: true,
          reason: 'LIVE',
          buses: result.buses,
          freshnessSeconds: LIVE_POSITION_MAX_AGE_MS / 1000,
        },
      })
    },

    async getBuses(req, res) {
      const routeNumber = typeof req.query.routeNumber === 'string' ? req.query.routeNumber.trim() : ''
      if (!routeNumber || routeNumber.length > 20) {
        return res.status(400).json({
          success: false,
          message: 'Enter a route number.',
          errors: ['Enter a route number.'],
        })
      }

      const result = await readFresh(routeNumber)
      if (result.reason !== 'LIVE') return res.json(unavailable(result.reason))
      return res.json({
        success: true,
        message: 'Live positions retrieved',
        data: {
          liveTrackingAvailable: true,
          reason: 'LIVE',
          buses: result.buses,
          freshnessSeconds: LIVE_POSITION_MAX_AGE_MS / 1000,
        },
      })
    },

    async postPosition(req, res) {
      if (!databaseConnected() || !getStore()) {
        return res.status(503).json({
          success: false,
          message: LIVE_TRACKING_UNAVAILABLE,
          errors: ['The tracking database is not connected.'],
        })
      }
      const configuredKey = expectedKey()
      if (!providerConfigured() || !configuredKey) {
        return res.status(503).json({
          success: false,
          message: LIVE_TRACKING_UNAVAILABLE,
          errors: ['No authorized tracking provider is configured.'],
        })
      }
      if (!keysMatch(providedKey(req), configuredKey)) {
        return res.status(401).json({
          success: false,
          message: 'This GPS report was not accepted.',
          errors: ['A valid provider key is required.'],
        })
      }

      const validation = validateLivePosition(req.body, now())
      if (!validation.ok) {
        return res.status(400).json({
          success: false,
          message: validation.errors[0],
          errors: validation.errors,
        })
      }

      const saved = await getStore().upsert(validation.value)
      const bus = publicBus(saved)
      broadcast(bus)
      return res.status(201).json({
        success: true,
        message: 'Live GPS position stored',
        data: bus,
      })
    },
  }
}

const handlers = createTrackingHandlers()

export const getTrackingStatus = handlers.getStatus
export const getLiveBuses = handlers.getBuses
export const postLivePosition = handlers.postPosition

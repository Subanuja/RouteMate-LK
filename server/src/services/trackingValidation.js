/**
 * Checks a GPS report from an authorized device or transport provider.
 * Coordinates outside Sri Lanka are rejected so a bad report is not plotted.
 */

const FRESH_MS = 90_000
const FUTURE_MS = 15_000

const SRI_LANKA = {
  minLatitude: 5.9,
  maxLatitude: 9.9,
  minLongitude: 79.5,
  maxLongitude: 81.95,
}

function text(value, max) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > max) return ''
  return trimmed
}

function number(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return value
}

function optionalNumber(value) {
  if (value == null || value === '') return null
  return number(value)
}

function headingLabel(degrees) {
  if (degrees == null) return null
  const points = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  const normalized = ((degrees % 360) + 360) % 360
  return points[Math.round(normalized / 45) % 8]
}

function motion(speedKmh) {
  if (speedKmh == null) return 'DATA_UNAVAILABLE'
  return speedKmh >= 3 ? 'MOVING' : 'STOPPED'
}

function routePath(value, errors) {
  if (value == null) return null
  if (!Array.isArray(value) || value.length < 2 || value.length > 60) {
    errors.push('Route line must be 2 to 60 GPS points.')
    return null
  }

  const points = []
  for (const point of value) {
    const latitude = number(point?.latitude)
    const longitude = number(point?.longitude)
    if (
      latitude == null ||
      longitude == null ||
      latitude < SRI_LANKA.minLatitude ||
      latitude > SRI_LANKA.maxLatitude ||
      longitude < SRI_LANKA.minLongitude ||
      longitude > SRI_LANKA.maxLongitude
    ) {
      errors.push('Every route point must be a GPS coordinate inside Sri Lanka.')
      return null
    }
    points.push({ latitude, longitude })
  }
  return points
}

export function validateLivePosition(body, now = new Date()) {
  const errors = []
  const source = body && typeof body === 'object' ? body : {}
  const vehicleId = text(source.vehicleId, 40)
  const routeNumber = text(source.routeNumber, 20)
  const providerId = text(source.providerId, 60)
  const latitude = number(source.latitude)
  const longitude = number(source.longitude)
  const heading = optionalNumber(source.heading)
  const speedKmh = optionalNumber(source.speedKmh)

  if (!vehicleId) errors.push('Vehicle id is required.')
  if (!routeNumber) errors.push('Route number is required.')
  if (!providerId) errors.push('Provider id is required.')
  if (latitude == null || longitude == null) {
    errors.push('Latitude and longitude are required.')
  } else if (
    latitude < SRI_LANKA.minLatitude ||
    latitude > SRI_LANKA.maxLatitude ||
    longitude < SRI_LANKA.minLongitude ||
    longitude > SRI_LANKA.maxLongitude
  ) {
    errors.push('GPS coordinates must be inside Sri Lanka.')
  }
  if (source.heading != null && source.heading !== '' && (heading == null || heading < 0 || heading >= 360)) {
    errors.push('Heading must be a direction from 0 up to 360 degrees.')
  }
  if (source.speedKmh != null && source.speedKmh !== '' && (speedKmh == null || speedKmh < 0 || speedKmh > 160)) {
    errors.push('Speed must be from 0 to 160 kilometres per hour.')
  }

  const recordedAt = typeof source.recordedAt === 'string' ? Date.parse(source.recordedAt) : Number.NaN
  if (!Number.isFinite(recordedAt)) {
    errors.push('recordedAt must be the GPS time in ISO format.')
  } else if (recordedAt > now.getTime() + FUTURE_MS) {
    errors.push('GPS time cannot be in the future.')
  } else if (now.getTime() - recordedAt > FRESH_MS) {
    errors.push('GPS time is too old to store as a live position.')
  }

  let eta = null
  if (source.eta != null) {
    const stopName = text(source.eta.stopName, 80)
    const minutes = number(source.eta.minutes)
    if (!stopName || minutes == null || minutes < 0 || minutes > 600) {
      errors.push('Estimated arrival needs a stop name and minutes from 0 to 600.')
    } else {
      eta = { stopName, minutes, kind: 'PROVIDER_ESTIMATE' }
    }
  }

  let departure = null
  if (source.departure != null) {
    const stopName = text(source.departure.stopName, 80)
    const departedAt = text(source.departure.departedAt, 40)
    if (!stopName || !Number.isFinite(Date.parse(departedAt))) {
      errors.push('Departure needs a stop name and an ISO time from the provider.')
    } else {
      departure = { stopName, departedAt, kind: 'PROVIDER_REPORTED' }
    }
  }

  const path = routePath(source.routePath, errors)
  if (errors.length > 0) return { ok: false, errors }

  return {
    ok: true,
    value: {
      vehicleId,
      routeNumber,
      providerId,
      latitude,
      longitude,
      heading,
      direction: headingLabel(heading),
      speedKmh,
      status: motion(speedKmh),
      recordedAt: new Date(recordedAt).toISOString(),
      dataKind: 'LIVE_GPS',
      eta,
      departure,
      routePath: path,
    },
  }
}

export const LIVE_POSITION_MAX_AGE_MS = FRESH_MS

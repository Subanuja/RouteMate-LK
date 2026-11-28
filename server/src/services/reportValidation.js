/**
 * Checks a passenger report before it is saved.
 * The server chooses the status. Passengers cannot mark a report as verified.
 */

import { transportServices } from '../data/transportServices.js'
import { transportStops } from '../data/transportStops.js'

export const REPORT_TYPES = [
  'DELAY',
  'CANCELLATION',
  'OVERCROWDING',
  'ROUTE_CHANGE',
  'OTHER',
]

const MODES = new Set(['bus', 'train'])
const TYPES = new Set(REPORT_TYPES)
const MAX_DESCRIPTION = 240

function optionalId(value) {
  if (value == null || value === '') return ''
  return typeof value === 'string' ? value.trim() : null
}

export function validateReportSubmission(
  body,
  stops = transportStops,
  services = transportServices,
) {
  if (body == null || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, errors: ['The report request is missing.'] }
  }

  const errors = []

  if ('status' in body || 'source' in body) {
    errors.push('Report status is assigned by the server. Passengers cannot set it.')
  }

  if (!MODES.has(body.transportMode)) {
    errors.push('Transport mode must be bus or train.')
  }

  if (!TYPES.has(body.reportType)) {
    errors.push(
      'Report type must be DELAY, CANCELLATION, OVERCROWDING, ROUTE_CHANGE, or OTHER.',
    )
  }

  const serviceId = optionalId(body.serviceId)
  const stopId = optionalId(body.stopId)
  if (serviceId == null) errors.push('Service id must be text.')
  if (stopId == null) errors.push('Stop id must be text.')

  if (typeof body.description !== 'undefined' && typeof body.description !== 'string') {
    errors.push('Description must be text.')
  }

  const description =
    typeof body.description === 'string' ? body.description.trim() : ''
  if (description.length > MAX_DESCRIPTION) {
    errors.push('Description must be 240 characters or fewer.')
  }

  const service = serviceId ? services.find((item) => item.id === serviceId) : null
  const stop = stopId ? stops.find((item) => item.id === stopId) : null

  if (serviceId && !service) errors.push('That service is not in the current dataset.')
  if (stopId && !stop) errors.push('That stop is not in the current dataset.')
  if (service && body.transportMode && service.transportMode !== body.transportMode) {
    errors.push('That service does not match the selected transport mode.')
  }
  if (!serviceId && !stopId) {
    errors.push('Choose a service or a stop, or both.')
  }

  if (errors.length > 0) return { ok: false, errors }

  return {
    ok: true,
    value: {
      transportMode: body.transportMode,
      reportType: body.reportType,
      serviceId: serviceId || null,
      stopId: stopId || null,
      description,
    },
  }
}

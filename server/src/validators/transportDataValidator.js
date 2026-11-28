/**
 * Checks demonstration stop and service records before the planner uses them.
 * Invalid data should fail clearly during development and tests.
 */

import { transportServices } from '../data/transportServices.js'
import { transportStops } from '../data/transportStops.js'
import { parseTimeToMinutes } from '../utils/timeUtils.js'

const ALLOWED_STOP_TYPES = new Set(['bus_station', 'railway_station'])
const ALLOWED_MODES = new Set(['bus', 'train'])
const DATA_STATUS = 'DEMO'

function isBlank(value) {
  return typeof value !== 'string' || value.trim() === ''
}

function addError(errors, message) {
  errors.push(message)
}

function validateStopTime(errors, serviceId, positionLabel, timeValue, fieldName) {
  if (timeValue == null) {
    return
  }

  if (parseTimeToMinutes(timeValue) == null) {
    addError(
      errors,
      `Service "${serviceId}" ${positionLabel} has an invalid ${fieldName} "${timeValue}". Use HH:mm.`,
    )
  }
}

function validateStops(stops, errors) {
  const seenIds = new Set()

  stops.forEach((stop, index) => {
    const label = `Stop ${index + 1}`

    if (!stop || typeof stop !== 'object') {
      addError(errors, `${label} is not a valid stop record.`)
      return
    }

    if (isBlank(stop.id)) {
      addError(errors, `${label} is missing an id.`)
    } else if (seenIds.has(stop.id)) {
      addError(errors, `Duplicate stop id "${stop.id}".`)
    } else {
      seenIds.add(stop.id)
    }

    if (isBlank(stop.name)) {
      addError(errors, `Stop "${stop.id || index + 1}" is missing a name.`)
    }

    if (isBlank(stop.district)) {
      addError(errors, `Stop "${stop.id || stop.name || index + 1}" is missing a district.`)
    }

    if (!ALLOWED_STOP_TYPES.has(stop.stopType)) {
      addError(
        errors,
        `Stop "${stop.id || stop.name || index + 1}" has unsupported stopType "${stop.stopType}".`,
      )
    }

    if (stop.dataStatus !== DATA_STATUS) {
      addError(
        errors,
        `Stop "${stop.id || stop.name || index + 1}" must use dataStatus "${DATA_STATUS}".`,
      )
    }
  })
}

function validateService(service, stopIds, errors) {
  if (!service || typeof service !== 'object') {
    addError(errors, 'A service record is missing.')
    return
  }

  const serviceId = service.id || '(missing id)'

  if (isBlank(service.id)) {
    addError(errors, 'A service is missing an id.')
  }

  if (isBlank(service.serviceName)) {
    addError(errors, `Service "${serviceId}" is missing a serviceName.`)
  }

  if (isBlank(service.routeName)) {
    addError(errors, `Service "${serviceId}" is missing a routeName.`)
  }

  if (!ALLOWED_MODES.has(service.transportMode)) {
    addError(
      errors,
      `Service "${serviceId}" has unsupported transportMode "${service.transportMode}".`,
    )
  }

  if (service.dataStatus !== DATA_STATUS) {
    addError(errors, `Service "${serviceId}" must use dataStatus "${DATA_STATUS}".`)
  }

  if (!Array.isArray(service.stops) || service.stops.length < 2) {
    addError(errors, `Service "${serviceId}" must contain at least two stops.`)
    return
  }

  service.stops.forEach((stopTime, index) => {
    const positionLabel = `stop ${index + 1}`
    const isFirst = index === 0
    const isLast = index === service.stops.length - 1

    if (!stopTime || typeof stopTime !== 'object') {
      addError(errors, `Service "${serviceId}" ${positionLabel} is not a valid stop-time record.`)
      return
    }

    if (isBlank(stopTime.stopId)) {
      addError(errors, `Service "${serviceId}" ${positionLabel} is missing a stopId.`)
    } else if (!stopIds.has(stopTime.stopId)) {
      addError(
        errors,
        `Service "${serviceId}" ${positionLabel} references unknown stop "${stopTime.stopId}".`,
      )
    }

    if (isFirst && stopTime.departureTime == null) {
      addError(
        errors,
        `Service "${serviceId}" first stop is missing a departureTime.`,
      )
    }

    if (isLast && stopTime.arrivalTime == null) {
      addError(
        errors,
        `Service "${serviceId}" last stop is missing an arrivalTime.`,
      )
    }

    if (!isFirst && !isLast) {
      if (stopTime.arrivalTime == null || stopTime.departureTime == null) {
        addError(
          errors,
          `Service "${serviceId}" intermediate ${positionLabel} must include both arrivalTime and departureTime.`,
        )
      }
    }

    validateStopTime(errors, serviceId, positionLabel, stopTime.departureTime, 'departureTime')
    validateStopTime(errors, serviceId, positionLabel, stopTime.arrivalTime, 'arrivalTime')

    const arrival = parseTimeToMinutes(stopTime.arrivalTime)
    const departure = parseTimeToMinutes(stopTime.departureTime)
    if (arrival != null && departure != null && departure < arrival) {
      addError(
        errors,
        `Service "${serviceId}" ${positionLabel} departs before it arrives.`,
      )
    }
  })

  for (let index = 1; index < service.stops.length; index += 1) {
    const previous = service.stops[index - 1]
    const current = service.stops[index]
    const previousMinutes =
      parseTimeToMinutes(previous.departureTime) ?? parseTimeToMinutes(previous.arrivalTime)
    const currentMinutes =
      parseTimeToMinutes(current.arrivalTime) ?? parseTimeToMinutes(current.departureTime)

    if (previousMinutes == null || currentMinutes == null) {
      continue
    }

    if (currentMinutes <= previousMinutes) {
      addError(
        errors,
        `Service "${serviceId}" stop ${index + 1} is not later than the previous stop.`,
      )
    }
  }
}

export function validateTransportData(
  stops = transportStops,
  services = transportServices,
) {
  const errors = []

  if (!Array.isArray(stops) || stops.length === 0) {
    addError(errors, 'The stop dataset is empty.')
  } else {
    validateStops(stops, errors)
  }

  const stopIds = new Set(
    Array.isArray(stops) ? stops.map((stop) => stop?.id).filter(Boolean) : [],
  )
  const seenServiceIds = new Set()

  if (!Array.isArray(services) || services.length === 0) {
    addError(errors, 'The service dataset is empty.')
  } else {
    services.forEach((service) => {
      if (service?.id) {
        if (seenServiceIds.has(service.id)) {
          addError(errors, `Duplicate service id "${service.id}".`)
        } else {
          seenServiceIds.add(service.id)
        }
      }

      validateService(service, stopIds, errors)
    })
  }

  return {
    ok: errors.length === 0,
    errors,
    stopCount: Array.isArray(stops) ? stops.length : 0,
    serviceCount: Array.isArray(services) ? services.length : 0,
  }
}

export function assertValidTransportData(
  stops = transportStops,
  services = transportServices,
) {
  const result = validateTransportData(stops, services)
  if (!result.ok) {
    const details = result.errors.map((error) => `- ${error}`).join('\n')
    throw new Error(`Demonstration transport data failed validation:\n${details}`)
  }
  return result
}

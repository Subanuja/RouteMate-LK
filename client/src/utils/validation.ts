import type { JourneySearchErrors, JourneySearchValues } from '../types'
import { todayIsoDate } from './dates'

export function validateJourneySearch(
  values: JourneySearchValues,
): JourneySearchErrors {
  const errors: JourneySearchErrors = {}
  const from = values.from.trim()
  const to = values.to.trim()

  if (!values.fromStopId) {
    errors.from = from
      ? 'Select a starting location from the suggestions.'
      : 'Enter a starting location.'
  }
  if (!values.toStopId) {
    errors.to = to
      ? 'Select a destination from the suggestions.'
      : 'Enter a destination.'
  }
  if (
    values.fromStopId &&
    values.toStopId &&
    values.fromStopId === values.toStopId
  ) {
    errors.to = 'Starting location and destination must be different.'
  }

  if (!values.date) {
    errors.date = 'Choose a travel date.'
  } else if (values.date < todayIsoDate()) {
    errors.date = 'Travel date cannot be in the past.'
  }

  if (!values.time) {
    errors.time = 'Choose a departure time.'
  }

  if (Object.keys(errors).length > 0) {
    errors.form = 'Please complete the highlighted fields before searching.'
  }

  return errors
}

export function hasJourneyErrors(errors: JourneySearchErrors): boolean {
  return Object.keys(errors).length > 0
}

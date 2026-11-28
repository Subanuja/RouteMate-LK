/**
 * Time helpers for same-day HH:mm demonstration schedules.
 * Invalid values return null instead of NaN so callers can show a clear error.
 */

const TIME_PATTERN = /^(\d{2}):(\d{2})$/
const MINUTES_IN_DAY = 24 * 60

function toInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) ? value : null
}

export function parseTimeToMinutes(timeString) {
  if (typeof timeString !== 'string') {
    return null
  }

  const match = TIME_PATTERN.exec(timeString.trim())
  if (!match) {
    return null
  }

  const hours = Number(match[1])
  const minutes = Number(match[2])

  if (hours > 23 || minutes > 59) {
    return null
  }

  return hours * 60 + minutes
}

export function formatMinutesToTime(minutes) {
  const value = toInteger(minutes)
  if (value == null || value < 0 || value >= MINUTES_IN_DAY) {
    return null
  }

  const hours = Math.floor(value / 60)
  const remainingMinutes = value % 60
  return `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}`
}

export function calculateDurationMinutes(startTime, endTime) {
  const start = parseTimeToMinutes(startTime)
  const end = parseTimeToMinutes(endTime)

  if (start == null || end == null || end < start) {
    return null
  }

  return end - start
}

export function formatDuration(minutes) {
  const value = toInteger(minutes)
  if (value == null || value < 0) {
    return null
  }

  const hours = Math.floor(value / 60)
  const remainingMinutes = value % 60

  if (hours === 0) {
    return remainingMinutes === 1 ? '1 minute' : `${remainingMinutes} minutes`
  }

  const hourLabel = hours === 1 ? '1 hour' : `${hours} hours`
  if (remainingMinutes === 0) {
    return hourLabel
  }

  const minuteLabel =
    remainingMinutes === 1 ? '1 minute' : `${remainingMinutes} minutes`
  return `${hourLabel} ${minuteLabel}`
}

export function compareTimes(time1, time2) {
  const first = parseTimeToMinutes(time1)
  const second = parseTimeToMinutes(time2)

  if (first == null || second == null) {
    return null
  }

  return first - second
}

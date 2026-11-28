export function formatDurationMinutes(minutes: number): string {
  if (!Number.isInteger(minutes) || minutes < 0) {
    return 'Duration unavailable'
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours === 0) {
    return remainingMinutes === 1 ? '1 minute' : `${remainingMinutes} minutes`
  }

  const hourLabel = hours === 1 ? '1 hour' : `${hours} hours`
  if (remainingMinutes === 0) return hourLabel

  const minuteLabel =
    remainingMinutes === 1 ? '1 minute' : `${remainingMinutes} minutes`
  return `${hourLabel} ${minuteLabel}`
}

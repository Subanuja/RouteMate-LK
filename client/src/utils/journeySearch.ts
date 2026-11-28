import type { JourneySearchValues, TransportMode } from '../types'

export const emptyJourneySearch: JourneySearchValues = {
  from: '',
  to: '',
  fromStopId: '',
  toStopId: '',
  date: '',
  time: '',
  mode: 'both',
}

function isTransportMode(value: string): value is TransportMode {
  return value === 'bus' || value === 'train' || value === 'both'
}

export function parseJourneySearch(
  params: URLSearchParams,
): JourneySearchValues {
  const modeValue = params.get('mode') ?? 'both'

  return {
    from: params.get('from')?.trim() ?? '',
    to: params.get('to')?.trim() ?? '',
    fromStopId: params.get('fromId')?.trim() ?? '',
    toStopId: params.get('toId')?.trim() ?? '',
    date: params.get('date')?.trim() ?? '',
    time: params.get('time')?.trim() ?? '',
    mode: isTransportMode(modeValue) ? modeValue : 'both',
  }
}

export function hasJourneySearch(values: JourneySearchValues): boolean {
  return Boolean(values.from || values.to || values.date || values.time)
}

export function toJourneySearchParams(
  values: JourneySearchValues,
): URLSearchParams {
  const params = new URLSearchParams()
  if (values.from) params.set('from', values.from)
  if (values.to) params.set('to', values.to)
  if (values.fromStopId) params.set('fromId', values.fromStopId)
  if (values.toStopId) params.set('toId', values.toStopId)
  if (values.date) params.set('date', values.date)
  if (values.time) params.set('time', values.time)
  params.set('mode', values.mode)
  return params
}

export function journeyPlannerPath(values: JourneySearchValues): string {
  const params = toJourneySearchParams(values)
  return `/journey-planner?${params.toString()}`
}

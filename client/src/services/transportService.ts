import type {
  ApiSuccess,
  JourneySearchRequest,
  JourneySearchResponse,
  ScheduleRecord,
  TransportService,
  TransportStop,
} from '../types/transport'
import { getJson, postJson } from './api'

type StopFilters = {
  search?: string
  district?: string
  type?: TransportStop['stopType']
  include?: 'official'
}

type ServiceFilters = {
  mode?: 'bus' | 'train' | 'both'
  stopId?: string
}

type ScheduleFilters = {
  mode?: 'bus' | 'train' | 'both'
  stopId?: string
  search?: string
}

function queryString(values: Record<string, string | undefined>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value)
  }
  const query = params.toString()
  return query ? `?${query}` : ''
}

let stopsRequest: Promise<TransportStop[]> | null = null

export function getStops(filters: StopFilters = {}): Promise<TransportStop[]> {
  const hasFilters = Boolean(filters.search || filters.district || filters.type || filters.include)
  if (!hasFilters && stopsRequest) {
    return stopsRequest
  }

  const request = getJson<ApiSuccess<TransportStop[]>>(
    `/api/stops${queryString({
      search: filters.search,
      district: filters.district,
      type: filters.type,
      include: filters.include,
    })}`,
  ).then((response) => response.data)

  if (!hasFilters) {
    stopsRequest = request.catch((error: unknown) => {
      stopsRequest = null
      throw error
    })
    return stopsRequest
  }

  return request
}

export async function getServices(filters: ServiceFilters = {}): Promise<TransportService[]> {
  const response = await getJson<ApiSuccess<TransportService[]>>(
    `/api/services${queryString({
      mode: filters.mode,
      stopId: filters.stopId,
    })}`,
  )
  return response.data
}

export async function getSchedules(filters: ScheduleFilters = {}): Promise<ScheduleRecord[]> {
  const response = await getJson<ApiSuccess<ScheduleRecord[]>>(
    `/api/schedules${queryString({
      mode: filters.mode,
      stopId: filters.stopId,
      search: filters.search,
    })}`,
  )
  return response.data
}

export function searchJourneys(searchRequest: JourneySearchRequest): Promise<JourneySearchResponse> {
  return postJson<JourneySearchResponse>('/api/journeys/search', searchRequest)
}

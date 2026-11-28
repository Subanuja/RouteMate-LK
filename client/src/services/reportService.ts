import type { ApiSuccess } from '../types/transport'
import { getJson, postJson } from './api'

export type ReportMode = 'bus' | 'train'

export type ReportType =
  | 'DELAY'
  | 'CANCELLATION'
  | 'OVERCROWDING'
  | 'ROUTE_CHANGE'
  | 'OTHER'

export type PassengerReport = {
  id: string
  transportMode: ReportMode
  reportType: ReportType
  serviceId: string | null
  stopId: string | null
  description: string
  reportedAt: string
  status: 'PENDING_REVIEW'
  source: 'PASSENGER_SUBMITTED'
}

export type ReportDraft = {
  transportMode: ReportMode
  reportType: ReportType
  serviceId: string
  stopId: string
  description: string
}

export type ReportFilters = {
  transportMode?: ReportMode
  reportType?: ReportType
}

type ReportListResponse = ApiSuccess<PassengerReport[]> & {
  meta?: { disclaimer?: string }
}

type ReportCreated = {
  id: string
  status: 'PENDING_REVIEW'
  reportedAt: string
  source: 'PASSENGER_SUBMITTED'
}

function queryString(filters: ReportFilters): string {
  const params = new URLSearchParams()
  if (filters.transportMode) params.set('transportMode', filters.transportMode)
  if (filters.reportType) params.set('reportType', filters.reportType)
  const query = params.toString()
  return query ? `?${query}` : ''
}

export function getReports(filters: ReportFilters = {}): Promise<PassengerReport[]> {
  return getJson<ReportListResponse>(`/api/reports${queryString(filters)}`).then(
    (response) => response.data,
  )
}

export function submitReport(draft: ReportDraft): Promise<ReportCreated> {
  return postJson<ApiSuccess<ReportCreated>>('/api/reports', {
    transportMode: draft.transportMode,
    reportType: draft.reportType,
    serviceId: draft.serviceId || undefined,
    stopId: draft.stopId || undefined,
    description: draft.description,
  }).then((response) => response.data)
}

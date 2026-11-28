/**
 * Passenger reports stored in Supabase.
 * Status and source are always set here. A passenger cannot mark a report verified.
 */

import { randomUUID } from 'node:crypto'
import { getSupabase } from './supabaseClient.js'

const TABLE = 'passenger_reports'

function toReport(row) {
  return {
    id: row.id,
    transportMode: row.transport_mode,
    reportType: row.report_type,
    serviceId: row.service_id,
    stopId: row.stop_id,
    description: row.description ?? '',
    reportedAt: row.reported_at,
    status: 'PENDING_REVIEW',
    source: 'PASSENGER_SUBMITTED',
  }
}

function toRow(report) {
  return {
    id: report.id,
    transport_mode: report.transportMode,
    report_type: report.reportType,
    service_id: report.serviceId,
    stop_id: report.stopId,
    description: report.description ?? '',
    reported_at: report.reportedAt,
    status: 'PENDING_REVIEW',
    source: 'PASSENGER_SUBMITTED',
  }
}

function isPendingRow(row) {
  return row && row.status === 'PENDING_REVIEW' && row.source === 'PASSENGER_SUBMITTED'
}

export function createSupabaseReportStore(client = getSupabase()) {
  async function readAll() {
    const { data, error } = await client
      .from(TABLE)
      .select(
        'id, transport_mode, report_type, service_id, stop_id, description, reported_at, status, source',
      )
      .order('reported_at', { ascending: false })

    if (error) throw error
    return (data ?? []).filter(isPendingRow).map(toReport)
  }

  async function add(fields) {
    const report = toReport({
      id: randomUUID(),
      transport_mode: fields.transportMode,
      report_type: fields.reportType,
      service_id: fields.serviceId,
      stop_id: fields.stopId,
      description: fields.description,
      reported_at: new Date().toISOString(),
      status: 'PENDING_REVIEW',
      source: 'PASSENGER_SUBMITTED',
    })
    const { error } = await client.from(TABLE).insert(toRow(report))
    if (error) throw error
    return report
  }

  async function insertExisting(report) {
    const saved = toReport({
      id: report.id,
      transport_mode: report.transportMode,
      report_type: report.reportType,
      service_id: report.serviceId ?? null,
      stop_id: report.stopId ?? null,
      description: report.description ?? '',
      reported_at: report.reportedAt,
      status: 'PENDING_REVIEW',
      source: 'PASSENGER_SUBMITTED',
    })
    const { error } = await client.from(TABLE).insert(toRow(saved))
    if (error) throw error
    return saved
  }

  return { readAll, add, insertExisting }
}

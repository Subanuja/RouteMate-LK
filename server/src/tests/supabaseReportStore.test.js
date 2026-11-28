import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createSupabaseReportStore } from '../services/supabaseReportStore.js'

function mockClient(rows) {
  const inserted = []
  return {
    inserted,
    from(table) {
      assert.equal(table, 'passenger_reports')
      return {
        select() {
          return {
            order() {
              return Promise.resolve({ data: rows, error: null })
            },
          }
        },
        insert(row) {
          inserted.push(row)
          return Promise.resolve({ error: null })
        },
      }
    },
  }
}

describe('supabase passenger reports', () => {
  it('returns only pending passenger reports and ignores any other status', async () => {
    const store = createSupabaseReportStore(
      mockClient([
        {
          id: '11111111-1111-1111-1111-111111111111',
          transport_mode: 'bus',
          report_type: 'DELAY',
          service_id: 'bus-colombo-kandy-0645',
          stop_id: 'colombo-fort',
          description: 'Late bus',
          reported_at: '2026-11-28T06:48:16.953Z',
          status: 'PENDING_REVIEW',
          source: 'PASSENGER_SUBMITTED',
        },
        {
          id: '22222222-2222-2222-2222-222222222222',
          transport_mode: 'train',
          report_type: 'DELAY',
          service_id: null,
          stop_id: 'kandy',
          description: 'Should not be shown',
          reported_at: '2026-11-28T07:00:00.000Z',
          status: 'VERIFIED',
          source: 'PASSENGER_SUBMITTED',
        },
      ]),
    )

    const reports = await store.readAll()
    assert.equal(reports.length, 1)
    assert.equal(reports[0].status, 'PENDING_REVIEW')
    assert.equal(reports[0].transportMode, 'bus')
    assert.equal(reports[0].stopId, 'colombo-fort')
  })

  it('saves a new report as pending and does not accept a caller status', async () => {
    const client = mockClient([])
    const store = createSupabaseReportStore(client)
    const saved = await store.add({
      transportMode: 'train',
      reportType: 'CANCELLATION',
      serviceId: null,
      stopId: 'kandy',
      description: 'The demonstration train was cancelled.',
      status: 'VERIFIED',
    })

    assert.equal(saved.status, 'PENDING_REVIEW')
    assert.equal(saved.source, 'PASSENGER_SUBMITTED')
    assert.equal(client.inserted.length, 1)
    assert.equal(client.inserted[0].status, 'PENDING_REVIEW')
    assert.equal(client.inserted[0].source, 'PASSENGER_SUBMITTED')
    assert.equal(client.inserted[0].transport_mode, 'train')
    assert.equal(client.inserted[0].stop_id, 'kandy')
  })
})
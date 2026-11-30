import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createTrackingHandlers, LIVE_TRACKING_UNAVAILABLE } from '../controllers/trackingController.js'
import { createMongoTrackingStore } from '../services/mongoTrackingStore.js'
import { createMemoryTrackingStore } from '../services/trackingStore.js'
import { validateLivePosition } from '../services/trackingValidation.js'

const NOW = new Date('2026-11-28T10:00:00.000Z')

function liveBody(overrides = {}) {
  return {
    vehicleId: 'NB-2401',
    routeNumber: '1',
    providerId: 'authorized-device',
    latitude: 6.9271,
    longitude: 79.8612,
    heading: 45,
    speedKmh: 36,
    recordedAt: '2026-11-28T09:59:30.000Z',
    eta: { stopName: 'Kandy', minutes: 95 },
    departure: { stopName: 'Colombo Fort', departedAt: '2026-11-28T09:10:00.000Z' },
    ...overrides,
  }
}

function response() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
  }
}

function request(body = {}, key = 'provider-secret') {
  return {
    body,
    query: {},
    get(name) {
      if (name === 'authorization') return `Bearer ${key}`
      return ''
    },
  }
}

describe('live GPS validation', () => {
  it('accepts a fresh report inside Sri Lanka and labels provider estimates', () => {
    const result = validateLivePosition(liveBody(), NOW)
    assert.equal(result.ok, true)
    assert.equal(result.value.dataKind, 'LIVE_GPS')
    assert.equal(result.value.status, 'MOVING')
    assert.equal(result.value.direction, 'NE')
    assert.equal(result.value.eta.kind, 'PROVIDER_ESTIMATE')
    assert.equal(result.value.departure.kind, 'PROVIDER_REPORTED')
  })

  it('rejects coordinates outside Sri Lanka', () => {
    const result = validateLivePosition(liveBody({ latitude: 51.5, longitude: -0.12 }), NOW)
    assert.equal(result.ok, false)
    assert.match(result.errors.join(' '), /Sri Lanka/)
  })

  it('rejects a GPS time that is too old to be live', () => {
    const result = validateLivePosition(liveBody({ recordedAt: '2026-11-28T09:00:00.000Z' }), NOW)
    assert.equal(result.ok, false)
  })

  it('marks a fresh position without speed as data unavailable', () => {
    const result = validateLivePosition(liveBody({ speedKmh: null }), NOW)
    assert.equal(result.ok, true)
    assert.equal(result.value.status, 'DATA_UNAVAILABLE')
  })

  it('marks a slow fresh position as stopped', () => {
    const result = validateLivePosition(liveBody({ speedKmh: 0 }), NOW)
    assert.equal(result.ok, true)
    assert.equal(result.value.status, 'STOPPED')
  })
})

describe('live tracking API', () => {
  it('does not invent buses when the database is not connected', async () => {
    const handlers = createTrackingHandlers({
      databaseConnected: () => false,
      providerConfigured: () => false,
      getStore: () => null,
      now: () => NOW,
    })
    const res = response()
    await handlers.getStatus({}, res)
    assert.equal(res.body.message, LIVE_TRACKING_UNAVAILABLE)
    assert.equal(res.body.data.liveTrackingAvailable, false)
    assert.deepEqual(res.body.data.buses, [])
    assert.equal(res.body.data.reason, 'NO_DATABASE')
  })

  it('refuses a GPS report that has no provider key', async () => {
    const handlers = createTrackingHandlers({
      databaseConnected: () => true,
      providerConfigured: () => true,
      getStore: () => createMemoryTrackingStore(),
      expectedKey: () => 'provider-secret',
      now: () => NOW,
    })
    const res = response()
    await handlers.postPosition(request(liveBody(), 'wrong-key'), res)
    assert.equal(res.statusCode, 401)
    assert.equal(res.body.data, undefined)
  })

  it('stores an authorized fresh report and returns it as live GPS', async () => {
    const store = createMemoryTrackingStore()
    const seen = []
    const handlers = createTrackingHandlers({
      databaseConnected: () => true,
      providerConfigured: () => true,
      getStore: () => store,
      expectedKey: () => 'provider-secret',
      now: () => NOW,
      broadcast: (bus) => seen.push(bus),
    })

    const saved = response()
    await handlers.postPosition(request(liveBody()), saved)
    assert.equal(saved.statusCode, 201)
    assert.equal(saved.body.data.dataKind, 'LIVE_GPS')
    assert.equal(seen.length, 1)

    const listed = response()
    await handlers.getBuses({ query: { routeNumber: '1' }, get() { return '' } }, listed)
    assert.equal(listed.body.data.liveTrackingAvailable, true)
    assert.equal(listed.body.data.buses.length, 1)
    assert.equal(listed.body.data.buses[0].routeNumber, '1')
    assert.equal(listed.body.data.buses[0].eta.kind, 'PROVIDER_ESTIMATE')
  })

  it('hides a stored report once it is no longer fresh', async () => {
    const store = createMemoryTrackingStore()
    const handlers = createTrackingHandlers({
      databaseConnected: () => true,
      providerConfigured: () => true,
      getStore: () => store,
      expectedKey: () => 'provider-secret',
      now: () => NOW,
    })
    await handlers.postPosition(request(liveBody()), response())

    const later = createTrackingHandlers({
      databaseConnected: () => true,
      providerConfigured: () => true,
      getStore: () => store,
      now: () => new Date('2026-11-28T10:05:00.000Z'),
    })
    const res = response()
    await later.getBuses({ query: { routeNumber: '1' }, get() { return '' } }, res)
    assert.equal(res.body.message, LIVE_TRACKING_UNAVAILABLE)
    assert.equal(res.body.data.reason, 'STALE')
    assert.deepEqual(res.body.data.buses, [])
  })
})

describe('MongoDB tracking store', () => {
  it('upserts by vehicle and reads only fresh live reports for the route', async () => {
    const docs = []
    const collection = {
      async createIndex() {},
      async updateOne(filter, update) {
        const next = update.$set
        const index = docs.findIndex((item) => item.vehicleId === filter.vehicleId)
        if (index >= 0) docs[index] = next
        else docs.push(next)
      },
      find(query) {
        return {
          async toArray() {
            return docs.filter((item) => {
              if (item.dataKind !== query.dataKind) return false
              if (item.recordedAt < query.recordedAt.$gte) return false
              if (query.routeNumber && item.routeNumber !== query.routeNumber) return false
              return true
            })
          },
        }
      },
    }

    const store = createMongoTrackingStore(collection)
    await store.upsert({
      vehicleId: 'NB-2401',
      routeNumber: '1',
      dataKind: 'LIVE_GPS',
      recordedAt: '2026-11-28T09:59:30.000Z',
    })
    await store.upsert({
      vehicleId: 'NB-2401',
      routeNumber: '1',
      dataKind: 'LIVE_GPS',
      recordedAt: '2026-11-28T09:59:50.000Z',
    })

    const found = await store.findFresh({
      routeNumber: '1',
      cutoff: new Date('2026-11-28T09:58:30.000Z'),
    })
    assert.equal(docs.length, 1)
    assert.equal(found.length, 1)
    assert.equal(found[0].recordedAt, '2026-11-28T09:59:50.000Z')
  })
})
